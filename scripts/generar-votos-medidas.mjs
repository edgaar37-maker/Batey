// Migración con el voto de cada representante en las medidas de la lista de la Cámara (D.houseBills), leído
// del PDF oficial de la votación (data/fuentes/votos-medidas-2025.json, scripts/votos_medidas.py), y con la
// fuente oficial de lo que antes citaba prensa o Wikipedia (medidas, autores, partidos, cuatrienio, escaños).
// Uso: node scripts/generar-votos-medidas.mjs <AAAAMMDDHHMMSS>
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), ver = process.argv[2];
if (!/^\d{14}$/.test(ver || "")) throw new Error("Falta la versión: AAAAMMDDHHMMSS");
const ctx = {};
new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
const D = ctx.PR_DATA, HB = D.houseBills.list;
const V = JSON.parse(readFileSync(join(root, "data/fuentes/votos-medidas-2025.json"), "utf8")).votaciones;
const q = (s) => s == null ? "null" : "'" + String(s).replace(/'/g, "''") + "'";
const HOY = "2026-12-29", OSL = "Oficina de Servicios Legislativos — SUTRA";
const src = (u) => `(select min(id) from public.sources where url = ${q(u)})`;

const fuentes = new Map();
const add = (u, t, p, d) => { if (!fuentes.has(u)) fuentes.set(u, [t, p, u, d || null]); };
const CEE = D.mayors.cee, CONST = D.rulesSources.seats[0];
add(CEE.u, CEE.t, "Comisión Estatal de Elecciones", CEE.d);
add(CONST.u, CONST.t, "Oficina de Gerencia y Presupuesto");
const rc = [], votos = [], med = [];
for (const v of V) {
  const b = HB.find((x) => x.m === v.medida), prim = b.d === v.fecha, id = /SutraFilesGen\/(\d+)\//.exec(v.url)[1];
  if (!b || !Object.keys(v.votos).length) throw new Error("Sin votos: " + v.medida + " " + v.fecha);
  add(v.url, `${v.medida}: ${v.evento} (SUTRA, ${v.fecha})`, OSL, v.fecha);
  const arch = decodeURIComponent(v.url.split("/").pop()), ficha = "https://sutra.oslpr.org/medidas/" + id;
  if (prim) { add(ficha, `Ficha de la medida en SUTRA: ${v.medida}`, OSL); med.push([v.medida, ficha, b.st_es, b.st_en]); }
  const n = (k) => prim ? b[k] : (v[k === "note_es" ? "publica_es" : "publica_en"].join(" ") || null);
  rc.push([v.medida, v.fecha, v.resultado, ...v.totales, n("note_es"), n("note_en"), v.url, `PDF oficial de la votación (${arch}); ficha en SUTRA: ${ficha}`]);
  for (const [p, x] of Object.entries(v.votos)) votos.push([v.medida, v.fecha, p, x, v.url]);
}
const filas = (L, f) => L.map((x) => "  (" + f(x).join(", ") + ")").join(",\n");
const val = (x) => typeof x === "number" ? String(x) : q(x);

const sql = `-- =====================================================================
-- Borinquen · Voto de cada representante en las medidas de la lista de la Cámara, del PDF oficial (SUTRA),
-- y fuente oficial en lugar de prensa o Wikipedia donde existe.
-- ARCHIVO GENERADO por scripts/generar-votos-medidas.mjs a partir de data/fuentes/votos-medidas-2025.json
-- y data/data.js. No editar a mano.
-- =====================================================================
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, v.publisher, v.url, v.published_on::date, '${HOY}'::date
from (values
${filas([...fuentes.values()], (x) => x.map(q))}
) as v(title, publisher, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

create temporary table vm_rc (code text, d date, outcome text, y int, n int, a int, x int, note_es text, note_en text, url text, loc text) on commit drop;
insert into vm_rc values
${filas(rc, (x) => x.map(val))};

-- Votaciones que ya estaban con una fuente no oficial: pasan al PDF oficial, con sus cuatro totales
update public.roll_calls r set outcome = t.outcome, yes_count = t.y, no_count = t.n, abstain_count = t.a, absent_count = t.x,
  note_es = t.note_es, note_en = t.note_en, source_id = (select min(id) from public.sources where url = t.url), source_locator = t.loc
from vm_rc t join public.measures m on m.code = t.code
where r.measure_id = m.id and r.chamber = 'house' and r.voted_on = t.d;

insert into public.roll_calls (measure_id, chamber, voted_on, outcome, yes_count, no_count, abstain_count, absent_count, note_es, note_en, source_id, source_locator)
select m.id, 'house', t.d, t.outcome, t.y, t.n, t.a, t.x, t.note_es, t.note_en, (select min(id) from public.sources where url = t.url), t.loc
from vm_rc t join public.measures m on m.code = t.code
where not exists (select 1 from public.roll_calls r where r.measure_id = m.id and r.chamber = 'house' and r.voted_on = t.d);

create temporary table vm_v (code text, d date, person text, value text, url text) on commit drop;
insert into vm_v values
${filas(votos, (x) => x.map(q))};

insert into public.roll_call_votes (roll_call_id, person_id, value, source_id)
select r.id, p.id, t.value::public.vote_value, (select min(id) from public.sources where url = t.url)
from vm_v t join public.measures m on m.code = t.code
join public.roll_calls r on r.measure_id = m.id and r.chamber = 'house' and r.voted_on = t.d
join public.people p on p.full_name = t.person
on conflict (roll_call_id, person_id) do update set value = excluded.value, source_id = excluded.source_id;

-- Estado y fuente de cada medida: su ficha en SUTRA
update public.measures m set source_id = (select min(id) from public.sources where url = t.url), source_locator = 'Ficha de la medida en SUTRA',
  status_es = case when m.law_number is null then t.st_es else m.status_es end, status_en = case when m.law_number is null then t.st_en else m.status_en end
from (values
${filas(med, (x) => x.map(q))}
) as t(code, url, st_es, st_en)
where m.code = t.code and m.source_id in (select id from public.sources where kind <> 'official');

update public.measure_authors a set source_id = (select min(id) from public.sources where url = t.url), source_locator = 'Ficha de la medida en SUTRA'
from (values
${filas(med, (x) => x.slice(0, 2).map(q))}
) as t(code, url) join public.measures m on m.code = t.code
where a.measure_id = m.id and a.source_id in (select id from public.sources where kind <> 'official');

-- Partidos: el escrutinio oficial de 2024. Cuatrienio: la Constitución (Art. III)
update public.parties set source_id = ${src(CEE.u)}
where source_id in (select id from public.sources where kind <> 'official');
update public.terms set source_id = ${src(CONST.u)}
where id = '2025-2029' and source_id in (select id from public.sources where kind <> 'official');

-- Escaños: distrito y partido según el perfil oficial de cada legislador
update public.memberships set source_locator = replace(source_locator, 'Distrito según Metro Puerto Rico (14 ene. 2025).', 'Distrito: perfil oficial del Senado.')
where body = 'senate' and source_locator like 'Distrito según Metro Puerto Rico (14 ene. 2025).%';
update public.memberships set source_locator = replace(source_locator, ' La página del Senado la identifica como independiente; Metro la identificó como Proyecto Dignidad (PD) al juramentar.', ' La página del Senado la identifica como independiente.')
where body = 'senate' and source_locator like '%Metro la identificó%';
update public.memberships set source_locator = replace(source_locator, 'Partido según Metro Puerto Rico (14 ene. 2025), salvo los siete integrantes cuyo partido indica la página oficial.', 'Distrito y partido: ficha oficial de la Cámara.')
where body = 'house' and source_locator like 'Partido según Metro Puerto Rico%';

-- Los PDF que ya estaban guardados se atan a su votación
update public.measure_documents d set roll_call_id = rc.id
from public.roll_calls rc join public.sources s on s.id = rc.source_id
where d.doc_type = 'vote' and d.roll_call_id is null and rc.measure_id = d.measure_id and rc.voted_on = d.event_on
  and s.url = (select s2.url from public.sources s2 where s2.id = d.source_id);
`;
const out = `supabase/migrations/${ver}_datos_votos_medidas_camara.sql`;
writeFileSync(join(root, out), sql);
console.log(`${out}: ${fuentes.size} fuentes, ${rc.length} votaciones, ${votos.length} votos, ${med.length} medidas`);
