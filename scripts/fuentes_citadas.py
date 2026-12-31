#!/usr/bin/env python3
"""Fuentes que cita la app (fuera del inventario del Instituto), para el repertorio conjunto.

Recorre data/data.js en las secciones indicadas (Estructura: organigrama, gabinete, jueces del
Supremo; Economía; Gobierno: gobernantes, legisladores, alcaldías,
votaciones, leyes y comisionados), junta cada fuente citada (URL + título) con la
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

# Dónde se cita cada sección de data/data.js (clave de PR_DATA → lugar en la app). «estructura/cronologia» es la pantalla
# Economía: la clave guardada en la base conserva el nombre de donde estaban antes esas gráficas
SECCIONES = {"org": ["estructura/organigrama"], "cabinet": ["estructura/gabinete"],
             "governors": ["gobierno/gobernantes"], "events": ["estructura/cronologia"], "econ": ["estructura/cronologia"],
             "members": ["gobierno/legisladores"], "legislature": ["gobierno/legisladores"], "mayors": ["gobierno/alcaldias"],
             "senVotes": ["gobierno/votaciones"], "houseBills": ["gobierno/leyes"], "commissioners": ["gobierno/comisionados"],
             "regulations": ["gobierno/reglamentos"], "audits": ["gobierno/auditorias"], "jsf": ["estructura/jsf"]}

# Entidades que no están en el repertorio del Instituto: (id, nombre, tipo, nodo del organigrama, relación)
ENTIDADES = [
    ("ogp", "Oficina de Gerencia y Presupuesto", "pr", "ogp", "propia"),
    ("aafaf", "Autoridad de Asesoría Financiera y Agencia Fiscal", "pr", "aafaf", "propia"),
    ("tsupremo", "Poder Judicial de Puerto Rico (Tribunal Supremo)", "pr", "sup", "propia"),
    ("crs", "Congressional Research Service (Biblioteca del Congreso)", "federal", None, None),
    ("bls", "Negociado de Estadísticas del Trabajo federal (BLS)", "federal", None, None),
    ("nara", "Archivos Nacionales de EE. UU. (Biblioteca Presidencial Truman)", "federal", None, None),
    ("nepr", "Negociado de Energía de Puerto Rico", "pr", None, None),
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
    ("cpi", "Centro de Periodismo Investigativo", "medio", None, None),
    ("primerahora", "Primera Hora", "medio", None, None),
    ("radioisla", "Radio Isla", "medio", None, None),
    ("sen", "Senado de Puerto Rico", "pr", "sen", "propia"),
    ("cam", "Cámara de Representantes de Puerto Rico", "pr", "cam", "propia"),
    ("osl", "Oficina de Servicios Legislativos (SUTRA)", "pr", "osl", "propia"),
    ("oig", "Oficina del Inspector General de Puerto Rico", "pr", "oig", "propia"),
    ("arv", "Administración de Rehabilitación Vocacional", "pr", "arv", "propia"),
    ("oeg", "Oficina de Ética Gubernamental", "pr", "oeg", "propia"),
    ("fortaleza", "Oficina del Gobernador (La Fortaleza)", "pr", "gob", "propia"),
    ("nga", "National Governors Association", "otro", None, None),
    ("uscongreso", "Cámara de Representantes de EE. UU. (Oficina del Historiador y Bioguide)", "federal", None, None),
    ("gao", "U.S. Government Accountability Office (GAO)", "federal", None, None),
    ("fema", "Federal Emergency Management Agency (FEMA)", "federal", None, None),
    ("tesoro-eeuu", "Departamento del Tesoro de EE. UU. (USAspending.gov)", "federal", None, None),
    ("jsf", "Junta de Supervisión y Administración Financiera (Ley PROMESA)", "federal", None, None),
    ("gpo", "U.S. Government Publishing Office (govinfo)", "federal", None, None),
    ("casablanca", "Casa Blanca (archivo de la administración)", "federal", None, None),
    ("doe", "U.S. Department of Energy", "federal", None, None),
    ("brookings", "Brookings Institution", "academico", None, None),
    ("aclu", "American Civil Liberties Union (ACLU)", "otro", None, None),
    ("electionspr", "Elections in Puerto Rico (electionspuertorico.org)", "otro", None, None),
    ("ballotpedia", "Ballotpedia", "otro", None, None),
    ("github-gist", "GitHub Gist (datos publicados por terceros)", "otro", None, None),
    ("pbs", "PBS", "medio", None, None),
    ("cnn", "CNN", "medio", None, None),
    ("nbc", "NBC News", "medio", None, None),
    ("univision", "Univision", "medio", None, None),
    ("loc", "Biblioteca del Congreso de EE. UU. (Law Library)", "federal", None, None),
    ("arroyo", "Municipio de Arroyo", "municipal", None, None),
    ("catano", "Municipio de Cataño", "municipal", None, None),
    ("asem", "Administración de Servicios Médicos de Puerto Rico", "pr", "asem", "propia"),
    ("roosevelt", "Autoridad para el Redesarrollo de Roosevelt Roads", "pr", "roosevelt", "propia"),
    ("prfaa", "Administración de Asuntos Federales de Puerto Rico", "pr", "pRFAA", "propia"),
    ("fei", "Oficina del Panel sobre el Fiscal Especial Independiente", "pr", "fei", "propia"),
    ("aapp", "Autoridad para las Alianzas Público Privadas", "pr", "aapp", "propia"),
    ("prits", "Puerto Rico Innovation and Technology Service (PR.gov)", "pr", None, None),
    ("ocde", "Organización para la Cooperación y el Desarrollo Económicos (OCDE)", "internacional", None, None),
    ("lexjuris", "LexJuris de Puerto Rico", "otro", None, None),
    ("justia", "Justia", "otro", None, None),
    ("cornell-lii", "Legal Information Institute (Cornell Law School)", "otro", None, None),
    ("leyespr-cloudfront", "Leyes de Puerto Rico anotadas (copia publicada en d1tvxue8o4w0fl.cloudfront.net)", "otro", None, None),
]

# URL → entidad que produce el documento (primera regla que cuadra)
REGLAS = [
    (r"congress\.gov/crs|crsreports\.congress\.gov", "crs"), (r"docs\.pr\.gov/files/Estado/", "estado"), (r"docs\.pr\.gov/files/OGP/", "ogp"), (r"docs\.pr\.gov/files/JP-", "jp"), (r"docs\.pr\.gov/files/AAFAF/", "aafaf"), (r"docs\.pr\.gov/files/JR/", "jretiro"),
    (r"hacienda\.pr\.gov", "hac"), (r"estadisticas\.pr\.gov", "inst"), (r"poderjudicial\.pr", "tsupremo"), (r"everycrsreport\.com", "crs"),
    (r"data\.bls\.gov/timeseries", "bls"), (r"trumanlibrary\.gov", "nara"), (r"energia\.pr\.gov", "nepr"), (r"fred\.stlouisfed\.org", "fred"), (r"data\.worldbank\.org", "bancomundial"), (r"census\.gov", "census"),
    (r"centropr\.hunter\.cuny\.edu", "centropr"), (r"wikipedia\.org", "wikipedia"), (r"topuertorico\.org", "topuertorico"),
    (r"censusdepth\.com", "censusdepth"), (r"github\.com/datasets", "github-datasets"), (r"noticel\.com", "noticel"),
    (r"metro\.pr", "metro"), (r"elnuevodia\.com", "endi"), (r"periodismoinvestigativo\.com", "cpi"), (r"primerahora\.com", "primerahora"), (r"radioisla\.tv", "radioisla"),
    (r"senado\.pr\.gov", "sen"), (r"(estado\.pr\.gov|app\.estado\.gobierno\.pr)", "estado"), (r"camara\.pr\.gov", "cam"), (r"sutra\.oslpr\.org", "osl"), (r"fortaleza\.pr\.gov", "fortaleza"), (r"ocpr\.gov(\.pr)?", "contr"),
    (r"bvirtualogp\.pr\.gov", "ogp"), (r"puertoricobonds\.pr\.gov", "aafaf"), (r"ceepur\.org", "cee"), (r"oversightboard\.pr\.gov", "jsf"), (r"juntasupervision\.pr\.gov", "jsf"),
    (r"docs\.pr\.gov/files/DDEC/", "ddec"), (r"drive\.google\.com/(file/d/|open\?id=)", "jsf"), (r"oecd\.org", "ocde"),  # en Drive solo se citan documentos de la biblioteca de la Junta (su copia vive en documentos-jsf.json)
    (r"nga\.org", "nga"), (r"(bioguide\.congress\.gov|congress\.gov|house\.gov)", "uscongreso"), (r"govinfo\.gov", "gpo"), (r"gao\.gov", "gao"), (r"fema\.gov", "fema"), (r"usaspending\.gov", "tesoro-eeuu"),
    (r"whitehouse\.archives\.gov", "casablanca"), (r"energy\.gov", "doe"), (r"brookings\.edu", "brookings"), (r"aclu\.org", "aclu"),
    (r"electionspuertorico\.org", "electionspr"), (r"ballotpedia\.org", "ballotpedia"), (r"gist\.github\.com", "github-gist"),
    (r"pbs\.org", "pbs"), (r"cnn\.com", "cnn"), (r"nbcnews\.com", "nbc"),
    (r"catano\.pr\.gov", "catano"), (r"(www\.rooseveltroads\.pr\.gov|docs\.pr\.gov/files/RooseveltRoads/)", "roosevelt"), (r"asem\.pr\.gov", "asem"), (r"assmca\.pr\.gov", "assmca"),
    (r"adsef\.pr\.gov", "adsef"), (r"acueductos\.pr\.gov", "aaa"), (r"cfse\.pr\.gov", "cfse"), (r"ombudsman\.pr\.gov", "procciud"), (r"p3\.pr\.gov", "aapp"), (r"pfei\.pr\.gov", "fei"),
    (r"prfaa\.pr\.gov", "prfaa"), (r"retiro\.pr\.gov", "jretiro"), (r"www\.upr\.edu", "upr"),
    (r"docs\.pr\.gov/files/OIG/", "oig"), (r"docs\.pr\.gov/files/ARV/", "arv"), (r"docs\.pr\.gov/files/ASES/", "ases"), (r"docs\.pr\.gov/files/ACAA/", "acaa"),
    (r"salud\.pr\.gov", "salud"), (r"cdc\.pr\.gov", "cdc"), (r"eticapr\.com", "oeg"),
    (r"univision\.com", "univision"), (r"loc\.gov", "loc"), (r"arroyopr\.gov", "arroyo"), (r"www\.pr\.gov/", "prits"), (r"lexjuris\.com", "lexjuris"),
    (r"justia\.com", "justia"), (r"law\.cornell\.edu", "cornell-lii"), (r"d1tvxue8o4w0fl\.cloudfront\.net/statute/laws-of-puerto-rico", "leyespr-cloudfront"),
]
MEDIOS = {e[0] for e in ENTIDADES if e[2] == "medio"}
OFICIAL = {"ogp", "hac", "jp", "aafaf", "jretiro", "inst", "tsupremo", "crs", "census", "sen", "cam", "osl", "fortaleza", "cee", "jsf", "contr", "gao", "fema", "doe", "uscongreso", "gpo", "nepr", "roosevelt", "adsef", "ddec", "ocde"}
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
    m = re.match(r"https?://web\.archive\.org/web/\d+[a-z_]*/(.+)$", url)  # copia archivada: cuenta quien publicó el original
    if m: url = m.group(1)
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
                if k in ("foto", "contacto"): continue  # fotos: ya en el repertorio (documentos de la app); contactos: abajo
                if k == "pdf" and isinstance(v, str): add(v, "OGP – Estructura del Gobierno de Puerto Rico (organigrama oficial, PDF)", lugar)
                elif isinstance(v, (dict, list)): walk(v, lugar)
    def add_all(url, titulo, lugares):
        for l in lugares: add(url, titulo, l)
    def walk_all(o, lugares):
        for l in lugares: walk(o, l)
    for k, lugares in SECCIONES.items(): walk_all(D.get(k), lugares)
    # Fuentes de las reglas electorales (alcaldías y escaños), en data.js bajo rulesSources
    for sub, lugares in (("munis", SECCIONES["mayors"]), ("municipios", SECCIONES["mayors"]), ("seats", SECCIONES["legislature"]), ("distritos", SECCIONES["legislature"]), ("regs", SECCIONES["regulations"]), ("audits", SECCIONES["audits"]), ("jsf", SECCIONES["jsf"]), ("junta", SECCIONES["jsf"]), ("econ", SECCIONES["econ"]), ("gov", SECCIONES["governors"]), ("rc", SECCIONES["commissioners"]), ("laws", SECCIONES["houseBills"]), ("orders", SECCIONES["governors"]), ("rcvote", SECCIONES["commissioners"])): walk_all((D.get("rulesSources") or {}).get(sub), lugares)
    # Enlaces sin título propio: perfiles y contactos oficiales, actas de votación, biografías
    for key, M in (D.get("members") or {}).items():
        cuerpo = "senador" if key.startswith("senate") else "representante"
        for m in M.get("members", []):
            if m.get("url"): add_all(m["url"], f"Perfil oficial de {cuerpo}: {m['name']} ({key.split('-')[1]})", SECCIONES["members"])
            c = m.get("contacto") or {}
            if c.get("u") and c["u"] != m.get("url"): add_all(c["u"], f"Contacto oficial: {m['name']}", SECCIONES["members"])
    for v in (D.get("senVotes") or {}).get("list", []):
        if v.get("u"): add_all(v["u"], f"Acta de votación del Senado: {v.get('m')}", SECCIONES["senVotes"])
    for c in D.get("commissioners") or []:
        if c.get("url"): add_all(c["url"], f"Biografía oficial: {c['name']}", SECCIONES["commissioners"])
        for k, o in ((c.get("contacto") or {}).items()):
            if isinstance(o, dict) and o.get("u"): add_all(o["u"], f"Contacto oficial ({k.upper()}): {c['name']}", SECCIONES["commissioners"])
        if c.get("comisionesU"): add_all(c["comisionesU"], f"Comisiones en el Congreso: {c['name']}", SECCIONES["commissioners"])
    # Ficha de cada medida en SUTRA: de ahí salen los autores de cada ley y las medidas de cada senador
    def leer(f):
        try:
            with open(f, encoding="utf-8") as fh: return json.load(fh)
        except FileNotFoundError: return {}
    for l in leer("data/fuentes/autores-leyes-2025.json").get("leyes", []):
        if l.get("ficha_medida"): add_all(l["ficha_medida"], f"Ficha de la medida en SUTRA: {l['medida']} (Ley {l['ley']})", SECCIONES["houseBills"])
    for m in leer("data/fuentes/medidas-senado-2025.json").get("medidas", []):
        if m.get("ficha_medida"): add_all(m["ficha_medida"], f"Ficha de la medida en SUTRA: {m['medida']}", SECCIONES["members"])
    for m in leer("data/fuentes/medidas-camara-2025.json").get("medidas", []):
        if m.get("ficha_medida"): add_all(m["ficha_medida"], f"Ficha de la medida en SUTRA: {m['medida']}", SECCIONES["members"])
    # Ficha de cada nombramiento del gobernante en SUTRA (ficha del gobernante, «Nombramientos»)
    for n in leer("data/fuentes/nombramientos-2025.json").get("nombramientos", []):
        if n.get("ficha"): add_all(n["ficha"], f"Ficha del nombramiento en SUTRA: {n['codigo_sutra']}", SECCIONES["governors"])
    for g in D.get("governors") or []:
        c = g.get("contacto") or {}
        if c.get("u"): add_all(c["u"], f"Contacto oficial de La Fortaleza ({g['name']})", SECCIONES["governors"])
    return list(out.values())

def pedir(url, veces=4, espera=120):
    for i in range(veces):
        try:
            with urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers=UA), timeout=espera) as r:
                return r.read()
        except Exception:
            if i == veces - 1: raise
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
                    b = pedir(u, 1, 20) if v else pedir(u)  # lo que ya falló antes se intenta una vez, sin demorar lo nuevo
                    if len(b) > MAX_BYTES: x["nota"] = f"No se copió: pesa {len(b)} bytes."
                    else: x.update({"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "copiado": hoy})
                except Exception as e:
                    x["nota"] = f"No se pudo bajar el {hoy}: {e}"; fallos += 1
        fuentes.append(x)
    fuentes.sort(key=lambda x: (x["entidad"], x["titulo"]))
    json.dump({"generado": hoy, "secciones": {k: v[0] for k, v in SECCIONES.items()},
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
