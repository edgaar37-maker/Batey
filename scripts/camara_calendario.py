#!/usr/bin/env python3
"""Calendario de la Cámara de Representantes: vistas, sesiones y reuniones, y el PDF de cada
Calendario de Órdenes Especiales del Día.

Corre en GitHub Actions (.github/workflows/actualizar-fuentes.yml), todos los días igual. La nube
de Claude no alcanza camara.pr.gov; GitHub sí. Solo usa la biblioteca estándar.

Qué lee (camara.pr.gov es WordPress):
  1. Eventos: la API pública del sitio (https://www.camara.pr.gov/wp-json/wp/v2/class) lista todos
     los eventos del calendario con su tipo (wcs-type: Vista Pública, Reunión Ejecutiva, Sesión
     Ordinaria…), su lugar (wcs-room) y su comisión (wcs-instructor). La fecha, la hora y los
     representantes salen de la página oficial de cada evento (/evento-detalle/?event_id=N), que
     es también su fuente.
       · se leen los eventos nuevos, los que el sitio modificó y los de hoy en adelante (y de los
         últimos 2 días), porque la Cámara los cambia;
       · uno que desaparece del listado queda como «retirado», no se borra.
  2. Calendario de Órdenes Especiales del Día (/calendario-de-ordenes-especiales/): cada PDF nuevo
     se descarga, se calcula su SHA-256 y se añade a data/fuentes/documentos-calendario-camara.json;
     documentos.yml sube la copia exacta a R2 al fusionar. Para no llenar el almacenamiento con el
     archivo viejo, solo se copian los de los últimos DIAS_PDF días (y todos los nuevos desde
     entonces). Un PDF ya guardado nunca se reemplaza.

Las medidas salen del título del evento («PC1533,PC1306» → P. de la C. 1533 y 1306), con los
mismos prefijos de SUTRA (scripts/sutra_medidas_senado.py); nunca se adivina un número.

Escribe data/fuentes/calendario-camara.json y el inventario de documentos; si nada cambió, los
archivos quedan idénticos. Resumen en data/fuentes/.actualizacion/camara-calendario.json.

Uso: python3 scripts/camara_calendario.py [--sin-pdf] [--todos]
  --sin-pdf  no descarga PDF (para probar)
  --todos    vuelve a leer la página de todos los eventos
Sale con 1 si la Cámara no respondió o una página vino con otro formato; entonces no escribe nada.
"""
import datetime, hashlib, html, json, os, re, sys, time, unicodedata, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root = Path(__file__).resolve().parent.parent
FUENTES = Path(os.environ.get("FUENTES_DIR") or root / "data/fuentes")
EVENTOS = FUENTES / "calendario-camara.json"
DOCS = FUENTES / "documentos-calendario-camara.json"
TMP = FUENTES / ".actualizacion"
BASE = "https://www.camara.pr.gov"
API = BASE + "/wp-json/wp/v2/"
DETALLE = BASE + "/evento-detalle/?event_id={}"
ORDENES = BASE + "/calendario-de-ordenes-especiales/"
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
DIAS_PDF = 45
args = sys.argv[1:]
SIN_PDF, TODOS = "--sin-pdf" in args, "--todos" in args
MESES = {m: i + 1 for i, m in enumerate(["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"])}
MESES_LARGOS = {m: i + 1 for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
                                                 "septiembre", "octubre", "noviembre", "diciembre"])}
PREFIJOS = {"PC": "P. de la C.", "RC": "R. de la C.", "RCC": "R. C. de la C.", "RKC": "R. Conc. de la C.",
            "PS": "P. del S.", "RS": "R. del S.", "RCS": "R. C. del S.", "RKS": "R. Conc. del S."}


def pedir(url, binario=False, intentos=3):
    for k in range(intentos):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                b = r.read()
                return (b, r.headers) if binario else (b.decode("utf-8", "replace"), r.headers)
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if k == intentos - 1:
                raise
            time.sleep(3 * (k + 1))


