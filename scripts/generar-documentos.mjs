// Genera la migración que ata cada medida a sus documentos oficiales, a partir
// del inventario verificado data/fuentes/documentos-medidas-2025.json
// (lo produce scripts/sutra_documentos.py --manifiesto).
// Uso: node scripts/generar-documentos.mjs [inventario.json migración.sql]
//   sin argumentos: documentos-medidas-2025.json → 20261126020100_datos_documentos_2025.sql
//   leyes:          node scripts/generar-documentos.mjs data/fuentes/documentos-leyes-2025.json \
//                     supabase/migrations/20261127050000_datos_documentos_leyes_2025.sql
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[2] || "data/fuentes/documentos-medidas-2025.json";
const OUT = process.argv[3] || "supabase/migrations/20261126020100_datos_documentos_2025.sql";
const man = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const fmt = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Título de la fuente: hasta 300 caracteres (los nombres de varias comisiones juntas pueden pasarse); el completo queda en title_es
const corto = (s) => s.length <= 300 ? s : s.slice(0, 299) + "…";
const docs = man.documentos;
const urls = [...new Set(docs.map((d) => d.url))];
if (urls.length !== docs.length) throw new Error("Hay URLs repetidas en el inventario");

let sql = `-- =====================================================================
-- Batey · Fase 1 · Documentos oficiales de las medidas 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-documentos.mjs a partir de
-- ${SRC} (${docs.length} PDF, consultados el ${man.consultado}).
-- No editar a mano. Las copias en Storage las sube la sincronización
-- (.github/workflows/documentos.yml) y se verifican contra sha256.
-- =====================================================================

-- Fuentes: la URL oficial de cada PDF (las actas del Senado ya existían)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select v.kind::public.source_kind, v.title, v.publisher, v.url, v.published_on::date, v.accessed_on::date
from (values
${docs.map((d) => "  (" + [
  "official",
  d.tipo === "session_record" ? `Acta del Senado, ${fmt(d.fecha)}` : corto(`${d.medida}: ${d.evento} (SUTRA, ${fmt(d.fecha)})`),
  d.tipo === "session_record" ? "Senado de Puerto Rico" : "Oficina de Servicios Legislativos — SUTRA",
  d.url, d.fecha, man.consultado].map(q).join(", ") + ")").join(",\n")}
) v (kind, title, publisher, url, published_on, accessed_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Documentos, atados a su medida y, si es una votación o un acta, a la votación del mismo día
insert into public.measure_documents (measure_id, roll_call_id, doc_type, title_es, title_en, event_on,
                                      storage_path, file_name, sha256, bytes, source_id, source_locator)
select m.id, rc.id, v.doc_type, v.title_es, v.title_en, v.event_on::date, v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from (values
${docs.map((d) => "  (" + [
  d.medida, d.camara, d.tipo, d.evento, d.titulo_en, d.fecha, d.ruta, d.archivo, d.sha256, d.bytes, d.url,
  d.ficha ? `Ficha de la medida en SUTRA: ${d.ficha}` : null].map(q).join(", ") + ")").join(",\n")}
) v (code, chamber, doc_type, title_es, title_en, event_on, storage_path, file_name, sha256, bytes, url, locator)
join public.measures m on m.code = v.code
left join public.roll_calls rc on rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.event_on::date
  and v.doc_type in ('vote', 'session_record')
where not exists (select 1 from public.measure_documents d where d.storage_path = v.storage_path);
`;
writeFileSync(resolve(root, OUT), sql);
console.log(`${OUT}: ${docs.length} documentos de ${new Set(docs.map((d) => d.medida)).size} medidas`);
