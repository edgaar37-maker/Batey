-- =====================================================================
-- Borinquen · Cámara, Distrito 31 (Caguas y Gurabo): cambio de representante en 2025
--
-- Vimarie Peña Dávila (PNP) ocupó el escaño del Distrito 31 desde el inicio del
-- cuatrienio y presentó su renuncia en la sesión del 18 de agosto de 2025 para asumir
-- la alcaldía de Gurabo. Roberto J. López Román (PNP) ganó la elección especial del PNP
-- del 28 de septiembre de 2025 y la CEE lo certificó para llenar la vacante.
-- Las listas oficiales de votación de la Cámara lo confirman: Peña Dávila vota hasta el
-- 18 ago 2025 y López Román desde el 7 oct 2025.
-- No se encontró la fecha de juramentación de López Román: su inicio queda sin fecha.
-- =====================================================================

insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select v.kind::public.source_kind, v.title, v.publisher, v.url, v.published_on::date, '2026-11-28'::date
from (values
  ('official', 'Vimarie Peña Dávila — Distrito 31', 'Cámara de Representantes de Puerto Rico',
   'https://www.camara.pr.gov/en/team/vimarie-pena-davila/', null),
  ('press', 'Cámara de Representantes abre sesión marcada por renuncia y vínculos con Taiwán', 'Metro Puerto Rico',
   'https://www.metro.pr/noticias/2025/08/18/camara-de-representantes-abre-sesion-marcada-por-renuncia-y-vinculos-con-taiwan/', '2025-08-18'),
  ('press', 'CEE certifica a Roberto López Román como nuevo representante por el Distrito 31', 'Metro Puerto Rico',
   'https://www.metro.pr/noticias/2025/09/29/cee-certifica-a-roberto-lopez-roman-como-nuevo-representante-por-el-distrito-31/', '2025-09-29')
) v (kind, title, publisher, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

-- Su escaño, del inicio del cuatrienio a la renuncia
insert into public.memberships (person_id, body, term_id, party_code, seat_type, district, starts_on, ends_on, source_id, source_locator)
select p.id, 'house', '2025-2029', 'PNP', 'district', '31', t.starts_on, '2025-08-18',
       (select s.id from public.sources s where s.url = 'https://www.camara.pr.gov/en/team/vimarie-pena-davila/' order by s.id limit 1),
       'Distrito y partido: ficha oficial de la Cámara. Renuncia presentada en la sesión del 18 ago 2025 (Metro Puerto Rico, 18 ago 2025) para asumir la alcaldía de Gurabo.'
from public.people p, public.terms t
where p.full_name = 'Vimarie Peña Dávila' and t.id = '2025-2029'
  and not exists (select 1 from public.memberships m where m.person_id = p.id and m.body = 'house');

update public.people set source_locator = 'Ficha oficial de la Cámara; figura en las listas oficiales de votación hasta el 18 ago 2025'
where full_name = 'Vimarie Peña Dávila' and source_locator = 'Lista oficial de votación de la Cámara';

-- Quien llenó la vacante
update public.memberships m
set source_locator = 'Sustituye a Vimarie Peña Dávila: ganó la elección especial del PNP del 28 sept 2025 y la CEE lo certificó (Metro Puerto Rico, 29 sept 2025). Primera votación en las listas oficiales: 7 oct 2025. Fecha de juramentación no encontrada.'
from public.people p
where p.id = m.person_id and p.full_name = 'Roberto J. López Román' and m.body = 'house' and m.district = '31' and m.source_locator is null;
