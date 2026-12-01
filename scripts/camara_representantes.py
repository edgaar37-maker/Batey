#!/usr/bin/env python3
"""Ficha pública de cada representante, tomada de su perfil oficial en camara.pr.gov.

Recorre el listado oficial (https://www.camara.pr.gov/representante/) y abre el perfil de cada
representante (/team/<nombre>/). De cada perfil guarda solo lo que la página publica:
nombre, cargo, distrito, partido, correo, teléfono, comisión que preside y la foto oficial
(URL, SHA-256 y tamaño). No inventa nada: si un perfil no publica un dato, queda vacío.

Escribe:
  data/fuentes/camara-representantes.json   lo leído de cada perfil, con la URL y la fecha
  data/fuentes/documentos-fotos-camara.json inventario de las fotos oficiales (URL + SHA-256);
                                            al fusionar en main, documentos.yml sube la copia
                                            exacta a R2 y la verifica.
Con --aplicar, además copia a data/data.js (members["house-2025"]) el enlace al perfil oficial,
la foto (`foto`), el contacto (`contacto`) y las comisiones que preside (`comisiones`).

Reglas:
- Cada perfil se ata a su representante en data/data.js por nombre (sin acentos ni comillas) o,
  en los escaños de distrito, por número de distrito. Lo que no se pueda atar se informa y no se usa.
- Una foto ya guardada nunca se reemplaza: si el perfil oficial publica otra foto (otra URL o
  otra huella), se informa con «Revisar:» y se conserva la guardada hasta que una persona decida.
- Partido o distrito distintos a los de la base se informan con «Revisar:» (la base no se cambia aquí).

camara.pr.gov no responde desde la nube de desarrollo; sí desde GitHub Actions (dic. 2026).

Uso:
  python3 scripts/camara_representantes.py              # lee los perfiles y escribe los JSON
  python3 scripts/camara_representantes.py --aplicar    # además actualiza data/data.js
  python3 scripts/camara_representantes.py --solo-aplicar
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
from pathlib import Path

root = Path(__file__).resolve().parent.parent
DATA = root / "data/data.js"
SALIDA = root / "data/fuentes/camara-representantes.json"
FOTOS = root / "data/fuentes/documentos-fotos-camara.json"
BASE = "https://www.camara.pr.gov"
LISTADO = BASE + "/representante/"
UA = "Mozilla/5.0 (compatible; investigacion-civica)"
PRE = "window.PR_DATA = "
CUERPO = "house"
CUATRIENIO = "2025"
TIPOS = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}


def leer_datos():
    s = DATA.read_text(encoding="utf-8")
    assert s.startswith(PRE)
    return json.loads(s[len(PRE):].rstrip().rstrip(";")), s.rstrip().endswith(";")


def escribir_datos(D, punto):
    DATA.write_text(PRE + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + (";" if punto else "") + "\n", encoding="utf-8")


def bajar(url, binario=False):
    q = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%#"), headers={"User-Agent": UA})
    for i in range(3):
        try:
            with urllib.request.urlopen(q, timeout=60) as r:
                b = r.read()
                return (b, r.headers.get("content-type", "")) if binario else b.decode("utf-8", "replace")
        except Exception:
            if i == 2:
                raise
            time.sleep(4 * (i + 1))


def plano(h):
    h = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", h)
    t = html.unescape(re.sub(r"<[^>]+>", " ", h))
    return re.sub(r"\s+", " ", t).strip()


def doblar(s):
    """Nombre sin acentos, comillas ni apodos entre comillas, en minúsculas."""
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    s = re.sub(r"[\"'‘’“”«»]", " ", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


TEL = re.compile(r"\(?\b(787|939)\)?[\s.\-]?(\d{3})[\s.\-]?(\d{4})\b")
CORREO = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
CARGO_COMISION = re.compile(r"^(President[ea]|Vicepresident[ea]|Vice-?president[ea])$", re.I)


TITULO = 'data-widget_type="theme-post-title'
FOTO = 'data-widget_type="theme-post-featured-image'


def perfil(url):
    h = bajar(url)
    t0 = max(h.find(TITULO), 0)
    nombre = re.search(r"(?is)<h1[^>]*>(.*?)</h1>", h[t0:])
    nombre = plano(nombre.group(1)) if nombre else None
    # El cargo es el h2 que sigue al nombre, antes de la foto (no todos tienen cargo)
    cargo = None
    if nombre:
        i = h.find("</h1>", t0)
        j = h.find(FOTO, i)
        m = re.search(r"(?is)<h2[^>]*>(.*?)</h2>", h[i:j if j > 0 else i + 3000])
        cargo = plano(m.group(1)) if m else None
    # La foto oficial: la imagen destacada del perfil
    foto = None
    k = h.find(FOTO, t0)
    if k > 0:
        m = re.search(r'(?is)<img[^>]+?(?:data-src|src)="(https?://[^"]+/wp-content/uploads/[^"]+)"', h[k:k + 6000])
        foto = html.unescape(m.group(1)) if m else None
    if not foto:
        print('  (sin foto en el perfil: ' + ('sin bloque de foto' if k < 0 else re.sub(r'\s+', ' ', h[k:k + 500])) + ')')
    # Los datos: <div class="diputado-info"><p><strong>Etiqueta:</strong> valor</p>…
    info = re.search(r'(?is)<div class="diputado-info">(.*?)(?:<div class="social-links"|</div>)', h)
    bloque = info.group(1) if info else ""
    campos = []
    for p in re.findall(r"(?is)<p[^>]*>(.*?)</p>", bloque):
        m = re.match(r"(?is)\s*<strong[^>]*>(.*?)</strong>(.*)", p)
        if m:
            campos.append((plano(m.group(1)).rstrip(":").strip(), plano(m.group(2)), m.group(2)))
    dato = lambda et: next((v for e, v, _ in campos if e.lower().startswith(et)), None)
    tels = []
    for e, v, crudo in campos:
        if e.lower().startswith("tel"):
            for m in TEL.finditer(v):
                n = f"({m.group(1)}) {m.group(2)}-{m.group(3)}"
                if n not in tels:
                    tels.append(n)
    correos = []
    for e, v, crudo in campos:
        if e.lower().startswith("correo"):
            for c in CORREO.findall(v + " " + " ".join(re.findall(r'(?i)mailto:([^"\'?>\s]+)', crudo))):
                c = c.strip(".").lower()
                if c not in correos:
                    correos.append(c)
    comisiones = [{"cargo": e, "comision": v} for e, v, _ in campos if CARGO_COMISION.match(e) and v]
    return {"nombre": nombre, "cargo": cargo, "distrito": dato("distrito"), "partido": dato("partido"),
            "telefonos": tels, "correos": correos, "comisiones": comisiones, "foto_url": foto,
            "extracto": [f"{e}: {v}" for e, v, _ in campos][:10]}


def enlaces(h):
    vistos = []
    for u in re.findall(r'href="(https://www\.camara\.pr\.gov/team/[^"/]+/)"', h):
        if u not in vistos:
            vistos.append(u)
    return vistos


def num_distrito(txt):
    m = re.match(r"\s*(\d{1,2})\b", txt or "")
    return int(m.group(1)) if m else None


def atar(p, gente):
    """El representante de data/data.js que corresponde a un perfil (o None)."""
    f = doblar(p["nombre"] or "")
    for m in gente:
        if doblar(m["name"]) == f:
            return m
    slug = p["url"].rstrip("/").split("/")[-1]
    for m in gente:
        if (m.get("url") or "").rstrip("/").endswith("/team/" + slug):
            return m
    d = num_distrito(p["distrito"])
    if d is not None:
        cand = [m for m in gente if m.get("seat") == "d" and m.get("district") == d]
        # Mismo distrito y el mismo apellido: evita atar a quien ocupó antes el escaño
        ap = set(f.split()[-2:])
        cand = [m for m in cand if ap & set(doblar(m["name"]).split())]
        if len(cand) == 1:
            return cand[0]
    return None


def ruta_foto(nombre, sha, ext):
    slug = re.sub(r"[^a-z0-9]+", "-", doblar(nombre)).strip("-")
    return f"personas/camara/{slug}-{sha[:8]}.{ext}"


def main():
    args = sys.argv[1:]
    D, _ = leer_datos()
    gente = D["members"][f"{CUERPO}-{CUATRIENIO}"]["members"]
    hoy = datetime.date.today().isoformat()
    try:
        urls = enlaces(bajar(LISTADO))
    except Exception as e:
        print(f"Aviso: el listado oficial de representantes no respondió: {e}")
        sys.exit(1)
    print(f"{len(urls)} perfiles en el listado oficial")
    try:
        prev_fotos = json.loads(FOTOS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prev_fotos = {"documentos": []}
    guardadas = {(d["persona"], d["cuatrienio"]): d for d in prev_fotos["documentos"]}
    out, errores, avisos = [], [], []
    for u in urls:
        try:
            p = perfil(u)
            p = {"url": u, **p}
            m = atar(p, gente)
            p["persona"] = m["name"] if m else None
            if not m:
                avisos.append(f"Revisar: el perfil {u} ({p['nombre']}) no se pudo atar a un representante de la base; no se usa")
            else:
                if p["partido"] and p["partido"] != m.get("party"):
                    avisos.append(f"Revisar: {m['name']}: el perfil oficial dice partido {p['partido']}; la base, {m.get('party')}")
                d = num_distrito(p["distrito"])
                if m.get("seat") == "d" and d is not None and d != m.get("district"):
                    avisos.append(f"Revisar: {m['name']}: el perfil oficial dice distrito {d}; la base, {m.get('district')}")
                if m.get("seat") == "al" and p["distrito"] and not re.search(r"acumulaci", p["distrito"], re.I):
                    avisos.append(f"Revisar: {m['name']}: el perfil oficial dice «{p['distrito']}»; la base, por acumulación")
            # Foto: se descarga y se calcula su huella
            if p["foto_url"]:
                b, tipo = bajar(p["foto_url"], binario=True)
                tipo = tipo.split(";")[0].strip().lower()
                ext = TIPOS.get(tipo) or p["foto_url"].rsplit(".", 1)[-1].lower()
                p["foto"] = {"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "tipo": tipo, "ext": ext}
            out.append(p)
            print(f"✓ {p['nombre']} → {p['persona'] or '¿?'}: {len(p['telefonos'])} tel., {len(p['correos'])} correos, foto {'sí' if p.get('foto') else 'no'}")
        except Exception as e:
            errores.append({"url": u, "error": str(e)[:200]})
            print(f"✗ {u}: {e}")
        time.sleep(1)
    if not out:
        print("Aviso: ningún perfil respondió; se dejan los archivos anteriores")
        sys.exit(1)
    # Representantes de la base sin perfil en el listado oficial
    atados = {p["persona"] for p in out if p["persona"]}
    for m in gente:
        if m["name"] not in atados and not errores:
            avisos.append(f"Revisar: {m['name']} no aparece en el listado oficial de representantes")

    # Inventario de fotos: se añaden las nuevas; una guardada nunca se reemplaza
    docs = list(prev_fotos["documentos"])
    for p in out:
        if not p["persona"] or not p.get("foto"):
            continue
        f, g = p["foto"], guardadas.get((p["persona"], CUATRIENIO))
        if g:
            if g["url"] != p["foto_url"] or g["sha256"] != f["sha256"]:
                avisos.append(f"Revisar: la foto oficial de {p['persona']} cambió en su perfil ({p['foto_url']}); se conserva la guardada")
            continue
        docs.append({"persona": p["persona"], "cuerpo": CUERPO, "cuatrienio": CUATRIENIO, "tipo": "photo", "url": p["foto_url"],
                     "archivo": p["foto_url"].rsplit("/", 1)[-1], "ruta": ruta_foto(p["persona"], f["sha256"], f["ext"]),
                     "sha256": f["sha256"], "bytes": f["bytes"], "perfil": p["url"]})

    # Si nada cambió, se conserva la fecha anterior (la revisión diaria no deja cambios vacíos)
    clave = lambda L: [(x["url"], x["nombre"], x["cargo"], x["distrito"], x["partido"], x["telefonos"], x["correos"], x["comisiones"], x["foto_url"]) for x in L]
    try:
        prev = json.loads(SALIDA.read_text(encoding="utf-8"))
        if clave(prev["representantes"]) == clave(out) and not errores:
            hoy = prev["consultado"]
    except (OSError, ValueError, KeyError):
        pass
    SALIDA.write_text(json.dumps({
        "fuente": "Cámara de Representantes de Puerto Rico: listado y perfil oficial de cada representante (camara.pr.gov)",
        "listado": LISTADO, "consultado": hoy,
        "nota": "Datos tal como los publica el perfil oficial de cada representante. Un dato que el perfil no publica queda vacío. "
                "Partido y distrito se comparan con la base y las diferencias se informan, sin cambiarla.",
        "representantes": out, "errores": errores, "avisos": avisos}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if docs != prev_fotos["documentos"] or not FOTOS.exists():
        FOTOS.write_text(json.dumps({
            "fuente": "Cámara de Representantes de Puerto Rico, perfil oficial de cada representante (camara.pr.gov)",
            "consultado": hoy,
            "nota": "Foto oficial de cada representante del cuatrienio 2025–2029, tomada de su perfil en camara.pr.gov. "
                    "Una foto guardada no se reemplaza: si el perfil cambia de foto, se informa para revisarla. Para cuatrienios pasados se añaden filas con su propio cuatrienio.",
            "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for a in avisos:
        print(a)
    print(f"{len(out)} perfiles leídos, {len(errores)} con error, {len(docs) - len(prev_fotos['documentos'])} fotos nuevas")
    if "--aplicar" in args:
        aplicar()


def aplicar():
    D, punto = leer_datos()
    C = json.loads(SALIDA.read_text(encoding="utf-8"))
    F = json.loads(FOTOS.read_text(encoding="utf-8")) if FOTOS.exists() else {"documentos": []}
    fotos = {d["persona"]: d for d in F["documentos"] if d["cuerpo"] == CUERPO and d["cuatrienio"] == CUATRIENIO}
    por = {p["persona"]: p for p in C["representantes"] if p.get("persona")}
    n = 0
    for m in D["members"][f"{CUERPO}-{CUATRIENIO}"]["members"]:
        p = por.get(m["name"])
        if p:
            m["url"], m["url_ok"] = p["url"], True
            ct = {"tel": [{"n": t} for t in p["telefonos"]], "mail": p["correos"], "u": p["url"], "d": C["consultado"]}
            raros = [c for c in p["correos"] if not c.endswith("@camara.pr.gov")]
            if raros:
                ct["mailOdd"] = raros
            if ct["tel"] or ct["mail"]:
                m["contacto"] = ct
            else:
                m.pop("contacto", None)
            if p["comisiones"]:
                m["comisiones"] = [{"c": x["cargo"], "n": x["comision"]} for x in p["comisiones"]]
            else:
                m.pop("comisiones", None)
            n += 1
        f = fotos.get(m["name"])
        if f:
            m["foto"] = {"r": f["ruta"], "u": f["url"]}
    escribir_datos(D, punto)
    print(f"data/data.js: perfil oficial de {n} representantes, {len(fotos)} fotos")


if __name__ == "__main__":
    if sys.argv[1:] == ["--solo-aplicar"]:
        aplicar()
    else:
        main()
