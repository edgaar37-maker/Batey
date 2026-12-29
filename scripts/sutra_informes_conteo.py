#!/usr/bin/env python3
"""Cuenta (sin copiar) los informes de comisión y entirillados que SUTRA publica de los proyectos de ley en trámite,
y mide su tamaño en una muestra. Solo imprime el resultado; no escribe nada."""
import json, re, sys, urllib.parse, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S
import sutra_autores as A

F = Path(__file__).resolve().parent.parent / "data/fuentes"
VIVAS = {"radicada", "comision", "aprobada_senado", "aprobada_camara", "aprobada_ambos", "gobernador"}
M = {m["sutra"]: m for c in ("senado", "camara") for m in json.loads((F / f"medidas-{c}-2025.json").read_text("utf-8"))["medidas"]
     if re.match(r"Proyecto (del Senado|de la Cámara)$", m["tipo"] or "") and m["etapa"] in VIVAS and not m["ley"]}


def docs(sid):
    try:
        return sid, S.docs_de(S.text(A.intentar(lambda: S.get(f"{S.BASE}/medidas/{sid}"))))
    except Exception as e:
        return sid, str(e)


def clase(ev):
    f = A.fold(ev)
    if "conferencia" in f or "aprueba informe" in f: return None
    if "entirillado" in f: return "entirillado"
    if "no recomienda" in f: return "informe negativo"
    if "informe" in f: return "informe"


def pesa(ruta):
    try:
        u = ruta if ruta.startswith("http") else S.BASE + ruta
        q = urllib.request.Request(urllib.parse.quote(u, safe=":/%()&?=,"), method="HEAD", headers={"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"})
        with urllib.request.urlopen(q, timeout=40) as r:
            return int(r.headers["Content-Length"])
    except Exception:
        return None


rutas, por_medida, etapa, fallas = {}, Counter(), Counter(), 0
with ThreadPoolExecutor(4) as ex:
    for sid, D in ex.map(docs, sorted(M)):
        if isinstance(D, str):
            fallas += 1; continue
        k = {clase(d["evento"]) for d in D} - {None}
        for d in D:
            c = clase(d["evento"])
            if c: rutas[d["ruta"]] = c
        for c in k: por_medida[c] += 1; etapa[(M[sid]["etapa"], c)] += 1
        if k: por_medida["alguno"] += 1
n = Counter(rutas.values())
print(f"CONTEO proyectos en trámite: {len(M)}; fichas que no se leyeron: {fallas}")
print("CONTEO documentos distintos:", dict(n), "extensiones:", dict(Counter(r.rsplit(".", 1)[-1].lower() for r in rutas)))
print("CONTEO proyectos con cada tipo:", dict(por_medida), {" / ".join(k): v for k, v in etapa.items()})
total = 0
for c in n:
    L = sorted(r for r, x in rutas.items() if x == c); paso = max(1, len(L) // 120); mu = L[::paso]
    with ThreadPoolExecutor(4) as ex:
        T = [x for x in ex.map(pesa, mu) if x]
    if T:
        media = sum(T) / len(T); total += media * len(L)
        print(f"CONTEO {c}: muestra {len(T)} de {len(mu)}; media {media/1e6:.2f} MB, mayor {max(T)/1e6:.1f} MB; estimado {media*len(L)/1e9:.2f} GB")
    else:
        print(f"CONTEO {c}: la muestra de {len(mu)} no dio tamaños")
print(f"CONTEO total estimado: {total/1e9:.2f} GB")
