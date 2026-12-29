// Genera la migración de las fuentes que cita la app (repertorio conjunto) a partir de
// data/fuentes/fuentes-citadas.json (lo produce scripts/fuentes_citadas.py en GitHub Actions).
// Entidades nuevas → source_agencies; cada fuente → source_products (origin 'citada');
// la copia de cada documento oficial → source_files (solo con huella).
// Uso: node scripts/generar-citadas.mjs [migración.sql]
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[2] || "supabase/migrations/20261203070100_datos_fuentes_citadas.sql";
const C = JSON.parse(readFileSync(resolve(root, "data/fuentes/fuentes-citadas.json"), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : typeof v === "boolean" ? String(v)
  : Array.isArray(v) ? "array[" + v.map(q).join(", ") + "]::text[]" : "'" + String(v).replace(/'/g, "''") + "'";
const rows = (a, f) => a.map((x) => "  (" + f(x).map(q).join(", ") + ")").join(",\n");
const SRC = { title: "Borinquen – fuentes que cita la app (data/data.js)", url: "https://github.com/edgaar37-maker/Batey/blob/main/data/fuentes/fuentes-citadas.json" };
// Fuentes que la app dejó de citar (estaban en el inventario de main y ya no): salen del repertorio, salvo que tengan copia
const antes = JSON.parse(execFileSync("git", ["show", "origin/main:data/fuentes/fuentes-citadas.json"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })).fuentes;
const ahora = new Set(C.fuentes.map((f) => f.id)), quitar = antes.filter((f) => !ahora.has(f.id));
const copias = C.fuentes.filter((f) => f.sha256);
const sql = `-- =====================================================================
-- Borinquen · Fuentes que cita la app (datos del repertorio conjunto)
--
-- ARCHIVO GENERADO por scripts/generar-citadas.mjs a partir de data/fuentes/fuentes-citadas.json
-- (${C.fuentes.length} fuentes de ${Object.values(C.secciones).join(", ")}; ${copias.length} documentos con copia).
-- No editar a mano: se corrige el script y se genera una migración nueva.
-- =====================================================================

insert into public.sources (kind, title, publisher, url, accessed_on, notes)
select 'other'::public.source_kind, ${q(SRC.title)}, 'Borinquen', ${q(SRC.url)}, ${q(C.generado)}::date,
  'Cada fuente citada en la app, con la entidad que la produce (reglas en scripts/fuentes_citadas.py).'
where not exists (select 1 from public.sources s where s.url = ${q(SRC.url)} and s.title = ${q(SRC.title)});

insert into public.source_agencies (id, name, kind, org_node, relation) values
${rows(C.entidades, (a) => [a.id, a.nombre, a.tipo, a.nodo, a.relacion])}
on conflict (id) do nothing;

insert into public.source_products (id, title, category, product_type, agency_id, url, placement, origin, cited_in, source_id, source_locator)
select v.id, v.title, 'Fuente citada', v.product_type, v.agency_id, v.url, 'archive', 'citada', v.cited_in,
  (select id from public.sources s where s.url = ${q(SRC.url)} and s.title = ${q(SRC.title)} order by id limit 1), v.url
from (values
${rows(C.fuentes, (f) => [f.id, f.titulo, f.tipo, f.entidad, f.url.replace(/^http:/, "https:"), f.lugares])}
) v (id, title, product_type, agency_id, url, cited_in)
on conflict (id) do update set title = excluded.title, cited_in = excluded.cited_in, url = excluded.url;
${copias.length ? `
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.copied_at::timestamptz, 'Copia del documento citado'
from (values
${rows(copias, (f) => [f.id, f.url, f.ruta, f.url.split("/").pop(), f.sha256, f.bytes, f.formato, f.copiado])}
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, copied_at)
on conflict (product_id, original_url) do nothing;
` : ""}${quitar.length ? `
-- Ya no se citan en la app
delete from public.source_products p where p.origin = 'citada' and p.category = 'Fuente citada'
  and not exists (select 1 from public.source_files f where f.product_id = p.id)
  and p.id in (${quitar.map((f) => q(f.id)).join(", ")});
-- Las que tienen copia guardada se quedan (una copia no se borra), sin sección que las cite
update public.source_products p set cited_in = '{}' where p.origin = 'citada'
  and p.id in (${quitar.map((f) => q(f.id)).join(", ")});
` : ""}`;
writeFileSync(resolve(root, OUT), sql);
console.log(`${OUT}: ${C.entidades.length} entidades, ${C.fuentes.length} fuentes, ${copias.length} copias, ${quitar.length} retiradas`);
