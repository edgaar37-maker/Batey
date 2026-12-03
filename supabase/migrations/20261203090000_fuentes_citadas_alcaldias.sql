-- =====================================================================
-- Borinquen · Repertorio conjunto, paso 3: también se citan fuentes en Alcaldías
-- =====================================================================
alter table public.source_products drop constraint source_products_cited_in_check;
alter table public.source_products add constraint source_products_cited_in_check
  check (cited_in <@ array['estructura/organigrama', 'estructura/gabinete', 'estructura/cronologia',
    'gobierno/leyes', 'gobierno/votaciones', 'gobierno/ordenes', 'gobierno/legisladores', 'gobierno/gobernantes',
    'gobierno/eventos', 'gobierno/comisionados', 'gobierno/alcaldias']::text[]);
