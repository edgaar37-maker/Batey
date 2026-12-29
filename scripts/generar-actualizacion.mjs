// Genera UNA migración nueva con solo lo que cambió en las fuentes oficiales desde la
// última versión fusionada (git BASE, por omisión HEAD): leyes nuevas o con datos
// cambiados, el PDF de cada ley nueva, las votaciones nuevas con sus votos, los autores de cada ley, las medidas de
// cada senador, los nombramientos del gobernante y las órdenes
// ejecutivas nuevas o con estatus cambiado, y el calendario del Senado (eventos y PDF de cada
// sesión). Las migraciones ya fusionadas nunca se tocan.
//
// La usa .github/workflows/actualizar-fuentes.yml después de leer SUTRA y el Departamento
// de Estado. Reutiliza los generadores de siempre (generar-documentos, generar-votos,
// generar-ordenes) con inventarios recortados a lo nuevo, así el SQL es el mismo ya probado.
//
// Uso: node scripts/generar-actualizacion.mjs
//   BASE=<commit>  versión con la que se compara (por omisión HEAD)
// Escribe supabase/migrations/<AAAAMMDDHHMMSS>_actualizacion_fuentes.sql si hay algo nuevo y
// un resumen en data/fuentes/.actualizacion/resumen.md (para la descripción de la PR).
// Imprime «cambios=1» o «cambios=0» (para $GITHUB_OUTPUT).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE || "HEAD";
const TMP = join(root, "data/fuentes/.actualizacion");
mkdirSync(TMP, { recursive: true });
const actual = (f) => existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), "utf8")) : null;
const base = (f) => {
  try { return JSON.parse(execFileSync("git", ["show", `${BASE}:${f}`], { cwd: root, encoding: "utf8", maxBuffer: 1 << 30 })); }
  catch { return null; }
};
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const node = (...a) => execFileSync("node", a, { cwd: root, encoding: "utf8" }).trim();
const partes = [], resumen = [], pendientes = [], dudasVotos = [];
const n = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;

// --- 1. Leyes nuevas o con datos cambiados (listado de SUTRA) ----------------------------
// Nombre de cada campo en el resumen (lo lee el dueño en la PR y en el reporte diario)
const CAMPO_LEY = { medida: "medida", medida_sutra: "ficha en SUTRA", camara_origen: "cuerpo de origen", firma: "fecha de firma",
  efectividad: "vigencia", titulo: "título", tema: "tema", subtema: "subtema", ficha: "enlace de la ficha" };
const L = "data/fuentes/leyes-2025-2028-sutra.json";
const leyes = actual(L), leyesAntes = base(L);
const antes = new Map((leyesAntes?.leyes || []).map((l) => [l.ley, l]));
const nuevas = leyes.leyes.filter((l) => !antes.has(l.ley));
const cambiadas = leyes.leyes.filter((l) => antes.has(l.ley) && JSON.stringify(antes.get(l.ley)) !== JSON.stringify(l));
if (nuevas.length || cambiadas.length) {
  const filas = [...nuevas, ...cambiadas];
  const acc = leyes.consultado.slice(0, 10);
  partes.push(`-- Leyes del cuatrienio: ${nuevas.length} nuevas y ${cambiadas.length} con datos cambiados en SUTRA
-- (consultado el ${acc}; ${L}). Cada ley lleva su ficha oficial como fuente.
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official', v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, date '${acc}'
from (values
${filas.map((l) => `  (${q(l.ficha)}, ${q(`Ley ${l.ley} (${l.medida}) — SUTRA`)}, ${q(l.firma)})`).join(",\n")}
) v (url, title, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

insert into public.measures (code, origin, title_es, title_en, status_es, status_en, law_number,
                             source_id, source_locator, signed_on, effective_on, topic_es, subtopic_es)
select m.code, m.origin, m.title_es, null, m.status_es, m.status_en, m.law_number,
       (select s.id from public.sources s where s.url = m.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1),
       'Ficha de la ley en SUTRA', m.signed_on::date, m.effective_on::date, m.topic_es, m.subtopic_es
from (values
${filas.map((l) => "  (" + [l.medida, l.camara_origen, l.titulo, "Ley " + l.ley, "Law " + l.ley, l.ley, l.ficha, l.firma, l.efectividad, l.tema, l.subtema].map(q).join(", ") + ")").join(",\n")}
) m (code, origin, title_es, status_es, status_en, law_number, url, signed_on, effective_on, topic_es, subtopic_es)
on conflict (code) do update set
  origin = excluded.origin, title_es = excluded.title_es, status_es = excluded.status_es, status_en = excluded.status_en,
  law_number = excluded.law_number, source_id = excluded.source_id, source_locator = excluded.source_locator,
  signed_on = excluded.signed_on, effective_on = excluded.effective_on,
  topic_es = excluded.topic_es, subtopic_es = excluded.subtopic_es;
`);
  if (nuevas.length) resumen.push(`- **${n(nuevas.length, "ley nueva", "leyes nuevas")}** en SUTRA: ${nuevas.map((l) => `[Ley ${l.ley}](${l.ficha}) (${l.medida})`).join(", ")}`);
  if (cambiadas.length) resumen.push(`- **${n(cambiadas.length, "ley", "leyes")} con datos cambiados** en SUTRA: ${cambiadas.map((l) => {
    const a = antes.get(l.ley); return `[Ley ${l.ley}](${l.ficha}) (${Object.keys(l).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(l[k])).map((k) => CAMPO_LEY[k] || k).join(", ")})`;
  }).join("; ")}`);
}

// Documentos nuevos de un inventario: los que no estaban (por URL) en la versión fusionada
const nuevosDocs = (f) => {
  const ya = new Set((base(f)?.documentos || []).map((d) => d.url));
  const inv = actual(f);
  return inv ? { ...inv, documentos: inv.documentos.filter((d) => !ya.has(d.url)) } : null;
};
const recortado = (nombre, inv) => { const p = join(TMP, nombre); writeFileSync(p, JSON.stringify(inv)); return p; };
const sqlDe = (p) => readFileSync(p, "utf8").replace(/^-- =+\n(--.*\n)*-- =+\n/, "");

