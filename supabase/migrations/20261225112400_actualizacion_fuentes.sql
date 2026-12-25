-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-25)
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-25'
from (values
  ('Ficha de la medida R. de la C. 807 — SUTRA', 'https://sutra.oslpr.org/medidas/162336'),
  ('Ficha de la medida R. de la C. 637 — SUTRA', 'https://sutra.oslpr.org/medidas/160603')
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
  ('R. de la C. 807', 'house', 'Para ordenar a la Comisión de Recursos Naturales de la Cámara de Representantes de Puerto Rico a realizar una investigación exhaustiva sobre la contratación por parte de la Autoridad de Acueductos y Alcantarillados (AAA) de la empresa Seeding Operations & Atmospheric Research (SOAR) para llevar a cabo operaciones de siembra de nubes en Puerto Rico; evaluar el proceso de contratación, el costo y alcance de los servicios, la metodología utilizada, el fundamento científico, los permisos y autorizaciones aplicables, los posibles efectos sobre la salud y el ambiente, los resultados obtenidos y cualquier otro asunto relacionado; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162336', 162336, 'Resolución de la Cámara', '2026-09-21', 'comision', '2026-09-24', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-23', 4, null, null),
  ('R. de la C. 637', 'house', 'Para ordenar a la Comisión de Adultos Mayores y Bienestar Social de la Cámara de Representantes del Gobierno de Puerto Rico, realizar una investigación exhaustiva sobre la estructura de costos y la imposición de tarifas presuntamente abusivas en los centros de cuido para adultos mayores; evaluar la carencia de regulación efectiva sobre los precios de estos servicios; y analizar el impacto de esta carga económica en la seguridad financiera de la población de edad avanzada en Puerto Rico.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/160603', 160603, 'Resolución de la Cámara', '2026-02-26', 'comision', '2026-03-09', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-22', 4, null, null)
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
  'R. de la C. 807', 'R. de la C. 637')
  and not exists (select 1 from (values
  ('R. de la C. 807', 'M-944'),
  ('R. de la C. 637', 'M-938')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 807', 'https://sutra.oslpr.org/medidas/162336', 1, 'author', 'Elinette González Aguayo', false, 'house', 'PNP', 'Elinette González Aguayo', 'Representante por Distrito 11, PNP', 'M-944'),
  ('R. de la C. 637', 'https://sutra.oslpr.org/medidas/160603', 1, 'author', 'Jorge Navarro Suárez', false, 'house', 'PNP', 'Jorge Navarro Suárez', 'Representante por Distrito 5, PNP', 'M-938')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;
