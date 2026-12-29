#!/usr/bin/env python3
"""Baja los informes oficiales de los que salen las series de Economía y vuelca su texto en sondeo/
para comprobar cada cifra. Solo lee fuentes públicas y la copia en R2 de lo ya inventariado."""
import gzip, hashlib, io, json, os, re, subprocess, sys, tempfile, urllib.request, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extraer_datos import leer_xlsx
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev/"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}

def baja(u):
    return urllib.request.urlopen(urllib.request.Request(u, None, UA), timeout=120).read()

def guarda(n, t):
    with gzip.open("sondeo/" + re.sub(r"[^\w.-]+", "_", n) + ".txt.gz", "wt") as f: f.write(t)

def vuelca(n, b):
    if n.lower().endswith(".zip"):
        z = zipfile.ZipFile(io.BytesIO(b))
        for m in z.namelist():
            if m.lower().endswith((".xlsx", ".pdf")): vuelca(n[:-4] + "_" + os.path.basename(m), z.read(m))
    elif n.lower().endswith(".xlsx"):
        guarda(n, "\n".join(f"## {h}\n" + "\n".join("\t".join("" if c is None else str(c) for c in f) for f in fs) for h, fs in leer_xlsx(b).items()))
    elif b[:4] == b"%PDF":
        with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
            t.write(b); t.flush()
            guarda(n, subprocess.run(["pdftotext", "-layout", t.name, "-"], capture_output=True, text=True).stdout)
    else: guarda(n, b.decode("utf-8", "replace"))

docs = json.load(open("data/fuentes/documentos-estadisticas.json"))["documentos"]
PAT = [r"apendice-estadistico-del-informe-economico-al-gobernador/20(20|25)\.zip$",
       r"indice-de-actividad-economica-coincidente/pr-eai-report-2026-11\.zip$",
       r"ingresos-netos-al-fondo-general/.*2026-(07|10)\.pdf$"]
for d in docs:
    if any(re.search(p, d["ruta"]) for p in PAT):
        try:
            b = baja(R2 + d["ruta"])
            if hashlib.sha256(b).hexdigest() != d["sha256"]: print("huella distinta", d["ruta"]); continue
            vuelca(d["ruta"].split("/", 1)[1].replace("/", "__"), b); print("ok", d["ruta"])
        except Exception as e: print("ERROR", d["ruta"], e)

H, C2 = "https://hacienda.pr.gov/sites/default/files/", "https://www2.census.gov/library/publications/"
WEB = {
 "jp-ingreso-producto-2025": "https://jp.pr.gov/wp-content/uploads/2026/01/INGRESO-Y-PRODUCTO-2025.pdf",
 "jp-balanza-2025": "https://jp.pr.gov/wp-content/uploads/2026/01/Balanza-de-Pagos-2025-1.pdf",
 "hac-2014-24": H + "tablas_para_publicar_infg_anos_fiscales_2014-24_8.26.2024_1.pdf",
 "hac-af2026": H + "ingreso_netos_fg_julio-junio_conciliado_07.31.2026.pdf",
 "dtrh-empleo": "https://mercadolaboral.pr.gov/lmi/pdf/Default/Grupo%20Trabajador/EMPLEO%20Y%20DESEMPLEO%20EN%20PUERTO%20RICO.pdf",
 "acs-pov-2021-22": "https://www.census.gov/content/dam/Census/library/publications/2023/acs/acsbr-016.pdf",
 "acs-inc-2021-22": "https://www.census.gov/content/dam/Census/library/publications/2023/acs/acsbr-017.pdf",
 "acs-pov-2022-23": C2 + "2024/demo/acsbr-022.pdf", "acs-inc-2022-23": C2 + "2024/demo/acsbr-023.pdf",
 "acs-inc-2023-24": C2 + "2025/demo/acsbr-025.pdf", "acs-pov-2023-24": C2 + "2025/demo/acsbr-026.pdf",
 "acs-inc-2024-25": C2 + "2026/demo/acsbr-028.pdf", "acs-pov-2024-25": C2 + "2026/demo/acsbr-029.pdf",
 "popest-pr-2020s": "https://www.census.gov/data/datasets/time-series/demo/popest/2020s-total-puerto-rico.html",
 "popest-tablas": "https://www.census.gov/data/tables/time-series/demo/popest/2020s-state-total.html",
 "popest-2025.csv": "https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/NST-EST2025-ALLDATA.csv",
 "popest-2020.csv": "https://www2.census.gov/programs-surveys/popest/datasets/2010-2020/state/totals/nst-est2020-alldata.csv",
 "bls-desempleo": "https://api.bls.gov/publicAPI/v2/timeseries/data/LAUST720000000000003?startyear=2017&endyear=2026&annualaverage=true",
}
for n, u in WEB.items():
    try:
        b = baja(u); vuelca(n, b); print("ok", n, len(b), hashlib.sha256(b).hexdigest()[:12])
    except Exception as e: print("ERROR", n, e)
