#!/usr/bin/env python3
"""Archivos de cada informe del repertorio de fuentes (fases 2 y 3).

Para cada producto del repertorio con ficha en el sitio (fase 2: los actuales de Estructura
y los que traen Excel o CSV; fase 3: también el archivo histórico de la caja), lee su ficha en estadisticas.pr.gov con todas sus páginas de «Historial», baja
cada archivo y calcula su huella SHA-256. Escribe:
  data/fuentes/estadisticas-archivos.json    archivos por producto (fecha del historial, huella, tamaño)
  data/fuentes/documentos-estadisticas.json  inventario que documentos.yml copia a R2 al fusionar en main
No escribe en la base ni sube nada: la copia en R2 la hace documentos.yml, que vuelve a
bajar cada archivo y solo sube el que tenga la huella aprobada en la PR.

Uso:
  python3 scripts/estadisticas_archivos.py                 # todos los productos con ficha
  python3 scripts/estadisticas_archivos.py --fase2         # solo los actuales y los Excel/CSV
  python3 scripts/estadisticas_archivos.py --solo delitos-tipo-i --sin-bajar
  python3 scripts/estadisticas_archivos.py --sondeo        # solo dice si el sitio responde
  python3 scripts/estadisticas_archivos.py --turno 3/7     # revisión diaria: los actuales y 1/7 del resto
"""
import argparse, hashlib, html, json, re, sys, time, urllib.parse, urllib.request
from datetime import date, datetime, timezone

SITIO = "https://www.estadisticas.pr.gov"
REP = "data/fuentes/repertorio-fuentes.json"
SAL = "data/fuentes/estadisticas-archivos.json"
DOCS = "data/fuentes/documentos-estadisticas.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Borinquen-investigacion-civica)"}
MAX_BYTES = 400 * 1024 * 1024
CDN = re.compile(r'href="(https://cdn\.prod\.website-files\.com/[^"]+)"')
MESES = {m: i + 1 for i, m in enumerate(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"])}

def pedir(url, intentos=4):
    for i in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers=UA), timeout=120) as r:
                return r.read()
        except Exception as e:
            if i == intentos - 1: raise
            time.sleep(3 * (i + 1))

def fecha(txt):
    m = re.match(r"^\s*([A-Z][a-z]+) (\d{1,2}), (\d{4})\s*$", txt or "")
    return f"{m.group(3)}-{MESES[m.group(1)]:02d}-{int(m.group(2)):02d}" if m and m.group(1) in MESES else None

def leer_ficha(pid):
    """Todas las páginas de la ficha: [(url, fecha del historial o None)], en orden."""
    base = f"{SITIO}/productos/{pid}"
    vistas, cola, out, seen = set(), [""], [], set()
    while cola and len(vistas) < 200:
        q = cola.pop(0)
        if q in vistas: continue
        vistas.add(q)
        h = pedir(base + q).decode("utf-8", "replace")
        for trozo in h.split("w-dyn-item")[1:] or [h]:
            m = re.search(r'class="fecha-text[^"]*"[^>]*>([^<]*)<', trozo)
            for u in CDN.findall(trozo):
                u = urllib.parse.unquote(html.unescape(u))  # como los demás inventarios: la URL legible; se codifica al bajar
                if u in seen: continue
                seen.add(u); out.append((u, fecha(m.group(1)) if m else None))
        for u in CDN.findall(h):  # documentos de la ficha fuera del historial (manuales, metadatos)
            u = urllib.parse.unquote(html.unescape(u))  # como los demás inventarios: la URL legible; se codifica al bajar
            if u not in seen: seen.add(u); out.append((u, None))
        for k, n in re.findall(r'href="\?([0-9a-f]+_page)=(\d+)"', h):
            cola.append(f"?{k}={n}")
    return out

ACTIVOS = re.compile(r"\.(css|js|svg|ico|woff2?)$", re.I)

def limpiar(prods):
    """Quita lo que es del diseño del sitio, no del informe: hojas de estilo y archivos que
    aparecen en tres o más fichas distintas (logos, íconos)."""
    from collections import Counter
    c = Counter(u for v in prods.values() for u in {f["url"] for f in v["archivos"]})
    for v in prods.values():
        v["archivos"] = [f for f in v["archivos"] if not ACTIVOS.search(f["url"]) and c[f["url"]] < 3]
    return prods

def nombre(u):
    f = urllib.parse.unquote(u.rsplit("/", 1)[-1])
    return re.sub(r"^[0-9a-f]{24}_", "", f)

def ruta(pid, f, usadas):
    limpio = re.sub(r"[^a-z0-9._-]+", "-", f.lower()).strip("-.") or "archivo"
    r, n = f"estadisticas/{pid}/{limpio}", 2
    while r in usadas:
        base, _, ext = limpio.rpartition(".")
        r = f"estadisticas/{pid}/{base or limpio}-{n}{'.' + ext if base else ''}"; n += 1
    usadas.add(r)
    return r

