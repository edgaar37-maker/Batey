// Genera la migración con los datos de la Asamblea Legislativa 2025–2029
// a partir de data/data.js. Uso: node scripts/generar-datos-legislatura.mjs
//
// Regla: cada fila cita una fuente que ya está en data/data.js. Lo que la
// fuente no dice se deja vacío (null) en vez de inventarlo.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = "supabase/migrations/20261125230100_datos_legislatura_2025.sql";

const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(root, "data/data.js"), "utf8"), ctx);
const D = ctx.window.PR_DATA;

const q = (v) => v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const row = (vals) => "  (" + vals.map(q).join(", ") + ")";
const insert = (table, cols, rows) => rows.length
  ? `insert into public.${table} (${cols.join(", ")}) values\n${rows.map(row).join(",\n")};\n` : "";

// ---------------------------------------------------------------- fuentes
const sources = [];
const srcByUrl = new Map();
function src(url, title, kind, accessed, publisher) {
  if (srcByUrl.has(url)) return srcByUrl.get(url);
  const host = new URL(url).hostname.replace(/^www\./, "");
  const pub = publisher || ({
    "senado.pr.gov": "Senado de Puerto Rico", "camara.pr.gov": "Cámara de Representantes de Puerto Rico",
    "sutra.oslpr.org": "Oficina de Servicios Legislativos", "bvirtualogp.pr.gov": "Oficina de Gerencia y Presupuesto",
    "metro.pr": "Metro Puerto Rico", "elnuevodia.com": "El Nuevo Día", "primerahora.com": "Primera Hora",
    "noticel.com": "NotiCel", "en.wikipedia.org": "Wikipedia",
  })[host] || host;
  const id = sources.length + 1;
  sources.push([id, kind || (/\.pr\.gov$|oslpr\.org$/.test(host) ? "official" : host === "en.wikipedia.org" ? "other" : "press"), title, pub, url, accessed]);
  srcByUrl.set(url, id);
  return id;
}

const SEN = D.members["senate-2025"], HOU = D.members["house-2025"];
const legS = D.legislature.find((t) => t.id === "senate-2025");
const legH = D.legislature.find((t) => t.id === "house-2025");
const find = (t, re) => { const s = t.sources.find((x) => re.test(x.url)); if (!s) throw new Error("Fuente no hallada: " + re); return s; };

const sSen = find(legS, /senado\.pr\.gov\/senadores/), sHou = find(legH, /camara\.pr\.gov/);
const sMetro = find(legS, /metro\.pr/), sElec = find(legS, /2024_Puerto_Rican_general_election/);
const sWikiSen = find(legS, /wiki\/Senate_of_Puerto_Rico/);
const SRC_SEN = src(sSen.url, sSen.title, "official", SEN.as_of);
const SRC_HOU = src(sHou.url, sHou.title, "official", HOU.as_of);
const SRC_METRO = src(sMetro.url, sMetro.title, "press", SEN.as_of);
const SRC_ELEC = src(sElec.url, sElec.title, "other", SEN.as_of);
const SRC_WSEN = src(sWikiSen.url, sWikiSen.title, "other", SEN.as_of);

// ---------------------------------------------------------------- partidos y cuatrienio
// Nombres: data/i18n.js. Colores: elección de diseño de Batey (no es un dato oficial).
const PARTIES = [
  ["PNP", "Partido Nuevo Progresista", "New Progressive Party", "#1E50A2", SRC_ELEC],
  ["PPD", "Partido Popular Democrático", "Popular Democratic Party", "#B81D2A", SRC_ELEC],
  ["PIP", "Partido Independentista Puertorriqueño", "Puerto Rican Independence Party", "#1E8449", SRC_ELEC],
  ["PD", "Proyecto Dignidad", "Dignity Project", "#7A5A9E", SRC_ELEC],
  ["IND", "Independiente", "Independent", "#8A8F99", SRC_SEN],
];
const pcode = (p) => (p === "Ind." ? "IND" : p);
const TERM = "2025-2029";
if (legS.start !== legH.start || legS.end !== legH.end) throw new Error("Las fechas del cuatrienio no coinciden entre cuerpos");

