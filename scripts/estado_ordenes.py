#!/usr/bin/env python3
"""Inventario de las órdenes ejecutivas publicadas por el Departamento de Estado.

Recorre el listado oficial https://www.estado.pr.gov/ordenes-ejecutivas (todas sus páginas),
descarga cada PDF desde docs.pr.gov, calcula su SHA-256 y escribe:

  data/fuentes/ordenes-ejecutivas.json            una fila por orden: número, título, fecha,
                                                  estatus, gobernante y su PDF (si se pudo bajar)
  data/fuentes/documentos-ordenes-ejecutivas.json los PDF verificados, en el formato de los demás
                                                  inventarios (lo lee scripts/sincronizar-documentos.mjs
                                                  para subir la copia exacta a R2)

El gobernante de cada orden: el nombre que da el propio título, si nombra a uno solo; si no,
el que ocupaba el cargo en la fecha de la orden según data/data.js (governors, con sus fuentes).
Las órdenes donde ambos no coinciden quedan anotadas en «avisos».

Corre en GitHub Actions (.github/workflows/ordenes-ejecutivas.yml): los sitios .pr.gov no
responden desde la nube de Claude. Solo usa la biblioteca estándar.
Uso: python3 scripts/estado_ordenes.py [--limite N] [--completo | --turno D/M]

Incremental: el PDF de una orden que ya está en el inventario (misma URL, con su huella) no se
vuelve a bajar; solo se bajan los nuevos. Con --completo se baja todo de nuevo y se compara cada
huella: un PDF que cambió en la fuente nunca reemplaza al guardado, queda como aviso. Con
--turno D/M se hace lo mismo con una de cada M órdenes (siempre las mismas para cada D): con
D = día % M, cada día revisa una parte igual y en M días se revisan todas.
Si el listado y los PDF no cambiaron, los archivos quedan idénticos (la fecha de consulta no
cambia sola). Un listado más corto que el anterior se toma como falla de la fuente: no se escribe nada.
"""
import datetime
import hashlib
import html
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root = Path(__file__).resolve().parent.parent
LISTADO = "https://www.estado.pr.gov/ordenes-ejecutivas"
PAGINA = LISTADO + "?75a730f5_page={}"
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
LIMITE = int(sys.argv[sys.argv.index("--limite") + 1]) if "--limite" in sys.argv else None
COMPLETO = "--completo" in sys.argv
TURNO = tuple(map(int, sys.argv[sys.argv.index("--turno") + 1].split("/"))) if "--turno" in sys.argv else None


def en_turno(clave):
    """Con --turno D/M se vuelve a bajar una de cada M órdenes ya verificadas: siempre las mismas para D."""
    return TURNO is not None and int(hashlib.sha256(clave.encode()).hexdigest(), 16) % TURNO[1] == TURNO[0] % TURNO[1]
_prev_path = root / "data/fuentes/ordenes-ejecutivas.json"
PREV_JSON = json.load(open(_prev_path)) if _prev_path.exists() else {"ordenes": []}
PREV = {o["url"]: o for o in PREV_JSON["ordenes"] if o.get("url") and o.get("sha256")}
ESTATUS = {"Activa": "active", "Enmendada": "amended", "Derogada": "repealed"}


def bajar(url, veces=5):
    for i in range(1, veces + 1):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404, 410) or i == veces:
                raise
        except Exception:
            if i == veces:
                raise
        time.sleep(3 * i)


