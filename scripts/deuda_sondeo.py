#!/usr/bin/env python3
"""Temporal: lee en los sitios oficiales que publican los informes de la Junta de Planificación las tablas de PNB y deuda."""
import hashlib, re, subprocess, tempfile, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}
D = "https://docs.pr.gov/files/JP-Junta de Planificacion/Programa de Planificación Económica y Social/Informe Economico Gobernadora/Informe-Economico-al-Gobernador-%d.pdf"
G = "https://gis.jp.pr.gov/Externo_Econ/Apéndices Estadísticos/Apéndice Estadístico %d.pdf"
U = [x % a for a in (2008, 2009, 2010, 2011, 2012, 2013, 2014) for x in (D, G)]
def lee(u):
    try: b = urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u, safe=":/"), headers=UA), timeout=45).read()
    except Exception as e: return f"##### {u} {e}\n"
    o = f"##### {u} {len(b)} {hashlib.sha256(b).hexdigest()} {b[:5]}\n"
    with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
        t.write(b); t.flush(); T = subprocess.run(["pdftotext", "-layout", t.name, "-"], capture_output=True, text=True).stdout.split("\f")
    for n, p in enumerate(T, 1):
        if re.search(r"TABLA 1 *[-–]|TABLA 29 *[-–]|DEUDA P.BLICA BRUTA", p): o += f"--- pág. {n}\n{p}\n"
    return o
with ThreadPoolExecutor(4) as E, open("sondeo/deuda.txt", "w") as f: f.writelines(E.map(lee, U))
