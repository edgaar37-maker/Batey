-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-03)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado y el Senado desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- 4 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('informe-de-gasto-gubernamental', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b11a2a48b77e9c8c5f05592_Informe_Gasto_Gubernamental_2025.pdf', 'estadisticas/informe-de-gasto-gubernamental/informe_gasto_gubernamental_2025.pdf', 'Informe_Gasto_Gubernamental_2025.pdf', 'b8f932e508267aa03111ef195ae8552a488bd70b49ab7fa104c2081e6668732a', 1484348, 'pdf', null, '2026-12-03', 'Documento de la ficha (fuera del historial)'),
  ('vigilancia-de-defectos-congenitos-en-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1165c9a71e05168e01c7c3_Informe Vigilancia de Defectos Congenitos 2025 Periodo 2019_2023.pdf', 'estadisticas/vigilancia-de-defectos-congenitos-en-puerto-rico/informe-vigilancia-de-defectos-congenitos-2025-periodo-2019_2023.pdf', 'Informe Vigilancia de Defectos Congenitos 2025 Periodo 2019_2023.pdf', 'd3c1e068102e8a2c072a61cb4d73a5c5f74b792d850c63952e8f1ab8ffd2fd05', 1799627, 'pdf', null, '2026-12-03', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-semanales-sobre-reclamos-al-seguro-por-desempleo-unemployment-insurance-weekly-claims-data', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1184656144c645a7e734d7_USDOL-reclamosSeguroDesempleo-26-11-21.xlsx', 'estadisticas/estadisticas-semanales-sobre-reclamos-al-seguro-por-desempleo-unemployment-insurance-weekly-claims-data/usdol-reclamossegurodesempleo-26-11-21.xlsx', 'USDOL-reclamosSeguroDesempleo-26-11-21.xlsx', '26ef3eaadbea2fbb6e72f4c64b716b231349e1cd44dcf9ea2184f3f2c1920f95', 108995, 'xlsx', null, '2026-12-03', 'Documento de la ficha (fuera del historial)'),
  ('industrias-creativas', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6a4ffe1f52c4833c7cab78e8_industrias_creativas_2021_2022.pdf', 'estadisticas/industrias-creativas/industrias_creativas_2021_2022.pdf', 'industrias_creativas_2021_2022.pdf', 'd74eb2fc32e74250472139e23a4e7547805297d0ff9d2116974382a5b644b7ed', 2072637, 'pdf', null, '2026-12-03', 'Documento de la ficha (fuera del historial)'),
  ('puerto-rico-chronic-diseases-report-2012', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1187cea98bfa5d17ff230c_DS_Chronic_Diseases_Report_2014_espanol_ingles.zip', 'estadisticas/puerto-rico-chronic-diseases-report-2012/ds_chronic_diseases_report_2014_espanol_ingles.zip', 'DS_Chronic_Diseases_Report_2014_espanol_ingles.zip', '7717ea8242b437497dbea810b4399198c2c8f3af4e901ccf4be5a5217f1fa535', 8270990, 'zip', null, '2026-12-03', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-03'::date, files_on_site = files_on_site + 1 where id = 'informe-de-gasto-gubernamental';
update public.source_products set last_upload = '2026-12-03'::date, files_on_site = files_on_site + 1 where id = 'vigilancia-de-defectos-congenitos-en-puerto-rico';
update public.source_products set last_upload = '2026-12-03'::date, files_on_site = files_on_site + 1 where id = 'estadisticas-semanales-sobre-reclamos-al-seguro-por-desempleo-unemployment-insurance-weekly-claims-data';
update public.source_products set last_upload = '2026-12-03'::date, files_on_site = files_on_site + 1 where id = 'puerto-rico-chronic-diseases-report-2012';