// --- 2. PDF de cada ley nueva (ficha de SUTRA, trámite «Ley Núm.») -----------------------
const dl = nuevosDocs("data/fuentes/documentos-leyes-2025.json");
if (dl?.documentos.length) {
  const out = join(TMP, "leyes-pdf.sql");
  node("scripts/generar-documentos.mjs", recortado("documentos-leyes.json", dl), out);
  partes.push(`-- PDF oficial de ${dl.documentos.length} leyes (copia exacta en R2 al fusionar; documentos.yml la verifica)\n` + sqlDe(out));
  resumen.push(`- **PDF oficial de ${n(dl.documentos.length, "ley", "leyes")}**, verificado con su huella SHA-256: ${dl.documentos.map((d) => `Ley ${d.ley}`).join(", ")}`);
}

// --- 3. Votaciones finales nuevas (PDF de votación de SUTRA y voto de cada legislador) ----
const dv = nuevosDocs("data/fuentes/votos-sutra-2025.json");
if (dv?.documentos.length) {
  const out = join(TMP, "votos.sql");
  console.error(node("scripts/generar-votos.mjs", recortado("votos-sutra.json", dv), out));
  partes.push(`-- ${dv.documentos.length} PDF de votación final nuevos, con los votos que se leyeron de cada uno\n` + sqlDe(out));
  const ext = new Map(actual("data/fuentes/votos-extraidos-2025.json").votaciones.map((x) => [x.ruta, x]));
  const est = dv.documentos.reduce((a, d) => { const e = ext.get(d.ruta)?.estado || "sin leer"; a[e] = (a[e] || 0) + 1; return a; }, {});
  resumen.push(`- **${n(dv.documentos.length, "votación final nueva", "votaciones finales nuevas")}** (${[...new Set(dv.documentos.map((d) => "Ley " + d.ley))].join(", ")}). Lectura de los votos: ${Object.entries(est).map(([k, n]) => `${n} ${k}`).join(", ")}`);
  const raras = dv.documentos.filter((d) => (ext.get(d.ruta)?.estado || "sin leer") !== "completo");
  if (raras.length) dudasVotos.push(`Votaciones cuyo voto por legislador no cuadra del todo con los totales oficiales (estado «deducido», «sin_votos» o sin leer): ${[...new Set(raras.map((d) => "Ley " + d.ley))].join(", ")}. Ver data/fuentes/votos-extraidos-2025.json.`);
}

// --- 3b. Autores y coautores de las leyes nuevas o con autores cambiados (pestaña «Autores» de SUTRA) ---
const AU = "data/fuentes/autores-leyes-2025.json";
const au = actual(AU), auAntes = base(AU);
if (au) {
  const prev = new Map((auAntes?.leyes || []).map((l) => [l.ley, JSON.stringify(l)]));
  const filas = au.leyes.filter((l) => prev.get(l.ley) !== JSON.stringify(l));
  if (filas.length) {
    const out = join(TMP, "autores.sql");
    console.error(node("scripts/generar-autores.mjs", recortado("autores.json", { ...au, leyes: filas }), out));
    const nuevasA = filas.filter((l) => !prev.has(l.ley));
    partes.push(`-- Autores y coautores (SUTRA) de ${n(filas.length, "ley", "leyes")}: ${nuevasA.length} nuevas y ${filas.length - nuevasA.length} con cambios\n` + sqlDe(out));
    const sin = [...new Set(filas.flatMap((l) => l.autores.filter((a) => !a.grupo && !a.persona).map((a) => `${a.nombre_sutra} (${a.cargo_sutra})`)))];
    resumen.push(`- **Autores de ${n(filas.length, "ley", "leyes")}** según SUTRA: ${filas.map((l) => `[Ley ${l.ley}](${l.ficha_medida})${prev.has(l.ley) ? " (cambió)" : ""}`).join(", ")}` +
      (sin.length ? `. ⚠️ Sin atar a un legislador de la base (se muestran sin enlace): ${sin.join(", ")}` : ""));
  }
}

// --- 3c. Medidas de cada senador y cada representante nuevas o con trámite cambiado (SUTRA) ---
for (const [MS, quien, tmp] of [["data/fuentes/medidas-senado-2025.json", "los senadores", "medidas.sql"],
                                 ["data/fuentes/medidas-camara-2025.json", "los representantes", "medidas-camara.sql"]]) {
  const ms = actual(MS), msAntes = base(MS);
  if (!ms) continue;
  const prev = new Map((msAntes?.medidas || []).map((m) => [m.sutra, m]));
  const filas = ms.medidas.filter((m) => JSON.stringify(prev.get(m.sutra)) !== JSON.stringify(m));
  if (filas.length) {
    const out = join(TMP, tmp);
    console.error(node("scripts/generar-medidas.mjs", recortado(tmp.replace(".sql", ".json"), { ...ms, medidas: filas }), out));
    const nuevasM = filas.filter((m) => !prev.has(m.sutra));
    const etapa = filas.filter((m) => prev.has(m.sutra) && prev.get(m.sutra).etapa !== m.etapa);
    const vetos = filas.filter((m) => m.veto && !prev.get(m.sutra)?.veto);
    partes.push(`-- Medidas de ${quien} (SUTRA): ${nuevasM.length} nuevas y ${filas.length - nuevasM.length} con cambios\n` + sqlDe(out));
    const lista = (L) => L.slice(0, 30).map((m) => `[${m.medida}](${m.ficha_medida})`).join(", ") + (L.length > 30 ? ` y ${L.length - 30} más` : "");
    const sin = [...new Set(filas.flatMap((m) => m.autores.filter((a) => !a.grupo && !a.persona).map((a) => `${a.nombre_sutra} (${a.cargo_sutra})`)))];
    resumen.push(`- **Medidas de ${quien}** según SUTRA: ${n(nuevasM.length, "nueva", "nuevas")}${nuevasM.length ? ` (${lista(nuevasM)})` : ""}; ` +
      `${n(etapa.length, "cambió de etapa", "cambiaron de etapa")}${etapa.length ? ` (${lista(etapa)})` : ""}; ${filas.length - nuevasM.length - etapa.length} con otro cambio (último evento, título o autores)` +
      (sin.length ? `. ⚠️ Sin atar a un legislador de la base (se muestran sin enlace): ${sin.join(", ")}` : ""));
    if (vetos.length) resumen.push(`- **${n(vetos.length, "veto nuevo", "vetos nuevos")}** según SUTRA: ${vetos.map((m) => `[${m.medida}](${m.ficha_medida}) (${m.veto.evento}, ${m.veto.fecha})`).join(", ")}`);
  }
}

