#!/usr/bin/env python3
"""Lee con OCR (Tesseract, español) cada ley firmada del inventario y guarda, por página,
cada línea con su posición y la de cada palabra. Sirve para seleccionar y citar pasajes
en el visor de PDF: lo que la gente ve sigue siendo la imagen del PDF oficial; este texto
es aproximado y solo va por detrás (selección, búsqueda y largo de las citas).

Se ejecuta en GitHub Actions (.github/workflows/ocr-leyes.yml y, para las leyes nuevas,
actualizar-fuentes.yml), que alcanza la copia en R2 y, si aún no existe, el original en SUTRA.
Uso: python3 scripts/ocr_leyes.py [--limite N] [--local DIR]
  --local DIR  lee los PDF de DIR/<ruta> en vez de bajarlos (para probar).
  --manifiesto ARCHIVO  otro inventario con el mismo formato (para probar).

Escribe data/ocr/<ruta>.json (la ruta del PDF en R2, con .json). Formato:
  {"v": 1, "sha256": <huella del PDF leído>, "motor": "...", "paginas": [
     {"l": [[x, y, w, h, "texto de la línea", [x1, w1, x2, w2, ...]], ...]}, ...]}
Las medidas van en diezmilésimas del ancho o del alto de la página (0–10000); la lista final
da el inicio y el ancho de cada palabra de la línea, en el mismo orden que el texto.
Una ley ya leída con la misma huella no se vuelve a leer.
"""
import hashlib, json, os, subprocess, sys, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root = Path(__file__).resolve().parent.parent
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev"
DPI = 200
MOTOR = "Tesseract (spa, psm 3, 200 ppp)"
args = sys.argv[1:]
limite = int(args[args.index("--limite") + 1]) if "--limite" in args else None
local = Path(args[args.index("--local") + 1]) if "--local" in args else None
manifiesto = Path(args[args.index("--manifiesto") + 1]) if "--manifiesto" in args else root / "data/fuentes/documentos-leyes-2025.json"
os.environ.setdefault("OMP_THREAD_LIMIT", "1")


def bajar(ruta, dest, url=None):
    url = url or R2 + "/" + "/".join(urllib.request.quote(p) for p in ruta.split("/"))
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; borinquen-ocr)"})
            with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
                f.write(r.read())
            return
        except Exception:
            if i == 3:
                raise


def paginas(pdf):
    out = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout
    return next(int(l.split()[-1]) for l in out.splitlines() if l.startswith("Pages:"))


def leer_pagina(pdf, n, tmp):
    img = Path(tmp) / f"p{n}"
    subprocess.run(["pdftoppm", "-r", str(DPI), "-gray", "-png", "-singlefile", "-f", str(n), "-l", str(n), str(pdf), str(img)], check=True)
    png = str(img) + ".png"
    tsv = subprocess.run(["tesseract", png, "-", "-l", "spa", "--psm", "3", "tsv"], capture_output=True, text=True).stdout
    Path(png).unlink(missing_ok=True)
    filas = [l.split("\t") for l in tsv.splitlines()[1:]]
    W = H = None
    lineas = {}
    for f in filas:
        if len(f) < 12:
            continue
        nivel, bl, pa, li = int(f[0]), f[2], f[3], f[4]
        x, y, w, h = (int(v) for v in f[6:10])
        if nivel == 1:
            W, H = w, h
            continue
        txt = f[11].strip()
        if nivel != 5 or not txt or float(f[10]) < 0:
            continue
        lineas.setdefault((int(bl), int(pa), int(li)), []).append((x, y, w, h, txt))
    if not W:
        return {"l": []}
    X = lambda v: round(v * 10000 / W)
    Y = lambda v: round(v * 10000 / H)
    out = []
    for k in sorted(lineas):
        ws = sorted(lineas[k], key=lambda p: p[0])
        x0 = min(p[0] for p in ws); y0 = min(p[1] for p in ws)
        x1 = max(p[0] + p[2] for p in ws); y1 = max(p[1] + p[3] for p in ws)
        cajas = []
        for p in ws:
            cajas += [X(p[0]), max(1, X(p[2]))]
        out.append([X(x0), Y(y0), max(1, X(x1 - x0)), max(1, Y(y1 - y0)), " ".join(p[4] for p in ws), cajas])
    out.sort(key=lambda l: (l[1], l[0]))
    return {"l": out}


def leer(doc):
    ruta, dest = doc["ruta"], root / "data/ocr" / (doc["ruta"][:-4] + ".json")
    if dest.exists():
        try:
            if json.load(open(dest)).get("sha256") == doc["sha256"]:
                return "ya"
        except Exception:
            pass
    with tempfile.TemporaryDirectory() as tmp:
        pdf = local / ruta if local else Path(tmp) / "doc.pdf"
        if not local:
            try:
                bajar(ruta, pdf)
            except Exception:
                # Una ley nueva aún no tiene copia en R2 (se sube al fusionar): se lee el original oficial.
                # La huella se comprueba igual abajo.
                bajar(ruta, pdf, urllib.request.quote(doc["url"], safe=":/?=&%"))
        huella = hashlib.sha256(pdf.read_bytes()).hexdigest()
        if huella != doc["sha256"]:
            return f"huella distinta ({huella[:12]})"
        n = paginas(pdf)
        with ThreadPoolExecutor(4) as ex:
            pags = list(ex.map(lambda i: leer_pagina(pdf, i, tmp), range(1, n + 1)))
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps({"v": 1, "sha256": huella, "motor": MOTOR, "paginas": pags}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return f"{n} págs."


docs = json.load(open(manifiesto))["documentos"][:limite]
fallas = 0
for i, d in enumerate(docs, 1):
    try:
        r = leer(d)
    except Exception as e:
        r, fallas = f"FALLA: {e}", fallas + 1
    print(f"{i}/{len(docs)} {d.get('ley') or d['ruta']}: {r}", flush=True)
print(f"Listo: {len(docs)} documentos, {fallas} fallas.")
sys.exit(1 if fallas == len(docs) and docs else 0)
