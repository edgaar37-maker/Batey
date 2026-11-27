// Genera la migración con las votaciones finales de las leyes 2025–2028:
//   · una fila en roll_calls por cada PDF oficial de votación (totales del PDF),
//   · una fila en roll_call_votes por cada voto que se leyó del PDF (scripts/extraer_votos.py),
//   · el PDF en measure_documents, atado a su votación (copia exacta en R2).
// Entradas: data/fuentes/votos-sutra-2025.json (todos los PDF de votación, con URL oficial y SHA-256)
//           data/fuentes/votos-extraidos-2025.json (votos leídos y su estado)
// Uso: node scripts/generar-votos.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = "supabase/migrations/20261127070000_datos_votaciones_leyes_2025.sql";
const inv = JSON.parse(readFileSync(join(root, "data/fuentes/votos-sutra-2025.json"), "utf8"));
const ext = JSON.parse(readFileSync(join(root, "data/fuentes/votos-extraidos-2025.json"), "utf8")).votaciones;
const prev = JSON.parse(readFileSync(join(root, "data/fuentes/documentos-medidas-2025.json"), "utf8")).documentos;
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const fmt = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const VAL = { yes: "yes", no: "no", abstain: "abstain", absent: "absent" };

const porRuta = Object.fromEntries(ext.map((x) => [x.ruta, x]));
// Los PDF de votación que ya estaban en el inventario de medidas conservan su ruta y su fila.
const prevUrl = Object.fromEntries(prev.map((d) => [d.url, d]));
const docs = inv.documentos.map((d) => ({ ...d, ya: !!prevUrl[d.url] }));

const rcs = [], votos = [], extra = new Map();
for (const d of docs) {
  const x = porRuta[d.ruta];
  if (!x || !x.camara) continue;
  const t = x.totales_pdf || (d.votos && [d.votos.si, d.votos.no, d.votos.abstenidos, d.votos.ausentes]);
  if (!t || t.some((n) => n == null)) continue;
  const outcome = x.resultado || (/Aprobad|concurre/i.test(d.evento) ? "passed" : null);
  if (!outcome) continue;
  const locator = `PDF oficial de la votación (${d.archivo}); ficha en SUTRA: ${d.ficha}`;
  rcs.push([d.medida, x.camara, d.fecha, outcome, ...t, x.publica_es.join(" ") || null, x.publica_en.join(" ") || null, d.url, locator]);
  for (const [name, v] of Object.entries(x.votos)) {
    votos.push([d.medida, x.camara, d.fecha, d.url, name, VAL[v], (x.deducidos || []).includes(name) ? locator + "; voto determinado por el total oficial del PDF" : locator]);
  }
}
globalThis.window = {}; await import(join(root, "data/data.js"));
const padron = new Set(["senate-2025", "house-2025"].flatMap((k) => window.PR_DATA.members[k].members.map((m) => m.name)));
for (const v of votos) if (!padron.has(v[4]) && !extra.has(v[4])) extra.set(v[4], v[3]);

