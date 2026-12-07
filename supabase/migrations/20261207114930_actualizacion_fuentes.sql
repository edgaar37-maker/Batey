-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-07)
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-07'
from (values
  ('Ficha de la medida R. de la C. 847 — SUTRA', 'https://sutra.oslpr.org/medidas/162681'),
  ('Ficha de la medida R. de la C. 323 — SUTRA', 'https://sutra.oslpr.org/medidas/155753')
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
  ('R. de la C. 847', 'house', 'Para ordenar a la Comisión de Agricultura de la Cámara de Representantes de Puerto Rico realizar una investigación exhaustiva sobre la situación operacional, financiera y de cumplimiento de la Corporación de Seguros Agrícolas de Puerto Rico, creada por la Ley Núm. 12 de 12 de diciembre de 1966, según enmendada, incluyendo la suficiencia de sus reservas y de su reaseguro, el alcance de sus coberturas, los términos para reclamar y el pago de las reclamaciones, y los hallazgos del Informe de Examen OIG-E-27-001 de la Oficina del Inspector General; y sobre la administración, la capacidad y el uso de los fondos del Programa de Infraestructura Rural adscrito a la Autoridad de Tierras de Puerto Rico, incluyendo los hallazgos del Informe de Auditoría OC-26-27 de la Oficina del Contralor de Puerto Rico y la ejecución de los fondos del Fondo de Mejoras Municipales que administra; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162681', 162681, 'Resolución de la Cámara', '2026-10-15', 'comision', '2026-10-19', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-07', 4, null, null),
  ('R. de la C. 323', 'house', 'Para ordenar a la Comisión de Transportación e Infraestructura de la Cámara de Representantes, realizar una investigación abarcadora sobre la posibilidad de aumentar las ciclovías en Puerto Rico como alternativa de transporte segura; y para otros fines relacionados. Por Petición: Organización de Futuros Historiadores Deportivos de la Escuela Manuel González Pató', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/155753', 155753, 'Resolución de la Cámara', '2025-05-12', 'comision', '2025-05-15', 'Reunión Ejecutiva: Oficina de la comisión', '2026-12-05', 4, null, null)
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
  'R. de la C. 847', 'R. de la C. 323')
  and not exists (select 1 from (values
  ('R. de la C. 847', 'M-929'),
  ('R. de la C. 323', 'M-957')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 847', 'https://sutra.oslpr.org/medidas/162681', 1, 'author', 'Swanny E. Vargas Laureano', false, 'house', 'PPD', 'Swanny E. Vargas Laureano', 'Representante por Acumulación , PPD', 'M-929'),
  ('R. de la C. 323', 'https://sutra.oslpr.org/medidas/155753', 1, 'author', 'Ángel A. Fourquet Cordero', false, 'house', 'PPD', 'Ángel A. Fourquet Cordero', 'Representante por Distrito 24, PPD', 'M-957')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;
