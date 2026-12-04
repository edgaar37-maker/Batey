// Genera la migración de datos de los reglamentos (tablas regulations y regulation_documents) a partir
// de data/fuentes/reglamentos-estado.json y documentos-reglamentos-estado.json (los produce
// scripts/estado_reglamentos.py). Cada reglamento se inserta o se pone al día por (número, agencia);
// un PDF ya cargado (misma ruta en R2) no se vuelve a insertar.
// La agencia se ata a su entidad del organigrama (org_node) solo si el nombre es igual (sin contar
// mayúsculas, acentos ni signos) o está revisada a mano en data/fuentes/reglamentos-agencias.json.
// Uso: node scripts/generar-reglamentos.mjs <reglamentos.json> <documentos.json | -> <migración.sql>
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [SRC = "data/fuentes/reglamentos-estado.json", DOCS = "data/fuentes/documentos-reglamentos-estado.json", OUT] = process.argv.slice(2);
if (!OUT) throw new Error("Uso: node scripts/generar-reglamentos.mjs <reglamentos.json> <documentos.json | -> <migración.sql>");
const R = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const D = DOCS === "-" ? { documentos: [] } : JSON.parse(readFileSync(resolve(root, DOCS), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const rows = (a, f) => a.map((x) => "  (" + f(x).map(q).join(", ") + ")").join(",\n");
const corto = (t) => t.length > 300 ? t.slice(0, 299) + "…" : t;

const fold = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function entidades() {
  const t = readFileSync(join(root, "data/data.js"), "utf8");
  const nodes = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).org.nodes;
  const rev = JSON.parse(readFileSync(join(root, "data/fuentes/reglamentos-agencias.json"), "utf8")).revisadas;
  const ids = new Set(nodes.map((n) => n.id));
  for (const [a, id] of Object.entries(rev)) if (!ids.has(id)) throw new Error(`reglamentos-agencias.json: «${a}» apunta a ${id}, que no está en el organigrama`);
  const igual = new Map(nodes.map((n) => [fold(n.es), n.id]));
  return (agencia) => rev[agencia] || igual.get(fold(agencia)) || null;
}
const ESTATUS = { activo: "active", enmendado: "amended", derogado: "repealed" };

const org = entidades();
const regs = R.reglamentos, docs = D.documentos;
const accedido = (R.consultado || "").slice(0, 10);
let sql = `-- =====================================================================
-- Borinquen · Reglamentos de las agencias (Registro de Reglamentos del Departamento de Estado)
--
-- ARCHIVO GENERADO por scripts/generar-reglamentos.mjs a partir de
-- ${SRC} (${regs.length} reglamentos, consultado el ${accedido})
-- y ${DOCS === "-" ? "ningún inventario de PDF" : DOCS} (${docs.length} PDF con huella).
-- No editar a mano.
-- =====================================================================
`;
if (regs.length) sql += `
-- Fuente: el registro oficial (una sola fila; el PDF oficial de cada reglamento va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Registro de Reglamentos («Reglamentos Registrados»)', 'Departamento de Estado de Puerto Rico', ${q(R.url)}, ${q(accedido)}::date
where not exists (select 1 from public.sources s where s.url = ${q(R.url)});
update public.sources set accessed_on = ${q(accedido)}::date where url = ${q(R.url)} and accessed_on < ${q(accedido)}::date;

insert into public.regulations (number, agency, org_node, title, filed_on, filed_text, status, status_es, pdf_url, pdf_en_url, search, first_seen, removed_on, source_id)
select v.number, v.agency, v.org_node, v.title, v.filed_on::date, v.filed_text, v.status, v.status_es, v.pdf_url, v.pdf_en_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = ${q(R.url)} order by s.id limit 1)
from (values
${rows(regs, (r) => [r.numero, r.agencia, org(r.agencia), r.titulo, r.radicado, r.radicado_texto || null, ESTATUS[(r.estatus || "").toLowerCase()] || null,
  r.estatus || null, r.pdf, r.pdf_ingles, fold(`${r.numero} ${r.agencia} ${r.titulo}`), r.primera_vez, r.retirado || null])}
) v (number, agency, org_node, title, filed_on, filed_text, status, status_es, pdf_url, pdf_en_url, search, first_seen, removed_on)
on conflict (number, agency) do update set org_node = excluded.org_node, title = excluded.title, filed_on = excluded.filed_on,
  filed_text = excluded.filed_text, status = excluded.status, status_es = excluded.status_es, pdf_url = excluded.pdf_url,
  pdf_en_url = excluded.pdf_en_url, search = excluded.search, removed_on = excluded.removed_on;
`;
if (docs.length) sql += `
-- PDF de los reglamentos recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, ${q((D.consultado || "").slice(0, 10))}::date
from (values
${rows(docs, (d) => [corto(`Reglamento ${d.reglamento}${d.idioma === "en" ? " (en inglés)" : ""}: ${d.agencia} (Registro de Reglamentos)`), d.url, d.radicado])}
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.regulation_documents (regulation_id, language, storage_path, sha256, bytes, source_id)
select r.id, v.language, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
${rows(docs, (d) => [d.reglamento, d.agencia, d.idioma, d.ruta, d.sha256, d.bytes, d.url])}
) v (number, agency, language, storage_path, sha256, bytes, url)
join public.regulations r on r.number = v.number and r.agency = v.agency
where not exists (select 1 from public.regulation_documents x where x.storage_path = v.storage_path);
`;
writeFileSync(resolve(root, OUT), sql);
const atadas = new Set(regs.filter((r) => org(r.agencia)).map((r) => r.agencia));
console.log(`${OUT}: ${regs.length} reglamentos (${regs.filter((r) => org(r.agencia)).length} atados a ${atadas.size} entidades del organigrama), ${docs.length} PDF`);
