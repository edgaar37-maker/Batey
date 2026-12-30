// Genera la migración con el gasto de cada agencia por concepto y por programa (data/fuentes/gasto-agencias.json,
// lo escribe scripts/gasto_agencias.py) → tabla agency_spending.
// Uso: node scripts/generar-gasto.mjs supabase/migrations/<AAAAMMDDHHMMSS>_datos_gasto_agencias.sql
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
if (!process.argv[2]) { console.error("Falta el nombre de la migración"); process.exit(1); }
const G = JSON.parse(readFileSync(join(root, "data/fuentes/gasto-agencias.json"), "utf8")), d = G.documento;
if (!d.ruta) throw new Error("El Excel no tiene copia en el inventario de documentos citados");
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : Array.isArray(v) ? (v.length ? "array[" + v.map(q).join(", ") + "]::text[]" : "'{}'::text[]") : "'" + String(v).replace(/'/g, "''") + "'";
const filas = [];
for (const e of G.entidades) {
  const lugar = `Hoja «${d.hoja.trim()}», agencia ${e.codigo}, filas ${e.filas[0]} a ${e.filas[1]}`;
  const pon = (kind, code, name, V, n, l) => V.forEach((v, i) => filas.push([e.codigo, e.nombre, e.nodos, kind, code, name, G.anios[i], v, n, l]));
  pon("total", "TOTAL", "Total", e.total, null, lugar);
  for (const [c, n, a, b, x, k] of e.conceptos) pon("concepto", c, n, [a, b, x], k, `${lugar}, concepto ${c}`);
  for (const [c, n, a, b, x, k] of e.programas) pon("programa", c, n, [a, b, x], k, `${lugar}, programa ${c}`);
}
writeFileSync(resolve(root, process.argv[2]), `-- =====================================================================
-- Borinquen · Gasto de cada agencia por concepto y por programa (OGP, presupuesto 2026-2027)
--
-- ARCHIVO GENERADO por scripts/generar-gasto.mjs a partir de data/fuentes/gasto-agencias.json.
-- No editar a mano. ${G.entidades.length} agencias, ${filas.length} cifras, en miles de dólares.
-- =====================================================================

insert into public.agency_spending (agency_code, agency_name, org_nodes, kind, code, name, year, amount_k, lines, locator, product_id, original_url, storage_path, sha256)
select v.*, ${[d.producto, d.url, d.ruta, d.sha256].map(q).join(", ")}
from (values
${filas.map((f) => "  (" + f.map(q).join(", ") + ")").join(",\n")}
) v (agency_code, agency_name, org_nodes, kind, code, name, year, amount_k, lines, locator)
on conflict (agency_code, kind, code, year) do update set agency_name = excluded.agency_name, org_nodes = excluded.org_nodes, name = excluded.name,
  amount_k = excluded.amount_k, lines = excluded.lines, locator = excluded.locator, product_id = excluded.product_id, original_url = excluded.original_url, storage_path = excluded.storage_path, sha256 = excluded.sha256;
`);
console.log(`${process.argv[2]}: ${G.entidades.length} agencias, ${filas.length} cifras`);
