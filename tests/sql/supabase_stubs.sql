-- Imitación mínima de lo que Supabase ya trae, para probar las migraciones
-- localmente sin un proyecto real. NO se aplica en Supabase.
create role anon nologin;
create role authenticated nologin;
grant usage on schema public to anon, authenticated;

-- Supabase concede todo por defecto a anon/authenticated en tablas nuevas;
-- las migraciones deben retirarlo explícitamente.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;

-- Supabase instala las extensiones en el esquema «extensions»
create schema if not exists extensions;
grant usage on schema extensions to anon, authenticated;

create schema auth;
grant usage on schema auth to anon, authenticated;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  raw_user_meta_data jsonb not null default '{}'::jsonb
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant execute on function auth.uid() to anon, authenticated;

-- Storage (solo la tabla de buckets que usan las migraciones)
create schema storage;
create table storage.buckets (
  id text primary key, name text not null, public boolean default false,
  file_size_limit bigint, allowed_mime_types text[]
);
