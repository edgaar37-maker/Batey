-- =====================================================================
-- Batey · Perfiles públicos con historial
--
-- Cada persona tiene una página pública con su nombre visible, una
-- presentación breve opcional, su pueblo (solo si decide mostrarlo) y el
-- historial de los temas que abrió y los comentarios que publicó en
-- El Batey.
--
-- - profiles gana dos columnas opcionales: bio (hasta 280 caracteres) y
--   municipality (pueblo que se muestra en el perfil; null = no se muestra).
--   Cada persona las cambia solo en su propio perfil (política existente
--   own_profile_update).
-- - profile_comments: comentarios visibles de cada persona, con el título del
--   tema. Usa los permisos de quien consulta (security_invoker), así que lo
--   oculto por moderación, lo borrado y lo publicado en temas ocultos no
--   aparece.
-- - public_profiles: perfil con los conteos de temas y comentarios visibles.
-- - topic_feed suma created_by_name para enlazar al autor del tema.
--
-- Sin fotografías: el perfil usa la inicial del nombre. La personalización
-- (portada, colores, música) queda para una migración posterior.
-- =====================================================================

alter table public.profiles
  add column bio          text check (char_length(bio) <= 280),
  add column municipality text check (municipality in (
    'Adjuntas', 'Aguada', 'Aguadilla', 'Aguas Buenas', 'Aibonito', 'Arecibo', 'Arroyo', 'Añasco',
    'Barceloneta', 'Barranquitas', 'Bayamón', 'Cabo Rojo', 'Caguas', 'Camuy', 'Canóvanas', 'Carolina',
    'Cataño', 'Cayey', 'Ceiba', 'Ciales', 'Cidra', 'Coamo', 'Comerío', 'Corozal', 'Culebra', 'Dorado',
    'Fajardo', 'Florida', 'Guayama', 'Guayanilla', 'Guaynabo', 'Gurabo', 'Guánica', 'Hatillo',
    'Hormigueros', 'Humacao', 'Isabela', 'Jayuya', 'Juana Díaz', 'Juncos', 'Lajas', 'Lares',
    'Las Marías', 'Las Piedras', 'Loíza', 'Luquillo', 'Manatí', 'Maricao', 'Maunabo', 'Mayagüez',
    'Moca', 'Morovis', 'Naguabo', 'Naranjito', 'Orocovis', 'Patillas', 'Peñuelas', 'Ponce',
    'Quebradillas', 'Rincón', 'Río Grande', 'Sabana Grande', 'Salinas', 'San Germán', 'San Juan',
    'San Lorenzo', 'San Sebastián', 'Santa Isabel', 'Toa Alta', 'Toa Baja', 'Trujillo Alto', 'Utuado',
    'Vega Alta', 'Vega Baja', 'Vieques', 'Villalba', 'Yabucoa', 'Yauco'));

comment on table public.profiles is
  'Perfil público: nombre visible y, si la persona quiere, una presentación breve y su pueblo. Se borra con la cuenta.';

-- La presentación se limpia como el nombre: sin caracteres de control (se
-- conservan los saltos de línea, como máximo dos seguidos) y vacía = null.
create or replace function public.clean_bio(p text)
returns text
language sql immutable
set search_path = ''
as $$
  select nullif(btrim(regexp_replace(regexp_replace(
           regexp_replace(coalesce(p, ''), E'\r\n?', E'\n', 'g'),
           E'[\\x01-\\x09\\x0b-\\x1f\\x7f]', '', 'g'),
         E'\n{3,}', E'\n\n', 'g'), E' \t\n'), '')
$$;

create or replace function public.profiles_clean_bio()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.bio := public.clean_bio(new.bio);
  return new;
end;
$$;

create trigger profiles_clean_bio
  before update of bio on public.profiles
  for each row execute function public.profiles_clean_bio();

create index on public.topics (created_by, created_at desc);

grant update (display_name, bio, municipality) on public.profiles to authenticated;

-- Comentarios visibles de cada persona, con su tema. Los temas ocultos no se
-- ven por la política read_topics; los comentarios ocultos o borrados se
-- excluyen aquí para todo el mundo, también para su autor.
create view public.profile_comments with (security_invoker = on) as
  select c.id, c.author_id, c.topic_id, c.parent_id, c.body, c.source_url, c.source_tier,
         c.useful_count, c.created_at, t.title as topic_title, t.municipality as topic_municipality
    from public.comments c
    join public.topics t on t.id = c.topic_id and t.status = 'visible'
   where c.status = 'visible';

create view public.public_profiles with (security_invoker = on) as
  select p.id, p.display_name, p.bio, p.municipality, p.created_at,
         (select count(*)::int from public.topics t
           where t.created_by = p.id and t.status = 'visible') as topics,
         (select count(*)::int from public.profile_comments c where c.author_id = p.id) as comments
    from public.profiles p;

-- Nombre del autor de cada tema (columna nueva al final de la vista)
create or replace view public.topic_feed with (security_invoker = on) as
  select t.id, t.title, t.summary, t.municipality, t.status, t.created_by, t.created_at, t.last_activity_at,
         (select count(*)::int from public.comments c where c.topic_id = t.id and c.status = 'visible') as comments,
         (select p.display_name from public.profiles p where p.id = t.created_by) as created_by_name
    from public.topics t;

grant select on public.profile_comments, public.public_profiles, public.topic_feed to anon, authenticated;

revoke execute on function public.profiles_clean_bio() from public, anon, authenticated;
