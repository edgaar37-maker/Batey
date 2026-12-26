-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-26)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los representantes (SUTRA): 0 nuevas y 4 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-26'
from (values
  ('Ficha de la medida R. de la C. 862 — SUTRA', 'https://sutra.oslpr.org/medidas/162857'),
  ('Ficha de la medida R. de la C. 826 — SUTRA', 'https://sutra.oslpr.org/medidas/162453'),
  ('Ficha de la medida R. de la C. 332 — SUTRA', 'https://sutra.oslpr.org/medidas/155765'),
  ('Ficha de la medida R. de la C. 328 — SUTRA', 'https://sutra.oslpr.org/medidas/155758')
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
  ('R. de la C. 862', 'house', 'Para ordenar a la Comisión de Pequeños y Medianos Negocios de la Cámara de Representantes de Puerto Rico, realizar una investigación exhaustiva y detallada sobre la crisis que enfrentan los comercios y comerciantes de Puerto Rico como consecuencia de los altos costos de la energía eléctrica y los más recientes aumentos en la factura de luz; determinar la cantidad de comercios que han cesado operaciones, se han acogido a la protección de la Ley de Quiebras o se encuentran en riesgo de cierre, y el efecto de ello sobre el empleo; examinar el peso del costo energético en la estructura operacional de los comercios, con particular atención a la industria de restaurantes; evaluar el efecto combinado del aumento en los costos operacionales y la merma en el poder adquisitivo de los consumidores; identificar las fuentes oficiales de datos disponibles y las deficiencias en la recopilación de información sobre la actividad comercial; y evaluar la efectividad de las medidas de alivio existentes y propuestas, con el propósito de que el Gobierno de Puerto Rico cuente con datos confiables y actualizados que le permitan atender esta crisis con la urgencia que amerita; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162857', 162857, 'Resolución de la Cámara', '2026-11-03', 'comision', '2026-11-05', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-30', 4, null, null),
  ('R. de la C. 826', 'house', 'Para ordenar a la Comisión de Salud de la Cámara de Representantes de Puerto Rico realizar una investigación exhaustiva sobre el cumplimiento y eficacia del Programa de Repago de Préstamos Estudiantiles a Médicos o Dentistas, Veterinarios y Científicos Investigadores con Grados Doctorales Intensivos en Investigación en el Área de la Salud, establecido en la Sección 2022.06 de la Ley Núm. 60-2019, según enmendada, conocida como “Código de Incentivos de Puerto Rico”, a fin de conocer el impacto que ha tenido el programa en la comunidad médica y el fortalecimiento de los servicios de salud en Puerto Rico.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162453', 162453, 'Resolución de la Cámara', '2026-09-28', 'comision', '2026-10-05', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-28', 4, null, null),
  ('R. de la C. 332', 'house', 'Para ordenar a la Comisión de lo Jurídico de la Cámara de Representantes del Gobierno de Puerto Rico realizar una investigación en torno a la eficacia de los programas de mediación como método alterno de resolución de conflictos, que identifique los retos que presenta el Negociado de Métodos Alternos para la Solución de Conflictos para fomentar la mediación como alternativa para disponer de los casos; que indague sobre los adiestramientos o cursos, si alguno, que ofrece la Oficina de Administración de Tribunales a los jueces sobre la mediación; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/155765', 155765, 'Resolución de la Cámara', '2025-05-12', 'comision', '2025-05-15', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-27', 4, null, null),
  ('R. de la C. 328', 'house', 'Para ordenar una investigación exhaustiva sobre el estado de la educación en los Centros de Tratamiento Social adscritos al Departamento de Corrección y Rehabilitación, incluyendo los servicios provistos por el Departamento de Educación de Puerto Rico, así como la disponibilidad, pertinencia y efectividad de programas de formación técnica, vocacional y de desarrollo ocupacional.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/155758', 155758, 'Resolución de la Cámara', '2025-05-12', 'comision', '2025-05-15', 'Reunión Ejecutiva: Oficina de la Comisión', '2026-12-26', 4, null, null)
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
  'R. de la C. 862', 'R. de la C. 826', 'R. de la C. 332', 'R. de la C. 328')
  and not exists (select 1 from (values
  ('R. de la C. 862', 'M-970'),
  ('R. de la C. 826', 'M-927'),
  ('R. de la C. 332', 'M-929'),
  ('R. de la C. 328', 'M-956')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 862', 'https://sutra.oslpr.org/medidas/162857', 1, 'author', 'Carmen Medina Calderón', false, 'house', 'PNP', 'Carmen Medina Calderón', 'Representante por Distrito 37, PNP', 'M-970'),
  ('R. de la C. 826', 'https://sutra.oslpr.org/medidas/162453', 1, 'author', 'Tatiana Pérez Ramírez', false, 'house', 'PNP', 'Tatiana Pérez Ramírez', 'Representante por Acumulación , PNP', 'M-927'),
  ('R. de la C. 332', 'https://sutra.oslpr.org/medidas/155765', 1, 'author', 'Swanny E. Vargas Laureano', false, 'house', 'PPD', 'Swanny E. Vargas Laureano', 'Representante por Acumulación , PPD', 'M-929'),
  ('R. de la C. 328', 'https://sutra.oslpr.org/medidas/155758', 1, 'author', 'Ensol A. Rodríguez Torres', false, 'house', 'PNP', 'Ensol Rodríguez Torres', 'Representante por Distrito 23, PNP', 'M-956')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;
