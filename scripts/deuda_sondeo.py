#!/usr/bin/env python3
"""Temporal: comprueba si GitHub alcanza los documentos anteriores a 2009 y escribe el texto de sus tablas."""
import hashlib, os, re, subprocess, tempfile, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}
J = "https://jp.pr.gov/wp-content/uploads/2021/09/Apendice-Estadistico-%d.pdf"
P = "https://presupuestosanteriores.pr.gov/af2009_2010/Tomo_I/resumenpresupuesto/K_Servicio_Deuda_2010_Final.pdf"
os.makedirs("sondeo", exist_ok=True); o = open("sondeo/deuda.txt", "w")
for u in [J % 2010, J % 2012, J % 2014, P]:
    try: b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
    except Exception as e: o.write(f"##### {u} {e}\n"); continue
    o.write(f"##### {u} {len(b)} {hashlib.sha256(b).hexdigest()} {b[:5]}\n")
    with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
        t.write(b); t.flush(); T = subprocess.run(["pdftotext", "-layout", t.name, "-"], capture_output=True, text=True).stdout.split("\f")
    for n, p in enumerate(T, 1):
        if u == P or re.search(r"TABLA 1\s*-|TABLA 29\s*-|Tabla 29", p): o.write(f"--- pág. {n}\n{p}\n")
