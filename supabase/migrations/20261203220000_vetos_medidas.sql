-- =====================================================================
-- Borinquen · Veto de cada medida
--
-- El evento de veto que SUTRA publica en la ficha de la medida («Veto
-- Expreso» o «Veto de Bolsillo») y su fecha. El PDF del veto expreso,
-- cuando SUTRA lo publica, va en measure_documents (doc_type 'veto',
-- inventario data/fuentes/documentos-vetos-2025.json); el veto de bolsillo
-- no tiene documento. Lo llenan scripts/sutra_medidas_senado.py y
-- scripts/generar-medidas.mjs (revisión diaria).
-- =====================================================================

alter table public.measures
  add column veto_es text check (char_length(btrim(veto_es)) >= 3),
  add column veto_on date,
  add constraint measures_veto_check check ((veto_es is null) = (veto_on is null));
comment on column public.measures.veto_es is 'Evento de veto tal como lo escribe SUTRA (Veto Expreso, Veto de Bolsillo).';
comment on column public.measures.veto_on is 'Fecha del evento de veto en SUTRA.';
create index on public.measures (veto_on desc) where veto_on is not null;