// ---------------------------------------------------------------- personas y escaños
const people = [], memberships = [], leadership = [];
const personId = new Map();
function addMembers(M, body, SRC, extraLoc) {
  for (const m of M.members) {
    if (personId.has(m.name)) throw new Error("Nombre repetido: " + m.name);
    const pid = people.length + 1;
    personId.set(m.name, pid);
    people.push([pid, m.name, SRC, null]);
    const seat = m.added ? "added" : m.seat === "al" ? "at_large" : "district";
    const district = seat === "district" ? String(body === "senate" ? m.area : m.district) : null;
    if (seat === "district" && (!district || district === "undefined")) throw new Error("Escaño sin distrito: " + m.name);
    const loc = [extraLoc(m), m.note_es].filter(Boolean).join(" ");
    const mid = memberships.length + 1;
    // Fecha de inicio: la del cuatrienio, salvo que una nota indique una entrada posterior (se deja vacía).
    const starts = m.note_es ? null : legS.start;
    memberships.push([mid, pid, body, TERM, pcode(m.party), seat, district, starts, null, SRC, loc || null]);
    if (m.role_es) leadership.push([mid, m.role_es, m.role_en, null, null, SRC, null]);
  }
}
addMembers(SEN, "senate", SRC_SEN, (m) => m.name === "Joanne M. Rodríguez Veve"
  ? "Distrito según Metro Puerto Rico (14 ene. 2025). La página del Senado la identifica como independiente; Metro la identificó como Proyecto Dignidad (PD) al juramentar."
  : m.seat === "d" ? "Distrito según Metro Puerto Rico (14 ene. 2025)." : null);
addMembers(HOU, "house", SRC_HOU, () => "Partido según Metro Puerto Rico (14 ene. 2025), salvo los siete integrantes cuyo partido indica la página oficial.");

// ---------------------------------------------------------------- medidas y votaciones
const SV = D.senVotes, HB = D.houseBills;
if (SV.term !== "2025" || HB.term !== "2025") throw new Error("Votaciones de otro cuatrienio");
const sSutra = SV.src.find((x) => /sutra/.test(x.u));
const SRC_SUTRA = src(sSutra.u, sSutra.t, "official", SV.asof);

const measures = [], authors = [], rollCalls = [], votes = [];
const measureId = new Map();
const lawNo = (st) => { const r = /^Ley (\d+-\d{4})$/.exec(st || ""); return r ? r[1] : null; };
const origin = (code) => /del S\./.test(code) ? "senate" : /de la C\./.test(code) ? "house" : null;
function addMeasure(v, SRC, admin) {
  if (measureId.has(v.m)) return measureId.get(v.m);
  const id = measures.length + 1;
  if (!origin(v.m)) throw new Error("Origen desconocido: " + v.m);
  measures.push([id, v.m, origin(v.m), v.es, v.en, v.st_es || null, v.st_en || null, lawNo(v.st_es), !!admin, SRC, null]);
  measureId.set(v.m, id);
  return id;
}

