-- =====================================================================
-- Borinquen · Informe OC-27-42 del Contralor: versión nueva en la fuente
--
-- La OCPR reemplazó el PDF del informe OC-27-42 en la misma dirección
-- (OpenDoc.aspx?id=f6dc65a4-…). La huella tomada el 4 dic. 2026
-- (df9a2a7e…, 3,565,708 bytes) ya no coincide con lo que publica hoy
-- (3f4d2fa3…, 5,439,832 bytes, PDF creado el 2 dic. 2026, 8 páginas) y
-- esa primera versión nunca llegó a copiarse a R2: documentos.yml solo
-- sube lo que coincide con su huella aprobada.
--
-- No se reemplaza ninguna copia guardada (no existía). La versión que sí
-- se copia va en una ruta propia, con su fecha:
--   contralor/oc-27-42-2026-12-02.pdf
-- La huella de la versión anterior queda como constancia en
-- data/fuentes/versiones-sin-copia.json y en el historial de auditoría
-- (audit_row) de las filas que aquí cambian.
-- =====================================================================

insert into public.audit_report_documents (audit_report_id, storage_path, sha256, bytes, source_id)
select d.audit_report_id, 'contralor/oc-27-42-2026-12-02.pdf',
       '3f4d2fa3308638cf00818b773dc6323d4ccdc56d09125933da6539c15a99baf7', 5439832, d.source_id
from public.audit_report_documents d
where d.storage_path = 'contralor/oc-27-42.pdf'
  and d.sha256 = 'df9a2a7eccd8646107d93e5072133233df9a2522d81ebc634b19de0e6e050e13'
  and not exists (select 1 from public.audit_report_documents x where x.storage_path = 'contralor/oc-27-42-2026-12-02.pdf');

-- La fila vieja apuntaba a una copia que no existe en R2 (el visor daba error).
delete from public.audit_report_documents
where storage_path = 'contralor/oc-27-42.pdf'
  and sha256 = 'df9a2a7eccd8646107d93e5072133233df9a2522d81ebc634b19de0e6e050e13';

-- Repertorio («Documento de la app»): una fila por dirección oficial; pasa a la versión copiada, con nota visible.
update public.source_files
set storage_path = 'contralor/oc-27-42-2026-12-02.pdf',
    sha256 = '3f4d2fa3308638cf00818b773dc6323d4ccdc56d09125933da6539c15a99baf7',
    bytes = 5439832,
    copied_at = '2026-12-10',
    note = 'Informe OC-27-42 · AUTORIDAD DE TIERRAS DE PUERTO RICO. La OCPR reemplazó el PDF en la misma dirección: la huella tomada el 4 dic. 2026 (df9a2a7e…, 3,565,708 bytes) ya no coincide y esa versión no llegó a copiarse. La copia es la versión que publica hoy (PDF creado el 2 dic. 2026).'
where product_id = 'contralor-informes'
  and storage_path = 'contralor/oc-27-42.pdf'
  and sha256 = 'df9a2a7eccd8646107d93e5072133233df9a2522d81ebc634b19de0e6e050e13';
