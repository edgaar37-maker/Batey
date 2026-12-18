-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-18)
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-18'
from (values
  ('Ficha de la medida R. del S. 425 — SUTRA', 'https://sutra.oslpr.org/medidas/160214')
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
  ('R. del S. 425', 'senate', 'Para ordenar a las Comisiones de Educación, Arte y Cultura; y de Familia, Mujer, Personas de la Tercera Edad y Población con Diversidad Funcional e Impedimentos del Senado de Puerto Rico, a realizar una investigación exhaustiva sobre los protocolos, procedimientos y medidas adoptadas por el Departamento de Educación para atender situaciones de maltrato, ausentismo escolar y condiciones inadecuadas de higiene, así como aquellos casos en los que se identifiquen patrones de conducta del menor o de su entorno familiar que representen un riesgo para su seguridad física o emocional o que menoscaben su capacidad para recibir una educación adecuada en el sistema público; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/160214', 160214, 'Resolución del Senado', '2026-01-29', 'aprobada_senado', '2026-02-02', 'Texto de Aprobación Final en Senado', '2026-11-16', 11, null, null)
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
  'R. del S. 425')
  and not exists (select 1 from (values
  ('R. del S. 425', 'M-896'),
  ('R. del S. 425', 'M-977')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. del S. 425', 'https://sutra.oslpr.org/medidas/160214', 1, 'author', 'Thomas Rivera Schatz', false, 'senate', 'PNP', 'Thomas Rivera Schatz', 'Senador por Acumulación, PNP', 'M-896'),
  ('R. del S. 425', 'https://sutra.oslpr.org/medidas/160214', 2, 'author', null, true, 'senate', 'PNP', 'Miembros PNP -', 'Senador de Mayoría, PNP', 'M-977')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Medidas de los representantes (SUTRA): 0 nuevas y 1 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-18'
from (values
  ('Ficha de la medida P. de la C. 1338 — SUTRA', 'https://sutra.oslpr.org/medidas/161725')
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
  ('P. de la C. 1338', 'house', 'Para añadir un nuevo Capítulo XXIV a la Ley 164-2009, según enmendada, conocida como “Ley General de Corporaciones”, a los fines de crear las Compañías de Responsabilidad Limitada Artística; establecer sus requisitos de organización, administración y protección de propiedad intelectual; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/161725', 161725, 'Proyecto de la Cámara', '2026-07-16', 'comision', '2026-08-17', 'Vista Pública: 6', '2026-12-10', 5, null, null)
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
  'P. de la C. 1338')
  and not exists (select 1 from (values
  ('P. de la C. 1338', 'M-928')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. de la C. 1338', 'https://sutra.oslpr.org/medidas/161725', 1, 'author', 'José J. Pérez Cordero', false, 'house', 'PNP', 'José J. Pérez Cordero', 'Representante por Acumulación , PNP', 'M-928')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Informes del Contralor: 2 nuevos, 0 con cambios y 2 PDF nuevos

-- Fuente: la búsqueda oficial (una sola fila; el PDF oficial de cada informe va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Búsqueda de informes de auditoría', 'Oficina del Contralor de Puerto Rico', 'https://iapconsulta.ocpr.gov.pr/', '2026-12-18'::date
where not exists (select 1 from public.sources s where s.url = 'https://iapconsulta.ocpr.gov.pr/');
update public.sources set accessed_on = '2026-12-18'::date where url = 'https://iapconsulta.ocpr.gov.pr/' and accessed_on < '2026-12-18'::date;

insert into public.audit_reports (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on, source_id)
select v.ocpr_id, v.number, v.title, v.kind, v.entity, v.branch, v.org_node, v.published_on::date, v.published_text, v.period_from::date, v.period_to::date, v.pdf_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://iapconsulta.ocpr.gov.pr/' order by s.id limit 1)
from (values
  ('7830777f-a72c-4ba7-a380-7d2e9e34110d', 'OC-27-50', 'RESULTADOS DE UNA INVESTIGACIÓN-MUNICIPIO DE SAN LORENZO', 'INVESTIGACIONES', 'MUNICIPIO DE SAN LORENZO', 'MUNICIPIO', null, '2026-12-17', '12/17/2026 12:00:00 AM', '2021-01-01', '2023-12-31', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=7830777f-a72c-4ba7-a380-7d2e9e34110d&nombre=OC-27-50', 'oc 27 50 municipio de san lorenzo resultados de una investigacion municipio de san lorenzo', '2026-12-18', null),
  ('967cced1-4d66-4edd-afb7-dec683e251e5', 'OC-27-49', 'INFORME DE INVESTIGACIÓN MUNICIPIO DE PEÑUELAS', 'INVESTIGACIONES', 'MUNICIPIO DE PEÑUELAS', 'MUNICIPIO', null, '2026-12-17', '12/17/2026 12:00:00 AM', '2025-01-01', '2025-05-31', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=967cced1-4d66-4edd-afb7-dec683e251e5&nombre=OC-27-49', 'oc 27 49 municipio de penuelas informe de investigacion municipio de penuelas', '2026-12-18', null)
) v (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on)
on conflict (ocpr_id) do update set number = excluded.number, title = excluded.title, kind = excluded.kind, entity = excluded.entity,
  branch = excluded.branch, org_node = excluded.org_node, published_on = excluded.published_on, published_text = excluded.published_text,
  period_from = excluded.period_from, period_to = excluded.period_to, pdf_url = excluded.pdf_url, search = excluded.search, removed_on = excluded.removed_on;

-- PDF de los informes recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina del Contralor de Puerto Rico', v.url, v.published_on::date, '2026-12-18'::date
from (values
  ('Informe OC-27-49: MUNICIPIO DE PEÑUELAS (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=967cced1-4d66-4edd-afb7-dec683e251e5&nombre=OC-27-49', '2026-12-17'),
  ('Informe OC-27-50: MUNICIPIO DE SAN LORENZO (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=7830777f-a72c-4ba7-a380-7d2e9e34110d&nombre=OC-27-50', '2026-12-17')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.audit_report_documents (audit_report_id, storage_path, sha256, bytes, source_id)
select r.id, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
  ('967cced1-4d66-4edd-afb7-dec683e251e5', 'contralor/oc-27-49.pdf', '23a31b7eb3c0f6ff5cc33e2a183bfde3492cc965b3be7acb7144a87247679cac', 3087033, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=967cced1-4d66-4edd-afb7-dec683e251e5&nombre=OC-27-49'),
  ('7830777f-a72c-4ba7-a380-7d2e9e34110d', 'contralor/oc-27-50.pdf', '243299b3b2cebc73ee9a6ebcc8a6132e744be62b708bd766d9e22d5ed8a1a5ed', 3121459, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=7830777f-a72c-4ba7-a380-7d2e9e34110d&nombre=OC-27-50')
) v (ocpr_id, storage_path, sha256, bytes, url)
join public.audit_reports r on r.ocpr_id = v.ocpr_id
where not exists (select 1 from public.audit_report_documents x where x.storage_path = v.storage_path);

-- Junta de Supervisión Fiscal: 1 registros nuevos, 0 con cambios y 1 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2026-12-18'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2026-12-18'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2026-12-18'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('biblioteca', '14ywOOPgo577HHnmpL1_KontxBz4p07ni', '2026-12-11', 'JSAF - Carta - AAFAF - Sección 207 - Municipio de Villalba - Plan de pago de AAA', 'FOMB - Letter - AAFAF - Section 207 - Municipality of Villalba - PRASA Payment Plan', 'Prensa y Correspondencia', 'Press & Correspondence', 'Cartas', 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/14ywOOPgo577HHnmpL1_KontxBz4p07ni/view?usp=sharing'], array[]::text[], null, 'jsaf carta aafaf seccion 207 municipio de villalba plan de pago de aaa fomb letter aafaf section 207 municipality of villalba prasa payment plan cartas letters prensa y correspondencia press correspondence', '2026-12-18', null)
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
  ('https://drive.google.com/file/d/14ywOOPgo577HHnmpL1_KontxBz4p07ni/view?usp=sharing', 'jsf/biblioteca/14ywOOPgo577HHnmpL1_KontxBz4p07ni.pdf', 'FOMB - Letter - AAFAF - Section 207 - Municipality of Villalba - PRASA Payment Plan - December 11, 2026.pdf', '8cc23c67c49b9d256d7ee709ca16d4882b5485099954cd2d6e050a5732291137', 398996)
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);

-- 4 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('clientes-activos-de-la-autoridad-de-acueductos-y-alcantarillados', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16b17b6946708a1e2c6d2f_PRASA STRATEGIC PLAN 2026-2029 FIRMADO APROBADO.pdf', 'estadisticas/clientes-activos-de-la-autoridad-de-acueductos-y-alcantarillados/prasa-strategic-plan-2026-2029-firmado-aprobado.pdf', 'PRASA STRATEGIC PLAN 2026-2029 FIRMADO APROBADO.pdf', '5322dc2a439689ff7c21f1fe397bf206b249117a3cbfbda7be76565395336fc6', 8130971, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69cab257b091e4eb69cbde3c_Informe_PYMES-2015.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/informe_pymes-2015.pdf', 'Informe_PYMES-2015.pdf', '77f578290c89550ed5f1a1fc59068a6600a0226f0cc3486ac1f61fc1c7c67a9b', 6867887, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69caae75686b098040b06c8b_Informe-Anual-PyMEs-2016.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/informe-anual-pymes-2016.pdf', 'Informe-Anual-PyMEs-2016.pdf', 'f909c23ce1a2b21819ac47c590cd73e8cb4bbbdec382db76a1d5c8e082e70b44', 1715437, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69caae2e0317bc00743e96c3_Informe_Anual_PyMEs-2017.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/informe_anual_pymes-2017.pdf', 'Informe_Anual_PyMEs-2017.pdf', '37494e12627e96d4f51147a65c88bfa7b67b810684fe2df10cdc3c97d7c2c2df', 1516395, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69caad6ae1b3ef3384b55edd_Informe_Anual_PyMEs-2018.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/informe_anual_pymes-2018.pdf', 'Informe_Anual_PyMEs-2018.pdf', 'b2874879b9b766d0eb61c5cd579c91ce2d0f99ba3bfe3c5865552f632131a910', 1086719, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69cc084a1a98531fc4b9413d_Informe_Anual_PyMEs-2019.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/informe_anual_pymes-2019.pdf', 'Informe_Anual_PyMEs-2019.pdf', 'f7769f6754c30f5c4011998bb8b4421101181a265f9b1f8767db0979b431e791', 1367554, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69caad41704554d3672f24b8_Informe_Anual_PyMEs_2020_0.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/informe_anual_pymes_2020_0.pdf', 'Informe_Anual_PyMEs_2020_0.pdf', 'f6d37b24b560126b13a79c910fa766bfa6d7bfb6bb19ecc5e6aacbe7309263ce', 1848694, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69cc08a5587e376282d743f6_CCE_Primer_Informe_Anual_PyMEs_2014.pdf', 'estadisticas/informe-anual-sobre-el-estado-de-situacion-de-las-pymes-en-puerto-rico---2021/cce_primer_informe_anual_pymes_2014.pdf', 'CCE_Primer_Informe_Anual_PyMEs_2014.pdf', 'd6b1e51fc1396d33a8a2743000084b7d88ac572221c368eaa59e2089a74309fb', 3075646, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-desarrollo-humano-para-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69304167e136e1f1858b00de_IDH_Capitulo_II.pdf', 'estadisticas/informe-de-desarrollo-humano-para-puerto-rico/idh_capitulo_ii.pdf', 'IDH_Capitulo_II.pdf', 'ed8ae43eef3ffd7bd225f1ca8fbc034601d4639a6b82603501c65aa1688bd9d0', 294468, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-desarrollo-humano-para-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69304185ab7633c461c94c05_IDH_Capitulo_III.pdf', 'estadisticas/informe-de-desarrollo-humano-para-puerto-rico/idh_capitulo_iii.pdf', 'IDH_Capitulo_III.pdf', '99b0ef526a77cf2a730dbad22e6785f49d861278fdfca35cb6f864f6d71256cf', 180046, 'pdf', null, '2026-12-18', 'Documento de la ficha (fuera del historial)'),
  ('plan-estrategico-para-el-control-del-asma-espanol-e-ingles', 'https://cdn.prod.website-files.com/68f15428f2f00cf6d4bcef46/6b23f0b0fc8b0902d800c6d3_DS_Plan Estrategico.zip', 'estadisticas/plan-estrategico-para-el-control-del-asma-espanol-e-ingles/ds_plan-estrategico.zip', 'DS_Plan Estrategico.zip', '838d73bc70b629ad8a8242cfa5e44359e53240c0b6c66a7eef856293d290d8f1', 13160733, 'zip', null, '2026-12-18', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 1 where id = 'clientes-activos-de-la-autoridad-de-acueductos-y-alcantarillados';
update public.source_products set files_on_site = files_on_site + 2 where id = 'informe-de-desarrollo-humano-para-puerto-rico';
update public.source_products set last_upload = '2026-12-17'::date, files_on_site = files_on_site + 1 where id = 'plan-estrategico-para-el-control-del-asma-espanol-e-ingles';
