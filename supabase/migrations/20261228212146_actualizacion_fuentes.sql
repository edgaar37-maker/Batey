-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-28)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los representantes (SUTRA): 0 nuevas y 2 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-28'
from (values
  ('Ficha de la medida R. de la C. 840 — SUTRA', 'https://sutra.oslpr.org/medidas/162559'),
  ('Ficha de la medida R. de la C. 348 — SUTRA', 'https://sutra.oslpr.org/medidas/156232')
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
  ('R. de la C. 840', 'house', 'Para ordenar a la Comisión de la Región Sur de la Cámara de Representantes de Puerto Rico, realizar una investigación sobre las condiciones y el mantenimiento de infraestructura; proyectos de recuperación para los sistemas, incluyendo evaluaciones y acciones ejecutadas, en curso o planificadas, por la Autoridad de Acueductos y Alcantarillados dirigidas a atender los problemas relacionados con el servicio de agua potable en diversas comunidades del Municipio de Cayey, incluyendo los barrios de La Lapa, Sumido, Cercadillo, Pasto Viejo, Culebra Alto, Culebra Bajo, Pedro Ávila y Quebrada Arriba, así como la calidad de servicio brindado; examinar las causas de la persistencia de interrupciones, baja presión, intermitencia y roturas frecuentes de tuberías que continúan afectando a los residentes; requerir información sobre el número aproximado de salideros reportados y atendidos en dichas áreas; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162559', 162559, 'Resolución de la Cámara', '2026-10-08', 'comision', '2026-10-13', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-29', 4, null, null),
  ('R. de la C. 348', 'house', 'Para ordenar a la Comisión de Adultos Mayores y Bienestar Social de la Cámara de Representantes de Puerto Rico realizar una investigación sobre el cumplimiento de la Ley 158-2015, según enmendada, conocida como “Ley de la Defensoría de las Personas con Impedimentos del Estado Libre Asociado de Puerto Rico”, en lo que concierne al proceso de nombramiento de las personas que han integrado el “Consejo Directivo para la Defensa de las Personas con Impedimentos” durante los últimos diez (10) años; así como la legitimidad de las acciones tomadas por ese organismo, en caso de que se identifique que alguno o varios de sus integrantes ocupan o han ocupado el cargo de forma ilícita.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/156232', 156232, 'Resolución de la Cámara', '2025-05-29', 'comision', '2025-05-29', 'Reunión Ejecutiva: Oficina de la Comisión', '2027-01-03', 4, null, null)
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
  'R. de la C. 840', 'R. de la C. 348')
  and not exists (select 1 from (values
  ('R. de la C. 840', 'M-962'),
  ('R. de la C. 348', 'M-921'),
  ('R. de la C. 348', 'M-974'),
  ('R. de la C. 348', 'M-975')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 840', 'https://sutra.oslpr.org/medidas/162559', 1, 'author', 'Gretchen Hau', false, 'house', 'PPD', 'Gretchen M. Hau -', 'Representante por Distrito 29, PPD', 'M-962'),
  ('R. de la C. 348', 'https://sutra.oslpr.org/medidas/156232', 1, 'author', 'Denis Márquez Lebrón', false, 'house', 'PIP', 'Denis Márquez Lebrón', 'Representante por Acumulación , PIP', 'M-921'),
  ('R. de la C. 348', 'https://sutra.oslpr.org/medidas/156232', 2, 'author', 'Adriana Gutiérrez Colón', false, 'house', 'PIP', 'Adriana Gutiérrez Colón', 'Representante por Acumulación , PIP', 'M-974'),
  ('R. de la C. 348', 'https://sutra.oslpr.org/medidas/156232', 3, 'author', 'Nelie Lebrón Robles', false, 'house', 'PIP', 'Nelie Lebrón Robles', 'Representante por Acumulación , PIP', 'M-975')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Reglamentos (Departamento de Estado): 3 nuevos, 1 con cambios y 3 PDF nuevos

-- Fuente: el registro oficial (una sola fila; el PDF oficial de cada reglamento va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Registro de Reglamentos («Reglamentos Registrados»)', 'Departamento de Estado de Puerto Rico', 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx', '2026-12-28'::date
where not exists (select 1 from public.sources s where s.url = 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx');
update public.sources set accessed_on = '2026-12-28'::date where url = 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx' and accessed_on < '2026-12-28'::date;

insert into public.regulations (number, agency, org_node, title, filed_on, filed_text, status, status_es, pdf_url, pdf_en_url, search, first_seen, removed_on, source_id)
select v.number, v.agency, v.org_node, v.title, v.filed_on::date, v.filed_text, v.status, v.status_es, v.pdf_url, v.pdf_en_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx' order by s.id limit 1)
from (values
  ('7312', 'Administración de Servicios Salud Mental y Contra la Adicción', 'assmca', 'Reglamento para Implantar los Programas de Ayuda al Empleo. Vigencia 6 de abril de 2007.', '2007-03-06', '06-Mar-2007', 'amended', 'Enmendado', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/7312.pdf', null, '7312 administracion de servicios salud mental y contra la adiccion reglamento para implantar los programas de ayuda al empleo vigencia 6 de abril de 2007', '2026-12-04', null),
  ('9828', 'Oficina del Contralor Electoral', 'ocelec', 'REGLAMENTONUM.17 REGLAMENTO PARA EL ARRENDAMIENTO DE BIENES DE TRANSPORTE', '2026-12-23', '23-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9828.pdf', null, '9828 oficina del contralor electoral reglamentonum 17 reglamento para el arrendamiento de bienes de transporte', '2026-12-28', null),
  ('9829', 'Administración de Servicios Salud Mental y Contra la Adicción', 'assmca', 'REGLAMENTO PARA LA IMPLANTACIÓN DE LA LEY 167 DE 11 DE AGOSTO DE 2002, SEGÚN ENMENDADA, CONOCIDO COMO REGLAMENTO PARA LA IMPLANTACIÓN Y SOSTENIMIENTO DE LOS PROGRAMAS DE AYUDA AL EMPLEADO (PAE)', '2026-12-23', '23-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9829.pdf', null, '9829 administracion de servicios salud mental y contra la adiccion reglamento para la implantacion de la ley 167 de 11 de agosto de 2002 segun enmendada conocido como reglamento para la implantacion y sostenimiento de los programas de ayuda al empleado pae', '2026-12-28', null),
  ('9830', 'Administración de Servicios Salud Mental y Contra la Adicción', 'assmca', 'REGLAMENTO DEL PROGRAMA DE MONITOREO DE RECETAS DE MEDICAMENTOS CONTROLADOS DE LA ASSMCA', '2026-12-23', '23-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9830.pdf', null, '9830 administracion de servicios salud mental y contra la adiccion reglamento del programa de monitoreo de recetas de medicamentos controlados de la assmca', '2026-12-28', null)
) v (number, agency, org_node, title, filed_on, filed_text, status, status_es, pdf_url, pdf_en_url, search, first_seen, removed_on)
on conflict (number, agency) do update set org_node = excluded.org_node, title = excluded.title, filed_on = excluded.filed_on,
  filed_text = excluded.filed_text, status = excluded.status, status_es = excluded.status_es, pdf_url = excluded.pdf_url,
  pdf_en_url = excluded.pdf_en_url, search = excluded.search, removed_on = excluded.removed_on;

-- PDF de los reglamentos recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, '2026-12-28'::date
from (values
  ('Reglamento 9828: Oficina del Contralor Electoral (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9828.pdf', '2026-12-23'),
  ('Reglamento 9829: Administración de Servicios Salud Mental y Contra la Adicción (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9829.pdf', '2026-12-23'),
  ('Reglamento 9830: Administración de Servicios Salud Mental y Contra la Adicción (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9830.pdf', '2026-12-23')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.regulation_documents (regulation_id, language, storage_path, sha256, bytes, source_id)
select r.id, v.language, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
  ('9828', 'Oficina del Contralor Electoral', 'es', 'reglamentos/9828.pdf', '1afbd4e269c55357aaa38d1d197de66bf0080007c7e8f4802e258e617c1ed87f', 8906052, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9828.pdf'),
  ('9829', 'Administración de Servicios Salud Mental y Contra la Adicción', 'es', 'reglamentos/9829.pdf', '4d71a2c1bfde0526e2b89662a5cef2b11a7c7f3151c9cce40c9134c5122b2a8a', 1763501, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9829.pdf'),
  ('9830', 'Administración de Servicios Salud Mental y Contra la Adicción', 'es', 'reglamentos/9830.pdf', '16825b219dcdbbc6019031282f242ef903f249ea69c5c9215fdd9eb758bf0e6c', 1560748, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9830.pdf')
) v (number, agency, language, storage_path, sha256, bytes, url)
join public.regulations r on r.number = v.number and r.agency = v.agency
where not exists (select 1 from public.regulation_documents x where x.storage_path = v.storage_path);

-- Junta de Supervisión Fiscal: 1 registros nuevos, 0 con cambios y 1 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2026-12-28'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2026-12-28'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2026-12-28'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('biblioteca', '18J34PClejEUmI0x8WvhFheuvLYkpn3K9', '2026-12-26', 'JSAF - Carta - P3A - Financiamiento para la transición de la fase final', 'FOMB - Letter - P3A - Back-End Transition Funding', 'Prensa y Correspondencia', 'Press & Correspondence', 'Cartas', 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/18J34PClejEUmI0x8WvhFheuvLYkpn3K9/view?usp=sharing'], array[]::text[], null, 'jsaf carta p3a financiamiento para la transicion de la fase final fomb letter p3a back end transition funding cartas letters prensa y correspondencia press correspondence', '2026-12-28', null)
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
  ('https://drive.google.com/file/d/18J34PClejEUmI0x8WvhFheuvLYkpn3K9/view?usp=sharing', 'jsf/biblioteca/18J34PClejEUmI0x8WvhFheuvLYkpn3K9.pdf', 'FOMB - Letter - P3A - Back-End Transition Funding - December 26, 2026.pdf', '7f77c5614b373af7a85257b487cd9f3d5b327fd77084ebef27bad53fd761ea7d', 479106)
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);

-- 11 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('indice-de-actividad-economica-coincidente', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b326733c3feffde4a1a763b_PR-EAI-Report-2026-11.zip', 'estadisticas/indice-de-actividad-economica-coincidente/pr-eai-report-2026-11.zip', 'PR-EAI-Report-2026-11.zip', '1e9e0617b22e5a02b8e01025bc2844a343544ae6c9bd9d13622855f8bfc5e894', 6092685, 'zip', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b3266c2771ed18935202793_DACO-PrecioMayoristas-2026-12-28.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-28.pdf', 'DACO-PrecioMayoristas-2026-12-28.pdf', 'c3d0e18798143f45a14658dcc8d86c6658e54475d67ac7b2f6630461a737adef', 171198, 'pdf', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b3266a81e75b06f4f666224_DACO-PrecioMayoristas-2026-12-26.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-26.pdf', 'DACO-PrecioMayoristas-2026-12-26.pdf', '2125291becb28f669582b2078d82b50574c1ea41edc543aa399ae13f5b8fed81', 171003, 'pdf', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b32668decd6dfff41da981f_DACO-PrecioMayoristas-2026-12-25.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-25.pdf', 'DACO-PrecioMayoristas-2026-12-25.pdf', '2392d2530b199a3725e78af43f2a3b38b45e773db55f0b3a2153f7a03a472f12', 171158, 'pdf', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b325b89ecd6dfff41d8ce2c_DACO-PrecioMayoristas-2026-12-24.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-24.pdf', 'DACO-PrecioMayoristas-2026-12-24.pdf', '674a86ff519d85ef4e7f13eb51285c64eab997a41f2d9eb6396a8ee053240028', 171148, 'pdf', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('gross-domestic-product-for-puerto-rico---2023', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac110e6f1d5394e26c984_Exports and imports of goods and services.zip', 'estadisticas/gross-domestic-product-for-puerto-rico---2023/exports-and-imports-of-goods-and-services.zip', 'Exports and imports of goods and services.zip', '76f428f658d6611906b5ecde3e92d2ea52498821c9af5bdaf2659aa568d96c40', 7202, 'zip', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('gross-domestic-product-for-puerto-rico---2023', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac138ecc53ed792d20870_GDP.zip', 'estadisticas/gross-domestic-product-for-puerto-rico---2023/gdp.zip', 'GDP.zip', 'a6794d4c972bb6eeb7d77e2ee13244308e75b69860080d6e03bb6e952be9977d', 6369, 'zip', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('gross-domestic-product-for-puerto-rico---2023', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac16bc2de8ee80156bdf8_Gross domestic investment.zip', 'estadisticas/gross-domestic-product-for-puerto-rico---2023/gross-domestic-investment.zip', 'Gross domestic investment.zip', 'e11d1daf6285262b6f6d1a757946830ed2386dc81ef4543a0319511d449aabc4', 4003, 'zip', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('gross-domestic-product-for-puerto-rico---2023', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac188d59ded7eb429cdec_PCE.zip', 'estadisticas/gross-domestic-product-for-puerto-rico---2023/pce.zip', 'PCE.zip', '704e90a09974e34c6a503aec54a6ccd661fc13c4b1ee650d9bb77c1c8797eaf7', 4960, 'zip', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('gross-domestic-product-for-puerto-rico---2023', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac221811096b839ea83e4_prgdp0925 (1).pdf', 'estadisticas/gross-domestic-product-for-puerto-rico---2023/prgdp0925-1-.pdf', 'prgdp0925 (1).pdf', '08b67300d90a8166f3e6afd80c7450ad80fbe57fd7950fcdcf854c1833dd7d4c', 275476, 'pdf', null, '2026-12-28', 'Documento de la ficha (fuera del historial)'),
  ('gross-domestic-product-for-puerto-rico---2023', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac1b640180325b2043f1b_Private fixed investment.zip', 'estadisticas/gross-domestic-product-for-puerto-rico---2023/private-fixed-investment.zip', 'Private fixed investment.zip', '3dbfe2fc64f52e40e52cfbaba0854109b37208e84c10fb81f6b9ed49dd1fa4d8', 3987, 'zip', null, '2026-12-28', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-28'::date, files_on_site = files_on_site + 1 where id = 'indice-de-actividad-economica-coincidente';
update public.source_products set last_upload = '2026-12-28'::date, files_on_site = files_on_site + 4 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-22'::date, files_on_site = files_on_site + 6 where id = 'gross-domestic-product-for-puerto-rico---2023';
