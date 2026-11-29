// Genera la migración con las órdenes ejecutivas a partir del inventario verificado
// data/fuentes/ordenes-ejecutivas.json (lo produce scripts/estado_ordenes.py en GitHub Actions).
// Uso: node scripts/generar-ordenes.mjs [migración.sql [ordenes.json [documentos.json]]]
//   (la actualización diaria le pasa solo las órdenes nuevas: scripts/generar-actualizacion.mjs)
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = process.argv[3] || "data/fuentes/ordenes-ejecutivas.json";
// --sin-repetir: no inserta una orden que ya está (mismo número y fecha); lo usa la actualización diaria
const SIN_REPETIR = process.argv.includes("--sin-repetir");
const OUT = process.argv[2] || "supabase/migrations/20261128080100_datos_ordenes_ejecutivas.sql";
const man = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'";
const fmt = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("es-PR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Solo las órdenes con fecha; un PDF que el listado enlaza en dos órdenes se guarda una vez
// (la ruta del inventario documentos-ordenes-ejecutivas.json) y ambas filas apuntan a él
const docs = JSON.parse(readFileSync(resolve(root, process.argv[4] || "data/fuentes/documentos-ordenes-ejecutivas.json"), "utf8")).documentos;
const rutaDe = new Map(docs.map((d) => [d.url, d]));
const ords = man.ordenes.filter((o) => o.fecha).map((o) => {
  const d = o.sha256 && rutaDe.get(o.url);
  if (!d || d.sha256 !== o.sha256) return { ...o, ruta: null, archivo: null, sha256: null, bytes: null };
  return { ...o, ruta: d.ruta };
});
const omitidas = man.ordenes.filter((o) => !o.fecha);
// Fecha del listado que no es del año del número: se documenta; el gobernante solo se da si el título lo nombra
for (const o of ords) {
  const y = (o.numero.match(/\b(19|20)\d{2}\b/) || [o.anio])[0];
  if (y && o.fecha.slice(0, 4) !== y) {
    o.nota = `El listado del Departamento de Estado da la fecha ${o.fecha_listado}, que no es del año del número de la orden (${y}).`;
    if (o.gobernante_segun !== "título") { o.nota += " Por eso no se atribuye a un gobernante."; o.gobernante = null; }
  }
}
const BASIS = { "título": "title", fecha: "date" };

const sql = `-- =====================================================================
-- Borinquen · Órdenes ejecutivas (datos)
--
-- ARCHIVO GENERADO por scripts/generar-ordenes.mjs a partir de
-- ${SRC} (${ords.length} órdenes, consultadas el ${man.consultado}
-- en ${man.listado}).
-- No editar a mano. Las copias en R2 las sube la sincronización
-- (.github/workflows/documentos.yml) y se verifican contra sha256.
-- =====================================================================

-- Fuentes: la URL oficial del PDF de cada orden (o el listado si no tiene PDF)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, ${q(man.consultado)}::date
from (values
${ords.map((o) => "  (" + [`Orden ejecutiva ${o.numero} (${fmt(o.fecha)})`.slice(0, 300), o.url || man.listado, o.fecha].map(q).join(", ") + ")").join(",\n")}
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.title = v.title);

insert into public.executive_orders (number, title, signed_on, status, governor_id, governor_basis,
                                     storage_path, file_name, sha256, bytes, source_id, source_locator, note)
select v.number, v.title, v.signed_on::date, v.status, v.governor_id, v.governor_basis,
       v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url and s.title = v.src_title order by s.id limit 1),
       ${q("Listado oficial: " + man.listado)}, v.note
from (values
${ords.map((o) => "  (" + [o.numero, o.titulo, o.fecha, o.estatus, o.gobernante, o.gobernante ? BASIS[o.gobernante_segun] : null,
  o.ruta, o.archivo, o.sha256, o.bytes, o.url || man.listado, `Orden ejecutiva ${o.numero} (${fmt(o.fecha)})`.slice(0, 300), o.nota || null].map(q).join(", ") + ")").join(",\n")}
) v (number, title, signed_on, status, governor_id, governor_basis, storage_path, file_name, sha256, bytes, url, src_title, note)${SIN_REPETIR ? `
where not exists (select 1 from public.executive_orders e where e.number = v.number and e.signed_on = v.signed_on::date)` : ""};
`;
writeFileSync(resolve(root, OUT), sql);
console.log(`${OUT}: ${ords.length} órdenes (${ords.filter((o) => o.sha256).length} con PDF); ${omitidas.length} sin fecha en el listado, omitidas (${omitidas.map((o) => o.numero).join(", ")})`);
