#!/usr/bin/env python3
"""Foto oficial y sitio web de cada alcalde, desde el sitio oficial de su municipio.

Aprobado por el dueño (10 dic. 2026): la foto del alcalde que publica el sitio oficial de su municipio,
con copia exacta en R2, su huella y la fuente visible. No hay un directorio oficial que reúna los sitios
municipales: la lista revisada a mano (sitio, página del alcalde y foto) está en
data/fuentes/alcaldes-sitios.json; un municipio que no está ahí queda sin foto (nunca se adivina).

Escribe:
  data/fuentes/documentos-fotos-alcaldes.json  inventario de las fotos (URL + SHA-256); al fusionar en main,
                                               documentos.yml sube la copia exacta a R2.
  data/data.js (D.mayors.rows[M])               `web` (sitio oficial), `perfil` {u, t} (página del alcalde; va al
                                               repertorio como fuente citada) y `foto` {r: ruta en R2, u: URL oficial, p: página}

Reglas:
- Una foto ya guardada nunca se reemplaza: si el sitio publica otra (otra URL u otra huella), se informa
  con «Revisar:» y se conserva la guardada hasta que una persona decida.
- Solo imágenes (JPEG, PNG, WebP). Si la descarga no es una imagen, se informa y no se guarda.

Los sitios municipales no responden desde la nube de desarrollo; sí desde GitHub Actions.
Uso: python3 scripts/alcaldes_perfiles.py
"""
import datetime
import hashlib
import json
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
DATA = root / "data/data.js"
SITIOS = root / "data/fuentes/alcaldes-sitios.json"
FOTOS = root / "data/fuentes/documentos-fotos-alcaldes.json"
UA = "Mozilla/5.0 (compatible; investigacion-civica)"
PRE = "window.PR_DATA = "
TIPOS = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
FIRMAS = {b"\xff\xd8\xff": "image/jpeg", b"\x89PNG": "image/png", b"RIFF": "image/webp"}


def slug(n):
    s = "".join(c for c in unicodedata.normalize("NFD", n) if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def bajar(url):
    q = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%#~"), headers={"User-Agent": UA, "Accept": "image/avif,image/webp,image/*,*/*;q=0.8"})
    with urllib.request.urlopen(q, timeout=60) as r:
        return r.read(), r.headers.get("content-type", "").split(";")[0].strip()


def main():
    sitios = json.loads(SITIOS.read_text(encoding="utf-8"))["municipios"]
    inv = json.loads(FOTOS.read_text(encoding="utf-8")) if FOTOS.exists() else {
        "fuente": "Foto del alcalde publicada en el sitio oficial de su municipio (lista revisada en data/fuentes/alcaldes-sitios.json)",
        "consultado": None,
        "nota": "Una fila por municipio. Una foto guardada no se reemplaza: si el sitio cambia de foto, se informa para revisarla.",
        "documentos": []}
    guard = {d["municipio"]: d for d in inv["documentos"]}
    s = DATA.read_text(encoding="utf-8")
    punto = s.rstrip().endswith(";")
    D = json.loads(s[len(PRE):].rstrip().rstrip(";"))
    rows = D["mayors"]["rows"]
    avisos = []
    for m, x in sitios.items():
        r = rows.get(m)
        if not r:
            avisos.append(f"⚠️ {m}: no está en la base")
            continue
        r["web"] = x["sitio"]
        r["perfil"] = {"u": x["perfil"], "t": f"Municipio de {m} – página oficial del alcalde"}
        try:
            b, ct = bajar(x["foto"])
        except Exception as e:  # noqa: BLE001
            avisos.append(f"⚠️ {m}: no se pudo bajar la foto ({str(e)[:80]})")
            if m in guard:
                g = guard[m]; r["foto"] = {"r": g["ruta"], "u": g["url"], "p": g["perfil"]}
            continue
        tipo = next((t for k, t in FIRMAS.items() if b.startswith(k)), None) or (ct if ct in TIPOS else None)
        if tipo not in TIPOS:
            avisos.append(f"⚠️ {m}: la dirección de la foto no devolvió una imagen ({ct})")
            continue
        h = hashlib.sha256(b).hexdigest()
        g = guard.get(m)
        if g and (g["sha256"] != h or g["url"] != x["foto"]):
            avisos.append(f"Revisar: {m}: el sitio publica otra foto ({x['foto']}); se conserva la guardada")
        if not g:
            g = {"persona": r["m"], "municipio": m, "cuerpo": "mayor", "tipo": "photo", "url": x["foto"],
                 "archivo": urllib.parse.unquote(urllib.parse.urlparse(x["foto"]).path.rsplit("/", 1)[-1]),
                 "ruta": f"personas/alcaldes/{slug(m)}-{h[:8]}.{TIPOS[tipo]}", "sha256": h, "bytes": len(b), "perfil": x["perfil"]}
            inv["documentos"].append(g)
            guard[m] = g
        r["foto"] = {"r": g["ruta"], "u": g["url"], "p": g["perfil"]}
    inv["consultado"] = datetime.date.today().isoformat()
    inv["documentos"].sort(key=lambda d: slug(d["municipio"]))
    FOTOS.write_text(json.dumps(inv, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    DATA.write_text(PRE + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + (";" if punto else "") + "\n", encoding="utf-8")
    print(f"{len(guard)} fotos de {len(sitios)} municipios revisados (de {len(rows)}).")
    for a in avisos:
        print(a)
    return 0


if __name__ == "__main__":
    sys.exit(main())
