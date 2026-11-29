#!/usr/bin/env python3
"""Calendario del Senado de Puerto Rico: vistas públicas, sesiones y documentos de cada sesión.

Corre en GitHub Actions (.github/workflows/actualizar-fuentes.yml), todos los días igual. La nube
de Claude no alcanza senado.pr.gov; GitHub sí. Solo usa la biblioteca estándar.

Qué lee (todo es HTML de servidor; el Senado no publica API ni iCal):
  1. Eventos: https://senado.pr.gov/calendariolegislativo?id=N. Cada evento (vista pública,
     sesión, reunión) tiene su página con fecha, hora, sesión, categoría, comisión, lugar,
     senador encargado y descripción. Los números son consecutivos y no hay listado de todos:
       · se sigue desde el último número conocido hasta encontrar FIN seguidos que no existen;
       · se vuelven a leer los eventos de hoy en adelante (y de los últimos 2 días) porque el
         Senado los cambia o los retira; uno que desaparece queda como «retirado», no se borra;
       · se vuelven a probar los números que faltaban cerca del final (a veces se publican tarde).
  2. Documentos de cada sesión, en PDF: «Orden de los Asuntos» (/orden-de-los-asuntos) y
     «Calendario de Órdenes Especiales del Día» (/calendario-ordenes-especiales-del-dia). Cada
     listado muestra las últimas 30 sesiones. Cada PDF nuevo se descarga, se calcula su SHA-256 y
     se añade a data/fuentes/documentos-calendario-senado.json; documentos.yml sube la copia
     exacta a R2 al fusionar. Los de la última semana se vuelven a bajar para comparar su huella:
     un PDF que cambió en la fuente nunca reemplaza al guardado, queda como aviso «cambió (huella
     distinta…)» para revisarlo a mano.

Escribe data/fuentes/calendario-senado.json (eventos) y el inventario de documentos; si nada
cambió, los archivos quedan idénticos. Resumen en data/fuentes/.actualizacion/senado.json.

Uso: python3 scripts/senado_calendario.py [--desde N] [--sin-pdf] [--html DIR]
  --desde N  primer número de evento a revisar si todavía no hay ninguno guardado (por omisión 1)
  --sin-pdf  no descarga PDF (para probar)
  --html DIR lee las páginas de archivos DIR/evento-N.html, DIR/orden.html y DIR/calendario.html
             (para probar sin red)
Sale con 1 si el Senado no respondió o una página vino con otro formato; entonces no escribe nada.
"""
import datetime, hashlib, html, json, os, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root = Path(__file__).resolve().parent.parent
FUENTES = Path(os.environ.get("FUENTES_DIR") or root / "data/fuentes")  # otra carpeta solo para pruebas
EVENTOS = FUENTES / "calendario-senado.json"
DOCS = FUENTES / "documentos-calendario-senado.json"
TMP = FUENTES / ".actualizacion"
BASE = "https://senado.pr.gov"
EVENTO = BASE + "/calendariolegislativo?id={}"
LISTADOS = {
    "agenda": ("Orden de los Asuntos", BASE + "/orden-de-los-asuntos", "orden"),
    "special_orders": ("Calendario de Órdenes Especiales del Día", BASE + "/calendario-ordenes-especiales-del-dia", "calendario"),
}
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
FIN = 25          # números seguidos que no existen antes de detenerse
HUECOS = 60       # cuántos números hacia atrás desde el último se vuelven a probar si faltaban
args = sys.argv[1:]
DESDE = int(args[args.index("--desde") + 1]) if "--desde" in args else 1
SIN_PDF = "--sin-pdf" in args
HTML_DIR = Path(args[args.index("--html") + 1]) if "--html" in args else None
NO_EXISTE = "El evento del calendario legislativo seleccionado no existe"
MESES = {m: i for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
                                     "septiembre", "octubre", "noviembre", "diciembre"], 1)}
HOY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).date()  # Puerto Rico no cambia de hora


class Formato(Exception):
    """La página respondió pero no tiene la forma conocida: no se adivina nada."""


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


def pagina(url, local):
    if HTML_DIR:
        p = HTML_DIR / local
        return p.read_text(encoding="utf-8") if p.exists() else f"<main>{NO_EXISTE}</main>"
    return bajar(url).decode("utf-8", "replace")


