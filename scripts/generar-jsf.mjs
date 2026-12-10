// Genera la migración de datos de los documentos de la Junta de Supervisión Fiscal (tablas
// oversight_documents y oversight_files) a partir de data/fuentes/jsf-documentos.json y
// documentos-jsf.json (los produce scripts/jsf_documentos.py). Cada registro se inserta o se pone al
// día por su lista y su clave; una copia ya cargada (misma ruta en R2) no se vuelve a insertar.
// La entidad de una solicitud de presupuesto o de un contrato se ata a su ficha del organigrama
// (org_node) solo si el nombre en inglés es igual o está revisado a mano en data/fuentes/jsf-entidades.json.
// Uso: node scripts/generar-jsf.mjs <jsf-documentos.json> <documentos-jsf.json | -> <migración.sql> [--listas biblioteca,presupuesto…]
//   --listas: solo esas listas (para partir la primera carga en migraciones más pequeñas)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2), iL = argv.indexOf("--listas");
const SOLO = iL >= 0 ? argv.splice(iL, 2)[1].split(",") : null;
const [SRC = "data/fuentes/jsf-documentos.json", DOCS = "data/fuentes/documentos-jsf.json", OUT] = argv;
if (!OUT) throw new Error("Uso: node scripts/generar-jsf.mjs <jsf-documentos.json> <documentos-jsf.json | -> <migración.sql>");
const J = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const D = DOCS === "-" ? { documentos: [] } : JSON.parse(readFileSync(resolve(root, DOCS), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const arr = (a) => a && a.length ? "array[" + a.map(q).join(", ") + "]" : "array[]::text[]";
const fold = (s) => (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function entidades() {
  const t = readFileSync(join(root, "data/data.js"), "utf8");
  const nodes = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).org.nodes;
  const rev = JSON.parse(readFileSync(join(root, "data/fuentes/jsf-entidades.json"), "utf8")).revisadas;
  const ids = new Set(nodes.map((n) => n.id));
  for (const [a, id] of Object.entries(rev)) if (!ids.has(id)) throw new Error(`jsf-entidades.json: «${a}» apunta a ${id}, que no está en el organigrama`);
  const igual = new Map(nodes.flatMap((n) => [[fold(n.en), n.id], [fold(n.es), n.id]]));
  return (e) => e ? rev[e] || igual.get(fold(e)) || null : null;
}
const org = entidades();
const LISTAS = ["biblioteca", "presupuesto", "contratos", "leyes"].filter((l) => !SOLO || SOLO.includes(l));
const filas = LISTAS.flatMap((l) => (J[l] || []).map((r) => ({ l, r })));
const accedido = (J.consultado || "").slice(0, 10);

// Una fila de oversight_documents por registro
function fila({ l, r }) {
  const urls = l === "presupuesto" ? r.solicitud || [] : r.url ? [r.url] : [];
  const detalle = l === "leyes" ? JSON.stringify({ aprobada: r.aprobada, certificada: r.certificada, revisada: r.revisada, impacto: r.impacto, evaluacion: r.evaluacion }) : null;
  const titulo_en = l === "biblioteca" ? r.titulo_en : l === "leyes" ? `${r.ley} – ${r.tipo_en || "Review"}` : null;
  const buscar = fold([r.titulo_es, r.titulo_en, r.tipo_es, r.tipo_en, r.categoria_es, r.categoria_en, r.entidad, r.contraparte, r.ano_fiscal, r.ley, r.estatus].filter(Boolean).join(" "));
  return [l, r.id, r.fecha, r.titulo_es || null, titulo_en || null, r.categoria_es || null, r.categoria_en || null, r.tipo_es || null, r.tipo_en || null,
    r.entidad || null, org(r.entidad), r.contraparte || null, r.ano_fiscal || null, r.monto ?? null, r.estatus || null, r.ley || null]
    .map(q).concat([arr(urls), arr(l === "presupuesto" ? r.respuesta : []), detalle ? q(detalle) + "::jsonb" : "null", q(buscar), q(r.primera_vez), q(r.retirado || null)]);
}

let sql = `-- =====================================================================
-- Borinquen · Documentos de la Junta de Supervisión Fiscal (biblioteca oficial de documentos)
--
-- ARCHIVO GENERADO por scripts/generar-jsf.mjs a partir de
-- ${SRC} (${LISTAS.map((l) => `${(J[l] || []).length} ${l}`).join(", ")}; consultado el ${accedido})
-- y ${DOCS === "-" ? "ningún inventario de copias" : DOCS} (${D.documentos.length} archivos con huella).
-- No editar a mano.
-- =====================================================================
`;
if (filas.length) {
  sql += `
-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', ${q(J.url)}, ${q(accedido)}::date
where not exists (select 1 from public.sources s where s.url = ${q(J.url)});
update public.sources set accessed_on = ${q(accedido)}::date where url = ${q(J.url)} and accessed_on < ${q(accedido)}::date;
`;
  for (let i = 0; i < filas.length; i += 2000) {
    const lote = filas.slice(i, i + 2000);
    sql += `
insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = ${q(J.url)} order by s.id limit 1)
from (values
${lote.map((x) => "  (" + fila(x).join(", ") + ")").join(",\n")}
) v (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on)
on conflict (list, fomb_key) do update set doc_date = excluded.doc_date, title_es = excluded.title_es, title_en = excluded.title_en,
  category_es = excluded.category_es, category_en = excluded.category_en, type_es = excluded.type_es, type_en = excluded.type_en,
  entity = excluded.entity, org_node = excluded.org_node, counterpart = excluded.counterpart, fiscal_year = excluded.fiscal_year, amount = excluded.amount,
  status = excluded.status, law = excluded.law, urls = excluded.urls, response_urls = excluded.response_urls, detail = excluded.detail,
  search = excluded.search, removed_on = excluded.removed_on;
`;
  }
}
const docs = D.documentos;
for (let i = 0; i < docs.length; i += 2000) {
  const lote = docs.slice(i, i + 2000);
  sql += `
-- Copia exacta en R2 de cada archivo (documentos.yml la sube y la verifica al fusionar)
insert into public.oversight_files (original_url, storage_path, file_name, sha256, bytes, source_id)
select v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes,
  (select s.id from public.sources s where s.url = ${q(J.url || "https://juntasupervision.pr.gov/documentos/")} order by s.id limit 1)
from (values
${lote.map((d) => "  (" + [d.fuente, d.ruta, d.archivo, d.sha256, d.bytes].map(q).join(", ") + ")").join(",\n")}
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);
`;
}
writeFileSync(resolve(root, OUT), sql);
const atados = filas.filter((x) => org(x.r.entidad));
console.log(`${OUT}: ${filas.length} registros (${atados.length} atados a ${new Set(atados.map((x) => org(x.r.entidad))).size} entidades del organigrama), ${docs.length} copias`);