// --- 3d. PDF de cada veto expreso nuevo (trámites de la ficha en SUTRA; scripts/sutra_vetos.py) ---
const dvt = nuevosDocs("data/fuentes/documentos-vetos-2025.json");
if (dvt?.documentos.length) {
  const out = join(TMP, "vetos-pdf.sql");
  node("scripts/generar-documentos.mjs", recortado("documentos-vetos.json", dvt), out);
  partes.push(`-- PDF oficial de ${dvt.documentos.length} vetos (copia exacta en R2 al fusionar; documentos.yml la verifica)\n` + sqlDe(out));
  resumen.push(`- **PDF oficial de ${n(dvt.documentos.length, "veto", "vetos")}**, verificado con su huella SHA-256: ${dvt.documentos.map((d) => `[${d.medida}](${d.url})`).join(", ")}`);
}

// --- 3d-2. Informes de comisión y entirillados nuevos de los proyectos en trámite (scripts/sutra_informes.py) ---
const dif = nuevosDocs("data/fuentes/documentos-informes-2025.json");
if (dif?.documentos.length) {
  const out = join(TMP, "informes.sql");
  node("scripts/generar-documentos.mjs", recortado("documentos-informes.json", dif), out);
  partes.push(`-- ${dif.documentos.length} informes de comisión y entirillados (copia exacta en R2 al fusionar; documentos.yml la verifica)\n` + sqlDe(out));
  const L = [...new Map(dif.documentos.map((d) => [d.medida, d.ficha]))];
  resumen.push(`- **${n(dif.documentos.length, "informe de comisión o entirillado nuevo", "informes de comisión y entirillados nuevos")}** de las medidas ${L.slice(0, 30).map(([m, f]) => `[${m}](${f})`).join(", ")}${L.length > 30 ? ` y ${L.length - 30} más` : ""}`);
}

// --- 3e. Nombramientos del gobernante nuevos o con trámite cambiado y PDF nuevos de su trámite (SUTRA) ---
{
  const NF = "data/fuentes/nombramientos-2025.json", nm = actual(NF), nmAntes = base(NF);
  const dnm = nuevosDocs("data/fuentes/documentos-nombramientos-2025.json");
  if (nm) {
    const prev = new Map((nmAntes?.nombramientos || []).map((x) => [x.sutra, x]));
    const filas = nm.nombramientos.filter((x) => JSON.stringify(prev.get(x.sutra)) !== JSON.stringify(x));
    if (filas.length || dnm?.documentos.length) {
      const out = join(TMP, "nombramientos.sql");
      console.error(node("scripts/generar-nombramientos.mjs", recortado("nombramientos.json", { ...nm, nombramientos: filas }),
        dnm?.documentos.length ? recortado("documentos-nombramientos.json", dnm) : "-", out));
      const nuevosN = filas.filter((x) => !prev.has(x.sutra));
      const estado = filas.filter((x) => prev.has(x.sutra) && prev.get(x.sutra).estado !== x.estado);
      partes.push(`-- Nombramientos (SUTRA): ${nuevosN.length} nuevos, ${filas.length - nuevosN.length} con cambios y ${dnm?.documentos.length || 0} PDF nuevos\n` + sqlDe(out));
      const lista = (L) => L.slice(0, 30).map((x) => `[${x.codigo_sutra}](${x.ficha}) ${x.nominado || x.titulo}`).join("; ") + (L.length > 30 ? ` y ${L.length - 30} más` : "");
      resumen.push(`- **Nombramientos** según SUTRA: ${n(nuevosN.length, "nuevo", "nuevos")}${nuevosN.length ? ` (${lista(nuevosN)})` : ""}; ` +
        `${n(estado.length, "cambió de estado", "cambiaron de estado")}${estado.length ? ` (${estado.slice(0, 30).map((x) => `[${x.codigo_sutra}](${x.ficha}) ${x.estado_evento || x.estado}`).join("; ")})` : ""}; ` +
        `${filas.length - nuevosN.length - estado.length} con otro cambio; ${n(dnm?.documentos.length || 0, "PDF nuevo", "PDF nuevos")} de su trámite, con su huella SHA-256`);
    }
  }
}

