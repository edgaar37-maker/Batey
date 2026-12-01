#!/usr/bin/env python3
"""Ficha pública de cada comisionado residente (1946 en adelante): foto oficial, comisiones,
contacto de sus oficinas y las medidas que presentó o copatrocinó en la Cámara federal.

Fuentes (solo lo que cada una publica; nada se inventa):
  · Congress.gov (Biblioteca del Congreso), API v3 (https://api.congress.gov):
      /member/<bioguide>                         perfil, periodos, sitio oficial y retrato
      /member/<bioguide>/sponsored-legislation   medidas que presentó (autor)
      /member/<bioguide>/cosponsored-legislation medidas que copatrocinó (coautor)
    Cada medida lleva su último trámite tal cual lo publica Congress.gov (en inglés).
    La clave se toma de la variable CONGRESS_API_KEY (secreto de GitHub); sin ella se usa DEMO_KEY,
    que tiene un límite bajo por hora: lo que no alcance se conserva como estaba y sigue la próxima vez.
  · Secretaría de la Cámara federal (Clerk, https://clerk.house.gov/xml/lists/MemberData.xml): para
    quien ocupa el cargo hoy, la oficina en Washington (edificio, sala, teléfono) y sus comisiones y
    subcomisiones. Foto oficial del Clerk (https://clerk.house.gov/images/members/<bioguide>.jpg).
  · Oficina del Historiador de la Cámara (history.house.gov): retrato de los comisionados anteriores
    (historycms.house.gov/uploadedImages/People/Listing/<letra>/<bioguide>.jpg); si no hay, el de Congress.gov.
    Congress.gov no tiene perfil ni medidas de quienes salieron antes de 1973 (Fernós-Isern, Polanco-Abreu).
  · Sitio oficial de la oficina (p. ej., hernandez.house.gov): la oficina en Puerto Rico (dirección y
    teléfono), solo si la página la publica.
Las fotos de la Cámara federal son obras del gobierno de EE. UU. (dominio público).

Escribe:
  data/fuentes/comisionados.json                  perfil de cada uno, con URL y fecha
  data/fuentes/documentos-fotos-comisionados.json inventario de las fotos (URL + SHA-256); al fusionar
                                                  en main, documentos.yml sube la copia exacta a R2
  data/fuentes/medidas-comisionados.json          medidas de cada uno (autor o coautor) y su último trámite
Con --aplicar, además copia a data/data.js (commissioners) el perfil, la foto, el contacto y las comisiones.

Reglas:
- Una foto ya guardada nunca se reemplaza: si la fuente publica otra, se informa con «Revisar:».
- Si una fuente no responde, se conserva lo que había y se informa.
- Las enmiendas (amendments) no se cuentan como medidas.

Uso:
  python3 scripts/comisionados_perfiles.py              # lee las fuentes y escribe los JSON
  python3 scripts/comisionados_perfiles.py --aplicar    # además actualiza data/data.js
  python3 scripts/comisionados_perfiles.py --solo-aplicar
  python3 scripts/comisionados_perfiles.py --solo H001103   # solo un comisionado (bioguide)
"""
import datetime
import hashlib
import html
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(__file__).resolve().parent.parent
DATA = root / "data/data.js"
SALIDA = root / "data/fuentes/comisionados.json"
FOTOS = root / "data/fuentes/documentos-fotos-comisionados.json"
MEDIDAS = root / "data/fuentes/medidas-comisionados.json"
API = "https://api.congress.gov/v3"
CLERK_XML = "https://clerk.house.gov/xml/lists/MemberData.xml"
CLERK_FOTO = "https://clerk.house.gov/images/members/{}.jpg"
BIOGUIDE = "https://bioguide.congress.gov/search/bio/{}"
# Retrato de cada integrante en la Oficina del Historiador de la Cámara (History, Art & Archives)
HISTORIA_FOTO = "https://historycms.house.gov/uploadedImages/People/Listing/{}/{}.jpg"
UA = "Mozilla/5.0 (compatible; investigacion-civica)"
PRE = "window.PR_DATA = "
TIPOS = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
CLAVE = os.environ.get("CONGRESS_API_KEY") or "DEMO_KEY"

