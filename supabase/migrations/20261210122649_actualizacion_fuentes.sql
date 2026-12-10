-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-10)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Leyes del cuatrienio: 0 nuevas y 10 con datos cambiados en SUTRA
-- (consultado el 2026-12-10; data/fuentes/leyes-2025-2028-sutra.json). Cada ley lleva su ficha oficial como fuente.
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official', v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, date '2026-12-10'
from (values
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/160432', 'Ley 239-2026 (P. de la C. 1120) — SUTRA', '2026-12-02'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161201', 'Ley 240-2026 (P. del S. 1259) — SUTRA', '2026-12-02'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/159657', 'Ley 241-2026 (P. del S. 918) — SUTRA', '2026-12-02'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161336', 'Ley 242-2026 (P. del S. 1288) — SUTRA', '2026-12-02'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161991', 'Ley 243-2026 (P. del S. 1411) — SUTRA', '2026-12-02'),
  ('https://sutra.oslpr.org/prontuarios/leyes-aprobadas/162646', 'Ley 244-2026 (P. del S. 1551) — SUTRA', '2026-12-02'),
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
  ('P. de la C. 1120', 'house', 'Para crear la “Ley para la Regulación de la Elegibilidad Atlética Escolar Basada en la Madurez Cronológica”, a los fines de prohibir la reclasificación de estudiantes atletas con fines deportivos en Puerto Rico; establecer que la competencia se regirá por la edad cronológica y no por el grado escolar; prohibir el descenso de grado académico por motivaciones atléticas; establecer la jurisdicción del Departamento de Recreación y Deportes; y para otros fines relacionados.', 'Ley 239-2026', 'Law 239-2026', '239-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/160432', '2026-12-02', '2026-12-02', null, null),
  ('P. del S. 1259', 'senate', 'Para enmendar los Artículos 1.55 y 3.11 de la Ley 22-2000, según enmendada, conocida como la “Ley de Vehículos y Tránsito de Puerto Rico”, a los fines de reducir de seis (6) meses a tres (3) meses el tiempo de espera para que una persona menor de dieciocho (18) años, pero mayor de dieciséis (16) años, con licencia de aprendizaje, pueda obtener el certificado de licencia de conducir; y para otros fines relacionados.', 'Ley 240-2026', 'Law 240-2026', '240-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161201', '2026-12-02', '2026-12-02', 'Vehículos y Tránsito, Ley', null),
  ('P. del S. 918', 'senate', 'Para enmendar los Artículos 3, 4, 5 y 8, derogar el Artículo 9, enmendar el Artículo 10 y renumerarlo como 9, renumerar los artículos 11 y 12 como 10 y 11, enmendar el Artículo 13 y renumerarlo como 12 y renumerar los artículos 14, 15, 16, 17 y 18 como 13, 14, 15, 16 y 17 de la Ley Núm. 166-1995, según enmendada, conocida como “Ley del Programa de Desarrollo Artesanal”, a los fines de derogar su Junta Asesora; y para otros fines relacionados.', 'Ley 241-2026', 'Law 241-2026', '241-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/159657', '2026-12-02', '2026-12-02', null, null),
  ('P. del S. 1288', 'senate', 'Para crear la “Ley para la Aplicación Uniforme del Redondeo en Transacciones en Efectivo de Puerto Rico”; disponer la aplicación compulsoria del redondeo al múltiplo de cinco (5) centavos más cercano en pagos en efectivo; establecer su metodología uniforme; regular su aplicabilidad; garantizar la protección del consumidor; establecer deberes claros para los comerciantes; fijar penalidades; disponer el tratamiento contributivo del redondeo; facultar al Departamento de Asuntos del Consumidor y al Departamento de Hacienda a reglamentar, fiscalizar y auditar; y para otros fines relacionados.', 'Ley 242-2026', 'Law 242-2026', '242-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161336', '2026-12-02', '2026-12-02', null, null),
  ('P. del S. 1411', 'senate', 'Para enmendar las Secciones 8 y 9 de la Ley Núm. 139 de 26 de junio de 1968, según enmendada, conocida como “Ley de Beneficios por Incapacidad Temporal”; enmendar los Artículos 1 y 12 de la Ley Núm. 428 de 15 de mayo de 1950, según enmendada, a los fines de consolidar y uniformar la fecha de radicación de las planillas relacionadas con las contribuciones sobre los salarios pagados a los empleados, en cumplimiento con lo dispuesto en el Artículo 33 de la Ley Núm. 65-2025; armonizar las disposiciones aplicables al pago de dichas contribuciones; y para otros fines relacionados.', 'Ley 243-2026', 'Law 243-2026', '243-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161991', '2026-12-02', '2026-12-02', null, null),
  ('P. del S. 1551', 'senate', 'Para enmendar los Artículos 1 y 4, añadir unos nuevos Artículos 5 y 6, reenumerar los actuales Artículos 5, 6, 7, 8 y 9 como los Artículos 7, 8, 9, 10 y 11, y enmendar el reenumerado Artículo 9 de la Ley 51-2022, según enmendada, conocida como “Ley para prohibir el expendio y utilización de plásticos de un solo uso en todo local comercial, de venta y distribución autorizada a realizar negocios conforme a las leyes del Estado Libre Asociado de Puerto Rico”, a los fines de extender hasta el 31 de diciembre de 2031 la moratoria a las prohibiciones y penalidades dispuestas en los Artículos 4 y 6, fijar su aplicación a partir del 1ro de enero de 2032 y establecer un periodo de transición escalonada en tres fases; restituir el periodo de avisos sin penalidad; disponer informes semestrales y un informe de preparación para la vigencia a la Asamblea Legislativa; autorizar diferimientos limitados por categoría de producto; actualizar el mandato de reglamentación; modificar el título de la Ley 51-2022; y para otros fines relacionados.', 'Ley 244-2026', 'Law 244-2026', '244-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/162646', '2026-12-02', '2026-12-02', null, null),
  ('P. de la C. 871', 'house', 'Para enmendar los Artículos 1, 4 y 7 de la Ley 266-2004, según enmendada, a los fines de establecer que el plazo de notificación de la excarcelación, de cambios de estatus y/o de información del ofensor será dentro del próximo día laborable, ordenar agilizar los procesos a través del Sistema de Información de Justicia Criminal, realizar enmiendas técnicas al estatuto; establecer obligaciones adicionales para el Departamento de Justicia; y para otros fines relacionados.', 'Ley 246-2026', 'Law 246-2026', '246-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/158715', '2026-12-04', '2026-12-04', 'Registro Convictos por Delitos Sexuales y Abuso Contra Menores', null),
  ('P. de la C. 1298', 'house', 'Para enmendar el inciso (F)(2)(ii)(c) de la Sección 5 de la Ley Núm. 221 de 15 de mayo de 1948, según enmendada, mejor conocida como “Ley de Juegos de Azar y Autorización de Máquinas Tragamonedas en los Casinos”, a los fines de aumentar la asignación de fondos recurrentes destinados a la celebración de eventos hípicos en Puerto Rico con el objetivo de fomentar el turismo ecuestre e hípico; consolidar a Puerto Rico como sede de eventos hípicos de prestigio internacional; y para otros fines relacionados.', 'Ley 247-2026', 'Law 247-2026', '247-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161446', '2026-12-04', '2026-12-04', null, null),
  ('P. de la C. 1393', 'house', 'Para enmendar la Regla 60 de las Reglas de Procedimiento Civil de 2009, según enmendadas, a los fines de establecer que la devolución al remitente de una notificación-citación enviada por correo certificado, aun cuando contenga una marca o anotación postal de “Refused”, “Rechazada”, “No aceptada” o expresión análoga, no constituye diligenciamiento válido, no acredita que la parte demandada conoció la demanda o el señalamiento, no confiere jurisdicción sobre su persona y no podrá servir de fundamento para anotarle la rebeldía ni dictar sentencia en su contra; aclarar que ninguna presunción probatoria sobre el recibo de correspondencia podrá suplir el diligenciamiento requerido; disponer las alternativas procesales disponibles a la parte demandante, incluidos el reenvío por correo certificado a otra dirección de la parte demandada o la entrega personal, la conversión al procedimiento ordinario y, cuando proceda, el emplazamiento por edicto; salvaguardar el debido proceso de ley; y para otros fines relacionados.', 'Ley 248-2026', 'Law 248-2026', '248-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161966', '2026-12-04', '2026-12-04', null, null),
  ('P. de la C. 1397', 'house', 'Para enmendar la Regla 37.2 de las Reglas de Procedimiento Civil de 2009 para eliminar el inciso (q) y renumerar los incisos (r) y (s) como incisos (q) y (r); enmendar la Regla 37.5 de las Reglas de Procedimiento Civil de 2009 para eliminar el inciso (a) y renumerar los incisos (b) y (c) como incisos (a) y (b); enmendar la Regla 37.6 de las Reglas de Procedimiento Civil de 2009 para disponer que el tribunal podrá ordenar, a solicitud conjunta de las partes, una conferencia sobre transacción que presidirá un juez o jueza de igual jerarquía, distinto de quien presidirá el juicio en su fondo; encomendar al Poder Judicial la reglamentación del procedimiento para asignar dichas conferencias; y para otros fines relacionados.', 'Ley 249-2026', 'Law 249-2026', '249-2026', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/161970', '2026-12-04', '2027-02-02', null, null)
) m (code, origin, title_es, status_es, status_en, law_number, url, signed_on, effective_on, topic_es, subtopic_es)
on conflict (code) do update set
  origin = excluded.origin, title_es = excluded.title_es, status_es = excluded.status_es, status_en = excluded.status_en,
  law_number = excluded.law_number, source_id = excluded.source_id, source_locator = excluded.source_locator,
  signed_on = excluded.signed_on, effective_on = excluded.effective_on,
  topic_es = excluded.topic_es, subtopic_es = excluded.subtopic_es;

-- Medidas de los senadores (SUTRA): 5 nuevas y 6 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-10'
from (values
  ('Ficha de la medida P. del S. 1660 — SUTRA', 'https://sutra.oslpr.org/medidas/163077'),
  ('Ficha de la medida P. del S. 1659 — SUTRA', 'https://sutra.oslpr.org/medidas/163078'),
  ('Ficha de la medida R. del S. 695 — SUTRA', 'https://sutra.oslpr.org/medidas/163081'),
  ('Ficha de la medida R. C. del S. 235 — SUTRA', 'https://sutra.oslpr.org/medidas/163080'),
  ('Ficha de la medida P. del S. 1658 — SUTRA', 'https://sutra.oslpr.org/medidas/163079'),
  ('Ficha de la medida P. del S. 1551 — SUTRA', 'https://sutra.oslpr.org/medidas/162646'),
  ('Ficha de la medida P. del S. 1411 — SUTRA', 'https://sutra.oslpr.org/medidas/161991'),
  ('Ficha de la medida P. del S. 1288 — SUTRA', 'https://sutra.oslpr.org/medidas/161336'),
  ('Ficha de la medida P. del S. 1259 — SUTRA', 'https://sutra.oslpr.org/medidas/161201'),
  ('Ficha de la medida P. del S. 1033 — SUTRA', 'https://sutra.oslpr.org/medidas/160231'),
  ('Ficha de la medida P. del S. 918 — SUTRA', 'https://sutra.oslpr.org/medidas/159657')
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
  ('P. del S. 1660', 'senate', 'Para añadir una nueva Sección 1023.08A al Subcapítulo C del Capítulo 2 del Subtítulo A; enmendar el apartado (a) de la Sección 1032.01 del Subcapítulo B del Capítulo 3 del Subtítulo A; y añadir disposiciones relacionadas con la certificación, elegibilidad, fiscalización y tratamiento contributivo de determinadas entidades conducto, incluyendo sociedades, sociedades especiales, corporaciones de individuos y compañías de responsabilidad limitada cuyos ingresos sean atribuibles a enfermeros elegibles; todo ello a la Ley Núm. 1-2011, según enmendada, conocida como “Código de Rentas Internas de Puerto Rico de 2011”, a los fines de establecer una tasa preferencial fija de contribución sobre ingresos de cinco porciento (5%) sobre el ingreso neto elegible generado por enfermeros residentes de Puerto Rico que presten servicios profesionales de enfermería como contratistas o subcontratistas independientes a facilidades de salud; establecer requisitos de elegibilidad y certificación ante el Departamento de Hacienda; establecer reglas especiales para entidades conducto y compañías de responsabilidad limitada; evitar la utilización abusiva de la clasificación de contratista independiente; facultar al Secretario de Hacienda para establecer procedimientos y requisitos administrativos; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163077', 163077, 'Proyecto del Senado', '2026-12-09', 'radicada', null, 'Radicado', '2026-12-08', 1, null, null),
  ('P. del S. 1659', 'senate', 'Para enmendar el Artículo 623 del Código de Enjuiciamiento Civil de Puerto Rico de 1933, según enmendado, a fin de requerir que la parte demandante notifique la presentación de determinadas demandas de desahucio a las agencias concernidas por correo certificado y correo electrónico, y disponer la habilitación de buzones electrónicos exclusivos para recibirlas.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163078', 163078, 'Proyecto del Senado', '2026-12-09', 'radicada', null, 'Radicado', '2026-12-09', 1, null, null),
  ('R. del S. 695', 'senate', 'Para ordenar a la Comisión de Vivienda y Bienestar Social del Senado de Puerto Rico realizar una investigación exhaustiva sobre el manejo, administración, custodia, inventario, titularidad, arrendamiento, venta, segregación, transferencia y disposición de los terrenos y propiedades inmuebles bajo la titularidad, administración o control del Departamento de la Vivienda de Puerto Rico; examinar los procedimientos, controles internos y mecanismos de fiscalización utilizados por dicha agencia para garantizar la protección del patrimonio inmobiliario del gobierno; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163081', 163081, 'Resolución del Senado', '2026-12-08', 'radicada', null, 'Radicado', '2026-12-08', 1, null, null),
  ('R. C. del S. 235', 'senate', 'Para ordenarle al Registro de la Propiedad, a la Oficina de Inspección de Notarías (ODIN) y al Registro Demográfico, en colaboración con la Puerto Rico Innovation & Technology Service (PRITS), integrar, dentro de un término de un (1) año, sus bases de datos y plataformas cibernéticas a los fines de garantizar que quienes consulten al Registro de la Propiedad logren acceso a información relacionada y pertinente que obre en las bases de dato de ODIN y el Registro Demográfico.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163080', 163080, 'Resolución Conjunta del Senado', '2026-12-08', 'radicada', null, 'Radicado', '2026-12-08', 1, null, null),
  ('P. del S. 1658', 'senate', 'Para derogar el Artículo 9-A de la Ley Núm. 35 de 14 de junio de 1969, según enmendada, conocida como “Ley para Venta de Parcelas a Usufructuarios u Ocupantes”, incorporado mediante la Ley Núm. 77 de 20 de junio de 1977, a los fines de eliminar la autorización general para transmitir títulos de propiedad mediante certificaciones administrativas expedidas por el Departamento de la Vivienda y restablecer la escritura pública como instrumento ordinario para formalizar dichas transmisiones; establecer un procedimiento de transición que proteja los derechos adquiridos y las solicitudes de titulación pendientes; garantizar el acceso gratuito o subsidiado a los servicios notariales para las familias de escasos y moderados recursos económicos; establecer mecanismos de fiscalización, autenticación y transparencia; y para otros fines relacionados.', 'Radicada', 'Filed', null, 'https://sutra.oslpr.org/medidas/163079', 163079, 'Proyecto del Senado', '2026-12-08', 'radicada', null, 'Radicado', '2026-12-08', 1, null, null),
  ('P. del S. 1551', 'senate', 'Para enmendar los Artículos 1 y 4, añadir unos nuevos Artículos 5 y 6, reenumerar los actuales Artículos 5, 6, 7, 8 y 9 como los Artículos 7, 8, 9, 10 y 11, y enmendar el reenumerado Artículo 9 de la Ley 51-2022, según enmendada, conocida como “Ley para prohibir el expendio y utilización de plásticos de un solo uso en todo local comercial, de venta y distribución autorizada a realizar negocios conforme a las leyes del Estado Libre Asociado de Puerto Rico”, a los fines de extender hasta el 31 de diciembre de 2031 la moratoria a las prohibiciones y penalidades dispuestas en los Artículos 4 y 6, fijar su aplicación a partir del 1ro de enero de 2032 y establecer un periodo de transición escalonada en tres fases; restituir el periodo de avisos sin penalidad; disponer informes semestrales y un informe de preparación para la vigencia a la Asamblea Legislativa; autorizar diferimientos limitados por categoría de producto; actualizar el mandato de reglamentación; modificar el título de la Ley 51-2022; y para otros fines relacionados.', 'Ley 244-2026', 'Law 244-2026', null, 'https://sutra.oslpr.org/medidas/162646', 162646, 'Proyecto del Senado', '2026-10-15', 'ley', '2026-12-02', 'Enviado a la Gobernadora', '2026-12-01', 20, null, null),
  ('P. del S. 1411', 'senate', 'Para enmendar las Secciones 8 y 9 de la Ley Núm. 139 de 26 de junio de 1968, según enmendada, conocida como “Ley de Beneficios por Incapacidad Temporal”; enmendar los Artículos 1 y 12 de la Ley Núm. 428 de 15 de mayo de 1950, según enmendada, a los fines de consolidar y uniformar la fecha de radicación de las planillas relacionadas con las contribuciones sobre los salarios pagados a los empleados, en cumplimiento con lo dispuesto en el Artículo 33 de la Ley Núm. 65-2025; armonizar las disposiciones aplicables al pago de dichas contribuciones; y para otros fines relacionados.', 'Ley 243-2026', 'Law 243-2026', 'A-135', 'https://sutra.oslpr.org/medidas/161991', 161991, 'Proyecto del Senado', '2026-08-20', 'ley', '2026-12-02', 'Enviado a la Gobernadora', '2026-12-01', 24, null, null),
  ('P. del S. 1288', 'senate', 'Para crear la “Ley para la Aplicación Uniforme del Redondeo en Transacciones en Efectivo de Puerto Rico”; disponer la aplicación compulsoria del redondeo al múltiplo de cinco (5) centavos más cercano en pagos en efectivo; establecer su metodología uniforme; regular su aplicabilidad; garantizar la protección del consumidor; establecer deberes claros para los comerciantes; fijar penalidades; disponer el tratamiento contributivo del redondeo; facultar al Departamento de Asuntos del Consumidor y al Departamento de Hacienda a reglamentar, fiscalizar y auditar; y para otros fines relacionados.', 'Ley 242-2026', 'Law 242-2026', null, 'https://sutra.oslpr.org/medidas/161336', 161336, 'Proyecto del Senado', '2026-05-26', 'ley', '2026-12-02', 'Enviado a la Gobernadora', '2026-12-01', 23, null, null),
  ('P. del S. 1259', 'senate', 'Para enmendar los Artículos 1.55 y 3.11 de la Ley 22-2000, según enmendada, conocida como la “Ley de Vehículos y Tránsito de Puerto Rico”, a los fines de reducir de seis (6) meses a tres (3) meses el tiempo de espera para que una persona menor de dieciocho (18) años, pero mayor de dieciséis (16) años, con licencia de aprendizaje, pueda obtener el certificado de licencia de conducir; y para otros fines relacionados.', 'Ley 240-2026', 'Law 240-2026', null, 'https://sutra.oslpr.org/medidas/161201', 161201, 'Proyecto del Senado', '2026-05-11', 'ley', '2026-12-02', 'Enviado a la Gobernadora', '2026-11-18', 22, null, null),
  ('P. del S. 1033', 'senate', 'Para enmendar el inciso (1) (a) y (b), inciso (2) (a), (b), (c) y (d), así como el inciso (3)(a), y añadir un inciso (4)(e), (f), (g) y (h) al Artículo 77 de la Ley Núm. 75 de 2 de julio de 1984, según enmendada, conocida como “Ley Notarial de Puerto Rico”, a los fines de establecer una estructura uniforme de honorarios notariales obligatorios; fijar tarifas mínimas; limitar la discreción en la negociación de honorarios notariales y requerir el pago inmediato de todos los aranceles y honorarios al momento de la autorización del instrumento público; para imponer penalidades por su incumplimiento; y para otros fines relacionados.', 'Aprobada por el Senado', 'Passed the Senate', null, 'https://sutra.oslpr.org/medidas/160231', 160231, 'Proyecto del Senado', '2026-01-30', 'aprobada_senado', '2026-06-23', 'Vista Pública: Audiencias 1', '2026-12-07', 17, null, null),
  ('P. del S. 918', 'senate', 'Para enmendar los Artículos 3, 4, 5 y 8, derogar el Artículo 9, enmendar el Artículo 10 y renumerarlo como 9, renumerar los artículos 11 y 12 como 10 y 11, enmendar el Artículo 13 y renumerarlo como 12 y renumerar los artículos 14, 15, 16, 17 y 18 como 13, 14, 15, 16 y 17 de la Ley Núm. 166-1995, según enmendada, conocida como “Ley del Programa de Desarrollo Artesanal”, a los fines de derogar su Junta Asesora; y para otros fines relacionados.', 'Ley 241-2026', 'Law 241-2026', 'A-093', 'https://sutra.oslpr.org/medidas/159657', 159657, 'Proyecto del Senado', '2026-01-12', 'ley', '2026-12-02', 'Enviado a la Gobernadora', '2026-12-01', 24, null, null)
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
  'P. del S. 1660', 'P. del S. 1659', 'R. del S. 695', 'R. C. del S. 235', 'P. del S. 1658', 'P. del S. 1551', 'P. del S. 1411', 'P. del S. 1288', 'P. del S. 1259', 'P. del S. 1033', 'P. del S. 918')
  and not exists (select 1 from (values
  ('P. del S. 1660', 'M-904'),
  ('P. del S. 1659', 'M-914'),
  ('R. del S. 695', 'M-895'),
  ('R. del S. 695', 'M-978'),
  ('R. C. del S. 235', 'M-895'),
  ('R. C. del S. 235', 'M-978'),
  ('P. del S. 1658', 'M-895'),
  ('P. del S. 1658', 'M-978'),
  ('P. del S. 1551', 'M-905'),
  ('P. del S. 1551', 'M-919'),
  ('P. del S. 1411', 'M-896'),
  ('P. del S. 1411', 'M-977'),
  ('P. del S. 1288', 'M-904'),
  ('P. del S. 1259', 'M-918'),
  ('P. del S. 1259', 'M-915'),
  ('P. del S. 1259', 'M-911'),
  ('P. del S. 1259', 'M-914'),
  ('P. del S. 1259', 'M-916'),
  ('P. del S. 1259', 'M-920'),
  ('P. del S. 1259', 'M-910'),
  ('P. del S. 1259', 'M-912'),
  ('P. del S. 1033', 'M-896'),
  ('P. del S. 1033', 'M-916'),
  ('P. del S. 918', 'M-896'),
  ('P. del S. 918', 'M-977')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('P. del S. 1660', 'https://sutra.oslpr.org/medidas/163077', 1, 'author', 'Gregorio Matías Rosario', false, 'senate', 'PNP', 'Gregorio Matías Rosario', 'Senador por Acumulación, PNP', 'M-904'),
  ('P. del S. 1659', 'https://sutra.oslpr.org/medidas/163078', 1, 'author', 'Jamie Barlucea Rodríguez', false, 'senate', 'PNP', 'Jamie Barlucea Rodríguez', 'Senador Distrito V (Ponce), PNP', 'M-914'),
  ('R. del S. 695', 'https://sutra.oslpr.org/medidas/163081', 1, 'author', 'María de L. Santiago Negrón', false, 'senate', 'PIP', 'María de Lourdes Santiago Negrón', 'Senador por Acumulación, PIP', 'M-895'),
  ('R. del S. 695', 'https://sutra.oslpr.org/medidas/163081', 2, 'author', 'Adrián González Costa', false, 'senate', 'PIP', 'Adrián González Costa', 'Senador por Acumulación, PIP', 'M-978'),
  ('R. C. del S. 235', 'https://sutra.oslpr.org/medidas/163080', 1, 'author', 'María de L. Santiago Negrón', false, 'senate', 'PIP', 'María de Lourdes Santiago Negrón', 'Senador por Acumulación, PIP', 'M-895'),
  ('R. C. del S. 235', 'https://sutra.oslpr.org/medidas/163080', 2, 'author', 'Adrián González Costa', false, 'senate', 'PIP', 'Adrián González Costa', 'Senador por Acumulación, PIP', 'M-978'),
  ('P. del S. 1658', 'https://sutra.oslpr.org/medidas/163079', 1, 'author', 'María de L. Santiago Negrón', false, 'senate', 'PIP', 'María de Lourdes Santiago Negrón', 'Senador por Acumulación, PIP', 'M-895'),
  ('P. del S. 1658', 'https://sutra.oslpr.org/medidas/163079', 2, 'author', 'Adrián González Costa', false, 'senate', 'PIP', 'Adrián González Costa', 'Senador por Acumulación, PIP', 'M-978'),
  ('P. del S. 1551', 'https://sutra.oslpr.org/medidas/162646', 1, 'author', 'Nitza Moran Trinidad', false, 'senate', 'PNP', 'Nitza Moran Trinidad', 'Senador Distrito I (San Juan), PNP', 'M-905'),
  ('P. del S. 1551', 'https://sutra.oslpr.org/medidas/162646', 2, 'coauthor', 'Marissa Jiménez Santoni', false, 'senate', 'PNP', 'Marissa Jiménez Santoni', 'Senador Distrito VIII (Carolina), PNP', 'M-919'),
  ('P. del S. 1411', 'https://sutra.oslpr.org/medidas/161991', 1, 'author', 'Thomas Rivera Schatz', false, 'senate', 'PNP', 'Thomas Rivera Schatz', 'Senador por Acumulación, PNP', 'M-896'),
  ('P. del S. 1411', 'https://sutra.oslpr.org/medidas/161991', 2, 'author', null, true, 'senate', 'PNP', 'Miembros PNP -', 'Senador de Mayoría, PNP', 'M-977'),
  ('P. del S. 1288', 'https://sutra.oslpr.org/medidas/161336', 1, 'author', 'Gregorio Matías Rosario', false, 'senate', 'PNP', 'Gregorio Matías Rosario', 'Senador por Acumulación, PNP', 'M-904'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 1, 'author', 'Luis Daniel Colón La Santa', false, 'senate', 'PNP', 'Luis D. Colón La Santa', 'Senador Distrito VII (Humacao), PNP', 'M-918'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 2, 'coauthor', 'Rafael Santos Ortiz', false, 'senate', 'PNP', 'Rafael Santos Ortiz', 'Senador Distrito VI (Guayama), PNP', 'M-915'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 3, 'coauthor', 'Jeison Rosa Ramos', false, 'senate', 'PNP', 'Jeison Rosa Ramos', 'Senador Distrito IV (Aguadilla), PNP', 'M-911'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 4, 'coauthor', 'Jamie Barlucea Rodríguez', false, 'senate', 'PNP', 'Jamie Barlucea Rodríguez', 'Senador Distrito V (Ponce), PNP', 'M-914'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 5, 'coauthor', 'Wilmer Reyes Berríos', false, 'senate', 'PNP', 'Wilmer Reyes Berríos', 'Senador Distrito VI (Guayama), PNP', 'M-916'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 6, 'coauthor', 'Héctor Joaquín Sánchez Álvarez', false, 'senate', 'PNP', 'Héctor J. Sánchez Álvarez', 'Senador Distrito VIII (Carolina), PNP', 'M-920'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 7, 'coauthor', 'Héctor Gabriel González López', false, 'senate', 'PNP', 'Héctor G. González López', 'Senador Distrito III (Arecibo), PNP', 'M-910'),
  ('P. del S. 1259', 'https://sutra.oslpr.org/medidas/161201', 8, 'coauthor', 'Karen Michelle Román Rodríguez', false, 'senate', 'PNP', 'Karen M. Román Rodríguez', 'Senador Distrito IV (Aguadilla), PNP', 'M-912'),
  ('P. del S. 1033', 'https://sutra.oslpr.org/medidas/160231', 1, 'author', 'Thomas Rivera Schatz', false, 'senate', 'PNP', 'Thomas Rivera Schatz', 'Senador por Acumulación, PNP', 'M-896'),
  ('P. del S. 1033', 'https://sutra.oslpr.org/medidas/160231', 2, 'coauthor', 'Wilmer Reyes Berríos', false, 'senate', 'PNP', 'Wilmer Reyes Berríos', 'Senador Distrito VI (Guayama), PNP', 'M-916'),
  ('P. del S. 918', 'https://sutra.oslpr.org/medidas/159657', 1, 'author', 'Thomas Rivera Schatz', false, 'senate', 'PNP', 'Thomas Rivera Schatz', 'Senador por Acumulación, PNP', 'M-896'),
  ('P. del S. 918', 'https://sutra.oslpr.org/medidas/159657', 2, 'author', null, true, 'senate', 'PNP', 'Miembros PNP -', 'Senador de Mayoría, PNP', 'M-977')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Medidas de los representantes (SUTRA): 0 nuevas y 8 con cambios

-- Fuentes: la ficha de cada medida en SUTRA
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, date '2026-12-10'
from (values
  ('Ficha de la medida R. C. de la C. 409 — SUTRA', 'https://sutra.oslpr.org/medidas/162448'),
  ('Ficha de la medida R. de la C. 786 — SUTRA', 'https://sutra.oslpr.org/medidas/162050'),
  ('Ficha de la medida P. de la C. 1397 — SUTRA', 'https://sutra.oslpr.org/medidas/161970'),
  ('Ficha de la medida P. de la C. 1393 — SUTRA', 'https://sutra.oslpr.org/medidas/161966'),
  ('Ficha de la medida P. de la C. 1298 — SUTRA', 'https://sutra.oslpr.org/medidas/161446'),
  ('Ficha de la medida R. C. de la C. 353 — SUTRA', 'https://sutra.oslpr.org/medidas/161247'),
  ('Ficha de la medida P. de la C. 1120 — SUTRA', 'https://sutra.oslpr.org/medidas/160432'),
  ('Ficha de la medida P. de la C. 871 — SUTRA', 'https://sutra.oslpr.org/medidas/158715')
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
  ('R. C. de la C. 409', 'house', 'Para denominar con el nombre de José Antonio “El Olímpico” Valentín Méndez el complejo recreativo ubicado en el Municipio Autónomo de Manatí; ordenar la instalación, en dichas facilidades, de una tarja conmemorativa que reseñe la trayectoria deportiva del homenajeado; ordenar al Municipio Autónomo de Manatí, titular de dichas facilidades, realizar las gestiones necesarias para dar fiel cumplimiento a esta Resolución Conjunta; y para otros fines relacionados.', 'Firmada', 'Signed', null, 'https://sutra.oslpr.org/medidas/162448', 162448, 'Resolución Conjunta de la Cámara', '2026-09-29', 'firmada', '2026-12-03', 'Res. Conj. 92-2026', '2026-12-03', 24, null, null),
  ('R. de la C. 786', 'house', 'Para ordenar a la Comisión de Educación de la Cámara de Representantes de Puerto Rico realizar una investigación exhaustiva sobre las prácticas de las instituciones educativas privadas de Puerto Rico relacionadas con la preparación y requerimiento de listas de materiales escolares a sus estudiantes; el costo que dichas listas representa para los padres, madres y encargados; la naturaleza, cantidad y razonabilidad de los artículos requeridos; la exigencia de marcas comerciales específicas; la inclusión de productos de limpieza, higiene, oficina y otros artículos que puedan constituir gastos ordinarios de operación de la institución; los mecanismos existentes para informar previamente dichos costos a las familias; la reglamentación y fiscalización aplicable a estas prácticas; y para otros fines relacionados.', 'En comisión', 'In committee', null, 'https://sutra.oslpr.org/medidas/162050', 162050, 'Resolución de la Cámara', '2026-08-31', 'comision', '2026-09-01', 'Remitido a Comisión de Calendarios y Reglas Especiales de Debate de la Cámara', '2026-12-04', 7, null, null),
  ('P. de la C. 1397', 'house', 'Para enmendar la Regla 37.2 de las Reglas de Procedimiento Civil de 2009 para eliminar el inciso (q) y renumerar los incisos (r) y (s) como incisos (q) y (r); enmendar la Regla 37.5 de las Reglas de Procedimiento Civil de 2009 para eliminar el inciso (a) y renumerar los incisos (b) y (c) como incisos (a) y (b); enmendar la Regla 37.6 de las Reglas de Procedimiento Civil de 2009 para disponer que el tribunal podrá ordenar, a solicitud conjunta de las partes, una conferencia sobre transacción que presidirá un juez o jueza de igual jerarquía, distinto de quien presidirá el juicio en su fondo; encomendar al Poder Judicial la reglamentación del procedimiento para asignar dichas conferencias; y para otros fines relacionados.', 'Ley 249-2026', 'Law 249-2026', 'A-150', 'https://sutra.oslpr.org/medidas/161970', 161970, 'Proyecto de la Cámara', '2026-08-19', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 23, null, null),
  ('P. de la C. 1393', 'house', 'Para enmendar la Regla 60 de las Reglas de Procedimiento Civil de 2009, según enmendadas, a los fines de establecer que la devolución al remitente de una notificación-citación enviada por correo certificado, aun cuando contenga una marca o anotación postal de “Refused”, “Rechazada”, “No aceptada” o expresión análoga, no constituye diligenciamiento válido, no acredita que la parte demandada conoció la demanda o el señalamiento, no confiere jurisdicción sobre su persona y no podrá servir de fundamento para anotarle la rebeldía ni dictar sentencia en su contra; aclarar que ninguna presunción probatoria sobre el recibo de correspondencia podrá suplir el diligenciamiento requerido; disponer las alternativas procesales disponibles a la parte demandante, incluidos el reenvío por correo certificado a otra dirección de la parte demandada o la entrega personal, la conversión al procedimiento ordinario y, cuando proceda, el emplazamiento por edicto; salvaguardar el debido proceso de ley; y para otros fines relacionados.', 'Ley 248-2026', 'Law 248-2026', 'A-146', 'https://sutra.oslpr.org/medidas/161966', 161966, 'Proyecto de la Cámara', '2026-08-19', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 23, null, null),
  ('P. de la C. 1298', 'house', 'Para enmendar el inciso (F)(2)(ii)(c) de la Sección 5 de la Ley Núm. 221 de 15 de mayo de 1948, según enmendada, mejor conocida como “Ley de Juegos de Azar y Autorización de Máquinas Tragamonedas en los Casinos”, a los fines de aumentar la asignación de fondos recurrentes destinados a la celebración de eventos hípicos en Puerto Rico con el objetivo de fomentar el turismo ecuestre e hípico; consolidar a Puerto Rico como sede de eventos hípicos de prestigio internacional; y para otros fines relacionados.', 'Ley 247-2026', 'Law 247-2026', 'A-120', 'https://sutra.oslpr.org/medidas/161446', 161446, 'Proyecto de la Cámara', '2026-06-04', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 28, null, null),
  ('R. C. de la C. 353', 'house', 'Para ordenar al Superintendente de la Policía de Puerto Rico a establecer un periodo de amnistía de sesenta (60) días para la entrega voluntaria de armas de fuego ilegales, legales, heredadas, pertenecientes a personas fallecidas, o con licencias vencidas; establecer mecanismos claros de recopilación, análisis y divulgación de datos que permitan medir su impacto real sobre la seguridad pública; disponer para la publicidad; requerir la presentación de informes; establecer que no se procesarán criminalmente a las personas que entreguen armas de fuego; establecer la responsabilidad investigativa coordinada del Instituto de Ciencias Forenses; proveer para que se puedan legalizar licencias vencidas o registrar armas legalmente obtenidas; disponer para la aprobación y/o enmiendas de reglamentos; y para otros fines relacionados.', 'Firmada', 'Signed', null, 'https://sutra.oslpr.org/medidas/161247', 161247, 'Resolución Conjunta de la Cámara', '2026-05-14', 'firmada', '2026-12-03', 'Res. Conj. 93-2026', '2026-12-03', 24, null, null),
  ('P. de la C. 1120', 'house', 'Para crear la “Ley para la Regulación de la Elegibilidad Atlética Escolar Basada en la Madurez Cronológica”, a los fines de prohibir la reclasificación de estudiantes atletas con fines deportivos en Puerto Rico; establecer que la competencia se regirá por la edad cronológica y no por el grado escolar; prohibir el descenso de grado académico por motivaciones atléticas; establecer la jurisdicción del Departamento de Recreación y Deportes; y para otros fines relacionados.', 'Ley 239-2026', 'Law 239-2026', null, 'https://sutra.oslpr.org/medidas/160432', 160432, 'Proyecto de la Cámara', '2026-02-10', 'ley', '2026-12-02', 'Enviado a la Gobernadora', '2026-11-17', 31, null, null),
  ('P. de la C. 871', 'house', 'Para enmendar los Artículos 1, 4 y 7 de la Ley 266-2004, según enmendada, a los fines de establecer que el plazo de notificación de la excarcelación, de cambios de estatus y/o de información del ofensor será dentro del próximo día laborable, ordenar agilizar los procesos a través del Sistema de Información de Justicia Criminal, realizar enmiendas técnicas al estatuto; establecer obligaciones adicionales para el Departamento de Justicia; y para otros fines relacionados.', 'Ley 246-2026', 'Law 246-2026', 'A-074', 'https://sutra.oslpr.org/medidas/158715', 158715, 'Proyecto de la Cámara', '2025-09-23', 'ley', '2026-12-04', 'Enviado a la Gobernadora', '2026-12-03', 25, null, null)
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
  'R. C. de la C. 409', 'R. de la C. 786', 'P. de la C. 1397', 'P. de la C. 1393', 'P. de la C. 1298', 'R. C. de la C. 353', 'P. de la C. 1120', 'P. de la C. 871')
  and not exists (select 1 from (values
  ('R. C. de la C. 409', 'M-946'),
  ('R. de la C. 786', 'M-941'),
  ('P. de la C. 1397', 'M-969'),
  ('P. de la C. 1397', 'M-976'),
  ('P. de la C. 1393', 'M-969'),
  ('P. de la C. 1393', 'M-976'),
  ('P. de la C. 1298', 'M-969'),
  ('P. de la C. 1298', 'M-976'),
  ('R. C. de la C. 353', 'M-942'),
  ('P. de la C. 1120', 'M-959'),
  ('P. de la C. 1120', 'M-946'),
  ('P. de la C. 1120', 'M-931'),
  ('P. de la C. 1120', 'M-970'),
  ('P. de la C. 1120', 'M-950'),
  ('P. de la C. 871', 'M-969'),
  ('P. de la C. 871', 'M-976')
  ) v (code, member) where v.code = m.code and v.member = ms.source_member_id);

-- Autores y coautores, en el orden de SUTRA
insert into public.measure_sponsors (measure_id, position, role, person_id, is_group, chamber, party_code,
                                     name_source, title_source, source_member_id, source_id)
select m.id, v.pos::smallint, v.role, p.id, v.is_group::boolean, v.chamber, v.party, v.name_source, v.title_source, v.member,
       (select s.id from public.sources s where s.url = v.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA' order by s.id limit 1)
from (values
  ('R. C. de la C. 409', 'https://sutra.oslpr.org/medidas/162448', 1, 'author', 'Jerry Nieves Rosario', false, 'house', 'PNP', 'Jerry Nieves Rosario', 'Representante por Distrito 13, PNP', 'M-946'),
  ('R. de la C. 786', 'https://sutra.oslpr.org/medidas/162050', 1, 'author', 'Yashira Lebrón Rodríguez', false, 'house', 'PNP', 'Yashira M. Lebrón Rodríguez', 'Representante por Distrito 8, PNP', 'M-941'),
  ('P. de la C. 1397', 'https://sutra.oslpr.org/medidas/161970', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1397', 'https://sutra.oslpr.org/medidas/161970', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1393', 'https://sutra.oslpr.org/medidas/161966', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1393', 'https://sutra.oslpr.org/medidas/161966', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('P. de la C. 1298', 'https://sutra.oslpr.org/medidas/161446', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 1298', 'https://sutra.oslpr.org/medidas/161446', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976'),
  ('R. C. de la C. 353', 'https://sutra.oslpr.org/medidas/161247', 1, 'author', 'Félix Pacheco Burgos', false, 'house', 'PNP', 'Félix E. Pacheco Burgos', 'Representante por Distrito 9, PNP', 'M-942'),
  ('P. de la C. 1120', 'https://sutra.oslpr.org/medidas/160432', 1, 'author', 'Luis "Josean" Jiménez Torres', false, 'house', 'PNP', 'Luis J. Jiménez Torres', 'Representante por Distrito 26, PNP', 'M-959'),
  ('P. de la C. 1120', 'https://sutra.oslpr.org/medidas/160432', 2, 'author', 'Jerry Nieves Rosario', false, 'house', 'PNP', 'Jerry Nieves Rosario', 'Representante por Distrito 13, PNP', 'M-946'),
  ('P. de la C. 1120', 'https://sutra.oslpr.org/medidas/160432', 3, 'coauthor', 'María de Lourdes Ramos Rivera', false, 'house', 'PNP', 'María de Lourdes Ramos Rivera', 'Representante por Acumulación , PNP', 'M-931'),
  ('P. de la C. 1120', 'https://sutra.oslpr.org/medidas/160432', 4, 'coauthor', 'Carmen Medina Calderón', false, 'house', 'PNP', 'Carmen Medina Calderón', 'Representante por Distrito 37, PNP', 'M-970'),
  ('P. de la C. 1120', 'https://sutra.oslpr.org/medidas/160432', 5, 'coauthor', 'Wilson J. Román López', false, 'house', 'PNP', 'Wilson J. Román López', 'Representante por Distrito 17, PNP', 'M-950'),
  ('P. de la C. 871', 'https://sutra.oslpr.org/medidas/158715', 1, 'author', 'Carlos "Johnny" Méndez Núñez', false, 'house', 'PNP', 'Carlos J. Méndez Núñez', 'Representante por Distrito 36, PNP', 'M-969'),
  ('P. de la C. 871', 'https://sutra.oslpr.org/medidas/158715', 2, 'author', null, true, 'house', 'PNP', 'Miembros PNP -', 'Representante de Mayoría, PNP', 'M-976')
) v (code, url, pos, role, persona, is_group, chamber, party, name_source, title_source, member)
join public.measures m on m.code = v.code
left join lateral (select p.id from public.people p where p.full_name = v.persona order by p.id limit 1) p on true
on conflict (measure_id, source_member_id) do update set
  position = excluded.position, role = excluded.role, person_id = excluded.person_id, is_group = excluded.is_group,
  chamber = excluded.chamber, party_code = excluded.party_code, name_source = excluded.name_source,
  title_source = excluded.title_source, source_id = excluded.source_id;

-- Reglamentos (Departamento de Estado): 8 nuevos, 4 con cambios y 8 PDF nuevos

-- Fuente: el registro oficial (una sola fila; el PDF oficial de cada reglamento va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Registro de Reglamentos («Reglamentos Registrados»)', 'Departamento de Estado de Puerto Rico', 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx', '2026-12-10'::date
where not exists (select 1 from public.sources s where s.url = 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx');
update public.sources set accessed_on = '2026-12-10'::date where url = 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx' and accessed_on < '2026-12-10'::date;

insert into public.regulations (number, agency, org_node, title, filed_on, filed_text, status, status_es, pdf_url, pdf_en_url, search, first_seen, removed_on, source_id)
select v.number, v.agency, v.org_node, v.title, v.filed_on::date, v.filed_text, v.status, v.status_es, v.pdf_url, v.pdf_en_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx' order by s.id limit 1)
from (values
  ('9124', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'REGLAMENTO DE LA UNIDAD DE PROCESAMIENTO ADMINISTRATIVO DISCIPLINARIO.EL PROPOSITO DE ESTE REGLAMENTO ES ESTABLECER LAS NORMAS Y PROCEDIMIENTOS REFERENTES AL RECIBO, PRESENTACION, INVESTIGACION, EVALUACION, ADJUDICACION, REVISION Y CUMPLIMIENTO DE LOS CASOS QUE SE TRAMITEN ANTE LA UNIDAD DE PROCESAMIENTO ADMINISTRATIVO DISCIPLINARIO (UPAD), CONFORMIDAD CON LAS DISPOSICIONES DE LA LEY NUM. 2-1988 Y EL PLAN REORGANIZACION NUM. 1-2012.', '2019-11-14', '14-Nov-2019', 'repealed', 'Derogado', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9124.pdf', null, '9124 panel sobre el fiscal especial independiente reglamento de la unidad de procesamiento administrativo disciplinario el proposito de este reglamento es establecer las normas y procedimientos referentes al recibo presentacion investigacion evaluacion adjudicacion revision y cumplimiento de los casos que se tramiten ante la unidad de procesamiento administrativo disciplinario upad conformidad con las disposiciones de la ley num 2 1988 y el plan reorganizacion num 1 2012', '2026-12-04', null),
  ('9125', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'NORMAS Y PROCEDIMIENTOS PARA LA OBTENCION, MANEJO Y DISPOSICION DE HUELLAS DACTILARES Y FOTOGRAFIAS TOMADAS A IMPUTADOS ANTE EL PANEL SOBRE EL FISCAL ESPECIAL INDEPENDIENTE. EL PROPOSITO DE ESTAS NORMAS ES ESTABLECER UN PROCEDIMIENTO CONFORME A DERECHO SOBRE LA PRACTICA DE TOMA DE LAS HUELLAS DACTILARES Y FOTOGRAFIAS DE IMPUTADOS BAJO LA JURISDICCION DEL PFEI.', '2019-11-14', '14-Nov-2019', 'repealed', 'Derogado', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9125.pdf', null, '9125 panel sobre el fiscal especial independiente normas y procedimientos para la obtencion manejo y disposicion de huellas dactilares y fotografias tomadas a imputados ante el panel sobre el fiscal especial independiente el proposito de estas normas es establecer un procedimiento conforme a derecho sobre la practica de toma de las huellas dactilares y fotografias de imputados bajo la jurisdiccion del pfei', '2026-12-04', null),
  ('9126', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'REGLAMENTO PARA ESTABLECER LA POLITICA PUBLICA Y EL PROCEDIMIENTO PARA ATENDER QUERELLAS POR HOSTIGAMIENTO SEXUAL EN EL EMPLEO. ESTA POLITICA TIENE EL PROPOSITO DE TOMAR LAS MEDIDAS NECESARIAS PARA PREVENIR Y PROHIBIR TODA CONDUCTA DE HOSTIGAMIENTO SEXUAL EN EL PANEL SOBRE EL FISCAL ESPECIAL INDEPENDIENTE, EN ADELANTE PFEI, DE CONFORMIDAD CON NUESTRO ORDENAMIENTO LEGAL.', '2019-11-14', '14-Nov-2019', 'repealed', 'Derogado', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9126.pdf', null, '9126 panel sobre el fiscal especial independiente reglamento para establecer la politica publica y el procedimiento para atender querellas por hostigamiento sexual en el empleo esta politica tiene el proposito de tomar las medidas necesarias para prevenir y prohibir toda conducta de hostigamiento sexual en el panel sobre el fiscal especial independiente en adelante pfei de conformidad con nuestro ordenamiento legal', '2026-12-04', null),
  ('9734', 'Administración de Servicios Generales', 'asg', 'Reglamento Uniforme de Compras, Licitaciones y Contrataciones de Bienes, Obras y Servicios No Profesionales de la Administracion de Servicios Generales del Gobierno de Puerto Rico', '2026-02-09', '09-Feb-2026', 'amended', 'Enmendado', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9734.pdf', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9734ING.pdf', '9734 administracion de servicios generales reglamento uniforme de compras licitaciones y contrataciones de bienes obras y servicios no profesionales de la administracion de servicios generales del gobierno de puerto rico', '2026-12-04', null),
  ('9819', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'REGLAMENTO PARA LA EVALUACIÓN Y PROCESAMIENTO EXPEDITO DE LAS SOLICITUDES DE INFORMACIÓN PÚBLICA BAJO LA CUSTODIA DE LA OFICINA DEL PANEL SOBRE EL FISCAL ESPECIAL INDEPENDIENTE', '2026-12-04', '04-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9819.pdf', null, '9819 panel sobre el fiscal especial independiente reglamento para la evaluacion y procesamiento expedito de las solicitudes de informacion publica bajo la custodia de la oficina del panel sobre el fiscal especial independiente', '2026-12-10', null),
  ('9820', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'REGLAMENTO PARA EL MANEJO DEL ARMAS DE FUEGO Y MUNICIONES DE LA OFICINA DEL PANEL SOBRE EL FISCAL ESPECIAL INDEPENDIENTE.', '2026-12-04', '04-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9820.pdf', null, '9820 panel sobre el fiscal especial independiente reglamento para el manejo del armas de fuego y municiones de la oficina del panel sobre el fiscal especial independiente', '2026-12-10', null),
  ('9821', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'RECLAMENTO DE LA UNIDAD DE PROCESAMIENTO ADMINISTRATIVO DISCIPLINARIO', '2026-12-04', '04-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9821.pdf', null, '9821 panel sobre el fiscal especial independiente reclamento de la unidad de procesamiento administrativo disciplinario', '2026-12-10', null),
  ('9822', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'REGLAMENTO PARA LA OBTENCIÓN, MANEJO Y DISPOSICIÓN DE HUELLAS DACTILARES Y FOTOGRAFÍAS TOMADAS A IMPUTADOS DE DELITO ANTE EL PANEL SOBRE EL FISCAL ESPECIAL INDEPENDIENTE', '2026-12-04', '04-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9822.pdf', null, '9822 panel sobre el fiscal especial independiente reglamento para la obtencion manejo y disposicion de huellas dactilares y fotografias tomadas a imputados de delito ante el panel sobre el fiscal especial independiente', '2026-12-10', null),
  ('9823', 'Panel sobre el Fiscal Especial Independiente', 'fei', 'PROTOCOLO PARA LA PREVENCION Y MANEJ0 DE CASOS DE HOSTIGAMIENTO SEXUAL EN EL EMPLEO', '2026-12-04', '04-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9823.pdf', null, '9823 panel sobre el fiscal especial independiente protocolo para la prevencion y manej0 de casos de hostigamiento sexual en el empleo', '2026-12-10', null),
  ('9824', 'Administración de Servicios Generales', 'asg', 'ENMIENDAS AL REGLAMENTO NÚM. 9734, REGLAMENTO UNIFORME DE COMPRAS, LICITACIONES Y CONTRATACIONES DE BIENES, OBRAS Y SERVICIOS NO PROFESIONALES DE LA ADMINISTRACIÓN DE SERVICIOS GENERALES DEL GOBIERNO DE PUERTO RICO', '2026-12-07', '07-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9824.pdf', null, '9824 administracion de servicios generales enmiendas al reglamento num 9734 reglamento uniforme de compras licitaciones y contrataciones de bienes obras y servicios no profesionales de la administracion de servicios generales del gobierno de puerto rico', '2026-12-10', null),
  ('9825', 'Departamento de Transportación y Obras Públicas', 'dtop', 'REGLAMENTO PARA LA OPERACIÓN DEL CENTRO DE COORDINACIÓN DE EXCAVACIONES Y DEMOLICIONES DE LA DIRECTORIA DE EXCAVACIONES, DEMOLICIONES Y TUBERÍA ADSCRITA AL DEPARTAMENTO DE TRANSPORTACIÓN Y OBRAS PÚBLICAS', '2026-12-07', '07-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9825.pdf', null, '9825 departamento de transportacion y obras publicas reglamento para la operacion del centro de coordinacion de excavaciones y demoliciones de la directoria de excavaciones demoliciones y tuberia adscrita al departamento de transportacion y obras publicas', '2026-12-10', null),
  ('9826', 'Autoridad de Tierras de PR', 'tierras', 'REGLAMENTO PARA LA ADMINISTRACIÓN DEL FONDO DE MEJORAS MUNICIPALES BAJO EL PROGRAMA DE INFRAESTRUCTURA RURAL.', '2026-12-08', '08-Dic-2026', 'active', 'Activo', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9826.pdf', null, '9826 autoridad de tierras de pr reglamento para la administracion del fondo de mejoras municipales bajo el programa de infraestructura rural', '2026-12-10', null)
) v (number, agency, org_node, title, filed_on, filed_text, status, status_es, pdf_url, pdf_en_url, search, first_seen, removed_on)
on conflict (number, agency) do update set org_node = excluded.org_node, title = excluded.title, filed_on = excluded.filed_on,
  filed_text = excluded.filed_text, status = excluded.status, status_es = excluded.status_es, pdf_url = excluded.pdf_url,
  pdf_en_url = excluded.pdf_en_url, search = excluded.search, removed_on = excluded.removed_on;

-- PDF de los reglamentos recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, '2026-12-10'::date
from (values
  ('Reglamento 9819: Panel sobre el Fiscal Especial Independiente (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9819.pdf', '2026-12-04'),
  ('Reglamento 9820: Panel sobre el Fiscal Especial Independiente (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9820.pdf', '2026-12-04'),
  ('Reglamento 9821: Panel sobre el Fiscal Especial Independiente (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9821.pdf', '2026-12-04'),
  ('Reglamento 9822: Panel sobre el Fiscal Especial Independiente (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9822.pdf', '2026-12-04'),
  ('Reglamento 9823: Panel sobre el Fiscal Especial Independiente (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9823.pdf', '2026-12-04'),
  ('Reglamento 9824: Administración de Servicios Generales (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9824.pdf', '2026-12-07'),
  ('Reglamento 9825: Departamento de Transportación y Obras Públicas (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9825.pdf', '2026-12-07'),
  ('Reglamento 9826: Autoridad de Tierras de PR (Registro de Reglamentos)', 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9826.pdf', '2026-12-08')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.regulation_documents (regulation_id, language, storage_path, sha256, bytes, source_id)
select r.id, v.language, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
  ('9819', 'Panel sobre el Fiscal Especial Independiente', 'es', 'reglamentos/9819.pdf', '43c13ad2a3acc1b25c6b2eb7976d4abbfc51704b4e3ac2ecb7defe2ffe3a55da', 10739040, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9819.pdf'),
  ('9820', 'Panel sobre el Fiscal Especial Independiente', 'es', 'reglamentos/9820.pdf', '0cbf219641defc731cdfc9bae3d4172e33511e06d578d482639913a05dfa389c', 20293955, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9820.pdf'),
  ('9821', 'Panel sobre el Fiscal Especial Independiente', 'es', 'reglamentos/9821.pdf', '888cf2edc71c71fe0198ab17103bab0e547bacf68d665045440ede3b9cf1cf7a', 22603893, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9821.pdf'),
  ('9822', 'Panel sobre el Fiscal Especial Independiente', 'es', 'reglamentos/9822.pdf', '523080f94c212a9209337949e434b2f0f8f5645d5913e2a1991c588519e3a5c6', 12618189, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9822.pdf'),
  ('9823', 'Panel sobre el Fiscal Especial Independiente', 'es', 'reglamentos/9823.pdf', '56a622222f99cd8e058c2a5f6c0e20fe5400b0c9735b29f0af4e005c9aa7e5fb', 17104159, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9823.pdf'),
  ('9824', 'Administración de Servicios Generales', 'es', 'reglamentos/9824.pdf', 'ac4769d486569636c0f2c94cd55fe8c18e39e77890a81eb0b33a0403d88cddae', 8305452, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9824.pdf'),
  ('9825', 'Departamento de Transportación y Obras Públicas', 'es', 'reglamentos/9825.pdf', '062067fce7d11cdb4b5d88390516fbaec4d3a16033774393a2d412863f1d6b81', 3424008, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9825.pdf'),
  ('9826', 'Autoridad de Tierras de PR', 'es', 'reglamentos/9826.pdf', '8f5ead49dd74c5ae8e9a52e76382daf9c2bad0399cc72e94edbe6ef6d997287f', 15377731, 'http://app.estado.gobierno.pr/ReglamentosOnLine/Reglamentos/9826.pdf')
) v (number, agency, language, storage_path, sha256, bytes, url)
join public.regulations r on r.number = v.number and r.agency = v.agency
where not exists (select 1 from public.regulation_documents x where x.storage_path = v.storage_path);

-- Informes del Contralor: 2 nuevos, 0 con cambios y 2 PDF nuevos

-- Fuente: la búsqueda oficial (una sola fila; el PDF oficial de cada informe va en pdf_url)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Búsqueda de informes de auditoría', 'Oficina del Contralor de Puerto Rico', 'https://iapconsulta.ocpr.gov.pr/', '2026-12-10'::date
where not exists (select 1 from public.sources s where s.url = 'https://iapconsulta.ocpr.gov.pr/');
update public.sources set accessed_on = '2026-12-10'::date where url = 'https://iapconsulta.ocpr.gov.pr/' and accessed_on < '2026-12-10'::date;

insert into public.audit_reports (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on, source_id)
select v.ocpr_id, v.number, v.title, v.kind, v.entity, v.branch, v.org_node, v.published_on::date, v.published_text, v.period_from::date, v.period_to::date, v.pdf_url, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://iapconsulta.ocpr.gov.pr/' order by s.id limit 1)
from (values
  ('286fd988-dcae-45b4-87ef-bd70897a330b', 'OC-27-45', 'MUNICIPIO DE TOA ALTA', 'INVESTIGACIONES', 'MUNICIPIO DE TOA ALTA', 'MUNICIPIO', null, '2026-12-09', '12/9/2026 12:00:00 AM', '2019-01-01', '2025-06-30', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=286fd988-dcae-45b4-87ef-bd70897a330b&nombre=OC-27-45', 'oc 27 45 municipio de toa alta municipio de toa alta', '2026-12-10', null),
  ('fc1e0c3e-0cc5-4c7f-9457-c5859c54d0cd', 'OC-27-44', 'CONSORCIO DEL SUR - CONSUR CORP. AUDITORÍA DE DESEMPEÑO', 'REGULAR', 'CONSORCIO SUR-CENTRAL', 'MUNICIPIO', null, '2026-12-09', '12/9/2026 12:00:00 AM', '2022-06-06', '2024-12-31', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=fc1e0c3e-0cc5-4c7f-9457-c5859c54d0cd&nombre=OC-27-44', 'oc 27 44 consorcio sur central consorcio del sur consur corp auditoria de desempeno', '2026-12-10', null)
) v (ocpr_id, number, title, kind, entity, branch, org_node, published_on, published_text, period_from, period_to, pdf_url, search, first_seen, removed_on)
on conflict (ocpr_id) do update set number = excluded.number, title = excluded.title, kind = excluded.kind, entity = excluded.entity,
  branch = excluded.branch, org_node = excluded.org_node, published_on = excluded.published_on, published_text = excluded.published_text,
  period_from = excluded.period_from, period_to = excluded.period_to, pdf_url = excluded.pdf_url, search = excluded.search, removed_on = excluded.removed_on;

-- PDF de los informes recientes: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina del Contralor de Puerto Rico', v.url, v.published_on::date, '2026-12-10'::date
from (values
  ('Informe OC-27-44: CONSORCIO SUR-CENTRAL (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=fc1e0c3e-0cc5-4c7f-9457-c5859c54d0cd&nombre=OC-27-44', '2026-12-09'),
  ('Informe OC-27-45: MUNICIPIO DE TOA ALTA (Oficina del Contralor)', 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=286fd988-dcae-45b4-87ef-bd70897a330b&nombre=OC-27-45', '2026-12-09')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.audit_report_documents (audit_report_id, storage_path, sha256, bytes, source_id)
select r.id, v.storage_path, v.sha256, v.bytes, (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
  ('fc1e0c3e-0cc5-4c7f-9457-c5859c54d0cd', 'contralor/oc-27-44.pdf', 'dbb205c41b4081840081d0ce38fafeb6d748bf1f415383296e169969db05c696', 3703174, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=fc1e0c3e-0cc5-4c7f-9457-c5859c54d0cd&nombre=OC-27-44'),
  ('286fd988-dcae-45b4-87ef-bd70897a330b', 'contralor/oc-27-45.pdf', 'a66c94739733c9d06d06887a29252c91e4755358d67b590231db3e4f53df36c5', 3624476, 'https://iapconsulta.ocpr.gov.pr/OpenDoc.aspx?id=286fd988-dcae-45b4-87ef-bd70897a330b&nombre=OC-27-45')
) v (ocpr_id, storage_path, sha256, bytes, url)
join public.audit_reports r on r.ocpr_id = v.ocpr_id
where not exists (select 1 from public.audit_report_documents x where x.storage_path = v.storage_path);

-- Calendario de la Cámara: 1 eventos nuevos o cambiados (consultado el 2026-12-10; data/fuentes/calendario-camara.json).
-- Cada evento lleva su página oficial como fuente.
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official', v.title, 'Cámara de Representantes de Puerto Rico', v.url, date '2026-12-10'
from (values
  ('https://www.camara.pr.gov/evento-detalle/?event_id=100720', 'Calendario legislativo de la Cámara, evento 100720 (2026-12-10)')
) v (url, title)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Cámara de Representantes de Puerto Rico');

insert into public.legislative_events (chamber, source_event_id, starts_on, starts_at, session_name, title, category,
                                       committee, place, chair, description, measure_codes, status, source_id)
select 'house', e.id, e.starts_on::date, e.starts_at::time, e.session_name, e.title, e.category,
       e.committee, e.place, e.chair, e.description, e.measure_codes, e.status,
       (select s.id from public.sources s where s.url = e.url and s.publisher = 'Cámara de Representantes de Puerto Rico' order by s.id limit 1)
from (values
  ('100720', 'https://www.camara.pr.gov/evento-detalle/?event_id=100720', '2026-12-10', '09:30', null, 'Vista Pública, R. de la C. 1338', 'Vista Pública', 'Jurídico', 'Audiencias 6', null, 'Representantes: José J. Pérez Cordero, Wilson J. Román López, Axel «Chino» Roque Gracia, Félix Pacheco Burgos, Ángel Morey Noble, Gabriel Rodríguez Aguiló, Elinette González Aguayo, Joel I. Franqui Atiles, José ''Conny'' Varela, Adriana Gutiérrez Colón, Lisie J. Burgos Muñiz.', array['R. de la C. 1338']::text[], 'scheduled')
) e (id, url, starts_on, starts_at, session_name, title, category, committee, place, chair, description, measure_codes, status)
on conflict (chamber, source_event_id) do update set
  starts_on = excluded.starts_on, starts_at = excluded.starts_at, session_name = excluded.session_name,
  title = excluded.title, category = excluded.category, committee = excluded.committee, place = excluded.place,
  chair = excluded.chair, description = excluded.description, measure_codes = excluded.measure_codes,
  status = excluded.status, source_id = excluded.source_id;

-- 5 archivos nuevos del Instituto de Estadísticas (copia exacta en R2 al publicar; documentos.yml la verifica)
insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.period_end::date, v.copied_at::timestamptz, v.note
from (values
  ('informe-integrado-305-b-303-d-calidad-de-agua', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16ab687727c749fda0d907_2024-Puerto-Rico-305b-303d-Integrated-Report.pdf', 'estadisticas/informe-integrado-305-b-303-d-calidad-de-agua/2024-puerto-rico-305b-303d-integrated-report.pdf', '2024-Puerto-Rico-305b-303d-Integrated-Report.pdf', 'e3c429cff9e52ad950e71ffeaf03f381287353177f664fbd39af9c852a1df1b2', 6922912, 'pdf', null, '2026-12-10', 'Documento de la ficha (fuera del historial)'),
  ('quiebras', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b1816f9ffdced9f4da7648a_USBC-BankruptcyFilings-2026-10.pdf', 'estadisticas/quiebras/usbc-bankruptcyfilings-2026-10.pdf', 'USBC-BankruptcyFilings-2026-10.pdf', '3a1d7248c0bebb14cc3bc370c674d7bcdb8a05a0170072a09e64277121d5b58e', 72016, 'pdf', null, '2026-12-10', 'Documento de la ficha (fuera del historial)'),
  ('indice-de-captacion-del-impuesto-sobre-ventas-y-uso-ivu', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f4ecb7ec43a74fc5cb55_informe_captacion_ivu-16_mayo_2016_f.pdf', 'estadisticas/indice-de-captacion-del-impuesto-sobre-ventas-y-uso-ivu/informe_captacion_ivu-16_mayo_2016_f.pdf', 'informe_captacion_ivu-16_mayo_2016_f.pdf', 'bd5d14bce0b57b48987adadadecb005d0b89a3156760cdafeb2898677896fe0d', 1087309, 'pdf', null, '2026-12-10', 'Documento de la ficha (fuera del historial)'),
  ('indice-de-captacion-del-impuesto-sobre-ventas-y-uso-ivu', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b16f4c7ccc1900066d402b9_presentacion_captacion.pdf', 'estadisticas/indice-de-captacion-del-impuesto-sobre-ventas-y-uso-ivu/presentacion_captacion.pdf', 'presentacion_captacion.pdf', '0d9f5209768fcb60c5b0bcf487bd91061ffa3337b92c081569479bfcdc9e34e1', 709591, 'pdf', null, '2026-12-10', 'Documento de la ficha (fuera del historial)'),
  ('servicio-universal', 'https://cdn.prod.website-files.com/68f911f0119e84487100c03a/6b12dfdd8185c666215158f3_Estadisticas_Trimestral_2019.pdf', 'estadisticas/servicio-universal/estadisticas_trimestral_2019.pdf', 'Estadisticas_Trimestral_2019.pdf', '4763bb539ab79adce9e97ba5a34e677217d9c0635ae93f9d1e725ec5e84a2a82', 1762703, 'pdf', null, '2026-12-10', 'Documento de la ficha (fuera del historial)')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, period_end, copied_at, note)
on conflict (product_id, original_url) do nothing;

-- Último periodo, última subida y número de archivos de cada informe con archivos nuevos
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 1 where id = 'informe-integrado-305-b-303-d-calidad-de-agua';
update public.source_products set last_upload = '2026-12-08'::date, files_on_site = files_on_site + 1 where id = 'quiebras';
update public.source_products set last_upload = '2026-12-07'::date, files_on_site = files_on_site + 2 where id = 'indice-de-captacion-del-impuesto-sobre-ventas-y-uso-ivu';
update public.source_products set last_upload = '2026-12-04'::date, files_on_site = files_on_site + 1 where id = 'servicio-universal';
