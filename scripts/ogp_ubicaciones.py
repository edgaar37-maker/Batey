#!/usr/bin/env python3
"""Ubica en los PDF oficiales de la OGP la página y el lugar exacto de cada cifra de presupuesto.

La ficha de cada entidad del organigrama (Estructura) muestra su presupuesto (total, Fondo General
y fondos federales de los años fiscales 2025, 2026 y 2027) y su parte del presupuesto total. Cada
número lleva un ícono ⓘ que abre el PDF oficial de la OGP en la página y la fila de donde sale.

Este programa baja la copia exacta de cada PDF (R2; si no responde, el original de docs.pr.gov),
comprueba su huella SHA-256 contra data/fuentes/documentos-citados.json, lee las palabras con sus
coordenadas (`pdftotext -bbox`, de poppler-utils) y busca, para cada entidad de data/data.js, la
fila donde están sus cifras. Nunca adivina: una fila se acepta solo si tiene al menos dos de las
cifras de la entidad, o una cifra y el nombre de la entidad en la misma fila, y es la única con esa
puntuación. Lo que no se ubica queda en «sin_ubicar» y la página abre el documento sin página.

Salida: data/fuentes/ogp-ubicaciones.json
  docs.<c|g|f>: documento (URL oficial, ruta en R2, huella, páginas)
  nodos.<id>.<c|g|f>: [AF2025, AF2026, AF2027] → {"p": página, "box": [x, y, ancho, alto]} o null
     (box en centésimas de por ciento de la página, como las citas del visor; row: la fila completa), "fila": true si
     el número no está impreso tal cual (p. ej. «-» por cero) y se marca la fila completa.
     "no_aparece": la entidad no tiene fila en ese informe (sus cifras son cero).
  nodos.<id>.rel: cifras de las líneas relacionadas (b.rel), mismo formato.
  total: el total del gobierno (O.total) en el consolidado.

Uso: python3 scripts/ogp_ubicaciones.py   (GitHub Actions: ogp-ubicaciones.yml)
"""
import hashlib, html, json, os, re, subprocess, sys, tempfile, unicodedata, urllib.request
from datetime import datetime, timezone

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Borinquen-investigacion-civica)"}
SALIDA = os.path.join(RAIZ, "data", "fuentes", "ogp-ubicaciones.json")
# Índice de cada documento en D.org.sources y la parte del presupuesto que trae
DOCS = {"c": 0, "g": 1, "f": 2}
VACIAS = {"de", "del", "la", "las", "los", "el", "y", "para", "en", "e", "a", "pr", "puerto", "rico", "oficina", "administracion"}


def datos():
    t = open(os.path.join(RAIZ, "data", "data.js"), encoding="utf-8").read()
    t = t[t.index("{"): t.rindex("}") + 1]
    return json.loads(t)


def pedir(url, intentos=3):
    ult = None
    for _ in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            ult = e
    raise ult


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def palabras_nombre(nombre):
    return [w[:6] for w in re.findall(r"[a-z]+", norm(nombre)) if len(w) > 2 and w not in VACIAS]


def num(tok):
    t = tok.strip().replace("$", "").replace(",", "")
    neg = t.startswith("(") and t.endswith(")")
    t = t.strip("()")
    if not re.fullmatch(r"\d+(\.\d+)?", t):
        return None
    x = float(t)
    return -x if neg else x


def iguala(x, v):
    """¿El número impreso x es la cifra v (en miles)? El PDF puede estar en miles o en dólares."""
    if x is None or v is None or v == 0:
        return False
    return abs(x - v) < 0.5 or (abs(x) >= 1000 and abs(x / 1000 - v) < 0.5)


