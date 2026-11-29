-- =====================================================================
-- Borinquen · El Batey · Cada persona borra sus propios temas
--
-- Los comentarios ya se podían borrar (delete_my_comment): quedan como
-- «Comentario eliminado por su autor» y sus respuestas se conservan.
-- Ahora los temas siguen la misma regla:
--
-- - Solo quien abrió el tema lo puede borrar (delete_my_topic comprueba
--   created_by = auth.uid(); nadie tiene permiso de UPDATE sobre topics).
-- - El borrado quita las palabras del autor: el título pasa a «[eliminado]»
--   y el resumen se vacía. El tema se cierra: no admite comentarios ni
--   enlaces nuevos (ambos exigen status = 'visible').
-- - Si otras personas comentaron, sus comentarios no se borran: el tema
--   sigue abierto por enlace como «Tema borrado por su autor», con sus
--   leyes, órdenes o eventos amarrados como contexto. Si nadie más comentó,
--   el tema deja de verse para el público.
-- - Nunca aparece en la línea de tiempo ni en las listas (la página filtra
--   status = 'visible'). El registro de moderación no se toca.
-- =====================================================================

alter table public.topics drop constraint topics_status_check;

create or replace function public.delete_my_topic(p_id bigint)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.topics set status = 'deleted', title = '[eliminado]', summary = null
   where id = p_id and created_by = auth.uid() and status <> 'deleted';
  if not found then raise exception 'Tema % no existe o no es tuyo', p_id; end if;
end;
$$;
revoke execute on function public.delete_my_topic(bigint) from public, anon;
grant execute on function public.delete_my_topic(bigint) to authenticated;

-- ¿Comentó alguien que no es el autor del tema? (security definer: lee los
-- comentarios sin pasar por su política, para no anidar políticas)
create or replace function public.topic_has_others(p_topic bigint, p_author uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.comments c
                  where c.topic_id = p_topic and c.status = 'visible'
                    and c.author_id is distinct from p_author);
$$;
revoke execute on function public.topic_has_others(bigint, uuid) from public;
grant execute on function public.topic_has_others(bigint, uuid) to anon, authenticated;

drop policy read_topics on public.topics;
create policy read_topics on public.topics for select using (
  status = 'visible' or created_by = auth.uid()
  or (status = 'deleted' and public.topic_has_others(id, created_by))
  or public.has_role('moderator') or public.has_role('admin'));

-- Un tema borrado no muestra el nombre de quien lo abrió
create or replace view public.topic_feed with (security_invoker = on) as
  select t.id, t.title, t.summary, t.municipality, t.status, t.created_by, t.created_at, t.last_activity_at,
         (select count(*)::int from public.comments c where c.topic_id = t.id and c.status = 'visible') as comments,
         case when t.status = 'deleted' then null
              else (select p.display_name from public.profiles p where p.id = t.created_by) end as created_by_name
    from public.topics t;

-- Los comentarios de otras personas en un tema borrado siguen en su perfil
-- (topic_status nuevo al final; la página muestra «un tema borrado por su autor»)
create or replace view public.profile_comments with (security_invoker = on) as
  select c.id, c.author_id, c.topic_id, c.parent_id, c.body, c.source_url, c.source_tier,
         c.useful_count, c.created_at, t.title as topic_title, t.municipality as topic_municipality,
         t.status as topic_status
    from public.comments c
    join public.topics t on t.id = c.topic_id and t.status in ('visible', 'deleted')
   where c.status = 'visible';

grant select on public.profile_comments, public.topic_feed to anon, authenticated;
