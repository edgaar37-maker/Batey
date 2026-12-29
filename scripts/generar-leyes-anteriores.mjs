// Genera las migraciones de datos de las leyes de 1993 a 2024 (tabla past_laws) a partir de
// data/fuentes/leyes-1993-2024-sutra.json, documentos-leyes-1993-2024.json y
// clasificacion-leyes-1993-2024.json (scripts/clasificar_leyes.py --anteriores).
// También escribe data/fuentes/leyes-1993-2024-numeros.json: por año, el número más alto y los que
// faltan en SUTRA, para que la página solo enlace una ley que de verdad tiene.
// Los errores que trae SUTRA (número repetido, archivo de otra ley, enlace roto) van en la columna notes.
// Uso: node scripts/generar-leyes-anteriores.mjs <AAAAMMDD>   (una migración por década, para que ninguna sea enorme)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dia = process.argv[2];
if (!/^\d{8}$/.test(dia || "")) throw new Error("Uso: node scripts/generar-leyes-anteriores.mjs <AAAAMMDD>");
const leer = (f) => JSON.parse(readFileSync(join(root, "data/fuentes", f), "utf8"));
const L = leer("leyes-1993-2024-sutra.json"), D = leer("documentos-leyes-1993-2024.json"), C = leer("clasificacion-leyes-1993-2024.json").leyes;
const docs = new Map(D.documentos.map((d) => [d.sutra_id, d]));
const q = (v) => v == null ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const fold = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const accedido = L.consultado.slice(0, 10);

const sinFirma = L.leyes.filter((l) => !l.firma || !l.titulo);
const leyes = L.leyes.filter((l) => l.firma && l.titulo);
// Errores de la fuente: no se corrigen, van en una nota visible en la ley
const porNumero = {}, porHuella = {};
for (const l of leyes) (porNumero[l.ley] ??= []).push(l);
for (const d of D.documentos) (porHuella[d.sha256] ??= []).push(d);
const deRelleno = (a) => /^documento en proceso/i.test(a || "");
const fechaEs = (f) => new Date(f + "T12:00:00Z").toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
function notas(l) {
  const d = docs.get(l.sutra), n = [], [num] = l.ley.split("-"), med = (/(\d+)$/.exec(l.medida || "") || [])[1];
  if (porNumero[l.ley].length > 1) n.push(`SUTRA da el número de Ley ${l.ley} a ${porNumero[l.ley].length} medidas distintas: ${porNumero[l.ley].map((x) => x.medida).join(" y ")}.`);
  if (d && deRelleno(d.archivo)) n.push("En el lugar del texto de esta ley, SUTRA solo tiene un aviso de «Documento en proceso».");
  else if (d && porHuella[d.sha256].length > 1) n.push(`SUTRA publica el mismo archivo para la ${porHuella[d.sha256].map((x) => "Ley " + x.ley).join(" y la ")}: en una de las dos no es el texto que corresponde.`);
  else if (d && med) {
    const m = /^0*(\d+)\s*[cs]0*(\d+)/i.exec(d.archivo);
    if (m && (m[1] !== num || !(m[2].startsWith(med) || m[2].endsWith(med)))) n.push(`El archivo que publica SUTRA se llama «${d.archivo}», un número que no coincide con el de esta ley o su medida (${l.medida}).`);
  }
  if (!d && l.documento) n.push(`SUTRA enlaza el documento de esta ley, pero el enlace no abría el ${fechaEs(accedido)}.`);
  return n.join(" ") || null;
}
const anio = (l) => +l.ley.split("-")[1];
const TRAMOS = [[1993, 1999], [2000, 2004], [2005, 2012], [2013, 2024]];
TRAMOS.forEach(([a, b], i) => {
  const T = leyes.filter((l) => anio(l) >= a && anio(l) <= b);
  const filas = T.map((l) => {
    const x = docs.get(l.sutra), d = x && !deRelleno(x.archivo) ? x : null, c = C[l.sutra] || { n: [], pend: ["naturaleza"] }, pend = c.pend.includes("naturaleza");
    return "  (" + [l.sutra, l.ley, l.medida, l.origen, l.titulo, l.firma, l.efectividad, "{" + (pend ? [] : c.n).join(",") + "}", pend, c.m ?? null,
      d && d.ruta, d && d.url, d && d.archivo, d && d.sha256, d && d.bytes, JSON.stringify(l.votos || []), notas(l),
      fold(`${l.ley} ${l.medida || ""} ${l.titulo}`)].map((v) => q(v ?? null)).join(", ") + ")";
  });
  const out = `supabase/migrations/${dia}0101${String(i).padStart(2, "0")}_datos_leyes_${a}_${b}.sql`;
  writeFileSync(join(root, out), `-- =====================================================================
-- Borinquen · Leyes de ${a} a ${b} según SUTRA (${T.length})
--
-- ARCHIVO GENERADO por scripts/generar-leyes-anteriores.mjs a partir de
-- data/fuentes/leyes-1993-2024-sutra.json (consultado el ${accedido}) y
-- documentos-leyes-1993-2024.json. No editar a mano.
-- =====================================================================

insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Leyes aprobadas de 1993 a 2024 (listado y ficha de cada ley)', 'Oficina de Servicios Legislativos — SUTRA', ${q(L.listado)}, ${q(accedido)}::date
where not exists (select 1 from public.sources s where s.url = ${q(L.listado)});

insert into public.past_laws (sutra_id, law_number, measure_code, origin, title_es, signed_on, effective_on, nature, nature_pending, subject,
  doc_path, doc_url, doc_file, doc_sha256, doc_bytes, votes, notes, search, source_id)
select v.sutra_id, v.law_number, v.measure_code, v.origin, v.title_es, v.signed_on::date, v.effective_on::date, v.nature::text[], v.nature_pending, v.subject::smallint,
  v.doc_path, v.doc_url, v.doc_file, v.doc_sha256, v.doc_bytes::int, v.votes::jsonb, v.notes, v.search,
  (select s.id from public.sources s where s.url = ${q(L.listado)} order by s.id limit 1)
from (values
${filas.join(",\n")}
) v (sutra_id, law_number, measure_code, origin, title_es, signed_on, effective_on, nature, nature_pending, subject,
  doc_path, doc_url, doc_file, doc_sha256, doc_bytes, votes, notes, search);
`);
  console.log(`${out}: ${T.length} leyes`);
});

const nums = {};
for (const l of leyes) (nums[anio(l)] ??= new Set()).add(+l.ley.split("-")[0]);
const idx = {};
for (const [y, s] of Object.entries(nums)) { const max = Math.max(...s); idx[y] = { max, faltan: Array.from({ length: max }, (_, i) => i + 1).filter((n) => !s.has(n)) }; }
writeFileSync(join(root, "data/fuentes/leyes-1993-2024-numeros.json"), JSON.stringify({ nota: "Por año: número de ley más alto en SUTRA y los que SUTRA no tiene. Generado por scripts/generar-leyes-anteriores.mjs.", anios: idx }) + "\n");
if (sinFirma.length) console.log(`Sin fecha de firma o sin título en SUTRA (no se cargan): ${sinFirma.map((l) => l.ley).join(", ")}`);
