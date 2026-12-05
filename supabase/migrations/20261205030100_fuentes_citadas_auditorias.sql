-- Borinquen · Repertorio conjunto: nueva sección citada «gobierno/auditorias»
-- (los informes de auditoría de la Oficina del Contralor, en Gobierno, citan su
-- búsqueda oficial de informes).
alter table public.source_products drop constraint source_products_cited_in_check;
alter table public.source_products add constraint source_products_cited_in_check
  check (cited_in <@ array['estructura/organigrama', 'estructura/gabinete', 'estructura/cronologia',
    'gobierno/leyes', 'gobierno/votaciones', 'gobierno/ordenes', 'gobierno/legisladores', 'gobierno/gobernantes',
    'gobierno/eventos', 'gobierno/comisionados', 'gobierno/alcaldias', 'gobierno/reglamentos', 'gobierno/auditorias']::text[]);
