#!/usr/bin/env python3
"""Texto de los documentos de la Comisión Estatal de Elecciones con las personas electas a la Legislatura.

La nube de Claude no alcanza ceepur.org; GitHub sí. Guarda el texto literal (pdftotext -layout) y la huella de
cada documento en data/fuentes/cee-electos/ para contar los escaños por partido de cada cuatrienio, y la
población oficial de cada municipio (Censo 2020, archivo PL 94-171). Corre en .github/workflows/votos-medidas.yml.
"""
import hashlib, io, json, re, subprocess, urllib.request, zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = root / "data/fuentes/cee-electos"; out.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
PDF = {
    "electos-2020": "https://www.ceepur.org/Elecciones/docs/CandidatosElectos2020.pdf",
    "electos-2012": "https://ww2.ceepur.org/sites/ComisionEE/es-pr/Documents/LISTADO%20DE%20CANDIDATOS%20ELECTOS%20-OFICIAL.pdf",
    "informe-2016-parte1": "https://ww2.ceepur.org/sites/ComisionEE/es-pr/Documents/Informe%20Estadistico%20EG2016%20-%20Parte1.pdf",
    "informe-2016-parte2": "https://ww2.ceepur.org/sites/ComisionEE/es-pr/Documents/Informe%20Estadistico%20EG2016%20-%20Parte2.pdf",
}
WEB = {
    "eventos": "https://www.ceepur.org/eventoscee/",
    "2016": "http://elecciones2016.ceepur.org/",
    "2012": "http://168.62.166.179/eg2012/main/homepage.xml",
    "2008": "http://168.62.166.179/Informe%20Estadistico/ElecGen2008/index.html",
    "2004": "http://168.62.166.179/Informe%20Estadistico/ElecGen2004/index.html",
    "catano-2026": "https://catano2026.ceepur.org/Noche_del_Evento_128/index.html",
    "catano-2026-datos": "https://catano2026.ceepur.org/Noche_del_Evento_128/data/ALCALDE_Resumen.xml",
}
CENSO = "https://www2.census.gov/programs-surveys/decennial/2020/data/01-Redistricting_File--PL_94-171/Puerto_Rico/pr2020.pl.zip"


def get(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
    return r.read()


res = {}
for k, u in PDF.items():
    try:
        b = get(u)
        t = subprocess.run(["pdftotext", "-layout", "-", "-"], input=b, capture_output=True).stdout
        (out / (k + ".txt")).write_bytes(t)
        res[k] = {"url": u, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()}
    except Exception as e:
        res[k] = {"url": u, "error": str(e)}
for k, u in WEB.items():
    try:
        b = get(u); (out / ("web-" + k + ".txt")).write_bytes(b[:200000]); res["web-" + k] = {"url": u, "bytes": len(b)}
    except Exception as e:
        res["web-" + k] = {"url": u, "error": str(e)}
try:
    b = get(CENSO); z = zipfile.ZipFile(io.BytesIO(b))
    geo = z.read(next(n for n in z.namelist() if "geo" in n)).decode("latin-1").splitlines()
    pob = {}
    for l in geo:
        c = l.split("|")
        if c[2] == "050":  # municipio; NAME = 87 y POP100 = 90 (columnas del encabezado geográfico del PL 94-171)
            pob[c[86]] = int(c[90])
    res["censo-2020"] = {"url": CENSO, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "municipios": pob}
except Exception as e:
    res["censo-2020"] = {"url": CENSO, "error": repr(e)}
json.dump(res, open(out / "indice.json", "w"), ensure_ascii=False, indent=1)
for k, v in res.items():
    print(k, {a: b for a, b in v.items() if a != "municipios"}, len(v.get("municipios", [])))
