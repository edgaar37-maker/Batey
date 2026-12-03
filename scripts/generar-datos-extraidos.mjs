// SQL de las recetas de extracción (data/fuentes/recetas-extraccion.json) y de los datos extraídos
// (data/fuentes/datos-extraidos.json, lo escribe scripts/extraer_datos.py): solo lo nuevo o cambiado
// respecto a la versión BASE (git; por omisión HEAD). Un dato pendiente que el dueño aprobó
// (--aprobar) sale como cambio de estado.
// Lo usa scripts/generar-actualizacion.mjs (revisión diaria). A mano:
//   node scripts/generar-datos-extraidos.mjs supabase/migrations/<AAAAMMDDHHMMSS>_datos_extraidos.sql
//   BASE=<commit> para comparar con otra versión (vacío: todo es nuevo)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const RECETAS = "data/fuentes/recetas-extraccion.json", DATOS = "data/fuentes/datos-extraidos.json";
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const leer = (f) => existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), "utf8")) : null;
const deBase = (base, f) => {
  if (!base) return null;
  try { return JSON.parse(execFileSync("git", ["show", `${base}:${f}`], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })); } catch { return null; }
};
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function sqlDatos(base = process.env.BASE ?? "HEAD") {
  const R = leer(RECETAS), S = leer(DATOS);
  if (!R) return { sql: "", resumen: [], pendientes: [] };
  const Rb = deBase(base, RECETAS), Sb = deBase(base, DATOS);
  const recB = new Map((Rb?.recetas || []).map((r) => [r.id, r]));
  const valB = new Map((Sb?.valores || []).map((v) => [v.id, v]));
  const recetas = R.recetas.filter((r) => !igual(recB.get(r.id), r));
  const valores = (S?.valores || []).filter((v) => !igual(valB.get(v.id), v));
  const partes = [], resumen = [];
  if (recetas.length) {
    partes.push(`-- Recetas de extracción nuevas o cambiadas (${RECETAS})
insert into public.extraction_recipes (id, product_id, title, method, fields, validation, note)
values
${recetas.map((r) => `  (${[r.id, r.producto, r.titulo, r.metodo].map(q).join(", ")}, ${q(JSON.stringify(r.campos))}::jsonb, ${q(JSON.stringify({ ...r.validacion, lectura: r.lectura, ...(r.entidades ? { entidades: r.entidades } : {}), ...(r.entidad ? { entidad: r.entidad } : {}) }))}::jsonb, ${q(r.nota)})`).join(",\n")}
on conflict (id) do update set product_id = excluded.product_id, title = excluded.title, method = excluded.method,
  fields = excluded.fields, validation = excluded.validation, note = excluded.note;
`);
  }
  if (valores.length) {
    partes.push(`-- Datos extraídos nuevos o con estado cambiado (${DATOS}); cada uno, atado a su archivo en source_files
insert into public.extracted_values (id, recipe_id, field, org_node, value_num, period, product_id, original_url, page, locator, quote,
                                     method, model, confidence, status, reason, note, reviewed, extracted_at)
values
${valores.map((v) => "  (" + [v.id, v.receta, v.campo, v.entidad, v.valor, v.periodo, v.producto, v.url, v.pagina, v.ubicacion, v.cita,
    v.metodo, v.modelo, v.confianza, v.estado, v.motivo, v.nota, v.revisado || null].map(q).join(", ") + `, ${q(v.extraido)}::timestamptz)`).join(",\n")}
on conflict (id) do update set status = excluded.status, reason = excluded.reason, note = excluded.note, reviewed = excluded.reviewed;
`);
    const nuevos = valores.filter((v) => !valB.has(v.id)), pub = nuevos.filter((v) => v.estado === "publicado");
    const aprob = valores.filter((v) => valB.has(v.id) && valB.get(v.id).estado !== v.estado);
    if (nuevos.length) resumen.push(`- **${nuevos.length} datos extraídos** de los informes (${[...new Set(nuevos.map((v) => v.receta))].join(", ")}): ${pub.length} publicados y ${nuevos.length - pub.length} pendientes de revisar.`);
    if (aprob.length) resumen.push(`- **${aprob.length} datos aprobados a mano**: ${aprob.map((v) => `${v.entidad || ""} ${v.campo} ${v.periodo}`).join(", ")}`);
  }
  if (recetas.length) resumen.push(`- **Recetas de extracción** nuevas o cambiadas: ${recetas.map((r) => r.id).join(", ")}`);
  const pendientes = valores.filter((v) => !valB.has(v.id) && v.estado === "pendiente");
  return { sql: partes.join("\n"), resumen, pendientes };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = process.argv[2];
  if (!out) { console.error("Uso: node scripts/generar-datos-extraidos.mjs <migración.sql>"); process.exit(1); }
  const { sql, resumen } = sqlDatos(process.env.BASE ?? "HEAD");
  if (!sql) { console.log("Nada nuevo."); process.exit(0); }
  writeFileSync(resolve(root, out), `-- =====================================================================
-- Borinquen · Recetas de extracción y datos extraídos (datos)
--
-- ARCHIVO GENERADO por scripts/generar-datos-extraidos.mjs a partir de
-- ${RECETAS} y ${DATOS}. No editar a mano.
-- =====================================================================

${sql}`);
  console.log(out + "\n" + resumen.join("\n"));
}
