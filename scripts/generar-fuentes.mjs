// Genera la migración del repertorio de fuentes a partir de data/fuentes/repertorio-fuentes.json
// (lo produce scripts/repertorio_fuentes.py con el inventario del Instituto y su calendario oficial).
// Uso: node scripts/generar-fuentes.mjs [migración.sql [repertorio.json]]
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[2] || "supabase/migrations/20261203030100_datos_repertorio_fuentes.sql";
const SRC = process.argv[3] || "data/fuentes/repertorio-fuentes.json";
const R = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : typeof v === "boolean" ? String(v) : Array.isArray(v) ? (v.length ? "array[" + v.map(q).join(", ") + "]::text[]" : "'{}'::text[]") : "'" + String(v).replace(/'/g, "''") + "'";
const inv = R.fuentes.inventario, cal = R.fuentes.calendario;
const SRC_INV = { title: "Instituto de Estadísticas de Puerto Rico – productos estadísticos (inventario del sitio)", url: inv.sitio, on: inv.consultado };
const SRC_CAL = { title: "Instituto de Estadísticas de Puerto Rico – Calendario de Publicación de Estadísticas 2026", url: cal.url, on: cal.consultado };
const srcSel = (s) => `(select s.id from public.sources s where s.url = ${q(s.url)} and s.title = ${q(s.title)} order by s.id limit 1)`;
const rows = (list, f) => list.map((x) => "  (" + f(x).map(q).join(", ") + ")").join(",\n");
const prods = R.productos;
const rel = prods.flatMap((p) => p.calendario ? p.calendario.fechas.map((f) => ({ p, f })) : []);

const sql = `-- =====================================================================
-- Borinquen · Repertorio de fuentes (datos)
--
-- ARCHIVO GENERADO por scripts/generar-fuentes.mjs a partir de ${SRC}
-- (${prods.length} productos, ${R.agencias.length} entidades; inventario de ${inv.sitio}
-- consultado el ${inv.consultado}; calendario oficial 2026, sha256 del .zip
-- ${cal.sha256_zip}).
-- No editar a mano: se corrige el script o el inventario y se genera una migración nueva.
-- =====================================================================

insert into public.sources (kind, title, publisher, url, accessed_on, notes)
select 'official'::public.source_kind, v.title, 'Instituto de Estadísticas de Puerto Rico', v.url, v.accessed_on::date, v.notes
from (values
  (${[SRC_INV.title, SRC_INV.url, SRC_INV.on, `Inventario de las ${inv.productos} fichas de producto (sitemap del sitio). Archivo: ${inv.archivo}`].map(q).join(", ")}),
  (${[SRC_CAL.title, SRC_CAL.url, SRC_CAL.on, `Página: ${cal.pagina}. sha256 del .zip ${cal.sha256_zip}; del .ics ${cal.sha256_ics}.`].map(q).join(", ")})
) v (title, url, accessed_on, notes)
where not exists (select 1 from public.sources s where s.url = v.url and s.title = v.title);

insert into public.source_agencies (id, name, kind, org_node, relation, note) values
${rows(R.agencias, (a) => [a.id, a.nombre, a.tipo, a.nodo, a.relacion, a.nota])};

insert into public.source_products (id, title, category, product_type, agency_id, agency_listed, agency_note,
  proposed_agency_id, proposed_rule, frequency, frequency_from_calendar, last_period, last_upload, files_on_site,
  formats, url, external_urls, placement, law_citation, law_locator, law_url, source_id, source_locator)
select v.id, v.title, nullif(v.category, ''), nullif(v.product_type, ''), v.agency_id, nullif(v.agency_listed, ''), v.agency_note,
  v.proposed_agency_id, v.proposed_rule, v.frequency, v.frequency_from_calendar, v.last_period, v.last_upload::date, v.files_on_site,
  nullif(v.formats, ''), v.url, v.external_urls, v.placement, v.law_citation, v.law_locator, v.law_url,
  case when v.url is null then ${srcSel(SRC_CAL)} else ${srcSel(SRC_INV)} end, coalesce(v.url, 'Calendario oficial 2026')
from (values
${rows(prods, (p) => [p.id, p.titulo, p.categoria, p.tipo, p.agencia, p.agencia_listada, p.agencia_nota || null,
  p.propuesta ? p.propuesta.agencia : null, p.propuesta ? "El título menciona a la entidad: " + p.propuesta.regla : null,
  p.frecuencia, !!p.frecuencia_calendario, p.ultimo_periodo, p.ultima_subida, p.archivos, p.formatos, p.url, p.externos,
  p.lugar === "estructura" ? "structure" : "archive", p.ley?.cita || null, p.ley?.lugar || null, p.ley?.url || null])}
) v (id, title, category, product_type, agency_id, agency_listed, agency_note, proposed_agency_id, proposed_rule, frequency,
     frequency_from_calendar, last_period, last_upload, files_on_site, formats, url, external_urls, placement,
     law_citation, law_locator, law_url);

insert into public.source_releases (product_id, series, scheduled_on, period_label, source_id)
select v.product_id, v.series, v.scheduled_on::date, v.period_label, ${srcSel(SRC_CAL)}
from (values
${rows(rel, (r) => [r.p.id, r.f[2], r.f[0], r.f[1]])}
) v (product_id, series, scheduled_on, period_label);
`;
writeFileSync(resolve(root, OUT), sql);
console.log(`${OUT}: ${R.agencias.length} entidades, ${prods.length} productos, ${rel.length} fechas del calendario`);