// --- 4. Órdenes ejecutivas nuevas o con estatus cambiado (Departamento de Estado) ---------
const O = "data/fuentes/ordenes-ejecutivas.json";
const ord = actual(O), ordAntes = base(O);
if (ord && ordAntes) {
  const clave = (o) => `${o.numero}|${o.fecha}|${o.url}`;
  // El listado repite algunas órdenes tal cual: se cuentan, no solo se comparan
  const cuenta = new Map();
  for (const o of ordAntes.ordenes) cuenta.set(clave(o), (cuenta.get(clave(o)) || 0) + 1);
  const nuevasO = ord.ordenes.filter((o) => { const n = cuenta.get(clave(o)) || 0; if (n) { cuenta.set(clave(o), n - 1); return false; } return true; });
  // Solo se actualiza una orden que aparece una vez (mismo número y fecha) antes y ahora: con
  // repeticiones no se sabe cuál cambió, y queda como aviso para revisarla a mano.
  const grupos = (lista) => lista.reduce((m, o) => m.set(`${o.numero}|${o.fecha}`, [...(m.get(`${o.numero}|${o.fecha}`) || []), o]), new Map());
  const gAntes = grupos(ordAntes.ordenes), gAhora = grupos(ord.ordenes);
  const porNumFecha = new Map([...gAntes].filter(([k, v]) => v.length === 1 && gAhora.get(k)?.length === 1).map(([k, v]) => [k, v[0]]));
  const firma = (o) => JSON.stringify([o.estatus, o.titulo, o.sha256 || null]);
  const repetidasCambiadas = [...gAhora].filter(([k, v]) => gAntes.has(k) && !porNumFecha.has(k) &&
    JSON.stringify(v.map(firma).sort()) !== JSON.stringify(gAntes.get(k).map(firma).sort())).map(([k]) => k.split("|")[0]);
  const conFecha = nuevasO.filter((o) => o.fecha);
  if (conFecha.length) {
    const out = join(TMP, "ordenes.sql");
    node("scripts/generar-ordenes.mjs", out, recortado("ordenes.json", { ...ord, ordenes: conFecha }), "data/fuentes/documentos-ordenes-ejecutivas.json", "--sin-repetir");
    partes.push(`-- ${conFecha.length} órdenes ejecutivas nuevas en el listado del Departamento de Estado\n` + sqlDe(out));
    resumen.push(`- **${n(conFecha.length, "orden ejecutiva nueva", "órdenes ejecutivas nuevas")}**: ${conFecha.map((o) => o.url ? `[${o.numero}](${encodeURI(o.url)})` : o.numero).join(", ")}`);
  }
  // Cambios en órdenes que ya estaban: estatus (p. ej. Activa → Derogada), título o un PDF que antes no estaba
  const cambios = [];
  const docsO = new Map((actual("data/fuentes/documentos-ordenes-ejecutivas.json")?.documentos || []).map((d) => [d.url, d]));
  for (const o of ord.ordenes) {
    const a = porNumFecha.get(`${o.numero}|${o.fecha}`);
    if (!a || !o.fecha || nuevasO.includes(o)) continue;
    const sets = [];
    if (a.estatus !== o.estatus) sets.push(`status = ${q(o.estatus)}`);
    if (a.titulo !== o.titulo) sets.push(`title = ${q(o.titulo)}`);
    const d = o.sha256 && docsO.get(o.url);
    if (!a.sha256 && d && d.sha256 === o.sha256)
      sets.push(`storage_path = ${q(d.ruta)}, file_name = ${q(o.archivo)}, sha256 = ${q(o.sha256)}, bytes = ${o.bytes}`);
    if (sets.length && !cambios.some((c) => c.o.numero === o.numero && c.o.fecha === o.fecha)) cambios.push({ o, a, sets });
  }
  if (cambios.length) {
    partes.push(`-- ${cambios.length} órdenes ejecutivas con datos cambiados en el listado oficial\n` + cambios.map(({ o, sets }) =>
      `update public.executive_orders set ${sets.join(", ")}\nwhere number = ${q(o.numero)} and signed_on = ${q(o.fecha)}::date${sets.some((s) => s.startsWith("storage_path")) ? " and storage_path is null" : ""};`).join("\n") + "\n");
    resumen.push(`- **${n(cambios.length, "orden ejecutiva", "órdenes ejecutivas")} con cambios**: ${cambios.map(({ o, a }) =>
      `${o.numero}${a.estatus !== o.estatus ? ` (${a.estatus_es || "sin estatus"} → ${o.estatus_es || "sin estatus"})` : ""}${a.titulo !== o.titulo ? " (título)" : ""}${!a.sha256 && o.sha256 ? " (PDF ahora disponible)" : ""}`).join(", ")}`);
  }
  if (repetidasCambiadas.length)
    resumen.push(`- ⚠️ Revisar a mano: ${repetidasCambiadas.join(", ")} aparecen repetidas en el listado oficial y alguna cambió; no se actualizaron solas.`);
}

// --- 4b. Reglamentos nuevos o con datos cambiados y PDF nuevos (Registro de Reglamentos del Departamento de Estado) ---
{
  const RF = "data/fuentes/reglamentos-estado.json", rg = actual(RF), rgAntes = base(RF);
  const drg = nuevosDocs("data/fuentes/documentos-reglamentos-estado.json");
  const rres = actual("data/fuentes/.actualizacion/reglamentos.json");
  if (rg) {
    const k = (x) => `${x.numero}|${x.agencia}`;
    const prev = new Map((rgAntes?.reglamentos || []).map((x) => [k(x), x]));
    const filas = rg.reglamentos.filter((x) => JSON.stringify(prev.get(k(x))) !== JSON.stringify(x));
    if (filas.length || drg?.documentos.length) {
      const out = join(TMP, "reglamentos.sql");
      console.error(node("scripts/generar-reglamentos.mjs", recortado("reglamentos.json", { ...rg, reglamentos: filas }),
        drg?.documentos.length ? recortado("documentos-reglamentos.json", drg) : "-", out));
      const nuevosR = filas.filter((x) => !prev.has(k(x)));
      const retirados = filas.filter((x) => x.retirado && !prev.get(k(x))?.retirado);
      const estado = filas.filter((x) => prev.has(k(x)) && prev.get(k(x)).estatus !== x.estatus);
      partes.push(`-- Reglamentos (Departamento de Estado): ${nuevosR.length} nuevos, ${filas.length - nuevosR.length} con cambios y ${drg?.documentos.length || 0} PDF nuevos\n` + sqlDe(out));
      const lista = (L) => L.slice(0, 30).map((x) => `Reglamento ${x.numero} (${x.agencia})`).join("; ") + (L.length > 30 ? ` y ${L.length - 30} más` : "");
      resumen.push(`- **Reglamentos** del registro del Departamento de Estado: ${n(nuevosR.length, "nuevo", "nuevos")}${nuevosR.length ? ` (${lista(nuevosR)})` : ""}; ` +
        `${n(estado.length, "cambió de estatus", "cambiaron de estatus")}${estado.length ? ` (${estado.slice(0, 30).map((x) => `${x.numero}: ${prev.get(k(x)).estatus || "—"} → ${x.estatus || "—"}`).join("; ")})` : ""}; ` +
        `${n(drg?.documentos.length || 0, "PDF nuevo", "PDF nuevos")}, con su huella SHA-256`);
      // Muchos reglamentos que desaparecen de golpe suele ser una falla del registro, no una decisión: lo revisa el dueño
      if (retirados.length > 20) resumen.push(`- ⚠️ ${retirados.length} reglamentos ya no aparecen en el registro del Departamento de Estado (${lista(retirados)}). Se marcan «retirados», nunca se borran; conviene confirmar en el registro que no es una falla.`);
      else if (retirados.length) resumen.push(`- ${n(retirados.length, "reglamento ya no aparece", "reglamentos ya no aparecen")} en el registro (${lista(retirados)}): ${retirados.length === 1 ? "queda" : "quedan"} «retirado», sin borrar.`);
    }
  }
  for (const x of rres?.revisar || []) resumen.push(`- ⚠️ Revisar: ${x}`);
}

