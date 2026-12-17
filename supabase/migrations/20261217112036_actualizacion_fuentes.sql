-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-17)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los senadores (SUTRA): 3 nuevas y 2 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-17'
from (values
  ('Ficha de la medida P. del S. 1667 — SUTRA', 'https://sutra.oslpr.org/medidas/163209'),
  ('Ficha de la medida P. del S. 1666 — SUTRA', 'https://sutra.oslpr.org/medidas/163205'),
  ('Ficha de la medida P. del S. 1665 — SUTRA', 'https://sutra.oslpr.org/medidas/163204'),
  ('Ficha de la medida P. del S. 1661 — SUTRA', 'https://sutra.oslpr.org/medidas/163177'),
  ('Ficha de la medida R. del S. 393 — SUTRA', 'https://sutra.oslpr.org/medidas/159720')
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
  ('P. del S. 1667', 'senate', 'Para enmendar los incisos (a) y (b) de la Sección 1052.02 de la Ley Núm. 1-2011, según enmendada, conocida como “Código de Rentas Internas para un Nuevo Puerto Rico”, a los fines de aumentar los límites de ingresos aplicables para determinar la elegibilidad al crédito compensatorio personal reembolsable para personas de sesenta y cinco (65) años o más de bajos recursos; aumentar la cuantía del crédito concedido sujeto al cumplimiento de la prueba de ingresos netos del Fondo General; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163209', 163209, 'Proyecto del Senado', '2026-12-16', 'radicada', null, 'Radicado', '2026-12-16', 1, null, null),
  ('P. del S. 1666', 'senate', 'Para añadir un nuevo Artículo 22-A a la Ley 83-2025, conocida como “Ley de la Policía de Puerto Rico”, a fin de crear la Unidad Especializada de Maltrato contra los Animales en la Policía de Puerto Rico, con presencia en cada una de las áreas policiacas; disponer sus funciones; requerir el adiestramiento de su personal y de los cadetes de la Academia de la Policía; establecer la coordinación con el Departamento de Justicia, el Departamento de Salud, los municipios y las organizaciones de protección animal; requerir un registro estadístico y un informe anual; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163205', 163205, 'Proyecto del Senado', '2026-12-15', 'radicada', null, 'Radicado', '2026-12-15', 1, null, null),
  ('P. del S. 1665', 'senate', 'Para añadir un nuevo Artículo 12-A a la Ley Núm. 379 de 15 de mayo de 1948, según enmendada, conocida como “Ley para Establecer la Jornada de Trabajo en Puerto Rico”, a los fines de establecer la obligación de todo patrono de entregar a cada empleado un talonario de pago; disponer el término para su entrega y la información mínima que deberá contener, incluidos el desglose de las horas regulares y extra trabajadas, las deducciones y los balances de licencias; permitir su entrega por medios electrónicos; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163204', 163204, 'Proyecto del Senado', '2026-12-15', 'radicada', null, 'Radicado', '2026-12-15', 1, null, null),
  ('P. del S. 1661', 'senate', 'Para añadir un nuevo subinciso (11) al inciso (a) de la Sección 1033.15 de la Ley 1-2011, según enmendada, conocida como “Código de Rentas Internas para un Nuevo Puerto Rico”, a los fines de establecer una deducción contributiva por los gastos incurridos por los contribuyentes relacionados con la participación de sus dependientes menores de edad en actividades deportivas organizadas; establecer los requisitos y limitaciones aplicables a dicha deducción; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163177', 163177, 'Proyecto del Senado', '2026-12-14', 'radicada', null, 'Radicado', '2026-12-14', 1, null, null),
  ('R. del S. 393', 'senate', 'Para ordenar a la Comisión de Trabajo y Relaciones Laborales del Senado de Puerto Rico a realizar una investigación exhaustiva sobre el examen práctico requerido para la obtención de la licencia de perito electricista, que incluya la forma en que se administra dicho examen, el tiempo provisto para completarlo y los lugares designados para su ofrecimiento; las notificaciones cursadas a los aspirantes en cuanto a los materiales y requisitos necesarios para realizar el examen; los criterios de evaluación y puntuación utilizados por los examinadores; la notificación de los resultados a los aspirantes; las medidas adoptadas por la Junta Examinadora de Peritos Electricistas para ofrecer un examen práctico en cumplimiento con la reglamentación vigente. La Comisión deberá investigar además las determinaciones de la Junta Examinadora, con especial atención a las minutas de las reuniones de los pasados cinco (5) años y el cumplimiento con el quorum necesario y, cualquier otra información que durante la investigación surja pertinente investigar.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/159720', 159720, 'Resolución del Senado', '2026-01-13', 'aprobada_senado', '2026-05-26', 'Vista Pública: Salón María Martínez de Pérez Almiroty', '2026-12-16', 12, null, null)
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
  'P. del S. 1667', 'P. del S. 1666', 'P. del S. 1665', 'P. del S. 1661', 'R. del S. 393')
  and not exists (select 1 from (values
  ('P. del S. 1667', 'M-909'),
  ('P. del S. 1666', 'M-901'),
  ('P. del S. 1665', 'M-901'),
  ('P. del S. 1661', 'M-909'),
  ('R. del S. 393', 'M-898')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 1667', 'https://sutra.oslpr.org/medidas/163209', 1, 'author', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('P. del S. 1666', 'https://sutra.oslpr.org/medidas/163205', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('P. del S. 1665', 'https://sutra.oslpr.org/medidas/163204', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('P. del S. 1661', 'https://sutra.oslpr.org/medidas/163177', 1, 'author', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('R. del S. 393', 'https://sutra.oslpr.org/medidas/159720', 1, 'author', 'José L. Dalmau Santiago', false, 'senate', 'PPD', 'José Luis Dalmau Santiago', 'Senador por Acumulación, PPD', 'M-898')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- 1 órdenes ejecutivas nuevas en el listado del Departamento de Estado

-- Fuentes: la URL oficial del PDF de cada orden (o el listado si no tiene PDF)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, '2026-12-17'::date
from (values
  ('Orden ejecutiva OE-2026-060 (16 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-060.pdf', '2026-12-16')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.title = v.title);

insert into public.executive_orders (number, title, signed_on, status, governor_id, governor_basis,
                                     storage_path, file_name, sha256, bytes, source_id, source_locator, note)
select v.number, v.title, v.signed_on::date, v.status, v.governor_id, v.governor_basis,
       v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url and s.title = v.src_title order by s.id limit 1),
       'Listado oficial: https://www.estado.pr.gov/ordenes-ejecutivas', v.note
from (values
  ('OE-2026-060', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA REITERAR LA OBSERVANCIA DE LOS DÍAS 1 Y 6 DE ENERO DE 2027 COMO DÍAS FERIADOS; AUTORIZAR EL DISFRUTE VOLUNTARIO DEL 4 DE ENERO DE 2027 COMO DIA LIBRE CON CARGO A LA LICENCIA DE VACACIONES, SUJETO A LAS NECESIDADES DEL SERVICIO; Y DECLARAR FERIADO EL 5 DE ENERO DE 2027, SIN CARGO A LICENCIA ALGUNA, CON MOTIVO DE LAS FESTIVIDADES DE ANO NUEVO Y DEL DIA DE REYES', '2026-12-16', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-060.pdf', 'OE-2026-060.pdf', '5fa20056e372ee63660a655ec4592c69edaf94cd3936ae0305f7019a04b22d01', 3050705, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-060.pdf', 'Orden ejecutiva OE-2026-060 (16 de diciembre de 2026)', null)
) v (number, title, signed_on, status, governor_id, governor_basis, storage_path, file_name, sha256, bytes, url, src_title, note)
where not exists (select 1 from public.executive_orders e where e.number = v.number and e.signed_on = v.signed_on::date);

-- Informes del Contralor: 3 nuevos, 0 con cambios y 3 PDF nuevos

-- Fuente: la búsqueda oficial (una sola fila; el PDF oficial de cada informe va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Búsqueda de informes de auditoría', 'Oficina del Contralor de Puerto Rico', 'https://iapconsulta.ocpr.gov.pr/', '2026-12-17'::date
where not exists (select 1 from public.sources s where s.url = 'https://iapconsulta.ocpr.gov.pr/');
update public.sources set accessed_on = '2026-12-17'::date where url = 'https://iapconsulta.ocpr.gov.pr/' and accessed_on < '2026-12-17'::date;

insert into public.audit_reports (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on, source_id)
select v.ocpr_id, v.number, v.title, v.kind, v.entity, v.branch, v.org_node, v.published_on::date, v.published_text, v.period_from::date, v.period_to::date, v.pdf_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://iapconsulta.ocpr.gov.pr/' order by s.id limit 1)
from (values
  ('2473128f-4f6c-4ba8-a50d-5571d538c8ba', 'OC-27-48', 'DEPARTAMENTO DE SALUD, HOSPITAL PEDIÁTRICO UNIVERSITARIO DR. ANTONIO ORTIZ-CONTRATOS DE SERVICIOS PROFESIONALES Y CONSULTIVOS', 'REGULAR', 'DEPARTAMENTO DE SALUD', 'EJECUTIVA', 'salud', '2026-12-16', '12/16/2026 12:00:00 AM', '2021-07-01', '2024-10-31', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=2473128f-4f6c-4ba8-a50d-5571d538c8ba&nombre=OC-27-48', 'oc 27 48 departamento de salud departamento de salud hospital pediatrico universitario dr antonio ortiz contratos de servicios profesionales y consultivos', '2026-12-17', null),
  ('fce967cd-0a03-40e2-bf92-0690e64eab3b', 'OC-27-47', 'COLABORACIÓN FORENSE DIGITAL EN UNA INVESTIGACIÓN DEL DEPARTAMENTO DE HACIENDA', 'INVESTIGACIONES', 'DEPARTAMENTO DE HACIENDA', 'EJECUTIVA', 'hac', '2026-12-16', '12/16/2026 12:00:00 AM', '2026-01-01', '2026-07-31', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=fce967cd-0a03-40e2-bf92-0690e64eab3b&nombre=OC-27-47', 'oc 27 47 departamento de hacienda colaboracion forense digital en una investigacion del departamento de hacienda', '2026-12-17', null),
  ('59f62c0e-df4d-4304-87de-2a7a3389ddfc', 'OC-27-46', 'AUTORIDAD DE TIERRAS DE PUERTO RICO', 'INVESTIGACIONES', 'AUTORIDAD DE TIERRAS DE PUERTO RICO', 'EJECUTIVA', 'tierras', '2026-12-16', '12/16/2026 12:00:00 AM', '2021-01-01', '2024-12-31', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=59f62c0e-df4d-4304-87de-2a7a3389ddfc&nombre=OC-27-46', 'oc 27 46 autoridad de tierras de puerto rico autoridad de tierras de puerto rico', '2026-12-17', null)
) v (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on)
on conflict (ocpr_id) do update set number = excluded.number, title = excluded.title, kind = excluded.kind, entity = excluded.entity,
  branch = excluded.branch, org_node = excluded.org_node, published_on = excluded.published_on, published_text = excluded.published_text,
  period_from = excluded.period_from, period_to = excluded.period_to, pdf_url = excluded.pdf_url, search = excluded.search, removed_on = excluded.removed_on;

-- PDF de los informes recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina del Contralor de Puerto Rico', v.url, v.published_on::date, '2026-12-17'::date
from (values
  ('Informe OC-27-46: AUTORIDAD DE TIERRAS DE PUERTO RICO (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=59f62c0e-df4d-4304-87de-2a7a3389ddfc&nombre=OC-27-46', '2026-12-16'),
  ('Informe OC-27-47: DEPARTAMENTO DE HACIENDA (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=fce967cd-0a03-40e2-bf92-0690e64eab3b&nombre=OC-27-47', '2026-12-16'),
  ('Informe OC-27-48: DEPARTAMENTO DE SALUD (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=2473128f-4f6c-4ba8-a50d-5571d538c8ba&nombre=OC-27-48', '2026-12-16')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.audit_report_documents (audit_report_id, storage_path, sha256, bytes, source_id)
select r.id, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
  ('59f62c0e-df4d-4304-87de-2a7a3389ddfc', 'contralor/oc-27-46.pdf', '207c38986ef7fa62d02e1d533ce6340e3ee47fcd4e57b697903139c3c6f3405d', 3217505, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=59f62c0e-df4d-4304-87de-2a7a3389ddfc&nombre=OC-27-46'),
  ('fce967cd-0a03-40e2-bf92-0690e64eab3b', 'contralor/oc-27-47.pdf', 'bfa7400f331d401077fea20f2831584b4ec375422ac90306a044076f78f333cc', 3146424, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=fce967cd-0a03-40e2-bf92-0690e64eab3b&nombre=OC-27-47'),
  ('2473128f-4f6c-4ba8-a50d-5571d538c8ba', 'contralor/oc-27-48.pdf', '0cb86d572e35e4b9e1f37a7c1fa361101b83c44c5a9af566c3d915cdd2d7d905', 2973326, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=2473128f-4f6c-4ba8-a50d-5571d538c8ba&nombre=OC-27-48')
) v (ocpr_id, storage_path, sha256, bytes, url)
join public.audit_reports r on r.ocpr_id = v.ocpr_id
where not exists (select 1 from public.audit_report_documents x where x.storage_path = v.storage_path);

-- Calendario del Senado: 1 eventos nuevos o cambiados (consultado el 2026-12-17; data/fuentes/calendario-senado.json).
-- Cada evento lleva su página oficial como fuente.
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official', v.title, 'Senado de Puerto Rico', v.url, date '2026-12-17'
from (values
  ('https://senado.pr.gov/calendariolegislativo?id=740', 'Calendario legislativo del Senado, evento 740 (2027-01-11)')
) v (url, title)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Senado de Puerto Rico');

insert into public.legislative_events (chamber, source_event_id, starts_on, starts_at, session_name, title, category,
                                       committee, place, chair, description, measure_codes, status, source_id)
select 'senate', e.id, e.starts_on::date, e.starts_at::time, e.session_name, e.title, e.category,
       e.committee, e.place, e.chair, e.description, e.measure_codes, e.status,
       (select s.id from public.sources s where s.url = e.url and s.publisher = 'Senado de Puerto Rico' order by s.id limit 1)
from (values
  ('740', 'https://senado.pr.gov/calendariolegislativo?id=740', '2027-01-11', '13:00', '5ta Sesión Ordinaria', 'Sesión', 'Sesión Ordinaria', null, 'Hemiciclo del Senado', 'Hon. Thomas Rivera Schatz', 'Trabajos Legislativos', '{}'::text[], 'scheduled')
) e (id, url, starts_on, starts_at, session_name, title, category, committee, place, chair, description, measure_codes, status)
on conflict (chamber, source_event_id) do update set
  starts_on = excluded.starts_on, starts_at = excluded.starts_at, session_name = excluded.session_name,
  title = excluded.title, category = excluded.category, committee = excluded.committee, place = excluded.place,
  chair = excluded.chair, description = excluded.description, measure_codes = excluded.measure_codes,
  status = excluded.status, source_id = excluded.source_id;

-- 4 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('mercado-y-finanzas-de-instituciones-financieras', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b22b287bc6bc0f4be5397de_OCIF_2026_Q1.pdf', 'estadisticas/mercado-y-finanzas-de-instituciones-financieras/ocif_2026_q1.pdf', 'OCIF_2026_Q1.pdf', 'bf4398837f40051d041c3dd463854b14fe9da7773b0c9af1a5153667adea2154', 9326262, 'pdf', null, '2026-12-17', 'Documento de la ficha (fuera del historial)'),
  ('asegurados-y-elegibles-por-region-y-municipios', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b22c52ed2177f22f0ecf421_ASES-beneficiarios-2026-11.xlsx', 'estadisticas/asegurados-y-elegibles-por-region-y-municipios/ases-beneficiarios-2026-11.xlsx', 'ASES-beneficiarios-2026-11.xlsx', '0a634fe016a96f7f2858ffb41d1cd0d7962fb17f86ded0863166d85bd44d76ed', 157685, 'xlsx', null, '2026-12-17', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b22a53fd0d4a27c341799de_DACO-PrecioMayoristas-2026-12-16.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-16.pdf', 'DACO-PrecioMayoristas-2026-12-16.pdf', '4c5bc72447b31c69918282d3c3906a8301cb09dcda93797fb1e2d6865af59c35', 169067, 'pdf', null, '2026-12-17', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-infraestructura-de-unidades-de-vivienda-de-interes-social-iiuvis', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b22c84d5938d03d181a1a11_IIUVIS-2026-11.xls', 'estadisticas/informe-de-infraestructura-de-unidades-de-vivienda-de-interes-social-iiuvis/iiuvis-2026-11.xls', 'IIUVIS-2026-11.xls', '1f7c775599bb66d2634b8e2e3ebdf46057152df4f2f1670f4f09440a866200ca', 1799680, 'xls', null, '2026-12-17', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-16'::date, files_on_site = files_on_site + 1 where id = 'mercado-y-finanzas-de-instituciones-financieras';
update public.source_products set last_upload = '2026-12-16'::date, files_on_site = files_on_site + 1 where id = 'asegurados-y-elegibles-por-region-y-municipios';
update public.source_products set last_upload = '2026-12-16'::date, files_on_site = files_on_site + 1 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-16'::date, files_on_site = files_on_site + 1 where id = 'informe-de-infraestructura-de-unidades-de-vivienda-de-interes-social-iiuvis';