# Comisionados residentes desde 1946 (los cuatrienios que cubre la app empiezan en 1949).
# Partido local (PPD/PNP), caucus en la Cámara federal y fechas del cargo: ya estaban en la app
# (antes en index.html, lista RCS; ahora en data/data.js, commissioners) y coinciden con el
# Directorio biográfico del Congreso.
COMISIONADOS = [
    ("fernos-isern", "F000087", "Antonio Fernós-Isern", "PPD", "D", "1946-09-11", "1965-01-03"),
    ("polanco-abreu", "P000405", "Santiago Polanco-Abreu", "PPD", "D", "1965-01-03", "1969-01-03"),
    ("cordova-diaz", "C000775", "Jorge Luis Córdova Díaz", "PNP", "R", "1969-01-03", "1973-01-03"),
    ("benitez", "B000362", "Jaime Benítez Rexach", "PPD", "D", "1973-01-03", "1977-01-03"),
    ("corrada", "C000788", "Baltasar Corrada del Río", "PNP", "D", "1977-01-03", "1985-01-03"),
    ("fuster", "F000435", "Jaime B. Fuster", "PPD", "D", "1985-01-03", "1992-03-04"),
    ("colorado", "C000646", "Antonio J. Colorado", "PPD", "D", "1992-03-04", "1993-01-03"),
    ("romero-barcelo", "R000417", "Carlos Romero Barceló", "PNP", "D", "1993-01-03", "2001-01-03"),
    ("acevedo-vila", "A000359", "Aníbal Acevedo Vilá", "PPD", "D", "2001-01-03", "2005-01-03"),
    ("fortuno", "F000452", "Luis G. Fortuño", "PNP", "R", "2005-01-03", "2009-01-03"),
    ("pierluisi", "P000596", "Pedro Pierluisi", "PNP", "D", "2009-01-03", "2017-01-03"),
    ("gonzalez-colon", "G000582", "Jenniffer González Colón", "PNP", "R", "2017-01-03", "2025-01-03"),
    ("hernandez", "H001103", "Pablo José Hernández Rivera", "PPD", "D", "2025-01-03", None),
]
# Tipo de medida en Congress.gov → ruta de su página pública y nombre en español
TIPO_MEDIDA = {
    "HR": ("house-bill", "Proyecto de la Cámara (H.R.)"), "HRES": ("house-resolution", "Resolución de la Cámara (H.Res.)"),
    "HJRES": ("house-joint-resolution", "Resolución conjunta de la Cámara (H.J.Res.)"), "HCONRES": ("house-concurrent-resolution", "Resolución concurrente de la Cámara (H.Con.Res.)"),
    "S": ("senate-bill", "Proyecto del Senado (S.)"), "SRES": ("senate-resolution", "Resolución del Senado (S.Res.)"),
    "SJRES": ("senate-joint-resolution", "Resolución conjunta del Senado (S.J.Res.)"), "SCONRES": ("senate-concurrent-resolution", "Resolución concurrente del Senado (S.Con.Res.)"),
}
CODIGO = {"HR": "H.R.", "HRES": "H.Res.", "HJRES": "H.J.Res.", "HCONRES": "H.Con.Res.", "S": "S.", "SRES": "S.Res.", "SJRES": "S.J.Res.", "SCONRES": "S.Con.Res."}
EDIFICIO = {"CHOB": "Cannon House Office Building", "LHOB": "Longworth House Office Building", "RHOB": "Rayburn House Office Building",
            "FHOB": "Ford House Office Building", "CAPITOL": "Capitol"}


# Congress.gov no tiene perfil ni medidas de estos (respondió 404): no se consultan
SIN_API = {"F000087", "P000405"}
# Congress.gov tiene el perfil, pero no las medidas (su registro de autores empieza en 1973)
SIN_MEDIDAS = {"C000775"}


class Limite(Exception):
    pass


