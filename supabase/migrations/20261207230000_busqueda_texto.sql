-- Búsqueda del encabezado: búsqueda de texto en español, sin acentos, de las medidas
-- legislativas que no llegaron a ley y de las órdenes ejecutivas (las leyes del cuatrienio
-- ya se buscan en la página con la lista que carga Gobierno). Solo lectura: la función no
-- escribe nada y corre con los permisos de quien la llama (el público solo lee).

create extension if not exists unaccent with schema extensions;

-- Español sin acentos: «comision» encuentra «Comisión»; la raíz en español junta
-- «enmendar», «enmienda», «enmiendas».
create text search configuration public.es_sin_acentos (copy = pg_catalog.spanish);
alter text search configuration public.es_sin_acentos
  alter mapping for hword, hword_part, word with extensions.unaccent, spanish_stem;

-- Texto comparable de un número de medida u orden: minúsculas, sin acentos ni signos
-- («P. del S. 123» → «pdels123»).
create function public.clave_busqueda(t text) returns text
  language sql immutable strict parallel safe set search_path = ''
as $$ select regexp_replace(lower(extensions.unaccent('extensions.unaccent'::regdictionary, t)), '[^a-z0-9]', '', 'g') $$;

create index measures_busqueda_idx on public.measures
  using gin (to_tsvector('public.es_sin_acentos'::regconfig, code || ' ' || title_es));
create index executive_orders_busqueda_idx on public.executive_orders
  using gin (to_tsvector('public.es_sin_acentos'::regconfig, number || ' ' || title));

-- buscar(q, n): hasta n medidas (sin número de ley) y n órdenes ejecutivas.
-- Lo exacto va primero: el número de una medida («P. del S. 123») o de una orden
-- («OE-2026-56», «OE 2026-056»); después, por relevancia y por fecha.
-- total = cuántas hay de ese tipo en total (para «Ver todos»).
-- Medidas: autor = primer autor de SUTRA atado a un legislador (para abrir su ficha).
create function public.buscar(q text, n int default 10)
returns table (kind text, ref text, code text, title text, on_date date, stage text,
               author text, chamber text, governor_id text, source_url text,
               exact boolean, total bigint)
language sql stable security invoker set search_path = ''
as $$
  with p as (
    select websearch_to_tsquery('public.es_sin_acentos'::regconfig, coalesce(q, '')) as tq,
           public.clave_busqueda(coalesce(q, '')) as k,
           regexp_match(lower(coalesce(q, '')), '^\s*(?:oe|orden(?:\s+ejecutiva)?)\s*(?:n[uú]m\.?|no\.?)?\s*-?\s*(\d{4})\s*-\s*0*(\d+)\s*$') as oe,
           greatest(1, least(coalesce(n, 10), 50)) as lim
  ),
  m as (
    select 'measure'::text as kind, x.id::text as ref, x.code, x.title_es as title,
           coalesce(x.filed_on, x.signed_on) as on_date, x.stage,
           a.full_name as author, a.chamber, null::text as governor_id, s.url as source_url,
           public.clave_busqueda(x.code) = p.k as exact,
           ts_rank(to_tsvector('public.es_sin_acentos'::regconfig, x.code || ' ' || x.title_es), p.tq) as rk
    from public.measures x
    cross join p
    left join public.sources s on s.id = x.source_id
    left join lateral (
      select pe.full_name, ms.chamber from public.measure_sponsors ms
      join public.people pe on pe.id = ms.person_id
      where ms.measure_id = x.id and ms.role = 'author'
      order by ms.position limit 1
    ) a on true
    where x.law_number is null
      and (public.clave_busqueda(x.code) = p.k
           or (numnode(p.tq) > 0 and to_tsvector('public.es_sin_acentos'::regconfig, x.code || ' ' || x.title_es) @@ p.tq))
  ),
  o as (
    select 'order'::text, x.id::text, x.number, x.title, x.signed_on, x.status,
           null::text, null::text, x.governor_id, s.url,
           p.oe is not null and x.number ~* ('^OE-' || p.oe[1] || '-0*' || p.oe[2] || '$'),
           ts_rank(to_tsvector('public.es_sin_acentos'::regconfig, x.number || ' ' || x.title), p.tq)
    from public.executive_orders x
    cross join p
    left join public.sources s on s.id = x.source_id
    where (p.oe is not null and x.number ~* ('^OE-' || p.oe[1] || '-0*' || p.oe[2] || '$'))
       or (p.oe is null and numnode(p.tq) > 0 and to_tsvector('public.es_sin_acentos'::regconfig, x.number || ' ' || x.title) @@ p.tq)
  ),
  t as (
    select u.*, count(*) over (partition by u.kind) as total,
           row_number() over (partition by u.kind order by u.exact desc, u.rk desc, u.on_date desc nulls last, u.ref) as rn
    from (select * from m union all select * from o) u
  )
  select t.kind, t.ref, t.code, t.title, t.on_date, t.stage, t.author, t.chamber, t.governor_id, t.source_url, t.exact, t.total
  from t cross join p
  where t.rn <= p.lim
  order by t.kind, t.rn
$$;

comment on function public.buscar(text, int) is
  'Búsqueda del encabezado: medidas sin número de ley y órdenes ejecutivas, en español y sin acentos. Solo lectura.';
revoke all on function public.buscar(text, int) from public;
grant execute on function public.buscar(text, int) to anon, authenticated;
grant execute on function public.clave_busqueda(text) to anon, authenticated;