def leer_pdf(ruta):
    with tempfile.TemporaryDirectory() as tmp:
        out = os.path.join(tmp, "b.html")
        subprocess.run(["pdftotext", "-bbox", ruta, out], check=True)
        t = open(out, encoding="utf-8").read()
    paginas = []
    for m in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>', t, re.S):
        W, H = float(m.group(1)), float(m.group(2))
        ws = [(float(a), float(b), float(c), float(d), html.unescape(x)) for a, b, c, d, x in
              re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', m.group(3), re.S)]
        # Filas: palabras con el centro vertical a menos de 2.5 puntos
        filas = []
        for w in sorted(ws, key=lambda w: ((w[1] + w[3]) / 2, w[0])):
            cy = (w[1] + w[3]) / 2
            if filas and abs(filas[-1]["cy"] - cy) < 2.5:
                filas[-1]["w"].append(w)
            else:
                filas.append({"cy": cy, "w": [w]})
        for f in filas:
            f["w"].sort(key=lambda w: w[0])
            f["txt"] = norm(" ".join(w[4] for w in f["w"]))
        paginas.append({"W": W, "H": H, "filas": filas})
    return paginas


def caja(ws, W, H, pad=1.5):
    x0, y0 = min(w[0] for w in ws) - pad, min(w[1] for w in ws) - pad
    x1, y1 = max(w[2] for w in ws) + pad, max(w[3] for w in ws) + pad
    return [round(x0 / W * 10000), round(y0 / H * 10000), round((x1 - x0) / W * 10000), round((y1 - y0) / H * 10000)]


def puntaje_nombre(fila, prev, nombre):
    ps = palabras_nombre(nombre)
    if not ps:
        return 0.0
    txt = fila["txt"] + " " + (prev["txt"] if prev and not re.search(r"\d", prev["txt"]) else "")
    return sum(1 for p in ps if p in txt) / len(ps)


def ubicar(paginas, valores, nombre):
    """Busca la fila con las cifras `valores` (lista, en miles; None se ignora). Devuelve la lista de ubicaciones o None."""
    cand = []
    for pi, pg in enumerate(paginas):
        for fi, f in enumerate(pg["filas"]):
            nums = [(w, num(w[4])) for w in f["w"]]
            hits = sum(1 for v in valores if v and any(iguala(x, v) for _, x in nums))
            if not hits:
                continue
            nm = puntaje_nombre(f, pg["filas"][fi - 1] if fi else None, nombre)
            cand.append((hits + nm, hits, nm, pi, fi))
    if not cand:
        return None
    cand.sort(reverse=True)
    mejor = cand[0]
    if len(cand) > 1 and cand[1][0] == mejor[0]:
        return None  # dos filas igual de buenas: no se adivina
    if mejor[1] < 2 and mejor[2] < 0.6:
        return None
    pi, fi = mejor[3], mejor[4]
    pg = paginas[pi]
    f = pg["filas"][fi]
    usados, res = set(), []
    for v in valores:
        hit = None
        for k, w in enumerate(f["w"]):
            if k not in usados and iguala(num(w[4]), v):
                hit = k
                break
        if hit is not None:
            usados.add(hit)
            res.append({"p": pi + 1, "box": caja([f["w"][hit]], pg["W"], pg["H"]), "txt": f["w"][hit][4], "row": caja(f["w"], pg["W"], pg["H"], 1)})
        elif v is not None:
            res.append({"p": pi + 1, "box": caja(f["w"], pg["W"], pg["H"]), "fila": True})
        else:
            res.append(None)
    return res


def main():
    D = datos()
    O = D["org"]
    cit = {d["url"]: d for d in json.load(open(os.path.join(RAIZ, "data", "fuentes", "documentos-citados.json"), encoding="utf-8"))["documentos"]}
    nodos = O["nodes"] if isinstance(O["nodes"], list) else list(O["nodes"].values())
    out = {"nota": "Página y lugar de cada cifra de presupuesto en los PDF oficiales de la OGP (scripts/ogp_ubicaciones.py). "
                   "box = [x, y, ancho, alto] en centésimas de por ciento de la página (row: la fila completa); «fila»: se marca la fila porque el número no está impreso tal cual.",
           "generado": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "docs": {}, "nodos": {}, "total": None, "sin_ubicar": []}
    pdfs = {}
    with tempfile.TemporaryDirectory() as tmp:
        for k, i in DOCS.items():
            src = O["sources"][i]
            c = cit.get(src["url"])
            datos_pdf, origen = None, None
            if c:
                try:
                    datos_pdf, origen = pedir(R2 + "/" + c["ruta"]), "r2"
                    if hashlib.sha256(datos_pdf).hexdigest() != c["sha256"]:
                        datos_pdf = None
                except Exception as e:  # noqa: BLE001
                    print(f"R2 no respondió ({k}): {e}", file=sys.stderr)
            if datos_pdf is None:
                datos_pdf, origen = pedir(src["url"]), "original"
            sha = hashlib.sha256(datos_pdf).hexdigest()
            if c and sha != c["sha256"]:
                print(f"⚠️ {src['url']}: la huella del original ({sha[:12]}) no es la de la copia guardada; no se ubica en este documento.")
                continue
            ruta = os.path.join(tmp, k + ".pdf")
            open(ruta, "wb").write(datos_pdf)
            pdfs[k] = leer_pdf(ruta)
            out["docs"][k] = {"url": src["url"], "ruta": c["ruta"] if c else None, "sha256": sha, "bytes": len(datos_pdf),
                              "archivo": c["archivo"] if c else None, "paginas": len(pdfs[k]), "leido_de": origen}
            print(f"{k}: {src['url']} ({len(pdfs[k])} páginas, {origen})")
            for f in pdfs[k][0]["filas"][:14]:
                print("   |", " ".join(w[4] for w in f["w"])[:150])
    ok = falta = 0
    for n in nodos:
        b = n.get("bud")
        if not b:
            continue
        nombre = n.get("bk") or n.get("es") or ""
        r = {}
        for k in DOCS:
            if k not in pdfs or k not in b:
                continue
            u = ubicar(pdfs[k], b[k], nombre)
            r[k] = u
            cuenta = sum(1 for v in b[k] if v)
            if u:
                ok += cuenta
            elif not cuenta:
                r[k] = "no_aparece"  # todo en cero: la entidad no tiene fila en este informe
            else:
                falta += cuenta
                out["sin_ubicar"].append({"nodo": n["id"], "doc": k, "valores": b[k]})
        if b.get("rel") and "c" in pdfs:
            r["rel"] = []
            for rel in b["rel"]:
                u = ubicar(pdfs["c"], rel["c"], rel.get("es", ""))
                r["rel"].append(u[2] if u else None)
                if not u:
                    out["sin_ubicar"].append({"nodo": n["id"], "doc": "c", "rel": rel.get("es"), "valores": rel["c"]})
        out["nodos"][n["id"]] = r
    if "c" in pdfs:
        out["total"] = ubicar(pdfs["c"], O["total"], "total")
    json.dump(out, open(SALIDA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(SALIDA, "a").write("\n")
    print(f"Cifras ubicadas: {ok}; sin ubicar: {falta}; total del gobierno: {'sí' if out['total'] else 'no'}.")
    for s in out["sin_ubicar"][:40]:
        print("  sin ubicar:", s)


if __name__ == "__main__":
    main()
