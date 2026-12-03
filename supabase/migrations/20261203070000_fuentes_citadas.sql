-- =====================================================================
-- Borinquen · Repertorio conjunto: fuentes que cita la app
--
-- Además de los productos del Instituto de Estadísticas, el repertorio guarda cada fuente que
-- la app cita (presupuesto de OGP, informes de AAFAF, noticias, series de FRED…), agrupada por
-- la entidad que la produce. origin distingue de dónde viene la ficha; cited_in dice en qué
-- parte de la app se usa (p. ej. 'estructura/organigrama'). Los documentos oficiales llevan su
-- copia en source_files; las noticias y páginas web, solo el enlace.
-- =====================================================================

alter table public.source_agencies drop constraint source_agencies_kind_check;
alter table public.source_agencies add constraint source_agencies_kind_check
  check (kind in ('pr', 'federal', 'municipal', 'privado', 'internacional', 'academico', 'medio', 'otro'));

alter table public.source_products
  add column origin   text   not null default 'instituto' check (origin in ('instituto', 'citada')),
  add column cited_in text[] not null default '{}' check (cited_in <@ array['estructura/organigrama', 'estructura/gabinete', 'estructura/cronologia',
    'gobierno/leyes', 'gobierno/votaciones', 'gobierno/ordenes', 'gobierno/legisladores', 'gobierno/gobernantes', 'gobierno/eventos', 'gobierno/comisionados']::text[]);
create index on public.source_products using gin (cited_in);
comment on column public.source_products.origin is 'instituto: ficha del inventario de estadisticas.pr.gov. citada: fuente que cita la app.';
comment on column public.source_products.cited_in is 'Partes de la app donde se cita esta fuente.';