def limpio(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def fecha_iso(s):
    """«Lunes, 30 de noviembre de 2026» → 2026-11-30 (también «del 2026»)."""
    m = re.search(r"(\d{1,2}) de (\w+) del? (\d{4})", limpio(s).lower())
    if not m or m.group(2) not in MESES:
        return None
    return datetime.date(int(m.group(3)), MESES[m.group(2)], int(m.group(1))).isoformat()


def hora24(s):
    m = re.fullmatch(r"(\d{1,2}):(\d{2})\s*([AP])\.?\s*M\.?", limpio(s).upper())
    if not m:
        return None
    h = int(m.group(1)) % 12 + (12 if m.group(3) == "P" else 0)
    return f"{h:02d}:{m.group(2)}"


# Nombre de la medida en el título del evento → código de SUTRA como lo guarda la base
MEDIDAS = [
    (r"Resoluci[oó]n Conjunta del Senado", "R. C. del S."), (r"Resoluci[oó]n Conjunta de la C[aá]mara", "R. C. de la C."),
    (r"Resoluci[oó]n Concurrente del Senado", "R. Conc. del S."), (r"Resoluci[oó]n Concurrente de la C[aá]mara", "R. Conc. de la C."),
    (r"Resoluci[oó]n del Senado", "R. del S."), (r"Resoluci[oó]n de la C[aá]mara", "R. de la C."),
    (r"Proyecto del Senado", "P. del S."), (r"Proyecto de la C[aá]mara", "P. de la C."),
]


def medidas(texto):
    out = []
    for patron, corto in MEDIDAS:
        for m in re.finditer(patron + r"\s+(?:N[uú]m\.?\s*)?(\d{1,4})\b", texto, re.I):
            c = f"{corto} {int(m.group(1))}"
            if c not in out:
                out.append(c)
    return out


def titulo_crudo(nombre):
    return limpio(nombre[-1])


def evento(n, h):
    """Lee la página de un evento. None si el Senado dice que no existe."""
    if NO_EXISTE in h:
        return None
    m = re.search(r'class="module calendario_legislativo_page[^"]*"(.*?)(?:Senadores Relacionados|</main>)', h, re.S)
    if not m:
        raise Formato(f"evento {n}: la página no tiene la forma conocida")
    b = m.group(1)
    g = lambda cls: (re.search(rf'class="{cls}">(.*?)</div>', b, re.S) or [None, None])[1]
    cajas = {limpio(t): limpio(v) for t, v in re.findall(r'class="c-tit">(.*?)</div>\s*<div class="c-body">(.*?)</div>', b, re.S)}
    nombre = re.split(r"<br\s*/?>", g("sesionName") or "", maxsplit=1)
    fecha, hora = fecha_iso(g("fecha") or ""), hora24(g("hora") or "")
    if not fecha or "Categoría" not in cajas or not titulo_crudo(nombre):
        raise Formato(f"evento {n}: sin fecha o sin categoría ({limpio(g('fecha'))!r})")
    titulo = limpio(nombre[1] if len(nombre) > 1 else nombre[0])
    desc = cajas.get("Descripción") or None
    return {
        "id": n, "url": EVENTO.format(n), "fecha": fecha, "hora": hora,
        "sesion": (limpio(nombre[0]) or None) if len(nombre) > 1 else None,
        "titulo": titulo, "categoria": cajas.get("Categoría") or None, "comision": cajas.get("Comisión") or None,
        "lugar": cajas.get("Lugar") or None,
        "encargado": None if cajas.get("Senador Encargado") in (None, "", "No asignado") else cajas["Senador Encargado"],
        "descripcion": desc, "medidas": medidas(titulo + " " + (desc or "")[:200]),
    }


def leer_eventos(previos, resumen):
    por_id = {e["id"]: e for e in previos}
    ultimo = max(por_id, default=DESDE - 1)
    ayer = (HOY - datetime.timedelta(days=2)).isoformat()
    revisar = {e["id"] for e in previos if e["fecha"] >= ayer}  # lo que viene se vuelve a leer
    revisar |= {i for i in range(max(DESDE, ultimo - HUECOS), ultimo) if i not in por_id}  # huecos recientes
    leidos = {}

    def leer(i):
        return i, evento(i, pagina(EVENTO.format(i), f"evento-{i}.html"))

    with ThreadPoolExecutor(4) as ex:
        for i, e in ex.map(leer, sorted(revisar)):
            leidos[i] = e
    # Hacia adelante, de a 10, hasta FIN seguidos que no existen
    i, vacios = ultimo + 1, 0
    with ThreadPoolExecutor(4) as ex:
        while vacios < FIN:
            for j, e in ex.map(leer, range(i, i + 10)):
                leidos[j] = e
                vacios = 0 if e else vacios + 1
            i += 10
    nuevos, cambiados, retirados = [], [], []
    for j, e in sorted(leidos.items()):
        a = por_id.get(j)
        if e is None:
            if a and a.get("estado") != "retirado" and a["fecha"] >= HOY.isoformat():
                por_id[j] = {**a, "estado": "retirado"}
                retirados.append(j)
            continue
        if not a:
            nuevos.append(j)
        elif {k: v for k, v in a.items() if k != "estado"} != e or a.get("estado"):
            cambiados.append(j)
        por_id[j] = e
    resumen.update({"eventos_nuevos": nuevos, "eventos_cambiados": cambiados, "eventos_retirados": retirados})
    return sorted(por_id.values(), key=lambda e: e["id"])


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"-{2,}", "-", re.sub(r"[^a-z0-9.]+", "-", s)).strip("-.")


