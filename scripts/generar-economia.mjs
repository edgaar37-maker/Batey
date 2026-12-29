// Genera la migración de datos de la pestaña Economía: las series (data/fuentes/economia-series.json, lo
// escribe scripts/economia_series.py) y el presupuesto de cada entidad (D.org de data/data.js, con la página
// de cada cifra en data/fuentes/ogp-ubicaciones.json). Tablas economic_series y economic_values.
// Uso: node scripts/generar-economia.mjs supabase/migrations/<AAAAMMDDHHMMSS>_datos_series_economia.sql
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), leer = (f) => readFileSync(join(root, f), "utf8");
if (!process.argv[2]) { console.error("Falta el nombre de la migración"); process.exit(1); }
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const E = JSON.parse(leer("data/fuentes/economia-series.json")), U = JSON.parse(leer("data/fuentes/ogp-ubicaciones.json"));
const js = leer("data/data.js"), D = JSON.parse(js.slice(js.indexOf("{"), js.lastIndexOf("}") + 1));
const { fuentes } = JSON.parse(leer("data/fuentes/fuentes-citadas.json"));
const cita = (u) => { const f = fuentes.find((x) => x.url === u || x.url_citada === u); if (!f) throw new Error("La fuente no está en el repertorio: " + u); return f.id; };

const series = Object.entries(E.series).map(([k, s]) => [k, s.nombre, s.unidad, s.anio, s.productor]);
const val = [];
for (const [k, s] of Object.entries(E.series)) for (const p of s.puntos) val.push([k, null, p.a, p.v, p.e, /^cita-/.test(p.producto) ? cita(p.url) : p.producto, p.url, p.ruta, p.sha256, p.pagina, p.lugar]);

const KIND = { c: ["presupuesto", "Presupuesto consolidado"], g: ["presupuesto_fondo_general", "Presupuesto del Fondo General"], f: ["presupuesto_fondos_federales", "Presupuesto de fondos federales"] };
let sinLugar = 0;
for (const [kind, [id, nombre]] of Object.entries(KIND)) {
  series.push([id, nombre, "miles de dólares", "fiscal", "Oficina de Gerencia y Presupuesto"]);
  const url = U.docs[kind].url, pid = cita(url);
  const pon = (nodo, i, v, l, nom) => {
    if (v == null || l === "no_aparece") return;
    const u = l && l[i]; if (!u) sinLugar++;
    val.push([id, nodo, 2025 + i, v, null, pid, url, U.docs[kind].ruta, U.docs[kind].sha256, u ? u.p : null, u ? `Página ${u.p}, fila ${nom}` : `Fila ${nom}`]);
  };
  if (kind === "c") D.org.total.forEach((v, i) => pon(null, i, v, U.total, "del total"));
  for (const n of D.org.nodes) if (n.bud && n.bud[kind]) n.bud[kind].forEach((v, i) => pon(n.id, i, v, (U.nodos[n.id] || {})[kind], n.bk || n.es));
}
// La cronología completa (graficas.js) lee las mismas series: se copian a data/data.js con los ids de su fuente
for (const k of ["pop", "medinc", "unemp", "lf", "gdp"]) if (E.series[k]) D.indicators.series[k] = { points: E.series[k].puntos.map((p) => [p.a, p.v]), sparse: false, ...(k === "pop" ? { corte: 2020 } : {}), cita: [...new Set(E.series[k].puntos.map((p) => p.producto))].join(",") };
writeFileSync(join(root, "data/data.js"), js.slice(0, js.indexOf("{")) + JSON.stringify(D) + js.slice(js.lastIndexOf("}") + 1));

const filas = (L) => L.map((f) => "  (" + f.map(q).join(", ") + ")").join(",\n");
writeFileSync(resolve(root, process.argv[2]), `-- =====================================================================
-- Borinquen · Datos de la pestaña Economía
--
-- ARCHIVO GENERADO por scripts/generar-economia.mjs a partir de data/fuentes/economia-series.json,
-- data/data.js (presupuesto) y data/fuentes/ogp-ubicaciones.json. No editar a mano.
-- ${series.length} series, ${val.length} cifras, cada una con su documento y su lugar.
-- =====================================================================

insert into public.economic_series (id, name, unit, year_type, producer) values
${filas(series)}
on conflict (id) do update set name = excluded.name, unit = excluded.unit, year_type = excluded.year_type, producer = excluded.producer;

insert into public.economic_values (series_id, org_node, year, value_num, status, product_id, original_url, storage_path, sha256, page, locator) values
${filas(val)}
on conflict (series_id, org_node, year) do update set value_num = excluded.value_num, status = excluded.status,
  product_id = excluded.product_id, original_url = excluded.original_url, storage_path = excluded.storage_path, sha256 = excluded.sha256, page = excluded.page, locator = excluded.locator;
`);
console.log(`${process.argv[2]}: ${series.length} series, ${val.length} cifras (${sinLugar} de presupuesto sin página)`);
