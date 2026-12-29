-- =====================================================================
-- Borinquen · Medidas presentadas por los legisladores del cuatrienio 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-medidas.mjs a partir de
-- data/fuentes/medidas-camara-2025.json (3 medidas que cambiaron, 3 autores y coautores;
-- SUTRA consultado el 2026-12-29). No editar a mano.
-- Cada medida y cada autor citan la ficha de la medida en SUTRA.
-- =====================================================================

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-29'
from (values
  ('Ficha de la medida R. de la C. 528 — SUTRA', 'https://sutra.oslpr.org/medidas/159546'),
  ('Ficha de la medida R. de la C. 509 — SUTRA', 'https://sutra.oslpr.org/medidas/159429'),
  ('Ficha de la medida R. de la C. 478 — SUTRA', 'https://sutra.oslpr.org/medidas/159064')
) v (title, url)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

-- Medidas: las nuevas entran con el título y la etapa de SUTRA; las que ya estaban solo
-- reciben el trámite (su título y estado se conservan, salvo que vinieran de esta misma ficha).
-- El número de ley lo pone solo el listado de leyes de SUTRA (scripts/leyes_sutra.py y la revisión diaria).
insert into public.measures (code, origin, title_es, title_en, status_es, status_en, admin_bill, admin_code,
                             source_id, source_locator, sutra_id, kind_es, filed_on, stage, stage_on,
                             last_event_es, last_event_on, event_count, veto_es, veto_on, committee_action)
select v.code, v.origin, v.title_es, null, v.status_es, v.status_en, v.admin_code is not null, v.admin_code,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1), 'Ficha de la medida en SUTRA',
       v.sutra_id::integer, v.kind_es, v.filed_on::date, v.stage, v.stage_on::date, v.last_event_es, v.last_event_on::date, v.event_count::smallint,
       v.veto_es, v.veto_on::date, v.committee_action
from (values
  ('R. de la C. 528', 'house', 'Para ordenar a la Comisión de Gobierno de la Cámara de Representantes de Puerto Rico, realizar una investigación exhaustiva sobre el hurto de convertidores catalíticos de los vehículos de motor en la Isla, las medidas de prevención que se están implementado para atender la situación y las iniciativas desarrolladas para garantizar que las víctimas de este tipo de delito puedan mitigar los efectos de este; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/159546', 159546, 'Resolución de la Cámara', '2025-12-16', 'comision', '2026-01-12', 'Reunión Ejecutiva: Oficina de la Comisión', '2027-01-07', 4, null, null, 'atendida'),
  ('R. de la C. 509', 'house', 'Para ordenar a la Comisión de Transportación e Infraestructura a realizar un estudio sobre el estado de cumplimiento por parte de la Autoridad de Carreteras y Transportación y del Departamento de Transportación y Obras Públicas de Puerto Rico con lo dispuesto en la Resolución Conjunta de la Cámara 471, finalmente aprobada por ambos cuerpos y firmada por el Gobernador y asignándosele el número de Resolución Conjunta 82-2024, relativa al análisis del tránsito entre la Carretera Estatal PR-177 (Avenida Los Filtros) y la Avenida Ramírez de Arellano en el Municipio de Guaynabo, así como para ordenar a dichas agencias a cumplir cabalmente con lo allí dispuesto; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/159429', 159429, 'Resolución de la Cámara', '2025-11-18', 'comision', '2025-11-18', 'Reunión Ejecutiva: Oficina de la Comisión', '2027-01-05', 4, null, null, 'atendida'),
  ('R. de la C. 478', 'house', 'Para ordenar a la Comisión del Trabajo y Asuntos Laborales, a realizar un estudio abarcador sobre la integración laboral de los adultos mayores, enfatizando la medición de demanda de trabajo, retos económicos, diversidad de motivaciones, tendencias de querellas por discriminación por edad y manejo de empleos a futuro en Puerto Rico.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/159064', 159064, 'Resolución de la Cámara', '2025-10-15', 'comision', '2025-10-16', 'Reunión Ejecutiva: Oficina de la Comisión', '2027-01-04', 4, null, null, 'atendida')
) v (code, origin, title_es, status_es, status_en, admin_code, url, sutra_id, kind_es, filed_on, stage, stage_on,
     last_event_es, last_event_on, event_count, veto_es, veto_on, committee_action)
on conflict (code) do update set
  sutra_id = excluded.sutra_id, kind_es = excluded.kind_es, filed_on = excluded.filed_on, stage = excluded.stage,
  stage_on = excluded.stage_on, last_event_es = excluded.last_event_es, last_event_on = excluded.last_event_on,
  event_count = excluded.event_count, veto_es = excluded.veto_es, veto_on = excluded.veto_on, committee_action = excluded.committee_action, admin_code = excluded.admin_code, admin_bill = excluded.admin_bill,
  title_es  = case when measures.source_locator = 'Ficha de la medida en SUTRA' then excluded.title_es  else measures.title_es  end,
  status_es = case when measures.source_locator = 'Ficha de la medida en SUTRA' then excluded.status_es else measures.status_es end,
  status_en = case when measures.source_locator = 'Ficha de la medida en SUTRA' then excluded.status_en else measures.status_en end;

-- Un autor que la ficha ya no lista se quita de esa medida
delete from public.measure_sponsors ms
using public.measures m
where ms.measure_id = m.id and m.code in (
  'R. de la C. 528', 'R. de la C. 509', 'R. de la C. 478')
  and not exists (select 1 from (values
  ('R. de la C. 528', 'M-937'),
  ('R. de la C. 509', 'M-939'),
  ('R. de la C. 478', 'M-937')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 528', 'https://sutra.oslpr.org/medidas/159546', 1, 'author', 'Víctor L. Parés Otero', false, 'house', 'PNP', 'Víctor L Parés Otero', 'Representante por Distrito 4, PNP', 'M-937'),
  ('R. de la C. 509', 'https://sutra.oslpr.org/medidas/159429', 1, 'author', 'Ángel Morey Noble', false, 'house', 'PNP', 'Ángel Morey Noble', 'Representante por Distrito 6, PNP', 'M-939'),
  ('R. de la C. 478', 'https://sutra.oslpr.org/medidas/159064', 1, 'author', 'Víctor L. Parés Otero', false, 'house', 'PNP', 'Víctor L Parés Otero', 'Representante por Distrito 4, PNP', 'M-937')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;
