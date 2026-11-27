-- =====================================================================
-- Batey · Fase 1 · Cuentas: registro por correo sin errores por el nombre
--
-- El registro (Supabase Auth, correo y contraseña) guarda el nombre visible
-- en los metadatos y el disparador handle_new_user crea el perfil. Antes,
-- un nombre de un solo carácter (o con caracteres de control) violaba la
-- regla de profiles.display_name y la base de datos rechazaba la cuenta
-- entera con un error genérico. Ahora:
--   - se limpian los espacios repetidos y los caracteres de control;
--   - si el nombre queda con menos de 2 caracteres se usa «Usuario xxxxxxxx»,
--     que la persona puede cambiar después desde «Mi cuenta».
-- Al cambiar el nombre después, la misma limpieza se aplica por disparador.
-- =====================================================================

create or replace function public.clean_display_name(p text)
returns text
language sql immutable
set search_path = ''
as $$
  select left(trim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]]', '', 'g'), '\s+', ' ', 'g')), 60)
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  n text := public.clean_display_name(new.raw_user_meta_data ->> 'display_name');
begin
  if char_length(n) < 2 then n := 'Usuario ' || left(new.id::text, 8); end if;
  insert into public.profiles (id, display_name) values (new.id, n);
  return new;
end;
$$;

create or replace function public.profiles_clean_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.display_name := public.clean_display_name(new.display_name);
  return new;
end;
$$;

create trigger profiles_clean_name
  before update of display_name on public.profiles
  for each row execute function public.profiles_clean_name();

-- Solo los disparadores las usan; no se exponen por /rest/v1/rpc.
revoke execute on function public.handle_new_user()     from public, anon, authenticated;
revoke execute on function public.profiles_clean_name() from public, anon, authenticated;
