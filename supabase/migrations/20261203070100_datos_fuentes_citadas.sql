-- =====================================================================
-- Borinquen · Fuentes que cita la app (datos del repertorio conjunto)
--
-- ARCHIVO GENERADO por scripts/generar-citadas.mjs a partir de data/fuentes/fuentes-citadas.json
-- (45 fuentes de estructura/organigrama, estructura/gabinete, estructura/cronologia; 9 documentos con copia).
-- No editar a mano: se corrige el script y se genera una migración nueva.
-- =====================================================================

insert into public.sources (kind, title, publisher, url, accessed_on, notes)
select 'other'::public.source_kind, 'Borinquen – fuentes que cita la app (data/data.js)', 'Borinquen', 'https://github.com/edgaar37-maker/Batey/blob/main/data/fuentes/fuentes-citadas.json', '2026-12-03'::date,
  'Cada fuente citada en la app, con la entidad que la produce (reglas en scripts/fuentes_citadas.py).'
where not exists (select 1 from public.sources s where s.url = 'https://github.com/edgaar37-maker/Batey/blob/main/data/fuentes/fuentes-citadas.json' and s.title = 'Borinquen – fuentes que cita la app (data/data.js)');

insert into public.source_agencies (id, name, kind, org_node, relation) values
  ('ogp', 'Oficina de Gerencia y Presupuesto', 'pr', 'ogp', 'propia'),
  ('aafaf', 'Autoridad de Asesoría Financiera y Agencia Fiscal', 'pr', 'aafaf', 'propia'),
  ('tsupremo', 'Poder Judicial de Puerto Rico (Tribunal Supremo)', 'pr', 'sup', 'propia'),
  ('crs', 'Congressional Research Service (Biblioteca del Congreso)', 'federal', null, null),
  ('fred', 'Banco de la Reserva Federal de St. Louis (FRED)', 'federal', null, null),
  ('bancomundial', 'Banco Mundial', 'internacional', null, null),
  ('centropr', 'Centro de Estudios Puertorriqueños (Hunter College, CUNY)', 'academico', null, null),
  ('wikipedia', 'Wikipedia', 'otro', null, null),
  ('topuertorico', 'Welcome to Puerto Rico (topuertorico.org)', 'otro', null, null),
  ('censusdepth', 'CensusDepth', 'otro', null, null),
  ('github-datasets', 'Open Knowledge Foundation – datasets (GitHub)', 'otro', null, null),
  ('noticel', 'NotiCel', 'medio', null, null),
  ('metro', 'Metro Puerto Rico', 'medio', null, null),
  ('endi', 'El Nuevo Día', 'medio', null, null),
  ('primerahora', 'Primera Hora', 'medio', null, null),
  ('radioisla', 'Radio Isla', 'medio', null, null)
on conflict (id) do nothing;

insert into public.source_products (id, title, category, product_type, agency_id, url, placement, origin, cited_in, source_id, source_locator)
select v.id, v.title, 'Fuente citada', v.product_type, v.agency_id, v.url, 'archive', 'citada', v.cited_in,
  (select id from public.sources s where s.url = 'https://github.com/edgaar37-maker/Batey/blob/main/data/fuentes/fuentes-citadas.json' and s.title = 'Borinquen – fuentes que cita la app (data/data.js)' order by id limit 1), v.url