def leer_listado(tipo):
    titulo, url, local = LISTADOS[tipo]
    h = pagina(url, local + ".html")
    filas = re.findall(r"""<tr>\s*<td>\s*<a href=["']([^"']+\.pdf)["'][^>]*>(.*?)</a>\s*</td>\s*<td>(.*?)</td>\s*<td>(.*?)</td>""", h, re.S | re.I)
    if not filas:
        raise Formato(f"{titulo}: el listado no tiene filas con PDF")
    out = []
    for href, fecha, col2, sesion in filas:
        u = urllib.parse.urlsplit(urllib.parse.urljoin(BASE + "/", html.unescape(href.strip())))
        pdf = urllib.parse.urlunsplit(("https", "senado.pr.gov", urllib.parse.quote(urllib.parse.unquote(u.path)), u.query, ""))
        iso = fecha_iso(fecha)
        if not iso:
            raise Formato(f"{titulo}: fecha no válida {limpio(fecha)!r}")
        nombre = urllib.parse.unquote(u.path).rsplit("/", 1)[1]
        out.append({"camara": "senate", "tipo": tipo, "fecha": iso, "titulo": limpio(col2) if tipo == "agenda" else titulo,
                    "sesion": limpio(sesion), "url": pdf, "archivo": nombre,
                    "ruta": f"senado/{'orden-asuntos' if tipo == 'agenda' else 'calendario-ordenes'}/{iso[:4]}/{slug(nombre[:-4])}.pdf"})
    return out


def documentos(inv, resumen):
    por_url = {d["url"]: d for d in inv["documentos"]}
    filas = [f for t in LISTADOS for f in leer_listado(t)]
    nuevos, fallas = [], []

    def una(f):
        if SIN_PDF:
            return f, None, "sin PDF (prueba)"
        try:
            b = bajar(f["url"])
        except Exception as e:
            return f, None, str(e)
        return (f, b, None) if b.startswith(b"%PDF") else (f, None, "la descarga no es un PDF")

    pendientes = [f for f in filas if f["url"] not in por_url]
    # Los ya guardados de la última semana se vuelven a bajar y se comparan con su huella
    # (el Senado a veces corrige el documento el mismo día); los más viejos no se tocan.
    semana = (HOY - datetime.timedelta(days=7)).isoformat()
    with ThreadPoolExecutor(3) as ex:
        for f, b, err in ex.map(una, pendientes + [f for f in filas if f["url"] in por_url and f["fecha"] >= semana]):
            d0 = por_url.get(f["url"])
            if err:
                if not SIN_PDF:
                    fallas.append(f"{f['url']}: {err}")
                continue
            huella = hashlib.sha256(b).hexdigest()
            if d0:
                if d0["sha256"] != huella:
                    resumen["avisos"].append(f"Senado, {d0['titulo']} del {d0['fecha']}: el PDF oficial cambió (huella distinta a la guardada). No se reemplazó: revisar a mano. {f['url']}")
                continue
            d = {**f, "sha256": huella, "bytes": len(b)}
            inv["documentos"].append(d); por_url[d["url"]] = d; nuevos.append(d)
            print(f"  ✓ {d['titulo']} {d['fecha']}: {d['archivo']} {d['bytes']:,} bytes")
    rutas = [d["ruta"] for d in inv["documentos"]]
    for r in {r for r in rutas if rutas.count(r) > 1}:  # dos PDF con el mismo nombre: se distinguen por la huella
        for d in inv["documentos"]:
            if d["ruta"] == r and d in nuevos:
                d["ruta"] = r[:-4] + "-" + d["sha256"][:8] + ".pdf"
    inv["documentos"].sort(key=lambda d: (d["fecha"], d["tipo"], d["url"]))
    resumen["documentos_nuevos"] = [d["url"] for d in nuevos]
    resumen["fallas_pdf"] = fallas
    return inv, fallas


