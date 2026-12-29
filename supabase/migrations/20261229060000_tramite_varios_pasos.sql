-- =====================================================================
-- Borinquen · Proyectos en trámite: la barra de etapas y qué hizo la comisión
--
-- measures.committee_action, solo en las medidas que siguen en comisión, sale
-- de los eventos literales de SUTRA (comision() en scripts/sutra_medidas_senado.py):
--   atendida    hubo vista pública, reunión ejecutiva, inspección ocular o informe
--   sin_accion  nada de eso
--   negativo    la comisión no recomendó aprobarla (no es una derrota en votación)
--
-- tramite(paso, …) separa esos tres grupos (pasos «comision», «sin_accion» y
-- «negativo») y acepta varios pasos separados por coma, porque un punto de la
-- barra puede reunir varias situaciones. Lo demás queda igual que en 20261229030000.
-- =====================================================================

alter table public.measures add column committee_action text check (committee_action in ('atendida', 'sin_accion', 'negativo'));
comment on column public.measures.committee_action is
  'Qué hizo la comisión con una medida que sigue en ella, según los eventos de SUTRA. Nulo si no está en comisión.';

create or replace function public.tramite(paso text default null, q text default '', lim int default 50, desde int default 0)
returns json language sql stable security invoker set search_path = '' as $$
  with b as (
    select m.id, m.sutra_id, m.code, m.title_es, m.filed_on, m.stage, m.last_event_es, m.last_event_on, m.source_id,
           case when m.stage = 'gobernador' then case when m.last_event_es ilike 'Enviado %' then 'fortaleza' else 'devuelto' end
                when m.stage = 'aprobada_ambos' then case when m.last_event_es ilike 'Se accede a Conferenciar%' or m.last_event_es ilike 'Se solicita Comité de Conferencia%' then 'conferencia' else 'ambos' end
                when m.stage in ('aprobada_senado', 'aprobada_camara') then 'cuerpo'
                when m.stage = 'comision' and m.committee_action in ('sin_accion', 'negativo') then m.committee_action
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
    where paso is null or f.step = any (string_to_array(paso, ','))
    order by array_position(array['fortaleza', 'ambos', 'conferencia', 'devuelto', 'cuerpo', 'comision', 'sin_accion', 'radicada', 'negativo'], f.step),
             f.last_event_on desc nulls last, f.sutra_id desc
    limit greatest(1, least(coalesce(lim, 50), 50)) offset greatest(0, coalesce(desde, 0))
  )
  select json_build_object(
    'all', (select count(*) from b),
    'total', (select count(*) from f where paso is null or f.step = any (string_to_array(paso, ','))),
    'steps', coalesce((select json_object_agg(step, n) from (select step, count(*) n from f group by step) g), '{}'),
    'rows', coalesce((select json_agg(json_build_object('id', r.id, 'sutra', r.sutra_id, 'code', r.code, 'title', r.title_es, 'filed', r.filed_on,
        'stage', r.stage, 'step', r.step, 'last', r.last_event_es, 'lastOn', r.last_event_on, 'source', r.url)
      order by array_position(array['fortaleza', 'ambos', 'conferencia', 'devuelto', 'cuerpo', 'comision', 'sin_accion', 'radicada', 'negativo'], r.step),
               r.last_event_on desc nulls last, r.sutra_id desc) from r), '[]'))
$$;
