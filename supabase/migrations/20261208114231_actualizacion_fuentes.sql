-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-08)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Leyes del cuatrienio: 4 nuevas y 0 con datos cambiados en SUTRA
-- (consultado el 2026-12-08; data/fuentes/leyes-2025-2028-sutra.json). Cada ley lleva su ficha oficial como fuente.
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official', v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, date '2026-12-08'
from (values
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/158715', 'Ley 246-2026 (P. de la C. 871) — SUTRA', '2026-12-04'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161446', 'Ley 247-2026 (P. de la C. 1298) — SUTRA', '2026-12-04'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161966', 'Ley 248-2026 (P. de la C. 1393) — SUTRA', '2026-12-04'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161970', 'Ley 249-2026 (P. de la C. 1397) — SUTRA', '2026-12-04')
) v (url, title, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

insert into public.measures (code, origin, title_es, title_en, status_es, status_en, law_number,
                             source_id, source_locator, signed_on, effective_on, topic_es, subtopic_es)
select m.code, m.origin, m.title_es, null, m.status_es, m.status_en, m.law_number,
       (select s.id from public.sources s where s.url = m.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1),
       'Ficha de la ley en SUTRA', m.signed_on::date, m.effective_on::date, m.topic_es, m.subtopic_es
from (values
  ('P. de la C. 871', 'house', 'Para enmendar los Artículos 1, 4 y 7 de la Ley 266-2004, según enmendada, a los fines de aclarar los días de la semana y el horario en que se pueden realizar excarcelaciones a las personas convictas por delitos de abuso sexual y abuso contra menores, establecer que el plazo de notificación será dentro de las veinticuatro (24) horas laborables de la excarcelación, ordenar agilizar los procesos a través del Sistema de Información de Justicia Criminal, realizar enmiendas técnicas al estatuto; establecer obligaciones adicionales para el Departamento de Justicia; y para otros fines relacionados.', 'Ley 246-2026', 'Law 246-2026', '246-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/158715', '2026-12-04', '2026-12-04', null, null),
  ('P. de la C. 1298', 'house', 'Para enmendar el sub inciso (5) del inciso (C) de la Sección 5 de la Ley Núm. 221 de 15 de mayo de 1948, según enmendada, mejor conocida como “Ley de Juegos de Azar y Autorización de Máquinas Tragamonedas en los Casinos”, a los fines de aumentar la asignación de fondos recurrentes destinados a la celebración de eventos hípicos en Puerto Rico con el objetivo fomentar el turismo ecuestre e hípico; consolidar a Puerto Rico como sede de eventos hípicos de prestigio internacional; y para otros fines relacionados.', 'Ley 247-2026', 'Law 247-2026', '247-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161446', '2026-12-04', '2026-12-04', null, null),
  ('P. de la C. 1393', 'house', 'Para enmendar la Regla 60 de las Reglas de Procedimiento Civil de Puerto Rico de 2009, según enmendadas, a los fines de establecer que la devolución al remitente de una notificación-citación enviada por correo certificado, aun cuando contenga una marca o anotación postal de “Refused”, “Rechazada”, “No aceptada” o expresión análoga, no constituye diligenciamiento válido, no acredita que la parte demandada conoció la demanda o el señalamiento, no confiere jurisdicción sobre su persona y no podrá servir de fundamento para anotarle la rebeldía ni dictar sentencia en su contra; aclarar que ninguna presunción probatoria sobre el recibo de correspondencia podrá suplir el diligenciamiento requerido; disponer las alternativas procesales disponibles a la parte demandante, incluida la entrega personal, la conversión al procedimiento ordinario y, cuando proceda, el emplazamiento por edicto; salvaguardar el debido proceso de ley; y para otros fines relacionados.', 'Ley 248-2026', 'Law 248-2026', '248-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161966', '2026-12-04', '2026-12-04', null, null),
  ('P. de la C. 1397', 'house', 'Para enmendar la Regla 37.2 de las Reglas de Procedimiento Civil para eliminar el inciso (q) y renumerar los incisos, (r ) y (s) como incisos (q) y (r), para enmendar la Regla 37.5 de las Reglas de Procedimiento Civil para eliminar el inciso (a) y renumerar los incisos (b) y (c) como incisos (a) y (b), y para enmendar la Regla 37.6 de las Reglas de Procedimiento Civil para disponer que la celebración de una conferencia para considerar la transacción del caso debe ser celebrada por un juez distinto al que habrá de celebrar el juicio en su fondo, y para otros fines relacionados.', 'Ley 249-2026', 'Law 249-2026', '249-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161970', '2026-12-04', '2027-02-02', null, null)
) m (code, origin, title_es, status_es, status_en, law_number, url, signed_on, effective_on, topic_es, subtopic_es)
on conflict (code) do update set
  origin = excluded.origin, title_es = excluded.title_es, status_es = excluded.status_es, status_en = excluded.status_en,
  law_number = excluded.law_number, source_id = excluded.source_id, source_locator = excluded.source_locator,
  signed_on = excluded.signed_on, effective_on = excluded.effective_on,
  topic_es = excluded.topic_es, subtopic_es = excluded.subtopic_es;

-- PDF oficial de 4 leyes (copia exacta en R2 al fusionar; documentos.yml la verifica)

-- Fuentes: la URL oficial de cada PDF (las actas del Senado ya existían)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select v.kind::public.source_kind, v.title, v.publisher, v.url, v.published_on::date, v.accessed_on::date
from (values
  ('official', 'P. de la C. 871: Ley 246-2026 (SUTRA, 4 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/158715/Ley 246-2026.pdf', '2026-12-04', '2026-11-27'),
  ('official', 'P. de la C. 1298: Ley 247-2026 (SUTRA, 4 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/161446/Ley 247-2026.pdf', '2026-12-04', '2026-11-27'),
  ('official', 'P. de la C. 1393: Ley 248-2026 (SUTRA, 4 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/161966/Ley 248-2026.pdf', '2026-12-04', '2026-11-27'),
  ('official', 'P. de la C. 1397: Ley 249-2026 (SUTRA, 4 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/161970/Ley 249-2026.pdf', '2026-12-04', '2026-11-27')
) v (kind, title, publisher, url, published_on, accessed_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Documentos, atados a su medida y, si es una votación o un acta, a la votación del mismo día
insert into public.measure_documents (measure_id, roll_call_id, doc_type, title_es, title_en, event_on,
                                      storage_path, file_name, sha256, bytes, source_id, source_locator)
select m.id, rc.id, v.doc_type, v.title_es, v.title_en, v.event_on::date, v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from (values
  ('P. de la C. 871', null, 'law', 'Ley 246-2026', 'Signed law', '2026-12-04', 'medidas/158715/20261204-ley-246-2026.pdf', 'Ley 246-2026.pdf', '7ea8abe8b5d304621e9434b131c8a7a2edd756e8a25e57a44cdebe1f02921933', 1750819, 'https://sutra.oslpr.org/SutraFilesGen/158715/Ley 246-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/158715'),
  ('P. de la C. 1298', null, 'law', 'Ley 247-2026', 'Signed law', '2026-12-04', 'medidas/161446/20261204-ley-247-2026.pdf', 'Ley 247-2026.pdf', '919bf59a074c72f305418b9c8a7ba0d6530939bf177eeb977059e0835d63c6fd', 1657873, 'https://sutra.oslpr.org/SutraFilesGen/161446/Ley 247-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161446'),
  ('P. de la C. 1393', null, 'law', 'Ley 248-2026', 'Signed law', '2026-12-04', 'medidas/161966/20261204-ley-248-2026.pdf', 'Ley 248-2026.pdf', '35471dd66a2c9fb81d1e23589506edb3bc1e6014882c4b57e1af941efb76427a', 1991932, 'https://sutra.oslpr.org/SutraFilesGen/161966/Ley 248-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161966'),
  ('P. de la C. 1397', null, 'law', 'Ley 249-2026', 'Signed law', '2026-12-04', 'medidas/161970/20261204-ley-249-2026.pdf', 'Ley 249-2026.pdf', 'ea3a1a035a1b6181af390c76691614a2b89b2874d85954e03f6903760ea9b8b3', 1657849, 'https://sutra.oslpr.org/SutraFilesGen/161970/Ley 249-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161970')
) v (code, chamber, doc_type, title_es, title_en, event_on, storage_path, file_name, sha256, bytes, url, locator)
join public.measures m on m.code = v.code
left join public.roll_calls rc on rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.event_on::date
  and v.doc_type in ('vote', 'session_record')
where not exists (select 1 from public.measure_documents d where d.storage_path = v.storage_path);

-- 11 PDF de votación final nuevos, con los votos que se leyeron de cada uno

-- Fuentes: la URL oficial de cada PDF de votación
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, '2026-12-08'::date
from (values
  ('P. de la C. 871: Aprobado por Cámara en Votación Final (SUTRA, 10 de septiembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', '2026-09-10'),
  ('P. de la C. 871: Aprobado por el Senado en Votación Final (SUTRA, 11 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', '2026-11-11'),
  ('P. de la C. 871: Cuerpo de Origen concurre con enmiendas (SUTRA, 17 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', '2026-11-17'),
  ('P. de la C. 1298: Aprobado por Cámara en Votación Final (SUTRA, 23 de junio de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', '2026-06-23'),
  ('P. de la C. 1298: Cuerpo de Origen concurre con enmiendas (SUTRA, 17 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', '2026-11-17'),
  ('P. de la C. 1393: Aprobado por Cámara en Votación Final (SUTRA, 21 de septiembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', '2026-09-21'),
  ('P. de la C. 1393: Aprobado por el Senado en Votación Final (SUTRA, 12 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', '2026-11-12'),
  ('P. de la C. 1393: Cuerpo de Origen concurre con enmiendas (SUTRA, 17 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', '2026-11-17'),
  ('P. de la C. 1397: Aprobado por Cámara en Votación Final (SUTRA, 24 de septiembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', '2026-09-24'),
  ('P. de la C. 1397: Aprobado por el Senado en Votación Final (SUTRA, 12 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', '2026-11-12'),
  ('P. de la C. 1397: Cuerpo de Origen concurre con enmiendas (SUTRA, 17 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', '2026-11-17')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Legisladores nuevos: ninguno

-- Votaciones (una por PDF)
create temp table _rc on commit drop as
select v.code, v.chamber, v.voted_on::date voted_on, v.outcome, v.y::int y, v.n::int n, v.a::int a, v.x::int x,
       v.note_es, v.note_en, v.url, v.locator
from (values
  ('P. de la C. 871', 'house', '2026-09-10', 'passed', 50, 0, 0, 3, null, null, 'https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'PDF oficial de la votación (PC0871 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/158715'),
  ('P. de la C. 871', 'senate', '2026-11-11', 'passed', 25, 1, 2, 0, null, null, 'https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'PDF oficial de la votación (PC871vot.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/158715'),
  ('P. de la C. 871', 'house', '2026-11-17', 'passed', 51, 0, 0, 2, null, null, 'https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'PDF oficial de la votación (PC0871 Conc..pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/158715'),
  ('P. de la C. 1298', 'senate', '2026-06-23', 'passed', 24, 3, 0, 1, 'SUTRA lista este PDF como votación de la Cámara, pero el documento es del Senado; se registra como tal.', 'SUTRA lists this PDF as a House vote, but the document is from the Senate; it is recorded as such.', 'https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'PDF oficial de la votación (PC1298vot.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161446'),
  ('P. de la C. 1298', 'house', '2026-11-17', 'passed', 44, 4, 3, 2, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'PDF oficial de la votación (PC1298 Conc..pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161446'),
  ('P. de la C. 1393', 'house', '2026-09-21', 'passed', 48, 0, 0, 5, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'PDF oficial de la votación (PC1393 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161966'),
  ('P. de la C. 1393', 'senate', '2026-11-12', 'passed', 28, 0, 0, 0, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'PDF oficial de la votación (PC1393vot.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161966'),
  ('P. de la C. 1393', 'house', '2026-11-17', 'passed', 50, 1, 0, 2, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'PDF oficial de la votación (PC1393 Conc..pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161966'),
  ('P. de la C. 1397', 'house', '2026-09-24', 'passed', 30, 10, 0, 13, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'PDF oficial de la votación (PC1397 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161970'),
  ('P. de la C. 1397', 'senate', '2026-11-12', 'passed', 22, 6, 0, 0, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'PDF oficial de la votación (PC1397vot.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161970'),
  ('P. de la C. 1397', 'house', '2026-11-17', 'passed', 36, 15, 0, 2, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'PDF oficial de la votación (PC1397 Conc..pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161970')
) v (code, chamber, voted_on, outcome, y, n, a, x, note_es, note_en, url, locator);

-- Las que ya existían (acta del Senado o fuente anterior) se conservan
insert into public.roll_calls (measure_id, chamber, voted_on, outcome, yes_count, no_count, abstain_count, absent_count,
                               note_es, note_en, source_id, source_locator)
select m.id, v.chamber, v.voted_on, v.outcome, v.y, v.n, v.a, v.x, v.note_es, v.note_en,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from _rc v
join public.measures m on m.code = v.code
where not exists (select 1 from public.roll_calls rc
                  where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on);

-- Cada PDF y su votación en la base: la suya o, si ya existía una (la única de ese día) con
-- los mismos votos a favor y en contra, esa
create temp table _rc_id on commit drop as
select v.url, v.a, v.x, coalesce(
  (select rc.id from public.roll_calls rc join public.sources s on s.id = rc.source_id
    where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on and s.url = v.url limit 1),
  (select min(rc.id) from public.roll_calls rc
    where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.voted_on
      and rc.yes_count = v.y and rc.no_count = v.n
    having count(*) = 1)) rc_id
from _rc v join public.measures m on m.code = v.code;

-- Las votaciones que ya existían sin abstenidos o ausentes los toman del PDF (si lo demás coincide)
update public.roll_calls rc set abstain_count = coalesce(rc.abstain_count, t.a), absent_count = coalesce(rc.absent_count, t.x)
from _rc_id t
where rc.id = t.rc_id and rc.absent_count is null and t.x is not null and coalesce(rc.abstain_count, t.a) = t.a;

-- Voto de cada legislador, leído del PDF de su votación (los que ya había, p. ej. del acta, se conservan)
insert into public.roll_call_votes (roll_call_id, person_id, value, source_id, source_locator)
select t.rc_id, p.id, v.value::public.vote_value,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from (values
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Denis Márquez Lebrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ángel Morey Noble', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Estrella Martínez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'José F. Aponte Hernández', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Swanny E. Vargas Laureano', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Juan Oscar Morales Rodríguez', 'abstain', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Adrián González Costa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Migdalia Padilla Alvelo', 'abstain', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Eliezer Molina Pérez', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'José E. Torres Zamora', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Denis Márquez Lebrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Omayra M. Martínez Vázquez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Estrella Martínez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Swanny E. Vargas Laureano', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'María de L. Santiago Negrón', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Adrián González Costa', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Joanne M. Rodríguez Veve', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Eliezer Molina Pérez', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Carlos "Johnny" Méndez Núñez', 'abstain', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'José E. Torres Zamora', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Denis Márquez Lebrón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Adriana Gutiérrez Colón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Lisie J. Burgos Muñiz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Edgar Robles Rivera', 'abstain', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Omayra M. Martínez Vázquez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Estrella Martínez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Wanda del Valle Correa', 'abstain', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Swanny E. Vargas Laureano', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Nelie Lebrón Robles', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Yashira Lebrón Rodríguez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Wilson J. Román López', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Denis Márquez Lebrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Jorge Navarro Suárez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Estrella Martínez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Carmen Medina Calderón', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'José F. Aponte Hernández', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Swanny E. Vargas Laureano', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Adrián González Costa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'José E. Torres Zamora', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Denis Márquez Lebrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Omayra M. Martínez Vázquez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Estrella Martínez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Swanny E. Vargas Laureano', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ramón Torres Cruz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Yashira Lebrón Rodríguez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ángel R. Peña Ramírez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Wilson J. Román López', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Héctor E. Ferrer Santiago', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Domingo J. Torres García', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Denis Márquez Lebrón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Adriana Gutiérrez Colón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Lisie J. Burgos Muñiz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Eddie Charbonier Chinea', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Jorge Navarro Suárez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Edgardo Feliciano Sánchez', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ángel A. Fourquet Cordero', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Estrella Martínez Soto', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Gretchen Hau', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'José "Conny" Varela', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'José F. Aponte Hernández', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Swanny E. Vargas Laureano', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ramón Torres Cruz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Nelie Lebrón Robles', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Luis Javier Hernández Ortiz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Marially González Huertas', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'María de L. Santiago Negrón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Adrián González Costa', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'José L. Dalmau Santiago', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Eliezer Molina Pérez', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'José E. Torres Zamora', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Héctor E. Ferrer Santiago', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Domingo J. Torres García', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Denis Márquez Lebrón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Adriana Gutiérrez Colón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Edgardo Feliciano Sánchez', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Reinaldo "Rey" Figueroa', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Lilibeth "Lilly" Rosas', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Omayra M. Martínez Vázquez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ángel A. Fourquet Cordero', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Estrella Martínez Soto', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Gretchen Hau', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'José "Conny" Varela', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Sol Y. Higgins Cuadrado', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Roberto Rivera Ruiz de Porras', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Swanny E. Vargas Laureano', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Nelie Lebrón Robles', 'no', null)
) v (url, full_name, value, locator)
join _rc_id t on t.url = v.url and t.rc_id is not null
join public.people p on p.full_name = v.full_name
on conflict (roll_call_id, person_id) do nothing;

-- El PDF de cada votación, atado a su votación
insert into public.measure_documents (measure_id, roll_call_id, doc_type, title_es, title_en, event_on,
                                      storage_path, file_name, sha256, bytes, source_id, source_locator)
select m.id, rc.id, 'vote', v.title_es, 'Final vote record', v.event_on::date, v.storage_path, v.file_name, v.sha256, v.bytes,
       s.id, v.locator
from (values
  ('P. de la C. 871', 'house', 'Aprobado por Cámara en Votación Final', '2026-09-10', 'medidas/158715/20260910-pc0871-votacion.pdf', 'PC0871 votacion.pdf', 'eb1ec71ae14ce3d93e6cc72497e3463de36ba689bf3cf98d75a7b3d7f4c15b1b', 308418, 'https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/158715'),
  ('P. de la C. 871', 'senate', 'Aprobado por el Senado en Votación Final', '2026-11-11', 'medidas/158715/20261111-pc871vot.pdf', 'PC871vot.pdf', '0e296a1bc999f99bab7bb2a8f289afd21cb0e653fbc9fa9ef787ca132d21ce36', 104808, 'https://sutra.oslpr.org/SutraFilesGen/158715/PC871vot.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/158715'),
  ('P. de la C. 871', 'house', 'Cuerpo de Origen concurre con enmiendas', '2026-11-17', 'medidas/158715/20261117-pc0871-conc.pdf', 'PC0871 Conc..pdf', '59807d97258a52551d8ca5240b183f8963d882423ff007732a54c331d021d958', 301920, 'https://sutra.oslpr.org/SutraFilesGen/158715/PC0871 Conc..pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/158715'),
  ('P. de la C. 1298', 'senate', 'Aprobado por Cámara en Votación Final', '2026-06-23', 'medidas/161446/20260623-pc1298vot.pdf', 'PC1298vot.pdf', '2d00ae64c70dbc3fffb97e53d8faf147c9a7b38814f3acb373a6d0eca534067e', 104512, 'https://sutra.oslpr.org/SutraFilesGen/161446/PC1298vot.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161446'),
  ('P. de la C. 1298', 'house', 'Cuerpo de Origen concurre con enmiendas', '2026-11-17', 'medidas/161446/20261117-pc1298-conc.pdf', 'PC1298 Conc..pdf', '0f9009cff212770bb5719ba4448537b51146286b265055063c51dc280f83a518', 303692, 'https://sutra.oslpr.org/SutraFilesGen/161446/PC1298 Conc..pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161446'),
  ('P. de la C. 1393', 'house', 'Aprobado por Cámara en Votación Final', '2026-09-21', 'medidas/161966/20260921-pc1393-votacion.pdf', 'PC1393 votacion.pdf', '95c5e8c2be1c23a0b7fa6754853608787703e98c68ced1fdaecac6569974946a', 307703, 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161966'),
  ('P. de la C. 1393', 'senate', 'Aprobado por el Senado en Votación Final', '2026-11-12', 'medidas/161966/20261112-pc1393vot.pdf', 'PC1393vot.pdf', 'ae96c6b86758937a4a86390c5a4ce71dc971543b7ba3e62bda8f7d13ed140fb6', 104829, 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393vot.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161966'),
  ('P. de la C. 1393', 'house', 'Cuerpo de Origen concurre con enmiendas', '2026-11-17', 'medidas/161966/20261117-pc1393-conc.pdf', 'PC1393 Conc..pdf', 'c680c8151a3414e9bf9b2ea9a5dfa7010c81de418043502c989dc848cd3f38bd', 308702, 'https://sutra.oslpr.org/SutraFilesGen/161966/PC1393 Conc..pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161966'),
  ('P. de la C. 1397', 'house', 'Aprobado por Cámara en Votación Final', '2026-09-24', 'medidas/161970/20260924-pc1397-votacion.pdf', 'PC1397 votacion.pdf', '1bf9e6bd7ec51e06730a8cc120f847101c9c8cbfb34f8d330aa18ac3cd974766', 309987, 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161970'),
  ('P. de la C. 1397', 'senate', 'Aprobado por el Senado en Votación Final', '2026-11-12', 'medidas/161970/20261112-pc1397vot.pdf', 'PC1397vot.pdf', 'a01b4238e00159a4f23e0883fbf754fb51763f5590935f2db73cb0e11ace570d', 104861, 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397vot.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161970'),
  ('P. de la C. 1397', 'house', 'Cuerpo de Origen concurre con enmiendas', '2026-11-17', 'medidas/161970/20261117-pc1397-conc.pdf', 'PC1397 Conc..pdf', 'a12404f721b661d915164eb99808dd8415b407e8315d58b948a53577cd04ca8a', 308672, 'https://sutra.oslpr.org/SutraFilesGen/161970/PC1397 Conc..pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161970')
) v (code, chamber, title_es, event_on, storage_path, file_name, sha256, bytes, url, locator)
join public.measures m on m.code = v.code
join lateral (select s.id from public.sources s where s.url = v.url order by s.id limit 1) s on true
left join lateral (select rc.id from public.roll_calls rc join public.sources rs on rs.id = rc.source_id
                   where rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.event_on::date
                   order by (rs.url = v.url) desc, rc.id limit 1) rc on true
where not exists (select 1 from public.measure_documents d where d.storage_path = v.storage_path);

-- Los PDF de votación que ya estaban guardados se atan a su votación si no lo estaban
update public.measure_documents d set roll_call_id = rc.id
from public.roll_calls rc join public.sources s on s.id = rc.source_id
where d.doc_type = 'vote' and d.roll_call_id is null and rc.measure_id = d.measure_id and rc.voted_on = d.event_on
  and s.url = (select s2.url from public.sources s2 where s2.id = d.source_id);

-- Autores y coautores (SUTRA) de 4 leyes: 4 nuevas y 0 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-08'
from (values
  ('Autores de la Ley 246-2026 (P. de la C. 871) — SUTRA', 'https://sutra.oslpr.org/medidas/158715'),
  ('Autores de la Ley 247-2026 (P. de la C. 1298) — SUTRA', 'https://sutra.oslpr.org/medidas/161446'),
  ('Autores de la Ley 248-2026 (P. de la C. 1393) — SUTRA', 'https://sutra.oslpr.org/medidas/161966'),
  ('Autores de la Ley 249-2026 (P. de la C. 1397) — SUTRA', 'https://sutra.oslpr.org/medidas/161970')
) v (title, url)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

-- Medidas de administración (cabecera de la ficha)
update public.measures m set admin_code = v.admin_code, admin_bill = (v.admin_code is not null)
from (values
  ('P. de la C. 871', 'A-074'),
  ('P. de la C. 1298', 'A-120'),
  ('P. de la C. 1393', 'A-146'),
  ('P. de la C. 1397', 'A-150')
) v (code, admin_code)
where m.code = v.code and (m.admin_code is distinct from v.admin_code or m.admin_bill is distinct from (v.admin_code is not null));

-- Un autor que la ficha ya no lista se quita de esa medida
delete from public.measure_sponsors ms
using public.measures m
where ms.measure_id = m.id and m.code in ('P. de la C. 871', 'P. de la C. 1298', 'P. de la C. 1393', 'P. de la C. 1397')
  and not exists (select 1 from (values
  ('P. de la C. 871', 'M-969'),
  ('P. de la C. 871', 'M-976'),
  ('P. de la C. 1298', 'M-969'),
  ('P. de la C. 1298', 'M-976'),
  ('P. de la C. 1393', 'M-969'),
  ('P. de la C. 1393', 'M-976'),
  ('P. de la C. 1397', 'M-969'),
  ('P. de la C. 1397', 'M-976')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. de la C. 871', 'https://sutra.oslpr.org/medidas/158715', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 871', 'https://sutra.oslpr.org/medidas/158715', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1298', 'https://sutra.oslpr.org/medidas/161446', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1298', 'https://sutra.oslpr.org/medidas/161446', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1393', 'https://sutra.oslpr.org/medidas/161966', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1393', 'https://sutra.oslpr.org/medidas/161966', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1397', 'https://sutra.oslpr.org/medidas/161970', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1397', 'https://sutra.oslpr.org/medidas/161970', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Medidas de los senadores (SUTRA): 0 nuevas y 5 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-08'
from (values
  ('Ficha de la medida P. del S. 1525 — SUTRA', 'https://sutra.oslpr.org/medidas/162576'),
  ('Ficha de la medida P. del S. 1497 — SUTRA', 'https://sutra.oslpr.org/medidas/162378'),
  ('Ficha de la medida R. del S. 482 — SUTRA', 'https://sutra.oslpr.org/medidas/160930'),
  ('Ficha de la medida R. del S. 201 — SUTRA', 'https://sutra.oslpr.org/medidas/155981'),
  ('Ficha de la medida R. del S. 107 — SUTRA', 'https://sutra.oslpr.org/medidas/154207')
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
  ('P. del S. 1525', 'senate', 'Para enmendar la Ley Núm. 45 de 18 de abril de 1935, según enmendada, conocida como la “Ley del Sistema de Compensaciones por Accidentes del Trabajo”, a los fines de aumentar de doce mil dólares ($12,000) a veinte mil dólares ($20,000) el límite máximo agregado de compensación por incapacidad parcial permanente; disponer expresamente que los honorarios de abogado fijados por la Comisión Industrial o por un tribunal, conforme al Artículo 33 de dicha Ley, son una obligación independiente, con cargo al Fondo del Seguro del Estado, y no estarán sujetos, reducidos, denegados ni condicionados por el límite máximo de compensación por incapacidad parcial permanente; requerir la interpretación armoniosa de los reglamentos aplicables; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162576', 162576, 'Proyecto del Senado', '2026-10-14', 'comision', '2026-10-15', 'Vista Pública: Salón María Martínez de Pérez Almiroty', '2026-12-21', 5, null, null),
  ('P. del S. 1497', 'senate', 'Para establecer, por un término de noventa (90) días, un Plan Especial de Incentivos para el Pago de Deudas por concepto de contribuciones sobre la propiedad mueble e inmueble impuestas al amparo del Libro VII de la Ley 107-2020, según enmendada, conocida como el “Código Municipal de Puerto Rico”; disponer el relevo del pago de intereses, recargos y penalidades acumulados sobre las contribuciones elegibles; establecer las condiciones, limitaciones y exclusiones aplicables; disponer las obligaciones del Centro de Recaudación de Ingresos Municipales para la implantación del Plan; establecer el tratamiento de deudas sujetas a procedimientos administrativos, judiciales o planes de pago; y para otros fines relacionados. Por Petición:', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162378', 162378, 'Proyecto del Senado', '2026-09-29', 'comision', '2026-10-01', 'Vista Pública: Salón Miguel Angel García Méndez', '2026-12-07', 4, null, null),
  ('R. del S. 482', 'senate', 'Para ordenar a la Comisión de Juventud, Recreación y Deportes del Senado de Puerto Rico a realizar una investigación exhaustiva sobre el uso, manejo, distribución y suficiencia de los fondos asignados al Programa de Educación Física adscrito al Departamento de Educación de Puerto Rico; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/160930', 160930, 'Resolución del Senado', '2026-04-13', 'aprobada_senado', '2026-05-11', 'Texto de Aprobación Final en Senado', '2026-11-12', 14, null, null),
  ('R. del S. 201', 'senate', '“Para ordenar a las comisiones de Turismo, Recursos Naturales y Ambientales; y de Panificación, Permisos, Infraestructura y Urbanismo del Senado de Puerto Rico realizar una investigación exhaustiva sobre la posible disposición inadecuada de vehículos de motor, maquinaria pesada y equipo adquirido con fondos públicos o federales por parte del Municipio de Villalba, particularmente aquellos encontrados enterrados en los predios del Departamento de Obras Públicas Municipal; sobre el cumplimiento con los protocolos establecidos para la baja y disposición final de estos activos, en coordinación con el Departamento de Transportación y Obras Públicas y el Departamento de Recursos Naturales y Ambientales; y para otros fines relacionados.”', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/155981', 155981, 'Resolución del Senado', '2025-05-19', 'aprobada_senado', '2026-06-08', 'Texto de Aprobación Final en Senado', '2026-11-17', 13, null, null),
  ('R. del S. 107', 'senate', 'Para ordenar a la Comisión de Salud del Senado de Puerto Rico, realizar una investigación sobre todo asunto relacionado con la elaboración e implantación de la política pública de todos los servicios públicos y privados que inciden sobre la salud; los servicios médicos-hospitalarios y ambulatorios; los planes médicos (incluyendo privados y el Plan de Salud del Gobierno de Puerto Rico); las agencias y/o instrumentalidades que recopilan estadísticas vitales y aquellas instituciones que realizan investigaciones y desarrollos de nuevas tecnologías en el campo de la salud, medicamentos y artefactos prostéticos, así como su fabricación, distribución y venta; las facilidades físicas, médicas, equipo paramédico, la administración, implantación y gerencia de cualquier modificación de carácter general de los sistemas de salud, la salud mental, la reglamentación, los profesionales de salud, profesionales de diagnóstico y tratamiento, los servicios que combaten el alcoholismo y la drogadicción, la nutrición y la salud en general; así como los funcionarios responsables de ejecutar dichas gestiones, tomar decisiones dentro de la agencia, departamento, instrumentalidad y/o municipios y el alcance de las facultades inherentes a sus puestos.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/154207', 154207, 'Resolución del Senado', '2025-03-13', 'aprobada_senado', '2025-03-19', 'Vista Pública: Salón María Martínez de Pérez Almiroty', '2026-12-14', 21, null, null)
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
  'P. del S. 1525', 'P. del S. 1497', 'R. del S. 482', 'R. del S. 201', 'R. del S. 107')
  and not exists (select 1 from (values
  ('P. del S. 1525', 'M-906'),
  ('P. del S. 1497', 'M-909'),
  ('R. del S. 482', 'M-915'),
  ('R. del S. 201', 'M-903'),
  ('R. del S. 107', 'M-906')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 1525', 'https://sutra.oslpr.org/medidas/162576', 1, 'author', 'Juan Oscar Morales Rodríguez', false, 'senate', 'PNP', 'Juan O. Morales Rodríguez', 'Senador Distrito I (San Juan), PNP', 'M-906'),
  ('P. del S. 1497', 'https://sutra.oslpr.org/medidas/162378', 1, 'author', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('R. del S. 482', 'https://sutra.oslpr.org/medidas/160930', 1, 'author', 'Rafael Santos Ortiz', false, 'senate', 'PNP', 'Rafael Santos Ortiz', 'Senador Distrito VI (Guayama), PNP', 'M-915'),
  ('R. del S. 201', 'https://sutra.oslpr.org/medidas/155981', 1, 'author', 'Roxanna I. Soto Aguilú', false, 'senate', 'PNP', 'Roxanna I. Soto Aguilú', 'Senador por Acumulación, PNP', 'M-903'),
  ('R. del S. 107', 'https://sutra.oslpr.org/medidas/154207', 1, 'author', 'Juan Oscar Morales Rodríguez', false, 'senate', 'PNP', 'Juan O. Morales Rodríguez', 'Senador Distrito I (San Juan), PNP', 'M-906')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Medidas de los representantes (SUTRA): 0 nuevas y 23 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-08'
from (values
  ('Ficha de la medida R. C. de la C. 432 — SUTRA', 'https://sutra.oslpr.org/medidas/162982'),
  ('Ficha de la medida R. C. de la C. 431 — SUTRA', 'https://sutra.oslpr.org/medidas/162979'),
  ('Ficha de la medida R. C. de la C. 396 — SUTRA', 'https://sutra.oslpr.org/medidas/162078'),
  ('Ficha de la medida P. de la C. 1397 — SUTRA', 'https://sutra.oslpr.org/medidas/161970'),
  ('Ficha de la medida P. de la C. 1393 — SUTRA', 'https://sutra.oslpr.org/medidas/161966'),
  ('Ficha de la medida P. de la C. 1298 — SUTRA', 'https://sutra.oslpr.org/medidas/161446'),
  ('Ficha de la medida R. C. de la C. 336 — SUTRA', 'https://sutra.oslpr.org/medidas/160987'),
  ('Ficha de la medida P. de la C. 1209 — SUTRA', 'https://sutra.oslpr.org/medidas/160899'),
  ('Ficha de la medida R. C. de la C. 326 — SUTRA', 'https://sutra.oslpr.org/medidas/160817'),
  ('Ficha de la medida R. C. de la C. 325 — SUTRA', 'https://sutra.oslpr.org/medidas/160816'),
  ('Ficha de la medida P. de la C. 1190 — SUTRA', 'https://sutra.oslpr.org/medidas/160735'),
  ('Ficha de la medida R. C. de la C. 274 — SUTRA', 'https://sutra.oslpr.org/medidas/160259'),
  ('Ficha de la medida R. C. de la C. 273 — SUTRA', 'https://sutra.oslpr.org/medidas/160258'),
  ('Ficha de la medida R. C. de la C. 271 — SUTRA', 'https://sutra.oslpr.org/medidas/160256'),
  ('Ficha de la medida P. de la C. 1092 — SUTRA', 'https://sutra.oslpr.org/medidas/160250'),
  ('Ficha de la medida P. de la C. 871 — SUTRA', 'https://sutra.oslpr.org/medidas/158715'),
  ('Ficha de la medida P. de la C. 844 — SUTRA', 'https://sutra.oslpr.org/medidas/158406'),
  ('Ficha de la medida P. de la C. 822 — SUTRA', 'https://sutra.oslpr.org/medidas/158163'),
  ('Ficha de la medida P. de la C. 707 — SUTRA', 'https://sutra.oslpr.org/medidas/156404'),
  ('Ficha de la medida R. C. de la C. 130 — SUTRA', 'https://sutra.oslpr.org/medidas/155743'),
  ('Ficha de la medida R. de la C. 122 — SUTRA', 'https://sutra.oslpr.org/medidas/153533'),
  ('Ficha de la medida P. de la C. 245 — SUTRA', 'https://sutra.oslpr.org/medidas/153125'),
  ('Ficha de la medida P. de la C. 164 — SUTRA', 'https://sutra.oslpr.org/medidas/152806')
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
  ('R. C. de la C. 432', 'house', 'Para asignar a los municipios, la cantidad de cuatro millones ciento trece mil ochocientos ochenta y nueve con cincuenta y un centavos (4,113,889.51) provenientes de los ingresos generados según se dispone en la Sección 29, Inciso b, de la Ley Núm. 11 de 22 de agosto de 1933, según enmendada, conocida como “Ley de Máquinas de Juegos Azar” a ser transferidos para llevar a cabo los propósitos que se describen en la Sección 1 de esta Resolución Conjunta; para autorizar la contratación de tales obras; autorizar el traspaso de fondos; autorizar el pareo de los fondos reasignados; y para otros fines.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/162982', 162982, 'Resolución Conjunta de la Cámara', '2026-11-12', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 27, null, null),
  ('R. C. de la C. 431', 'house', 'Para reasignar a la Comisión Especial Conjunta de Fondos Legislativos para Impacto Comunitario la cantidad de un millón de dólares ($1,000,000.00) provenientes de la Resolución Conjunta 30-2025, para proveer asignaciones a entidades e instituciones semipúblicas, públicas y privadas cuyas actividades o servicios propendan al desarrollo de programas y bienestar social, de la salud, educación, cultura, y a mejorar la calidad de vida de los puertorriqueños; los beneficiarios de los fondos aquí asignados deberán cumplir con los requisitos establecidos en la Ley 20-2015, de la Comisión Especial Conjunta de Fondos Legislativos para Impacto Comunitario; autorizar el pareo de los fondos asignados; y para otros fines relacionados.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/162979', 162979, 'Resolución Conjunta de la Cámara', '2026-11-12', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 26, null, null),
  ('R. C. de la C. 396', 'house', 'Para denominar con el nombre de “Héctor Hernán (Don Nando) López Rodríguez” la carretera PR-809, en toda su extensión dentro de la jurisdicción del Municipio de Naranjito, en reconocimiento a su extraordinaria aportación a la gastronomía puertorriqueña, la preservación de las tradiciones de la montaña, la agricultura, el desarrollo económico local y la promoción del Municipio de Naranjito como destino gastronómico y cultural; autorizar la instalación de rótulos; autorizar el pareo de fondos; y para otros fines relacionados. Por Petición: Hon. Orlando Ortiz Chevres', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/162078', 162078, 'Resolución Conjunta de la Cámara', '2026-09-01', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 22, null, null),
  ('P. de la C. 1397', 'house', 'Para enmendar la Regla 37.2 de las Reglas de Procedimiento Civil para eliminar el inciso (q) y renumerar los incisos, (r ) y (s) como incisos (q) y (r), para enmendar la Regla 37.5 de las Reglas de Procedimiento Civil para eliminar el inciso (a) y renumerar los incisos (b) y (c) como incisos (a) y (b), y para enmendar la Regla 37.6 de las Reglas de Procedimiento Civil para disponer que la celebración de una conferencia para considerar la transacción del caso debe ser celebrada por un juez distinto al que habrá de celebrar el juicio en su fondo, y para otros fines relacionados.', 'Ley 249-2026', 'Law 249-2026', 'A-150', 'https://sutra.oslpr.org/medidas/161970', 161970, 'Proyecto de la Cámara', '2026-08-19', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 23, null, null),
  ('P. de la C. 1393', 'house', 'Para enmendar la Regla 60 de las Reglas de Procedimiento Civil de Puerto Rico de 2009, según enmendadas, a los fines de establecer que la devolución al remitente de una notificación-citación enviada por correo certificado, aun cuando contenga una marca o anotación postal de “Refused”, “Rechazada”, “No aceptada” o expresión análoga, no constituye diligenciamiento válido, no acredita que la parte demandada conoció la demanda o el señalamiento, no confiere jurisdicción sobre su persona y no podrá servir de fundamento para anotarle la rebeldía ni dictar sentencia en su contra; aclarar que ninguna presunción probatoria sobre el recibo de correspondencia podrá suplir el diligenciamiento requerido; disponer las alternativas procesales disponibles a la parte demandante, incluida la entrega personal, la conversión al procedimiento ordinario y, cuando proceda, el emplazamiento por edicto; salvaguardar el debido proceso de ley; y para otros fines relacionados.', 'Ley 248-2026', 'Law 248-2026', 'A-146', 'https://sutra.oslpr.org/medidas/161966', 161966, 'Proyecto de la Cámara', '2026-08-19', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 23, null, null),
  ('P. de la C. 1298', 'house', 'Para enmendar el sub inciso (5) del inciso (C) de la Sección 5 de la Ley Núm. 221 de 15 de mayo de 1948, según enmendada, mejor conocida como “Ley de Juegos de Azar y Autorización de Máquinas Tragamonedas en los Casinos”, a los fines de aumentar la asignación de fondos recurrentes destinados a la celebración de eventos hípicos en Puerto Rico con el objetivo fomentar el turismo ecuestre e hípico; consolidar a Puerto Rico como sede de eventos hípicos de prestigio internacional; y para otros fines relacionados.', 'Ley 247-2026', 'Law 247-2026', 'A-120', 'https://sutra.oslpr.org/medidas/161446', 161446, 'Proyecto de la Cámara', '2026-06-04', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 28, null, null),
  ('R. C. de la C. 336', 'house', 'Para designar con el nombre de Rafael E. Santiago Ocasio, el cuartel del Negociado de la Policía del Precinto de Mameyes, ubicado en el Municipio de Utuado.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160987', 160987, 'Resolución Conjunta de la Cámara', '2026-04-16', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 24, null, null),
  ('P. de la C. 1209', 'house', 'Para enmendar el Artículo 1.037 de Ley Núm. 107 de 13 de agosto de 2020, según enmendada, conocida como, “Código Municipal de Puerto Rico”, a los fines de establecer que las sesiones y procedimientos legislativos de las Legislaturas Municipales sean transmitidas digitalmente en el internet, y para otros fines relacionados.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160899', 160899, 'Proyecto de la Cámara', '2026-04-07', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 33, null, null),
  ('R. C. de la C. 326', 'house', 'Para ordenar a la Departamento de Agricultura y a la Junta de Planificación de Puerto Rico de acuerdo con lo establecido a liberar de las restricciones y condiciones sobre preservación e indivisión previamente impuestas y anotadas según dispuesto en la Ley Núm. 107 de 3 de julio de 1974, según enmendada, del predio de terreno marcado con el número Diez (10) en el Plano de Subdivisión de la finca “Vega Redonda”, según consta en la Escritura Número Treinta y Tres (33), otorgada en San Juan, Puerto Rico, el 24 de junio de 1981 ante el Notario Público Rafael Pérez Fussa, sobre la Finca Número Seis Mil Seiscientos Cincuenta y Nueve (6,659) inscrita al Folio Número Doscientos Ochenta y Cuatro (284) Tomo Noventa y Tres (93) de Comerío, en el Registro de la Propiedad de Barranquitas, Inscripción Primera e inscrita a favor de Don Pedro Reyes Alicea y Jesusa Ríos Ortiz, ambos fallecidos Por Petición:', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160817', 160817, 'Resolución Conjunta de la Cámara', '2026-03-25', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 34, null, null),
  ('R. C. de la C. 325', 'house', 'Para ordenar a la Departamento de Agricultura y a la Junta de Planificación de Puerto Rico de acuerdo con lo establecido a liberar de las restricciones y condiciones sobre preservación e indivisión previamente impuestas y anotadas según dispuesto en la Ley Núm. 107 de 3 de julio de 1974, según enmendada, del predio de terreno marcado con el número diecinueve (19) en el Plano de Subdivisión de la finca “Vega Redonda”, según consta en la Certificación de Titulo con Restricciones, otorgada en San Juan, Puerto Rico, el 30 de abril de 1993, ante el Director Ejecutivo del Departamento de Agricultura, José Galarza Custodio sobre la Finca Número Ocho Mil Doscientos Catorce (8,214), inscrita al Folio Número Cincuenta y Cuatro (54) del Tomo Ciento Veintisiete (127) de Comerío, en el Registro de la Propiedad de Barranquitas, Inscripción Primera e inscrita a favor de Doña Ramona Bermúdez Cruz, fallecida. Por Petición:', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160816', 160816, 'Resolución Conjunta de la Cámara', '2026-03-25', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 32, null, null),
  ('P. de la C. 1190', 'house', 'Para enmendar el Artículo 1 de la Ley Núm. 107 del 28 de agosto de 1997, conocida como la “Ley de las Licencias y Certificados en Ambos Idiomas Oficiales”, a los fines de ordenar al Departamento de Transportación y Obras Públicas a tomar las medidas necesarias para que se emitan los títulos de propiedad y licencias de vehículos de motor en español e inglés simultáneamente en un mismo documento, conforme a la política pública establecida en la Ley Núm. 1 de 28 de enero de 1993, conocida como “Ley de los Idiomas Oficiales del Gobierno de Puerto Rico”; y para otros fines relacionados.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160735', 160735, 'Proyecto de la Cámara', '2026-03-17', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 24, null, null),
  ('R. C. de la C. 274', 'house', 'Para ordenar a la Departamento de Agricultura y a la Junta de Planificación de Puerto Rico de acuerdo con lo establecido a liberar de las restricciones y condiciones sobre preservación e indivisión previamente impuestas y anotadas según dispuesto en la Ley Núm. 107 de 3 de julio de 1974, según enmendada, del predio de terreno marcado con el número trece (13) en el Plano de Subdivisión de la finca “Vega Redonda”, según consta en la Escritura de Compraventa con Restricciones Número Setenta y Nueve (79), otorgada en el Municipio de San Juan, Puerto Rico, el 15 de noviembre de 1979, sobre la Finca Número Seis Mil Cuatrocientos Noventa y Seis (6,496), inscrita al Folio Número Ciento Cuarenta y Nueve (149) del Tomo Noventa y Uno (91) de Comerío, en el Registro de la Propiedad de Barranquitas, Inscripción Primera e inscrita a favor de don Ramon Febo Rodríguez, también conocido como Ramon Febus Rodríguez y doña Rosenda Burgos Ortiz, ambos fenecidos', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160259', 160259, 'Resolución Conjunta de la Cámara', '2026-01-29', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 31, null, null),
  ('R. C. de la C. 273', 'house', 'Para ordenar a la Departamento de Agricultura y a la Junta de Planificación de Puerto Rico de acuerdo con lo establecido a liberar de las restricciones y condiciones sobre preservación e indivisión previamente impuestas y anotadas según dispuesto en la Ley Núm. 107 de 3 de julio de 1974, según enmendada, del predio de terreno marcado con el número dieciocho (18) en el Plano de Subdivisión de la finca “Vega Redonda”, según consta en la Escritura de Compraventa con Restricciones Número 83, otorgada en San Juan, Puerto Rico, el 15 de noviembre de 1979, ante el Notario Público Bolívar Ramos Rivera, sobre la Finca Número Seis Mil Quinientos (6,500), inscrita al Folio Número Ciento Setenta y Ocho (178) del Tomo Ciento Sesenta y Uno (161) de Comerío, en el Registro de la Propiedad de Barranquitas, Inscripción Primera e inscrita a favor de Don Ramón Alvelo Torres y Doña Sofía Rolón Fontánez, ambos fallecidos.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160258', 160258, 'Resolución Conjunta de la Cámara', '2026-01-29', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 31, null, null),
  ('R. C. de la C. 271', 'house', 'Para ordenar a la Departamento de Agricultura y a la Junta de Planificación de Puerto Rico de acuerdo con lo establecido a liberar de las restricciones y condiciones sobre preservación e indivisión previamente impuestas y anotadas según dispuesto en la Ley Núm. 107 de 3 de julio de 1974, según enmendada, del predio de terreno marcado con el número diecisiete (17) en el Plano de Subdivisión de la finca “Vega Redonda”, según consta en la Escritura de Compraventa con Restricciones Número Diecinueve (19), otorgada en el Municipio de San Juan, Puerto Rico, el nueve (9) de junio de 1988, sobre la Finca Número Siete Mil Seiscientos Treinta y Seis (7,636), inscrita al Folio Número Noventa y Tres (93) del Tomo Ciento Trece (113) de Comerío, en el Registro de la Propiedad de Barranquitas, Inscripción Primera e inscrita a favor de Don Cruz Sierra Gonzalez, fallecido y su viuda Doña Armanda Méndez Rodríguez, de 100 años de edad.” Por Petición:', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/160256', 160256, 'Resolución Conjunta de la Cámara', '2026-01-29', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 31, null, null),
  ('P. de la C. 1092', 'house', 'Para enmendar los Artículos 1.2, 1.4 y 2.3 de la “Ley de Política Pública de Diversificación Energética por Medio de la Energía Renovable Sostenible y Alterna en Puerto Rico”, Ley 82-2010, según enmendada,; a los fines de actualizar la Declaración de Política Pública para reforzar la diversificación energética y la reducción de emisiones; añadir definiciones relativas a los Reactores Modulares Pequeños (SMR, por sus siglas en inglés) y promover la investigación sobre su posible implementación en Puerto Rico; ordenar a la Universidad de Puerto Rico a desarrollar currículos académicos y programas de investigación enfocados en alternativas energéticas modernas y de menor impacto ambiental, así como a diseñar y ejecutar programas educativos comunitarios sobre fuentes de energía limpias; y para otros fines relacionados.', 'Aprobada por ambos cuerpos', 'Passed both chambers', null, 'https://sutra.oslpr.org/medidas/160250', 160250, 'Proyecto de la Cámara', '2026-01-29', 'aprobada_ambos', '2026-11-12', 'Firmado por el Presidente del Senado', '2026-12-04', 32, null, null),
  ('P. de la C. 871', 'house', 'Para enmendar los Artículos 1, 4 y 7 de la Ley 266-2004, según enmendada, a los fines de aclarar los días de la semana y el horario en que se pueden realizar excarcelaciones a las personas convictas por delitos de abuso sexual y abuso contra menores, establecer que el plazo de notificación será dentro de las veinticuatro (24) horas laborables de la excarcelación, ordenar agilizar los procesos a través del Sistema de Información de Justicia Criminal, realizar enmiendas técnicas al estatuto; establecer obligaciones adicionales para el Departamento de Justicia; y para otros fines relacionados.', 'Ley 246-2026', 'Law 246-2026', 'A-074', 'https://sutra.oslpr.org/medidas/158715', 158715, 'Proyecto de la Cámara', '2025-09-23', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 25, null, null),
  ('P. de la C. 844', 'house', 'Para enmendar el Artículo 1 de la Ley 154-2000, según enmendada, conocida como “Ley para conceder una licencia a los empleados públicos para donar sangre”; enmendar el inciso 7-d del Artículo 2.04 de la Ley 26-2017, según enmendada, conocida como “Ley de Cumplimiento con el Plan Fiscal”; y enmendar la Sección 9.1(6)(b)(6) de la Ley 8-2017, según enmendada, conocida como la “Ley para la Administración y Transformación de los Recursos Humanos en el Gobierno de Puerto Rico”; a los fines de aumentar a ocho (8) horas al año la licencia con paga por el tiempo incurrido en la donación de sangre o en la inscripción como donante de médula ósea; y para otros fines relacionados. Por Petición: del Banco de Sangre de Puerto Rico en Centro Médico', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/158406', 158406, 'Proyecto de la Cámara', '2025-09-10', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 22, null, null),
  ('P. de la C. 822', 'house', 'Para crear la Compañía de Turismo de Puerto Rico como una Corporación Pública del Gobierno de Puerto Rico; establecer las funciones generales de la Corporación y las facultades y funciones del Director Ejecutivo; establecer las divisiones operacionales de la Compañía; disponer para la administración de personal; proveer para la transferencia de programas adscritos a la Compañía; establecer disposiciones generales; proveer para la integración de funciones; transferir fondos para los gastos de organización y funcionamiento; establecer la vigencia y disposiciones de medidas transitorias necesarias para la creación; enmendar el Artículo 5 del Plan de Reorganización 4-1994; enmendar los Artículos 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 46, 48, 49, 50, 51, 52, 53, 54, 55, 60 y 61 de la Ley 272-2003, según enmendada, conocida como “Ley de Impuesto sobre el Canon por Ocupación de Habitación del Estado Libre Asociado de Puerto Rico”; enmendar las Secciones 1020.01, 1020.05, 2051.01, y 2052.02 de la Ley 60-2019, según enmendada, conocida como “Código de Incentivos de Puerto Rico”; enmendar los Artículo 2.01 de la Ley 351-2000, según enmendada, conocida como “Ley del Distrito del Centro de Convenciones de Puerto Rico”; enmendar el Artículo 3 de la Ley Núm. 125-2016, conocida como la “Ley de Regionalización Turística de Puerto Rico”; enmendar el inciso (p) del Artículo 4 de la Ley Núm. 73-2019, según enmendada, conocida como la “Ley de la Administración de Servicios Generales para la Centralización de las Compras del Gobierno de Puerto Rico de 2019”; derogar las leyes Núm. 10 de 18 de junio de 1970, según enmendada, conocida como la “Ley de la Oficina de Turismo del Departamento de Desarrollo Económico y Comercio del Gobierno de Puerto Rico”, Núm. 158-2005, según enmendada, conocida como “Ley del Destino Turístico Porta del Sol-Puerto Rico”, y Núm. 54-2009, según enmendada, conocida como “Ley del Distrito Especial Turístico de la Montaña”; y para otros fines relacionados.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/158163', 158163, 'Proyecto de la Cámara', '2025-08-26', 'gobernador', '2026-10-05', 'Enviado a la Gobernadora', '2026-12-07', 52, null, null),
  ('P. de la C. 707', 'house', 'Para enmendar los Artículos 1, 2, y 3 de la Ley Núm. 212-2008, a los fines de añadir la definición de “co-morbilidad”; atemperar las disposiciones de la Ley 212-2008 a la Declaración Conjunta 2022 de la Sociedad Estadounidense de Cirugía Metabólica y Bariátrica (“ASMBS” por sus siglas en inglés) y Federación Internacional para la Cirugía de la Obesidad y los Trastornos Metabólicos (“IFSO” por sus siglas en inglés) relacionadas con las recomendaciones clínicas y cubierta de beneficios para que un individuo pueda cualificar para tratamiento de su condición de obesidad mórbida y el síndrome metabólico a través de un procedimiento de cirugía bariátrica según se establece en dicha legislación, que no sean incompatibles con los parámetros establecidos por el gobierno federal para el Programa Medicaid; disponer que el paciente no necesitará de un referido médico por parte de su médico primario para poder acceder al médico especialista en medicina bariátrica o en cirugía bariátrica; establecer que las póliza de seguros cobijadas al amparo de esta Ley tendrán requisitos uniformes; prohibir que las organizaciones de seguros de salud o demás entidades mencionadas en esta Ley impongan consultas previas con profesionales de la salud que no sean los recomendados por el médico especialista en medicina bariátrica o en cirugía bariátrica al momento de solicitar dicha preautorización, como prerequisito para brindar al paciente asegurado la preautorización establecida al amparo de esta Ley; establecer que el médico especialista en medicina bariátrica o en cirugía bariátrica determinará aquellos Por Petición: Sociedad Americana de Cirugía Metabólica y Bariátrica ASMBS – Capítulo de Puerto Rico y del Grupo de Pacientes Bariátricos un Nuevo Amanecer', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/156404', 156404, 'Proyecto de la Cámara', '2025-06-06', 'gobernador', '2026-10-19', 'Enviado a la Gobernadora', '2026-12-07', 45, null, null),
  ('R. C. de la C. 130', 'house', 'Para ordenar a la Departamento de Agricultura y a la Junta de Planificación de Puerto Rico de acuerdo con lo establecido a liberar de las restricciones y condiciones sobre preservación e indivisión previamente impuestas y anotadas según dispuesto en la Ley Núm. 107 de 3 de julio de 1974, según enmendada, del predio de terreno marcado con el número veinticuatro (24) en el Plano de Subdivisión de la finca “Vega Redonda”, según consta en la Escritura de Compraventa con Restricciones Número Catorce (14), otorgada en el Municipio de San Juan el 2 de febrero de 1979, sobre la Finca Número Siete Mil Sesenta y Nueve (7069), inscrita al Folio Número Ciento Cuarenta y Cuatro (144) del Tomo Ciento Uno (101) de Comerío, Registro de la Propiedad de Barranquitas, Inscripción Primera e inscrita a favor de don Enrique Matos Ortiz y doña Hipólita Reyes González, ambos fenecidos. Por Petición:', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/155743', 155743, 'Resolución Conjunta de la Cámara', '2025-05-12', 'gobernador', '2026-10-05', 'Enviado a la Gobernadora', '2026-12-07', 36, null, null),
  ('R. de la C. 122', 'house', 'Para ordenar a la Comisión de Educación de la Cámara de Representantes de Puerto Rico realizar una investigación sobre todo asunto relacionado con la orientación, objetivos y métodos del sistema público de enseñanza; la reglamentación, supervisión y acreditación de los servicios educativos de escuelas e instituciones privadas; la educación, orientación y rehabilitación vocacional; la difusión de la educación y la cultura; los servicios, becas y ayudas a estudiantes; la reglamentación, acreditación y creación de condiciones que inspiren y mejoren al maestro y el desarrollo de servicios complementarios a la instrucción para su mayor efectividad; la dirección, administración, investigación y enseñanza universitaria incluyendo facilidades y equipo; y las organizaciones sin fines de lucro, incluyendo las que manejan el conocimiento tales como las universidades, instituciones que viabilizan las contribuciones del sector privado; así como sobre todos los asuntos relacionadas a los programas educativos y servicios para la población de educación especial y con diversidad funcional; y la implantación de la política pública que garantice la prestación de servicios, educación especializada, terapias, rehabilitación vocacional y todo esfuerzo para que esta población pueda encaminarse a una vida independiente.', 'Aprobada por la Cámara', 'Passed the House', null, 'https://sutra.oslpr.org/medidas/153533', 153533, 'Resolución de la Cámara', '2025-02-03', 'aprobada_camara', '2025-03-17', 'Vista Pública: Salón de Audiencias #1', '2026-12-08', 24, null, null),
  ('P. de la C. 245', 'house', 'Para enmendar el Artículo 37 del Código Político de 1902, según enmendado, a fin de disponer que las leyes aprobadas y firmadas por el Gobernador de Puerto Rico se enumeren de forma tal que contengan los dígitos correspondientes al número de la Ley aprobada seguido por un guión y los cuatro (4) dígitos que indiquen el año en que fue aprobada, el número respectivo a la ley será de forma consecutiva para cada año natural y disponer que toda referencia a una ley citada de conformidad con este Artículo se entiende que se refiere a la ley enmendada al momento de citarla, sin necesidad de incluir en la cita la frase “según enmendada”.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/153125', 153125, 'Proyecto de la Cámara', '2025-01-15', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 27, null, null),
  ('P. de la C. 164', 'house', 'Para crear la Ley de Protección de los Deportes Femeninos; disponer que todo equipo deportivo que pertenezca a una escuela pública o institución universitaria pública, o que perteneciendo a una escuela privada o institución universitaria privada compita contra estos, deberá ser expresamente designado en alguna de las siguientes categorías basadas en el sexo biológico de sus miembros: equipos compuestos exclusivamente por personas del sexo femenino, equipos compuestos exclusivamente por personas del sexo masculino o equipos mixtos; para definir los término deportista, equipo deportivo, escuela privada, escuela pública, universidad privada, universidad pública y sexo; para disponer la aplicabilidad de la ley a todas las escuelas e instituciones universitarias públicas y a aquellas escuelas e instituciones privadas cuyos equipos deportivos compiten con equipos deportivos pertenecientes a escuelas e instituciones universitarias públicas; para disponer que ninguna escuela o institución académica cubierta por esta Ley admitirá, como miembro de un equipo deportivo compuesto exclusivamente por personas del sexo femenino, a personas del sexo masculino; para disponer que cualquier controversia sobre el sexo de un estudiante deportista, que surja en virtud de lo exigido por esta Ley, será resuelta por la escuela o institución universitaria a la cual pertenece el estudiante; para establecer las causas de acción que podrán ser instadas al amparo de esta Ley; para establecer que ninguna entidad del gobierno, agencia acreditadora o de licenciamiento, o asociación u organización atlética, podrá atender quejas, abrir investigaciones, o tomar cualquier otra acción adversa contra una escuela o institución universitaria por mantener equipos deportivos separados para estudiantes del sexo femenino; para establecer un término prescriptivo de dos (2) años para cualquier causa de acción que surja al amparo de las disposiciones de esta Ley; y para otros fines relacionados.', 'Enviada al Ejecutivo', 'Sent to the governor', null, 'https://sutra.oslpr.org/medidas/152806', 152806, 'Proyecto de la Cámara', '2025-01-09', 'gobernador', '2026-12-07', 'Enviado a la Gobernadora', '2026-12-07', 27, null, null)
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
  'R. C. de la C. 432', 'R. C. de la C. 431', 'R. C. de la C. 396', 'P. de la C. 1397', 'P. de la C. 1393', 'P. de la C. 1298', 'R. C. de la C. 336', 'P. de la C. 1209', 'R. C. de la C. 326', 'R. C. de la C. 325', 'P. de la C. 1190', 'R. C. de la C. 274', 'R. C. de la C. 273', 'R. C. de la C. 271', 'P. de la C. 1092', 'P. de la C. 871', 'P. de la C. 844', 'P. de la C. 822', 'P. de la C. 707', 'R. C. de la C. 130', 'R. de la C. 122', 'P. de la C. 245', 'P. de la C. 164')
  and not exists (select 1 from (values
  ('R. C. de la C. 432', 'M-969'),
  ('R. C. de la C. 432', 'M-934'),
  ('R. C. de la C. 431', 'M-969'),
  ('R. C. de la C. 431', 'M-934'),
  ('R. C. de la C. 396', 'M-961'),
  ('P. de la C. 1397', 'M-969'),
  ('P. de la C. 1397', 'M-976'),
  ('P. de la C. 1393', 'M-969'),
  ('P. de la C. 1393', 'M-976'),
  ('P. de la C. 1298', 'M-969'),
  ('P. de la C. 1298', 'M-976'),
  ('R. C. de la C. 336', 'M-955'),
  ('P. de la C. 1209', 'M-948'),
  ('P. de la C. 1209', 'M-940'),
  ('P. de la C. 1209', 'M-953'),
  ('R. C. de la C. 326', 'M-961'),
  ('R. C. de la C. 325', 'M-961'),
  ('P. de la C. 1190', 'M-950'),
  ('R. C. de la C. 274', 'M-961'),
  ('R. C. de la C. 273', 'M-961'),
  ('R. C. de la C. 271', 'M-961'),
  ('P. de la C. 1092', 'M-930'),
  ('P. de la C. 1092', 'M-948'),
  ('P. de la C. 1092', 'M-939'),
  ('P. de la C. 1092', 'M-982'),
  ('P. de la C. 1092', 'M-932'),
  ('P. de la C. 1092', 'M-966'),
  ('P. de la C. 871', 'M-969'),
  ('P. de la C. 871', 'M-976'),
  ('P. de la C. 844', 'M-969'),
  ('P. de la C. 822', 'M-969'),
  ('P. de la C. 822', 'M-923'),
  ('P. de la C. 822', 'M-961'),
  ('P. de la C. 822', 'M-939'),
  ('P. de la C. 707', 'M-969'),
  ('R. C. de la C. 130', 'M-961'),
  ('R. de la C. 122', 'M-969'),
  ('R. de la C. 122', 'M-927'),
  ('P. de la C. 245', 'M-928'),
  ('P. de la C. 164', 'M-924'),
  ('P. de la C. 164', 'M-938'),
  ('P. de la C. 164', 'M-946'),
  ('P. de la C. 164', 'M-973'),
  ('P. de la C. 164', 'M-959'),
  ('P. de la C. 164', 'M-927'),
  ('P. de la C. 164', 'M-956'),
  ('P. de la C. 164', 'M-955')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. C. de la C. 432', 'https://sutra.oslpr.org/medidas/162982', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('R. C. de la C. 432', 'https://sutra.oslpr.org/medidas/162982', 2, 'author', 'Eddie Charbonier Chinea', false, 'house', 'PNP', 'Eddie Charbonier Chinea', 'Representante por Distrito 1, PNP', 'M-934'),
  ('R. C. de la C. 431', 'https://sutra.oslpr.org/medidas/162979', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('R. C. de la C. 431', 'https://sutra.oslpr.org/medidas/162979', 2, 'author', 'Eddie Charbonier Chinea', false, 'house', 'PNP', 'Eddie Charbonier Chinea', 'Representante por Distrito 1, PNP', 'M-934'),
  ('R. C. de la C. 396', 'https://sutra.oslpr.org/medidas/162078', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('P. de la C. 1397', 'https://sutra.oslpr.org/medidas/161970', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1397', 'https://sutra.oslpr.org/medidas/161970', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1393', 'https://sutra.oslpr.org/medidas/161966', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1393', 'https://sutra.oslpr.org/medidas/161966', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1298', 'https://sutra.oslpr.org/medidas/161446', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1298', 'https://sutra.oslpr.org/medidas/161446', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('R. C. de la C. 336', 'https://sutra.oslpr.org/medidas/160987', 1, 'author', 'Joe "Joito" Colón Rodríguez', false, 'house', 'PNP', 'Joe Colón Rodríguez', 'Representante por Distrito 22, PNP', 'M-955'),
  ('P. de la C. 1209', 'https://sutra.oslpr.org/medidas/160899', 1, 'author', 'Joel I. Franqui Atiles', false, 'house', 'PNP', 'Joel Franqui Atiles', 'Representante por Distrito 15, PNP', 'M-948'),
  ('P. de la C. 1209', 'https://sutra.oslpr.org/medidas/160899', 2, 'author', 'Luis Pérez Ortiz', false, 'house', 'PNP', 'Luis Pérez Ortiz', 'Representante por Distrito 7, PNP', 'M-940'),
  ('P. de la C. 1209', 'https://sutra.oslpr.org/medidas/160899', 3, 'coauthor', 'Emilio Carlo Acosta', false, 'house', 'PNP', 'Emilio Carlo Acosta', 'Representante por Distrito 20, PNP', 'M-953'),
  ('R. C. de la C. 326', 'https://sutra.oslpr.org/medidas/160817', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('R. C. de la C. 325', 'https://sutra.oslpr.org/medidas/160816', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('P. de la C. 1190', 'https://sutra.oslpr.org/medidas/160735', 1, 'author', 'Wilson J. Román López', false, 'house', 'PNP', 'Wilson J. Román López', 'Representante por Distrito 17, PNP', 'M-950'),
  ('R. C. de la C. 274', 'https://sutra.oslpr.org/medidas/160259', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('R. C. de la C. 273', 'https://sutra.oslpr.org/medidas/160258', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('R. C. de la C. 271', 'https://sutra.oslpr.org/medidas/160256', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('P. de la C. 1092', 'https://sutra.oslpr.org/medidas/160250', 1, 'author', 'Gabriel Rodríguez Aguiló', false, 'house', 'PNP', 'Gabriel Rodríguez Aguiló', 'Representante por Acumulación , PNP', 'M-930'),
  ('P. de la C. 1092', 'https://sutra.oslpr.org/medidas/160250', 2, 'author', 'Joel I. Franqui Atiles', false, 'house', 'PNP', 'Joel Franqui Atiles', 'Representante por Distrito 15, PNP', 'M-948'),
  ('P. de la C. 1092', 'https://sutra.oslpr.org/medidas/160250', 3, 'author', 'Ángel Morey Noble', false, 'house', 'PNP', 'Ángel Morey Noble', 'Representante por Distrito 6, PNP', 'M-939'),
  ('P. de la C. 1092', 'https://sutra.oslpr.org/medidas/160250', 4, 'coauthor', 'Roberto J. López Román', false, 'house', 'PNP', 'Roberto J. López Román', 'Representante por Distrito 31, PNP', 'M-982'),
  ('P. de la C. 1092', 'https://sutra.oslpr.org/medidas/160250', 5, 'coauthor', 'José F. Aponte Hernández', false, 'house', 'PNP', 'José F. Aponte Hernández', 'Representante por Acumulación , PNP', 'M-932'),
  ('P. de la C. 1092', 'https://sutra.oslpr.org/medidas/160250', 6, 'coauthor', 'Ángel R. Peña Ramírez', false, 'house', 'PNP', 'Ángel R. Peña Ramírez', 'Representante por Distrito 33, PNP', 'M-966'),
  ('P. de la C. 871', 'https://sutra.oslpr.org/medidas/158715', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 871', 'https://sutra.oslpr.org/medidas/158715', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 844', 'https://sutra.oslpr.org/medidas/158406', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 822', 'https://sutra.oslpr.org/medidas/158163', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 822', 'https://sutra.oslpr.org/medidas/158163', 2, 'author', 'José E. Torres Zamora', false, 'house', 'PNP', 'José E. Torres Zamora', 'Representante por Acumulación , PNP', 'M-923'),
  ('P. de la C. 822', 'https://sutra.oslpr.org/medidas/158163', 3, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('P. de la C. 822', 'https://sutra.oslpr.org/medidas/158163', 4, 'coauthor', 'Ángel Morey Noble', false, 'house', 'PNP', 'Ángel Morey Noble', 'Representante por Distrito 6, PNP', 'M-939'),
  ('P. de la C. 707', 'https://sutra.oslpr.org/medidas/156404', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('R. C. de la C. 130', 'https://sutra.oslpr.org/medidas/155743', 1, 'author', 'Axel "Chino" Roque Gracia', false, 'house', 'PNP', 'Axel Roque Gracia', 'Representante por Distrito 28, PNP', 'M-961'),
  ('R. de la C. 122', 'https://sutra.oslpr.org/medidas/153533', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('R. de la C. 122', 'https://sutra.oslpr.org/medidas/153533', 2, 'author', 'Tatiana Pérez Ramírez', false, 'house', 'PNP', 'Tatiana Pérez Ramírez', 'Representante por Acumulación , PNP', 'M-927'),
  ('P. de la C. 245', 'https://sutra.oslpr.org/medidas/153125', 1, 'author', 'José J. Pérez Cordero', false, 'house', 'PNP', 'José J. Pérez Cordero', 'Representante por Acumulación , PNP', 'M-928'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 1, 'author', 'Lisie J. Burgos Muñiz', false, 'house', 'PD', 'Lisie J. Burgos Muñiz', 'Representante por Acumulación , PD', 'M-924'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 2, 'coauthor', 'Jorge Navarro Suárez', false, 'house', 'PNP', 'Jorge Navarro Suárez', 'Representante por Distrito 5, PNP', 'M-938'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 3, 'coauthor', 'Jerry Nieves Rosario', false, 'house', 'PNP', 'Jerry Nieves Rosario', 'Representante por Distrito 13, PNP', 'M-946'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 4, 'coauthor', 'Sergio Estévez Vélez', false, 'house', 'PNP', 'Sergio E. Estévez Vélez', 'Representante por Distrito 40, PNP', 'M-973'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 5, 'coauthor', 'Luis "Josean" Jiménez Torres', false, 'house', 'PNP', 'Luis J. Jiménez Torres', 'Representante por Distrito 26, PNP', 'M-959'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 6, 'coauthor', 'Tatiana Pérez Ramírez', false, 'house', 'PNP', 'Tatiana Pérez Ramírez', 'Representante por Acumulación , PNP', 'M-927'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 7, 'coauthor', 'Ensol A. Rodríguez Torres', false, 'house', 'PNP', 'Ensol Rodríguez Torres', 'Representante por Distrito 23, PNP', 'M-956'),
  ('P. de la C. 164', 'https://sutra.oslpr.org/medidas/152806', 8, 'coauthor', 'Joe "Joito" Colón Rodríguez', false, 'house', 'PNP', 'Joe Colón Rodríguez', 'Representante por Distrito 22, PNP', 'M-955')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Calendario de la Cámara: 5 eventos nuevos o cambiados (consultado el 2026-12-08; data/fuentes/calendario-camara.json).
-- Cada evento lleva su página oficial como fuente.
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official', v.title, 'Cámara de Representantes de Puerto Rico', v.url, date '2026-12-08'
from (values
  ('https://www.camara.pr.gov/evento-detalle/?event_id=100704', 'Calendario legislativo de la Cámara, evento 100704 (2026-12-08)'),
  ('https://www.camara.pr.gov/evento-detalle/?event_id=100700', 'Calendario legislativo de la Cámara, evento 100700 (2026-12-08)'),
  ('https://www.camara.pr.gov/evento-detalle/?event_id=100701', 'Calendario legislativo de la Cámara, evento 100701 (2026-12-08)'),
  ('https://www.camara.pr.gov/evento-detalle/?event_id=100703', 'Calendario legislativo de la Cámara, evento 100703 (2026-12-09)'),
  ('https://www.camara.pr.gov/evento-detalle/?event_id=100702', 'Calendario legislativo de la Cámara, evento 100702 (2026-12-09)')
) v (url, title)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Cámara de Representantes de Puerto Rico');

insert into public.legislative_events (chamber, source_event_id, starts_on, starts_at, session_name, title, category,
                                       committee, place, chair, description, measure_codes, status, source_id)
select 'house', e.id, e.starts_on::date, e.starts_at::time, e.session_name, e.title, e.category,
       e.committee, e.place, e.chair, e.description, e.measure_codes, e.status,
       (select s.id from public.sources s where s.url = e.url and s.publisher = 'Cámara de Representantes de Puerto Rico' order by s.id limit 1)
from (values
  ('100704', 'https://www.camara.pr.gov/evento-detalle/?event_id=100704', '2026-12-08', '09:30', null, 'Vista Pública, R. de la C. 737 y R. de la C. 122', 'Vista Pública', 'Educacion', 'Audiencias 1', null, 'Representantes: Tatiana Pérez Ramírez, Odalys González González, Carmen Medina Calderón, Axel «Chino» Roque Gracia, Ángel Morey Noble, Wilson J. Román López, Luis ''Josean'' Jiménez Torres, Reinaldo ''Rey'' Figueroa, Nelie Lebrón Robles, Lisie J. Burgos Muñiz, Roberto López Román.', array['R. de la C. 737', 'R. de la C. 122']::text[], 'scheduled'),
  ('100700', 'https://www.camara.pr.gov/evento-detalle/?event_id=100700', '2026-12-08', '10:00', null, 'Vista Pública, R. de la C. 41', 'Vista Pública', 'Salud', 'Audiencias 6', null, 'Representantes: Adriana Gutiérrez Colón, Lisie J. Burgos Muñiz, José Hernández Concepción, Pedro J. ''Pelle'' Santiago Guzmán, Odalys González González, Omayra M. Martínez Vázquez, Fernando Sanabria Colón, Sol Y. Higgins Cuadrado, Wanda del Valle Correa, Gabriel Rodríguez Aguiló, María de Lourdes Ramos Rivera.', array['R. de la C. 41']::text[], 'scheduled'),
  ('100701', 'https://www.camara.pr.gov/evento-detalle/?event_id=100701', '2026-12-08', '10:00', null, 'Reunión Ejecutiva, R. de la C. 590', 'Reunión Ejecutiva', 'Asuntos Municipales', 'OFICINA DE LA COMISIÓN', null, 'Representantes: Luis Pérez Ortiz, Jorge Navarro Suárez, Félix Pacheco Burgos, Jerry Nieves Rosario, Axel «Chino» Roque Gracia, Sergio Estévez Vélez, Emilio Carlo Acosta, Edgar Robles Rivera, Domingo J. Torres García, Nelie Lebrón Robles, Lisie J. Burgos Muñiz.', array['R. de la C. 590']::text[], 'scheduled'),
  ('100703', 'https://www.camara.pr.gov/evento-detalle/?event_id=100703', '2026-12-09', '09:00', null, 'Vista Pública, P. de la C. 1467', 'Vista Pública', 'Gobierno', 'Audiencias 1', null, 'Representantes: Víctor L. Parés Otero, Luis Pérez Ortiz, Wilson J. Román López, José Hernández Concepción, Roberto López Román, José J. Pérez Cordero, María de Lourdes Ramos Rivera, Ricardo ''Chino'' Rey Ocasio Ramos, Ángel A. Fourquet Cordero, Adriana Gutiérrez Colón, Lisie J. Burgos Muñiz.', array['P. de la C. 1467']::text[], 'scheduled'),
  ('100702', 'https://www.camara.pr.gov/evento-detalle/?event_id=100702', '2026-12-09', '10:00', null, 'Reunión Ejecutiva, R. de la C. 398', 'Reunión Ejecutiva', 'Asuntos Municipales', 'OFICINA DE LA COMISIÓN', null, 'Representantes: Luis Pérez Ortiz, Jorge Navarro Suárez, Félix Pacheco Burgos, Jerry Nieves Rosario, Axel «Chino» Roque Gracia, Sergio Estévez Vélez, Emilio Carlo Acosta, Edgar Robles Rivera, Domingo J. Torres García, Nelie Lebrón Robles, Lisie J. Burgos Muñiz.', array['R. de la C. 398']::text[], 'scheduled')
) e (id, url, starts_on, starts_at, session_name, title, category, committee, place, chair, description, measure_codes, status)
on conflict (chamber, source_event_id) do update set
  starts_on = excluded.starts_on, starts_at = excluded.starts_at, session_name = excluded.session_name,
  title = excluded.title, category = excluded.category, committee = excluded.committee, place = excluded.place,
  chair = excluded.chair, description = excluded.description, measure_codes = excluded.measure_codes,
  status = excluded.status, source_id = excluded.source_id;

-- 25 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('apendice-estadistico-del-informe-economico-al-gobernador', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16c9abfa7d5176fa21d48f_2020.zip', 'estadisticas/apendice-estadistico-del-informe-economico-al-gobernador/2020.zip', '2020.zip', '5a0309f47b5633f29e7ec1cc3bce3194e6c9336ec14183e089c10f07af9c42c1', 3562807, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('apendice-estadistico-del-informe-economico-al-gobernador', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16c9c90fb97f43db487232_2021.zip', 'estadisticas/apendice-estadistico-del-informe-economico-al-gobernador/2021.zip', '2021.zip', '5b8e64167b0ef0027a2d0411afc94a2e071e772f5c38b2fb94bbed6eb76f5530', 3318063, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('apendice-estadistico-del-informe-economico-al-gobernador', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16c9e4c0c453c84ac47dcd_2022.zip', 'estadisticas/apendice-estadistico-del-informe-economico-al-gobernador/2022.zip', '2022.zip', 'eef93dc5e359be6281411790dda63a661f87bae4273f0f33f3d1459720589e9e', 3004902, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('apendice-estadistico-del-informe-economico-al-gobernador', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ca07f9e6aaeefdbf3d41_2023.zip', 'estadisticas/apendice-estadistico-del-informe-economico-al-gobernador/2023.zip', '2023.zip', '571d920105b9b561248504ecf5b1ae68ff5f6002701d69fb01c378f4c0f846ef', 2404076, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('apendice-estadistico-del-informe-economico-al-gobernador', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ca2d847cd5bb3a6f7722_2024.zip', 'estadisticas/apendice-estadistico-del-informe-economico-al-gobernador/2024.zip', '2024.zip', '7863f80101421ec1be47c32e94dfb70ce138029cac237374f982fdf855755fb7', 4185807, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('apendice-estadistico-del-informe-economico-al-gobernador', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ca70d1507a76e955e491_2025.zip', 'estadisticas/apendice-estadistico-del-informe-economico-al-gobernador/2025.zip', '2025.zip', '692f5c91407b1b94706f7de33b0ab460a42e6b74ef67009c125938c8cef8e2f2', 9538507, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('informe-economico-al-gobernador-y-a-la-legislatura', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16d0f8864d9214cb5ea4de_Informe-Economico-al-Gobernador-2020.pdf', 'estadisticas/informe-economico-al-gobernador-y-a-la-legislatura/informe-economico-al-gobernador-2020.pdf', 'Informe-Economico-al-Gobernador-2020.pdf', '85dd0ab3e30b33389ff90c1cc6fa2edeccb2a3e54d051da3192efb7d8dcb9434', 8886082, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('informe-economico-al-gobernador-y-a-la-legislatura', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16d122d9cefbdc8beb3d69_Informe Económico al Gobernador y a la Asamblea Legislativa 2021_compressed.pdf', 'estadisticas/informe-economico-al-gobernador-y-a-la-legislatura/informe-econ-mico-al-gobernador-y-a-la-asamblea-legislativa-2021_compressed.pdf', 'Informe Económico al Gobernador y a la Asamblea Legislativa 2021_compressed.pdf', '282152f284f166162b92bc3d92d79ebd301bc6e2878b3454e3feac5214d29d25', 6421999, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('informe-economico-al-gobernador-y-a-la-legislatura', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16d171c0558f3e7981d476_Informe Económico al Gobernador y a la Asamblea Legislativa 2022.pdf', 'estadisticas/informe-economico-al-gobernador-y-a-la-legislatura/informe-econ-mico-al-gobernador-y-a-la-asamblea-legislativa-2022.pdf', 'Informe Económico al Gobernador y a la Asamblea Legislativa 2022.pdf', '23d83a6d25601c2105ccd000f0bf20d06239d5e9d449ecd8ac81b9d4e38d8684', 10193274, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('informe-economico-al-gobernador-y-a-la-legislatura', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16d1a13a6a70472991adaa_Informe Económico al Gobernador y a la Asamblea Legislativa 2023.pdf', 'estadisticas/informe-economico-al-gobernador-y-a-la-legislatura/informe-econ-mico-al-gobernador-y-a-la-asamblea-legislativa-2023.pdf', 'Informe Económico al Gobernador y a la Asamblea Legislativa 2023.pdf', '89ed404ff55e5080d3465a85017b80c67adf83c07c804b6dbf1e37c8748b2003', 9570078, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('informe-economico-al-gobernador-y-a-la-legislatura', 'https://cdn.prod.website-files.com/68f15428f2f00cf6d4bcef46/6b16d2b6fc468bfd32bfb94e_Informe Económico al Gobernador y a la Asamblea Legislativa 2024.zip', 'estadisticas/informe-economico-al-gobernador-y-a-la-legislatura/informe-econ-mico-al-gobernador-y-a-la-asamblea-legislativa-2024.zip', 'Informe Económico al Gobernador y a la Asamblea Legislativa 2024.zip', '7e7e343e3138869976cc8a6ac7e465e5f04daa421ed93f2adb62896a36220e37', 16472565, 'zip', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('informe-economico-al-gobernador-y-a-la-legislatura', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16d211d8c9a34f18b1c2e7_IEG2025_compressed.pdf', 'estadisticas/informe-economico-al-gobernador-y-a-la-legislatura/ieg2025_compressed.pdf', 'IEG2025_compressed.pdf', 'eac0bafd0cf112420b3d98a86234668675abd56bb21de187d8865967bd8b45db', 10068460, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f8f1f413b2457b616244_Resumen Económico de Puerto Rico Mensual octubre 2026 pdf.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-octubre-2026-pdf.pdf', 'Resumen Económico de Puerto Rico Mensual octubre 2026 pdf.pdf', '4e8e131dd8a2071dc0ab6df9ac2544974421fce965b35193d2486e8d5e63b90f', 4156504, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f8cb163875c20c0ee132_Resumen Económico de Puerto Rico Mensual septiembre 2026 pdf.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-septiembre-2026-pdf.pdf', 'Resumen Económico de Puerto Rico Mensual septiembre 2026 pdf.pdf', '71e193181d1981b71f7d1aca7184962a967878ed9a1e014516f2067a39928711', 4519019, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f8a5c2a1f8a4718a5b27_Resumen Económico de Puerto Rico Mensual agosto 2026 pdf.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-agosto-2026-pdf.pdf', 'Resumen Económico de Puerto Rico Mensual agosto 2026 pdf.pdf', '1d3481173d726d3d154f4bcea9a352ced3be8cf24b8b4a9b3de1a4ec0162cdc8', 3805893, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f882829ded240aff4960_Resumen Económico de Puerto Rico Mensual julio 2026 pdf.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-julio-2026-pdf.pdf', 'Resumen Económico de Puerto Rico Mensual julio 2026 pdf.pdf', '781b1ef68e4e3c43f4aa972146dbca4d26af9d293231545b959950da94621429', 3958600, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f858e5da2a1e9e58cc6b_Resumen Económico de Puerto Rico Mensual junio 2026 pdf.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-junio-2026-pdf.pdf', 'Resumen Económico de Puerto Rico Mensual junio 2026 pdf.pdf', '5e00525ba78cc930ea0aae983bad790c162f25a63fa2a3ba4c0900634aacea37', 4982085, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f82d829ded240aff2a60_Resumen Económico de Puerto Rico Mensual mayo 2026 pdf.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-mayo-2026-pdf.pdf', 'Resumen Económico de Puerto Rico Mensual mayo 2026 pdf.pdf', '1735800dccf8df7a6ed04d9bb66497460d11f657f1d7608322bbb6cf9ad21f41', 4748511, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('revista-resumen-economico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f7da919c3fe6daa827e1_Resumen Económico de Puerto Rico Mensual abril 2026.pdf', 'estadisticas/revista-resumen-economico/resumen-econ-mico-de-puerto-rico-mensual-abril-2026.pdf', 'Resumen Económico de Puerto Rico Mensual abril 2026.pdf', '09be45bc97fc944e48942fa59ed1344a2b102cc669f9ed8ff1a6261431a2eacc', 7462516, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1708462c37b0849b72239c_DACO-PrecioMayoristas-2026-12-07.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-07.pdf', 'DACO-PrecioMayoristas-2026-12-07.pdf', '685d7b7b164694fc5983738d9541caff46b16649b861c60b05e869c8a8433ba2', 169615, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1707dbab94699a0e548609_DACO-PrecioMayoristas-2026-12-05.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-05.pdf', 'DACO-PrecioMayoristas-2026-12-05.pdf', '8cae54111038d6b648fd5baac51bf063fad2266ecbaa76d5cdc9141ac24c70ba', 169670, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('anuario-estadistico-informe-anual-rama-judicial', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b170c8cba8583af22c6924a_Anuario-Estadistico-2022-2023.pdf', 'estadisticas/anuario-estadistico-informe-anual-rama-judicial/anuario-estadistico-2022-2023.pdf', 'Anuario-Estadistico-2022-2023.pdf', 'e2fc5c8b50de5de07e434582d19e489f989a7a86c51336f84c294c7fc32835b2', 7376476, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('anuario-estadistico-informe-anual-rama-judicial', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b170d749d147fbe492486b1_Anuario-Estadistico-2023-2024.pdf', 'estadisticas/anuario-estadistico-informe-anual-rama-judicial/anuario-estadistico-2023-2024.pdf', 'Anuario-Estadistico-2023-2024.pdf', '516012da8597d74b9655c17b06898b4e98b2d833854fef038f5abca9fd15c2db', 4208652, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('anuario-estadistico-informe-anual-rama-judicial', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b170dabc134996f5e6277b4_Anuario-Estadistico-2024-2025.pdf', 'estadisticas/anuario-estadistico-informe-anual-rama-judicial/anuario-estadistico-2024-2025.pdf', 'Anuario-Estadistico-2024-2025.pdf', '166994bff89bb818792426858a6a633f440ecb28316acc10fdb863b4200ccade', 6091741, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)'),
  ('registro-de-puestos-e-informacion-relacionada', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b17090e68393ebbab468e3f_ReglamentoNum53.pdf', 'estadisticas/registro-de-puestos-e-informacion-relacionada/reglamentonum53.pdf', 'ReglamentoNum53.pdf', 'cd5d24318ada4f0214fc4297f0d760d40f437fe9e338248aae1ed296e52d93fd', 301829, 'pdf', null, '2026-12-08', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 6 where id = 'apendice-estadistico-del-informe-economico-al-gobernador';
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 6 where id = 'informe-economico-al-gobernador-y-a-la-legislatura';
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 7 where id = 'revista-resumen-economico';
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 2 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 3 where id = 'anuario-estadistico-informe-anual-rama-judicial';
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 1 where id = 'registro-de-puestos-e-informacion-relacionada';