def escribir(p, datos):
    texto = json.dumps(datos, ensure_ascii=False, indent=1) + "\n"
    if not p.exists() or p.read_text(encoding="utf-8") != texto:
        p.write_text(texto, encoding="utf-8")


def main():
    TMP.mkdir(parents=True, exist_ok=True)
    prev = json.loads(EVENTOS.read_text(encoding="utf-8")) if EVENTOS.exists() else {"eventos": []}
    inv = json.loads(DOCS.read_text(encoding="utf-8")) if DOCS.exists() else {"documentos": []}
    resumen = {"avisos": []}
    try:
        eventos = leer_eventos(prev["eventos"], resumen)
        inv, fallas = documentos(inv, resumen)
    except Formato as e:
        print(f"✗ El Senado cambió el formato de su página: {e}. No se escribió nada.")
        (TMP / "senado.json").write_text(json.dumps({**resumen, "error": str(e)}, ensure_ascii=False, indent=1))
        return 1
    except Exception as e:
        print(f"✗ El Senado no respondió: {e}. No se escribió nada.")
        (TMP / "senado.json").write_text(json.dumps({**resumen, "error": str(e)}, ensure_ascii=False, indent=1))
        return 1
    hubo = resumen["eventos_nuevos"] or resumen["eventos_cambiados"] or resumen["eventos_retirados"]
    escribir(EVENTOS, {
        "fuente": "Senado de Puerto Rico — Calendario Legislativo, Vistas Públicas y Actividades",
        "listado": BASE + "/calendariolegislativo?id=",
        "consultado": HOY.isoformat() if hubo or not EVENTOS.exists() else prev.get("consultado"),
        "nota": "Cada evento es su página oficial (url). El Senado los publica entre unos días y una semana antes y a veces los cambia; uno que desaparece de la página queda con estado «retirado». medidas sale del título y la descripción del evento.",
        "eventos": eventos})
    if resumen["documentos_nuevos"] or not DOCS.exists():
        escribir(DOCS, {
            "fuente": "Senado de Puerto Rico — Orden de los Asuntos y Calendario de Órdenes Especiales del Día",
            "listado": [u for _, u, _ in LISTADOS.values()],
            "consultado": HOY.isoformat(),
            "nota": "PDF oficial de cada sesión, como lo publica el Senado (el listado muestra las últimas 30). La Orden de los Asuntos sale el mismo día de la sesión; el Calendario, el día antes.",
            "documentos": inv["documentos"]})
    for a in resumen["avisos"]:
        print("  ⚠️ " + a)
    print(f"Senado: {len(eventos)} eventos ({len(resumen['eventos_nuevos'])} nuevos, {len(resumen['eventos_cambiados'])} cambiados, "
          f"{len(resumen['eventos_retirados'])} retirados); {len(resumen['documentos_nuevos'])} PDF nuevos")
    (TMP / "senado.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1))
    if fallas:
        print("✗ No se pudieron bajar algunos PDF (se vuelve a intentar mañana):\n  " + "\n  ".join(fallas))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