// --- 4c. Informes de auditoría nuevos o con datos cambiados y PDF nuevos (búsqueda oficial de la Oficina del Contralor) ---
{
  const CF = "data/fuentes/contralor-informes.json", ci = actual(CF), ciAntes = base(CF);
  const dci = nuevosDocs("data/fuentes/documentos-contralor-informes.json");
  const cres = actual("data/fuentes/.actualizacion/contralor-informes.json");
  if (ci) {
    const prev = new Map((ciAntes?.informes || []).map((x) => [x.id, x]));
    const filas = ci.informes.filter((x) => JSON.stringify(prev.get(x.id)) !== JSON.stringify(x));
    if (filas.length || dci?.documentos.length) {
      const out = join(TMP, "contralor.sql");
      console.error(node("scripts/generar-contralor-informes.mjs", recortado("contralor-informes.json", { ...ci, informes: filas }),
        dci?.documentos.length ? recortado("documentos-contralor.json", dci) : "-", out));
      const nuevosI = filas.filter((x) => !prev.has(x.id));
      const retirados = filas.filter((x) => x.retirado && !prev.get(x.id)?.retirado);
      partes.push(`-- Informes del Contralor: ${nuevosI.length} nuevos, ${filas.length - nuevosI.length} con cambios y ${dci?.documentos.length || 0} PDF nuevos\n` + sqlDe(out));
      const lista = (L) => L.slice(0, 30).map((x) => `${x.numero} (${x.entidad})`).join("; ") + (L.length > 30 ? ` y ${L.length - 30} más` : "");
      resumen.push(`- **Informes del Contralor**: ${n(nuevosI.length, "nuevo", "nuevos")}${nuevosI.length ? ` (${lista(nuevosI)})` : ""}; ` +
        `${n(filas.length - nuevosI.length - retirados.length, "con datos cambiados", "con datos cambiados")}; ${n(dci?.documentos.length || 0, "PDF nuevo", "PDF nuevos")}, con su huella SHA-256`);
      // Muchos informes que desaparecen de golpe suele ser una falla de la búsqueda, no una decisión: lo revisa el dueño
      if (retirados.length > 20) resumen.push(`- ⚠️ ${retirados.length} informes ya no aparecen en la búsqueda de la Oficina del Contralor (${lista(retirados)}). Se marcan «retirados», nunca se borran; conviene confirmar en la OCPR que no es una falla.`);
      else if (retirados.length) resumen.push(`- ${n(retirados.length, "informe ya no aparece", "informes ya no aparecen")} en la búsqueda de la OCPR (${lista(retirados)}): ${retirados.length === 1 ? "queda" : "quedan"} «retirado», sin borrar.`);
    }
  }
  for (const x of cres?.revisar || []) resumen.push(`- ⚠️ Revisar: ${x}`);
}

// --- 4d. Documentos de la Junta de Supervisión Fiscal: registros nuevos o cambiados y copias nuevas (por tandas) ---
{
  const JF = "data/fuentes/jsf-documentos.json", js = actual(JF), jsAntes = base(JF);
  const djs = nuevosDocs("data/fuentes/documentos-jsf.json");
  const jres = actual("data/fuentes/.actualizacion/jsf-documentos.json");
  if (js) {
    const LIS = ["biblioteca", "presupuesto", "contratos", "leyes"], rec = { ...js }, cuenta = {};
    let nuevosT = 0, cambiosT = 0;
    const retirados = [];
    for (const l of LIS) {
      const prev = new Map((jsAntes?.[l] || []).map((x) => [x.id, x]));
      rec[l] = (js[l] || []).filter((x) => JSON.stringify(prev.get(x.id)) !== JSON.stringify(x));
      const nu = rec[l].filter((x) => !prev.has(x.id)).length;
      nuevosT += nu; cambiosT += rec[l].length - nu;
      retirados.push(...rec[l].filter((x) => x.retirado && !prev.get(x.id)?.retirado).map((x) => `${l}: ${x.titulo_es || x.titulo_en || x.entidad || x.ley || x.id}`));
      cuenta[l] = nu;
    }
    if (nuevosT || cambiosT || djs?.documentos.length) {
      const out = join(TMP, "jsf.sql");
      console.error(node("scripts/generar-jsf.mjs", recortado("jsf-documentos.json", rec), djs?.documentos.length ? recortado("documentos-jsf.json", djs) : "-", out));
      partes.push(`-- Junta de Supervisión Fiscal: ${nuevosT} registros nuevos, ${cambiosT} con cambios y ${djs?.documentos.length || 0} copias nuevas\n` + sqlDe(out));
      const total = jres?.archivos, copias = jres?.copias;
      resumen.push(`- **Junta de Supervisión Fiscal**: ${n(nuevosT, "registro nuevo", "registros nuevos")} (biblioteca ${cuenta.biblioteca}, presupuesto ${cuenta.presupuesto}, contratos ${cuenta.contratos}, leyes ${cuenta.leyes}); ` +
        `${n(cambiosT, "con datos cambiados", "con datos cambiados")}; ${n(djs?.documentos.length || 0, "archivo copiado", "archivos copiados")}, con su huella SHA-256` +
        (total ? ` (${copias} de ${total} archivos ya copiados)` : ""));
      const lista = (L) => L.slice(0, 30).join("; ") + (L.length > 30 ? ` y ${L.length - 30} más` : "");
      if (retirados.length > 20) resumen.push(`- ⚠️ ${retirados.length} registros ya no aparecen en la biblioteca de la Junta (${lista(retirados)}). Se marcan «retirados», nunca se borran; conviene confirmar en la Junta que no es una falla.`);
      else if (retirados.length) resumen.push(`- ${n(retirados.length, "registro ya no aparece", "registros ya no aparecen")} en la biblioteca de la Junta (${lista(retirados)}): ${retirados.length === 1 ? "queda" : "quedan"} «retirado», sin borrar.`);
    }
  }
  for (const x of jres?.revisar || []) resumen.push(`- ⚠️ Revisar: ${x}`);
}

