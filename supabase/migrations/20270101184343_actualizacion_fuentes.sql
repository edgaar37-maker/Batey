-- =====================================================================
-- Borinquen · Actualización de las fuentes oficiales (2027-01-01)
--
-- ARCHIVO GENERADO por scripts/generar-actualizacion.mjs (flujo «Actualizar
-- fuentes oficiales»): solo lo nuevo o cambiado en SUTRA y en el Departamento
-- de Estado, el Senado y la Cámara desde la última versión fusionada. Cada dato cita su fuente
-- oficial; cada PDF lleva su huella SHA-256 y su copia exacta va a R2.
-- No editar a mano.
-- =====================================================================

-- Junta de Supervisión Fiscal: 1 registros nuevos, 0 con cambios y 0 copias nuevas

-- Fuente: la biblioteca oficial (una sola fila; el enlace de cada archivo va en urls / response_urls)
insert into public.sources (kind, title, publisher, url, accessed_on)
select 'official'::public.source_kind, 'Biblioteca de documentos de la Junta de Supervisión Fiscal', 'Junta de Supervisión y Administración Financiera para Puerto Rico', 'https://juntasupervision.pr.gov/documentos/', '2027-01-01'::date
where not exists (select 1 from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/');
update public.sources set accessed_on = '2027-01-01'::date where url = 'https://juntasupervision.pr.gov/documentos/' and accessed_on < '2027-01-01'::date;

insert into public.oversight_documents (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on, source_id)
select v.list, v.fomb_key, v.doc_date::date, v.title_es, v.title_en, v.category_es, v.category_en, v.type_es, v.type_en, v.entity, v.org_node, v.counterpart, v.fiscal_year, v.amount::numeric, v.status, v.law, v.urls, v.response_urls, v.detail::jsonb, v.search, v.first_seen::date, v.removed_on::date,
  (select s.id from public.sources s where s.url = 'https://juntasupervision.pr.gov/documentos/' order by s.id limit 1)
from (values
  ('contratos', 'd7d70a30a65a8baa', '2026-12-31', null, null, null, null, null, null, 'Department of Education', 'educ', 'Fideicomiso Hernandez Castrodad', null, 1079600.4, 'Approved, Contingent', null, array['https://docs.oversightboard.pr.gov/n/id6ek3qs8yrm/b/CR_PUBLIC/o/8121_PRDEandFideicomisoHernándezCastrodad(CaguasArchive).pdf'], array[]::text[], null, 'department of education fideicomiso hernandez castrodad approved contingent', '2027-01-01', null)
) v (list, fomb_key, doc_date, title_es, title_en, category_es, category_en, type_es, type_en, entity, org_node, counterpart, fiscal_year, amount, status, law, urls, response_urls, detail, search, first_seen, removed_on)
on conflict (list, fomb_key) do update set doc_date = excluded.doc_date, title_es = excluded.title_es, title_en = excluded.title_en,
  category_es = excluded.category_es, category_en = excluded.category_en, type_es = excluded.type_es, type_en = excluded.type_en,
  entity = excluded.entity, org_node = excluded.org_node, counterpart = excluded.counterpart, fiscal_year = excluded.fiscal_year, amount = excluded.amount,
  status = excluded.status, law = excluded.law, urls = excluded.urls, response_urls = excluded.response_urls, detail = excluded.detail,
  search = excluded.search, removed_on = excluded.removed_on;
