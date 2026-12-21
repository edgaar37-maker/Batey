-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-21)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los representantes (SUTRA): 0 nuevas y 1 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-21'
from (values
  ('Ficha de la medida R. de la C. 590 — SUTRA', 'https://sutra.oslpr.org/medidas/160351')
) v (title, url)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

-- Medidas: las nuevas entran con el título y la etapa de SUTRA; las que ya estaban solo
-- reciben el trámite (su título y estado se conservan, salvo que vinieran de esta misma ficha).
-- El número de ley lo pone solo el listado de leyes de SUTRA (scripts/leyes_sutra.py y la revisión diaria).
insert into public.measures (code, origin, title_es, title_en, status_es, status_en, admin_bill, admin_code,
                             source_id, source_locator, sutra_id, kind_es, filed_on, stage, stage_on,
                             last_event_es, last_event_on, event_count, veto_es, veto_on)
select v.code, v.origin, v.title_es, null, v.status_es, v.status_en, v.admin_code is not null, v.admin_code,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1), 'Ficha de la medida en SUTRA',
       v.sutra_id::integer, v.kind_es, v.filed_on::date, v.stage, v.stage_on::date, v.last_event_es, v.last_event_on::date, v.event_count::smallint,
       v.veto_es, v.veto_on::date
from (values
  ('R. de la C. 590', 'house', 'Para ordenar a la Comisión de Asuntos Municipales de la Cámara de Representantes de Puerto Rico realizar una investigación exhaustiva dirigida a evaluar la situación de la titularidad de los solares residenciales ubicados en el Sector Monserrate del Municipio Autónomo de Toa Baja, cuyos residentes no cuentan con títulos de propiedad, con el fin de identificar y evaluar los procesos necesarios para que se otorgue la titularidad a favor de sus residentes; y para otros fines relacionados.', 'Aprobada por la Cámara', 'Passed the House', null, 'https://sutra.oslpr.org/medidas/160351', 160351, 'Resolución de la Cámara', '2026-02-04', 'aprobada_camara', '2026-06-29', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-08', 13, null, null)
) v (code, origin, title_es, status_es, status_en, admin_code, url, sutra_id, kind_es, filed_on, stage, stage_on,
     last_event_es, last_event_on, event_count, veto_es, veto_on)
on conflict (code) do update set
  sutra_id = excluded.sutra_id, kind_es = excluded.kind_es, filed_on = excluded.filed_on, stage = excluded.stage,
  stage_on = excluded.stage_on, last_event_es = excluded.last_event_es, last_event_on = excluded.last_event_on,
  event_count = excluded.event_count, veto_es = excluded.veto_es, veto_on = excluded.veto_on, admin_code = excluded.admin_code, admin_bill = excluded.admin_bill,
  title_es  = case when measures.source_locator = 'Ficha de la medida en SUTRA' then excluded.title_es  else measures.title_es  end,
  status_es = case when measures.source_locator = 'Ficha de la medida en SUTRA' then excluded.status_es else measures.status_es end,
  status_en = case when measures.source_locator = 'Ficha de la medida en SUTRA' then excluded.status_en else measures.status_en end;

-- Un autor que la ficha ya no lista se quita de esa medida
delete from public.measure_sponsors ms
using public.measures m
where ms.measure_id = m.id and m.code in (
  'R. de la C. 590')
  and not exists (select 1 from (values
  ('R. de la C. 590', 'M-943')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 590', 'https://sutra.oslpr.org/medidas/160351', 1, 'author', 'Pedro J. "Pelle" Santiago Guzmán', false, 'house', 'PNP', 'Pedro J. Santiago Guzmán', 'Representante por Distrito 10, PNP', 'M-943')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- 3 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ec8bb3bbcfc140dc27c9_InfoVentas_1.pdf', 'estadisticas/infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico/infoventas_1.pdf', 'InfoVentas_1.pdf', 'd67de24d3a8cc36e692a380217ffc2de8070fd9125cf2e14c52cc7f329c8264d', 566361, 'pdf', null, '2026-12-21', 'Documento de la ficha (fuera del historial)'),
  ('infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ecbb219f7f6986bac281_InfoVentas_2.pdf', 'estadisticas/infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico/infoventas_2.pdf', 'InfoVentas_2.pdf', '2b9e5dd4e5521a98aed7419a9db1873e1766b491a1776b18245e43e4de7287ca', 158046, 'pdf', null, '2026-12-21', 'Documento de la ficha (fuera del historial)'),
  ('infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ecddebe3d30ca8a5e89d_InfoVentas_3.pdf', 'estadisticas/infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico/infoventas_3.pdf', 'InfoVentas_3.pdf', '745027380dee55b5b99d0d3a87ddb4ead32259374f1a2d9ab3dd226508653860', 163963, 'pdf', null, '2026-12-21', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 3 where id = 'infoventas-el-informe-de-ventas-al-detalle-de-puerto-rico';