// --- 5. Calendario del Senado y de la Cámara: eventos nuevos, cambiados o retirados y PDF de cada sesión ----
for (const [CH, C, DC, SEN, CUERPO, DEL] of [
  ["senate", "data/fuentes/calendario-senado.json", "data/fuentes/documentos-calendario-senado.json", "Senado de Puerto Rico", "Senado", "del Senado"],
  ["house", "data/fuentes/calendario-camara.json", "data/fuentes/documentos-calendario-camara.json", "Cámara de Representantes de Puerto Rico", "Cámara", "de la Cámara"]]) {
const cal = actual(C), calAntes = base(C);
if (cal) {
  const prev = new Map((calAntes?.eventos || []).map((e) => [e.id, e]));
  const filas = cal.eventos.filter((e) => JSON.stringify(prev.get(e.id)) !== JSON.stringify(e));
  if (filas.length) {
    const acc = cal.consultado;
    const nuevosE = filas.filter((e) => !prev.has(e.id)), retirados = filas.filter((e) => e.estado === "retirado" && prev.get(e.id)?.estado !== "retirado");
    const arr = (a) => a.length ? `array[${a.map(q).join(", ")}]::text[]` : "'{}'::text[]";
    partes.push(`-- Calendario ${DEL}: ${filas.length} eventos nuevos o cambiados (consultado el ${acc}; ${C}).
-- Cada evento lleva su página oficial como fuente.
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official', v.title, '${SEN}', v.url, date '${acc}'
from (values
${filas.map((e) => `  (${q(e.url)}, ${q(`Calendario legislativo ${DEL}, evento ${e.id} (${e.fecha})`)})`).join(",\n")}
) v (url, title)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = '${SEN}');

insert into public.legislative_events (chamber, source_event_id, starts_on, starts_at, session_name, title, category,
                                       committee, place, chair, description, measure_codes, status, source_id)
select '${CH}', e.id, e.starts_on::date, e.starts_at::time, e.session_name, e.title, e.category,
       e.committee, e.place, e.chair, e.description, e.measure_codes, e.status,
       (select s.id from public.sources s where s.url = e.url and s.publisher = '${SEN}' order by s.id limit 1)
from (values
${filas.map((e) => "  (" + [String(e.id), e.url, e.fecha, e.hora, e.sesion, e.titulo, e.categoria, e.comision, e.lugar, e.encargado, e.descripcion].map(q).join(", ") + `, ${arr(e.medidas || [])}, ${q(e.estado === "retirado" ? "withdrawn" : "scheduled")})`).join(",\n")}
) e (id, url, starts_on, starts_at, session_name, title, category, committee, place, chair, description, measure_codes, status)
on conflict (chamber, source_event_id) do update set
  starts_on = excluded.starts_on, starts_at = excluded.starts_at, session_name = excluded.session_name,
  title = excluded.title, category = excluded.category, committee = excluded.committee, place = excluded.place,
  chair = excluded.chair, description = excluded.description, measure_codes = excluded.measure_codes,
  status = excluded.status, source_id = excluded.source_id;
`);
    const prox = nuevosE.filter((e) => e.fecha >= acc).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    resumen.push(`- **Calendario ${DEL}**: ${n(nuevosE.length, "evento nuevo", "eventos nuevos")}, ${filas.length - nuevosE.length - retirados.length} con cambios y ${retirados.length} retirados.` +
      (prox.length ? ` Próximos: ${prox.slice(0, 15).map((e) => `[${e.fecha} ${e.hora || ""} ${e.titulo}](${e.url})`).join("; ")}${prox.length > 15 ? "…" : ""}` : "") +
      (retirados.length ? ` Retirados: ${retirados.map((e) => `[${e.fecha} ${e.titulo}](${e.url})`).join("; ")}` : ""));
  }
}
const ds = nuevosDocs(DC);
if (ds?.documentos.length) {
  const docs = ds.documentos;
  partes.push(`-- ${docs.length} PDF de sesiones ${DEL} (Orden de los Asuntos o Calendario de Órdenes Especiales).
-- Copia exacta en R2 al fusionar; documentos.yml la verifica con su huella.
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official', v.title, '${SEN}', v.url, v.published_on::date, date '${ds.consultado}'
from (values
${docs.map((d) => `  (${q(d.url)}, ${q(`${d.titulo} — ${CUERPO}, sesión del ${d.fecha}`)}, ${q(d.fecha)})`).join(",\n")}
) v (url, title, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = '${SEN}');

insert into public.session_documents (chamber, kind, session_on, title, session_name, storage_path, file_name, sha256, bytes, source_id)
select '${CH}', d.kind, d.session_on::date, d.title, d.session_name, d.storage_path, d.file_name, d.sha256, d.bytes::int,
       (select s.id from public.sources s where s.url = d.url and s.publisher = '${SEN}' order by s.id limit 1)
from (values
${docs.map((d) => "  (" + [d.tipo, d.fecha, d.titulo, d.sesion, d.ruta, d.archivo, d.sha256, d.bytes, d.url].map(q).join(", ") + ")").join(",\n")}
) d (kind, session_on, title, session_name, storage_path, file_name, sha256, bytes, url)
on conflict (storage_path) do nothing;
`);
  resumen.push(`- **${n(docs.length, "PDF de sesión", "PDF de sesiones")} ${DEL}**, verificados con su huella SHA-256: ${docs.map((d) => `[${d.titulo} ${d.fecha}](${d.url})`).join(", ")}`);
}
}

