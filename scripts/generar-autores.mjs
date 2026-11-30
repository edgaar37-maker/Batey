// Genera la migración con los autores y coautores de cada ley según SUTRA:
//   · una fuente por ficha de medida (https://sutra.oslpr.org/medidas/<id>, pestaña «Autores»),
//   · measures.admin_code / admin_bill para las medidas de administración,
//   · una fila en measure_sponsors por autor o coautor, en el orden de SUTRA, atada al
//     legislador de la base cuando se pudo hacer con certeza (scripts/sutra_autores.py).
// Las leyes que vienen en el inventario quedan exactamente como dice SUTRA: un autor que la
// ficha ya no lista se quita de esa medida (el historial queda en audit_log).
// Entrada: data/fuentes/autores-leyes-2025.json
// Uso: node scripts/generar-autores.mjs [inventario.json migración.sql]
//   (la actualización diaria le pasa solo las leyes nuevas o cambiadas: scripts/generar-actualizacion.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const INV = process.argv[2] || "data/fuentes/autores-leyes-2025.json";
const OUT = process.argv[3] || "supabase/migrations/20261130200100_datos_autores_leyes_2025.sql";
const inv = JSON.parse(readFileSync(resolve(root, INV), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const filas = (rows) => rows.map((r) => "  (" + r.map(q).join(", ") + ")").join(",\n");
const SUTRA = "Oficina de Servicios Legislativos — SUTRA";
const acc = inv.consultado.slice(0, 10);
const leyes = inv.leyes;
if (!leyes.length) { console.error("Inventario vacío: no se genera nada"); process.exit(1); }

const autores = leyes.flatMap((l) => l.autores.map((a) => [l.medida, l.ficha_medida, a.orden, a.rol === "coautor" ? "coauthor" : "author",
  a.persona, a.grupo, a.camara, a.partido, a.nombre_sutra, a.cargo_sutra, a.sutra_id]));
const conservar = leyes.flatMap((l) => l.autores.map((a) => [l.medida, a.sutra_id]));

const sql = `-- =====================================================================
-- Borinquen · Autores y coautores de las leyes del cuatrienio 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-autores.mjs a partir de
-- ${INV} (${leyes.length} leyes, ${autores.length} autores y coautores;
-- SUTRA consultado el ${acc}). No editar a mano.
-- Cada fila cita la ficha de su medida en SUTRA (pestaña «Autores»).
-- =====================================================================

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, '${SUTRA}', v.url, date '${acc}'
from (values
${filas(leyes.map((l) => [`Autores de la Ley ${l.ley} (${l.medida}) — SUTRA`, l.ficha_medida]))}
) v (title, url)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = '${SUTRA}');

-- Medidas de administración (cabecera de la ficha)
update public.measures m set admin_code = v.admin_code, admin_bill = (v.admin_code is not null)
from (values
${filas(leyes.map((l) => [l.medida, l.administracion]))}
) v (code, admin_code)
where m.code = v.code and (m.admin_code is distinct from v.admin_code or m.admin_bill is distinct from (v.admin_code is not null));

-- Un autor que la ficha ya no lista se quita de esa medida
delete from public.measure_sponsors ms
using public.measures m
where ms.measure_id = m.id and m.code in (${leyes.map((l) => q(l.medida)).join(", ")})
  and not exists (select 1 from (values
${filas(conservar)}
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = '${SUTRA}' order by s.id limit 1)
from (values
${filas(autores)}
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;
`;
writeFileSync(resolve(root, OUT), sql);
const sin = new Set(leyes.flatMap((l) => l.autores.filter((a) => !a.grupo && !a.persona).map((a) => a.nombre_sutra)));
console.log(`${OUT}: ${leyes.length} leyes, ${autores.length} autores y coautores, ${leyes.filter((l) => l.administracion).length} medidas de administración; sin atar a un legislador: ${[...sin].join(", ") || "ninguno"}`);
