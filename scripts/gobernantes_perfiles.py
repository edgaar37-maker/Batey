#!/usr/bin/env python3
"""Ficha pública de cada gobernante desde 1993: foto oficial, perfil y contacto de la oficina.

Fuentes (solo lo que cada página publica; nada se inventa):
  · Gobernante en funciones: su biografía en La Fortaleza (https://www.fortaleza.pr.gov/gobernadora).
    La foto es la imagen «gobernadora_bust» que la página pone como fondo en su hoja de estilo; el
    contacto (teléfono, correo y dirección postal) es el bloque «Contáctenos» del pie de la página.
  · Exgobernantes: su perfil en la Asociación Nacional de Gobernadores (https://www.nga.org/governor/…),
    que publica el retrato de cada exgobernador de Puerto Rico. La Fortaleza solo publica el de quien
    gobierna hoy.

Escribe:
  data/fuentes/gobernantes.json                  lo leído de cada perfil, con la URL y la fecha
  data/fuentes/documentos-fotos-gobernantes.json inventario de las fotos (URL + SHA-256); al fusionar
                                                 en main, documentos.yml sube la copia exacta a R2.
Con --aplicar, además copia a data/data.js (governors) el perfil (`url`), la foto (`foto`) y, para
quien gobierna hoy, el contacto de la oficina (`contacto`).

Reglas:
- Una foto ya guardada nunca se reemplaza: si la fuente publica otra (otra URL u otra huella), se
  informa con «Revisar:» y se conserva la guardada hasta que una persona decida.
- Si La Fortaleza deja de nombrar a quien la base tiene como gobernante en funciones, se informa con
  «Revisar:» (la base no se cambia aquí).

fortaleza.pr.gov y nga.org no responden desde la nube de desarrollo; sí desde GitHub Actions y desde el
navegador.

Uso:
  python3 scripts/gobernantes_perfiles.py              # lee las fuentes y escribe los JSON
  python3 scripts/gobernantes_perfiles.py --aplicar    # además actualiza data/data.js
  python3 scripts/gobernantes_perfiles.py --solo-aplicar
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
SALIDA = root / "data/fuentes/gobernantes.json"
FOTOS = root / "data/fuentes/documentos-fotos-gobernantes.json"
FORTALEZA = "https://www.fortaleza.pr.gov"
BIO = FORTALEZA + "/gobernadora"
NGA = "https://www.nga.org/governor/"
UA = "Mozilla/5.0 (compatible; investigacion-civica)"
PRE = "window.PR_DATA = "
TIPOS = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
# Gobernantes con ficha (los de las órdenes ejecutivas cargadas, 1993 en adelante) y su perfil en la NGA
PERFIL_NGA = {
    "p-rossello": "pedro-rossello", "calderon": "sila-m-calderon", "acevedo-vila": "anibal-acevedo-vila",
    "fortuno": "luis-g-fortuno", "garcia-padilla": "alejandro-garcia-padilla", "a-rossello": "ricardo-rossello",
    "pierluisi-2019": "pedro-pierluisi", "vazquez": "wanda-vazquez", "pierluisi": "pedro-pierluisi",
}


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
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def persona(nombre):
    """Nombre sin la aclaración entre paréntesis (p. ej., «Pedro Pierluisi (Aug. 2–7, 2019)»)."""
    return re.sub(r"\s*\(.*?\)\s*$", "", nombre).strip()


TEL = re.compile(r"\(?\b(787|939)\)?[\s.\-]?(\d{3})[\s.\-]?(\d{4})\b")
CORREO = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
POSTAL = re.compile(r"((?:PO|P\.\s?O\.)\s*Box\s+\d+[^0-9]{1,40}?\d{5}(?:-\d{4})?)", re.I)


def fortaleza():
    """Gobernante en funciones según La Fortaleza: nombre, foto y contacto de la oficina."""
    h = bajar(BIO)
    t = plano(h)
    # El título «Biografía de la Gobernadora <nombre> Gobernadora de Puerto Rico» (el menú también
    # dice «Biografía de la Gobernadora»: se toma la coincidencia más corta)
    m = sorted(re.findall(r"Biograf[íi]a de la? Gobernador[a]?\s+(.+?)\s+Gobernador[a]? de Puerto Rico", t), key=len)
    m = [x for x in (re.split(r"Biograf[íi]a de la? Gobernador[a]?\s+", y)[-1] for y in m) if len(x) < 80]
    nombre = m[0].strip() if m else None
    # La foto va como fondo de «.gobernadora_bust» (o «gobernador_bust») en la hoja de estilo del sitio
    foto = None
    for css in re.findall(r'<link[^>]+href="([^"]+\.css)"', h):
        if "website-files.com" not in css:
            continue
        c = bajar(html.unescape(css))
        m = re.search(r"\.gobernador[a]?_bust\{[^}]*background-image:url\(([^)]+)\)", c)
        if m:
            # Sin %20 ni otros escapes: sincronizar-documentos.mjs vuelve a codificar la URL al bajarla
            foto = urllib.parse.unquote(m.group(1).strip("'\""))
            break
    # Contacto: el bloque «Contáctenos» del pie (el mismo en todas las páginas del sitio)
    i = t.find("Contáctenos")
    pie = t[i:i + 400] if i >= 0 else ""
    pie = pie.split("Enlaces de interés")[0]
    tels = []
    for x in TEL.finditer(pie):
        n = f"({x.group(1)}) {x.group(2)}-{x.group(3)}"
        if n not in tels:
            tels.append(n)
    correos = list(dict.fromkeys(c.lower() for c in CORREO.findall(pie)))
    postal = POSTAL.search(pie)
    if postal:
        postal = re.sub(r"\s+", " ", postal.group(1)).strip()
    return {"url": BIO, "nombre": nombre, "foto_url": foto,
            "contacto": {"url": FORTALEZA + "/", "telefonos": tels, "correos": correos, "direccion": postal}}


def nga(slug):
    url = NGA + slug + "/"
    h = bajar(url)
    k = h.find("hero-post__img-container")
    m = re.search(r'(?is)<img[^>]+src="(https://www\.nga\.org/wp-content/uploads/[^"]+)"', h[k:k + 1500]) if k >= 0 else None
    nombre = re.search(r'(?is)<h1[^>]*>(.*?)</h1>', h)
    periodo = re.search(r'(?is)<label class="label">Terms</label>(.*?)</li>', h)
    return {"url": url, "nombre": re.sub(r"^Gov\.\s*", "", plano(nombre.group(1))) if nombre else None,
            "periodo": plano(periodo.group(1)) if periodo else None, "foto_url": urllib.parse.unquote(html.unescape(m.group(1))) if m else None}


def ruta_foto(nombre, sha, ext):
    slug = re.sub(r"[^a-z0-9]+", "-", doblar(nombre)).strip("-")
    return f"personas/gobernantes/{slug}-{sha[:8]}.{ext}"


def main():
    args = sys.argv[1:]
    D, _ = leer_datos()
    govs = {g["id"]: g for g in D["governors"]}
    actual = next((g for g in D["governors"] if not g.get("end")), None)
    hoy = datetime.date.today().isoformat()
    out, errores, avisos, contacto = [], [], [], None
    leidos = {}
    pedidos = ([(actual["id"], "fortaleza", None)] if actual else []) + [(i, "nga", s) for i, s in PERFIL_NGA.items() if i in govs]
    for gid, fuente, slug in pedidos:
        g = govs[gid]
        try:
            if fuente == "fortaleza":
                p = fortaleza()
                contacto = p.pop("contacto")
                if not p["nombre"] or doblar(persona(g["name"])).split()[-1] not in doblar(p["nombre"]):
                    avisos.append(f"Revisar: La Fortaleza nombra a «{p['nombre']}» como gobernante; la base, a {g['name']}")
            else:
                p = leidos.get(slug) or nga(slug)
                leidos[slug] = p
            p = {"id": gid, "persona": persona(g["name"]), "fuente": fuente, **{k: v for k, v in p.items() if k != "foto"}}
            if p["foto_url"]:
                b, tipo = bajar(p["foto_url"], binario=True)
                tipo = tipo.split(";")[0].strip().lower()
                ext = TIPOS.get(tipo) or p["foto_url"].rsplit(".", 1)[-1].lower()
                p["foto"] = {"sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "tipo": tipo, "ext": ext}
            else:
                avisos.append(f"Revisar: no se encontró la foto de {p['persona']} en {p['url']}")
            out.append(p)
            print(f"✓ {p['persona']} ({fuente}): foto {'sí' if p.get('foto') else 'no'}")
        except Exception as e:
            errores.append({"id": gid, "fuente": fuente, "error": str(e)[:200]})
            print(f"✗ {gid} ({fuente}): {e}")
        time.sleep(1)
    if not out:
        print("Aviso: ninguna fuente respondió; se dejan los archivos anteriores")
        sys.exit(1)
    try:
        prev = json.loads(SALIDA.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prev = {"gobernantes": [], "contacto": None}
    # Lo que no respondió hoy se conserva como estaba
    vino = {p["id"] for p in out}
    out += [p for p in prev.get("gobernantes", []) if p["id"] not in vino and p["id"] in govs]
    out.sort(key=lambda p: govs[p["id"]]["start"])
    if contacto is None:
        contacto = prev.get("contacto")
    elif prev.get("contacto") and [contacto[k] for k in ("telefonos", "correos", "direccion")] != [prev["contacto"][k] for k in ("telefonos", "correos", "direccion")]:
        print(f"Contacto de La Fortaleza cambió: {contacto}")

    try:
        prev_fotos = json.loads(FOTOS.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        prev_fotos = {"documentos": []}
    guardadas = {d["persona"]: d for d in prev_fotos["documentos"]}
    docs = list(prev_fotos["documentos"])
    for p in out:
        if not p.get("foto"):
            continue
        f, g = p["foto"], guardadas.get(p["persona"])
        if g:
            if g["url"] != p["foto_url"] or g["sha256"] != f["sha256"]:
                avisos.append(f"Revisar: la foto de {p['persona']} cambió en {p['url']} ({p['foto_url']}); se conserva la guardada")
            continue
        d = {"persona": p["persona"], "cuerpo": "governor", "tipo": "photo", "url": p["foto_url"],
             "archivo": p["foto_url"].rsplit("/", 1)[-1], "ruta": ruta_foto(p["persona"], f["sha256"], f["ext"]),
             "sha256": f["sha256"], "bytes": f["bytes"], "perfil": p["url"]}
        docs.append(d)
        guardadas[p["persona"]] = d

    clave = lambda L, c: json.dumps([[(x["id"], x["url"], x.get("nombre"), x.get("periodo"), x["foto_url"]) for x in L], c and [c[k] for k in ("telefonos", "correos", "direccion")]])
    if clave(prev.get("gobernantes", []), prev.get("contacto")) == clave(out, contacto) and not errores and prev.get("consultado"):
        hoy = prev["consultado"]
    # El contacto lleva su propia fecha: la de la última vez que cambió (o se leyó por primera vez)
    if contacto and prev.get("contacto") and [contacto[k] for k in ("telefonos", "correos", "direccion")] == [prev["contacto"][k] for k in ("telefonos", "correos", "direccion")]:
        contacto["consultado"] = prev["contacto"].get("consultado", hoy)
    elif contacto and not contacto.get("consultado"):
        contacto["consultado"] = hoy
    SALIDA.write_text(json.dumps({
        "fuente": "La Fortaleza (fortaleza.pr.gov) para quien gobierna hoy; perfil de cada exgobernador en la Asociación Nacional de Gobernadores (nga.org)",
        "consultado": hoy,
        "nota": "Datos tal como los publica cada página. El contacto es el de la Oficina del Gobernador en funciones (pie de fortaleza.pr.gov). "
                "Las fechas de cada periodo de la base no se cambian aquí: «periodo» es solo lo que publica la NGA.",
        "gobernantes": out, "contacto": contacto, "errores": errores, "avisos": avisos}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if docs != prev_fotos["documentos"] or not FOTOS.exists():
        FOTOS.write_text(json.dumps({
            "fuente": "Foto de quien gobierna hoy en La Fortaleza (fortaleza.pr.gov); retrato de cada exgobernador en su perfil de la Asociación Nacional de Gobernadores (nga.org)",
            "consultado": hoy,
            "nota": "Una fila por persona (Pedro Pierluisi tiene una sola foto para sus dos periodos). Una foto guardada no se reemplaza: si la fuente cambia de foto, se informa para revisarla.",
            "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for a in avisos:
        print(a)
    print(f"{len(out)} gobernantes, {len(errores)} con error, {len(docs) - len(prev_fotos['documentos'])} fotos nuevas")
    if "--aplicar" in args:
        aplicar()


def aplicar():
    D, punto = leer_datos()
    C = json.loads(SALIDA.read_text(encoding="utf-8"))
    F = json.loads(FOTOS.read_text(encoding="utf-8")) if FOTOS.exists() else {"documentos": []}
    fotos = {d["persona"]: d for d in F["documentos"] if d["cuerpo"] == "governor"}
    por = {p["id"]: p for p in C["gobernantes"]}
    n = 0
    for g in D["governors"]:
        p = por.get(g["id"])
        if not p:
            continue
        g["url"] = p["url"]
        f = fotos.get(p["persona"])
        if f:
            g["foto"] = {"r": f["ruta"], "u": f["url"], "p": f["perfil"]}
        ct = C.get("contacto")
        if not g.get("end") and p["fuente"] == "fortaleza" and ct and (ct["telefonos"] or ct["correos"]):
            g["contacto"] = {"tel": [{"n": t} for t in ct["telefonos"]], "mail": ct["correos"], "dir": ct.get("direccion"), "u": ct["url"], "d": ct["consultado"]}
        else:
            g.pop("contacto", None)
        n += 1
    escribir_datos(D, punto)
    print(f"data/data.js: perfil de {n} gobernantes, {len(fotos)} fotos")


if __name__ == "__main__":
    if sys.argv[1:] == ["--solo-aplicar"]:
        aplicar()
    else:
        main()
