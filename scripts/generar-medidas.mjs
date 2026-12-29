// Genera la migración con todas las medidas que presentó cada senador o representante del cuatrienio, según SUTRA:
//   · una fuente por ficha de medida (https://sutra.oslpr.org/medidas/<id>),
//   · la medida en measures con su tipo, radicación, etapa, último evento y veto (si lo hubo) (si ya existía, p. ej. una
//     ley o una medida destacada, solo se completan esos campos: su título y estado no se tocan),
//   · una fila en measure_sponsors por autor o coautor, en el orden de SUTRA (igual que
//     scripts/generar-autores.mjs): un autor que la ficha ya no lista se quita de esa medida.
// Entrada: data/fuentes/medidas-senado-2025.json o medidas-camara-2025.json (scripts/sutra_medidas_senado.py)
// Uso: node scripts/generar-medidas.mjs [inventario.json migración.sql]
//   (la actualización diaria le pasa solo las medidas nuevas o cambiadas: scripts/generar-actualizacion.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const INV = process.argv[2] || "data/fuentes/medidas-senado-2025.json";
const OUT = process.argv[3] || "supabase/migrations/20261201150100_datos_medidas_senado_2025.sql";
const inv = JSON.parse(readFileSync(resolve(root, INV), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const filas = (rows) => rows.map((r) => "  (" + r.map(q).join(", ") + ")").join(",\n");
const SUTRA = "Oficina de Servicios Legislativos — SUTRA";
const LOC = "Ficha de la medida en SUTRA";
const acc = inv.consultado.slice(0, 10);
// Etapa → estado que se muestra en las medidas que no tenían uno propio
const ESTADO = {
  radicada: ["Radicada", "Filed"], comision: ["En comisión", "In committee"],
  aprobada_senado: ["Aprobada por el Senado", "Passed the Senate"], aprobada_camara: ["Aprobada por la Cámara", "Passed the House"],
  aprobada_ambos: ["Aprobada por ambos cuerpos", "Passed both chambers"], gobernador: ["Enviada al Ejecutivo", "Sent to the governor"],
  vetada: ["Vetada", "Vetoed"], derrotada: ["Derrotada", "Defeated"], retirada: ["Retirada", "Withdrawn"],
  firmada: ["Firmada", "Signed"],
};
const sinOrigen = inv.medidas.filter((m) => !m.camara_origen);
const medidas = inv.medidas.filter((m) => m.camara_origen);
if (!medidas.length) { console.error("Inventario vacío: no se genera nada"); process.exit(1); }
const estado = (m) => m.etapa === "ley" ? [`Ley ${m.ley}`, `Law ${m.ley}`] : ESTADO[m.etapa];

const autores = medidas.flatMap((m) => m.autores.map((a) => [m.medida, m.ficha_medida, a.orden, a.rol === "coautor" ? "coauthor" : "author",
  a.persona, a.grupo, a.camara, a.partido, a.nombre_sutra, a.cargo_sutra, a.sutra_id]));
const conservar = medidas.flatMap((m) => m.autores.map((a) => [m.medida, a.sutra_id]));
const codigos = medidas.map((m) => q(m.medida));
const lotes = []; for (let i = 0; i < codigos.length; i += 40) lotes.push(codigos.slice(i, i + 40).join(", "));

const sql = `-- =====================================================================
-- Borinquen · Medidas presentadas por los legisladores del cuatrienio 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-medidas.mjs a partir de
-- ${INV} (${medidas.length} medidas, ${autores.length} autores y coautores;
-- SUTRA consultado el ${acc}). No editar a mano.
-- Cada medida y cada autor citan la ficha de la medida en SUTRA.
-- =====================================================================

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, '${SUTRA}', v.url, date '${acc}'
from (values
${filas(medidas.map((m) => [`Ficha de la medida ${m.medida} — SUTRA`, m.ficha_medida]))}
) v (title, url)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = '${SUTRA}');

-- Medidas: las nuevas entran con el título y la etapa de SUTRA; las que ya estaban solo
-- reciben el trámite (su título y estado se conservan, salvo que vinieran de esta misma ficha).
-- El número de ley lo pone solo el listado de leyes de SUTRA (scripts/leyes_sutra.py y la revisión diaria).
insert into public.measures (code, origin, title_es, title_en, status_es, status_en, admin_bill, admin_code,
                             source_id, source_locator, sutra_id, kind_es, filed_on, stage, stage_on,
                             last_event_es, last_event_on, event_count, veto_es, veto_on, committee_action)
select v.code, v.origin, v.title_es, null, v.status_es, v.status_en, v.admin_code is not null, v.admin_code,
       (select s.id from public.sources s where s.url = v.url and s.publisher = '${SUTRA}' order by s.id limit 1), '${LOC}',
       v.sutra_id::integer, v.kind_es, v.filed_on::date, v.stage, v.stage_on::date, v.last_event_es, v.last_event_on::date, v.event_count::smallint,
       v.veto_es, v.veto_on::date, v.committee_action
from (values
${filas(medidas.map((m) => [m.medida, m.camara_origen, m.titulo, ...estado(m), m.administracion, m.ficha_medida,
  m.sutra, m.tipo, m.radicada, m.etapa, m.etapa_fecha, m.ultimo_evento?.evento ?? null, m.ultimo_evento?.fecha ?? null, m.eventos,
  m.veto?.evento ?? null, m.veto?.fecha ?? null, m.comision ?? null]))}
) v (code, origin, title_es, status_es, status_en, admin_code, url, sutra_id, kind_es, filed_on, stage, stage_on,
     last_event_es, last_event_on, event_count, veto_es, veto_on, committee_action)
on conflict (code) do update set
  sutra_id = excluded.sutra_id, kind_es = excluded.kind_es, filed_on = excluded.filed_on, stage = excluded.stage,
  stage_on = excluded.stage_on, last_event_es = excluded.last_event_es, last_event_on = excluded.last_event_on,
  event_count = excluded.event_count, veto_es = excluded.veto_es, veto_on = excluded.veto_on, committee_action = excluded.committee_action, admin_code = excluded.admin_code, admin_bill = excluded.admin_bill,
  title_es  = case when measures.source_locator = '${LOC}' then excluded.title_es  else measures.title_es  end,
  status_es = case when measures.source_locator = '${LOC}' then excluded.status_es else measures.status_es end,
  status_en = case when measures.source_locator = '${LOC}' then excluded.status_en else measures.status_en end;

-- Un autor que la ficha ya no lista se quita de esa medida
delete from public.measure_sponsors ms
using public.measures m
where ms.measure_id = m.id and m.code in (
${lotes.map((l) => "  " + l).join(",\n")})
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
const et = medidas.reduce((a, m) => { a[m.etapa] = (a[m.etapa] || 0) + 1; return a; }, {});
console.log(`${OUT}: ${medidas.length} medidas (${Object.entries(et).map(([k, v]) => `${k} ${v}`).join(", ")}), ${autores.length} autores y coautores` +
  (sinOrigen.length ? `; sin cuerpo de origen (no se cargan): ${sinOrigen.map((m) => m.codigo_sutra).join(", ")}` : ""));
