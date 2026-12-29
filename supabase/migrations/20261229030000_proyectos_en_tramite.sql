-- =====================================================================
-- Borinquen · Proyectos de ley en trámite (pestaña Leyes, «En trámite»)
--
-- tramite(paso, q, lim, desde): los proyectos de ley («Proyecto del Senado» y
-- «Proyecto de la Cámara») de public.measures que todavía no son ley y siguen
-- vivos según SUTRA (ni vetados, ni derrotados, ni retirados), los más
-- avanzados primero. Una sola respuesta JSON:
--   all    cuántos hay en total
--   total  cuántos cumplen la búsqueda y el paso escogido
--   steps  {paso: cantidad} con la búsqueda puesta (para el filtro)
--   rows   hasta 50 filas, con el último evento tal como lo escribe SUTRA
--
-- El paso sale de la etapa (measures.stage) y del último evento literal:
--   fortaleza    enviado a La Fortaleza y sin otro evento después
--   ambos        aprobado por los dos cuerpos
--   conferencia  los dos cuerpos lo aprobaron y se pidió un Comité de Conferencia
--   devuelto     llegó a La Fortaleza y después se devolvió, se pidió de vuelta
--                o se reconsideró
--   cuerpo       aprobado por un cuerpo
--   comision     en comisión
--   radicada     radicado
-- La misma regla está en data/supabase.js (tramStep), que se usa si la base no responde.
-- =====================================================================

create function public.tramite(paso text default null, q text default '', lim int default 50, desde int default 0)
returns json language sql stable security invoker set search_path = '' as $$
  with b as (
    select m.id, m.sutra_id, m.code, m.title_es, m.filed_on, m.stage, m.last_event_es, m.last_event_on, m.source_id,
           case when m.stage = 'gobernador' then case when m.last_event_es ilike 'Enviado %' then 'fortaleza' else 'devuelto' end
                when m.stage = 'aprobada_ambos' then case when m.last_event_es ilike 'Se accede a Conferenciar%' or m.last_event_es ilike 'Se solicita Comité de Conferencia%' then 'conferencia' else 'ambos' end
                when m.stage in ('aprobada_senado', 'aprobada_camara') then 'cuerpo'
                else m.stage end as step
    from public.measures m
    where m.kind_es in ('Proyecto del Senado', 'Proyecto de la Cámara') and m.law_number is null
      and m.stage in ('radicada', 'comision', 'aprobada_senado', 'aprobada_camara', 'aprobada_ambos', 'gobernador')
  ),
  w as (
    select array(select '%' || x || '%' from regexp_split_to_table(
      regexp_replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(q, ''))), '[^a-z0-9]+', ' ', 'g'), ' ') x where x <> '') as pal
  ),
  f as (
    select b.* from b cross join w
    where cardinality(w.pal) = 0
       or regexp_replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, b.code || ' ' || b.title_es)), '[^a-z0-9]+', ' ', 'g') like all (w.pal)
  ),
  r as (
    select f.*, s.url from f left join public.sources s on s.id = f.source_id
    where paso is null or f.step = paso
    order by array_position(array['fortaleza', 'ambos', 'conferencia', 'devuelto', 'cuerpo', 'comision', 'radicada'], f.step),
             f.last_event_on desc nulls last, f.sutra_id desc
    limit greatest(1, least(coalesce(lim, 50), 50)) offset greatest(0, coalesce(desde, 0))
  )
  select json_build_object(
    'all', (select count(*) from b),
    'total', (select count(*) from f where paso is null or f.step = paso),
    'steps', coalesce((select json_object_agg(step, n) from (select step, count(*) n from f group by step) g), '{}'),
    'rows', coalesce((select json_agg(json_build_object('id', r.id, 'sutra', r.sutra_id, 'code', r.code, 'title', r.title_es, 'filed', r.filed_on,
        'stage', r.stage, 'step', r.step, 'last', r.last_event_es, 'lastOn', r.last_event_on, 'source', r.url)
      order by array_position(array['fortaleza', 'ambos', 'conferencia', 'devuelto', 'cuerpo', 'comision', 'radicada'], r.step),
               r.last_event_on desc nulls last, r.sutra_id desc) from r), '[]'))
$$;
comment on function public.tramite(text, text, int, int) is
  'Proyectos de ley que todavía no son ley y siguen en trámite según SUTRA, los más avanzados primero. Solo lectura.';
revoke all on function public.tramite(text, text, int, int) from public;
grant execute on function public.tramite(text, text, int, int) to anon, authenticated;