def leer_datos():
    s = DATA.read_text(encoding="utf-8")
    assert s.startswith(PRE)
    return json.loads(s[len(PRE):].rstrip().rstrip(";")), s.rstrip().endswith(";")


def escribir_datos(D, punto):
    DATA.write_text(PRE + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + (";" if punto else "") + "\n", encoding="utf-8")


def bajar(url, binario=False, intentos=3):
    q = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    for i in range(intentos):
        try:
            with urllib.request.urlopen(q, timeout=60) as r:
                b = r.read()
                return (b, r.headers.get("content-type", "")) if binario else b.decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code == 429:
                raise Limite(url.split("api_key=")[0])
            if e.code in (403, 404) or i == intentos - 1:
                raise
        except Exception:
            if i == intentos - 1:
                raise
        time.sleep(4 * (i + 1))


def api(ruta, **q):
    q.update({"format": "json", "api_key": CLAVE})
    return json.loads(bajar(API + ruta + "?" + urllib.parse.urlencode(q)))


def plano(h):
    h = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", h)
    t = html.unescape(re.sub(r"<[^>]+>", " ", h))
    return re.sub(r"\s+", " ", t).strip()


def doblar(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def ordinal(n):
    n = int(n)
    suf = "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return f"{n}{suf}"


def url_medida(congreso, tipo, numero):
    ruta = TIPO_MEDIDA.get(tipo.upper(), (None,))[0]
    return f"https://www.congress.gov/bill/{ordinal(congreso)}-congress/{ruta}/{numero}" if ruta else None


# ---------- Perfil en Congress.gov ----------
def perfil_api(bio):
    m = api(f"/member/{bio}")["member"]
    dep = m.get("depiction") or {}
    dire = m.get("addressInformation") or {}
    return {"nombre": m.get("directOrderName") or m.get("invertedOrderName"), "sitio": m.get("officialWebsiteUrl"),
            "foto_api": dep.get("imageUrl"), "foto_atribucion": dep.get("attribution"),
            "partido": [p.get("partyName") for p in (m.get("partyHistory") or [])],
            "periodos": [{"congreso": t.get("congress"), "inicio": t.get("startYear"), "fin": t.get("endYear")} for t in (m.get("terms") or [])],
            "direccion_api": dire.get("officeAddress"), "telefono_api": dire.get("phoneNumber"),
            "conteo": {"autor": (m.get("sponsoredLegislation") or {}).get("count"), "coautor": (m.get("cosponsoredLegislation") or {}).get("count")}}


def medidas_api(bio, rol):
    ruta = f"/member/{bio}/{'sponsored' if rol == 'autor' else 'cosponsored'}-legislation"
    out, off = [], 0
    while True:
        r = api(ruta, limit=250, offset=off)
        L = r.get("sponsoredLegislation") or r.get("cosponsoredLegislation") or []
        for x in L:
            if x.get("amendmentNumber") or not x.get("type") or not x.get("number"):
                continue  # enmiendas: no son medidas
            t = x["type"].upper()
            la = x.get("latestAction") or {}
            out.append({"congreso": x.get("congress"), "tipo": t, "numero": str(x["number"]), "codigo": f"{CODIGO.get(t, t)} {x['number']}",
                        "titulo": x.get("title"), "presentada": x.get("introducedDate"), "rol": rol,
                        "ultimo": {"fecha": la.get("actionDate"), "texto": la.get("text")},
                        "url": url_medida(x.get("congress"), t, x["number"])})
        off += 250
        if len(L) < 250 or off >= (r.get("pagination") or {}).get("count", 0):
            break
        time.sleep(0.5)
    return out


# ---------- Secretaría de la Cámara (Clerk): oficina en Washington y comisiones ----------
def clerk(bio):
    x = ET.fromstring(bajar(CLERK_XML).encode("utf-8"))
    nombres, subs = {}, {}
    for c in x.iter("committee"):
        if c.get("comcode") and c.findtext("committee-fullname"):
            nombres[c.get("comcode")] = c.findtext("committee-fullname").strip()
        for s in c.iter("subcommittee"):
            if s.get("subcomcode") and s.findtext("subcommittee-fullname"):
                subs[s.get("subcomcode")] = s.findtext("subcommittee-fullname").strip()
    for m in x.iter("member"):
        info = m.find("member-info")
        if info is None or (info.findtext("bioguideID") or "").strip() != bio:
            continue
        g = lambda k: (info.findtext(k) or "").strip()
        ed = g("office-building")
        zipc = g("office-zip") + ("-" + g("office-zip-suffix") if g("office-zip-suffix") else "")
        ca = m.find("committee-assignments")
        com = []
        if ca is not None:
            for c in ca.findall("committee"):
                if c.get("comcode") in nombres:
                    com.append({"codigo": c.get("comcode"), "nombre": nombres[c.get("comcode")], "subcomisiones": [], "puesto": c.get("leadership") or None})
            for s in ca.findall("subcommittee"):
                k = s.get("subcomcode") or ""
                padre = next((c for c in com if k[:2] == c["codigo"][:2]), None)
                if padre and k in subs:
                    padre["subcomisiones"].append(subs[k])
        return {"washington": {"direccion": " ".join(x for x in [g("office-room"), EDIFICIO.get(ed, ed)] if x) + (f", Washington, DC {zipc}" if zipc else ""),
                               "telefono": g("phone") or None, "url": CLERK_XML},
                "comisiones": com, "nombre_clerk": g("official-name") or g("namelist"), "estado": (m.findtext("statedistrict") or "").strip()}
    return None


# ---------- Oficina en Puerto Rico: sitio oficial de la oficina ----------
TEL = re.compile(r"\(?\b(787|939)\)?[\s.\-]?(\d{3})[\s.\-]?(\d{4})\b")


def oficina_pr(sitio):
    """La oficina en Puerto Rico tal como la publica el sitio oficial (p. ej., «PUERTO RICO … Phone: (787) …»)."""
    if not sitio:
        return None
    base = sitio.rstrip("/")
    for ruta in ("/contact/office-locations", "/contact/offices", "/contact", "/offices", ""):
        try:
            h = bajar(base + ruta, intentos=2)
        except Exception:
            continue
        # Cada línea de la dirección (párrafo o salto <br>) se separa con «, »
        h = re.sub(r"(?i)<br\s*/?>|</(?:p|div|li|span|h\d)>", " ¶ ", h)
        t = plano(h)
        t = re.sub(r"\s*¶\s*(?:¶\s*)*", " ¶ ", t)
        # Un bloque que termina en un código postal de Puerto Rico (006xx–009xx) seguido de un teléfono 787/939
        for m in re.finditer(r"(?:PUERTO RICO|Puerto Rico Office|PUERTO RICO OFFICE|SAN JUAN)[\s¶:]*(.{8,300}?,?[\s¶]*(?:PR|Puerto Rico)[\s¶]+00[6-9]\d\d(?:-\d{4})?)[\s¶]*(?:Phone|Tel[^:¶]*)?[\s¶:]*(\(?(?:787|939)\)?[\s.\-]?\d{3}[\s.\-]?\d{4})", t):
            x = TEL.search(m.group(2))
            d = re.sub(r"\s*¶\s*", ", ", m.group(1)).strip(" ,")
            d = re.sub(r",\s*,", ",", re.sub(r"\s+", " ", d))
            d = re.sub(r"\b(PR|Puerto Rico),\s*(00\d{3})", r"\1 \2", d)
            return {"direccion": d, "telefono": f"({x.group(1)}) {x.group(2)}-{x.group(3)}", "url": base + ruta}
        i = t.upper().find("PUERTO RICO")
        if i >= 0:
            print(f"· {base + ruta}: no se pudo leer la oficina; texto: {t[i:i + 240]!r}")
    return None


# ---------- Foto ----------
def ruta_foto(nombre, sha, ext):
    slug = re.sub(r"[^a-z0-9]+", "-", doblar(nombre)).strip("-")
    return f"personas/comisionados/{slug}-{sha[:8]}.{ext}"


def main():
    args = sys.argv[1:]
    solo = args[args.index("--solo") + 1] if "--solo" in args else None
    hoy = datetime.date.today().isoformat()
    try:
        prev = json.loads(SALIDA.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prev = {"comisionados": []}
    try:
        prev_med = json.loads(MEDIDAS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prev_med = {"comisionados": {}}
    try:
        prev_fotos = json.loads(FOTOS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prev_fotos = {"documentos": []}
    antes = {p["id"]: p for p in prev.get("comisionados", [])}
    med = dict(prev_med.get("comisionados", {}))
    errores, avisos, limite = [], [], False
    print(f"Clave de Congress.gov: {'CONGRESS_API_KEY' if CLAVE != 'DEMO_KEY' else 'DEMO_KEY (límite bajo)'}")
    # Primero quien ocupa el cargo hoy; luego los que aún no tienen medidas cargadas; luego el resto
    orden = sorted(COMISIONADOS, key=lambda c: (c[6] is not None, c[1] in med, c[5]))
    out = {}
    for cid, bio, nombre, partido, caucus, ini, fin in orden:
        if solo and bio != solo:
            continue
        p = dict(antes.get(cid) or {})
        p.update({"id": cid, "bioguide": bio, "persona": nombre, "perfil": BIOGUIDE.format(bio) if bio in SIN_API else f"https://www.congress.gov/member/{bio}",
                  "bioguide_url": BIOGUIDE.format(bio)})
        if bio in SIN_API:
            p["nota_api"] = "Congress.gov no tiene perfil ni medidas de este comisionado (salió antes de 1973)."
        try:
            if bio in SIN_API:
                pass
            elif limite:
                raise Limite("ya se alcanzó el límite")
            else:
                a = perfil_api(bio)
                p["api"] = a
                print(f"✓ {nombre}: perfil de Congress.gov ({a['nombre']}); {a['conteo']}")
        except Exception as e:
            limite = limite or isinstance(e, Limite)
            errores.append({"id": cid, "fuente": "congress.gov perfil", "error": str(e)[:200]})
            print(f"✗ {nombre}: perfil de Congress.gov: {e}")
        if fin is None:
            try:
                c = clerk(bio)
                if c:
                    p["washington"], p["comisiones"] = c["washington"], c["comisiones"]
                    p["comisiones_url"] = CLERK_XML
                    print(f"✓ {nombre}: Clerk: {c['washington']['direccion']} · {c['washington']['telefono']} · {len(c['comisiones'])} comisiones")
                else:
                    avisos.append(f"Revisar: la Secretaría de la Cámara (Clerk) no lista a {nombre} ({bio})")
            except Exception as e:
                errores.append({"id": cid, "fuente": "clerk.house.gov", "error": str(e)[:200]})
                print(f"✗ {nombre}: Clerk: {e}")
            sitio = (p.get("api") or {}).get("sitio")
            try:
                sj = oficina_pr(sitio)
                if sj:
                    p["puerto_rico"] = sj
                    print(f"✓ {nombre}: oficina en Puerto Rico: {sj}")
                else:
                    print(f"· {nombre}: el sitio oficial ({sitio}) no publica una oficina en Puerto Rico legible")
            except Exception as e:
                errores.append({"id": cid, "fuente": "sitio oficial", "error": str(e)[:200]})
        # Foto: la del Clerk para quien ocupa el cargo; para los anteriores, el retrato de la Oficina del
        # Historiador de la Cámara; si no hay, el de Congress.gov
        if not p.get("foto_url"):
            cand = [CLERK_FOTO.format(bio) if fin is None else HISTORIA_FOTO.format(bio[0], bio), (p.get("api") or {}).get("foto_api")]
            for u in [c for c in cand if c]:
                try:
                    b, tipo = bajar(u, binario=True, intentos=2)
                    tipo = tipo.split(";")[0].strip().lower()
                    if not tipo.startswith("image/") or len(b) < 2000:
                        continue
                    p["foto_url"] = u
                    p["foto"] = {"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "tipo": tipo, "ext": TIPOS.get(tipo, "jpg"),
                                 "fuente": "clerk.house.gov" if "clerk" in u else "history.house.gov" if "history" in u else "congress.gov"}
                    print(f"✓ {nombre}: foto {u} ({len(b)} bytes)")
                    break
                except Exception as e:
                    print(f"· {nombre}: foto {u}: {e}")
            if not p.get("foto_url"):
                avisos.append(f"Revisar: no se encontró la foto oficial de {nombre} ({bio})")
        elif fin is None:
            # Una foto guardada no se reemplaza: solo se compara
            try:
                b, _ = bajar(p["foto_url"], binario=True, intentos=2)
                if hashlib.sha256(b).hexdigest() != p["foto"]["sha256"]:
                    avisos.append(f"Revisar: la foto de {nombre} cambió en {p['foto_url']}; se conserva la guardada")
            except Exception:
                pass
        # Medidas: quien ocupa el cargo, siempre; los anteriores, solo si faltan
        if bio not in SIN_API and bio not in SIN_MEDIDAS and (fin is None or bio not in med):
            try:
                if limite:
                    raise Limite("ya se alcanzó el límite")
                L = medidas_api(bio, "autor") + medidas_api(bio, "coautor")
                L.sort(key=lambda m: (m["presentada"] or "", m["codigo"]), reverse=True)
                viejo = med.get(bio, {}).get("medidas")
                med[bio] = {"consultado": hoy if viejo != L else med[bio].get("consultado", hoy), "medidas": L}
                print(f"✓ {nombre}: {sum(m['rol'] == 'autor' for m in L)} medidas como autor, {sum(m['rol'] == 'coautor' for m in L)} como coautor")
            except Exception as e:
                limite = limite or isinstance(e, Limite)
                errores.append({"id": cid, "fuente": "congress.gov medidas", "error": str(e)[:200]})
                print(f"✗ {nombre}: medidas: {e}")
        p.setdefault("consultado", hoy)
        out[cid] = p
        time.sleep(0.5)
    if not out:
        print("Nada que leer")
        sys.exit(1)
    # Lo que no se leyó hoy se conserva como estaba
    final = [out.get(c[0]) or antes.get(c[0]) for c in COMISIONADOS]
    final = [p for p in final if p]
    clave = lambda L: json.dumps([{k: v for k, v in p.items() if k != "consultado"} for p in L], sort_keys=True)
    for p in final:
        q = antes.get(p["id"])
        if q and clave([q]) == clave([p]):
            p["consultado"] = q.get("consultado", hoy)
        elif p["id"] in out:
            p["consultado"] = hoy
    SALIDA.write_text(json.dumps({
        "fuente": "Congress.gov (API v3 de la Biblioteca del Congreso), Secretaría de la Cámara federal (clerk.house.gov), Oficina del Historiador de la Cámara (history.house.gov) y el sitio oficial de la oficina",
        "consultado": max([p["consultado"] for p in final] + [prev.get("consultado") or ""]),
        "nota": "Datos tal como los publica cada fuente. El partido local y las fechas del cargo son los que ya tenía la app (coinciden con el Directorio biográfico). "
                "La oficina en Washington y las comisiones son las del Clerk, solo para quien ocupa el cargo hoy.",
        "comisionados": final, "errores": errores, "avisos": avisos}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    MEDIDAS.write_text(json.dumps({
        "fuente": "Congress.gov, API v3: /member/<bioguide>/sponsored-legislation (autor) y /cosponsored-legislation (coautor). Sin enmiendas.",
        "nota": "«ultimo» es el último trámite tal como lo publica Congress.gov (en inglés). La página de cada medida es «url».",
        "comisionados": {k: med[k] for k in sorted(med)}}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    # Inventario de fotos: una fila por persona; una foto guardada no se reemplaza
    docs = list(prev_fotos["documentos"])
    guardadas = {d["persona"]: d for d in docs}
    for p in final:
        f = p.get("foto")
        if not f or p["persona"] in guardadas:
            continue
        d = {"persona": p["persona"], "cuerpo": "resident-commissioner", "tipo": "photo", "url": p["foto_url"],
             "archivo": p["foto_url"].rsplit("/", 1)[-1], "ruta": ruta_foto(p["persona"], f["sha256"], f["ext"]),
             "sha256": f["sha256"], "bytes": f["bytes"], "perfil": p["perfil"]}
        docs.append(d)
        guardadas[p["persona"]] = d
    if docs != prev_fotos["documentos"] or not FOTOS.exists():
        FOTOS.write_text(json.dumps({
            "fuente": "Foto oficial de la Cámara federal: Secretaría (clerk.house.gov) para quien ocupa el cargo; Oficina del Historiador de la Cámara (history.house.gov) o Congress.gov para los anteriores. Obras del gobierno de EE. UU. (dominio público).",
            "consultado": hoy,
            "nota": "Una fila por persona. Una foto guardada no se reemplaza: si la fuente cambia de foto, se informa para revisarla.",
            "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for a in avisos:
        print(a)
    print(f"{len(out)} comisionados leídos, {len(errores)} errores, {len(docs) - len(prev_fotos['documentos'])} fotos nuevas" + (" · Aviso: límite de Congress.gov alcanzado; sigue la próxima vez" if limite else ""))
    if "--aplicar" in args:
        aplicar()


def aplicar():
    D, punto = leer_datos()
    C = json.loads(SALIDA.read_text(encoding="utf-8")) if SALIDA.exists() else {"comisionados": []}
    F = json.loads(FOTOS.read_text(encoding="utf-8")) if FOTOS.exists() else {"documentos": []}
    M = json.loads(MEDIDAS.read_text(encoding="utf-8")) if MEDIDAS.exists() else {"comisionados": {}}
    fotos = {d["persona"]: d for d in F["documentos"]}
    por = {p["id"]: p for p in C["comisionados"]}
    L = []
    for cid, bio, nombre, partido, caucus, ini, fin in COMISIONADOS:
        r = {"id": cid, "name": nombre, "party": partido, "caucus": caucus, "start": ini, "end": fin, "bioguide": bio,
             "url": BIOGUIDE.format(bio) if bio in SIN_API else f"https://www.congress.gov/member/{bio}"}
        p = por.get(cid) or {}
        f = fotos.get(nombre)
        if f:
            r["foto"] = {"r": f["ruta"], "u": f["url"], "p": f["perfil"]}
        if fin is None:
            sitio = (p.get("api") or {}).get("sitio")
            if sitio:
                r["web"] = sitio
            ct = {}
            if p.get("washington") and (p["washington"].get("telefono") or p["washington"].get("direccion")):
                ct["dc"] = {"tel": p["washington"].get("telefono"), "dir": p["washington"].get("direccion"), "u": "https://clerk.house.gov/members/" + bio}
            if p.get("puerto_rico"):
                ct["pr"] = {"tel": p["puerto_rico"].get("telefono"), "dir": p["puerto_rico"].get("direccion"), "u": p["puerto_rico"]["url"]}
            if ct:
                ct["d"] = p.get("consultado")
                r["contacto"] = ct
            if p.get("comisiones"):
                r["comisiones"] = [{"n": c["nombre"], "s": c["subcomisiones"]} for c in p["comisiones"]]
                r["comisionesU"] = "https://clerk.house.gov/members/" + bio
        m = M["comisionados"].get(bio)
        if m:
            r["medidas"] = {"autor": sum(x["rol"] == "autor" for x in m["medidas"]), "coautor": sum(x["rol"] == "coautor" for x in m["medidas"]), "d": m["consultado"]}
        L.append(r)
    D["commissioners"] = L
    escribir_datos(D, punto)
    print(f"data/data.js: {len(L)} comisionados, {sum(1 for r in L if r.get('foto'))} con foto")


if __name__ == "__main__":
    if sys.argv[1:] == ["--solo-aplicar"]:
        aplicar()
    else:
        main()
