-- Borinquen · Fuerza laboral de Puerto Rico (BLS), para la cronología. Datos de data/fuentes/economia-series.json.

insert into public.source_products (id, title, category, product_type, agency_id, url, placement, origin, cited_in, source_id, source_locator)
values ('cita-71q9jx', 'Negociado de Estadísticas del Trabajo federal (BLS) – Fuerza laboral de Puerto Rico (LAUST720000000000006)', 'Fuente citada', 'Página web', 'bls', 'https://data.bls.gov/timeseries/LAUST720000000000006', 'archive', 'citada', array['estructura/cronologia'],
  (select id from public.sources s where s.url = 'https://github.com/edgaar37-maker/Batey/blob/main/data/fuentes/fuentes-citadas.json' and s.title = 'Borinquen – fuentes que cita la app (data/data.js)' order by id limit 1), 'https://data.bls.gov/timeseries/LAUST720000000000006')
on conflict (id) do nothing;

insert into public.economic_series (id, name, unit, year_type, producer) values
  ('lf', 'Fuerza laboral (cronología)', 'personas', 'natural', 'Negociado de Estadísticas del Trabajo federal (BLS)')
on conflict (id) do nothing;

insert into public.economic_values (series_id, org_node, year, value_num, status, product_id, original_url, storage_path, sha256, page, locator) values
  ('lf', null, 1976, 858567, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1976'),
  ('lf', null, 1977, 874025, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1977'),
  ('lf', null, 1978, 890758, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1978'),
  ('lf', null, 1979, 897425, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1979'),
  ('lf', null, 1980, 916266, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1980'),
  ('lf', null, 1981, 926291, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1981'),
  ('lf', null, 1982, 918100, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1982'),
  ('lf', null, 1983, 953292, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1983'),
  ('lf', null, 1984, 975192, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1984'),
  ('lf', null, 1985, 992272, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1985'),
  ('lf', null, 1986, 1028656, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1986'),
  ('lf', null, 1987, 1057651, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1987'),
  ('lf', null, 1988, 1103349, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1988'),
  ('lf', null, 1989, 1115021, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1989'),
  ('lf', null, 1990, 1132334, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1990'),
  ('lf', null, 1991, 1168623, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1991'),
  ('lf', null, 1992, 1190206, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1992'),
  ('lf', null, 1993, 1217804, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1993'),
  ('lf', null, 1994, 1208343, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1994'),
  ('lf', null, 1995, 1247183, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1995'),
  ('lf', null, 1996, 1283278, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1996'),
  ('lf', null, 1997, 1309196, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1997'),
  ('lf', null, 1998, 1310732, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1998'),
  ('lf', null, 1999, 1294328, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 1999'),
  ('lf', null, 2000, 1291993, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2000'),
  ('lf', null, 2001, 1273405, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2001'),
  ('lf', null, 2002, 1321370, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2002'),
  ('lf', null, 2003, 1345782, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2003'),
  ('lf', null, 2004, 1347047, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2004'),
  ('lf', null, 2005, 1378062, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2005'),
  ('lf', null, 2006, 1419874, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2006'),
  ('lf', null, 2007, 1387359, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2007'),
  ('lf', null, 2008, 1345923, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2008'),
  ('lf', null, 2009, 1301263, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2009'),
  ('lf', null, 2010, 1268664, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2010'),
  ('lf', null, 2011, 1220238, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2011'),
  ('lf', null, 2012, 1194283, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2012'),
  ('lf', null, 2013, 1166320, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2013'),
  ('lf', null, 2014, 1132093, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2014'),
  ('lf', null, 2015, 1120014, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2015'),
  ('lf', null, 2016, 1116292, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2016'),
  ('lf', null, 2017, 1096541, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2017'),
  ('lf', null, 2018, 1081692, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2018'),
  ('lf', null, 2019, 1090852, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2019'),
  ('lf', null, 2021, 1171949, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2021'),
  ('lf', null, 2022, 1187414, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2022'),
  ('lf', null, 2023, 1201621, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2023'),
  ('lf', null, 2024, 1221479, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2024'),
  ('lf', null, 2025, 1232445, null, 'cita-71q9jx', 'https://data.bls.gov/timeseries/LAUST720000000000006', null, null, null, 'Serie LAUST720000000000006, promedio anual de 2025')
on conflict (series_id, org_node, year) do nothing;
