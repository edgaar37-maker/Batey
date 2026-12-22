-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-22)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- 1 PDF de sesiones del Senado (Orden de los Asuntos o Calendario de Órdenes Especiales).
-- Copia exacta en R2 al fusionar; documentos.yml la verifica con su huella.
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official', v.title, 'Senado de Puerto Rico', v.url, v.published_on::date, date '2026-12-22'
from (values
  ('https://senado.pr.gov/document_vault/calendario_ordenes_esp/Calendario-de-Ordenes-Especiales-del-Da-Lunes-11-de-enero-de-2027.pdf', 'Calendario de Órdenes Especiales del Día — Senado, sesión del 2027-01-11', '2027-01-11')
) v (url, title, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.publisher = 'Senado de Puerto Rico');

insert into public.session_documents (chamber, kind, session_on, title, session_name, storage_path, file_name, sha256, bytes, source_id)
select 'senate', d.kind, d.session_on::date, d.title, d.session_name, d.storage_path, d.file_name, d.sha256, d.bytes::int,
       (select s.id from public.sources s where s.url = d.url and s.publisher = 'Senado de Puerto Rico' order by s.id limit 1)
from (values
  ('special_orders', '2027-01-11', 'Calendario de Órdenes Especiales del Día', '5ta Sesión Ordinaria', 'senado/calendario-ordenes/2027/calendario-de-ordenes-especiales-del-da-lunes-11-de-enero-de-2027.pdf', 'Calendario-de-Ordenes-Especiales-del-Da-Lunes-11-de-enero-de-2027.pdf', '3a80b87a35c36ae4631b8b7fe2c7c7d1a529d2c9c927861308c3b0de48d6a64a', 63494621, 'https://senado.pr.gov/document_vault/calendario_ordenes_esp/Calendario-de-Ordenes-Especiales-del-Da-Lunes-11-de-enero-de-2027.pdf')
) d (kind, session_on, title, session_name, storage_path, file_name, sha256, bytes, url)
on conflict (storage_path) do nothing;
