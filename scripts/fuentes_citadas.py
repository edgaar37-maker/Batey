#!/usr/bin/env python3
"""Fuentes que cita la app (fuera del inventario del Instituto), para el repertorio conjunto.

Recorre data/data.js en las secciones indicadas (paso 1: Estructura = organigrama, gabinete,
jueces del Supremo y cronología económica), junta cada fuente citada (URL + título) con la
entidad que la PRODUCE y, para los documentos oficiales o de dominio público (PDF, Excel,
CSV, ZIP o informes del gobierno federal), baja una copia y calcula su huella SHA-256.
Las noticias y las páginas web quedan solo como enlace (no se copian: derechos de autor).
Escribe:
  data/fuentes/fuentes-citadas.json        cada fuente: id, entidad, dónde se cita, copia
  data/fuentes/documentos-citados.json     inventario que documentos.yml copia a R2
No escribe en la base ni sube nada. Una huella guardada nunca se recalcula.

Uso:
  python3 scripts/fuentes_citadas.py               # junta y baja lo copiable (GitHub Actions)
  python3 scripts/fuentes_citadas.py --sin-bajar   # solo junta (sirve sin red)
"""
import argparse, hashlib, json, re, time, urllib.parse, urllib.request
from datetime import date

DATA = "data/data.js"
SAL = "data/fuentes/fuentes-citadas.json"
DOCS = "data/fuentes/documentos-citados.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Borinquen-investigacion-civica)"}
MAX_BYTES = 200 * 1024 * 1024

# Dónde se cita cada sección de data/data.js (clave de PR_DATA → lugar en la app)
SECCIONES = {"org": "estructura/organigrama", "cabinet": "estructura/gabinete", "indicators": "estructura/cronologia"}

# Entidades que no están en el repertorio del Instituto: (id, nombre, tipo, nodo del organigrama, relación)
ENTIDADES = [
    ("ogp", "Oficina de Gerencia y Presupuesto", "pr", "ogp", "propia"),
    ("aafaf", "Autoridad de Asesoría Financiera y Agencia Fiscal", "pr", "aafaf", "propia"),
    ("tsupremo", "Poder Judicial de Puerto Rico (Tribunal Supremo)", "pr", "sup", "propia"),
    ("crs", "Congressional Research Service (Biblioteca del Congreso)", "federal", None, None),
    ("fred", "Banco de la Reserva Federal de St. Louis (FRED)", "federal", None, None),
    ("bancomundial", "Banco Mundial", "internacional", None, None),
    ("centropr", "Centro de Estudios Puertorriqueños (Hunter College, CUNY)", "academico", None, None),
    ("wikipedia", "Wikipedia", "otro", None, None),
    ("topuertorico", "Welcome to Puerto Rico (topuertorico.org)", "otro", None, None),
    ("censusdepth", "CensusDepth", "otro", None, None),
    ("github-datasets", "Open Knowledge Foundation – datasets (GitHub)", "otro", None, None),
    ("noticel", "NotiCel", "medio", None, None),
    ("metro", "Metro Puerto Rico", "medio", None, None),
    ("endi", "El Nuevo Día", "medio", None, None),
    ("primerahora", "Primera Hora", "medio", None, None),
    ("radioisla", "Radio Isla", "medio", None, None),
]

# URL → entidad que produce el documento (primera regla que cuadra)
REGLAS = [
    (r"docs\.pr\.gov/files/OGP/", "ogp"), (r"docs\.pr\.gov/files/AAFAF/", "aafaf"), (r"docs\.pr\.gov/files/JR/", "jretiro"),
    (r"estadisticas\.pr\.gov", "inst"), (r"poderjudicial\.pr", "tsupremo"), (r"everycrsreport\.com", "crs"),
    (r"fred\.stlouisfed\.org", "fred"), (r"data\.worldbank\.org", "bancomundial"), (r"census\.gov", "census"),
    (r"centropr\.hunter\.cuny\.edu", "centropr"), (r"wikipedia\.org", "wikipedia"), (r"topuertorico\.org", "topuertorico"),
    (r"censusdepth\.com", "censusdepth"), (r"github\.com/datasets", "github-datasets"), (r"noticel\.com", "noticel"),
    (r"metro\.pr", "metro"), (r"elnuevodia\.com", "endi"), (r"primerahora\.com", "primerahora"), (r"radioisla\.tv", "radioisla"),
]
MEDIOS = {e[0] for e in ENTIDADES if e[2] == "medio"}
OFICIAL = {"ogp", "aafaf", "jretiro", "inst", "tsupremo", "crs", "census"}
DOC = re.compile(r"\.(pdf|xlsx?|csv|zip)$", re.I)

def cita_id(url):
    """Igual que citaId() en index.html: FNV-1a de 32 bits sobre la URL, en base 36."""
    h = 0x811C9DC5
    for ch in url:
        h ^= ord(ch); h = (h * 0x01000193) & 0xFFFFFFFF
    n, s = h, ""
    while True:
        n, r = divmod(n, 36); s = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + s
        if not n: break
    return "cita-" + s

