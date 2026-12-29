-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-29)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- 1 órdenes ejecutivas nuevas en el listado del Departamento de Estado

-- Fuentes: la URL oficial del PDF de cada orden (o el listado si no tiene PDF)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, '2026-12-29'::date
from (values
  ('Orden ejecutiva OE-2026-063 (28 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-063.pdf', '2026-12-28')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.title = v.title);

insert into public.executive_orders (number, title, signed_on, status, governor_id, governor_basis,
                                     storage_path, file_name, sha256, bytes, source_id, source_locator, note)
select v.number, v.title, v.signed_on::date, v.status, v.governor_id, v.governor_basis,
       v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url and s.title = v.src_title order by s.id limit 1),
       'Listado oficial: https://www.estado.pr.gov/ordenes-ejecutivas', v.note
from (values
  ('OE-2026-063', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA CREAR EL COMITÉ ASESOR PARA LA COOPERACIÓN Y EL DESARROLLO ECONÓMICO ENTRE PUERTO RICO Y UNA CUBA LIBRE, IMPARTIR DIRECTRICES PARA EL FORTALECIMIENTO DE LOS TRABAJOS DEL INSTITUTO PUERTORRIQUEÑO PARA LA ASISTENCIA MUTUA CON CUBA DEMOCRÁTICA, CREADO AL AMPARO DE LA LEY NÚM. 103-2007, SEGUN ENMENDADA, Y DISPONER LAS MEDIDAS NECESAMAS PARA EL POSICIONAMIENTO ESTRATÉGICO DE PUERTO RICO ANTE LA EVENTUAL APERTURA DEMOCRÁTICA Y ECONÓMICA DE CUBA', '2026-12-28', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-063.pdf', 'OE-2026-063.pdf', '3273afc3ee1715b630479bf056bcb30cb6a367037be0887b02b84aef499caf1e', 5369424, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-063.pdf', 'Orden ejecutiva OE-2026-063 (28 de diciembre de 2026)', null)
) v (number, title, signed_on, status, governor_id, governor_basis, storage_path, file_name, sha256, bytes, url, src_title, note)
where not exists (select 1 from public.executive_orders e where e.number = v.number and e.signed_on = v.signed_on::date);
