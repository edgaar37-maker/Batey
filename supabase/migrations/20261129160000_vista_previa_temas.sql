-- Las listas de El Batey muestran la publicación de cada tema, no solo su título:
-- topic_feed suma el primer comentario visible (la publicación original, sin respuesta)
-- y el comentario visible más reciente. Las columnas nuevas van al final de la vista.
create or replace view public.topic_feed with (security_invoker = on) as
  select t.id, t.title, t.summary, t.municipality, t.status, t.created_by, t.created_at, t.last_activity_at,
         (select count(*)::int from public.comments c where c.topic_id = t.id and c.status = 'visible') as comments,
         case when t.status = 'deleted' then null
              else (select p.display_name from public.profiles p where p.id = t.created_by) end as created_by_name,
         (select c.id from public.comments c
           where c.topic_id = t.id and c.parent_id is null and c.status = 'visible'
           order by c.created_at, c.id limit 1) as first_comment_id,
         (select c.id from public.comments c
           where c.topic_id = t.id and c.status = 'visible'
           order by c.created_at desc, c.id desc limit 1) as last_comment_id
    from public.topics t;

grant select on public.topic_feed to anon, authenticated;

-- Para leer rápido el primer y el último comentario de cada tema
create index if not exists comments_topic_created_idx on public.comments (topic_id, created_at);
