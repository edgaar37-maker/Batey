// Genera la migración de datos de los informes de auditoría de la Oficina del Contralor (tablas
// audit_reports y audit_report_documents) a partir de data/fuentes/contralor-informes.json y
// documentos-contralor-informes.json (los produce scripts/contralor_informes.py). Cada informe se
// inserta o se pone al día por su id en la OCPR; un PDF ya cargado (misma ruta en R2) no se vuelve a insertar.
// La entidad se ata a su ficha del organigrama (org_node) solo si el nombre es igual (sin contar
// mayúsculas, acentos ni signos) o está revisada a mano en data/fuentes/contralor-entidades.json.
// Uso: node scripts/generar-contralor-informes.mjs <informes.json> <documentos.json | -> <migración.sql>
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [SRC = "data/fuentes/contralor-informes.json", DOCS = "data/fuentes/documentos-contralor-informes.json", OUT] = process.argv.slice(2);
if (!OUT) throw new Error("Uso: node scripts/generar-contralor-informes.mjs <informes.json> <documentos.json | -> <migración.sql>");
const R = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const D = DOCS === "-" ? { documentos: [] } : JSON.parse(readFileSync(resolve(root, DOCS), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const rows = (a, f) => a.map((x) => "  (" + f(x).map(q).join(", ") + ")").join(",\n");
const corto = (t) => t.length > 300 ? t.slice(0, 299) + "…" : t;

const fold = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function entidades() {
  const t = readFileSync(join(root, "data/data.js"), "utf8");
  const nodes = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).org.nodes;
  const rev = JSON.parse(readFileSync(join(root, "data/fuentes/contralor-entidades.json"), "utf8")).revisadas;
  const ids = new Set(nodes.map((n) => n.id));
  for (const [a, id] of Object.entries(rev)) if (!ids.has(id)) throw new Error(`contralor-entidades.json: «${a}» apunta a ${id}, que no está en el organigrama`);
  const igual = new Map(nodes.map((n) => [fold(n.es), n.id]));
  return (e) => rev[e] || igual.get(fold(e)) || null;
}

const org = entidades();
const infs = R.informes, docs = D.documentos;
const accedido = (R.consultado || "").slice(0, 10);
let sql = `-- =====================================================================
-- Borinquen · Informes de auditoría de la Oficina del Contralor (búsqueda oficial de informes)
--
-- ARCHIVO GENERADO por scripts/generar-contralor-informes.mjs a partir de
-- ${SRC} (${infs.length} informes, consultado el ${accedido})
-- y ${DOCS === "-" ? "ningún inventario de PDF" : DOCS} (${docs.length} PDF con huella).
-- No editar a mano.
-- =====================================================================
`;
if (infs.length) sql += `
-- Fuente: la búsqueda oficial (una sola fila; el PDF oficial de cada informe va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Búsqueda de informes de auditoría', 'Oficina del Contralor de Puerto Rico', ${q(R.url)}, ${q(accedido)}::date
where not exists (select 1 from public.sources s where s.url = ${q(R.url)});
update public.sources set accessed_on = ${q(accedido)}::date where url = ${q(R.url)} and accessed_on < ${q(accedido)}::date;

insert into public.audit_reports (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on, source_id)
select v.ocpr_id, v.number, v.title, v.kind, v.entity, v.branch, v.org_node, v.published_on::date, v.published_text, v.period_from::date, v.period_to::date, v.pdf_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = ${q(R.url)} order by s.id limit 1)
from (values
${rows(infs, (r) => [r.id, r.numero, r.titulo, r.tipo, r.entidad, r.rama, org(r.entidad), r.publicado, r.publicado_texto, r.desde, r.hasta, r.url,
  fold(`${r.numero} ${r.entidad} ${r.titulo}`), r.primera_vez, r.retirado || null])}
) v (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on)
on conflict (ocpr_id) do update set number = excluded.number, title = excluded.title, kind = excluded.kind, entity = excluded.entity,
  branch = excluded.branch, org_node = excluded.org_node, published_on = excluded.published_on, published_text = excluded.published_text,
  period_from = excluded.period_from, period_to = excluded.period_to, pdf_url = excluded.pdf_url, search = excluded.search, removed_on = excluded.removed_on;
`;
if (docs.length) sql += `
-- PDF de los informes recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina del Contralor de Puerto Rico', v.url, v.published_on::date, ${q((D.consultado || "").slice(0, 10))}::date
from (values
${rows(docs, (d) => [corto(`Informe ${d.informe}: ${d.entidad} (Oficina del Contralor)`), d.url, d.publicado])}
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.audit_report_documents (audit_report_id, storage_path, sha256, bytes, source_id)
select r.id, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
${rows(docs, (d) => [d.id, d.ruta, d.sha256, d.bytes, d.url])}
) v (ocpr_id, storage_path, sha256, bytes, url)
join public.audit_reports r on r.ocpr_id = v.ocpr_id
where not exists (select 1 from public.audit_report_documents x where x.storage_path = v.storage_path);
`;
writeFileSync(resolve(root, OUT), sql);
const atadas = new Set(infs.filter((r) => org(r.entidad)).map((r) => r.entidad));
console.log(`${OUT}: ${infs.length} informes (${infs.filter((r) => org(r.entidad)).length} atados a ${atadas.size} entidades del organigrama), ${docs.length} PDF`);