def seleccion(R, fase2=False, turno=None):
    """Fase 2: los actuales y los que traen Excel o CSV (primero). Fase 3: todos los demás con ficha.
    Con turno (d, m) —revisión diaria, fase 4—: los de la fase 2 todos los días y, del resto, la parte d de m."""
    f2 = [p["id"] for p in R["productos"] if p.get("url") and (p["lugar"] == "estructura" or re.search(r"\b(xlsx?|csv)\b", p.get("formatos") or ""))]
    resto = [p["id"] for p in R["productos"] if p.get("url") and p["id"] not in set(f2)]
    if turno: return f2 + [pid for i, pid in enumerate(resto) if i % turno[1] == turno[0]]
    return f2 if fase2 else f2 + resto

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--solo", nargs="*"); ap.add_argument("--sin-bajar", action="store_true"); ap.add_argument("--sondeo", action="store_true"); ap.add_argument("--solo-limpiar", action="store_true"); ap.add_argument("--fase2", action="store_true"); ap.add_argument("--turno", help="D/M: revisión diaria (fase 4): los actuales y la parte D de M del resto")
    a = ap.parse_args()
    if a.sondeo:
        for u in [SITIO + "/", SITIO + "/productos/delitos-tipo-i", "https://cdn.prod.website-files.com/68f911f0119e84487100c03a/69839e5a89f02c749a17abf5_CaPE-2026.zip"]:
            try: print("OK ", len(pedir(u, 1)), u)
            except Exception as e: print("FALLA", u, e)
        return
    R = json.load(open(REP, encoding="utf-8"))
    turno = tuple(int(x) for x in a.turno.split("/")) if a.turno else None
    ids = [] if a.solo_limpiar else (a.solo or seleccion(R, a.fase2, turno))
    try: prev = json.load(open(SAL, encoding="utf-8"))["productos"]
    except FileNotFoundError: prev = {}
    hoy = date.today().isoformat() if not a.solo_limpiar else json.load(open(SAL, encoding="utf-8"))["consultado"]
    prods, docs, usadas, total, fallos = {}, [], set(), 0, 0
    for i, pid in enumerate(ids, 1):
        viejo = {f["url"]: f for f in (prev.get(pid) or {}).get("archivos", [])}
        try:
            lista = leer_ficha(pid)
        except Exception as e:
            print(f"[{i}/{len(ids)}] {pid}: no responde ({e})"); fallos += 1
            if pid in prev: prods[pid] = prev[pid]
            continue
        arch = []
        for u, f in lista:
            nm = nombre(u); r = (viejo.get(u) or {}).get("ruta") or ruta(pid, nm, usadas); usadas.add(r)
            x = {"url": u, "archivo": nm, "ruta": r, "fecha": f, "formato": nm.rsplit(".", 1)[-1].lower() if "." in nm else ""}
            if u in viejo and viejo[u].get("sha256"):  # una huella guardada nunca se recalcula ni se reemplaza
                x.update({k: viejo[u][k] for k in ("sha256", "bytes", "copiado")})
            elif not a.sin_bajar:
                try:
                    b = pedir(u)
                    if len(b) > MAX_BYTES: x["nota"] = f"No se copió: pesa {len(b)} bytes (límite {MAX_BYTES})."
                    else: x.update({"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "copiado": hoy}); total += len(b)
                except Exception as e:
                    x["nota"] = f"No se pudo bajar el {hoy}: {e}"; fallos += 1
            arch.append(x)
        prods[pid] = {"pagina": f"{SITIO}/productos/{pid}", "consultado": hoy, "archivos": arch}
        print(f"[{i}/{len(ids)}] {pid}: {len(arch)} archivos")
    for pid, v in prev.items():  # lo que no se volvió a leer se conserva
        if pid not in prods: prods[pid] = v
    limpiar(prods)
    docs = [{"producto": pid, "fecha": f["fecha"], "tipo": "estadistica", "url": f["url"], "archivo": f["archivo"], "ruta": f["ruta"], "sha256": f["sha256"], "bytes": f["bytes"]}
            for pid, v in prods.items() for f in v["archivos"] if f.get("sha256")]
    json.dump({"sitio": SITIO, "consultado": hoy, "productos": prods}, open(SAL, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"fuente": "Instituto de Estadísticas de Puerto Rico — archivos de cada producto", "listado": SITIO + "/productos", "consultado": hoy,
               "nota": "Copia exacta de cada archivo de cada informe con ficha en el sitio: los actuales, los que traen Excel o CSV y el archivo histórico (ver estadisticas-archivos.json).",
               "documentos": sorted(docs, key=lambda d: d["ruta"])}, open(DOCS, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(prods)} productos · {sum(len(v['archivos']) for v in prods.values())} archivos · {len(docs)} con huella · {total / 1e6:,.1f} MB bajados ahora · {fallos} fallos")

if __name__ == "__main__":
    main()