const filas = (rows) => rows.map((r) => "  (" + r.map(q).join(", ") + ")").join(",\n");
let sql = `-- =====================================================================
-- Borinquen · Votaciones finales de las leyes del cuatrienio 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-votos.mjs a partir de
-- data/fuentes/votos-sutra-2025.json (${docs.length} PDF de votación de SUTRA,
-- consultados el ${inv.consultado}) y data/fuentes/votos-extraidos-2025.json.
-- No editar a mano. Cada votación cita su PDF oficial; la copia exacta está en R2.
-- Un voto que no se pudo leer con certeza no se guarda: la votación queda solo con
-- sus totales (ver scripts/extraer_votos.py).
-- =====================================================================

-- Fuentes: la URL oficial de cada PDF de votación
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, ${q(inv.consultado)}::date
from (values
${filas(docs.map((d) => [`${d.medida}: ${d.evento} (SUTRA, ${fmt(d.fecha)})`, d.url, d.fecha]))}
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Legisladores que figuran en las listas oficiales y que la base aún no tenía
insert into public.people (full_name, source_id, source_locator)
select v.full_name, (select s.id from public.sources s where s.url = v.url order by s.id limit 1), 'Lista oficial de votación de la Cámara'
from (values
${filas([...extra].map(([n, u]) => [n, u]))}
) v (full_name, url)
where not exists (select 1 from public.people p where p.full_name = v.full_name);

-- Votaciones (una por PDF). Las que ya existían (acta del Senado o fuente anterior) se conservan.
insert into public.roll_calls (measure_id, chamber, voted_on, outcome, yes_count, no_count, abstain_count, absent_count,
                               note_es, note_en, source_id, source_locator)
select m.id, v.chamber, v.voted_on::date, v.outcome, v.y, v.n, v.a, v.x, v.note_es, v.note_en,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from (values
${filas(rcs)}
) v (code, chamber, voted_on, outcome, y, n, a, x, note_es, note_en, url, locator)
join public.measures m on m.code = v.code
where not exists (select 1 from public.roll_calls rc
                  where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on::date);

-- Las votaciones que ya existían sin abstenidos ni ausentes los toman del PDF, si los
-- votos a favor y en contra coinciden
update public.roll_calls rc set abstain_count = v.a, absent_count = v.x
from (values
${filas(rcs.map((r) => [r[0], r[1], r[2], r[4], r[5], r[6], r[7]]))}
) v (code, chamber, voted_on, y, n, a, x)
join public.measures m on m.code = v.code
where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on::date
  and rc.yes_count = v.y and rc.no_count = v.n and rc.abstain_count is null and rc.absent_count is null;

-- Voto de cada legislador, leído del PDF de su votación
insert into public.roll_call_votes (roll_call_id, person_id, value, source_id, source_locator)
select rc.id, p.id, v.value::public.vote_value, s.id, v.locator
from (values
${filas(votos)}
) v (code, chamber, voted_on, url, full_name, value, locator)
join public.measures m on m.code = v.code
join lateral (select s.id from public.sources s where s.url = v.url order by s.id limit 1) s on true
join public.roll_calls rc on rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on::date
join public.people p on p.full_name = v.full_name
-- La votación de ese PDF; o, si ya existía una de otra fuente ese día (la única), esa:
-- se completan los votos que le faltaban y los que ya tenía (p. ej. del acta) se conservan.
where rc.source_id = s.id
   or (not exists (select 1 from public.roll_calls r2 where r2.measure_id = m.id and r2.chamber = v.chamber
                   and r2.voted_on = v.voted_on::date and r2.source_id = s.id)
       and (select count(*) from public.roll_calls r2 where r2.measure_id = m.id and r2.chamber = v.chamber
            and r2.voted_on = v.voted_on::date) = 1)
on conflict (roll_call_id, person_id) do nothing;

-- El PDF de cada votación, atado a su votación
insert into public.measure_documents (measure_id, roll_call_id, doc_type, title_es, title_en, event_on,
                                      storage_path, file_name, sha256, bytes, source_id, source_locator)
select m.id, rc.id, 'vote', v.title_es, 'Final vote record', v.event_on::date, v.storage_path, v.file_name, v.sha256, v.bytes,
       s.id, v.locator
from (values
${filas(docs.filter((d) => !d.ya).map((d) => [d.medida, (porRuta[d.ruta] && porRuta[d.ruta].camara) || d.camara, d.evento, d.fecha, d.ruta, d.archivo, d.sha256, d.bytes, d.url, `Ficha de la medida en SUTRA: ${d.ficha}`]))}
) v (code, chamber, title_es, event_on, storage_path, file_name, sha256, bytes, url, locator)
join public.measures m on m.code = v.code
join lateral (select s.id from public.sources s where s.url = v.url order by s.id limit 1) s on true
left join lateral (select rc.id from public.roll_calls rc join public.sources rs on rs.id = rc.source_id
                   where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.event_on::date
                   order by (rs.url = v.url) desc, rc.id limit 1) rc on true
where not exists (select 1 from public.measure_documents d where d.storage_path = v.storage_path);

-- Los PDF de votación que ya estaban guardados se atan a su votación si no lo estaban
update public.measure_documents d set roll_call_id = rc.id
from public.roll_calls rc join public.sources s on s.id = rc.source_id
where d.doc_type = 'vote' and d.roll_call_id is null and rc.measure_id = d.measure_id and rc.voted_on = d.event_on
  and s.url = (select s2.url from public.sources s2 where s2.id = d.source_id);
`;
writeFileSync(join(root, OUT), sql);
const c = ext.reduce((a, x) => (a[x.estado] = (a[x.estado] || 0) + 1, a), {});
console.log(`${OUT}: ${rcs.length} votaciones, ${votos.length} votos individuales, ${docs.filter((d) => !d.ya).length} PDF nuevos; estados ${JSON.stringify(c)}; personas nuevas: ${[...extra.keys()].join(", ") || "ninguna"}`);
