-- Un comentario que cita un pasaje de una ley ya cita una fuente oficial: el PDF de la ley
-- guardado en la app. Cuenta como «Fuente oficial» (source_tier 2), igual que un enlace a .gov,
-- para la etiqueta y para el orden de los comentarios.
-- El disparador se llama comments_cites_law para correr después de comments_before_insert
-- (los BEFORE corren en orden alfabético), que calcula source_tier a partir del enlace.
create or replace function public.comments_cites_law()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.quote_path is not null then new.source_tier := 2; end if;
  return new;
end;
$$;
revoke execute on function public.comments_cites_law() from public, anon, authenticated;
create trigger comments_cites_law before insert on public.comments
  for each row execute function public.comments_cites_law();

-- Los comentarios con cita ya publicados
update public.comments set source_tier = 2 where quote_path is not null and source_tier < 2;
