#!/usr/bin/env python3
"""Municipios de cada distrito representativo en cuatrienios pasados, según el Censo federal.

El Censo publica a qué distrito legislativo pertenece cada bloque censal, con los límites que le entregó el Estado
(Block Assignment Files): la edición de 2010 trae los distritos de las elecciones de 2004 y 2008, y la de 2020, los de
2012, 2016 y 2020. Aquí se cuenta cuántos bloques de cada municipio caen en cada distrito y se comprueba que el
distrito senatorial de cada uno sea el que le toca (cinco representativos por senatorial). Antes de 2004 el Censo no
publica distritos legislativos de Puerto Rico. Los de 2025 en adelante salen de la determinación de 2022 de la CEE.

  distritos_censo.py            lee el Censo -> data/fuentes/distritos-censo.json (en distritos-censo.yml:
                                la nube no alcanza www2.census.gov; GitHub sí)
  distritos_censo.py --aplicar  copia los distritos a D.map.munis[].hp en data/data.js (sin red)
"""
import collections, hashlib, io, json, pathlib, sys, unicodedata, urllib.request, zipfile

B = "https://www2.census.gov/geo/docs/"
MUNIS = B + "reference/codes/files/st72_pr_cou.txt"
# año de comienzo del primer cuatrienio que usó cada plan -> lista de bloques
PLANES = {"2005": B + "maps-data/data/baf/BlockAssign_ST72_PR.zip", "2013": B + "maps-data/data/baf2020/BlockAssign_ST72_PR.zip"}
SAL = pathlib.Path("data/fuentes/distritos-censo.json")


def bajar(u):
    d = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=120).read()
    return d, {"url": u, "bytes": len(d), "sha256": hashlib.sha256(d).hexdigest()}


def bloques(z, cual):
    t = z.read(f"BlockAssign_ST72_PR_{cual}.txt").decode("utf-8-sig").splitlines()[1:]
    # ZZZ = sin distrito: solo agua
    return {b: int(d) for b, d in (x.replace(",", "|").split("|")[:2] for x in t if x) if d.strip().isdigit()}


def leer():
    d, f = bajar(MUNIS)
    try:
        txt = d.decode("utf-8")
    except UnicodeDecodeError:
        txt = d.decode("latin-1")
    nombre = {p[2]: p[3].replace(" Municipio", "") for p in (x.split(",") for x in txt.splitlines()) if len(p) > 3}
    assert len(nombre) == 78, len(nombre)
    sal = {"fuentes": {"municipios": f}, "municipios": {n: {} for n in nombre.values()}}
    for plan, u in PLANES.items():
        d, sal["fuentes"][plan] = bajar(u)
        z = zipfile.ZipFile(io.BytesIO(d))
        rep, sen = bloques(z, "SLDL"), bloques(z, "SLDU")
        n = collections.Counter((b[2:5], h) for b, h in rep.items())
        mal = [b for b in rep if b in sen and (rep[b] - 1) // 5 + 1 != sen[b]]
        assert not mal, (plan, mal[:5])
        assert {h for _, h in n} == set(range(1, 41)) and {c for c, _ in n} == set(nombre), plan
        for (c, h), k in sorted(n.items()):
            sal["municipios"][nombre[c]].setdefault(plan, {})[str(h)] = k
        print(plan, len(rep), "bloques; 40 distritos en 78 municipios")
    SAL.write_text(json.dumps(sal, ensure_ascii=False, indent=1) + "\n")


def aplicar():
    # el Censo escribe los nombres sin acentos
    llano = lambda t: unicodedata.normalize("NFD", t).encode("ascii", "ignore").decode()
    C, p = {llano(n): d for n, d in json.loads(SAL.read_text())["municipios"].items()}, pathlib.Path("data/data.js")
    cab, t = p.read_text().split("{", 1)
    D, fin = json.JSONDecoder().raw_decode("{" + t)
    munis = D["map"]["munis"]
    assert sorted(llano(m["n"]) for m in munis) == sorted(C)
    for m in munis:
        m.pop("so", None)
        m["hp"] = {y: [int(h) for h in d] for y, d in C[llano(m["n"])].items()}
    p.write_text(cab + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ("{" + t)[fin:])


if __name__ == "__main__":
    aplicar() if "--aplicar" in sys.argv else leer()
