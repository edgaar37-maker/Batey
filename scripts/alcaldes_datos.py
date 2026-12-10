#!/usr/bin/env python3
"""Datos oficiales de la ficha de cada alcalde, aplicados a data/data.js (D.mayors).

Fuentes (solo lo que publica cada una; nada se inventa):
  · Comisión Estatal de Elecciones (CEE), escrutinio general de las elecciones de 2024, candidatura a
    alcalde de cada municipio: nombre como aparece en la papeleta, partido y votos de cada candidato.
    Copia exacta del XML oficial en data/fuentes/cee/alcaldes-escrutinio-2024.xml (huella SHA-256 abajo).
  · PR.gov, Directorio de Municipios: dirección postal, teléfono y fax de cada municipio, con la fecha de
    «Última Actualización» de cada página → data/fuentes/alcaldes-contacto-prgov.json.

Escribe en data/data.js:
  D.mayors.cee            {u, t, d, sha256}: el XML oficial (va al repertorio como fuente citada)
  D.mayors.rows[M].e      candidatos de 2024 en ese municipio: [[nombre, partido, votos], …], de más a menos votos
  D.mayors.rows[M].ct     contacto del municipio en PR.gov: {u, t, dir, tel, fax, act}
  D.mayors.src            añade el XML de la CEE y el Directorio de Municipios

Comprueba que el ganador de la CEE sea la misma persona que la base tiene como alcalde (dos palabras
del nombre y el mismo partido). Donde no lo es, debe haber una nota (alcalde sustituto tras una vacante);
si falta la nota, se detiene.

ceepur.org y pr.gov no responden desde la nube de desarrollo: el XML y el directorio se leyeron con el
navegador (10 dic. 2026). Uso: python3 scripts/alcaldes_datos.py
"""
import hashlib
import json
import sys
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(__file__).resolve().parent.parent
DATA = root / "data/data.js"
XML = root / "data/fuentes/cee/alcaldes-escrutinio-2024.xml"
CONTACTO = root / "data/fuentes/alcaldes-contacto-prgov.json"
PRE = "window.PR_DATA = "
CEE_URL = "https://elecciones2024.ceepur.org/Escrutinio_General_123/data/ALCALDES_Municipios.xml"
CEE_T = "CEE – Escrutinio general de las Elecciones Generales 2024: alcaldes, resultados por municipio (XML oficial)"
CEE_SHA = "ad219e2f1f064f987ff1f746e6893e7d7ffd71fb40d1121a118db3eba03c7e8b"
CEE_FECHA = "2025-02-11"  # «Feb 11 2025 12:12PM»: fecha de los datos según el propio XML
DIR_U = "https://www.pr.gov/gobierno-2/directorio-municipios"
DIR_T = "PR.gov – Directorio de Municipios (dirección, teléfono y fax de cada municipio)"


def fold(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower().strip()


def main():
    b = XML.read_bytes()
    if hashlib.sha256(b).hexdigest() != CEE_SHA:
        sys.exit("El XML de la CEE no coincide con su huella: no se aplica nada.")
    x = ET.fromstring(b)
    fecha = x.findtext("date")
    cee = {}
    for g in x.findall("group"):
        m = g.findtext("name/description/es")
        c = [[" ".join(o.findtext("name/es").split()), o.findtext("peini/es"), int(o.findtext("votes"))] for o in g.findall("option")]
        c.sort(key=lambda r: -r[2])
        cee[fold(m)] = c
    ct = {fold(r["municipio"]): r for r in json.loads(CONTACTO.read_text(encoding="utf-8"))["municipios"]}

    s = DATA.read_text(encoding="utf-8")
    assert s.startswith(PRE)
    punto = s.rstrip().endswith(";")
    D = json.loads(s[len(PRE):].rstrip().rstrip(";"))
    MY = D["mayors"]
    MY["cee"] = {"u": CEE_URL, "t": CEE_T, "d": CEE_FECHA, "sha256": CEE_SHA, "fecha_xml": fecha}
    for u, t in ((CEE_URL, CEE_T), (DIR_U, DIR_T)):
        if not any(z.get("u") == u for z in MY["src"]):
            MY["src"].append({"t": t, "u": u})
    faltan = []
    for m, r in MY["rows"].items():
        c = cee.get(fold(m))
        if not c:
            faltan.append(f"{m}: sin resultados de la CEE")
            continue
        r["e"] = c
        mismo = len(set(fold(c[0][0]).split()) & set(fold(r["m"]).split())) >= 2 and c[0][1] == r["p"]
        if not mismo and not r.get("note"):
            faltan.append(f"{m}: la CEE certifica a {c[0][0]} ({c[0][1]}) y la base dice {r['m']} ({r['p']}), sin nota")
        k = ct.get(fold(m))
        if not k:
            faltan.append(f"{m}: sin contacto en PR.gov")
            continue
        r["ct"] = {"u": k["pagina"], "t": f"PR.gov – Directorio de Municipios: {m}", "dir": k["direccion_postal"], "tel": k["telefono"],
                   "fax": k["fax"], "act": k["actualizado"]}
    if faltan:
        sys.exit("\n".join(faltan))
    DATA.write_text(PRE + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + (";" if punto else "") + "\n", encoding="utf-8")
    print(f"{len(MY['rows'])} municipios: resultados de la CEE y contacto de PR.gov aplicados.")


if __name__ == "__main__":
    main()
