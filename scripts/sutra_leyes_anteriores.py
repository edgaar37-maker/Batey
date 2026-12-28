#!/usr/bin/env python3
"""Lee de SUTRA las leyes de los cuatrienios anteriores (1993 a 2024) y el documento oficial de cada una.

Corre en GitHub Actions (.github/workflows/leyes-anteriores.yml): SUTRA no responde desde la nube
de Claude, pero sí desde GitHub. Solo usa la biblioteca estándar. Las leyes del cuatrienio actual
las lleva scripts/sutra_leyes.py; estas ya no cambian, así que no entran en la revisión diaria.

  1. Listado: https://sutra.oslpr.org/prontuarios/leyes-aprobadas?cuatrienio=<año> (todas sus páginas)
     → número, medida, fechas y título literales.
  2. Ficha de cada ley (/prontuarios/leyes-aprobadas/<id>): el documento del trámite «Ley Núm. …» (PDF
     o Word; si el trámite no lo trae, el de la sección «Ley»), la versión en inglés si la hay y los
     eventos de votación final, con su texto literal y el enlace de su documento.
  3. Baja el documento de la ley y guarda su SHA-256 (la copia exacta en R2 la hace documentos.yml).

Es incremental: una ficha ya leída o un documento ya inventariado no se repite, y una huella guardada
nunca se cambia. Lo que falle se anota y se intenta otra vez en la próxima corrida.

Salidas (una ley por línea):
  data/fuentes/leyes-1993-2024-sutra.json
  data/fuentes/documentos-leyes-1993-2024.json

Uso: python3 scripts/sutra_leyes_anteriores.py [--minutos N] [--sin-documentos] [--cuatrienio AAAA]
"""
import argparse, datetime, hashlib, html, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
LEYES = RAIZ / "data/fuentes/leyes-1993-2024-sutra.json"
DOCS = RAIZ / "data/fuentes/documentos-leyes-1993-2024.json"
BASE = "https://sutra.oslpr.org"
LISTADO = BASE + "/prontuarios/leyes-aprobadas"
CUATRIENIOS = [1993, 1997, 2001, 2005, 2009, 2013, 2017, 2021]
EXT = {"pdf": b"%PDF", "docx": b"PK\x03\x04", "doc": b""}


