#!/usr/bin/env python3
"""Municipios de cada distrito senatorial y representativo en cuatrienios pasados, según el Censo federal.

El Censo publica los límites que le certificó el Estado en cada redistribución: archivo de 2010 (2004 y 2008), de 2020 (2012, 2016 y 2020) y de 2024 (el actual, solo para comprobar el método
contra data/data.js). Se cruza cada distrito con cada municipio y se guarda qué parte del municipio ocupa; en 2010 y
2020 se comprueba además con la lista oficial de bloques (Block Assignment Files). Escribe
data/fuentes/distritos-censo.json. Corre en distritos-censo.yml (la nube no alcanza www2.census.gov; GitHub sí).
"""
import csv, hashlib, io, json, pathlib, re, sys, tempfile, urllib.error, urllib.request, zipfile
import shapefile
from shapely.geometry import shape

B = "https://www2.census.gov/geo/"
T = B + "tiger/"
PLANES = {
    "2010": {"sldl": T + "TIGER2010/SLDL/2010/tl_2010_72_sldl10.zip", "sldu": T + "TIGER2010/SLDU/2010/tl_2010_72_sldu10.zip", "county": T + "TIGER2010/COUNTY/2010/tl_2010_72_county10.zip", "baf": B + "docs/maps-data/data/baf/BlockAssign_ST72_PR.zip"},
    "2020": {"sldl": T + "TIGER2020/SLDL/tl_2020_72_sldl.zip", "sldu": T + "TIGER2020/SLDU/tl_2020_72_sldu.zip", "county": T + "TIGER2020/COUNTY/tl_2020_us_county.zip", "baf": B + "docs/maps-data/data/baf2020/BlockAssign_ST72_PR.zip"},
    "2024": {"sldl": T + "TIGER2024/SLDL/tl_2024_72_sldl.zip", "sldu": T + "TIGER2024/SLDU/tl_2024_72_sldu.zip", "county": T + "TIGER2024/COUNTY/tl_2024_us_county.zip"},
}


def bajar(u):
    r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
    try:
        d = urllib.request.urlopen(r, timeout=120).read()
    except urllib.error.HTTPError as e:
        for n in (1, 2, 3):  # qué hay de verdad en esas carpetas
            c = u.rsplit("/", n)[0] + "/"
            try:
                print(c, re.findall(r'href="([^"?/][^"]*)"', urllib.request.urlopen(c, timeout=60).read().decode())[-60:])
            except OSError as x:
                print(c, x)
        raise SystemExit(f"{u}: {e}")
    return d, {"url": u, "bytes": len(d), "sha256": hashlib.sha256(d).hexdigest()}


def formas(d):
    with tempfile.TemporaryDirectory() as t:
        zipfile.ZipFile(io.BytesIO(d)).extractall(t)
        s = shapefile.Reader(str(next(pathlib.Path(t).glob("*.shp"))), encoding="utf-8", encodingErrors="replace")
        campos = [c[0] for c in s.fields[1:]]
        for r in s.iterShapeRecords():
            a = dict(zip(campos, r.record))
            def g(p):
                return next((str(v).strip() for k, v in a.items() if re.fullmatch(p + r"(00|10|20)?", k)), "")
            if g("STATEFP") != "72":
                continue
            geo = shape(r.shape.__geo_interface__).buffer(0)  # en grados: basta para comparar partes de un mismo municipio
            yield (g("COUNTYFP") or g("SLDLST") or g("SLDUST")), g("NAME") or g("NAMELSAD"), geo


def main():
    for u in ("tiger/TIGER2010/SLDL/2000/", "tiger/TIGER2010/SLDU/2000/", "tiger/PREVGENZ/sl/sl00shp/", "tiger/PREVGENZ/sl/", "tiger/TIGER2010/VTD/2000/"):
        try:
            print(u, re.findall(r'href="([^"?]*(?:72|99)[^"]*)"', urllib.request.urlopen(B + u, timeout=60).read().decode()))
        except OSError as x:
            print(u, x)
    sal = {"nota": "Parte (%) del área de cada municipio que ocupa cada distrito, y bloques censales si el Censo publica la lista", "planes": {}}
    for plan, us in PLANES.items():
        p = sal["planes"][plan] = {"fuentes": {}, "municipios": {}, "nombres": {}}
        g = {}
        for k in ("county", "sldl", "sldu"):
            d, f = bajar(us[k]); p["fuentes"][k] = f; g[k] = list(formas(d))
        print(plan, {k: len(v) for k, v in g.items()}, [x[:2] for x in g["sldu"]], flush=True)
        for fips, nombre, geo in g["county"]:
            m = p["municipios"][fips] = {}
            p["nombres"][fips] = nombre
            for k in ("sldl", "sldu"):
                m[k] = {}
                for cod, _, dg in g[k]:
                    if cod.startswith("Z") or not geo.intersects(dg):
                        continue
                    a = geo.intersection(dg).area / geo.area * 100
                    if a > 0.001:
                        m[k][cod] = round(a, 3)
        if "baf" in us:
            d, f = bajar(us["baf"]); p["fuentes"]["baf"] = f
            z = zipfile.ZipFile(io.BytesIO(d)); print(z.namelist())
            for k in ("sldl", "sldu"):
                n = next(x for x in z.namelist() if k.upper() in x.upper())
                fila = csv.reader(io.TextIOWrapper(z.open(n), "utf-8-sig"), delimiter="|" if b"|" in z.read(n)[:200] else ",")
                next(fila)
                for r in fila:
                    if len(r) < 2 or not r[1].strip():
                        continue
                    b = p["municipios"][r[0][2:5]].setdefault(k + "_bloques", {})
                    b[r[1].strip()] = b.get(r[1].strip(), 0) + 1
    out = pathlib.Path("data/fuentes/distritos-censo.json")
    out.write_text(json.dumps(sal, ensure_ascii=False, indent=1, sort_keys=True) + "\n")


if __name__ == "__main__":
    sys.exit(main())
