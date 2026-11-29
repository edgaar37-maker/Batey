-- Citas de leyes dentro de comentarios
--
-- 1) Una cita nunca se publica sola: el comentario que cita un pasaje necesita texto
--    propio de al menos 20 caracteres. NOT VALID: aplica a lo nuevo y no revisa lo ya publicado.
alter table public.comments
  add constraint comments_quote_needs_text
  check (quote_path is null or char_length(btrim(body)) >= 20) not valid;

-- 2) Cada ley tiene una conversación propia que abre el sistema la primera vez que alguien
--    comenta una cita de esa ley. Así, citar una ley no obliga a «crear un tema»: el
--    comentario va directo a la conversación de la ley. Es del sistema (created_by null),
--    así que nadie la puede borrar; la moderación sigue aplicando.
alter table public.topics add column law_of bigint unique references public.measures (id);

create or replace function public.law_topic(p_measure_id bigint)
returns bigint
language plpgsql security definer
set search_path = ''
as $$
declare tid bigint; m record;
begin
  if auth.uid() is null then raise exception 'Hace falta iniciar sesión'; end if;
  if public.is_suspended(auth.uid()) then raise exception 'Esta cuenta está suspendida'; end if;
  select t.id into tid from public.topics t where t.law_of = p_measure_id;
  if tid is not null then return tid; end if;
  select x.code, x.law_number, x.title_es into m from public.measures x where x.id = p_measure_id;
  if not found then raise exception 'La medida % no existe', p_measure_id; end if;
  insert into public.topics (title, law_of, created_by)
  values (left(coalesce('Ley ' || m.law_number, m.code) || ': ' || btrim(m.title_es), 140), p_measure_id, null)
  on conflict (law_of) do nothing
  returning id into tid;
  if tid is null then  -- otra persona la abrió al mismo tiempo
    select t.id into tid from public.topics t where t.law_of = p_measure_id;
    return tid;
  end if;
  insert into public.topic_links (topic_id, kind, measure_id) values (tid, 'law', p_measure_id);
  return tid;
end;
$$;
revoke execute on function public.law_topic(bigint) from public, anon;
grant execute on function public.law_topic(bigint) to authenticated;