// --- Contacto de los senadores (data/data.js; no va en la base) ------------------------------
let otros = false;
{
  const ruta = "data/fuentes/senado-contactos.json", ahora = actual(ruta);
  let antes = null; try { antes = JSON.parse(execFileSync("git", ["show", `${BASE}:${ruta}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { /* aún no existe en main */ }
  if (ahora && JSON.stringify(ahora.senadores) !== JSON.stringify(antes && antes.senadores)) {
    const viejo = new Map(((antes && antes.senadores) || []).map((x) => [x.nombre, x]));
    const cambiados = ahora.senadores.filter((x) => JSON.stringify([x.telefonos, x.correos]) !== JSON.stringify(viejo.has(x.nombre) ? [viejo.get(x.nombre).telefonos, viejo.get(x.nombre).correos] : null));
    if (cambiados.length) { otros = true; resumen.push(`- **Contacto de ${n(cambiados.length, "senador", "senadores")}** cambió en su perfil oficial: ${cambiados.map((x) => `[${x.nombre}](${x.url})`).join(", ")}`); }
  }
}

// --- Perfil oficial de los representantes (data/data.js y fotos; no va en la base) ----------
{
  const ruta = "data/fuentes/camara-representantes.json", ahora = actual(ruta);
  let antes = null; try { antes = JSON.parse(execFileSync("git", ["show", `${BASE}:${ruta}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { /* aún no existe en main */ }
  if (ahora) {
    const campos = (x) => JSON.stringify([x.telefonos, x.correos, x.comisiones, x.foto_url, x.partido, x.distrito]);
    const viejo = new Map(((antes && antes.representantes) || []).map((x) => [x.url, campos(x)]));
    const cambiados = ahora.representantes.filter((x) => viejo.get(x.url) !== campos(x));
    if (cambiados.length) { otros = true; resumen.push(`- **Perfil oficial de ${n(cambiados.length, "representante", "representantes")}** cambió (contacto, comisión, foto, partido o distrito): ${cambiados.map((x) => `[${x.persona || x.nombre}](${x.url})`).join(", ")}`); }
    for (const a of ahora.avisos || []) resumen.push(`- ⚠️ ${a}`);
  }
}

// --- Ficha de cada gobernante (data/data.js y fotos; no va en la base) ------------------------
{
  const ruta = "data/fuentes/gobernantes.json", ahora = actual(ruta);
  let antes = null; try { antes = JSON.parse(execFileSync("git", ["show", `${BASE}:${ruta}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { /* aún no existe en main */ }
  if (ahora) {
    const ct = (c) => JSON.stringify(c && [c.telefonos, c.correos, c.direccion]);
    if (antes && ct(ahora.contacto) !== ct(antes.contacto)) { otros = true; resumen.push(`- **Contacto de la Oficina de la Gobernación** cambió en [fortaleza.pr.gov](${ahora.contacto.url})`); }
    const viejo = new Map(((antes && antes.gobernantes) || []).map((x) => [x.id, x.foto_url]));
    const cambiados = ahora.gobernantes.filter((x) => viejo.get(x.id) !== x.foto_url);
    if (cambiados.length) { otros = true; resumen.push(`- **Foto de ${n(cambiados.length, "gobernante", "gobernantes")}** nueva o distinta en la fuente: ${cambiados.map((x) => `[${x.persona}](${x.url})`).join(", ")}`); }
    for (const a of ahora.avisos || []) resumen.push(`- ⚠️ ${a}`);
  }
}

// --- Ficha de cada comisionado residente (data/data.js, fotos y medidas en JSON; no va en la base) ---
{
  const ruta = "data/fuentes/comisionados.json", ahora = actual(ruta);
  let antes = null; try { antes = JSON.parse(execFileSync("git", ["show", `${BASE}:${ruta}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { /* aún no existe en main */ }
  if (ahora) {
    const campos = (x) => JSON.stringify([x.washington, x.puerto_rico, x.comisiones, x.foto_url]);
    const viejo = new Map(((antes && antes.comisionados) || []).map((x) => [x.id, campos(x)]));
    const cambiados = ahora.comisionados.filter((x) => viejo.get(x.id) !== campos(x));
    if (cambiados.length) { otros = true; resumen.push(`- **Ficha de ${n(cambiados.length, "comisionado residente", "comisionados residentes")}** cambió (oficinas, comisiones o foto): ${cambiados.map((x) => `[${x.persona}](${x.perfil})`).join(", ")}`); }
    for (const a of ahora.avisos || []) resumen.push(`- ⚠️ ${a}`);
  }
  const rm = "data/fuentes/medidas-comisionados.json", mA = actual(rm);
  let mB = null; try { mB = JSON.parse(execFileSync("git", ["show", `${BASE}:${rm}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { /* aún no existe en main */ }
  if (mA) {
    const cambios = Object.keys(mA.comisionados).filter((k) => JSON.stringify(mA.comisionados[k].medidas) !== JSON.stringify(mB && mB.comisionados[k] && mB.comisionados[k].medidas));
    if (cambios.length) { otros = true; resumen.push(`- **Medidas en el Congreso** (Congress.gov) nuevas o con trámite nuevo: ${cambios.map((k) => `[${k}](https://www.congress.gov/member/${k})`).join(", ")}`); }
  }
}

// --- 6. Instituto de Estadísticas: archivos nuevos de cada informe (fase 4 del repertorio) -------
// estadisticas_archivos.py ya bajó cada archivo nuevo y calculó su huella; aquí van a source_files
// (con el mismo generador de siempre, que salta lo que ya está en migraciones anteriores) y se pone
// al día el último periodo de cada informe para que su color (al día / atrasado) sea el correcto.
{
  const E = "data/fuentes/estadisticas-archivos.json";
  const ea = actual(E), eb = base(E);
  if (ea && eb) {
    const vistos = new Set(Object.values(eb.productos).flatMap((v) => v.archivos.map((f) => f.url)));
    const nuevosE = Object.entries(ea.productos).flatMap(([pid, v]) => v.archivos.filter((f) => f.sha256 && !vistos.has(f.url)).map((f) => ({ pid, ...f })));
    if (nuevosE.length) {
      const out = join(TMP, "estadisticas.sql");
      node("scripts/generar-archivos-estadisticas.mjs", out, E);
      const sqlE = readFileSync(out, "utf8").replace(/^--[^\n]*\n/gm, "").trim();
      if (/insert into public\.source_files[\s\S]*\(values\s*\n\s*\(/.test(sqlE)) partes.push(`-- ${nuevosE.length} archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)\n${sqlE}\n`);
      // Último periodo y última subida de cada informe con archivos nuevos (la subida sale del id del archivo en el CDN: segundos Unix en hexadecimal)
      const REPF = "data/fuentes/repertorio-fuentes.json", rep = actual(REPF);
      const porProd = {};
      for (const f of nuevosE) {
        const sub = /\/([0-9a-f]{8})[0-9a-f]{16}_/.exec(f.url);
        const x = (porProd[f.pid] ||= { per: null, sub: null, n: 0 }); x.n++;
        if (f.fecha && (!x.per || f.fecha > x.per)) x.per = f.fecha;
        if (sub) { const d = new Date(parseInt(sub[1], 16) * 1000).toISOString().slice(0, 10); if (!x.sub || d > x.sub) x.sub = d; }
      }
      const ups = [];
      for (const [pid, x] of Object.entries(porProd)) {
        const p = rep && rep.productos.find((r) => r.id === pid);
        if (!p) continue;
        const per = x.per ? x.per.slice(0, 7) : null;
        const sets = [];
        if (per && (!p.ultimo_periodo || per > p.ultimo_periodo)) { sets.push(`last_period = ${q(per)}`); p.ultimo_periodo = per; }
        if (x.sub && (!p.ultima_subida || x.sub > p.ultima_subida)) { sets.push(`last_upload = ${q(x.sub)}::date`); p.ultima_subida = x.sub; }
        p.archivos = (p.archivos || 0) + x.n; sets.push(`files_on_site = files_on_site + ${x.n}`);
        ups.push(`update public.source_products set ${sets.join(", ")} where id = ${q(pid)};`);
      }
      if (ups.length) { partes.push(`-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos\n${ups.join("\n")}\n`); writeFileSync(join(root, REPF), JSON.stringify(rep, null, 1) + "\n"); }
      const tit = Object.fromEntries((rep?.productos || []).map((p) => [p.id, p.titulo]));
      resumen.push(`- **${n(nuevosE.length, "archivo nuevo", "archivos nuevos")} del Instituto de Estadísticas**, verificados con su huella SHA-256: ${Object.entries(porProd).map(([pid, x]) => `${tit[pid] || pid} (${x.n})`).join(", ")}`);
    }
  }
}

// --- 7. Datos extraídos con las recetas (scripts/extraer_datos.py) ---------------------------
// Los publicados se muestran en la página; los pendientes entran a la base sin mostrarse y
// quedan en la lista de dudas para el dueño (no detienen la publicación de lo demás).
{
  const { sqlDatos } = await import("./generar-datos-extraidos.mjs");
  const d = sqlDatos(BASE);
  if (d.sql) { partes.push(d.sql); resumen.push(...d.resumen); }
  for (const v of d.pendientes) pendientes.push(v);
}

// --- Migración ------------------------------------------------------------------------------
const viejas = readdirSync(join(root, "supabase/migrations")).filter((f) => f.endsWith("_actualizacion_fuentes.sql"));
const enBase = new Set(execFileSync("git", ["ls-tree", "--name-only", `${BASE}`, "supabase/migrations/"], { cwd: root, encoding: "utf8" }).split("\n").map((f) => f.split("/").pop()));
for (const f of viejas) if (!enBase.has(f)) rmSync(join(root, "supabase/migrations", f)); // una propuesta anterior sin fusionar se rehace
// Dudas: lo que impide publicar sola la actualización (queda en la PR para el dueño). Un dato extraído
// pendiente NO impide publicar: entra a la base sin mostrarse y se lista aparte (pendientes.md).
const dudas = [...dudasVotos, ...resumen.filter((l) => l.startsWith("- ⚠️")).map((l) => l.replace(/^- ⚠️\s*/, ""))];
writeFileSync(join(TMP, "dudas.md"), dudas.map((d) => "- " + d).join("\n") + (dudas.length ? "\n" : ""));
writeFileSync(join(TMP, "pendientes.md"), pendientes.map((v) => `- \`${v.id}\` · ${v.receta} · ${v.entidad || ""} · ${v.campo} = ${Number(v.valor).toLocaleString("es-PR")} (${v.periodo}) · [archivo](${v.url})${v.pagina ? `, página ${v.pagina}` : ""}: ${v.motivo}`).join("\n") + (pendientes.length ? "\n" : ""));
if (!partes.length) {
  writeFileSync(join(TMP, "resumen.md"), otros ? resumen.join("\n") + "\n" : "");
  console.log(otros ? "cambios=1" : "cambios=0");
  process.exit(0);
}
const ultima = readdirSync(join(root, "supabase/migrations")).sort().pop().slice(0, 14);
let ts = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
if (ts <= ultima) ts = String(BigInt(ultima) + 1n);
const nombre = `${ts}_actualizacion_fuentes.sql`;
writeFileSync(join(root, "supabase/migrations", nombre), `-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)})
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

${partes.join("\n")}`);
writeFileSync(join(TMP, "resumen.md"), resumen.join("\n") + "\n");
console.error(`supabase/migrations/${nombre}\n${resumen.join("\n")}`);
console.log("cambios=1");
