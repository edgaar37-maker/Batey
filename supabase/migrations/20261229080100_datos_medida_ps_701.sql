-- =====================================================================
-- Borinquen · Medidas presentadas por los legisladores del cuatrienio 2025–2028
--
-- ARCHIVO GENERADO por scripts/generar-medidas.mjs a partir de
-- data/fuentes/medidas-senado-2025.json, las dos medidas que SUTRA numera P. del S. 701 (2 medidas, 2 autores y coautores;
-- SUTRA consultado el 2026-12-29). No editar a mano.
-- Cada medida y cada autor citan la ficha de la medida en SUTRA.
-- =====================================================================

-- La fila «P. del S. 701» tenía la ficha 163292: se suelta para que cada medida tenga la suya (sutra_id no se repite)
update public.measures set sutra_id = null where code = 'P. del S. 701' and sutra_id = 163292;

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-29'
from (values
  ('Ficha de la medida P. del S. 701 (ficha 163292) — SUTRA', 'https://sutra.oslpr.org/medidas/163292'),
  ('Ficha de la medida P. del S. 701 — SUTRA', 'https://sutra.oslpr.org/medidas/158117')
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
  ('P. del S. 701 (ficha 163292)', 'senate', 'Para ordenar a la Comisión de Trabajo y Relaciones Laborales del Senado de Puerto Rico realizar una investigación sobre la protección de trabajadores expuestos a calor extremo en sus centros de trabajo y las actuaciones de prevención, vigilancia, orientación e inspección del sistema de seguridad y salud ocupacional de Puerto Rico; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163292', 163292, 'Proyecto del Senado', '2026-12-17', 'radicada', null, 'Radicado', '2026-12-17', 1, null, null, null),
  ('P. del S. 701', 'senate', 'Para enmendar el Artículo 8 de la Ley 88-1986, según enmendada, conocida como “Ley de Menores de Puerto Rico”, con el propósito de finalizar la prohibición del derecho a juicio por jurado bajo algunas circunstancias y para otros fines.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/158117', 158117, 'Proyecto del Senado', '2025-08-21', 'comision', '2025-08-25', 'Comisión no recomienda aprobación de la medida', '2025-11-07', 4, null, null, 'negativo')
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
  'P. del S. 701 (ficha 163292)', 'P. del S. 701')
  and not exists (select 1 from (values
  ('P. del S. 701 (ficha 163292)', 'M-903'),
  ('P. del S. 701', 'M-913')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 701 (ficha 163292)', 'https://sutra.oslpr.org/medidas/163292', 1, 'author', 'Roxanna I. Soto Aguilú', false, 'senate', 'PNP', 'Roxanna I. Soto Aguilú', 'Senador por Acumulación, PNP', 'M-903'),
  ('P. del S. 701', 'https://sutra.oslpr.org/medidas/158117', 1, 'author', 'Marially González Huertas', false, 'senate', 'PPD', 'Marially González Huertas', 'Senador Distrito V (Ponce), PPD', 'M-913')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;
