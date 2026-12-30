// Repertorio conjunto, paso 2: los documentos que la app ya guarda en R2 (leyes, votaciones,
// textos de medidas, órdenes ejecutivas y fotos oficiales) también aparecen en el repertorio,
// agrupados por la entidad que los produce. Lee los inventarios data/fuentes/documentos-*.json
// (los mismos que documentos.yml copia a R2; también los PDF de las sesiones del Senado y la Cámara) y genera una migración con:
//   source_agencies  entidades nuevas (Senado, Cámara, OSL, La Fortaleza…)
//   source_products  una colección por tipo de documento y entidad (origin 'citada', cited_in)
//   source_files     cada documento, con la misma ruta en R2 y la misma huella
// No baja nada ni cambia las tablas propias de cada documento (measure_documents, executive_orders…).
// Uso: node scripts/generar-repertorio-documentos.mjs [migración.sql] [--solo documentos-x.json]
//   --solo: solo las colecciones de ese inventario (o de varios, separados por coma) (para una migración nueva con lo que falta)
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = (process.argv[2] && !process.argv[2].startsWith("--") && process.argv[2]) || "supabase/migrations/20261203080000_repertorio_documentos_app.sql";
const SOLO = process.argv.includes("--solo") ? process.argv[process.argv.indexOf("--solo") + 1] : null;
const usa = (f) => !SOLO || SOLO.split(",").includes(f);
const leer = (f) => JSON.parse(readFileSync(resolve(root, "data/fuentes", f), "utf8"));
// Fecha de copia: el día en que la huella de cada documento entró al inventario (git blame de su línea
// "sha256"); documentos.yml copia a R2 al fusionar ese inventario en main y verifica la huella.
const desde = {};
function fechas(f) {
  const out = execFileSync("git", ["blame", "--line-porcelain", "data/fuentes/" + f], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
  let t = null;
  for (const l of out.split("\n")) {
    if (l.startsWith("committer-time ")) t = +l.slice(15);
    else if (l.startsWith("\t")) { const m = /"sha256": ?"([0-9a-f]{64})"/.exec(l); if (m && t) desde[m[1]] = new Date(t * 1000).toISOString().slice(0, 10); }
  }
}
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : Array.isArray(v) ? "array[" + v.map(q).join(", ") + "]::text[]" : "'" + String(v).replace(/'/g, "''") + "'";
const rows = (a, f) => a.map((x) => "  (" + f(x).map(q).join(", ") + ")").join(",\n");

const ENT = [
  ["sen", "Senado de Puerto Rico", "pr", "sen", "propia"],
  ["cam", "Cámara de Representantes de Puerto Rico", "pr", "cam", "propia"],
  ["osl", "Oficina de Servicios Legislativos (SUTRA)", "pr", "osl", "propia"],
  ["fortaleza", "Oficina del Gobernador (La Fortaleza)", "pr", "gob", "propia"],
  ["nga", "National Governors Association", "otro", null, null],
  ["ogp", "Oficina de Gerencia y Presupuesto", "pr", "ogp", "propia"],
  ["uscongreso", "Cámara de Representantes de EE. UU. (Oficina del Historiador y Bioguide)", "federal", null, null],
];
// Cámara de origen de una medida: «P. del S.», «R. C. del S.»… → Senado; «P. de la C.»… → Cámara
const cuerpoMedida = (m) => /del S\./.test(m || "") ? "sen" : "cam";
const P = {}, F = [];
function prod(id, title, type, agency, cited, note) { P[id] = P[id] || { id, title, type, agency, cited, note, n: 0 }; return P[id]; }
function file(p, d, fecha, nota) {
  p.n++;
  if (!desde[d.sha256]) throw new Error("Sin fecha de inventario para " + d.ruta);
  F.push([p.id, d.url, d.ruta, d.archivo, d.sha256, d.bytes, (d.ruta.split(".").pop() || "").toLowerCase(), fecha || null, desde[d.sha256], nota]);
}

const INV = ["documentos-leyes-2025.json", "documentos-leyes-1993-2024.json", "documentos-votos-2025.json", "documentos-medidas-2025.json", "documentos-ordenes-ejecutivas.json",
  "documentos-fotos-senado.json", "documentos-fotos-camara.json", "documentos-fotos-gobernantes.json", "documentos-fotos-comisionados.json",
  "documentos-vetos-2025.json", "documentos-informes-2025.json", "documentos-calendario-senado.json", "documentos-calendario-camara.json", "documentos-nombramientos-2025.json", "documentos-reglamentos-estado.json", "documentos-contralor-informes.json", "documentos-municipales.json"].filter(usa);
INV.forEach(fechas);
const docs = (f) => usa(f) ? leer(f).documentos : [];
for (const d of docs("documentos-leyes-2025.json"))
  file(prod("leyes-2025-texto", "Leyes firmadas del cuatrienio 2025–2029: texto oficial (PDF)", "Documento", "osl", ["gobierno/leyes"],
    "Texto de cada ley firmada, tal como lo publica SUTRA."), d, d.fecha, `Ley ${d.ley} · ${d.medida}`);
if (usa("documentos-leyes-1993-2024.json")) {
  const cuatrienio = new Map(leer("leyes-1993-2024-sutra.json").leyes.map((l) => [l.sutra, l.cuatrienio]));
  for (const d of docs("documentos-leyes-1993-2024.json")) {
    if (/^documento en proceso/i.test(d.archivo)) continue; // aviso de SUTRA en lugar del texto de la ley
    const a = cuatrienio.get(d.sutra_id);
    file(prod(`leyes-${a}-texto`, `Leyes firmadas del cuatrienio ${a}–${a + 4}: texto oficial (PDF y Word)`, "Documento", "osl", ["gobierno/leyes"],
      "Texto de cada ley firmada, tal como lo publica SUTRA."), d, d.fecha, `Ley ${d.ley} · ${d.medida}`);
  }
}
for (const d of docs("documentos-votos-2025.json")) {
  const c = d.camara === "senate" ? "sen" : "cam";
  file(prod(`votaciones-${c === "sen" ? "senado" : "camara"}-2025`, `Votaciones finales ${c === "sen" ? "del Senado" : "de la Cámara"} 2025–2029 (PDF)`, "Documento", c,
    ["gobierno/votaciones"], "Registro oficial de cada votación final, publicado en SUTRA."), d, d.fecha, `${d.medida} · ${d.evento}`);
}
for (const d of docs("documentos-medidas-2025.json")) {
  const c = cuerpoMedida(d.medida);
  file(prod(`medidas-${c === "sen" ? "senado" : "camara"}-2025-texto`, `Medidas radicadas ${c === "sen" ? "en el Senado" : "en la Cámara"} 2025–2029: texto (PDF)`, "Documento", c,
    ["gobierno/legisladores"], "Texto de cada medida según se radicó, publicado en SUTRA."), d, d.fecha, `${d.medida} · ${d.evento}`);
}
for (const d of docs("documentos-vetos-2025.json"))
  file(prod("vetos-2025", "Vetos expresos del cuatrienio 2025–2029 (PDF)", "Documento", "fortaleza", ["gobierno/gobernantes"],
    "Mensaje de veto expreso de cada medida, tal como lo publica SUTRA en los trámites de la medida."), d, d.fecha, `${d.medida} · ${d.evento}`);
for (const d of docs("documentos-informes-2025.json"))
  file(prod("informes-comision-2025", "Informes de comisión y entirillados de los proyectos de ley 2025–2029 (PDF y Word)", "Documento", "osl", ["gobierno/leyes"],
    "Los rinde cada comisión del Senado o de la Cámara; los publica SUTRA en los trámites de la medida."), d, d.fecha, `${d.medida} · ${d.evento}`);
for (const [f, c] of [["documentos-calendario-senado.json", "sen"], ["documentos-calendario-camara.json", "cam"]])
  for (const d of docs(f))
    file(prod(`sesiones-${c === "sen" ? "senado" : "camara"}`, `Documentos de las sesiones ${c === "sen" ? "del Senado" : "de la Cámara"} (PDF)`, "Documento", c,
      ["gobierno/eventos"], "Orden de los Asuntos y Calendario de Órdenes Especiales de cada sesión, del calendario oficial."), d, d.fecha, d.titulo);
for (const d of docs("documentos-nombramientos-2025.json"))
  file(prod("nombramientos-2025", "Nombramientos del cuatrienio 2025–2029: documentos del trámite (PDF)", "Documento", "osl", ["gobierno/gobernantes"],
    "Carta de nominación, informe de comisión, votación, notificación y retiro de cada nombramiento, tal como los publica SUTRA."), d, d.fecha, `${d.nombramiento} · ${d.evento}`);
for (const d of docs("documentos-ordenes-ejecutivas.json"))
  file(prod("ordenes-ejecutivas", "Órdenes ejecutivas de los gobernantes (PDF)", "Documento", "fortaleza", ["gobierno/ordenes", "gobierno/gobernantes"],
    "Las firma quien gobierna; las publica el Departamento de Estado."), d, d.fecha, d.numero);
for (const d of docs("documentos-reglamentos-estado.json"))
  file(prod("reglamentos-estado", "Reglamentos de las agencias radicados desde 2025 (PDF)", "Documento", "estado", ["gobierno/reglamentos"],
    "Los redacta cada agencia; los registra y publica el Departamento de Estado (Registro de Reglamentos, Ley 38-2017)."), d, d.radicado,
    `Reglamento ${d.reglamento}${d.idioma === "en" ? " (inglés)" : ""} · ${d.agencia}`);
for (const d of docs("documentos-contralor-informes.json"))
  file(prod("contralor-informes", "Informes de auditoría del Contralor publicados desde 2025 (PDF)", "Documento", "contr", ["gobierno/auditorias"],
    "Informes de auditoría e investigación de la Oficina del Contralor, tal como los publica su búsqueda oficial."), d, d.publicado, `Informe ${d.informe} · ${d.entidad}`);
for (const d of docs("documentos-municipales.json")) {
  const a = d.anio ? d.anio.replace(/^(\d{4})-\d\d(\d\d)$/, "$1–$2") : null, tit = d.archivo.replace(/\.[a-z]+$/i, "").replace(/[_ ]+/g, " ").trim();
  file(d.municipio ? prod(`presupuestos-municipales-${d.anio}`, `Presupuesto completo de cada municipio, ${a} (PDF)`, "Documento", "ogp", ["gobierno/alcaldias"],
      "Lo prepara y radica cada municipio; lo publica la OGP (Gerencia Municipal).")
    : a ? prod("estadisticas-municipales", "Estadísticas municipales de la OGP: ingresos, gastos, empleados, policías, sueldos y deuda por año (PDF)", "Documento", "ogp", ["gobierno/alcaldias"],
      "Tablas con los 78 municipios, de la Directoría de Gerencia Municipal.")
    : prod("guias-municipales", "Guías de la OGP para la administración municipal (PDF)", "Documento", "ogp", ["gobierno/alcaldias"], "Directoría de Gerencia Municipal."),
    d, a ? `${+d.anio.slice(0, 4) + 1}-06-30` : null, d.municipio || tit);
}
const fotos = (f, id, title, ag, cited) => { for (const d of docs(f)) file(prod(typeof id === "function" ? id(d) : id, typeof title === "function" ? title(d) : title, "Foto oficial", typeof ag === "function" ? ag(d) : ag, cited, "Foto del perfil oficial."), d, null, d.persona); };
fotos("documentos-fotos-senado.json", "fotos-senado", "Fotos oficiales de los senadores", "sen", ["gobierno/legisladores"]);
fotos("documentos-fotos-camara.json", "fotos-camara", "Fotos oficiales de los representantes", "cam", ["gobierno/legisladores"]);
const nga = (d) => /nga\.org/.test(d.url);
fotos("documentos-fotos-gobernantes.json", (d) => nga(d) ? "fotos-gobernantes-nga" : "fotos-gobernantes-fortaleza",
  (d) => nga(d) ? "Retratos de exgobernadores (perfil en nga.org)" : "Foto oficial de quien gobierna (fortaleza.pr.gov)", (d) => nga(d) ? "nga" : "fortaleza", ["gobierno/gobernantes"]);
fotos("documentos-fotos-comisionados.json", "fotos-comisionados", "Retratos de los comisionados residentes", "uscongreso", ["gobierno/comisionados"]);

const prods = Object.values(P);
const SRC = { title: "Borinquen – documentos oficiales copiados en R2 (inventarios data/fuentes/documentos-*.json)", url: "https://github.com/edgaar37-maker/Batey/tree/main/data/fuentes" };
const sql = `-- =====================================================================
-- Borinquen · Repertorio conjunto, paso 2: documentos que la app ya guarda en R2
--
-- ARCHIVO GENERADO por scripts/generar-repertorio-documentos.mjs a partir de los inventarios
-- data/fuentes/documentos-*.json (${prods.length} colecciones, ${F.length} documentos con huella).
-- Los documentos ya están en R2 y en sus tablas propias; aquí solo se agregan al repertorio.
-- No editar a mano: se corrige el script y se genera una migración nueva.
-- =====================================================================

insert into public.sources (kind, title, publisher, url, accessed_on, notes)
select 'other'::public.source_kind, ${q(SRC.title)}, 'Borinquen', ${q(SRC.url)}, current_date,
  'Cada documento lleva su URL oficial, su ruta en R2 y su huella SHA-256.'
where not exists (select 1 from public.sources s where s.url = ${q(SRC.url)} and s.title = ${q(SRC.title)});

insert into public.source_agencies (id, name, kind, org_node, relation) values
${rows(ENT, (a) => a)}
on conflict (id) do nothing;

insert into public.source_products (id, title, category, product_type, agency_id, agency_note, files_on_site, placement, origin, cited_in, source_id, source_locator)
select v.id, v.title, 'Documento de la app', v.product_type, v.agency_id, v.agency_note, v.n, 'archive', 'citada', v.cited_in,
  (select id from public.sources s where s.url = ${q(SRC.url)} and s.title = ${q(SRC.title)} order by id limit 1), 'data/fuentes/documentos-*.json'
from (values
${rows(prods, (p) => [p.id, p.title, p.type, p.agency, p.note, p.n, p.cited])}
) v (id, title, product_type, agency_id, agency_note, n, cited_in)
on conflict (id) do update set title = excluded.title, files_on_site = excluded.files_on_site, cited_in = excluded.cited_in;

insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
${rows(F, (r) => r)}
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;
`;
writeFileSync(resolve(root, OUT), sql);
console.log(`${OUT}: ${prods.length} colecciones, ${F.length} documentos`);
for (const p of prods) console.log("  ", p.id, p.agency, p.n);
