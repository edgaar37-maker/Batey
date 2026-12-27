-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-27)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Medidas de los senadores (SUTRA): 0 nuevas y 2 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-27'
from (values
  ('Ficha de la medida R. del S. 390 — SUTRA', 'https://sutra.oslpr.org/medidas/159618'),
  ('Ficha de la medida R. del S. 264 — SUTRA', 'https://sutra.oslpr.org/medidas/157691')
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
  ('R. del S. 390', 'senate', 'Para ordenar a las comisiones de Educación, Arte y Cultura; y Seguridad Pública y Asuntos del Veterano del Senado de Puerto Rico a realizar una investigación exhaustiva sobre el establecimiento, implementación y manejo de los protocolos de seguridad por parte del Departamento de Educación de Puerto Rico en las escuelas públicas de la Isla, al amparo de la Ley Núm. 85-2018, según enmendada, conocida como “Ley de Reforma Educativa de Puerto Rico”.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/159618', 159618, 'Resolución del Senado', '2026-01-09', 'aprobada_senado', '2026-05-07', 'Texto de Aprobación Final en Senado', '2026-11-16', 13, null, null),
  ('R. del S. 264', 'senate', 'Para ordenar a la Comisión de Turismo, Recursos Naturales y Ambientales del Senado de Puerto Rico a realizar una investigación exhaustiva en torno a la asignación de 36.3 millones de dólares de la Agencia Federal para el Manejo de Emergencias (FEMA) al Municipio de Arecibo para la construcción de dos rompeolas en la zona costera de la Avenida Atlántico, evaluar el estado de ejecución del proyecto y las gestiones municipales para asegurar la utilización efectiva de los recursos antes de su fecha de expiración; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/157691', 157691, 'Resolución del Senado', '2025-08-12', 'aprobada_senado', '2025-08-18', 'Texto de Aprobación Final en Senado', '2026-11-17', 14, null, null)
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
  'R. del S. 390', 'R. del S. 264')
  and not exists (select 1 from (values
  ('R. del S. 390', 'M-904'),
  ('R. del S. 264', 'M-909')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. del S. 390', 'https://sutra.oslpr.org/medidas/159618', 1, 'author', 'Gregorio Matías Rosario', false, 'senate', 'PNP', 'Gregorio Matías Rosario', 'Senador por Acumulación, PNP', 'M-904'),
  ('R. del S. 264', 'https://sutra.oslpr.org/medidas/157691', 1, 'author', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909')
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-27'
from (values
  ('Ficha de la medida R. de la C. 832 — SUTRA', 'https://sutra.oslpr.org/medidas/162523'),
  ('Ficha de la medida P. de la C. 1467 — SUTRA', 'https://sutra.oslpr.org/medidas/162443')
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
  ('R. de la C. 832', 'house', 'Para ordenar a la Comisión de Salud de la Cámara de Representantes de Puerto Rico realizar una investigación sobre el riesgo de cierre o reducción sustancial de servicios de prácticas de medicina primaria por el retiro de médicos o la ausencia de sucesores; evaluar sus efectos sobre el acceso y la continuidad del cuidado de los pacientes, los factores que dificultan la continuidad de las prácticas médicas y la incorporación de médicos sucesores, y las alternativas para preservar dichas prácticas; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162523', 162523, 'Resolución de la Cámara', '2026-10-06', 'comision', '2026-10-08', 'Remitido a Comisión de Calendarios y Reglas Especiales de Debate de la Cámara', '2026-12-10', 6, null, null),
  ('P. de la C. 1467', 'house', 'Para añadir los nuevos incisos (bb), (cc), (dd) y (ee) al Artículo 3; añadir un nuevo Artículo 5- A, renumerar el actual Artículo 5-A como Artículo 5-B, enmendar los Artículos 9 y 11 de la Ley Núm. 173 de 12 de agosto de 1988, según enmendada, mejor conocida como la “Ley de la Junta Examinadora de Ingenieros, Arquitectos, Agrimensores y Arquitectos Paisajistas de Puerto Rico”; a fin de establecer todo lo relacionado respecto a los exámenes profesionales y fundamentales, estatal y nacional; disponer un método alterno de cualificación para la obtención de la licencia a los agrimensores en Puerto Rico; disponer deberes y responsabilidades de la Junta Examinadora de Ingenieros y Agrimensores; establecer cláusula transitoria; y para otros fines relacionados. Por Petición:', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162443', 162443, 'Proyecto de la Cámara', '2026-09-30', 'comision', '2026-10-05', 'Vista Pública: Salón de Audiencias #1', '2026-12-09', 4, null, null)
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
  'R. de la C. 832', 'P. de la C. 1467')
  and not exists (select 1 from (values
  ('R. de la C. 832', 'M-969'),
  ('P. de la C. 1467', 'M-969')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. de la C. 832', 'https://sutra.oslpr.org/medidas/162523', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1467', 'https://sutra.oslpr.org/medidas/162443', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- 2 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('produccion-y-consumo-de-energia-electrica', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b23f47b57821eb4957f22c5_aee-meta-ultimo (1).xlsx', 'estadisticas/produccion-y-consumo-de-energia-electrica/aee-meta-ultimo-1-.xlsx', 'aee-meta-ultimo (1).xlsx', '8065bb1881539ec6bb1cb272a15d281c4b82fd9ddffbf80cfffd37a261bb31f3', 326784, 'xlsx', null, '2026-12-27', 'Documento de la ficha (fuera del historial)'),
  ('regional-and-state-employment-and-unemployment', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b25768d1bbbd47ae0bc16e7_BLS-LAUS-2026-11.pdf', 'estadisticas/regional-and-state-employment-and-unemployment/bls-laus-2026-11.pdf', 'BLS-LAUS-2026-11.pdf', '68e7ea118bf76f33337992cca44be4f0f09daa2c2aaeff8140a82e7f39998aee', 2247182, 'pdf', null, '2026-12-27', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-17'::date, files_on_site = files_on_site + 1 where id = 'produccion-y-consumo-de-energia-electrica';
update public.source_products set last_upload = '2026-12-18'::date, files_on_site = files_on_site + 1 where id = 'regional-and-state-employment-and-unemployment';