const VAL = { y: "yes", n: "no", a: "abstain", ab: "absent" };
for (const v of SV.list) {
  const mid = addMeasure(v, SRC_SUTRA, false);
  const S = src(v.u, "Acta del Senado, " + new Date(v.d + "T12:00:00Z").toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), "official", SV.asof);
  const c = { y: 0, n: 0, a: 0 };
  for (const x of Object.values(v.v)) c[x]++;
  const rc = rollCalls.length + 1;
  rollCalls.push([rc, mid, "senate", v.d, c.y > c.n ? "passed" : "failed", false, c.y, c.n, c.a, null,
    [v.note_es, "Conteos calculados con los votos que nombra el acta; los demás senadores figuran como «no votó»."].filter(Boolean).join(" "),
    [v.note_en, "Counts computed from the votes named in the record; other senators are shown as 'did not vote'."].filter(Boolean).join(" "),
    S, null]);
  for (const [name, x] of Object.entries(v.v)) {
    if (!personId.has(name)) throw new Error("Senador no hallado: " + name);
    votes.push([rc, personId.get(name), VAL[x], S, null]);
  }
}
for (const v of HB.list) {
  const first = v.src[0], last = v.src[v.src.length - 1];
  const S1 = src(first.u, first.t, null, HB.asof), SL = src(last.u, last.t, null, HB.asof);
  const known = measureId.has(v.m);
  const mid = addMeasure(v, SL, v.org === "adm");
  if (known) { // misma medida que en el Senado: el estado más reciente es el de la Cámara
    const m = measures[mid - 1]; m[5] = v.st_es || m[5]; m[6] = v.st_en || m[6]; m[7] = lawNo(v.st_es) || m[7]; m[9] = SL;
  }
  for (const n of v.au || []) {
    if (!personId.has(n)) throw new Error("Autor no hallado: " + n);
    authors.push([mid, personId.get(n), S1, null]);
  }
  const t = v.t;
  const rc = rollCalls.length + 1;
  const noCount = t ? "La fuente no informa el conteo." : "La Cámara lo aprobó; la fuente no informa el conteo.";
  rollCalls.push([rc, mid, "house", v.d, t && (t.n || 0) > t.y ? "failed" : "passed", false,
    t ? t.y : null, t && t.n != null ? t.n : null, null, t && t.ab != null ? t.ab : null,
    [v.note_es, t ? null : noCount, "La Cámara no publica el voto individual: solo se registran los votos que la prensa atribuyó por nombre."].filter(Boolean).join(" "),
    [v.note_en, t ? null : "The House passed it; the source does not report the tally.", "The House does not publish individual votes: only votes the press attributed by name are recorded."].filter(Boolean).join(" "),
    S1, null]);
  for (const [name, x] of Object.entries(v.nv || {})) {
    if (!personId.has(name)) throw new Error("Representante no hallado: " + name);
    votes.push([rc, personId.get(name), VAL[x], S1, null]);
  }
}

// ---------------------------------------------------------------- SQL
const ids = ["sources", "people", "memberships", "leadership_roles", "measures", "roll_calls"];
let sql = `-- =====================================================================
-- Batey · Fase 1 · Datos de la Asamblea Legislativa 2025–2029
--
-- ARCHIVO GENERADO por scripts/generar-datos-legislatura.mjs a partir de
-- data/data.js. No editar a mano: corregir los datos y volver a generar
-- (o, una vez fusionado, hacer una migración nueva).
--
-- Importación inicial: la revisión en dos pasos de esta carga es la PR en
-- GitHub. Cada fila queda en audit_log sin autor (importación del sistema).
-- =====================================================================

`;
sql += insert("sources", ["id", "kind", "title", "publisher", "url", "accessed_on"], sources);
sql += insert("parties", ["code", "name_es", "name_en", "color", "source_id"], PARTIES);
sql += insert("terms", ["id", "starts_on", "ends_on", "source_id"], [[TERM, legS.start, legS.end, SRC_WSEN]]);
sql += insert("people", ["id", "full_name", "source_id", "source_locator"], people);
sql += insert("memberships", ["id", "person_id", "body", "term_id", "party_code", "seat_type", "district", "starts_on", "ends_on", "source_id", "source_locator"], memberships);
sql += insert("leadership_roles", ["membership_id", "title_es", "title_en", "starts_on", "ends_on", "source_id", "source_locator"], leadership);
sql += insert("measures", ["id", "code", "origin", "title_es", "title_en", "status_es", "status_en", "law_number", "admin_bill", "source_id", "source_locator"], measures);
sql += insert("measure_authors", ["measure_id", "person_id", "source_id", "source_locator"], authors);
sql += insert("roll_calls", ["id", "measure_id", "chamber", "voted_on", "outcome", "voice_vote", "yes_count", "no_count", "abstain_count", "absent_count", "note_es", "note_en", "source_id", "source_locator"], rollCalls);
sql += insert("roll_call_votes", ["roll_call_id", "person_id", "value", "source_id", "source_locator"], votes);
sql += "\n-- Las identidades siguen después de los ids importados\n";
for (const t of ids) sql += `select setval(pg_get_serial_sequence('public.${t}', 'id'), (select max(id) from public.${t}));\n`;

writeFileSync(join(root, OUT), sql);
console.log(`${OUT}: ${sources.length} fuentes, ${people.length} personas, ${memberships.length} escaños, ${leadership.length} cargos, ${measures.length} medidas, ${rollCalls.length} votaciones, ${votes.length} votos`);
