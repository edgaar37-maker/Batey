#!/usr/bin/env python3
"""Índice de lo que hay dentro de cada ZIP del repertorio de fuentes (Instituto de Estadísticas).

Unos 73 informes del Instituto se publican como ZIP (p. ej. el EPOG mensual: un ZIP con varias
hojas de cálculo). La ficha de cada informe abre el ZIP por dentro: cada archivo de adentro se
muestra con su botón «Ver». No se guarda una copia aparte de cada archivo: la página baja la
copia exacta del ZIP que ya está en R2 (verificada con su huella) y saca el archivo al momento,
y comprueba que la huella del archivo sea la de este índice.

Para cada ZIP de data/fuentes/documentos-estadisticas.json este programa baja la copia de R2
(si no responde, el original), comprueba su SHA-256, lista sus archivos y calcula la huella de
cada uno. Es incremental: un ZIP ya indexado con la misma huella no se vuelve a bajar.

Salida: data/fuentes/zip/<producto>.json
  {"producto": id, "zips": {<ruta del ZIP en R2>: {"sha256": huella del ZIP,
     "bytes": tamaño del ZIP, "miembros": [{"n": nombre dentro del ZIP, "b": bytes, "h": SHA-256,
     "o": byte donde empiezan sus datos comprimidos, "c": bytes comprimidos, "m": método (0 o 8)}]}}}
  Con o/c/m la página pide a R2 solo ese tramo (Range) y lo descomprime; si R2 no responde con 206,
  baja el ZIP entero. En ambos casos comprueba la huella del archivo (h) antes de mostrarlo.

Uso: python3 scripts/zip_miembros.py [--producto <id>] [--max <n ZIP nuevos>]
     (GitHub Actions: zip-miembros.yml y la revisión diaria; la nube de Claude no alcanza R2)
"""
import argparse, hashlib, io, json, os, sys, time, urllib.request, zipfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Borinquen-investigacion-civica)"}
DIR = os.path.join(RAIZ, "data", "fuentes", "zip")


def pedir(url, intentos=4):
    ult = None
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            ult = e
            time.sleep(3 * (i + 1))
    raise ult


def ruta_url(ruta):
    return "/".join(urllib.request.quote(p) for p in ruta.split("/"))


def bajar(d):
    """La copia exacta del ZIP: R2 primero; si no, el original. Siempre con la huella del inventario."""
    for url in (R2 + "/" + ruta_url(d["ruta"]), d["url"]):
        try:
            b = pedir(url)
        except Exception as e:  # noqa: BLE001
            print(f"  … {url}: {e}", file=sys.stderr)
            continue
        if hashlib.sha256(b).hexdigest() == d["sha256"]:
            return b
        print(f"  ⚠️ {url}: la huella no es la del inventario; no se usa.", file=sys.stderr)
    return None


def ubicacion(b, i):
    """Dónde están los datos comprimidos del archivo dentro del ZIP: la página pide solo ese tramo
    a R2 (petición Range) en vez del ZIP entero. o: byte donde empiezan, c: bytes comprimidos,
    m: método (0 sin comprimir, 8 deflate)."""
    o = i.header_offset
    if b[o:o + 4] != b"PK\x03\x04":
        return {}
    n = int.from_bytes(b[o + 26:o + 28], "little")
    e = int.from_bytes(b[o + 28:o + 30], "little")
    return {"o": o + 30 + n + e, "c": i.compress_size, "m": i.compress_type}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--producto")
    ap.add_argument("--max", type=int, default=0, help="como máximo tantos ZIP nuevos (0: todos)")
    a = ap.parse_args()
    docs = json.load(open(os.path.join(RAIZ, "data", "fuentes", "documentos-estadisticas.json"), encoding="utf-8"))["documentos"]
    zips = [d for d in docs if d["ruta"].lower().endswith(".zip") and (not a.producto or d["producto"] == a.producto)]
    os.makedirs(DIR, exist_ok=True)
    por = {}
    for d in zips:
        por.setdefault(d["producto"], []).append(d)
    nuevos = fallas = 0
    for prod, lista in sorted(por.items()):
        f = os.path.join(DIR, prod + ".json")
        idx = json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {"producto": prod, "zips": {}}
        cambio = False
        for d in lista:
            ya = idx["zips"].get(d["ruta"])
            if ya and ya.get("sha256") == d["sha256"] and all("o" in m for m in ya["miembros"]):
                continue
            if a.max and nuevos >= a.max:
                break
            b = bajar(d)
            if b is None:
                fallas += 1
                continue
            try:
                z = zipfile.ZipFile(io.BytesIO(b))
                ms = [dict({"n": i.filename, "b": i.file_size, "h": hashlib.sha256(z.read(i)).hexdigest()}, **ubicacion(b, i))
                      for i in z.infolist() if not i.is_dir()]
            except (zipfile.BadZipFile, NotImplementedError, RuntimeError) as e:
                print(f"  ⚠️ {d['ruta']}: no se pudo abrir el ZIP ({e})")
                fallas += 1
                continue
            idx["zips"][d["ruta"]] = {"sha256": d["sha256"], "bytes": len(b), "miembros": ms}
            nuevos += 1
            cambio = True
            print(f"  + {d['ruta']}: {len(ms)} archivos")
        if cambio:
            idx["zips"] = dict(sorted(idx["zips"].items()))
            with open(f, "w", encoding="utf-8") as o:
                json.dump(idx, o, ensure_ascii=False, separators=(",", ":"))
                o.write("\n")
    total = sum(len(v) for v in por.values())
    print(f"ZIP indexados nuevos: {nuevos}; sin abrir: {fallas}; ZIP en el inventario: {total} de {len(por)} informes.")


if __name__ == "__main__":
    main()
