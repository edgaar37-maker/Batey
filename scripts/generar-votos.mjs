// Genera la migración con las votaciones finales de las leyes 2025–2028:
//   · una fila en roll_calls por cada PDF oficial de votación (totales del PDF),
//   · una fila en roll_call_votes por cada voto que se leyó del PDF (scripts/extraer_votos.py),
//   · el PDF en measure_documents, atado a su votación (copia exacta en R2).
// Entradas: data/fuentes/votos-sutra-2025.json (todos los PDF de votación, con URL oficial y SHA-256)
//           data/fuentes/votos-extraidos-2025.json (votos leídos y su estado)
// Uso: node scripts/generar-votos.mjs [inventario.json migración.sql]
//   (la actualización diaria le pasa solo los PDF de votación nuevos: scripts/generar-actualizacion.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const INV = process.argv[2] || "data/fuentes/votos-sutra-2025.json";
const OUT = process.argv[3] || "supabase/migrations/20261127070000_datos_votaciones_leyes_2025.sql";
const inv = JSON.parse(readFileSync(resolve(root, INV), "utf8"));
const ext = JSON.parse(readFileSync(join(root, "data/fuentes/votos-extraidos-2025.json"), "utf8")).votaciones;
const prev = JSON.parse(readFileSync(join(root, "data/fuentes/documentos-medidas-2025.json"), "utf8")).documentos;
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const fmt = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const VAL = { yes: "yes", no: "no", abstain: "abstain", absent: "absent" };

const porRuta = Object.fromEntries(ext.map((x) => [x.ruta, x]));
// Los PDF de votación que ya estaban en el inventario de medidas conservan su ruta y su fila.
const prevUrl = Object.fromEntries(prev.map((d) => [d.url, d]));
const docs = inv.documentos.map((d) => ({ ...d, ya: !!prevUrl[d.url] }));

const rcs = [], votos = [], extra = new Map(), sinResultado = [];
for (const d of docs) {
  const x = porRuta[d.ruta];
  if (!x || !x.camara) continue;
  const t = x.totales || [null, null, null, null]; // sin totales seguros: solo el PDF
  const outcome = x.resultado || (/Derrotad/i.test(d.evento) ? "failed" : /Aprobad|aprueba|concurre/i.test(d.evento) ? "passed" : null);
  if (!outcome) { sinResultado.push(d.ruta); continue; }
  rcs.push([d.medida, x.camara, d.fecha, outcome, ...t, x.publica_es.join(" ") || null, x.publica_en.join(" ") || null, d.url,
    `PDF oficial de la votación (${d.archivo}); ficha en SUTRA: ${d.ficha}`]);
  for (const [name, v] of Object.entries(x.votos)) votos.push([d.url, name, VAL[v], (x.deducidos || []).includes(name) ? "Voto determinado por el total oficial del PDF (no se lee con claridad)" : null]);
}
globalThis.window = {}; await import(join(root, "data/data.js"));
const padron = new Set(["senate-2025", "house-2025"].flatMap((k) => window.PR_DATA.members[k].members.map((m) => m.name)));
for (const v of votos) if (!padron.has(v[1]) && !extra.has(v[1])) extra.set(v[1], v[0]);

const filas = (rows) => rows.map((r) => "  (" + r.map(q).join(", ") + ")").join(",\n");
// Sin legisladores nuevos el bloque se omite (un VALUES vacío no es SQL válido)
const personas = extra.size ? `-- Legisladores que figuran en las listas oficiales y que la base aún no tenía
insert into public.people (full_name, source_id, source_locator)
select v.full_name, (select s.id from public.sources s where s.url = v.url order by s.id limit 1), 'Lista oficial de votación de la Cámara'
from (values
${filas([...extra].map(([n, u]) => [n, u]))}
) v (full_name, url)
where not exists (select 1 from public.people p where p.full_name = v.full_name);` : "-- Legisladores nuevos: ninguno";
let sql = `-- =====================================================================
-- Borinquen · Votaciones finales de las leyes del cuatrienio 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-votos.mjs a partir de
-- ${INV} (${docs.length} PDF de votación de SUTRA,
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

${personas}

-- Votaciones (una por PDF)
create temp table _rc on commit drop as
select v.code, v.chamber, v.voted_on::date voted_on, v.outcome, v.y::int y, v.n::int n, v.a::int a, v.x::int x,
       v.note_es, v.note_en, v.url, v.locator
from (values
${filas(rcs)}
) v (code, chamber, voted_on, outcome, y, n, a, x, note_es, note_en, url, locator);

-- Las que ya existían (acta del Senado o fuente anterior) se conservan
insert into public.roll_calls (measure_id, chamber, voted_on, outcome, yes_count, no_count, abstain_count, absent_count,
                               note_es, note_en, source_id, source_locator)
select m.id, v.chamber, v.voted_on, v.outcome, v.y, v.n, v.a, v.x, v.note_es, v.note_en,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from _rc v
join public.measures m on m.code = v.code
where not exists (select 1 from public.roll_calls rc
                  where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on);

-- Cada PDF y su votación en la base: la suya o, si ya existía una (la única de ese día) con
-- los mismos votos a favor y en contra, esa
create temp table _rc_id on commit drop as
select v.url, v.a, v.x, coalesce(
  (select rc.id from public.roll_calls rc join public.sources s on s.id = rc.source_id
    where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on and s.url = v.url limit 1),
  (select min(rc.id) from public.roll_calls rc
    where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on
      and rc.yes_count = v.y and rc.no_count = v.n
    having count(*) = 1)) rc_id
from _rc v join public.measures m on m.code = v.code;

-- Las votaciones que ya existían sin abstenidos o ausentes los toman del PDF (si lo demás coincide)
update public.roll_calls rc set abstain_count = coalesce(rc.abstain_count, t.a), absent_count = coalesce(rc.absent_count, t.x)
from _rc_id t
where rc.id = t.rc_id and rc.absent_count is null and t.x is not null and coalesce(rc.abstain_count, t.a) = t.a;

-- Voto de cada legislador, leído del PDF de su votación (los que ya había, p. ej. del acta, se conservan)
insert into public.roll_call_votes (roll_call_id, person_id, value, source_id, source_locator)
select t.rc_id, p.id, v.value::public.vote_value,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from (values
${filas(votos)}
) v (url, full_name, value, locator)
join _rc_id t on t.url = v.url and t.rc_id is not null
join public.people p on p.full_name = v.full_name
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
writeFileSync(resolve(root, OUT), sql);
const c = ext.reduce((a, x) => (a[x.estado] = (a[x.estado] || 0) + 1, a), {});
console.log(`${OUT}: ${rcs.length} votaciones, ${votos.length} votos individuales, ${docs.filter((d) => !d.ya).length} PDF nuevos; estados ${JSON.stringify(c)}; personas nuevas: ${[...extra.keys()].join(", ") || "ninguna"}`);
