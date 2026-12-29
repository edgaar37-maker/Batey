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
# Página escaneada como imagen: se lee a ojo (y con OCR) desde la página impresa del documento
IMAGEN = {
    "legisladores-por-partido-1968-2016": ("https://ww2.ceepur.org/sites/ComisionEE/es-pr/Documents/Informe%20Estadistico%20EG2016%20-%20Parte2.pdf", "CANTIDAD DE LEGISLADORES POR PARTIDO"),
    "proclama-catano-2026": ("https://ceepur.org/eleccionespecialcatano2026/docs/PROCLAMA-ELECCON-ESPECIAL-ALCALDE-DE-CATA%C3%91O.pdf", None),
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
for k, (u, busca) in IMAGEN.items():
    try:
        b = get(u); f = out / "tmp.pdf"; f.write_bytes(b)
        pags = subprocess.run(["pdftotext", "-layout", str(f), "-"], capture_output=True, text=True).stdout.split("\f")
        n = next(i for i, t in enumerate(pags) if busca in t) + 1 if busca else 1
        subprocess.run(["pdftoppm", "-f", str(n), "-l", str(n), "-r", "130", "-png", "-singlefile", str(f), str(out / k)], check=True)
        subprocess.run(["tesseract", str(out / k) + ".png", str(out / k), "-l", "spa", "--psm", "6"], check=True)
        f.unlink(); res[k] = {"url": u, "pagina_pdf": n, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()}
    except Exception as e:
        res[k] = {"url": u, "error": repr(e)}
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
