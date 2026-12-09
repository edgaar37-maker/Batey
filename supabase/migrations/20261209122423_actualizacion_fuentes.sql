-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-09)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los senadores (SUTRA): 0 nuevas y 1 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-09'
from (values
  ('Ficha de la medida P. del S. 1539 — SUTRA', 'https://sutra.oslpr.org/medidas/162623')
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
  ('P. del S. 1539', 'senate', 'Para facultar al Centro de Recaudación de Ingresos Municipales (CRIM) a establecer, mediante reglamentación especial y por un término limitado, un Programa de Beneficio al Contribuyente para el Pago de la Deuda Morosa sobre la propiedad inmueble, al amparo de los Artículos 7.006 y 7.070 de la Ley 107-2020, según enmendada, conocida como el “Código Municipal de Puerto Rico”; fijar los parámetros del Programa; disponer los consentimientos requeridos, la distribución de los recaudos, la depuración de los registros y los informes correspondientes; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162623', 162623, 'Proyecto del Senado', '2026-10-15', 'comision', '2026-10-19', 'Vista Pública: Salón Miguel Angel García Méndez', '2026-12-07', 4, null, null)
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
  'P. del S. 1539')
  and not exists (select 1 from (values
  ('P. del S. 1539', 'M-919')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 1539', 'https://sutra.oslpr.org/medidas/162623', 1, 'author', 'Marissa Jiménez Santoni', false, 'senate', 'PNP', 'Marissa Jiménez Santoni', 'Senador Distrito VIII (Carolina), PNP', 'M-919')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Medidas de los representantes (SUTRA): 0 nuevas y 2 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-09'
from (values
  ('Ficha de la medida R. de la C. 844 — SUTRA', 'https://sutra.oslpr.org/medidas/162611'),
  ('Ficha de la medida R. de la C. 737 — SUTRA', 'https://sutra.oslpr.org/medidas/161576')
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
  ('R. de la C. 844', 'house', 'Para ordenar a las comisiones de la Región Norte; de Recursos Naturales de la Cámara de Representantes de Puerto Rico, realizar una investigación exhaustiva sobre las gestiones, los programas, las medidas y las estrategias que está llevando a cabo el Gobierno de Puerto Rico, en coordinación con los municipios de Toa Baja y Cataño, para atender el impacto ambiental, ecológico y sobre la seguridad pública ocasionado por la proliferación de especies exóticas invasoras dentro de la jurisdicción del Distrito Representativo Núm. 10; incluyendo, sin limitarse a, caimanes, iguanas verdes, conocidas como gallinas de palo, peces invasores, entre ellos los comúnmente denominados “plecos”, serpientes, monos y cualquier otra especie cuya presencia represente una amenaza para la vida, la salud, la biodiversidad, los recursos naturales y el ambiente; evaluar la efectividad de las iniciativas de prevención, manejo y control implementadas en otros municipios de Puerto Rico; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162611', 162611, 'Resolución de la Cámara', '2026-10-15', 'comision', '2026-10-15', 'Reunión Ejecutiva: Oficina de la comisión', '2026-12-06', 4, null, null),
  ('R. de la C. 737', 'house', 'Para ordenar a la Comisión de Educación de la Cámara de Representantes de Puerto Rico, realizar una investigación exhaustiva sobre el manejo, desperdicio y disposición de alimentos en los comedores escolares del Departamento de Educación de Puerto Rico; evaluar la magnitud de los residuos de comida generados, sus causas, el impacto fiscal y ambiental de dicha problemática, y presentar recomendaciones para maximizar el aprovechamiento de los alimentos adquiridos con fondos públicos.', 'Aprobada por la Cámara', 'Passed the House', null, 'https://sutra.oslpr.org/medidas/161576', 161576, 'Resolución de la Cámara', '2026-06-25', 'aprobada_camara', '2026-08-24', 'Vista Pública: Salón de Audiencias #1', '2026-12-08', 13, null, null)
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
  'R. de la C. 844', 'R. de la C. 737')
  and not exists (select 1 from (values
  ('R. de la C. 844', 'M-943'),
  ('R. de la C. 737', 'M-927')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 844', 'https://sutra.oslpr.org/medidas/162611', 1, 'author', 'Pedro J. "Pelle" Santiago Guzmán', false, 'house', 'PNP', 'Pedro J. Santiago Guzmán', 'Representante por Distrito 10, PNP', 'M-943'),
  ('R. de la C. 737', 'https://sutra.oslpr.org/medidas/161576', 1, 'author', 'Tatiana Pérez Ramírez', false, 'house', 'PNP', 'Tatiana Pérez Ramírez', 'Representante por Acumulación , PNP', 'M-927')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- 6 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('mercado-y-finanzas-de-cooperativas-de-ahorro-y-credito', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b180b67ba5cd48c21049a44_COSSEC_2026_T3.pdf', 'estadisticas/mercado-y-finanzas-de-cooperativas-de-ahorro-y-credito/cossec_2026_t3.pdf', 'COSSEC_2026_T3.pdf', 'b3c6a0343f2d07bad1a25428ff7ab3987c26a3c9c0b3750313994aea3bffae6d', 1375483, 'pdf', null, '2026-12-09', 'Documento de la ficha (fuera del historial)'),
  ('indice-de-actividad-economica-coincidente', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1806011c9592109599662b_PR-EAI-Report-2026-10.zip', 'estadisticas/indice-de-actividad-economica-coincidente/pr-eai-report-2026-10.zip', 'PR-EAI-Report-2026-10.zip', '496180221788076aca10bd5b4303dc1dfa1efe8c32cb574647dc907f19003a28', 5998046, 'zip', null, '2026-12-09', 'Documento de la ficha (fuera del historial)'),
  ('informe-semanal-de-enfermedades-arbovirales', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1849120073d382005237ee_DS-Reporte-ArboV-semana-47-2026.pdf', 'estadisticas/informe-semanal-de-enfermedades-arbovirales/ds-reporte-arbov-semana-47-2026.pdf', 'DS-Reporte-ArboV-semana-47-2026.pdf', '03c57f2ffc94142fdbee83ec4b70cd45b07d3d12c8406683e0061258496a93e4', 744738, 'pdf', null, '2026-12-09', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b17fd60c319d8a03ac8d970_DACO-PrecioMayoristas-2026-12-08.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-08.pdf', 'DACO-PrecioMayoristas-2026-12-08.pdf', '85ae3ad6ee90a6407dd83965f678cbe62f6297b6991f8e563a0151d810a94830', 169677, 'pdf', null, '2026-12-09', 'Documento de la ficha (fuera del historial)'),
  ('delitos-tipo-i', 'https://cdn.prod.website-files.com/68f15428f2f00cf6d4bcef46/6b18691374248a7d6018dcaf_Policia-DelitosTipoI-2026-11.zip', 'estadisticas/delitos-tipo-i/policia-delitostipoi-2026-11.zip', 'Policia-DelitosTipoI-2026-11.zip', '99b233d0f954c7f46afd783547b9686e386c2392434f9bbba769251a5cccbf51', 16907095, 'zip', null, '2026-12-09', 'Documento de la ficha (fuera del historial)'),
  ('balanza-de-pagos-de-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1191c3935abfea0612766a_Balanza-de-Pagos-2025-1.pdf', 'estadisticas/balanza-de-pagos-de-puerto-rico/balanza-de-pagos-2025-1.pdf', 'Balanza-de-Pagos-2025-1.pdf', 'd70638a86d43147e28e149eec07bf439113baba59b4f1fbeb8c52ca229512e03', 1421752, 'pdf', null, '2026-12-09', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-08'::date, files_on_site = files_on_site + 1 where id = 'mercado-y-finanzas-de-cooperativas-de-ahorro-y-credito';
update public.source_products set last_upload = '2026-12-08'::date, files_on_site = files_on_site + 1 where id = 'indice-de-actividad-economica-coincidente';
update public.source_products set last_upload = '2026-12-08'::date, files_on_site = files_on_site + 1 where id = 'informe-semanal-de-enfermedades-arbovirales';
update public.source_products set last_upload = '2026-12-08'::date, files_on_site = files_on_site + 1 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-08'::date, files_on_site = files_on_site + 1 where id = 'delitos-tipo-i';
update public.source_products set last_upload = '2026-12-03'::date, files_on_site = files_on_site + 1 where id = 'balanza-de-pagos-de-puerto-rico';
