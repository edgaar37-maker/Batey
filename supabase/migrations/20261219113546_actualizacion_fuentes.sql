-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-19)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Leyes del cuatrienio: 4 nuevas y 0 con datos cambiados en SUTRA
-- (consultado el 2026-12-19; data/fuentes/leyes-2025-2028-sutra.json). Cada ley lleva su ficha oficial como fuente.
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official', v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, date '2026-12-19'
from (values
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/160679', 'Ley 250-2026 (P. del S. 1130) — SUTRA', '2026-12-15'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161110', 'Ley 251-2026 (P. del S. 1222) — SUTRA', '2026-12-15'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/152834', 'Ley 252-2026 (P. del S. 196) — SUTRA', '2026-12-15'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/155882', 'Ley 253-2026 (P. del S. 630) — SUTRA', '2026-12-16')
) v (url, title, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

insert into public.measures (code, origin, title_es, title_en, status_es, status_en, law_number,
                             source_id, source_locator, signed_on, effective_on, topic_es, subtopic_es)
select m.code, m.origin, m.title_es, null, m.status_es, m.status_en, m.law_number,
       (select s.id from public.sources s where s.url = m.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1),
       'Ficha de la ley en SUTRA', m.signed_on::date, m.effective_on::date, m.topic_es, m.subtopic_es
from (values
  ('P. del S. 1130', 'senate', 'Para enmendar las Artículos 3, 4 y 19 de la Ley 114-2001, según enmendada, conocida coma "Ley de la Corporación Pública para la Supervisión y Segura de Cooperativas de Puerto Rico", a las fines de autorizar la publicación de las ordenes finales de destitución o inhabilitación emitidas par la Corporación; crear el "Registro de Personas Destituidas o Inhabilitadas para Funciones de Dirección o Administración en Cooperativas"; autorizar a la Corporación Pública para la Supervisión y Segura de Cooperativas de Puerto Rico (COSSEC) a expedir certificaciones sabre el estatus de elegibilidad de personas para ocupar cargos directivos o ejecutivos en cooperativas; disponer las facultades reglamentarias necesarias; enmendar el Articulo 5.27 de la Ley 255-2002, según enmendada, conocida coma "Ley de Sociedades Cooperativas de Ahorro y Crédito de 2002", a las fines de disponer que toda determinación final de separación o inhabilidad sea inscrita en el Registro creado mediante esta Ley; y para otros fines relacionados.', 'Ley 250-2026', 'Law 250-2026', '250-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/160679', '2026-12-15', '2026-12-15', null, null),
  ('P. del S. 1222', 'senate', 'Para enmendar las Artículos 5.09 y10.01 de la Ley 255-2002, según enmendada, conocida coma "Ley de Sociedades Cooperativas de Ahorro y Crédito de 2002", con el propósito de eliminar el uso de lenguaje sexista y promover la igualdad de genera; y para otros fines relacionados.', 'Ley 251-2026', 'Law 251-2026', '251-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161110', '2026-12-15', '2026-12-15', null, null),
  ('P. del S. 196', 'senate', 'Para añadir un nuevo Artículo 11.05 a la Ley 85-2018, según enmendada, conocida coma "Ley de Reforma Educativa de Puerto Rico", a los fines de disponer para la creación de un denominado "Programa de Alianzas Universitarias", el cual tendrá el propósito de autorizar al Secretario del Departamento de Educación a suscribir los convenios o acuerdos de colaboración que sean necesarios con la Universidad de Puerto Rico, para que esta, a través de sus estudiantes y profesores de las distintas facultades de Educación de los recintos del sistema, brinde labores de mentoría, tutorías y apoyo a estudiantes y al personal docente y no docente, en tareas relacionadas a la atención y ofrecimiento de servicios suplementarios a la población estudiantil, en las distintas escuelas del sistema público de enseñanza, en aras de asegurar la obtención de ayuda remediativa a los alumnos que presenten rezago académico, siempre que dichos costos comparen razonablemente con los precios corrientes en el mercado y que, en efecto, puedan ser provistos por la referida institución universitaria; derogar la Ley 47-2019, conocida como "Ley de Apoyo a Estudiantes de Escuelas Públicas del Gobierno de Puerto Rico"; y para otros fines relacionados.', 'Ley 252-2026', 'Law 252-2026', '252-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/152834', '2026-12-15', '2026-12-15', null, null),
  ('P. del S. 630', 'senate', 'Para enmendar el Artículo 2.004 de la Ley 107-2020, según enmendada, conocida como "Código Municipal de Puerto Rico", a los fines de extender el termino de los nombramientos interinos de Directores de Unidades Administrativas hasta un máximo de ciento ochenta (180) días; y para otros fines relacionados.', 'Ley 253-2026', 'Law 253-2026', '253-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/155882', '2026-12-16', '2026-12-16', 'MUNICIPIOS', null)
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
  ('official', 'P. del S. 1130: Ley 250-2026 (SUTRA, 15 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/160679/Ley 250-2026.pdf', '2026-12-15', '2026-11-27'),
  ('official', 'P. del S. 1222: Ley 251-2026 (SUTRA, 15 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/161110/Ley 251-2026.pdf', '2026-12-15', '2026-11-27'),
  ('official', 'P. del S. 196: Ley 252-2026 (SUTRA, 15 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/152834/Ley 252-2026.pdf', '2026-12-15', '2026-11-27'),
  ('official', 'P. del S. 630: Ley 253-2026 (SUTRA, 16 de diciembre de 2026)', 'Oficina de Servicios Legislativos — SUTRA', 'https://sutra.oslpr.org/SutraFilesGen/155882/Ley 253-2026.pdf', '2026-12-16', '2026-11-27')
) v (kind, title, publisher, url, published_on, accessed_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Documentos, atados a su medida y, si es una votación o un acta, a la votación del mismo día
insert into public.measure_documents (measure_id, roll_call_id, doc_type, title_es, title_en, event_on,
                                      storage_path, file_name, sha256, bytes, source_id, source_locator)
select m.id, rc.id, v.doc_type, v.title_es, v.title_en, v.event_on::date, v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url order by s.id limit 1), v.locator
from (values
  ('P. del S. 1130', null, 'law', 'Ley 250-2026', 'Signed law', '2026-12-15', 'medidas/160679/20261215-ley-250-2026.pdf', 'Ley 250-2026.pdf', '7fa7cf6708e833c5cd67a1d52bcb66f934880bbbb10ba74591c07bed8b251e9d', 1376986, 'https://sutra.oslpr.org/SutraFilesGen/160679/Ley 250-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/160679'),
  ('P. del S. 1222', null, 'law', 'Ley 251-2026', 'Signed law', '2026-12-15', 'medidas/161110/20261215-ley-251-2026.pdf', 'Ley 251-2026.pdf', '9f5bdee2bfc4657b5f8edea3b6d3bc160ad7f92d3a283678286d8694ad1a88a6', 992877, 'https://sutra.oslpr.org/SutraFilesGen/161110/Ley 251-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161110'),
  ('P. del S. 196', null, 'law', 'Ley 252-2026', 'Signed law', '2026-12-15', 'medidas/152834/20261215-ley-252-2026.pdf', 'Ley 252-2026.pdf', '49a6324bd10eab6824306d3c978829c6e00cd3f9002e85185729f5d84da80ea7', 1466930, 'https://sutra.oslpr.org/SutraFilesGen/152834/Ley 252-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/152834'),
  ('P. del S. 630', null, 'law', 'Ley 253-2026', 'Signed law', '2026-12-16', 'medidas/155882/20261216-ley-253-2026.pdf', 'Ley 253-2026.pdf', 'cd924d3cba376eeb216deeca3148904e9972cc3ffa68d832c5c43befc479f159', 1124954, 'https://sutra.oslpr.org/SutraFilesGen/155882/Ley 253-2026.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/prontuarios/leyes-aprobadas/155882')
) v (code, chamber, doc_type, title_es, title_en, event_on, storage_path, file_name, sha256, bytes, url, locator)
join public.measures m on m.code = v.code
left join public.roll_calls rc on rc.measure_id = m.id and rc.chamber = v.chamber and rc.voted_on = v.event_on::date
  and v.doc_type in ('vote', 'session_record')
where not exists (select 1 from public.measure_documents d where d.storage_path = v.storage_path);

-- 10 PDF de votación final nuevos, con los votos que se leyeron de cada uno

-- Fuentes: la URL oficial de cada PDF de votación
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, '2026-12-19'::date
from (values
  ('P. del S. 1130: Aprobado por el Senado en Votación Final (SUTRA, 14 de mayo de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', '2026-05-14'),
  ('P. del S. 1130: Aprobado por Cámara en Votación Final (SUTRA, 29 de octubre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', '2026-10-29'),
  ('P. del S. 1130: Cuerpo de Origen concurre con enmiendas (SUTRA, 11 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', '2026-11-11'),
  ('P. del S. 1222: Aprobado por el Senado en Votación Final (SUTRA, 11 de junio de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', '2026-06-11'),
  ('P. del S. 1222: Aprobado por Cámara en Votación Final (SUTRA, 9 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', '2026-11-09'),
  ('P. del S. 196: Aprobado por el Senado en Votación Final (SUTRA, 10 de abril de 2025)', 'https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', '2025-04-10'),
  ('P. del S. 196: Aprobado por Cámara en Votación Final (SUTRA, 9 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', '2026-11-09'),
  ('P. del S. 196: Cuerpo de Origen concurre con enmiendas (SUTRA, 16 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', '2026-11-16'),
  ('P. del S. 630: Aprobado por el Senado en Votación Final (SUTRA, 24 de junio de 2025)', 'https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', '2025-06-24'),
  ('P. del S. 630: Aprobado por Cámara en Votación Final (SUTRA, 9 de noviembre de 2026)', 'https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', '2026-11-09')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Legisladores nuevos: ninguno

-- Votaciones (una por PDF)
create temp table _rc on commit drop as
select v.code, v.chamber, v.voted_on::date voted_on, v.outcome, v.y::int y, v.n::int n, v.a::int a, v.x::int x,
       v.note_es, v.note_en, v.url, v.locator
from (values
  ('P. del S. 1130', 'senate', '2026-05-14', 'passed', 25, 0, 0, 3, null, null, 'https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'PDF oficial de la votación (votPS1130.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/160679'),
  ('P. del S. 1130', 'house', '2026-10-29', 'passed', 47, 0, 0, 6, null, null, 'https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'PDF oficial de la votación (PS1130 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/160679'),
  ('P. del S. 1130', 'senate', '2026-11-11', 'passed', 28, 0, 0, 0, null, null, 'https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'PDF oficial de la votación (PS1130conc.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/160679'),
  ('P. del S. 1222', 'senate', '2026-06-11', 'passed', 16, 7, 1, 4, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'PDF oficial de la votación (votPS1222.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161110'),
  ('P. del S. 1222', 'house', '2026-11-09', 'passed', 48, 1, 0, 4, null, null, 'https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'PDF oficial de la votación (PS1222 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/161110'),
  ('P. del S. 196', 'senate', '2025-04-10', 'passed', 26, 0, 0, 2, null, null, 'https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'PDF oficial de la votación (MeasuresAndVotes-32.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/152834'),
  ('P. del S. 196', 'house', '2026-11-09', 'passed', 49, 0, 0, 4, null, null, 'https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'PDF oficial de la votación (PS0196 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/152834'),
  ('P. del S. 196', 'senate', '2026-11-16', 'passed', 27, 0, 0, 1, null, null, 'https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'PDF oficial de la votación (PS196conc.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/152834'),
  ('P. del S. 630', 'senate', '2025-06-24', 'passed', 25, 3, 0, 0, null, null, 'https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'PDF oficial de la votación (MeasuresAndVotes (13)-32.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/155882'),
  ('P. del S. 630', 'house', '2026-11-09', 'passed', 45, 4, 0, 4, null, null, 'https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'PDF oficial de la votación (PS0630 votacion.pdf); ficha en SUTRA: https://sutra.oslpr.org/medidas/155882')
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
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Adrián González Costa', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Jeison Rosa Ramos', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Jamie Barlucea Rodríguez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Yashira Lebrón Rodríguez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Denis Márquez Lebrón', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Edgar Robles Rivera', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ángel A. Fourquet Cordero', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Estrella Martínez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'José "Conny" Varela', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Wanda del Valle Correa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'José J. Pérez Cordero', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'María de Lourdes Ramos Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Swanny E. Vargas Laureano', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Adrián González Costa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Thomas Rivera Schatz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Gregorio Matías Rosario', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Juan Oscar Morales Rodríguez', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Marially González Huertas', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Adrián González Costa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Migdalia Padilla Alvelo', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Jeison Rosa Ramos', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Wilmer Reyes Berríos', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Rafael Santos Ortiz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Wanda M. Soto Tolentino', 'abstain', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Héctor Joaquín Sánchez Álvarez', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Ada M. Álvarez Conde', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Joanne M. Rodríguez Veve', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Denis Márquez Lebrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Lisie J. Burgos Muñiz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Estrella Martínez Soto', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Wanda del Valle Correa', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'María de Lourdes Ramos Rivera', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Swanny E. Vargas Laureano', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Adrián González Costa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Nitza Moran Trinidad', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'José A. Santiago Rivera', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Denis Márquez Lebrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Adriana Gutiérrez Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Lisie J. Burgos Muñiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Estrella Martínez Soto', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Wanda del Valle Correa', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'María de Lourdes Ramos Rivera', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Swanny E. Vargas Laureano', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Nelie Lebrón Robles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'María de L. Santiago Negrón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Adrián González Costa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Brenda Pérez Soto', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Joanne M. Rodríguez Veve', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Thomas Rivera Schatz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Carmelo J. Ríos Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Marissa Jiménez Santoni', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Gregorio Matías Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Juan Oscar Morales Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Luis Javier Hernández Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Marially González Huertas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'María de L. Santiago Negrón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Adrián González Costa', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'José L. Dalmau Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Nitza Moran Trinidad', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Migdalia Padilla Alvelo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Brenda Pérez Soto', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Héctor Gabriel González López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Karen Michelle Román Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Jeison Rosa Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Jamie Barlucea Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Wilmer Reyes Berríos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Rafael Santos Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Wanda M. Soto Tolentino', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Luis Daniel Colón La Santa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Héctor Joaquín Sánchez Álvarez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Ángel Toledo López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Roxanna I. Soto Aguilú', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'José A. Santiago Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Ada M. Álvarez Conde', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Joanne M. Rodríguez Veve', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Eliezer Molina Pérez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Carlos "Johnny" Méndez Núñez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Yashira Lebrón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ángel R. Peña Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'José E. Torres Zamora', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Wilson J. Román López', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Héctor E. Ferrer Santiago', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Domingo J. Torres García', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Denis Márquez Lebrón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Adriana Gutiérrez Colón', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Lisie J. Burgos Muñiz', 'no', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Eddie Charbonier Chinea', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ricardo "Chino" Rey Ocasio Ramos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'José Hernández Concepción', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Víctor L. Parés Otero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Jorge Navarro Suárez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ángel Morey Noble', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Luis Pérez Ortiz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Félix Pacheco Burgos', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Pedro J. "Pelle" Santiago Guzmán', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Elinette González Aguayo', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Edgardo Feliciano Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Jerry Nieves Rosario', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Edgar Robles Rivera', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Joel I. Franqui Atiles', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Reinaldo "Rey" Figueroa', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Odalys González González', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Lilibeth "Lilly" Rosas', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Emilio Carlo Acosta', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Omayra M. Martínez Vázquez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Joe "Joito" Colón Rodríguez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ensol A. Rodríguez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ángel A. Fourquet Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Luis "Josean" Jiménez Torres', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Estrella Martínez Soto', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Axel "Chino" Roque Gracia', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Gretchen Hau', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Fernando Sanabria Colón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Roberto J. López Román', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'José "Conny" Varela', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Christian Muriel Sánchez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Sol Y. Higgins Cuadrado', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Carmen Medina Calderón', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Wanda del Valle Correa', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Roberto Rivera Ruiz de Porras', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Sergio Estévez Vélez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Tatiana Pérez Ramírez', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'José J. Pérez Cordero', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Gabriel Rodríguez Aguiló', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'María de Lourdes Ramos Rivera', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'José F. Aponte Hernández', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Swanny E. Vargas Laureano', 'absent', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ramón Torres Cruz', 'yes', null),
  ('https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Nelie Lebrón Robles', 'no', null)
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
  ('P. del S. 1130', 'senate', 'Aprobado por el Senado en Votación Final', '2026-05-14', 'medidas/160679/20260514-votps1130.pdf', 'votPS1130.pdf', 'c30dafafa29069b5e6baca1f439c2215f3cfb71be7125e9b522f73229fd76554', 105090, 'https://sutra.oslpr.org/SutraFilesGen/160679/votPS1130.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/160679'),
  ('P. del S. 1130', 'house', 'Aprobado por Cámara en Votación Final', '2026-10-29', 'medidas/160679/20261029-ps1130-votacion.pdf', 'PS1130 votacion.pdf', '0911c6669cd445dc43c7a94c7f69ae801e2f7688739b6ef72483b999d929b528', 310593, 'https://sutra.oslpr.org/SutraFilesGen/160679/PS1130 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/160679'),
  ('P. del S. 1130', 'senate', 'Cuerpo de Origen concurre con enmiendas', '2026-11-11', 'medidas/160679/20261111-ps1130conc.pdf', 'PS1130conc.pdf', '9be5b4e4c8846df5fb04b322e7fb67e7f36dfa40d6dac3ccb0b73c153b46c38d', 104751, 'https://sutra.oslpr.org/SutraFilesGen/160679/PS1130conc.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/160679'),
  ('P. del S. 1222', 'senate', 'Aprobado por el Senado en Votación Final', '2026-06-11', 'medidas/161110/20260611-votps1222.pdf', 'votPS1222.pdf', 'd09e2cd8e1c5b04c14bd31c8bf6752387924769cd2625febb9784085c937a8ec', 104384, 'https://sutra.oslpr.org/SutraFilesGen/161110/votPS1222.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161110'),
  ('P. del S. 1222', 'house', 'Aprobado por Cámara en Votación Final', '2026-11-09', 'medidas/161110/20261109-ps1222-votacion.pdf', 'PS1222 votacion.pdf', 'ff19e779c2e021d9576742b5242b79cb5e90c89e199a026ab66ccea990586360', 315369, 'https://sutra.oslpr.org/SutraFilesGen/161110/PS1222 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/161110'),
  ('P. del S. 196', 'senate', 'Aprobado por el Senado en Votación Final', '2025-04-10', 'medidas/152834/20250410-measuresandvotes-32.pdf', 'MeasuresAndVotes-32.pdf', '2797a5768e1dbcb2b525e1cc2770318421006864dea6548851abfb3ecd54d82d', 104053, 'https://sutra.oslpr.org/SutraFilesGen/152834/MeasuresAndVotes-32.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/152834'),
  ('P. del S. 196', 'house', 'Aprobado por Cámara en Votación Final', '2026-11-09', 'medidas/152834/20261109-ps0196-votacion.pdf', 'PS0196 votacion.pdf', '92874d5e495b1640b00c7bbae615951b82cf301422a3aeec06dd7e4616574246', 311607, 'https://sutra.oslpr.org/SutraFilesGen/152834/PS0196 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/152834'),
  ('P. del S. 196', 'senate', 'Cuerpo de Origen concurre con enmiendas', '2026-11-16', 'medidas/152834/20261116-ps196conc.pdf', 'PS196conc.pdf', '695289ff92a15887b40c642b8e36d5048f76da4226a588c0bfccfe3e7f096008', 104338, 'https://sutra.oslpr.org/SutraFilesGen/152834/PS196conc.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/152834'),
  ('P. del S. 630', 'senate', 'Aprobado por el Senado en Votación Final', '2025-06-24', 'medidas/155882/20250624-measuresandvotes-13-32.pdf', 'MeasuresAndVotes (13)-32.pdf', '70b00d5d4b98a77a1704ac9da1e3f418b5702608af1b81edbfd58ab0caef1c55', 104845, 'https://sutra.oslpr.org/SutraFilesGen/155882/MeasuresAndVotes (13)-32.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/155882'),
  ('P. del S. 630', 'house', 'Aprobado por Cámara en Votación Final', '2026-11-09', 'medidas/155882/20261109-ps0630-votacion.pdf', 'PS0630 votacion.pdf', '58a01b516db2504c7edf3d686d59f36eb0d7b93981922e1fc16f38354e044da8', 315424, 'https://sutra.oslpr.org/SutraFilesGen/155882/PS0630 votacion.pdf', 'Ficha de la medida en SUTRA: https://sutra.oslpr.org/medidas/155882')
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
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-19'
from (values
  ('Autores de la Ley 250-2026 (P. del S. 1130) — SUTRA', 'https://sutra.oslpr.org/medidas/160679'),
  ('Autores de la Ley 251-2026 (P. del S. 1222) — SUTRA', 'https://sutra.oslpr.org/medidas/161110'),
  ('Autores de la Ley 252-2026 (P. del S. 196) — SUTRA', 'https://sutra.oslpr.org/medidas/152834'),
  ('Autores de la Ley 253-2026 (P. del S. 630) — SUTRA', 'https://sutra.oslpr.org/medidas/155882')
) v (title, url)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA');

-- Medidas de administración (cabecera de la ficha)
update public.measures m set admin_code = v.admin_code, admin_bill = (v.admin_code is not null)
from (values
  ('P. del S. 1130', null),
  ('P. del S. 1222', null),
  ('P. del S. 196', null),
  ('P. del S. 630', null)
) v (code, admin_code)
where m.code = v.code and (m.admin_code is distinct from v.admin_code or m.admin_bill is distinct from (v.admin_code is not null));

-- Un autor que la ficha ya no lista se quita de esa medida
delete from public.measure_sponsors ms
using public.measures m
where ms.measure_id = m.id and m.code in ('P. del S. 1130', 'P. del S. 1222', 'P. del S. 196', 'P. del S. 630')
  and not exists (select 1 from (values
  ('P. del S. 1130', 'M-905'),
  ('P. del S. 1130', 'M-909'),
  ('P. del S. 1130', 'M-915'),
  ('P. del S. 1130', 'M-918'),
  ('P. del S. 1130', 'M-916'),
  ('P. del S. 1222', 'M-905'),
  ('P. del S. 196', 'M-902'),
  ('P. del S. 196', 'M-915'),
  ('P. del S. 196', 'M-916'),
  ('P. del S. 196', 'M-914'),
  ('P. del S. 196', 'M-911'),
  ('P. del S. 196', 'M-918'),
  ('P. del S. 196', 'M-909'),
  ('P. del S. 196', 'M-904'),
  ('P. del S. 630', 'M-910')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 1, 'author', 'Nitza Moran Trinidad', false, 'senate', 'PNP', 'Nitza Moran Trinidad', 'Senador Distrito I (San Juan), PNP', 'M-905'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 2, 'coauthor', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 3, 'coauthor', 'Rafael Santos Ortiz', false, 'senate', 'PNP', 'Rafael Santos Ortiz', 'Senador Distrito VI (Guayama), PNP', 'M-915'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 4, 'coauthor', 'Luis Daniel Colón La Santa', false, 'senate', 'PNP', 'Luis D. Colón La Santa', 'Senador Distrito VII (Humacao), PNP', 'M-918'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 5, 'coauthor', 'Wilmer Reyes Berríos', false, 'senate', 'PNP', 'Wilmer Reyes Berríos', 'Senador Distrito VI (Guayama), PNP', 'M-916'),
  ('P. del S. 1222', 'https://sutra.oslpr.org/medidas/161110', 1, 'author', 'Nitza Moran Trinidad', false, 'senate', 'PNP', 'Nitza Moran Trinidad', 'Senador Distrito I (San Juan), PNP', 'M-905'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 1, 'author', 'Ángel Toledo López', false, 'senate', 'PNP', 'Ángel Toledo López', 'Senador por Acumulación, PNP', 'M-902'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 2, 'coauthor', 'Rafael Santos Ortiz', false, 'senate', 'PNP', 'Rafael Santos Ortiz', 'Senador Distrito VI (Guayama), PNP', 'M-915'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 3, 'coauthor', 'Wilmer Reyes Berríos', false, 'senate', 'PNP', 'Wilmer Reyes Berríos', 'Senador Distrito VI (Guayama), PNP', 'M-916'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 4, 'coauthor', 'Jamie Barlucea Rodríguez', false, 'senate', 'PNP', 'Jamie Barlucea Rodríguez', 'Senador Distrito V (Ponce), PNP', 'M-914'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 5, 'coauthor', 'Jeison Rosa Ramos', false, 'senate', 'PNP', 'Jeison Rosa Ramos', 'Senador Distrito IV (Aguadilla), PNP', 'M-911'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 6, 'coauthor', 'Luis Daniel Colón La Santa', false, 'senate', 'PNP', 'Luis D. Colón La Santa', 'Senador Distrito VII (Humacao), PNP', 'M-918'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 7, 'coauthor', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 8, 'coauthor', 'Gregorio Matías Rosario', false, 'senate', 'PNP', 'Gregorio Matías Rosario', 'Senador por Acumulación, PNP', 'M-904'),
  ('P. del S. 630', 'https://sutra.oslpr.org/medidas/155882', 1, 'author', 'Héctor Gabriel González López', false, 'senate', 'PNP', 'Héctor G. González López', 'Senador Distrito III (Arecibo), PNP', 'M-910')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Medidas de los senadores (SUTRA): 0 nuevas y 7 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-19'
from (values
  ('Ficha de la medida P. del S. 1222 — SUTRA', 'https://sutra.oslpr.org/medidas/161110'),
  ('Ficha de la medida P. del S. 1130 — SUTRA', 'https://sutra.oslpr.org/medidas/160679'),
  ('Ficha de la medida R. del S. 269 — SUTRA', 'https://sutra.oslpr.org/medidas/157885'),
  ('Ficha de la medida P. del S. 630 — SUTRA', 'https://sutra.oslpr.org/medidas/155882'),
  ('Ficha de la medida R. del S. 105 — SUTRA', 'https://sutra.oslpr.org/medidas/154205'),
  ('Ficha de la medida P. del S. 196 — SUTRA', 'https://sutra.oslpr.org/medidas/152834'),
  ('Ficha de la medida R. del S. 2 — SUTRA', 'https://sutra.oslpr.org/medidas/152474')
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
  ('P. del S. 1222', 'senate', 'Para enmendar las Artículos 5.09 y10.01 de la Ley 255-2002, según enmendada, conocida coma "Ley de Sociedades Cooperativas de Ahorro y Crédito de 2002", con el propósito de eliminar el uso de lenguaje sexista y promover la igualdad de genera; y para otros fines relacionados. Por Petición:', 'Ley 251-2026', 'Law 251-2026', null, 'https://sutra.oslpr.org/medidas/161110', 161110, 'Proyecto del Senado', '2026-05-05', 'ley', '2026-12-15', 'Enviado a la Gobernadora', '2026-11-18', 21, null, null),
  ('P. del S. 1130', 'senate', 'Para enmendar las Artículos 3, 4 y 19 de la Ley 114-2001, según enmendada, conocida coma "Ley de la Corporación Pública para la Supervisión y Segura de Cooperativas de Puerto Rico", a las fines de autorizar la publicación de las ordenes finales de destitución o inhabilitación emitidas par la Corporación; crear el "Registro de Personas Destituidas o Inhabilitadas para Funciones de Dirección o Administración en Cooperativas"; autorizar a la Corporación Pública para la Supervisión y Segura de Cooperativas de Puerto Rico (COSSEC) a expedir certificaciones sabre el estatus de elegibilidad de personas para ocupar cargos directivos o ejecutivos en cooperativas; disponer las facultades reglamentarias necesarias; enmendar el Articulo 5.27 de la Ley 255-2002, según enmendada, conocida coma "Ley de Sociedades Cooperativas de Ahorro y Crédito de 2002", a las fines de disponer que toda determinación final de separación o inhabilidad sea inscrita en el Registro creado mediante esta Ley; y para otros fines relacionados. Por Petición: de la Corporación Pública para la Supervisión y Seguro de Cooperativas de Puerto Rico', 'Ley 250-2026', 'Law 250-2026', null, 'https://sutra.oslpr.org/medidas/160679', 160679, 'Proyecto del Senado', '2026-03-10', 'ley', '2026-12-15', 'Enviado a la Gobernadora', '2026-11-18', 24, null, null),
  ('R. del S. 269', 'senate', 'Para ordenar a las Comisiones de Turismo, Recursos Naturales y Ambientales; y de Planificación, Permisos, Infraestructura y Urbanismo a realizar una investigación exhaustiva sobre la crisis de suministro de agua potable en los municipios de Aguadilla, Aguada, Moca y Rincón, relacionada con la toma de agua del Río Culebrinas, e identificar soluciones permanentes para garantizar el acceso al servicio en igualdad de condiciones con los demás municipios de la Isla; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/157885', 157885, 'Resolución del Senado', '2025-08-15', 'aprobada_senado', '2026-05-21', 'Texto de Aprobación Final en Senado', '2026-11-17', 13, null, null),
  ('P. del S. 630', 'senate', 'Para enmendar el Artículo 2.004 de la Ley 107-2020, según enmendada, conocida como "Código Municipal de Puerto Rico", a los fines de extender el termino de los nombramientos interinos de Directores de Unidades Administrativas hasta un máximo de ciento ochenta (180) días; y para otros fines relacionados.', 'Ley 253-2026', 'Law 253-2026', null, 'https://sutra.oslpr.org/medidas/155882', 155882, 'Proyecto del Senado', '2025-05-12', 'ley', '2026-12-16', 'Enviado a la Gobernadora', '2026-11-18', 24, null, null),
  ('R. del S. 105', 'senate', 'Para ordenar a la Comisión de Desarrollo Económico, Pequeños Negocios, Banca, Comercio, Seguros y Cooperativismo del Senado de Puerto Rico, realizar un estudio general sobre los procesos de elaboración, adopción, aprobación y/o actualización de los planes de ordenamiento territorial, por parte de los municipios en la Isla, con el propósito de identificar alternativas viables dirigidas a que los setenta y ocho (78) municipios tengan dichos planes y puedan asumir ciertas competencias de la Junta de Planificación y de la Oficina de Gerencia de Permisos; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/154205', 154205, 'Resolución del Senado', '2025-03-13', 'aprobada_senado', '2025-10-14', 'Texto de Aprobación Final en Senado', '2026-11-17', 21, null, null),
  ('P. del S. 196', 'senate', 'Para añadir un nuevo Artículo 11.05 a la Ley 85-2018, según enmendada, conocida coma "Ley de Reforma Educativa de Puerto Rico", a los fines de disponer para la creación de un denominado "Programa de Alianzas Universitarias", el cual tendrá el propósito de autorizar al Secretario del Departamento de Educación a suscribir los convenios o acuerdos de colaboración que sean necesarios con la Universidad de Puerto Rico, para que esta, a través de sus estudiantes y profesores de las distintas facultades de Educación de los recintos del sistema, brinde labores de mentoría, tutorías y apoyo a estudiantes y al personal docente y no docente, en tareas relacionadas a la atención y ofrecimiento de servicios suplementarios a la población estudiantil, en las distintas escuelas del sistema público de enseñanza, en aras de asegurar la obtención de ayuda remediativa a los alumnos que presenten rezago académico, siempre que dichos costos comparen razonablemente con los precios corrientes en el mercado y que, en efecto, puedan ser provistos por la referida institución universitaria; derogar la Ley 47-2019, conocida como "Ley de Apoyo a Estudiantes de Escuelas Públicas del Gobierno de Puerto Rico"; y para otros fines relacionados.', 'Ley 252-2026', 'Law 252-2026', null, 'https://sutra.oslpr.org/medidas/152834', 152834, 'Proyecto del Senado', '2025-01-08', 'ley', '2026-12-15', 'Enviado a la Gobernadora', '2026-11-18', 25, null, null),
  ('R. del S. 2', 'senate', 'Para ordenar a la Comisión de Turismo, Recursos Naturales y Ambientales del Senado de Puerto Rico realizar una investigación sobre la expansión y operación del vertedero del Municipio Autónomo de Carolina, el proceso de otorgación de los permisos para la expansión; además de los posibles efectos ambientales causados y que se continúan causando, incluyendo pero sin limitarse a los acuíferos, recursos naturales y arqueológicos, así como la flora y fauna de la región, los efectos que esta contaminación puede causar a las vidas de los ciudadanos de la región; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/152474', 152474, 'Resolución del Senado', '2025-01-02', 'aprobada_senado', '2025-01-30', 'Texto de Aprobación Final en Senado', '2026-11-17', 25, null, null)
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
  'P. del S. 1222', 'P. del S. 1130', 'R. del S. 269', 'P. del S. 630', 'R. del S. 105', 'P. del S. 196', 'R. del S. 2')
  and not exists (select 1 from (values
  ('P. del S. 1222', 'M-905'),
  ('P. del S. 1130', 'M-905'),
  ('P. del S. 1130', 'M-909'),
  ('P. del S. 1130', 'M-915'),
  ('P. del S. 1130', 'M-918'),
  ('P. del S. 1130', 'M-916'),
  ('R. del S. 269', 'M-912'),
  ('P. del S. 630', 'M-910'),
  ('R. del S. 105', 'M-905'),
  ('P. del S. 196', 'M-902'),
  ('P. del S. 196', 'M-915'),
  ('P. del S. 196', 'M-916'),
  ('P. del S. 196', 'M-914'),
  ('P. del S. 196', 'M-911'),
  ('P. del S. 196', 'M-918'),
  ('P. del S. 196', 'M-909'),
  ('P. del S. 196', 'M-904'),
  ('R. del S. 2', 'M-919'),
  ('R. del S. 2', 'M-920'),
  ('R. del S. 2', 'M-979'),
  ('R. del S. 2', 'M-902')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 1222', 'https://sutra.oslpr.org/medidas/161110', 1, 'author', 'Nitza Moran Trinidad', false, 'senate', 'PNP', 'Nitza Moran Trinidad', 'Senador Distrito I (San Juan), PNP', 'M-905'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 1, 'author', 'Nitza Moran Trinidad', false, 'senate', 'PNP', 'Nitza Moran Trinidad', 'Senador Distrito I (San Juan), PNP', 'M-905'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 2, 'coauthor', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 3, 'coauthor', 'Rafael Santos Ortiz', false, 'senate', 'PNP', 'Rafael Santos Ortiz', 'Senador Distrito VI (Guayama), PNP', 'M-915'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 4, 'coauthor', 'Luis Daniel Colón La Santa', false, 'senate', 'PNP', 'Luis D. Colón La Santa', 'Senador Distrito VII (Humacao), PNP', 'M-918'),
  ('P. del S. 1130', 'https://sutra.oslpr.org/medidas/160679', 5, 'coauthor', 'Wilmer Reyes Berríos', false, 'senate', 'PNP', 'Wilmer Reyes Berríos', 'Senador Distrito VI (Guayama), PNP', 'M-916'),
  ('R. del S. 269', 'https://sutra.oslpr.org/medidas/157885', 1, 'author', 'Karen Michelle Román Rodríguez', false, 'senate', 'PNP', 'Karen M. Román Rodríguez', 'Senador Distrito IV (Aguadilla), PNP', 'M-912'),
  ('P. del S. 630', 'https://sutra.oslpr.org/medidas/155882', 1, 'author', 'Héctor Gabriel González López', false, 'senate', 'PNP', 'Héctor G. González López', 'Senador Distrito III (Arecibo), PNP', 'M-910'),
  ('R. del S. 105', 'https://sutra.oslpr.org/medidas/154205', 1, 'author', 'Nitza Moran Trinidad', false, 'senate', 'PNP', 'Nitza Moran Trinidad', 'Senador Distrito I (San Juan), PNP', 'M-905'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 1, 'author', 'Ángel Toledo López', false, 'senate', 'PNP', 'Ángel Toledo López', 'Senador por Acumulación, PNP', 'M-902'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 2, 'coauthor', 'Rafael Santos Ortiz', false, 'senate', 'PNP', 'Rafael Santos Ortiz', 'Senador Distrito VI (Guayama), PNP', 'M-915'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 3, 'coauthor', 'Wilmer Reyes Berríos', false, 'senate', 'PNP', 'Wilmer Reyes Berríos', 'Senador Distrito VI (Guayama), PNP', 'M-916'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 4, 'coauthor', 'Jamie Barlucea Rodríguez', false, 'senate', 'PNP', 'Jamie Barlucea Rodríguez', 'Senador Distrito V (Ponce), PNP', 'M-914'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 5, 'coauthor', 'Jeison Rosa Ramos', false, 'senate', 'PNP', 'Jeison Rosa Ramos', 'Senador Distrito IV (Aguadilla), PNP', 'M-911'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 6, 'coauthor', 'Luis Daniel Colón La Santa', false, 'senate', 'PNP', 'Luis D. Colón La Santa', 'Senador Distrito VII (Humacao), PNP', 'M-918'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 7, 'coauthor', 'Brenda Pérez Soto', false, 'senate', 'PNP', 'Brenda Pérez Soto', 'Senador Distrito III (Arecibo), PNP', 'M-909'),
  ('P. del S. 196', 'https://sutra.oslpr.org/medidas/152834', 8, 'coauthor', 'Gregorio Matías Rosario', false, 'senate', 'PNP', 'Gregorio Matías Rosario', 'Senador por Acumulación, PNP', 'M-904'),
  ('R. del S. 2', 'https://sutra.oslpr.org/medidas/152474', 1, 'author', 'Marissa Jiménez Santoni', false, 'senate', 'PNP', 'Marissa Jiménez Santoni', 'Senador Distrito VIII (Carolina), PNP', 'M-919'),
  ('R. del S. 2', 'https://sutra.oslpr.org/medidas/152474', 2, 'coauthor', 'Héctor Joaquín Sánchez Álvarez', false, 'senate', 'PNP', 'Héctor J. Sánchez Álvarez', 'Senador Distrito VIII (Carolina), PNP', 'M-920'),
  ('R. del S. 2', 'https://sutra.oslpr.org/medidas/152474', 3, 'coauthor', 'Eliezer Molina Pérez', false, 'senate', 'I', 'Eliezer Molina Pérez', 'Senador por Acumulación, I', 'M-979'),
  ('R. del S. 2', 'https://sutra.oslpr.org/medidas/152474', 4, 'coauthor', 'Ángel Toledo López', false, 'senate', 'PNP', 'Ángel Toledo López', 'Senador por Acumulación, PNP', 'M-902')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Junta de Supervisión Fiscal: 3 registros nuevos, 3 con cambios y 3 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2026-12-19'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2026-12-19'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2026-12-19'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('biblioteca', '1jr0agxiCyPVEJACfm9DEmmkTAqLCK-8P', '2026-10-22', null, 'FOMB - Letter - OMB - Various reapportionments - 10-19-2026', null, 'Press & Correspondence', null, 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1jr0agxiCyPVEJACfm9DEmmkTAqLCK-8P/view?usp=sharing'], array[]::text[], null, 'fomb letter omb various reapportionments 10 19 2026 letters press correspondence', '2026-12-10', null),
  ('biblioteca', '1R9mOVsDZ9VnpuZ8Uc1SynYZbI2XkDdpB', '2026-10-22', 'JSAF - Carta - OGP - Planteamientos Presupuestarios - 10-19-2026', null, 'Prensa y Correspondencia', null, 'Cartas', null, null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1R9mOVsDZ9VnpuZ8Uc1SynYZbI2XkDdpB/view?usp=sharing'], array[]::text[], null, 'jsaf carta ogp planteamientos presupuestarios 10 19 2026 cartas prensa y correspondencia', '2026-12-19', null),
  ('biblioteca', '1oLAc4OlV-UpX8EjSN9OiC3UIPaj9pjWK', '2026-06-10', 'JSAF - Carta - OGP - Varios planteamientos para aumentos presupuestarios 06-05-2026', null, 'Prensa y Correspondencia', null, 'Cartas', null, null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1oLAc4OlV-UpX8EjSN9OiC3UIPaj9pjWK/view?usp=sharing'], array[]::text[], null, 'jsaf carta ogp varios planteamientos para aumentos presupuestarios 06 05 2026 cartas prensa y correspondencia', '2026-12-19', null),
  ('biblioteca', '1jbaF6MdDzb060WWRuG2WLeS-Cs1Kmncf', '2026-06-10', null, 'FOMB - Letter - OMB - Various Reapportionments Budget Increases 06-05-2026', null, 'Press & Correspondence', null, 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1jbaF6MdDzb060WWRuG2WLeS-Cs1Kmncf/view?usp=sharing'], array[]::text[], null, 'fomb letter omb various reapportionments budget increases 06 05 2026 letters press correspondence', '2026-12-10', null),
  ('biblioteca', '16jeGtdCVrcAxygSZo6xjsqXtRQgWO-LM', '2026-06-10', null, 'FOMB - Letter - OMB - Various Reapportionments 06-05-2026', null, 'Press & Correspondence', null, 'Letters', null, null, null, null, null, null, null, array['https://drive.google.com/file/d/16jeGtdCVrcAxygSZo6xjsqXtRQgWO-LM/view?usp=sharing'], array[]::text[], null, 'fomb letter omb various reapportionments 06 05 2026 letters press correspondence', '2026-12-10', null),
  ('biblioteca', '1-pABZiT2JxgLVm00WfNtfDxKFzBquBLw', '2026-06-10', 'JSAF - Carta - OGP - Varios planteamientos para aumentos presupuestarios 06-05-2026', null, 'Prensa y Correspondencia', null, 'Cartas', null, null, null, null, null, null, null, null, array['https://drive.google.com/file/d/1-pABZiT2JxgLVm00WfNtfDxKFzBquBLw/view?usp=sharing'], array[]::text[], null, 'jsaf carta ogp varios planteamientos para aumentos presupuestarios 06 05 2026 cartas prensa y correspondencia', '2026-12-19', null)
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
  ('https://drive.google.com/file/d/1-pABZiT2JxgLVm00WfNtfDxKFzBquBLw/view?usp=sharing', 'jsf/biblioteca/1-pABZiT2JxgLVm00WfNtfDxKFzBquBLw.pdf', 'JSAF - Carta - OGP - Varios planteamientos presupuestarios para aumentos presupuestarios - 06-05-2026 - 10 de junio de 2026.pdf', '8dd30fb96553b2cf9b37dd0fea8d904b4273b7f683fb85c9e8d07c038c27a60d', 209630),
  ('https://drive.google.com/file/d/1oLAc4OlV-UpX8EjSN9OiC3UIPaj9pjWK/view?usp=sharing', 'jsf/biblioteca/1oLAc4OlV-UpX8EjSN9OiC3UIPaj9pjWK.pdf', 'JSAF - Carta - OGP - Planteamientos presupuestarios  06-05-2026 - 10 de junio de 2026.pdf', '7c3c81bb8c8d4d8e9a6acb87e3dc99ebd081323b3573a3088e63e76425dbf915', 535074),
  ('https://drive.google.com/file/d/1R9mOVsDZ9VnpuZ8Uc1SynYZbI2XkDdpB/view?usp=sharing', 'jsf/biblioteca/1R9mOVsDZ9VnpuZ8Uc1SynYZbI2XkDdpB.pdf', 'JSAF - Carta - OGP - Varios planteamientos presupuestarios - 10-19-2026 - 22 de octubre de 2026.pdf', '64592a0b2946f416a003b915ffc460eed7da5a0067dd3ee08e0806f291f85b59', 344641)
) v (original_url, storage_path, file_name, sha256, bytes)
where not exists (select 1 from public.oversight_files x where x.storage_path = v.storage_path or x.original_url = v.original_url);

-- 6 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('comercio-externo-de-bienes-de-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2578163e3405a09806aa85_IE-ComercioExterno-2026-10.pdf', 'estadisticas/comercio-externo-de-bienes-de-puerto-rico/ie-comercioexterno-2026-10.pdf', 'IE-ComercioExterno-2026-10.pdf', 'a667c98f9e8eae9d225e6f5f8c3fd536645924b49c7415c0fae61c53632ed95d', 495534, 'pdf', null, '2026-12-19', 'Documento de la ficha (fuera del historial)'),
  ('datos-estadisticos-mensuales', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b25447477e1f23d45616691_CFSE-2026-10.zip', 'estadisticas/datos-estadisticos-mensuales/cfse-2026-10.zip', 'CFSE-2026-10.zip', '1c8a7bebe6d8c31ea8a9de88edf36d659bc9539e7782cf4866ceae5a821ca9a0', 7262425, 'zip', null, '2026-12-19', 'Documento de la ficha (fuera del historial)'),
  ('empleo-asalariado-no-agricola-de-puerto-rico', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2576cb4bbb98113251ec17_DTRH-EmpleoAsalariadoNoAgricola-2026-11.zip', 'estadisticas/empleo-asalariado-no-agricola-de-puerto-rico/dtrh-empleoasalariadonoagricola-2026-11.zip', 'DTRH-EmpleoAsalariadoNoAgricola-2026-11.zip', '1169133707de1e7fd9c10772b918fd8359c4fcc6aab003d1df8bf4e7ab24bc7f', 4181840, 'zip', null, '2026-12-19', 'Documento de la ficha (fuera del historial)'),
  ('empleo-y-desempleo-waal0', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b2577aa6313cf703d624c99_DTRH-EmpleoDesempleo-2026-11.zip', 'estadisticas/empleo-y-desempleo-waal0/dtrh-empleodesempleo-2026-11.zip', 'DTRH-EmpleoDesempleo-2026-11.zip', '154301d1fd1d9e26127f5cdf38a0ef1d35cce36192dba94ce0547db08630c961', 652145, 'zip', null, '2026-12-19', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b25439399a60f3908c7d61a_DACO-PrecioMayoristas-2026-12-18.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-18.pdf', 'DACO-PrecioMayoristas-2026-12-18.pdf', 'ac7c68da6202ceb9e8e06373d1af3e5406e82c0825efca007a259d975d2c136b', 171368, 'pdf', null, '2026-12-19', 'Documento de la ficha (fuera del historial)'),
  ('precios-prevalecientes-de-mayoristas-de-gasolina', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b25436508a0db47db9eb705_DACO-PrecioMayoristas-2026-12-17.pdf', 'estadisticas/precios-prevalecientes-de-mayoristas-de-gasolina/daco-preciomayoristas-2026-12-17.pdf', 'DACO-PrecioMayoristas-2026-12-17.pdf', 'a8a25ad925296d7813b019fb21559e923ebefdf25ccdb45d293be99efa6cb733', 169223, 'pdf', null, '2026-12-19', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-18'::date, files_on_site = files_on_site + 1 where id = 'comercio-externo-de-bienes-de-puerto-rico';
update public.source_products set last_upload = '2026-12-18'::date, files_on_site = files_on_site + 1 where id = 'datos-estadisticos-mensuales';
update public.source_products set last_upload = '2026-12-18'::date, files_on_site = files_on_site + 1 where id = 'empleo-asalariado-no-agricola-de-puerto-rico';
update public.source_products set last_upload = '2026-12-18'::date, files_on_site = files_on_site + 1 where id = 'empleo-y-desempleo-waal0';
update public.source_products set last_upload = '2026-12-18'::date, files_on_site = files_on_site + 2 where id = 'precios-prevalecientes-de-mayoristas-de-gasolina';
