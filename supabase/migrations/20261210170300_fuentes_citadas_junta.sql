-- Borinquen · Repertorio conjunto: nueva sección citada «estructura/jsf»
-- (las bases de datos de la Junta de Supervisión Fiscal, en el repertorio de fuentes,
-- citan su biblioteca oficial de documentos).
alter table public.source_products drop constraint source_products_cited_in_check;
alter table public.source_products add constraint source_products_cited_in_check
  check (cited_in <@ array['estructura/organigrama', 'estructura/gabinete', 'estructura/cronologia',
    'gobierno/leyes', 'gobierno/votaciones', 'gobierno/ordenes', 'gobierno/legisladores', 'gobierno/gobernantes',
    'gobierno/eventos', 'gobierno/comisionados', 'gobierno/alcaldias', 'gobierno/reglamentos', 'gobierno/auditorias',
    'estructura/jsf']::text[]);
