-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-23)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los senadores (SUTRA): 6 nuevas y 0 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-23'
from (values
  ('Ficha de la medida R. del S. 705 — SUTRA', 'https://sutra.oslpr.org/medidas/163359'),
  ('Ficha de la medida R. del S. 704 — SUTRA', 'https://sutra.oslpr.org/medidas/163358'),
  ('Ficha de la medida R. del S. 703 — SUTRA', 'https://sutra.oslpr.org/medidas/163357'),
  ('Ficha de la medida P. del S. 1678 — SUTRA', 'https://sutra.oslpr.org/medidas/163356'),
  ('Ficha de la medida R. del S. 702 — SUTRA', 'https://sutra.oslpr.org/medidas/163355'),
  ('Ficha de la medida R. del S. 701 — SUTRA', 'https://sutra.oslpr.org/medidas/163354')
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
  ('R. del S. 705', 'senate', 'Para ordenar a la Comisión de Vivienda y Bienestar Social del Senado del Gobierno de Puerto Rico, realizar una investigación exhaustiva sobre el impacto en el mercado inmobiliario, compradores y comunidades por las ventas de propiedades residenciales exclusivamente en efectivo; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163359', 163359, 'Resolución del Senado', '2026-12-22', 'radicada', null, 'Radicado', '2026-12-22', 1, null, null),
  ('R. del S. 704', 'senate', 'Para ordenar a las Comisiones de Transportación, Telecomunicaciones, Servicios Públicos y Asuntos del Consumidor; y de Asuntos Municipales del Senado de Puerto Rico investigar el trámite de los boletos de tránsito expedidos por los cuerpos policiacos municipales, desde su expedición hasta su notificación al CESCO Digital, con el propósito de procurar el mejoramiento del sistema de transmisión y notificación de boletos municipales, facilitar el pago oportuno de multas y salvaguardar el debido proceso de los consumidores; y para fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163358', 163358, 'Resolución del Senado', '2026-12-22', 'radicada', null, 'Radicado', '2026-12-22', 1, null, null),
  ('R. del S. 703', 'senate', 'Para ordenar a las Comisiones de Educación, Arte y Cultura; y de Salud del Senado de Puerto Rico realizar una investigación sobre la disponibilidad, el acceso y la continuidad de los servicios de salud mental para estudiantes de nivel elemental y secundario de las escuelas públicas y privadas de Puerto Rico; evaluar la suficiencia de los recursos y la efectividad de los mecanismos de detección temprana, prevención del suicidio, intervención en crisis y seguimiento; e identificar las medidas administrativas, presupuestarias y legislativas necesarias para fortalecer dichos servicios; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163357', 163357, 'Resolución del Senado', '2026-12-22', 'radicada', null, 'Radicado', '2026-12-22', 1, null, null),
  ('P. del S. 1678', 'senate', 'Para crear la “Ley de Pareo Salarial para Agentes de la Policía Municipal”, a los fines de establecer un programa voluntario de pareo de fondos entre la Policía de Puerto Rico y los gobiernos municipales para equiparar el salario base de los agentes municipales participantes con el salario base inicial de los agentes de la Policía de Puerto Rico; fortalecer el reclutamiento y la retención de agentes municipales; autorizar convenios de colaboración para la prestación de servicios policiacos; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163356', 163356, 'Proyecto del Senado', '2026-12-22', 'radicada', null, 'Radicado', '2026-12-22', 1, null, null),
  ('R. del S. 702', 'senate', 'Para ordenar a la Comisión de Familia, Mujer, Personas de la Tercera Edad y Población con Diversidad Funcional e Impedimentos del Senado de Puerto Rico, realizar una investigación en torno a la presunta falta de pagos a los establecimientos que se dedican al cuidado de adultos mayores contratados por el Departamento de la Familia, poniendo en precario los servicios que se supone reciba esta población; identificar posibles alternativas administrativas, legales o reglamentarias que faciliten y agilicen los pagos a estas instituciones por parte del Gobierno de Puerto Rico; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163355', 163355, 'Resolución del Senado', '2026-12-21', 'radicada', null, 'Radicado', '2026-12-21', 1, null, null),
  ('R. del S. 701', 'senate', 'Para ordenar a la Comisión de Trabajo y Relaciones Laborales del Senado de Puerto Rico realizar una investigación sobre la protección de trabajadores expuestos a calor extremo en sus centros de trabajo y las actuaciones de prevención, vigilancia, orientación e inspección del sistema de seguridad y salud ocupacional de Puerto Rico; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163354', 163354, 'Resolución del Senado', '2026-12-17', 'radicada', null, 'Radicado', '2026-12-17', 1, null, null)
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
  'R. del S. 705', 'R. del S. 704', 'R. del S. 703', 'P. del S. 1678', 'R. del S. 702', 'R. del S. 701')
  and not exists (select 1 from (values
  ('R. del S. 705', 'M-901'),
  ('R. del S. 704', 'M-901'),
  ('R. del S. 703', 'M-901'),
  ('P. del S. 1678', 'M-901'),
  ('R. del S. 702', 'M-911'),
  ('R. del S. 701', 'M-911')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. del S. 705', 'https://sutra.oslpr.org/medidas/163359', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('R. del S. 704', 'https://sutra.oslpr.org/medidas/163358', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('R. del S. 703', 'https://sutra.oslpr.org/medidas/163357', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('P. del S. 1678', 'https://sutra.oslpr.org/medidas/163356', 1, 'author', 'Ada M. Álvarez Conde', false, 'senate', 'PPD', 'Ada Álvarez Conde', 'Senador por Acumulación, PPD', 'M-901'),
  ('R. del S. 702', 'https://sutra.oslpr.org/medidas/163355', 1, 'author', 'Jeison Rosa Ramos', false, 'senate', 'PNP', 'Jeison Rosa Ramos', 'Senador Distrito IV (Aguadilla), PNP', 'M-911'),
  ('R. del S. 701', 'https://sutra.oslpr.org/medidas/163354', 1, 'author', 'Jeison Rosa Ramos', false, 'senate', 'PNP', 'Jeison Rosa Ramos', 'Senador Distrito IV (Aguadilla), PNP', 'M-911')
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-23'
from (values
  ('Ficha de la medida R. C. de la C. 428 — SUTRA', 'https://sutra.oslpr.org/medidas/162791')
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
  ('R. C. de la C. 428', 'house', 'Para ordenar a la Autoridad de Energía Eléctrica de Puerto Rico (AEE), la Autoridad para las Alianzas Público-Privadas de Puerto Rico (AAPP), la Autoridad de los Puertos de Puerto Rico (AP) y cualquier otra entidad o instrumentalidad pública concernida, a iniciar inmediatamente los procedimientos legales y administrativos necesarios para cancelar los contratos que mantienen con NFEnergia LLC correspondiente al suministro de gas natural y la exclusividad de uso en los Muelles A y B en el sector portuario de Puerto Nuevo en la Bahía de San Juan, así como cualquier acuerdo suplementario relacionado a dichos contratos; y para otros fines relacionados.', 'Aprobada por la Cámara', 'Passed the House', null, 'https://sutra.oslpr.org/medidas/162791', 162791, 'Resolución Conjunta de la Cámara', '2026-10-29', 'aprobada_camara', '2026-11-02', 'Remitido a la Comisión de Reglas y Calendario del Senado', '2026-12-17', 15, null, null)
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
  'R. C. de la C. 428')
  and not exists (select 1 from (values
  ('R. C. de la C. 428', 'M-932'),
  ('R. C. de la C. 428', 'M-936'),
  ('R. C. de la C. 428', 'M-969'),
  ('R. C. de la C. 428', 'M-937'),
  ('R. C. de la C. 428', 'M-940'),
  ('R. C. de la C. 428', 'M-923'),
  ('R. C. de la C. 428', 'M-938'),
  ('R. C. de la C. 428', 'M-931')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 1, 'author', 'José F. Aponte Hernández', false, 'house', 'PNP', 'José F. Aponte Hernández', 'Representante por Acumulación , PNP', 'M-932'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 2, 'coauthor', 'José Hernández Concepción', false, 'house', 'PNP', 'José Hernández Concepción', 'Representante por Distrito 3, PNP', 'M-936'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 3, 'coauthor', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 4, 'coauthor', 'Víctor L. Parés Otero', false, 'house', 'PNP', 'Víctor L Parés Otero', 'Representante por Distrito 4, PNP', 'M-937'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 5, 'coauthor', 'Luis Pérez Ortiz', false, 'house', 'PNP', 'Luis Pérez Ortiz', 'Representante por Distrito 7, PNP', 'M-940'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 6, 'coauthor', 'José E. Torres Zamora', false, 'house', 'PNP', 'José E. Torres Zamora', 'Representante por Acumulación , PNP', 'M-923'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 7, 'coauthor', 'Jorge Navarro Suárez', false, 'house', 'PNP', 'Jorge Navarro Suárez', 'Representante por Distrito 5, PNP', 'M-938'),
  ('R. C. de la C. 428', 'https://sutra.oslpr.org/medidas/162791', 8, 'coauthor', 'María de Lourdes Ramos Rivera', false, 'house', 'PNP', 'María de Lourdes Ramos Rivera', 'Representante por Acumulación , PNP', 'M-931')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Junta de Supervisión Fiscal: 3 registros nuevos, 1 con cambios y 3 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2026-12-23'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2026-12-23'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2026-12-23'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('biblioteca', '1xzCHjogLxhJ_g2RfXiDr8h3FaWPAOAN4', '2026-12-22', null, 'FOMB - Letter - COR3 - Municipal Excise Taxes', null, 'Press & Correspondence', null, 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1xzCHjogLxhJ_g2RfXiDr8h3FaWPAOAN4/view?usp=sharing'], array[]::text[], null, 'fomb letter cor3 municipal excise taxes letters press correspondence', '2026-12-23', null),
  ('biblioteca', '16l075v_YnnnqGUCBLp46xx4PK-Vscvsm', '2026-12-22', 'JSAF - Carta - COR3 - Arbitrios de construcción municipal', null, 'Prensa y Correspondencia', null, 'Cartas', null, null, null, null, null, null, null, null, array['https://drive.google.com/file/d/16l075v_YnnnqGUCBLp46xx4PK-Vscvsm/view?usp=sharing'], array[]::text[], null, 'jsaf carta cor3 arbitrios de construccion municipal cartas prensa y correspondencia', '2026-12-23', null),
  ('contratos', '363d60ce5da6c2f8', '2026-12-22', null, null, null, null, null, null, 'Puerto Rico Infrastructure Financing Authority', 'afi', 'Del Valle Group, LLC; Green Engineering Group, PSC', null, 22507, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8087_PRIFAandDelValleGroup,LLC(December2026).pdf'], array[]::text[], null, 'puerto rico infrastructure financing authority del valle group llc green engineering group psc approved with observations', '2026-12-23', null),
  ('contratos', '6ab23c460d6524c2', '2026-12-21', null, null, null, null, null, null, 'Puerto Rico Infrastructure Financing Authority', 'afi', 'Del Valle Group, LLC; Green Engineering Group, PSC', null, 0, 'Approved with Observations', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8087_CRLetterPRIFAandDelValleGroupLLC(Dec2026).pdf'], array[]::text[], null, 'puerto rico infrastructure financing authority del valle group llc green engineering group psc approved with observations', '2026-12-22', '2026-12-23')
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
  ('https://drive.google.com/file/d/16l075v_YnnnqGUCBLp46xx4PK-Vscvsm/view?usp=sharing', 'jsf/biblioteca/16l075v_YnnnqGUCBLp46xx4PK-Vscvsm.pdf', 'JSAF - Carta - COR3 - Arbitrios de construccioÌn municipal - 22 de diciembre de 2026.pdf', '0dcbf503a43c0d896c4a87627e5b94a98917b2fc6e13c4ff6672caebeab61d6d', 264855),
  ('https://drive.google.com/file/d/1xzCHjogLxhJ_g2RfXiDr8h3FaWPAOAN4/view?usp=sharing', 'jsf/biblioteca/1xzCHjogLxhJ_g2RfXiDr8h3FaWPAOAN4.pdf', 'FOMB - Letter - COR3 - Municipal Excise Taxes - December 22, 2026-.pdf', '17e45269167d3cb53c6a70bd76f9ac16a98ad1b04fdcde065529ba2c77f0ce46', 921686),
  ('https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8087_PRIFAandDelValleGroup,LLC(December2026).pdf', 'jsf/contratos/8087_prifaanddelvallegroup-llc-december2026-.pdf', '8087_prifaanddelvallegroup-llc-december2026-.pdf', '7999bf86685ee4407a1631d4fb82902501d6920327eaa015241bef2c27d11a58', 296752)
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);

-- 24 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('informe-de-matricula-oficial-por-escuela-y-por-grado', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2aba301305e926e4f9ca9b_2004.zip', 'estadisticas/informe-de-matricula-oficial-por-escuela-y-por-grado/2004.zip', '2004.zip', '7337eea1ded23deee200040660c1eea583b49e92d6ae5dc9b7e32855ffd63967', 274622, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-matricula-oficial-por-escuela-y-por-grado', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2aba755530cf0ae8bc9387_2005.zip', 'estadisticas/informe-de-matricula-oficial-por-escuela-y-por-grado/2005.zip', '2005.zip', 'dc458cd60953933010336cfe747c0efd51523d776b5f791df062318572ee9ed8', 216425, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-matricula-oficial-por-escuela-y-por-grado', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2abad81305e926e4fa0bea_2006.zip', 'estadisticas/informe-de-matricula-oficial-por-escuela-y-por-grado/2006.zip', '2006.zip', 'b535116301688f75eedec94f428793bda1db056bc63fcfe2fd96c7a10ed30243', 233874, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-matricula-oficial-por-escuela-y-por-grado', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2abb37ac62d72ccff2e27f_2007.zip', 'estadisticas/informe-de-matricula-oficial-por-escuela-y-por-grado/2007.zip', '2007.zip', '038d3461877eea8dcedad36259592b7d26f423177d2a6171616fb3c1c0bb1e79', 636819, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('informe-de-matricula-oficial-por-escuela-y-por-grado', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2abb665530cf0ae8bcfb12_2008.zip', 'estadisticas/informe-de-matricula-oficial-por-escuela-y-por-grado/2008.zip', '2008.zip', '3305264001a5cde2c73a54acac2d97da9b937974de412d969b70a0644e367a8d', 719235, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('informe-semanal-de-enfermedades-arbovirales', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ad20d8071db2f022c9de5_DS-Reporte-ArboV-semana-49-2026.pdf', 'estadisticas/informe-semanal-de-enfermedades-arbovirales/ds-reporte-arbov-semana-49-2026.pdf', 'DS-Reporte-ArboV-semana-49-2026.pdf', '523bfceae1addcf17df46b29be7c5bd6556e783cfa3e5ca2fdd39d321a77f238', 744859, 'pdf', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2ac9ebd46d4ab64b45df89_2006.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2006.zip', '2006.zip', 'be8a311cd647fbca6c0010b8773a68d2eba5c75e3ab2821d92f28f447707943e', 7315766, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2aca1fa567b9c779090406_2008.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2008.zip', '2008.zip', 'ff1d8d466089a99a6640043f101fc7ceea881fdc2710453a416319e8fbbfbb35', 1490220, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2aca41ca019ff13331ec85_2009.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2009.zip', '2009.zip', '076cb26551304135f2a3ddb296a3b3db9f807e08d617c54758a910c7b04ee430', 2724990, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2aca87d46d4ab64b460b7f_2010.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2010.zip', '2010.zip', 'b9120c912b2accc3d7c019dcf98331bccf722f350d6e7ecafac7a96c604b27df', 3426274, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acaa6a3b4534d22d796c6_2011.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2011.zip', '2011.zip', '7277d4e83d593367cbe04f786fb1de84e3a7b7586784c9a91cb532e9546759d4', 3839029, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acacdb1612b8adf8aefb0_2012.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2012.zip', '2012.zip', '2a674b3d8e67b5afcd57c4139976f3169a38589f4f5a83604231d797b769710a', 3565455, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acaea0b5d735263defd9f_2013.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2013.zip', '2013.zip', '67e8d48405d12a46a8dc134b8bab0d71439da616f6dff4d5992e6e0b80895782', 2416236, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acb09cdba5baec84a2828_2014.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2014.zip', '2014.zip', '35cc379f064f05dd22aebe428ef08a0fc53d07530c8db246cdf4c032b1cfe085', 2449868, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acb2c3be695056a13bbac_2015.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2015.zip', '2015.zip', 'e910640a9c2d5a4c0a5b188565e60caee5d43b270360cfbcc61aae4ba5e94035', 8498740, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acb48a37424463c314307_2016.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2016.zip', '2016.zip', '8df045d5962c8a71f0263b20d6427f2dd61cb4beff7bd4990e32a017a3f04601', 2263418, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acb65ffabf26487008626_2017.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2017.zip', '2017.zip', '389def2eef68361acb7d8d781b101530f9530348020de28e9d7d76b955021b22', 2797990, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acb80ba6b9bc94a8b98a5_2018.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2018.zip', '2018.zip', '104ac30d43d1d339260ca41ccb6b340cdc288acad1ec7226dd4eb2fea6af1cc2', 1960194, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acba98a5e03781bf8f8c4_2019.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2019.zip', '2019.zip', 'a4193a738da1dc99ac694dc6c2b4044d99aee68da3f53b2ae52a40bcdd46c1ac', 4502664, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('estadisticas-de-empleo-por-ocupacion', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2acbc5d0325fcf978e81fb_2020.zip', 'estadisticas/estadisticas-de-empleo-por-ocupacion/2020.zip', '2020.zip', '2d03ad25358e135cea6dfe0053794471e48ec6fc56031ad56034b6269a5e81b8', 5093124, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('accidentes-fatales', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2a8b0861c07074e454738a_Policia-AccidentesFatales-2026-11.zip', 'estadisticas/accidentes-fatales/policia-accidentesfatales-2026-11.zip', 'Policia-AccidentesFatales-2026-11.zip', '135d92365dce700c93a06f154dbaa328f3886338c77b7db80a09e668c7a2041f', 633569, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('accidentes-fatales', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2a8ae119e9793c0b94eb12_Policia-AccidentesFatales-2026-10.zip', 'estadisticas/accidentes-fatales/policia-accidentesfatales-2026-10.zip', 'Policia-AccidentesFatales-2026-10.zip', 'bac7fe070d974d93b4a91bab1af99d4676dc14fb698878ecef5c7d1127557f3a', 631733, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2a7af5dcb1d2df3b46f52a_DACO-PrecioMayoristas-2026-12-22.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-22.pdf', 'DACO-PrecioMayoristas-2026-12-22.pdf', '415bc1f101b1c7c365f398ddf1ab4fa66efd753ab4062477e80a8d5af78a1d98', 171015, 'pdf', null, '2026-12-23', 'Documento de la ficha (fuera del historial)'),
  ('puerto-rico-broadband-strategic-plan', 'https://cdn.prod.website-files.com/68f15428f2f00cf6d4bcef46/6b23eeb77fc27528c275db1b_Puerto Rico Broadband Strategic Plan.zip', 'estadisticas/puerto-rico-broadband-strategic-plan/puerto-rico-broadband-strategic-plan.zip', 'Puerto Rico Broadband Strategic Plan.zip', 'ef9438337d498bf05a0a0276ecd1e444e8653095bdbdc76ef81b68d78516ad4e', 12247706, 'zip', null, '2026-12-23', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-22'::date, files_on_site = files_on_site + 5 where id = 'informe-de-matricula-oficial-por-escuela-y-por-grado';
update public.source_products set last_upload = '2026-12-22'::date, files_on_site = files_on_site + 1 where id = 'informe-semanal-de-enfermedades-arbovirales';
update public.source_products set last_upload = '2026-12-22'::date, files_on_site = files_on_site + 14 where id = 'estadisticas-de-empleo-por-ocupacion';
update public.source_products set last_upload = '2026-12-22'::date, files_on_site = files_on_site + 2 where id = 'accidentes-fatales';
update public.source_products set last_upload = '2026-12-22'::date, files_on_site = files_on_site + 1 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-17'::date, files_on_site = files_on_site + 1 where id = 'puerto-rico-broadband-strategic-plan';
