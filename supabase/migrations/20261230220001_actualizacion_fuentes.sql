-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-30)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Junta de Supervisión Fiscal: 2 registros nuevos, 0 con cambios y 2 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2026-12-30'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2026-12-30'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2026-12-30'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('biblioteca', '1RRu2W95E2KgainTDGXyt3h1Zn2eWwDFt', '2026-12-29', 'JSAF - Carta - OGP - Varias redistribuciones 12-24-2026', 'FOMB - Letter - OMB - Various reapportionments 12-24-2026', 'Prensa y Correspondencia', 'Press & Correspondence', 'Cartas', 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1RRu2W95E2KgainTDGXyt3h1Zn2eWwDFt/view?usp=sharing'], array[]::text[], null, 'jsaf carta ogp varias redistribuciones 12 24 2026 fomb letter omb various reapportionments 12 24 2026 cartas letters prensa y correspondencia press correspondence', '2026-12-30', null),
  ('biblioteca', '1JDLzEQ5Y5eb8TzGVVBi5iL0CWe8TEw2i', '2021-02-02', 'JSAF - Carta - Reducción del umbral para la revisión de contratos de la AEE', 'FOMB - Letter - PREPA Contract Review Threshold Reduction', 'Prensa y Correspondencia', 'Press & Correspondence', 'Cartas', 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1JDLzEQ5Y5eb8TzGVVBi5iL0CWe8TEw2i/view?usp=sharing'], array[]::text[], null, 'jsaf carta reduccion del umbral para la revision de contratos de la aee fomb letter prepa contract review threshold reduction cartas letters prensa y correspondencia press correspondence', '2026-12-30', null)
) v (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on)
on conflict (list, fomb_key) do update set doc_date = excluded.doc_date, title_es = excluded.title_es, title_en = excluded.title_en,
  category_es = excluded.category_es, category_en = excluded.category_en, type_es = excluded.type_es, type_en = excluded.type_en,
  entity = excluded.entity, org_node = excluded.org_node, counterpart = excluded.counterpart, fiscal_year = excluded.fiscal_year, amount = excluded.amount,
  status = excluded.status, law = excluded.law, urls = excluded.urls, response_urls = excluded.response_urls, detail = excluded.detail,
  search = excluded.search, removed_on = excluded.removed_on;

-- Copia exacta en R2 de cada archivo (documentos.yml la sube y la verifica al fusionar)
insert into public.oversight_files (original_url, storage_path, file_name, sha256, bytes, source_id)
select v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('https://drive.google.com/file/d/1JDLzEQ5Y5eb8TzGVVBi5iL0CWe8TEw2i/view?usp=sharing', 'jsf/biblioteca/1JDLzEQ5Y5eb8TzGVVBi5iL0CWe8TEw2i.pdf', 'FOMB - Letter - PREPA Contract Review Threshold Reduction - February 2, 2021.pdf', 'a9fcef4172ba59378c79a5111ecc9542abb7b83bd58c596a02e4055cddec628e', 266922),
  ('https://drive.google.com/file/d/1RRu2W95E2KgainTDGXyt3h1Zn2eWwDFt/view?usp=sharing', 'jsf/biblioteca/1RRu2W95E2KgainTDGXyt3h1Zn2eWwDFt.pdf', 'FOMB - Letter - OMB - Various reapportionments 12-24-2026 - December 29, 2026.pdf', '1bd6dff277287bdbffa052e1a6d749109c542b1b51569b6502a3d8043ae48d75', 596904)
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);

-- 5 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('informe-semanal-de-enfermedades-arbovirales', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b34f6b7efa158ccee13c734_DS-Reporte-ArboV-semana-50-2026.pdf', 'estadisticas/informe-semanal-de-enfermedades-arbovirales/ds-reporte-arbov-semana-50-2026.pdf', 'DS-Reporte-ArboV-semana-50-2026.pdf', '0aa1ee4ef558f1bad70fbb690f258fc3cf09fd2c98d6370265fd3257314803cf', 744280, 'pdf', null, '2026-12-30', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b34f64b7b0c0889acf45542_DACO-PrecioMayoristas-2026-12-30.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-30.pdf', 'DACO-PrecioMayoristas-2026-12-30.pdf', '63a4e1f629679fa3f5f9e4cf301eb411cdce425506fe5adf64bd304ba4196ae0', 171203, 'pdf', null, '2026-12-30', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-alfabetizacion-pr-brfss-state-added-questions-2010', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be5a9b9b0c1b7bc1b0596_basesdedatoslea2010.zip', 'estadisticas/encuesta-de-alfabetizacion-pr-brfss-state-added-questions-2010/basesdedatoslea2010.zip', 'basesdedatoslea2010.zip', 'e7de6b371598a58658d2ec6f1cc41588df3d7ec503cfadddbbaa610f011a3152', 7043649, 'zip', null, '2026-12-30', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-alfabetizacion-pr-brfss-state-added-questions-2010', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be5816d0759483b868fd8_lea2010_diccionario.pdf', 'estadisticas/encuesta-de-alfabetizacion-pr-brfss-state-added-questions-2010/lea2010_diccionario.pdf', 'lea2010_diccionario.pdf', '2bbbde40b9682601c0819ade86e126dbcdadd1c2cf350d3efbc06b7af05611ac', 152955, 'pdf', null, '2026-12-30', 'Documento de la ficha (fuera del historial)'),
  ('house-price-indexes', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b352bb28b5504b8b3516533_fhfa_2026_q3.zip', 'estadisticas/house-price-indexes/fhfa_2026_q3.zip', 'fhfa_2026_q3.zip', '3f4ec299e0c7d29333d6d87eb54892d1d541fd95fb8fa719a2c1cf0d8ab21150', 1152691, 'zip', null, '2026-12-30', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-30'::date, files_on_site = files_on_site + 1 where id = 'informe-semanal-de-enfermedades-arbovirales';
update public.source_products set last_upload = '2026-12-30'::date, files_on_site = files_on_site + 1 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-23'::date, files_on_site = files_on_site + 2 where id = 'encuesta-de-alfabetizacion-pr-brfss-state-added-questions-2010';
update public.source_products set last_upload = '2026-12-30'::date, files_on_site = files_on_site + 1 where id = 'house-price-indexes';