def bajar(url, veces=4):
    """Descarga con reintentos; un 404 no se reintenta."""
    for i in range(1, veces + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"})
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read()
        except Exception as e:
            if i == veces or getattr(e, "code", None) == 404:
                raise
            time.sleep(4 * i)


def limpio(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", (s or "").replace("<!-- -->", "")))).strip()


def iso(mdy):
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", mdy or "")
    return f"{m[3]}-{m[1]}-{m[2]}" if m else None


def direccion(href):
    """URL completa y codificada (las rutas de SUTRA llevan espacios, llaves y acentos)."""
    p = html.unescape(href)
    return BASE + urllib.parse.quote(p, safe="/~()',;:@&=+$!*") if p.startswith("/") else p


MEDIDAS = {"PC": ("P. de la C.", "house"), "PS": ("P. del S.", "senate"), "RCC": ("R. C. de la C.", "house"), "RCS": ("R. C. del S.", "senate")}


def medida(cod):
    """PC0267 → («P. de la C. 267», house). Un código desconocido queda literal, sin cuerpo."""
    m = re.fullmatch(r"([A-Z]+)(\d+)", cod or "")
    if not m or m[1] not in MEDIDAS:
        return cod or None, None
    return f"{MEDIDAS[m[1]][0]} {int(m[2])}", MEDIDAS[m[1]][1]


def filas(h, cuatrienio):
    """Cada ley de una página del listado: (lista, avisos)."""
    out, avisos = [], []
    for m in re.finditer(r'<a href="/prontuarios/leyes-aprobadas/(\d+)">(.*?)</a>', h, re.S):
        sid, it = int(m[1]), m[2].replace("<!-- -->", "")
        cab = limpio((re.search(r"<h1[^>]*>(.*?)</h1>", it, re.S) or [None, ""])[1])
        cod = re.search(r"<h2[^>]*>[^<]*\(\s*([^)<]*?)\s*\)\s*</h2>", it)
        ps = re.findall(r"<p[^>]*>(.*?)</p>", it, re.S)
        dato = lambda et: next((limpio(p.split("</strong>", 1)[1]) for p in ps if et in p and "</strong>" in p), "")
        firma = iso(dato("Fecha de Firma"))
        n = re.fullmatch(r"Ley (\d+-\d{4})", cab)
        viejo = re.fullmatch(r"Ley N[úu]m\.? (\d+) de .*?(\d{4})", cab)
        ley = n[1] if n else f"{viejo[1]}-{viejo[2]}" if viejo else None
        if not ley:
            avisos.append(f"ficha {sid}: el número de ley no se pudo leer («{cab}»)")
            continue
        med, origen = medida(cod[1] if cod else None)
        out.append({"ley": ley, "sutra": sid, "cuatrienio": cuatrienio, "medida": med, "origen": origen, "firma": firma,
                    "efectividad": iso(dato("Fecha de Efectividad")),
                    "titulo": next((limpio(p) for p in ps if "<strong" not in p), "")})
    return out, avisos


def listado(cuatrienio):
    todas, avisos, n = [], [], 1
    while n <= 60:
        h = bajar(f"{LISTADO}?cuatrienio={cuatrienio}&per_page=50&page={n}").decode("utf-8", "replace")
        en_pagina = len(set(re.findall(r'href="/prontuarios/leyes-aprobadas/(\d+)"', h)))
        f, a = filas(h, cuatrienio)
        todas += f
        avisos += a
        if en_pagina < 50:
            break
        n += 1
    return todas, avisos


def ficha(h):
    """De la ficha de una ley: el documento de la ley, la versión en inglés y las votaciones finales."""
    pares = [(limpio(dt), dd) for dt, dd in re.findall(r"<dt[^>]*>(.*?)</dt>\s*<dd[^>]*>(.*?)</dd>", h, re.S)]
    if not any(re.fullmatch(r"\d{2}/\d{2}/\d{4}", dt) for dt, _ in pares):
        raise ValueError("la ficha no muestra sus trámites")
    enlaces = lambda dd: [x for x in re.findall(r'href="(/SutraFilesGen/[^"]+)"', dd) if re.search(r"\.(pdf|docx?)$", html.unescape(x), re.I)]
    doc = ingles = None
    votos = []
    for dt, dd in pares:
        t, hs, f = limpio(dd), enlaces(dd), iso(dt)
        if f and re.match(r"Ley N", t) and hs:
            doc = doc or {"u": direccion(hs[0]), "f": f, "de": "tramite"}
        elif dt.startswith("Act") and hs:
            ingles = ingles or direccion(hs[0])
        if f and re.search(r"Votaci[óo]n Final|concurre con enmiendas|Informe de Conferencia", t) and re.search(r"\d+\s*-\s*\d*|Votaci[óo]n Final|concurre", t):
            votos.append({"f": f, "t": t[:200], **({"u": direccion(hs[0])} if hs else {})})
    if not doc:
        for dt, dd in pares:
            if dt == "Ley" and enlaces(dd):
                doc = {"u": direccion(enlaces(dd)[0]), "f": None, "de": "seccion"}
                break
    return {"documento": doc, "ingles": ingles, "votos": votos}


def guardar(datos, inv):
    for ruta, d, k in ((LEYES, datos, "leyes"), (DOCS, inv, "documentos")):
        cab = {x: v for x, v in d.items() if x != k}
        txt = json.dumps(cab, ensure_ascii=False, indent=1)[:-2] + f',\n "{k}": [\n' + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in d[k]) + "\n]}\n"
        json.loads(txt)
        ruta.write_text(txt, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--minutos", type=float, default=300)
    ap.add_argument("--sin-documentos", action="store_true")
    ap.add_argument("--cuatrienio", type=int)
    a = ap.parse_args()
    fin = time.time() + a.minutos * 60
    hoy = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    datos = json.loads(LEYES.read_text("utf-8")) if LEYES.exists() else {"leyes": []}
    inv = json.loads(DOCS.read_text("utf-8")) if DOCS.exists() else {"documentos": []}
    prev = {l["sutra"]: l for l in datos["leyes"]}
    avisos = []

    for c in [a.cuatrienio] if a.cuatrienio else CUATRIENIOS:
        L, av = listado(c)
        avisos += av
        if not L:
            print(f"✗ {c}: el listado vino vacío; no se escribe nada")
            return 1
        for l in L:
            # Lo leído de la ficha se conserva; lo del listado se pone al día
            prev[l["sutra"]] = {**prev.get(l["sutra"], {}), **l}
        print(f"{c}: {len(L)} leyes en el listado", flush=True)

    num = lambda l: (int(l["ley"].split("-")[1]), int(l["ley"].split("-")[0]), l["sutra"])
    orden = sorted(prev.values(), key=num)
    datos = {"fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico", "listado": LISTADO, "consultado": hoy,
             "nota": "Títulos y eventos literales de SUTRA; fechas convertidas a AAAA-MM-DD. «documento» es el del trámite «Ley Núm.» de la ficha; «ingles», la versión en inglés que enlaza SUTRA; «votos», los eventos de votación final con su texto literal.",
             "total": len(orden), "leyes": orden}
    inv = {"fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico", "consultado": hoy,
           "nota": "Documento oficial de cada ley de 1993 a 2024 (PDF o Word, tal como lo publica SUTRA), con su huella SHA-256.",
           "documentos": inv["documentos"]}
    guardar(datos, inv)

    con_doc = {d["sutra_id"] for d in inv["documentos"]}
    rutas = {d["ruta"] for d in inv["documentos"]}

    def una(l):
        """Lee la ficha (si falta) y baja el documento (si falta). Devuelve (ley, entrada o None, aviso o None)."""
        if time.time() > fin:
            return l, None, "tiempo"
        if "votos" not in l:
            try:
                l.update(ficha(bajar(f"{LISTADO}/{l['sutra']}").decode("utf-8", "replace")))
            except Exception as e:
                return l, None, f"Ley {l['ley']} (ficha {l['sutra']}): {e}"
        d = l.get("documento")
        if a.sin_documentos or not d or l["sutra"] in con_doc:
            return l, None, None
        try:
            b = bajar(d["u"])
        except Exception as e:
            return l, None, f"Ley {l['ley']}: {d['u']}: {e}"
        nombre = urllib.parse.unquote(d["u"])
        ext = nombre.rsplit(".", 1)[1].lower()
        # El contenido manda sobre la extensión: algunos .doc son en realidad RTF, PDF o .docx
        if b[:1024].lstrip()[:15].lower().startswith((b"<!doctype", b"<html")) or not b:
            return l, None, f"Ley {l['ley']}: la fuente no entregó un documento: {d['u']}"
        if b"%PDF" in b[:1024]:
            ext = "pdf"
        elif ext == "pdf":
            return l, None, f"Ley {l['ley']}: el archivo .pdf no es un PDF: {d['u']}"
        partes = [p for p in nombre.split("/") if p]
        archivo = next((p.strip() for p in partes[2:] if re.search(r"\.(pdf|docx?)$", p.strip(), re.I)), partes[-1])
        n, y = l["ley"].split("-")
        return l, {"ley": l["ley"], "sutra_id": l["sutra"], "ficha": f"{LISTADO}/{l['sutra']}", "medida": l["medida"], "fecha": d["f"] or l["firma"],
                   "tipo": "law", "url": d["u"], "archivo": archivo, "ruta": f"leyes/{y}/{int(n):03d}-{l['sutra']}.{ext}",
                   "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)}, None

    falta = [l for l in orden if "votos" not in l or (not a.sin_documentos and l.get("documento") and l["sutra"] not in con_doc)]
    print(f"{len(falta)} leyes por leer", flush=True)
    cortadas = 0
    # Por tandas, para guardar lo leído aunque la corrida se corte
    for i in range(0, len(falta), 400):
        with ThreadPoolExecutor(4) as ex:
            for l, e, av in ex.map(una, falta[i:i + 400]):
                if av == "tiempo":
                    cortadas += 1
                elif av:
                    avisos.append(av)
                if e and e["ruta"] not in rutas:
                    rutas.add(e["ruta"])
                    inv["documentos"].append(e)
        inv["documentos"].sort(key=lambda d: d["ruta"])
        guardar(datos, inv)
        print(f"  {min(i + 400, len(falta))}/{len(falta)} · {len(inv['documentos'])} documentos · {len(avisos)} avisos", flush=True)
        if cortadas:
            break

    sin = [l["ley"] for l in orden if "votos" in l and not l.get("documento")]
    ext = {}
    for d in inv["documentos"]:
        x = ext.setdefault(d["ruta"].rsplit(".", 1)[1], [0, 0])
        x[0] += 1
        x[1] += d["bytes"]
    print(f"\n{len(orden)} leyes; {sum('votos' in l for l in orden)} fichas leídas; {len(inv['documentos'])} documentos: "
          + ", ".join(f"{k} {v[0]} ({v[1] / 1e6:,.0f} MB)" for k, v in sorted(ext.items())))
    print(f"Sin documento en SUTRA: {len(sin)}: {', '.join(sin[:60])}")
    print(f"Avisos: {len(avisos)}")
    for x in avisos[:200]:
        print("  ·", x)
    if cortadas:
        print("Se acabó el tiempo: falta otra corrida.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
