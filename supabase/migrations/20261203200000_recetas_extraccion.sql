-- =====================================================================
-- Borinquen · Recetas de extracción y datos extraídos de los informes
--
-- Una receta dice qué dato se saca de un informe del repertorio de fuentes
-- (source_products) y cómo: «tabla» (Excel/CSV, sin IA) o «claude» (PDF:
-- Claude lee el número y la página; luego se comprueba sin IA que el número
-- está impreso en esa página). La fuente de verdad de las recetas es
-- data/fuentes/recetas-extraccion.json; el programa es scripts/extraer_datos.py.
--
--   extraction_recipes  la receta: informe, método, campos y reglas de
--                       validación (cambio máximo, mínimo, confianza).
--   extracted_values    cada dato extraído, atado al archivo exacto de donde
--                       sale (source_files: URL original + copia en R2 con su
--                       huella), con la página o la celda y el texto citado.
--                       status: 'publicado' (se muestra) o 'pendiente'
--                       (cambio grande, baja confianza o primer dato de un
--                       PDF: espera la revisión del dueño, con su motivo).
--
-- El público solo lee los datos publicados. Nadie del público escribe.
-- =====================================================================

create table public.extraction_recipes (
  id          text primary key check (id ~ '^[a-z0-9-]{2,80}$'),
  product_id  text not null references public.source_products (id),
  title       text not null check (char_length(btrim(title)) >= 3),
  method      text not null check (method in ('tabla', 'claude')),
  fields      jsonb not null check (jsonb_typeof(fields) = 'array' and jsonb_array_length(fields) > 0),
  validation  jsonb not null default '{}',
  note        text
);
comment on table public.extraction_recipes is
  'Qué dato se extrae de cada informe del repertorio y cómo (data/fuentes/recetas-extraccion.json).';

create table public.extracted_values (
  id            text primary key check (id ~ '^[0-9a-f]{10}$'),
  recipe_id     text not null references public.extraction_recipes (id),
  field         text not null check (field ~ '^[a-z0-9_]{2,60}$'),
  org_node      text check (org_node ~ '^[a-zA-Z0-9_-]{2,40}$'),
  value_num     numeric not null,
  period        text not null check (period ~ '^\d{4}-\d{2}(-\d{2})?$'),
  product_id    text not null,
  original_url  text not null,
  page          int check (page > 0),
  locator       text,
  quote         text,
  method        text not null check (method in ('tabla', 'claude')),
  model         text,
  confidence    text check (confidence in ('alta', 'media', 'baja')),
  status        text not null check (status in ('publicado', 'pendiente')),
  reason        text,
  note          text,
  reviewed      text,
  extracted_at  timestamptz not null,
  foreign key (product_id, original_url) references public.source_files (product_id, original_url),
  check (status = 'publicado' or reason is not null),
  check (method = 'tabla' or (page is not null and model is not null)),
  unique (recipe_id, field, org_node, original_url)
);
create index on public.extracted_values (org_node, field, period desc) where status = 'publicado';
comment on table public.extracted_values is
  'Datos extraídos de un archivo del repertorio, con página o celda. Solo los publicados se muestran.';

alter table public.extraction_recipes enable row level security;
alter table public.extracted_values enable row level security;
revoke insert, update, delete, truncate on public.extraction_recipes, public.extracted_values from anon, authenticated;
grant select on public.extraction_recipes, public.extracted_values to anon, authenticated;
create policy public_read on public.extraction_recipes for select using (true);
create policy public_read on public.extracted_values for select using (status = 'publicado');
create trigger audit after insert or update or delete on public.extraction_recipes for each row execute function public.audit_row();
create trigger audit after insert or update or delete on public.extracted_values for each row execute function public.audit_row();

alter table public.change_requests drop constraint change_requests_target_table_check;
alter table public.change_requests add constraint change_requests_target_table_check check (target_table in (
  'parties', 'terms', 'people', 'memberships', 'leadership_roles',
  'measures', 'measure_authors', 'roll_calls', 'roll_call_votes',
  'org_entities', 'org_heads', 'org_budgets', 'measure_documents', 'executive_orders',
  'legislative_events', 'session_documents', 'measure_sponsors',
  'source_agencies', 'source_products', 'source_releases', 'source_files',
  'extraction_recipes', 'extracted_values'));
