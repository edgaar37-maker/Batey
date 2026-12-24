-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-24)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los senadores (SUTRA): 4 nuevas y 0 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-24'
from (values
  ('Ficha de la medida R. C. del S. 237 — SUTRA', 'https://sutra.oslpr.org/medidas/163364'),
  ('Ficha de la medida P. del S. 1681 — SUTRA', 'https://sutra.oslpr.org/medidas/163363'),
  ('Ficha de la medida P. del S. 1680 — SUTRA', 'https://sutra.oslpr.org/medidas/163362'),
  ('Ficha de la medida P. del S. 1679 — SUTRA', 'https://sutra.oslpr.org/medidas/163361')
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
  ('R. C. del S. 237', 'senate', 'Para ordenar a la Autoridad del Distrito del Centro de Convenciones de Puerto Rico y a la Policía de Puerto Rico habilitar un depósito para la custodia temporera de armas de fuego en el cuartel de la Policía ubicado en el Distrito T-Mobile, en aras de prevenir el hurto de armas de fuego en vehículos de motor y promover la seguridad pública; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163364', 163364, 'Resolución Conjunta del Senado', '2026-12-23', 'radicada', null, 'Radicado', '2026-12-23', 1, null, null),
  ('P. del S. 1681', 'senate', 'Para enmendar el Artículo 4 de la Ley 46-2008, según enmendada, conocida como “Ley de Seguridad para los Edificios Públicos del Estado Libre Asociado de Puerto Rico”, a fin de establecer excepciones para la portación de armas de fuego por miembros de la Asamblea Legislativa en el Distrito Capitolino de Puerto Rico y por alcaldes en las edificaciones destinadas a la administración municipal; establecer los requisitos de licenciamiento y certificación anual; disponer su reglamentación; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163363', 163363, 'Proyecto del Senado', '2026-12-23', 'radicada', null, 'Radicado', '2026-12-23', 1, null, null),
  ('P. del S. 1680', 'senate', 'Para crear la “Ley de la Licencia para Microproductores Agrícolas de Puerto Rico”; establecer una licencia única, gratuita y voluntaria, expedida por el Departamento de Agricultura, para la producción y venta directa al consumidor de huevos y otros alimentos frescos a pequeña escala; disponer requisitos sanitarios, de rotulación y de bioseguridad según el riesgo; establecer un período de transición para las operaciones pequeñas existentes; disponer sobre permisos y otorgamiento de licencias; disponer sobre fiscalización, multas administrativas y confidencialidad; disponer sobre el uso de la información provista, incluso para fines contributivos; añadir un nuevo Artículo 9-A a la Ley 238-1996, según enmendada, conocida como “Ley para el Ordenamiento de las Industrias Agropecuarias de Puerto Rico”; asignar fondos para su cumplimiento; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163362', 163362, 'Proyecto del Senado', '2026-12-22', 'radicada', null, 'Radicado', '2026-12-22', 1, null, null),
  ('P. del S. 1679', 'senate', 'Para crear la “Ley de Acceso a Tierras, Incentivos y Apoyo Técnico para Microproductores Agrícolas”; establecer una categoría de incentivo de equipo para productores de huevos y otros alimentos a pequeña escala; crear el Registro de Tierras Agrícolas Públicas Subutilizadas y disponer su actualización periódica; ordenar a la Autoridad de Tierras de Puerto Rico que ofrezca parcelas de cinco (5) cuerdas o menos en arrendamiento a microproductores; disponer la orientación técnica; ordenar el estudio y desarrollo de una póliza grupal de responsabilidad; añadir un párrafo (4) al apartado (a) de la Sección 1020.08 de la Ley 60-2019, según enmendada, conocida como “Código de Incentivos de Puerto Rico”, para aclarar cómo los microproductores acreditan que cualifican como Agricultor Bona Fide; enmendar el inciso b) del Artículo 3 y el inciso 3 del Artículo 4 de la Ley 12-2026, conocida como “Ley del Registro Digital de Agricultores y Productos Locales”, para proteger la localización de las fincas; enmendar el inciso (j) del Artículo 7.092 de la Ley 107-2020, según enmendada, conocida como “Código Municipal de Puerto Rico”, a los fines de aclarar el alcance de la exención contributiva sobre bienes de producción avícola; asignar fondos para su cumplimiento; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163361', 163361, 'Proyecto del Senado', '2026-12-22', 'radicada', null, 'Radicado', '2026-12-22', 1, null, null)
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
  'R. C. del S. 237', 'P. del S. 1681', 'P. del S. 1680', 'P. del S. 1679')
  and not exists (select 1 from (values
  ('R. C. del S. 237', 'M-901'),
  ('P. del S. 1681', 'M-901'),
  ('P. del S. 1680', 'M-901'),
  ('P. del S. 1679', 'M-901')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. C. del S. 237', 'https://sutra.oslpr.org/medidas/163364', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('P. del S. 1681', 'https://sutra.oslpr.org/medidas/163363', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('P. del S. 1680', 'https://sutra.oslpr.org/medidas/163362', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('P. del S. 1679', 'https://sutra.oslpr.org/medidas/163361', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901')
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-24'
from (values
  ('Ficha de la medida P. de la C. 1339 — SUTRA', 'https://sutra.oslpr.org/medidas/161726'),
  ('Ficha de la medida R. de la C. 344 — SUTRA', 'https://sutra.oslpr.org/medidas/156173')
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
  ('P. de la C. 1339', 'house', 'Para crear la “Ley para Uniformar los Criterios de Evaluación de Solicitudes de Acomodo Razonable por las Juntas Examinadoras del Gobierno de Puerto Rico”, a los fines de establecer una política pública uniforme para la evaluación de solicitudes de acomodo razonable en los procesos de licenciamiento, certificación, autorización, recertificación o reinstalación de credenciales profesionales; disponer los principios rectores que deberán observar las juntas examinadoras del Gobierno de Puerto Rico; armonizar dichos procedimientos con la Americans with Disabilities Act de 1990, según enmendada, el ADA Amendments Act de 2008, el Rehabilitation Act de 1973, la Ley de Procedimiento Administrativo Uniforme del Gobierno de Puerto Rico y las demás disposiciones legales aplicables; establecer parámetros uniformes para la evaluación individualizada de las solicitudes, la valoración de la evidencia, la fundamentación de las determinaciones administrativas y los procedimientos de reconsideración; requerir la adopción o enmienda de reglamentos compatibles con esta Ley; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/161726', 161726, 'Proyecto de la Cámara', '2026-07-20', 'comision', '2026-08-17', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-26', 4, null, null),
  ('R. de la C. 344', 'house', 'Para ordenar a la Comisión de Bienestar Social de la Cámara de Representantes del Estado Libre Asociado de Puerto Rico llevar a cabo un estudio y evaluación en torno a la implantación de los estatutos contenidos en la Ley Núm. 22 de 5 de agosto de 2021 conocida como “Ley de la Oficina Enlace de la Comunidad Sorda con el Gobierno de Puerto Rico”; así mismo justipreciar su efectividad para cumplir con su objetivo.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/156173', 156173, 'Resolución de la Cámara', '2025-05-27', 'comision', '2025-05-29', 'Reunión Ejecutiva: Oficina de la Comisión', '2027-01-07', 4, null, null)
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
  'P. de la C. 1339', 'R. de la C. 344')
  and not exists (select 1 from (values
  ('P. de la C. 1339', 'M-943'),
  ('R. de la C. 344', 'M-949')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. de la C. 1339', 'https://sutra.oslpr.org/medidas/161726', 1, 'author', 'Pedro J. "Pelle" Santiago Guzmán', false, 'house', 'PNP', 'Pedro J. Santiago Guzmán', 'Representante por Distrito 10, PNP', 'M-943'),
  ('R. de la C. 344', 'https://sutra.oslpr.org/medidas/156173', 1, 'author', 'Reinaldo "Rey" Figueroa', false, 'house', 'PPD', 'Reinaldo Figueroa Acevedo', 'Representante por Distrito 16, PPD', 'M-949')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- 2 órdenes ejecutivas nuevas en el listado del Departamento de Estado

-- Fuentes: la URL oficial del PDF de cada orden (o el listado si no tiene PDF)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, '2026-12-24'::date
from (values
  ('Orden ejecutiva OE-2026-062 (23 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-062.pdf', '2026-12-23'),
  ('Orden ejecutiva OE-2026-061 (23 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-061.pdf', '2026-12-23')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.title = v.title);

insert into public.executive_orders (number, title, signed_on, status, governor_id, governor_basis,
                                     storage_path, file_name, sha256, bytes, source_id, source_locator, note)
select v.number, v.title, v.signed_on::date, v.status, v.governor_id, v.governor_basis,
       v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url and s.title = v.src_title order by s.id limit 1),
       'Listado oficial: https://www.estado.pr.gov/ordenes-ejecutivas', v.note
from (values
  ('OE-2026-062', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA ENMENDAR EL BOLETÍN ADMINISTRATIVO NÚM. OE-2026-055, ÚNICAMENTE A LOS EFECTOS DE DECLARAR EL JUEVES, 24 DE DICIEMBRE DE 2026, COMO DÍA FERIADO SIN CARGO A LICENCIA ALGUNA, EN ARMONÍA CON LO DISPUESTO POR EL PRESIDENTE DE LOS ESTADOS UNIDOS DE AMÉRICA MEDIANTE EL EXECUTIVE ORDER NO. 14444', '2026-12-23', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-062.pdf', 'OE-2026-062.pdf', '941898db343f41f6e338e2f70e377477c3171da486218f2f19f51a8478e36d0d', 463909, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-062.pdf', 'Orden ejecutiva OE-2026-062 (23 de diciembre de 2026)', null),
  ('OE-2026-061', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA ENMENDAR LA SECCIÓN 2a DEL BOLETÍN ADMINISTRATIVO NÚM. OE-2026-059, A LOS FINES DE PRECISAR LAS DISPOSICIONES RELATIVAS A LA CONTRATACIÓN PARA LOS TRABAJOS DE RECUPERACIÓN DE LA INFRAESTRUCTURA DE LAS ESCUELAS PÚBLICAS DE PUERTO RICO', '2026-12-23', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-061.pdf', 'OE-2026-061.pdf', '30bed1d7f0cee2147e674a85894e0ecccc5208abfc169fd625f5ca3e39e9df03', 432244, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-061.pdf', 'Orden ejecutiva OE-2026-061 (23 de diciembre de 2026)', null)
) v (number, title, signed_on, status, governor_id, governor_basis, storage_path, file_name, sha256, bytes, url, src_title, note)
where not exists (select 1 from public.executive_orders e where e.number = v.number and e.signed_on = v.signed_on::date);

-- Junta de Supervisión Fiscal: 18 registros nuevos, 0 con cambios y 18 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2026-12-24'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2026-12-24'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2026-12-24'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('biblioteca', '1sAWQZNUenJjf6goVrjCiPNi5bUPC6vT3', '2026-12-23', 'JSAF - Carta - Gobernadora - Orden Ejecutiva 2026-059', null, 'Prensa y Correspondencia', null, 'Cartas', null, null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1sAWQZNUenJjf6goVrjCiPNi5bUPC6vT3/view?usp=sharing'], array[]::text[], null, 'jsaf carta gobernadora orden ejecutiva 2026 059 cartas prensa y correspondencia', '2026-12-24', null),
  ('biblioteca', '1ot7XCzrwoBWhSPLcJ-d-In2NffabSc1z', '2026-12-23', 'JSAF - Carta - OATRH & OGP - Procedimiento para las revisiones y modificaciones del Plan Uniforme de Clasificación y Remuneración de la Gobierno Central', 'FOMB - Letter - OATRH & OMB - Procedure for Revisions and Amendments to Central Government URP - December 23, 2026', 'Prensa y Correspondencia', 'Press & Correspondence', 'Cartas', 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1ot7XCzrwoBWhSPLcJ-d-In2NffabSc1z/view?usp=sharing'], array[]::text[], null, 'jsaf carta oatrh ogp procedimiento para las revisiones y modificaciones del plan uniforme de clasificacion y remuneracion de la gobierno central fomb letter oatrh omb procedure for revisions and amendments to central government urp december 23 2026 cartas letters prensa y correspondencia press correspondence', '2026-12-24', null),
  ('biblioteca', '1PyCX-tIGMu-PKjTyK6gpL_CLmkzIB2WM', '2026-12-23', null, 'FOMB - Letter - Governor - Executive Order 2026-059', null, 'Press & Correspondence', null, 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1PyCX-tIGMu-PKjTyK6gpL_CLmkzIB2WM/view?usp=sharing'], array[]::text[], null, 'fomb letter governor executive order 2026 059 letters press correspondence', '2026-12-24', null),
  ('biblioteca', '1NtwbDxZjIYsMWvpEu37FtH2eQGc8-A_e', '2026-12-23', null, 'FOMB - Letter - Governor - Executive Order 2026-060', null, 'Press & Correspondence', null, 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1NtwbDxZjIYsMWvpEu37FtH2eQGc8-A_e/view?usp=sharing'], array[]::text[], null, 'fomb letter governor executive order 2026 060 letters press correspondence', '2026-12-24', null),
  ('biblioteca', '1HwdqYS6MdMFPpZMfR-sOFRYS79S_Nswh', '2026-12-23', 'JSAF - Carta - Gobernadora - Orden Ejecutiva 2026-060', null, 'Prensa y Correspondencia', null, 'Cartas', null, null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1HwdqYS6MdMFPpZMfR-sOFRYS79S_Nswh/view?usp=sharing'], array[]::text[], null, 'jsaf carta gobernadora orden ejecutiva 2026 060 cartas prensa y correspondencia', '2026-12-24', null),
  ('presupuesto', '1a37c84e73ed5823', '2026-12-23', null, null, null, 'Budget Reapportionments', null, null, 'Department of Health', 'salud', null, 'FY 2027', 0, 'Withdrawn', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/BUD_DOCS/o/PP+2027-40094_13461.pdf'], array[]::text[], null, 'budget reapportionments department of health fy 2027 withdrawn', '2026-12-24', null),
  ('contratos', 'e68c693f80e9f0ac', '2026-12-23', null, null, null, null, null, null, 'Department of Housing', 'viv', 'Heartland Energy Partners, LLC; IEM International, Inc; Hunt, Guillot & Associates, LLC', null, 26069190, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8103_PRDOHandHeartlandEnergyPartners,LLC;et.al.(December2026).pdf'], array[]::text[], null, 'department of housing heartland energy partners llc iem international inc hunt guillot associates llc approved with observations', '2026-12-24', null),
  ('contratos', 'bce0d1acb9a1a2cc', '2026-12-23', null, null, null, null, null, null, 'Department of Education', 'educ', 'JJM Construction, Corp; Oficina In-Geniería, CSP', null, 0, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8098_PRDEandJJMConst(MaximoDonoso)(December2026).pdf'], array[]::text[], null, 'department of education jjm construction corp oficina in genieria csp approved with observations', '2026-12-24', null),
  ('contratos', 'accc9e534b6743b1', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Aqueduct and Sewer Authority', 'aaa', 'Jacobs Solutions Puerto Rico, Inc.', null, 28008790, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8105_PRASA-JacobsSolutionsPuertoRico,Inc.(December2026).pdf'], array[]::text[], null, 'puerto rico aqueduct and sewer authority jacobs solutions puerto rico inc approved with observations', '2026-12-24', null),
  ('contratos', 'a392a949d04ad17b', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Ports Authority', 'puertos', 'Cashman Dredging & Marine Contracting Co, LLC', null, 0, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8096_PRPAandCashmanDredging&Marine(December2026).pdf'], array[]::text[], null, 'puerto rico ports authority cashman dredging marine contracting co llc approved with observations', '2026-12-24', null),
  ('contratos', 'a03e60dc9c4a5734', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Aqueduct and Sewer Authority', 'aaa', 'Caribbean Composting, Inc.', null, 9928896, 'Approved, Contingent', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8107_PRASAandDNERandCaribbeanComposting,Inc.(December2026).pdf'], array[]::text[], null, 'puerto rico aqueduct and sewer authority caribbean composting inc approved contingent', '2026-12-24', null),
  ('contratos', '97402af1c2f8a9cb', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Innovation and Technology Service', 'prits', 'Oracle Caribbean, Inc.', null, 1075335, 'Approved, Contingent', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8097_PRITSandOracleCaribbean,Inc.(December2026).pdf'], array[]::text[], null, 'puerto rico innovation and technology service oracle caribbean inc approved contingent', '2026-12-24', null),
  ('contratos', '89aca2b570bfe0d9', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Health Insurance Administration', 'ases', 'Abarca Health, LLC', null, 525515, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8104_ASESandAbarcaHealth,LLC(December2026).pdf'], array[]::text[], null, 'puerto rico health insurance administration abarca health llc approved with observations', '2026-12-24', null),
  ('contratos', '891ad186f1f543d1', '2026-12-23', null, null, null, null, null, null, 'Department of Education', 'educ', 'JJM Construction, Corp; Oficina In-Geniería, CSP', null, 0, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8099_PRDEandJJMConst(EstebanRosado)(December2026).pdf'], array[]::text[], null, 'department of education jjm construction corp oficina in genieria csp approved with observations', '2026-12-24', null),
  ('contratos', '744ffec7597f6bf8', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Department of the Treasury', 'hac', 'Deloitte Consulting, LLP (ERP System)', null, 599587, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8101_HaciendaandDeloitteConsulting,LLP(December2026).pdf'], array[]::text[], null, 'puerto rico department of the treasury deloitte consulting llp erp system approved with observations', '2026-12-24', null),
  ('contratos', '733e3682b0a49d28', '2026-12-23', null, null, null, null, null, null, 'Department of Education', 'educ', 'Purico, LLC', null, 3321675, 'Approved, Contingent', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8102_PRDEandPurico,LLC(December2026).pdf'], array[]::text[], null, 'department of education purico llc approved contingent', '2026-12-24', null),
  ('contratos', '4c909092611f0863', '2026-12-23', null, null, null, null, null, null, 'Puerto Rico Aqueduct and Sewer Authority', 'aaa', 'Truenorth Corp.', null, 4200000, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8106_PRASAandTruenorth,Corp.(December2026).pdf'], array[]::text[], null, 'puerto rico aqueduct and sewer authority truenorth corp approved with observations', '2026-12-24', null),
  ('contratos', '45a3327c6ee85c05', '2026-12-23', null, null, null, null, null, null, 'Department of Education', 'educ', 'Genesis Security Services, Inc.', null, 9302331, 'Approved, Contingent', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8100_PRDEandGenesisSecurityServices,Inc.(December2026).pdf'], array[]::text[], null, 'department of education genesis security services inc approved contingent', '2026-12-24', null)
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
  ('https://drive.google.com/file/d/1HwdqYS6MdMFPpZMfR-sOFRYS79S_Nswh/view?usp=sharing', 'jsf/biblioteca/1HwdqYS6MdMFPpZMfR-sOFRYS79S_Nswh.pdf', 'JSAF - Carta - Gobernadora - Orden Ejecutiva 2026-060 - 23 de diciembre de 2026.pdf', '701c3607c7876d52928254cede8cbaf8163cb49cd729014c0ec484a85358eb2e', 354248),
  ('https://drive.google.com/file/d/1NtwbDxZjIYsMWvpEu37FtH2eQGc8-A_e/view?usp=sharing', 'jsf/biblioteca/1NtwbDxZjIYsMWvpEu37FtH2eQGc8-A_e.pdf', 'FOMB - Letter - Governor - Executive Order 2026-060 - December 23, 2026.pdf', 'b10b8537b929cf67d30eb01f5a54e890ed4afb4d0a39cad6915f043a4378647c', 424560),
  ('https://drive.google.com/file/d/1PyCX-tIGMu-PKjTyK6gpL_CLmkzIB2WM/view?usp=sharing', 'jsf/biblioteca/1PyCX-tIGMu-PKjTyK6gpL_CLmkzIB2WM.pdf', 'FOMB - Letter - Governor - Executive Order 2026-059 - December 23, 2026.pdf', '30a68f0ffd2ecec4b7428aea1c036c6d02eea8f2ccfc7f54f37bfdf821353327', 465315),
  ('https://drive.google.com/file/d/1ot7XCzrwoBWhSPLcJ-d-In2NffabSc1z/view?usp=sharing', 'jsf/biblioteca/1ot7XCzrwoBWhSPLcJ-d-In2NffabSc1z.pdf', 'FOMB - Letter - OATRH & OGP - Procedure for Revisions and Amendments to Central Government URP - December 23, 2026.pdf', '5fa583c1ad6b6184ac9c18db837c25b3e82d437a1d6fc7e46e3589a8b1b2abe6', 363493),
  ('https://drive.google.com/file/d/1sAWQZNUenJjf6goVrjCiPNi5bUPC6vT3/view?usp=sharing', 'jsf/biblioteca/1sAWQZNUenJjf6goVrjCiPNi5bUPC6vT3.pdf', 'JSAF - Carta - Gobernadora - Orden Ejecutiva 2026-059 - 23 de diciembre de 2026.pdf', '60f1229e445984eb08bd4fcf5e00537e2606a8eb3bf47077f4aa14b2f1f94af9', 401441),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8096_PRPAandCashmanDredging&Marine(December2026).pdf', 'jsf/contratos/8096_prpaandcashmandredging-marine-december2026-.pdf', '8096_prpaandcashmandredging-marine-december2026-.pdf', '930341bf74f681d5e5b5a984ae12ec5eefd2711e65252c45fcf73d089768f75b', 295113),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8097_PRITSandOracleCaribbean,Inc.(December2026).pdf', 'jsf/contratos/8097_pritsandoraclecaribbean-inc.-december2026-.pdf', '8097_pritsandoraclecaribbean-inc.-december2026-.pdf', '7d496c7837170672521034d53fed1d92d0507dce98dc0e6ba723a1d85c057a50', 299913),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8098_PRDEandJJMConst(MaximoDonoso)(December2026).pdf', 'jsf/contratos/8098_prdeandjjmconst-maximodonoso-december2026-.pdf', '8098_prdeandjjmconst-maximodonoso-december2026-.pdf', '2efb36225d12196d9d1adb1f19b7762f802347a7c38a9db4ab61512a2b8005b8', 293203),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8099_PRDEandJJMConst(EstebanRosado)(December2026).pdf', 'jsf/contratos/8099_prdeandjjmconst-estebanrosado-december2026-.pdf', '8099_prdeandjjmconst-estebanrosado-december2026-.pdf', '0520aaa81e6ffc12e573b5c90e9a56755c5b4aee0f382351d7759592c7645c52', 293903),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8100_PRDEandGenesisSecurityServices,Inc.(December2026).pdf', 'jsf/contratos/8100_prdeandgenesissecurityservices-inc.-december2026-.pdf', '8100_prdeandgenesissecurityservices-inc.-december2026-.pdf', 'acbe5389e9797ffa998472d404a038647fe7c8aab178bae2545aa6dcf3ba3538', 316528),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8101_HaciendaandDeloitteConsulting,LLP(December2026).pdf', 'jsf/contratos/8101_haciendaanddeloitteconsulting-llp-december2026-.pdf', '8101_haciendaanddeloitteconsulting-llp-december2026-.pdf', '1c3462b67cad33402061311de5e5d9272d433f66673df59a92be033b4a8f7827', 296520),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8102_PRDEandPurico,LLC(December2026).pdf', 'jsf/contratos/8102_prdeandpurico-llc-december2026-.pdf', '8102_prdeandpurico-llc-december2026-.pdf', 'ab32da8c807b03afa6fad6045b9f7372f7d26a33b6bbcd447b77b527b68e4ef9', 294236),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8103_PRDOHandHeartlandEnergyPartners,LLC;et.al.(December2026).pdf', 'jsf/contratos/8103_prdohandheartlandenergypartners-llc.pdf', '8103_prdohandheartlandenergypartners-llc.pdf', '4b8ec1adfa9f0cdb435f5291ecec31bac35623d62a0dd3e60c5adf55e3125e19', 328658),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8104_ASESandAbarcaHealth,LLC(December2026).pdf', 'jsf/contratos/8104_asesandabarcahealth-llc-december2026-.pdf', '8104_asesandabarcahealth-llc-december2026-.pdf', '64372d1c547f7364505d3448bbeb0c2395fb9b395a1058c4b8358d87a3cb7ac9', 291768),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8105_PRASA-JacobsSolutionsPuertoRico,Inc.(December2026).pdf', 'jsf/contratos/8105_prasa-jacobssolutionspuertorico-inc.-december2026-.pdf', '8105_prasa-jacobssolutionspuertorico-inc.-december2026-.pdf', '2491e7f78d8922e14b4cbda7e10692862e33cfa1eac5560db9fe4ac45a48ae60', 315987),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8106_PRASAandTruenorth,Corp.(December2026).pdf', 'jsf/contratos/8106_prasaandtruenorth-corp.-december2026-.pdf', '8106_prasaandtruenorth-corp.-december2026-.pdf', '4162f7d83b11c73b3f9e96919055773d1950ccb4e9a554066c17a7c021eca92d', 289718),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8107_PRASAandDNERandCaribbeanComposting,Inc.(December2026).pdf', 'jsf/contratos/8107_prasaanddnerandcaribbeancomposting-inc.-december2026-.pdf', '8107_prasaanddnerandcaribbeancomposting-inc.-december2026-.pdf', '87845a818000945a88bae502f2b5a5d66ff5537728be1005b1f1dfee0ef66054', 293795),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/BUD_DOCS/o/PP+2027-40094_13461.pdf', 'jsf/presupuesto/pp-2027-40094_13461.pdf', 'pp-2027-40094_13461.pdf', '8fb1b787d8fa2ff6796f3730dd2e2cbef5d21794ba99b23bc4c4ab948b37b924', 297546)
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);

-- 12 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('ingresos-netos-al-fondo-general', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2bef8bff18d57e18cce850_DH-IngresoNetoFondoGeneral-2026-10.pdf', 'estadisticas/ingresos-netos-al-fondo-general/dh-ingresonetofondogeneral-2026-10.pdf', 'DH-IngresoNetoFondoGeneral-2026-10.pdf', '8fe1ea6e501bd3a73dc9bf921e9e45bfe049e10ee7a16ea0c52778fb128e034d', 68372, 'pdf', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2bdfc59a1eb974328b3916_Business data dictionary 2015.pdf', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/business-data-dictionary-2015.pdf', 'Business data dictionary 2015.pdf', '7ed29e0b2900d95d25d4210fb809da9a6f486e0b0742d5a513d8167c92eeab9e', 803747, 'pdf', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be05f5977e6726e173d36_Business data dictionary 2017.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/business-data-dictionary-2017.csv', 'Business data dictionary 2017.csv', 'e32fb21be72d8d129bf6c84d046bf8a8cb4820904f00ace1b0fc6dfc4b8c9b3a', 32332, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be00133aaad8814a4f44d_Business Technology Assessment 2015.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/business-technology-assessment-2015.csv', 'Business Technology Assessment 2015.csv', 'aa5d8f1d364edd20224ead8edaf4d941e75011fdb7fcaef24475bc23786e8a14', 288443, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be08e53a552263b9d4242_Business Technology Assessment 2017.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/business-technology-assessment-2017.csv', 'Business Technology Assessment 2017.csv', '5f5de4187cb9142160982d88f994756b316daf8e35af6ab10bb4dbaa5b6dec22', 6791456, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be0f1e242632f19045f23_Business Technology Assessment 2019.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/business-technology-assessment-2019.csv', 'Business Technology Assessment 2019.csv', '6e8079115c3e264d1148f2c335d39c3927ed344809158342cf43fb094f4ed8b4', 6767049, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be0273610b89cb2e88c95_Residential data dictionary 2016.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/residential-data-dictionary-2016.csv', 'Residential data dictionary 2016.csv', '9f5cb005ddd3b4463bd93438f4500c3baccfe325387d719581ee5c1292069198', 45921, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be0d5d4c5d4dca5ae2cae_Residential data dictionary 2018.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/residential-data-dictionary-2018.csv', 'Residential data dictionary 2018.csv', '3b68f8f746b77c421d1b8c657db229e170f338283ef06dbde68132c8d7e63574', 47428, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be041a15216a1cc9c3193_Residential Technology Assessment 2016.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/residential-technology-assessment-2016.csv', 'Residential Technology Assessment 2016.csv', '87245af802ffcf27d250f0c1e50ae9ffa2c51dd672cbc5f04236d7682e6c65ec', 3317999, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2be0b9bc4d5b4d82c10d24_Residential Technology Assessment 2018.csv', 'estadisticas/encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr/residential-technology-assessment-2018.csv', 'Residential Technology Assessment 2018.csv', '846959bd1e311e4fe04c69da59ef346eb008979bc992908deaf9238359fb4ff9', 3636230, 'csv', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2bd642f8a1462bc570b15b_DACO-PrecioMayoristas-2026-12-23.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-23.pdf', 'DACO-PrecioMayoristas-2026-12-23.pdf', '601735e9fcee599c7493618a73e0d30ad69fa95e0162318b6556bea90e48aac3', 171210, 'pdf', null, '2026-12-24', 'Documento de la ficha (fuera del historial)'),
  ('caracteristicas-sociodemograficas-y-epidemiologicas-de-la-clientela-atendida', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2bd61dbbc01dfcd90710bb_Perfil Residencial para Adolescentes AF 22-23 (1).pdf', 'estadisticas/caracteristicas-sociodemograficas-y-epidemiologicas-de-la-clientela-atendida/perfil-residencial-para-adolescentes-af-22-23-1-.pdf', 'Perfil Residencial para Adolescentes AF 22-23 (1).pdf', 'ca2aa12b4069e2d4d03621d6cf2533de6a83101e86266ae7cf02ca8073124a23', 120205, 'pdf', null, '2026-12-24', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-23'::date, files_on_site = files_on_site + 1 where id = 'ingresos-netos-al-fondo-general';
update public.source_products set last_upload = '2026-12-23'::date, files_on_site = files_on_site + 9 where id = 'encuesta-de-adopcion-de-tecnologia-de-banda-ancha-connect-pr';
update public.source_products set last_upload = '2026-12-23'::date, files_on_site = files_on_site + 1 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-23'::date, files_on_site = files_on_site + 1 where id = 'caracteristicas-sociodemograficas-y-epidemiologicas-de-la-clientela-atendida';