from (values
  ('cita-zwrz5i', 'AAFAF – Debt Affordability Report FY2025 (GO and COFINA bonds, June 30, 2025)', 'Documento', 'aafaf', 'https://docs.pr.gov/files/AAFAF/Financial_Documents/Debt Management Policy and Reports/GPR-FY25-Debt-Affordability-Report.pdf', array['estructura/organigrama']::text[]),
  ('cita-8ahpxq', 'AAFAF – Fiscal and economic update, Dec. 2025 (debt after restructuring, slide 12)', 'Documento', 'aafaf', 'https://docs.pr.gov/files/AAFAF/Press_Room/PRESENTATIONS AND EVENT PARTICIPATION/2025/Gov-of-PR-Fiscal-and-Econ-Update-Dic-2025.pdf', array['estructura/organigrama']::text[]),
  ('cita-fdya8i', 'World Bank – Population, total', 'Página web', 'bancomundial', 'https://data.worldbank.org/indicator/SP.POP.TOTL?locations=PR', array['estructura/cronologia']::text[]),
  ('cita-f4zknl', 'U.S. Census Bureau – Puerto Rico Community Survey (2019-2023 5-year: $25,096)', 'Página web', 'census', 'https://census.gov/library/stories/2025/05/puerto-rico-community-survey.html', array['estructura/cronologia']::text[]),
  ('cita-18rfqz5', 'Census Depth – ACS 5-year series for Puerto Rico', 'Página web', 'censusdepth', 'https://censusdepth.com/trends/states/puerto-rico/income', array['estructura/cronologia']::text[]),
  ('cita-l5bmnv', 'Hunter College Centro – Pervasive Poverty in Puerto Rico (2017-2021 5-year: $21,967)', 'Página web', 'centropr', 'https://centropr.hunter.cuny.edu/reports/pervasive-poverty-in-puerto-rico/', array['estructura/cronologia']::text[]),
  ('cita-16zktau', 'Congressional Research Service – PREPA: History and Finances (R49489, Oct. 2026)', 'Documento', 'crs', 'https://www.everycrsreport.com/files/2026-10-20_R49489_2988f610e3dc68a74ee550e63a48e5c84c7f5e34.html', array['estructura/organigrama']::text[]),
  ('cita-18grfq7', 'El Nuevo Día – Corrections Secretary resigns', 'Noticia', 'endi', 'https://www.elnuevodia.com/noticias/gobierno/notas/renuncia-el-secretario-de-correccion-y-rehabilitacion/', array['estructura/gabinete']::text[]),
  ('cita-1c989ix', 'El Nuevo Día – Family Secretary Suzanne Roig resigns', 'Noticia', 'endi', 'https://www.elnuevodia.com/noticias/gobierno/notas/renuncia-la-secretaria-de-la-familia-suzanne-roig/', array['estructura/gabinete']::text[]),
  ('cita-10lrr4e', 'El Nuevo Día – Hiram Torres Montalvo presenta su renuncia como secretario del DACO (Oct. 2026)', 'Noticia', 'endi', 'https://www.elnuevodia.com/noticias/gobierno/notas/hiram-torres-montalvo-presenta-su-renuncia-como-secretario-del-daco/', array['estructura/gabinete']::text[]),
  ('cita-1e3khft', 'El Nuevo Día – Jenniffer González nombra nuevo subsecretario de la Gobernación (Aug. 17, 2026)', 'Noticia', 'endi', 'https://www.elnuevodia.com/noticias/gobierno/notas/jenniffer-gonzalez-nombra-nuevo-subsecretario-de-la-gobernacion/', array['estructura/gabinete']::text[]),
  ('cita-pf5at5', 'El Nuevo Día – Norma Burgos named Secretary of the Governorship', 'Noticia', 'endi', 'https://www.elnuevodia.com/noticias/gobierno/notas/jenniffer-gonzalez-designa-a-norma-burgos-como-nueva-secretaria-de-la-gobernacion/', array['estructura/gabinete']::text[]),
  ('cita-yhbciv', 'FRED / BLS – Civilian labor force in Puerto Rico (LAUST720000000000006A)', 'Página web', 'fred', 'https://fred.stlouisfed.org/series/LAUST720000000000006A', array['estructura/cronologia']::text[]),
  ('cita-11sx4cm', 'FRED / BLS – Unemployment rate in Puerto Rico (LAUST720000000000003A)', 'Página web', 'fred', 'https://fred.stlouisfed.org/series/LAUST720000000000003A', array['estructura/cronologia']::text[]),
  ('cita-ebqev4', 'FRED / World Bank – Fertility rate, total (births per woman)', 'Página web', 'fred', 'https://fred.stlouisfed.org/series/SPDYNTFRTINPRI', array['estructura/cronologia']::text[]),
  ('cita-y8i5rk', 'FRED / World Bank – GDP per capita, current U.S. dollars', 'Página web', 'fred', 'https://fred.stlouisfed.org/series/NYGDPPCAPCDPRI', array['estructura/cronologia']::text[]),
  ('cita-ycx7gx', 'FRED / World Bank – Life expectancy at birth, total', 'Página web', 'fred', 'https://fred.stlouisfed.org/series/SPDYNLE00INPRI', array['estructura/cronologia']::text[]),
  ('cita-17trbk7', 'FRED / World Bank – Population ages 65 and above (% of total)', 'Página web', 'fred', 'https://fred.stlouisfed.org/series/SPPOP65UPTOZSPRI', array['estructura/cronologia']::text[]),
  ('cita-1hktdls', 'World Bank – Population, total (SP.POP.TOTL), via the open datasets/population copy', 'Página web', 'github-datasets', 'https://github.com/datasets/population', array['estructura/cronologia']::text[]),
  ('cita-1wlbwph', 'Puerto Rico Statistics Institute – 2010 and 2020 decennial censuses', 'Página web', 'inst', 'https://www.estadisticas.pr.gov/en-us/blogposts/acelerado-el-ritmo-del-envejecimiento-poblacional-en-puerto-rico', array['estructura/cronologia']::text[]),
  ('cita-1xmxooc', 'Statistics Institute – Occupied positions in government (monthly files by agency)', 'Página web', 'inst', 'https://www.estadisticas.pr.gov/en-us/productos/estadisticas-de-puestos-ocupados-en-el-gobierno', array['estructura/organigrama']::text[]),
  ('cita-9j792i', 'Retirement Board – ERS GASB 73 report, FY2024-25', 'Documento', 'jretiro', 'https://docs.pr.gov/files/JR/DOCUMENTACIÓN/Estados_Financieros/PRGERS_GASB73_FY 2024-2025.pdf', array['estructura/organigrama']::text[]),
  ('cita-1xnpip7', 'Metro PR – Vilmarie Peña Dávila se convierte en la nueva alcaldesa de Gurabo (Aug. 10, 2025)', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2025/08/10/vilmarie-pena-davila-se-convierte-en-la-nueva-alcaldesa-de-gurabo/', array['estructura/gabinete']::text[]),
  ('cita-s7w84s', 'Metro Puerto Rico – Carlos Ríos Pierluisi named to lead DDEC', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2026/06/15/gobernadora-nombra-a-carlos-rios-pierluisi-para-dirigir-el-ddec-tras-la-salida-de-sebastian-negron/', array['estructura/gabinete']::text[]),
  ('cita-dljj0d', 'Metro Puerto Rico – Maite Oronoz: "I have no plans to retire" (Mar. 19, 2026)', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2026/03/19/maite-oronoz-no-tengo-ningun-plan-de-retirarme-de-mi-posicion/', array['estructura/gabinete']::text[]),
  ('cita-1qlq5dj', 'Metro Puerto Rico – Senate confirms Luis Augusto Martínez Román (Housing)', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2026/05/11/senado-confirma-a-luis-augusto-martinez-roman-como-secretario-de-la-vivienda/', array['estructura/gabinete']::text[]),
  ('cita-1apz54a', 'Metro Puerto Rico – Subsecretary of the Governorship (Aug. 17, 2026)', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2026/08/17/ya-nombro-la-gobernadora-jenniffer-gonzalez-al-nuevo-subsecretario-de-la-gobernacion/', array['estructura/gabinete']::text[]),
  ('cita-1ugxine', 'Metro Puerto Rico – Who is in Jenniffer González''s cabinet (Jan. 2, 2025)', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2025/01/02/quienes-forman-parte-del-gabinete-gubernamental-de-jenniffer-gonzalez-colon/', array['estructura/gabinete']::text[]),
  ('cita-11g64ip', 'Metro: Oronoz presidirá el Tribunal Supremo (12 feb. 2016)', 'Noticia', 'metro', 'https://www.metro.pr/noticias/2016/02/12/maite-oronoz-presidira-tribunal-supremo-p-r', array['estructura/organigrama']::text[]),
  ('cita-1xhwggg', 'NotiCel – Gobernadora remueve a Rodríguez Erazo como secretaria de DACO (Dec. 2025)', 'Noticia', 'noticel', 'https://noticel.com/en/?p=965972', array['estructura/gabinete']::text[]),
  ('cita-wtw0a2', 'NotiCel – Government payroll keeps shrinking (Jan. 21, 2026)', 'Noticia', 'noticel', 'https://noticel.com/en/noticias/gobierno/20260121/sigue-achicandose-la-nomina-gubernamental/', array['estructura/organigrama']::text[]),
  ('cita-1ufv7jo', 'NotiCel: juramentan Camille Rivera y Raúl Candelario (6 feb. 2025)', 'Noticia', 'noticel', 'https://www.noticel.com/tribunales/ahora/20250206/juramentan-a-sus-puestos-los-jueces-asociados-camille-rivera-y-raul-candelario', array['estructura/organigrama']::text[]),
  ('cita-1ijk8e7', 'OGP – Approved budget FY2027, General Fund by agency (PDF)', 'Documento', 'ogp', 'https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Fondo-General-por-Agencia-IPF.pdf', array['estructura/organigrama']::text[]),
  ('cita-l88hlv', 'OGP – Approved budget FY2027, consolidated by agency (PDF)', 'Documento', 'ogp', 'https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Consolidado-por-Agencia-IPF.pdf', array['estructura/organigrama']::text[]),
  ('cita-yx9w9t', 'OGP – Approved budget FY2027, federal funds by agency (PDF)', 'Documento', 'ogp', 'https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Fondos-Federales-por-Agencia-IPF.pdf', array['estructura/organigrama']::text[]),
  ('cita-1qrgk44', 'OGP – Estructura del Gobierno de Puerto Rico (organigrama oficial, PDF)', 'Documento', 'ogp', 'https://docs.pr.gov/files/OGP/Aprobado-2025-2026/-Estructura-GPR.pdf', array['estructura/organigrama', 'estructura/gabinete']::text[]),
  ('cita-xcdsu3', 'Primera Hora – Confirman titulares de DACO, PRITS y Agricultura', 'Noticia', 'primerahora', 'https://www.primerahora.com/noticias/gobierno-politica/notas/confirman-titulares-de-daco-prits-y-agricultura/', array['estructura/gabinete']::text[]),
  ('cita-1fq0gh1', 'Primera Hora – Governor names new Labor Secretary', 'Noticia', 'primerahora', 'https://www.primerahora.com/noticias/gobierno-politica/notas/gobernadora-designa-nueva-secretaria-del-trabajo/', array['estructura/gabinete']::text[]),
  ('cita-1w1ys18', 'Primera Hora – Renuncia el secretario de Corrección Francisco A. Quiñones Rivera', 'Noticia', 'primerahora', 'https://www.primerahora.com/noticias/gobierno-politica/notas/renuncia-el-secretario-de-correccion-francisco-a-quinones-rivera/', array['estructura/gabinete']::text[]),
  ('cita-1enlk1q', 'Primera Hora – Senado confirma a secretarias de Estado, Trabajo y Justicia', 'Noticia', 'primerahora', 'https://www.primerahora.com/noticias/gobierno-politica/notas/senado-confirma-a-secretarias-de-estado-trabajo-y-justicia/', array['estructura/gabinete']::text[]),
  ('cita-97uq3h', 'Radio Isla – Governor completes her cabinet appointments', 'Noticia', 'radioisla', 'https://radioisla.tv/gobernadora-completa-sus-nombramientos-al-gabinete/', array['estructura/gabinete']::text[]),
  ('cita-tjyipv', '1990 Census of Puerto Rico, Summary Population and Housing Characteristics (Table 1, Age: 1990)', 'Página web', 'topuertorico', 'https://www.topuertorico.org/censo/age.shtml', array['estructura/cronologia']::text[]),
  ('cita-vhorc5', 'Poder Judicial: decisiones del Tribunal Supremo 2026', 'Página web', 'tsupremo', 'https://poderjudicial.pr/tribunal-supremo/decisiones-del-tribunal-supremo/decisiones-del-tribunal-supremo-2026/', array['estructura/organigrama']::text[]),
  ('cita-fohxp2', 'Poder Judicial: mensaje de juramento del juez Colón Pérez (31 ago. 2016)', 'Documento', 'tsupremo', 'https://poderjudicial.pr/Documentos/Mensajes/Mensaje-ACP-Juramento-Juez-Asociado-2016.pdf', array['estructura/organigrama']::text[]),
  ('cita-1rqd7p5', 'Wikipedia: Supreme Court of Puerto Rico (fechas y edades de retiro)', 'Página web', 'wikipedia', 'https://en.wikipedia.org/wiki/Supreme_Court_of_Puerto_Rico', array['estructura/organigrama']::text[])
) v (id, title, product_type, agency_id, url, cited_in)
on conflict (id) do update set title = excluded.title, cited_in = excluded.cited_in, url = excluded.url;

insert into public.source_files (product_id, original_url, storage_path, file_name, sha256, bytes, format, copied_at, note)
select v.product_id, v.original_url, v.storage_path, v.file_name, v.sha256, v.bytes, v.format, v.copied_at::timestamptz, 'Copia del documento citado'
from (values
  ('cita-zwrz5i', 'https://docs.pr.gov/files/AAFAF/Financial_Documents/Debt Management Policy and Reports/GPR-FY25-Debt-Affordability-Report.pdf', 'citadas/aafaf/cita-zwrz5i-gpr-fy25-debt-affordability-report.pdf', 'GPR-FY25-Debt-Affordability-Report.pdf', '442fb66eea1d4330a000f84fdb9b61a1bb66bcefbae6f58255ec84871a8c7539', 480559, 'pdf', '2026-12-03'),
  ('cita-8ahpxq', 'https://docs.pr.gov/files/AAFAF/Press_Room/PRESENTATIONS AND EVENT PARTICIPATION/2025/Gov-of-PR-Fiscal-and-Econ-Update-Dic-2025.pdf', 'citadas/aafaf/cita-8ahpxq-gov-of-pr-fiscal-and-econ-update-dic-2025.pdf', 'Gov-of-PR-Fiscal-and-Econ-Update-Dic-2025.pdf', '7761572d1fbb7293700abecac416e7d9eba8870accb82b7e744e676104afc66d', 1238047, 'pdf', '2026-12-03'),
  ('cita-16zktau', 'https://www.everycrsreport.com/files/2026-10-20_R49489_2988f610e3dc68a74ee550e63a48e5c84c7f5e34.html', 'citadas/crs/cita-16zktau-2026-10-20_r49489_2988f610e3dc68a74ee550e63a48e5c84c7f5e34.html', '2026-10-20_R49489_2988f610e3dc68a74ee550e63a48e5c84c7f5e34.html', '512afbfb868a5514eda802bff381c36a2d9bbff42c369fad52519d84c11fbfec', 309334, 'html', '2026-12-03'),
  ('cita-9j792i', 'https://docs.pr.gov/files/JR/DOCUMENTACIÓN/Estados_Financieros/PRGERS_GASB73_FY 2024-2025.pdf', 'citadas/jretiro/cita-9j792i-prgers_gasb73_fy-2024-2025.pdf', 'PRGERS_GASB73_FY 2024-2025.pdf', '6784f45ab90f26e76391731f301e0530844fc117ff5b7b19fdc269657f95b8e8', 460750, 'pdf', '2026-12-03'),
  ('cita-1ijk8e7', 'https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Fondo-General-por-Agencia-IPF.pdf', 'citadas/ogp/cita-1ijk8e7-fy27-fondo-general-por-agencia-ipf.pdf', 'FY27-Fondo-General-por-Agencia-IPF.pdf', '93da6f0e49ed90d035c1fa8591ecb2601814240a7ca74b2b5c0f7901c6eaf338', 121483, 'pdf', '2026-12-03'),
  ('cita-l88hlv', 'https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Consolidado-por-Agencia-IPF.pdf', 'citadas/ogp/cita-l88hlv-fy27-consolidado-por-agencia-ipf.pdf', 'FY27-Consolidado-por-Agencia-IPF.pdf', 'c7fa9eebee8d9010e006f7b91ab9eb970324a153c7d2cb36a0cff047418379d0', 123704, 'pdf', '2026-12-03'),
  ('cita-yx9w9t', 'https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Fondos-Federales-por-Agencia-IPF.pdf', 'citadas/ogp/cita-yx9w9t-fy27-fondos-federales-por-agencia-ipf.pdf', 'FY27-Fondos-Federales-por-Agencia-IPF.pdf', 'b24089bfbbb71b1bef24dea89214c88520fef671c33d8d072090a36d63d5d3c5', 114073, 'pdf', '2026-12-03'),
  ('cita-1qrgk44', 'https://docs.pr.gov/files/OGP/Aprobado-2025-2026/-Estructura-GPR.pdf', 'citadas/ogp/cita-1qrgk44-estructura-gpr.pdf', '-Estructura-GPR.pdf', '37dee7798de51ba17a2b307dcf44c31c936fb8abcec1a396b1cd7b46a23c52b6', 193282, 'pdf', '2026-12-03'),
  ('cita-fohxp2', 'https://poderjudicial.pr/Documentos/Mensajes/Mensaje-ACP-Juramento-Juez-Asociado-2016.pdf', 'citadas/tsupremo/cita-fohxp2-mensaje-acp-juramento-juez-asociado-2016.pdf', 'Mensaje-ACP-Juramento-Juez-Asociado-2016.pdf', 'f0e650b07a9e869e14c4d17fb2f3ea6a7e066455bf4dd8b468c7a9aa863feb0a', 307011, 'pdf', '2026-12-03')
) v (product_id, original_url, storage_path, file_name, sha256, bytes, format, copied_at)
on conflict (product_id, original_url) do nothing;