def texto(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def fold(s):
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", fold(s)).strip("-")[:90]


def listado():
    """Todos los eventos de la API: {id: {id, titulo, modificado, tipo, lugar, comision}}."""
    nombres = {}
    for tax in ("wcs-type", "wcs-room", "wcs-instructor"):
        nombres[tax], p = {}, 1
        while True:
            t, h = pedir(f"{API}{tax}?per_page=100&page={p}&_fields=id,name")
            for x in json.loads(t):
                nombres[tax][x["id"]] = texto(x["name"])
            if p >= int(h.get("X-WP-TotalPages") or 1):
                break
            p += 1
    out, p = {}, 1
    while True:
        t, h = pedir(f"{API}class?per_page=100&page={p}&orderby=id&order=asc&_fields=id,modified,title,wcs-type,wcs-room,wcs-instructor")
        for x in json.loads(t):
            nom = lambda tax: ", ".join(nombres[tax][i] for i in x.get(tax) or [] if i in nombres[tax]) or None
            out[x["id"]] = {"id": x["id"], "titulo": texto(x["title"]["rendered"]), "modificado": x["modified"],
                            "tipo": nom("wcs-type"), "lugar": nom("wcs-room"), "comision": nom("wcs-instructor")}
        total = int(h.get("X-WP-TotalPages") or 1)
        if p >= total:
            break
        p += 1
    if not out:
        raise ValueError("la API de eventos no devolvió ninguno")
    return out


def fecha_larga(s):
    """«Viernes, 4 de Dic de 2026» → 2026-12-04."""
    m = re.search(r"(\d{1,2}) de ([A-Za-zé]+)\.? de (\d{4})", s or "")
    mes = m and (MESES.get(fold(m.group(2))[:3]) if len(m.group(2)) <= 4 else MESES_LARGOS.get(fold(m.group(2))))
    return m and mes and f"{m.group(3)}-{mes:02d}-{int(m.group(1)):02d}"


def hora(s):
    m = re.fullmatch(r"(\d{1,2}):(\d{2})\s*([AP])\.?\s*M\.?", (s or "").strip(), re.I)
    if not m:
        return None
    h = int(m.group(1)) % 12 + (12 if m.group(3).upper() == "P" else 0)
    return f"{h:02d}:{m.group(2)}"


def detalle(eid):
    """Fecha, hora y representantes de la página oficial del evento."""
    h, _ = pedir(DETALLE.format(eid))
    i = h.find('class="smo-event-detail"')
    if i < 0:
        raise ValueError(f"evento {eid}: la página cambió de formato")
    bloque = h[i:h.find("</main>", i) if "</main>" in h[i:] else i + 60000]
    filas = [texto(x) for x in re.findall(r'class="smo-event-meta-row">(.*?)</div>', bloque, flags=re.S)]
    f = next((fecha_larga(x) for x in filas if fecha_larga(x)), None)
    if not f:
        raise ValueError(f"evento {eid}: sin fecha")
    reps = [texto(x) for x in re.findall(r'class="smo-event-rep-name">(.*?)</span>', bloque, flags=re.S)]
    return {"fecha": f, "hora": next((hora(x) for x in filas if hora(x)), None),
            "tipo_pagina": texto((re.search(r'class="smo-event-detail-type">(.*?)</span>', bloque, flags=re.S) or [None, ""])[1]) or None,
            "representantes": reps}


def medidas(titulo):
    out = []
    for p, n in re.findall(r"\b(RCC|RKC|RCS|RKS|PC|RC|PS|RS)\s*-?\s*(\d{1,4})\b", titulo.upper()):
        c = f"{PREFIJOS[p]} {int(n)}"
        if c not in out:
            out.append(c)
    return out


def evento(api, d, estado="programado"):
    med = medidas(api["titulo"])
    tit = (api["tipo"] or d.get("tipo_pagina") or "Evento") + ", " + (" y ".join(med) if med else api["titulo"])
    return {"id": api["id"], "url": DETALLE.format(api["id"]), "fecha": d["fecha"], "hora": d["hora"], "sesion": None,
            "titulo": tit, "categoria": api["tipo"] or d.get("tipo_pagina"), "comision": api["comision"], "lugar": api["lugar"],
            "encargado": None,
            "descripcion": ("Representantes: " + ", ".join(d["representantes"]) + ".") if d["representantes"] else None,
            "medidas": med, "titulo_sitio": api["titulo"], "modificado": api["modificado"], "estado": estado}


def documentos(previo, resumen):
    """Calendarios de Órdenes Especiales nuevos (PDF), con su huella."""
    h, _ = pedir(ORDENES)
    items = re.findall(r'<div class="recurso-item"\s+data-name="([^"]*)"\s+data-date="([^"]*)"\s+data-size="(\d*)".*?'
                       r'<h3 class="recurso-title">(.*?)</h3>.*?href="([^"]*recursos_download=(\d+)[^"]*)"', h, flags=re.S)
    if not items and "recurso-item" in h:
        raise ValueError("el listado de Órdenes Especiales cambió de formato")
    ya = {d["url"] for d in previo}
    corte = (datetime.date.today() - datetime.timedelta(days=DIAS_PDF)).isoformat()
    nuevos = []
    for _, fecha_sitio, _, titulo, enlace, rid in items:
        titulo = texto(titulo)
        url = f"{BASE}/?recursos_download={rid}"  # el enlace del sitio lleva un código que cambia en cada visita
        f = fecha_larga(titulo) or fecha_sitio[:10]
        if url in ya or f < corte or not titulo.lower().endswith(".pdf"):
            continue
        try:
            b, _ = pedir(html.unescape(enlace), binario=True)
            if not b.startswith(b"%PDF"):
                raise ValueError("no es un PDF")
        except Exception as e:
            resumen["fallas"].append(f"{titulo}: {e}"); continue
        segundo = re.match(r"\s*(II|III|IV)\s", titulo)
        nombre = "Calendario de Órdenes Especiales del Día" + (f" ({segundo.group(1)})" if segundo else "")
        nuevos.append({"camara": "house", "tipo": "special_orders", "fecha": f, "titulo": nombre, "sesion": None,
                       "url": url, "archivo": titulo, "ruta": f"camara/calendario-ordenes/{f[:4]}/{slug(titulo[:-4])}.pdf",
                       "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b), "fecha_sitio": fecha_sitio})
        print(f"  ✓ {f} {titulo} ({len(b):,} bytes)")
    return nuevos


def main():
    TMP.mkdir(parents=True, exist_ok=True)
    previo = json.loads(EVENTOS.read_text(encoding="utf-8")) if EVENTOS.exists() else {"eventos": []}
    pdocs = json.loads(DOCS.read_text(encoding="utf-8"))["documentos"] if DOCS.exists() else []
    resumen = {"nuevos": [], "cambiados": [], "retirados": [], "pdf": [], "fallas": []}
    try:
        api = listado()
    except Exception as e:
        print(f"La Cámara no respondió (API de eventos): {e}")
        return 1
    ya = {e["id"]: e for e in previo["eventos"]}
    hoy = datetime.date.today()
    desde = (hoy - datetime.timedelta(days=2)).isoformat()
    leer = [i for i, a in api.items() if TODOS or i not in ya or ya[i].get("modificado") != a["modificado"]
            or ya[i]["fecha"] >= desde or ya[i].get("estado") == "retirado"]

    def uno(i):
        try:
            return i, detalle(i), None
        except Exception as e:
            return i, None, str(e)

    with ThreadPoolExecutor(4) as ex:
        for i, d, err in ex.map(uno, sorted(leer)):
            if err:
                resumen["fallas"].append(f"evento {i}: {err}"); continue
            e = evento(api[i], d)
            if i not in ya:
                resumen["nuevos"].append(i)
            elif ya[i] != e:
                resumen["cambiados"].append(i)
            ya[i] = e
    for i, e in ya.items():
        if i not in api and e.get("estado") != "retirado":
            ya[i] = {**e, "estado": "retirado"}
            resumen["retirados"].append(i)
    if len(resumen["fallas"]) > max(10, len(leer) // 5):
        print(f"Demasiadas páginas de eventos fallaron ({len(resumen['fallas'])} de {len(leer)}): no se escribe nada")
        for f in resumen["fallas"][:20]:
            print("  ·", f)
        return 1
    eventos = sorted(ya.values(), key=lambda e: (e["fecha"], e["hora"] or "", e["id"]))
    cambio = resumen["nuevos"] or resumen["cambiados"] or resumen["retirados"] or not EVENTOS.exists()
    if cambio:
        EVENTOS.write_text(json.dumps({
            "fuente": "Cámara de Representantes de Puerto Rico — Calendario (camara.pr.gov)",
            "listado": API + "class", "consultado": hoy.isoformat(),
            "nota": "Cada evento es su página oficial (url): fecha, hora y representantes salen de ella; tipo, lugar y comisión, "
                    "de la API pública del sitio. La Cámara los cambia; uno que desaparece del listado queda con estado «retirado». "
                    "medidas sale del título del evento (titulo_sitio, p. ej. «PC1533,PC1306»).",
            "eventos": eventos}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if not SIN_PDF:
        try:
            nuevos = documentos(pdocs, resumen)
        except Exception as e:
            resumen["fallas"].append(f"Órdenes Especiales: {e}"); nuevos = []
        if nuevos or not DOCS.exists():
            todos = sorted(pdocs + nuevos, key=lambda d: (d["fecha"], d["archivo"]))
            DOCS.write_text(json.dumps({
                "fuente": "Cámara de Representantes de Puerto Rico — Calendario de Órdenes Especiales (" + ORDENES + ")",
                "consultado": hoy.isoformat(),
                "nota": f"PDF de cada Calendario de Órdenes Especiales del Día, con su huella SHA-256. url es el enlace estable de "
                        f"descarga del sitio (sin el código de cada visita). Se copian los de los últimos {DIAS_PDF} días al empezar "
                        "y todos los nuevos desde entonces.",
                "documentos": todos}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            resumen["pdf"] = [d["archivo"] for d in nuevos]
    (TMP / "camara-calendario.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")
    prox = [e for e in eventos if e["fecha"] >= hoy.isoformat() and e["estado"] != "retirado"]
    print(f"Cámara: {len(eventos)} eventos ({len(resumen['nuevos'])} nuevos, {len(resumen['cambiados'])} cambiados, "
          f"{len(resumen['retirados'])} retirados; {len(prox)} de hoy en adelante); {len(resumen['pdf'])} PDF nuevos")
    for f in resumen["fallas"][:20]:
        print("  · no se pudo leer", f)
    return 0


if __name__ == "__main__":
    sys.exit(main())