def entidad(url):
    for pat, a in REGLAS:
        if re.search(pat, url): return a
    return None

def copiable(url, ag):
    """Solo documentos oficiales o de dominio público: archivos de datos o informes del gobierno."""
    path = urllib.parse.urlparse(url).path
    return ag in OFICIAL and (bool(DOC.search(path)) or ag == "crs")

def juntar(D):
    out = {}
    def add(url, titulo, lugar):
        if not isinstance(url, str) or not url.startswith("http"): return
        f = out.setdefault(url, {"url": url, "titulo": titulo, "lugares": []})
        if titulo and (not f["titulo"] or len(titulo) > len(f["titulo"])): f["titulo"] = titulo
        if lugar not in f["lugares"]: f["lugares"].append(lugar)
    def walk(o, lugar):
        if isinstance(o, list):
            for x in o: walk(x, lugar)
        elif isinstance(o, dict):
            u = o.get("url") or o.get("u")
            t = o.get("title") or o.get("t")
            if isinstance(u, str) and isinstance(t, str): add(u, t, lugar)
            for k, v in o.items():
                if k == "pdf" and isinstance(v, str): add(v, "OGP – Estructura del Gobierno de Puerto Rico (organigrama oficial, PDF)", lugar)
                elif isinstance(v, (dict, list)): walk(v, lugar)
    for k, lugar in SECCIONES.items(): walk(D.get(k), lugar)
    return list(out.values())

def pedir(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers=UA), timeout=120) as r:
                return r.read()
        except Exception:
            if i == 3: raise
            time.sleep(3 * (i + 1))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--sin-bajar", action="store_true"); a = ap.parse_args()
    txt = open(DATA, encoding="utf-8").read()
    D = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
    try: prev = {f["url"]: f for f in json.load(open(SAL, encoding="utf-8"))["fuentes"]}
    except FileNotFoundError: prev = {}
    hoy = date.today().isoformat()
    fuentes, sin, fallos = [], [], 0
    for f in juntar(D):
        u = urllib.parse.unquote(f["url"])  # como los demás inventarios: la URL legible; se codifica al bajar
        ag = entidad(u)
        if not ag: sin.append(u); continue
        x = {"id": cita_id(f["url"]), "url": u, "url_citada": f["url"], "titulo": f["titulo"], "entidad": ag,
             "tipo": "Noticia" if ag in MEDIOS else ("Documento" if copiable(u, ag) else "Página web"), "lugares": f["lugares"]}
        v = prev.get(u) or {}
        if copiable(u, ag):
            nombre = re.sub(r"[^a-z0-9._-]+", "-", urllib.parse.unquote(u.rsplit("/", 1)[-1]).lower()).strip("-.") or "documento"
            x["ruta"] = v.get("ruta") or f"citadas/{ag}/{x['id']}-{nombre}"
            x["formato"] = nombre.rsplit(".", 1)[-1] if "." in nombre else "html"
            if v.get("sha256"):  # una huella guardada nunca se recalcula ni se reemplaza
                x.update({k: v[k] for k in ("sha256", "bytes", "copiado")})
            elif not a.sin_bajar:
                try:
                    b = pedir(u)
                    if len(b) > MAX_BYTES: x["nota"] = f"No se copió: pesa {len(b)} bytes."
                    else: x.update({"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "copiado": hoy})
                except Exception as e:
                    x["nota"] = f"No se pudo bajar el {hoy}: {e}"; fallos += 1
        fuentes.append(x)
    fuentes.sort(key=lambda x: (x["entidad"], x["titulo"]))
    json.dump({"generado": hoy, "secciones": SECCIONES,
               "entidades": [dict(zip(("id", "nombre", "tipo", "nodo", "relacion"), e)) for e in ENTIDADES],
               "sin_entidad": sin, "fuentes": fuentes}, open(SAL, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    docs = [{"producto": x["id"], "tipo": "citado", "url": x["url"], "archivo": x["ruta"].rsplit("/", 1)[-1], "ruta": x["ruta"],
             "sha256": x["sha256"], "bytes": x["bytes"]} for x in fuentes if x.get("sha256")]
    json.dump({"fuente": "Fuentes citadas en Borinquen (documentos oficiales o de dominio público)", "consultado": hoy,
               "nota": "Copia exacta de cada documento oficial que cita la app (ver fuentes-citadas.json).",
               "documentos": sorted(docs, key=lambda d: d["ruta"])}, open(DOCS, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(fuentes)} fuentes · {sum(1 for x in fuentes if 'ruta' in x)} copiables · {len(docs)} con huella · {fallos} fallos · {len(sin)} sin entidad")
    for u in sin: print("  sin entidad:", u)

if __name__ == "__main__":
    main()
