#!/usr/bin/env python3
"""Lee el voto de cada representante en las medidas de la lista de la Cámara (D.houseBills de data/data.js).

Parte del PDF oficial de cada votación final (SUTRA), que ya está en data/fuentes/documentos-medidas-2025.json
con su huella y copiado en R2: baja la copia, comprueba la huella, saca su texto (pdftotext y, si es un
escaneo, OCR con el mismo programa de scripts/sutra_votos.py) y lee cada voto con scripts/extraer_votos.py
(solo lo que cuadra con los totales oficiales; nunca adivina).
Salida: data/fuentes/votos-medidas-2025.json. Corre en .github/workflows/votos-medidas.yml.
"""
import hashlib, json, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "scripts"))
import extraer_votos as X

R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev"
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}


# Votación que el lector no completa (una fila con el nombre partido por el OCR): leída a ojo en el PDF
# oficial. Aquí van solo los votos que no son «a favor» y quien aún no era representante ese día;
# se acepta únicamente si la suma es igual al total oficial.
REVISADAS = {
    "medidas/154292/20250407-pc0420-votacion.pdf": {
        "no": ["Gabriel Rodríguez Aguiló"],
        "absent": ["José F. Aponte Hernández", "Wanda del Valle Correa", "Ángel A. Fourquet Cordero", "Roberto Rivera Ruiz de Porras", "José \"Conny\" Varela"],
        "fuera": ["Roberto J. López Román"],
    },
}


def revisada(d, r, padron):
    x = REVISADAS[d["ruta"]]
    faltan = [n for v in x.values() for n in v if n not in padron]
    if faltan:
        raise SystemExit("Nombre fuera del padrón: " + ", ".join(faltan))
    votos = {n: next((k for k in ("no", "absent") if n in x[k]), "yes") for n in padron if n not in x["fuera"]}
    suma = [sum(v == k for v in votos.values()) for k in ("yes", "no", "abstain", "absent")]
    if suma != list(r["totales"]):
        raise SystemExit(f"{d['ruta']}: la lectura a mano ({suma}) no cuadra con el total oficial ({r['totales']})")
    r.pop("sin_identificar", None)
    r.update(votos=votos, estado="revisado", nota="Lista leída a ojo en el PDF escaneado; cuadra con el total oficial.")


def bajar(d):
    for url in (R2 + "/" + urllib.parse.quote(d["ruta"]), urllib.parse.quote(d["url"], safe=":/?=&%")):
        try:
            b = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
        except Exception as e:
            print("  ", url, e); continue
        if hashlib.sha256(b).hexdigest() == d["sha256"]:
            return b
    raise SystemExit("Sin copia con la huella del inventario: " + d["ruta"])


def ocr(pdf, dest):
    """Como en sutra_votos.py: 300 ppp y cada mitad de la página por separado."""
    partes = []
    for nombre, x in (("izquierda", 0), ("derecha", 1275)):
        img = pdf.with_suffix("." + nombre)
        subprocess.run(["pdftoppm", "-r", "300", "-gray", "-png", "-singlefile", "-x", str(x), "-y", "0", "-W", "1275", "-H", "3300", str(pdf), str(img)], check=True)
        r = subprocess.run(["tesseract", str(img) + ".png", "-", "-l", "spa", "--psm", "6"], capture_output=True, text=True)
        partes.append(f"== {nombre} ==\n{r.stdout}")
    dest.write_text("\n".join(partes), encoding="utf-8")


def main():
    js = 'global.window={};require("./data/data.js");console.log(JSON.stringify(window.PR_DATA.houseBills.list.map(v=>v.m)))'
    medidas = json.loads(subprocess.check_output(["node", "-e", js], cwd=root))
    docs = [d for d in json.load(open(root / "data/fuentes/documentos-medidas-2025.json"))["documentos"]
            if d["tipo"] == "vote" and d["camara"] == "house" and d["medida"] in medidas]
    with tempfile.TemporaryDirectory() as tmp:
        for d in docs:
            t = X.TXT / (d["ruta"][:-4] + ".txt")
            if t.exists():
                continue
            t.parent.mkdir(parents=True, exist_ok=True)
            pdf = Path(tmp) / re.sub(r"\W", "-", d["ruta"]); pdf = pdf.with_suffix(".pdf"); pdf.write_bytes(bajar(d))
            subprocess.run(["pdftotext", "-layout", str(pdf), str(t)], check=True)
            ocr(pdf, t.with_suffix(".ocr.txt"))
    pad = X.roster()
    out = []
    for d in docs:
        r = X.procesar(d, pad)
        if d["ruta"] in REVISADAS and r["estado"] == "sin_votos":
            revisada(d, r, pad["house"])
        out.append({"medida": d["medida"], "evento": d["evento"], "url": d["url"], "sha256": d["sha256"], **r})
        print(d["medida"], d["fecha"], r["estado"], r["totales"], r["nota"] or "")
    json.dump({"generado_con": "scripts/votos_medidas.py", "votaciones": out}, open(root / "data/fuentes/votos-medidas-2025.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
