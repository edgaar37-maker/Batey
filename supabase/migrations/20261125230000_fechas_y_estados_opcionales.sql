-- =====================================================================
-- Batey · Fase 1 · Fechas y estados opcionales
--
-- Principio «nunca inventar datos»: cuando la fuente no da la fecha de
-- inicio de un escaño o de un cargo de dirección, o el estado de una
-- medida, el campo queda vacío en vez de rellenarse con una suposición.
-- =====================================================================

alter table public.memberships      alter column starts_on drop not null;
alter table public.leadership_roles alter column starts_on drop not null;
alter table public.measures         alter column status_es drop not null;
alter table public.measures         alter column status_en drop not null;

comment on column public.memberships.starts_on      is 'Vacío si la fuente no da la fecha.';
comment on column public.leadership_roles.starts_on is 'Vacío si la fuente no da la fecha.';
comment on column public.measures.status_es         is 'Vacío si la fuente no informa el estado.';
