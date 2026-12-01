-- =====================================================================
-- Borinquen · Trámite de cada medida según SUTRA
--
-- Hasta ahora measures guardaba sobre todo leyes. Para mostrar todas las medidas
-- que presentó cada senador (no solo las que llegaron a ser ley) se añade lo que
-- dice la ficha de la medida en SUTRA (https://sutra.oslpr.org/medidas/<id>):
--   · sutra_id: el número de la ficha (único; con él se reconoce la medida),
--   · kind_es: el tipo tal como lo escribe SUTRA («Proyecto del Senado»,
--     «Resolución del Senado», «Resolución Conjunta del Senado»…),
--   · filed_on: fecha de radicación,
--   · stage / stage_on: etapa del trámite que muestran los eventos de SUTRA y la
--     fecha del evento que la marca (ver scripts/sutra_medidas_senado.py, etapa()),
--   · last_event_es / last_event_on / event_count: el último evento tal como lo
--     escribe SUTRA, su fecha y cuántos eventos tiene la pestaña «Eventos».
-- Las medidas que no son ley llevan status_es/status_en con su etapa.
--
-- Lo llenan scripts/generar-medidas.mjs (carga inicial) y la revisión diaria
-- (scripts/sutra_medidas_senado.py → scripts/generar-actualizacion.mjs).
-- =====================================================================

alter table public.measures
  add column sutra_id      integer unique check (sutra_id > 0),
  add column kind_es       text check (char_length(kind_es) <= 80),
  add column filed_on      date,
  add column stage         text check (stage in ('radicada', 'comision', 'aprobada_senado', 'aprobada_camara',
                                                 'aprobada_ambos', 'gobernador', 'vetada', 'derrotada', 'retirada',
                                                 'firmada', 'ley')),
  add column stage_on      date,
  add column last_event_es text check (char_length(last_event_es) <= 300),
  add column last_event_on date,
  add column event_count   smallint check (event_count >= 0);

comment on column public.measures.sutra_id is 'Número de la ficha de la medida en SUTRA (/medidas/<id>).';
comment on column public.measures.stage is 'Etapa del trámite según los eventos que publica SUTRA (scripts/sutra_medidas_senado.py).';
comment on column public.measures.last_event_es is 'Último evento de la pestaña «Eventos» de SUTRA, tal como lo escribe SUTRA.';

-- La ficha del senador pide sus medidas por persona
create index if not exists measure_sponsors_person_idx on public.measure_sponsors (person_id);
create index if not exists measures_filed_on_idx on public.measures (filed_on desc);