def limpio(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def campo(item, nombre):
    m = re.search(r'fs-cmsfilter-field="' + nombre + r'"[^>]*>(.*?)</div>', item, re.S)
    return limpio(m.group(1)) if m else ""


def pagina(n):
    h = bajar(PAGINA.format(n)).decode("utf-8", "replace")
    items = re.split(r'<div role="listitem" class="w-dyn-item">', h)[1:]
    out = []
    for it in items:
        if "ordenname" not in it:
            continue
        a = re.search(r'<a href="([^"]+)"', it)
        f = re.search(r'class="fecha-3"[^>]*>(.*?)</div>', it, re.S)
        out.append({"numero": campo(it, "Name"), "estatus_es": campo(it, "Status"), "fecha_listado": limpio(f.group(1)) if f else "",
                    "titulo": campo(it, "Titulo"), "anio": campo(it, "year"), "pdf": html.unescape(a.group(1)) if a else None})
    return out, f"75a730f5_page={n + 1}" in h


def sin_acentos(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").upper()


# Gobernantes: períodos de data/data.js (cada uno con su fuente en la página)
_d = (root / "data/data.js").read_text()
GOVS = json.loads(_d[_d.index("{"):_d.rindex("}") + 1])["governors"]
PERIODOS = [(g["id"], g["start"], g.get("end")) for g in GOVS] + \
           [(g["id"], e["start"], e.get("end")) for g in GOVS for e in g.get("extra", [])]
# Cómo aparece cada gobernante en los títulos (sin acentos). Rosselló padre e hijo se distinguen por la fecha.
NOMBRES = {"gonzalez": ["JENNIFFER", "GONZALEZ COLON"], "pierluisi": ["PIERLUISI"], "pierluisi-2019": ["PIERLUISI"],
           "vazquez": ["WANDA", "VAZQUEZ GARCED"], "a-rossello": ["RICARDO ROSSELLO", "RICARDO A. ROSSELLO", "ROSSELLO NEVARES"],
           "p-rossello": ["PEDRO ROSSELLO", "ROSSELLO GONZALEZ"], "garcia-padilla": ["GARCIA PADILLA"],
           "fortuno": ["FORTUNO"], "acevedo-vila": ["ACEVEDO VILA"], "calderon": ["SILA", "CALDERON SERRA"]}


def por_fecha(iso):
    return [g for g, a, b in PERIODOS if a <= iso and (not b or iso < b)]


def gobernante(titulo, iso):
    t = sin_acentos(titulo)
    nombrados = sorted({g for g, ns in NOMBRES.items() if any(n in t for n in ns)})
    fecha = por_fecha(iso) if iso else []
    # Pierluisi: el título no distingue 2019 de 2021–2025; la fecha sí
    if set(nombrados) == {"pierluisi", "pierluisi-2019"}:
        nombrados = [g for g in nombrados if g in fecha] or ["pierluisi"]
    if len(nombrados) == 1:
        g = nombrados[0]
        return g, "título", (None if not fecha or g in fecha else f"el título nombra a {g}; en la fecha gobernaba {', '.join(fecha)}")
    if len(fecha) == 1:
        return fecha[0], "fecha", None
    return None, None, f"no se pudo determinar el gobernante (título: {nombrados or '—'}, fecha: {fecha or '—'})"


def fecha_iso(f, anio):
    m = re.fullmatch(r"(\d{1,2})/(\d{1,2})/(\d{2,4})", f or "")
    if not m:
        return None
    mm, dd, yy = (int(x) for x in m.groups())
    if yy < 100:
        siglo = int(anio[:2]) * 100 if re.fullmatch(r"\d{4}", anio or "") else (2000 if yy < 50 else 1900)
        yy += siglo
    try:
        return datetime.date(yy, mm, dd).isoformat()
    except ValueError:
        return None


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", sin_acentos(s).lower()).strip("-")


# 1) Listado completo
filas, n = [], 1
while True:
    p, sigue = pagina(n)
    filas += p
    print(f"página {n}: {len(p)} órdenes")
    if not p or not sigue or (LIMITE and len(filas) >= LIMITE):
        break
    n += 1
if LIMITE:
    filas = filas[:LIMITE]

# 2) PDF de cada orden
def pdf(o):
    if not o["pdf"] or not o["pdf"].lower().split("?")[0].endswith(".pdf"):
        return o, None, "el listado no enlaza un PDF"
    if not COMPLETO and urllib.parse.unquote(o["pdf"]) in PREV and not en_turno(urllib.parse.unquote(o["pdf"])):
        return o, "previo", None  # ya verificado en una corrida anterior
    u = urllib.parse.urlsplit(o["pdf"])
    url = urllib.parse.urlunsplit((u.scheme, u.netloc, urllib.parse.quote(urllib.parse.unquote(u.path)), u.query, ""))
    try:
        b = bajar(url)
    except Exception as e:
        return o, None, f"{e}"
    if not b.startswith(b"%PDF"):
        return o, None, "la descarga no es un PDF"
    return o, b, None


avisos, docs, ordenes = [], [], []
with ThreadPoolExecutor(4) as ex:
    for o, b, err in ex.map(pdf, filas):
        iso = fecha_iso(o["fecha_listado"], o["anio"])
        if not iso:
            avisos.append(f"{o['numero']}: fecha del listado no válida ({o['fecha_listado']!r})")
        elif o["anio"] and iso[:4] != o["anio"]:
            avisos.append(f"{o['numero']}: la fecha {iso} no es del año que da el listado ({o['anio']})")
        g, como, aviso = gobernante(o["titulo"], iso)
        if aviso:
            avisos.append(f"{o['numero']}: {aviso}")
        url = urllib.parse.unquote(o["pdf"]) if o["pdf"] else None
        fila = {"numero": o["numero"], "titulo": o["titulo"], "fecha": iso, "fecha_listado": o["fecha_listado"], "anio": o["anio"],
                "estatus": ESTATUS.get(o["estatus_es"]), "estatus_es": o["estatus_es"], "gobernante": g, "gobernante_segun": como,
                "url": url}
        if err:
            avisos.append(f"{o['numero']}: PDF no disponible ({err})")
        else:
            archivo = url.rsplit("/", 1)[1]
            p = PREV.get(url)
            if b == "previo":
                huella, tam = p["sha256"], p["bytes"]
            else:
                huella, tam = hashlib.sha256(b).hexdigest(), len(b)
                if p and p["sha256"] != huella:
                    avisos.append(f"{o['numero']}: el PDF oficial cambió (huella distinta a la guardada). No se reemplazó: revisar a mano.")
                    huella, tam = p["sha256"], p["bytes"]
            fila.update({"archivo": archivo, "ruta": f"ordenes/{o['anio'] or iso[:4]}/{slug(o['numero']) or slug(archivo[:-4])}.pdf",
                         "sha256": huella, "bytes": tam})
        ordenes.append(fila)
        print(f"{o['numero']:14} {iso or '?':10} {g or '?':15} " + (f"✗ {err}" if err else "ya verificado" if b == "previo" else f"{len(b):,} bytes"))

# Dos órdenes con el mismo número normalizado: se distinguen por la huella
rutas = [o.get("ruta") for o in ordenes]
for o in ordenes:
    if o.get("ruta") and rutas.count(o["ruta"]) > 1:
        o["ruta"] = o["ruta"][:-4] + "-" + o["sha256"][:8] + ".pdf"
# El mismo PDF enlazado por dos órdenes: se guarda una vez
vistos = set()
for o in ordenes:
    if not o.get("sha256") or not o["fecha"]:  # sin fecha no se guarda como fila
        continue
    if o["url"] in vistos:
        avisos.append(f"{o['numero']}: el listado enlaza el mismo PDF que otra orden ({o['url']})")
    else:
        vistos.add(o["url"])
        docs.append({"numero": o["numero"], "fecha": o["fecha"], "tipo": "executive_order", "url": o["url"],
                     "archivo": o["archivo"], "ruta": o["ruta"], "sha256": o["sha256"], "bytes": o["bytes"]})

if LIMITE is None and len(ordenes) < len(PREV_JSON["ordenes"]):
    print(f"✗ El listado trajo {len(ordenes)} órdenes y antes había {len(PREV_JSON['ordenes'])}: se toma como falla de la fuente y no se escribe nada.")
    sys.exit(1)
_doc_path = root / "data/fuentes/documentos-ordenes-ejecutivas.json"
_prev_docs = json.load(open(_doc_path))["documentos"] if _doc_path.exists() else None
if ordenes == PREV_JSON["ordenes"] and docs == _prev_docs:
    print("Sin cambios en el listado ni en los PDF: los inventarios quedan como estaban.")
else:
    hoy = datetime.date.today().isoformat()
    base = {"fuente": "Departamento de Estado de Puerto Rico — Órdenes Ejecutivas", "listado": LISTADO, "consultado": hoy}
    json.dump({**base, "nota": "Listado oficial completo (todas las páginas). El gobernante sale del título de la orden cuando lo nombra; si no, del período en el cargo (data/data.js, governors). Las órdenes anteriores a 1996 están en otra página del Departamento y no se incluyen.",
               "avisos": avisos, "ordenes": ordenes},
              open(root / "data/fuentes/ordenes-ejecutivas.json", "w"), ensure_ascii=False, indent=1)
    json.dump({**base, "nota": "PDF oficial de cada orden ejecutiva (ver ordenes-ejecutivas.json). Sin las órdenes que el listado publica sin fecha (no se guardan como filas).", "documentos": docs},
              open(_doc_path, "w"), ensure_ascii=False, indent=1)
print(f"{len(ordenes)} órdenes; {len(docs)} PDF, {sum(d['bytes'] for d in docs):,} bytes; {len(avisos)} avisos")
for a in avisos:
    print("  ·", a)
