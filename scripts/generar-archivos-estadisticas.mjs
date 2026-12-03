// Genera la migración con los archivos de cada informe del repertorio (tabla source_files) a partir de
// data/fuentes/estadisticas-archivos.json (lo produce scripts/estadisticas_archivos.py en GitHub Actions).
// Solo entran los archivos con huella: la copia exacta en R2 la sube documentos.yml al fusionar en main,
// y solo si coincide con esa huella.
// Uso: node scripts/generar-archivos-estadisticas.mjs [migración.sql [archivos.json]]
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[2] || "supabase/migrations/20261203050000_datos_archivos_estadisticas.sql";
const SRC = process.argv[3] || "data/fuentes/estadisticas-archivos.json";
const M = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const REP = JSON.parse(readFileSync(resolve(root, "data/fuentes/repertorio-fuentes.json"), "utf8")).productos;
const rep = new Set(REP.map((p) => p.id)), titulo = Object.fromEntries(REP.map((p) => [p.id, p.titulo || p.id]));
const NOTAS = "data/fuentes/estadisticas-inconsistencias.json";
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
// Nombre del archivo sin fechas, sin marcas de revisión ni extensión
// (p. ej. «policiaaccidentesfatales» de Policia-AccidentesFatales-2026-10.zip o de 201006_Policia_AccidentesFatales_revisado.zip)
const raiz = (n) => n.toLowerCase().replace(/(\.[a-z0-9]{2,4})+$/, "")
  .replace(/(^|[-_ ])(revisad[oa]|corregid[oa]|enmendad[oa]|rev|f|final|v\d)(?=$|[-_ ])/g, "$1")
  .replace(/\d+/g, "").replace(/[^a-z]/g, "");
const principal = (v) => {
  const cuenta = {};
  v.archivos.filter((f) => f.fecha).forEach((f) => { const r = raiz(f.archivo); cuenta[r] = (cuenta[r] || 0) + 1; });
  const [top, n] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0] || ["", 0];
  return { top, n, cuenta };
};
// Nombre principal de cada informe: si un archivo del historial lleva el nombre principal de OTRO
// informe, el sitio lo puso aquí por error. Se documenta con una nota visible; no se corrige.
const P = {};
for (const [pid, v] of Object.entries(M.productos)) if (rep.has(pid)) P[pid] = principal(v);
const duenoDe = {};
for (const [pid, x] of Object.entries(P)) if (x.n >= 5 && x.top.length >= 6) (duenoDe[x.top] ||= []).push(pid);
const filas = [], notas = {};
let raras = 0;
for (const [pid, v] of Object.entries(M.productos)) {
  if (!rep.has(pid)) continue;
  const { top } = P[pid];
  for (const f of v.archivos) if (f.sha256) {
    let nota = f.fecha ? "Fecha del historial de la ficha en estadisticas.pr.gov" : "Documento de la ficha (fuera del historial)";
    const r = raiz(f.archivo), otros = (duenoDe[r] || []).filter((o) => o !== pid);
    if (f.fecha && r !== top && otros.length === 1) {
      nota = `Inconsistencia del sitio: este archivo aparece en el historial de este informe, pero su nombre corresponde al informe «${titulo[otros[0]]}».`; raras++;
      notas[f.url] = nota;
      console.log("  ", pid, "←", f.archivo, "(de", otros[0] + ")");
    }
    filas.push([pid, f.url, f.ruta, f.archivo, f.sha256, f.bytes, f.formato || null, f.fecha, f.copiado, nota]);
  }
}
console.log(`${raras} archivos con nombre de otro informe (nota visible)`);
const sql = `-- =====================================================================
-- Borinquen · Archivos de cada informe del repertorio de fuentes (datos)
--
-- ARCHIVO GENERADO por scripts/generar-archivos-estadisticas.mjs a partir de
-- ${SRC} (${filas.length} archivos con huella, consultados el ${M.consultado} en ${M.sitio}).
-- No editar a mano. La copia exacta en R2 (storage_path) la sube documentos.yml al
-- fusionar en main y se verifica contra sha256.
-- =====================================================================

insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
${filas.map((r) => "  (" + r.map(q).join(", ") + ")").join(",\n")}
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;
`;
writeFileSync(resolve(root, OUT), sql);
// Las mismas notas para la página cuando la base aún no tiene la tabla (lectura desde JSON)
writeFileSync(resolve(root, NOTAS), JSON.stringify({ fuente: SRC, nota: "Archivos que el sitio puso en el historial de otro informe (generado por scripts/generar-archivos-estadisticas.mjs).", archivos: notas }, null, 1) + "\n");
console.log(`${OUT}: ${filas.length} archivos`);
