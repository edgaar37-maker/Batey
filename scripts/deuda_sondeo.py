#!/usr/bin/env python3
"""TEMPORAL (maqueta de deuda y economía): busca en las copias de R2 las tablas de deuda pública y de PNB de cada edición del Apéndice y de otros informes."""
import hashlib, io, json, os, re, subprocess, sys, tempfile, urllib.request, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extraer_datos import leer_xlsx
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev/"
D = json.load(open("data/fuentes/documentos-estadisticas.json", encoding="utf-8"))["documentos"]
os.makedirs("sondeo", exist_ok=True)
def baja(d):
    b = urllib.request.urlopen(urllib.request.Request(R2 + urllib.request.quote(d["ruta"]), headers={"User-Agent": "Mozilla/5.0"}), timeout=180).read()
    assert hashlib.sha256(b).hexdigest() == d["sha256"], d["ruta"]; return b
def pdf(b, a=("-layout",)):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
        t.write(b); t.flush(); return subprocess.run(["pdftotext", *a, t.name, "-"], capture_output=True, text=True).stdout.split("\f")
def lim(v): return re.sub(r"\s+", " ", str("" if v is None else v)).strip()
out = []
def p(*a): out.append(" ".join(map(str, a))); print(*a)
for d in sorted((x for x in D if x["producto"].startswith("apendice-estadistico-del-informe")), key=lambda x: x["ruta"]):
    if not d["ruta"].endswith(".zip"): continue
    z = zipfile.ZipFile(io.BytesIO(baja(d))); p("\n=====", d["ruta"], z.namelist())
    for n in z.namelist():
        if not n.lower().endswith(".xlsx"): continue
        for h, R in leer_xlsx(z.read(n)).items():
            t = " ".join(lim(c) for r in R[:12] for c in r).lower()
            if "deuda" in t or h.strip() == "1":
                p("\n---", n, "hoja", h)
                for r in R[:60]:
                    c = [lim(round(x, 1) if isinstance(x, float) else x) for x in r]
                    if any(c): p(" | ".join(c))
def busca(pat, rx, ctx=1):
    for d in D:
        if not re.search(pat, d["ruta"]) or not d["ruta"].endswith(".pdf"): continue
        P = pdf(baja(d)); p("\n=====", d["ruta"], len(P), "págs.")
        for i, t in enumerate(P, 1):
            if re.search(rx, t, re.I) and len(re.findall(r"\b(19|20)\d\d\b", t)) >= 5: p(f"\n--- pág. {i}\n" + t[:9000])
busca(r"fomb-report-economic_macrodata", r"gross national product|\bGNP\b")
busca(r"ieg2025_compressed|informe-economico-al-gobernador-2020\.pdf", r"deuda p[úu]blica")
busca(r"ingreso-y-producto-2020", r"producto bruto")
open("sondeo/deuda.txt", "w").write("\n".join(out))
