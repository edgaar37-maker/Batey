-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2026-12-31)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- 3 órdenes ejecutivas nuevas en el listado del Departamento de Estado

-- Fuentes: la URL oficial del PDF de cada orden (o el listado si no tiene PDF)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Departamento de Estado de Puerto Rico', v.url, v.published_on::date, '2026-12-31'::date
from (values
  ('Orden ejecutiva OE-2026-066 (30 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-066.pdf', '2026-12-30'),
  ('Orden ejecutiva OE-2026-065 (30 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-065.pdf', '2026-12-30'),
  ('Orden ejecutiva OE-2026-064 (30 de diciembre de 2026)', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-064.pdf', '2026-12-30')
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url and s.title = v.title);

insert into public.executive_orders (number, title, signed_on, status, governor_id, governor_basis,
                                     storage_path, file_name, sha256, bytes, source_id, source_locator, note)
select v.number, v.title, v.signed_on::date, v.status, v.governor_id, v.governor_basis,
       v.storage_path, v.file_name, v.sha256, v.bytes,
       (select s.id from public.sources s where s.url = v.url and s.title = v.src_title order by s.id limit 1),
       'Listado oficial: https://www.estado.pr.gov/ordenes-ejecutivas', v.note
from (values
  ('OE-2026-066', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA DECLARAR EL AÑO 2027 COMO EL "AÑO DEL VETERANO Y DEL SERVICIO MILITAR"; ESTABLECER UNA COMISIÓN CONMEMORATIVA; E IMPARTIR DIRECTRICES PARA LA CONMEMORACIÓN DE SU LEGADO Y EL RECONOCIMIENTO DE SUS APORTACIONES', '2026-12-30', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-066.pdf', 'OE-2026-066.pdf', 'a2b6b7663ed24f8c871cfd666f61114e7760d212ade4efed77ba83e43db2995b', 1445987, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-066.pdf', 'Orden ejecutiva OE-2026-066 (30 de diciembre de 2026)', null),
  ('OE-2026-065', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA AUTORIZAR UNA PRÓRROGA EXCEPCIONAL HASTA EL 30 DE JUNIO DE 2027 PARA AGOTAR LOS EXCESOS DE LICENCIA DE VACACIONES ACUMULADOS AL 31 DE DICIEMBRE DE 2026 POR EMPLEADOS PÚBLICOS A QUIENES LAS NECESIDADES DEL SERVICIO IMPIDIERON DISFRUTARLOS', '2026-12-30', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-065.pdf', 'OE-2026-065.pdf', 'aad37a6e517dd64e6d24dd78dd1af33aa7fcfae9e54e08eacd4469cb67b96f9d', 1043149, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-065.pdf', 'Orden ejecutiva OE-2026-065 (30 de diciembre de 2026)', null),
  ('OE-2026-064', 'ORDEN EJECUTIVA DE LA GOBERNADORA DE PUERTO RICO, HON. JENNIFFER A. GONZÁLEZ COLÓN, PARA DISPONER LA EXTENSIÓN DEL PERÍODO DE EMERGENCIA DECLARADO AL AMPARO DE LA LEY NÚM. 5-2027, SEGÚN ENMENDADA, POR UN TÉRMINO ADICIONAL DE SEIS (6) MESES, HASTA EL 30 DE JUNIO DE 2027', '2026-12-30', 'active', 'gonzalez', 'title', 'ordenes/2026/oe-2026-064.pdf', 'OE-2026-064.pdf', '2f0e3ac820d58706003eb22e2a8dab6c95fc53619fdd4c59ece2e10f6a076276', 759425, 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/2026/OE-2026-064.pdf', 'Orden ejecutiva OE-2026-064 (30 de diciembre de 2026)', null)
) v (number, title, signed_on, status, governor_id, governor_basis, storage_path, file_name, sha256, bytes, url, src_title, note)
where not exists (select 1 from public.executive_orders e where e.number = v.number and e.signed_on = v.signed_on::date);
