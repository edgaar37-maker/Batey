#!/usr/bin/env python3
"""Sondeo de camara.pr.gov: qué publica la Cámara de Representantes sobre su calendario.

Todavía no hay lector de la Cámara: su página no respondió desde la nube de Claude ni desde una
computadora en Puerto Rico (noviembre de 2026). Este sondeo corre en GitHub Actions y deja por
escrito qué responde y en qué formato, para decidir cómo leerla. No escribe datos ni cambia nada.

Prueba la portada, las rutas de WordPress (el sitio usa WordPress: /wp-json/, el plugin de eventos
«The Events Calendar» y su iCal), los mapas del sitio y las páginas de calendario conocidas, y
anota de cada una: código HTTP, tipo de contenido, tamaño, título y enlaces que hablan de
calendario, órdenes del día, vistas o transmisiones.

Uso: python3 scripts/camara_sondeo.py [ARCHIVO.md]
Escribe el informe en ARCHIVO.md (por omisión data/fuentes/.actualizacion/camara.md) y lo imprime.
Sale con 1 si la portada no respondió (para que se note en la corrida), con 0 si respondió.
"""
import html, json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
SALIDA = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "data/fuentes/.actualizacion/camara.md"
BASE = "https://www.camara.pr.gov"
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
RUTAS = [
    "/", "/wp-json/", "/wp-json/wp/v2/types", "/wp-json/tribe/events/v1/events?per_page=50",
    "/wp-json/wp/v2/pages?search=calendario&per_page=20&_fields=id,link,title,modified",
    "/wp-json/wp/v2/search?search=calendario&per_page=30", "/wp-json/wp/v2/search?search=vista%20p%C3%BAblica&per_page=30",
    "/?ical=1", "/events/?ical=1", "/eventos/", "/calendario/", "/feed/", "/wp-sitemap.xml", "/sitemap_index.xml",
    "/en/ova_dep/calendars-and-special-debate-rules/", "/ova_dep/calendarios-y-reglas-especiales-de-debate/",
]
CLAVES = re.compile(r"calendar|orden(es)? del d|vista|agenda|evento|event|sesi[oó]n|transmisi|en vivo|live|youtube|ical|\.ics", re.I)


def pedir(url):
    t0 = time.time()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
            return r.status, r.headers.get("content-type", ""), r.read(3_000_000), r.geturl(), time.time() - t0, None
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("content-type", ""), e.read(200_000), url, time.time() - t0, None
    except Exception as e:
        return None, "", b"", url, time.time() - t0, f"{type(e).__name__}: {e}"


def main():
    lineas, portada = [f"# Sondeo de camara.pr.gov ({time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime())})", ""], None
    # Otras formas de llegar a la portada (sin www, sin https, con un navegador común)
    for url, ua in (("https://camara.pr.gov/", None), ("http://www.camara.pr.gov/", None),
                    (BASE + "/", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")):
        if ua:
            UA["User-Agent"] = ua
        st, tipo, cuerpo, final, seg, err = pedir(url)
        lineas.append(f"- {url}{' (navegador común)' if ua else ''}: {st or err} · {len(cuerpo):,} bytes · {seg:.1f} s")
    UA["User-Agent"] = "Mozilla/5.0 (compatible; investigacion-civica)"
    lineas.append("")
    for ruta in RUTAS:
        st, tipo, cuerpo, final, seg, err = pedir(BASE + ruta)
        if ruta == "/":
            portada = st
        texto = cuerpo.decode("utf-8", "replace")
        titulo = re.search(r"<title[^>]*>(.*?)</title>", texto, re.S | re.I)
        lineas.append(f"## {ruta}")
        lineas.append(f"- respuesta: {st or err} · {tipo or '-'} · {len(cuerpo):,} bytes · {seg:.1f} s" + (f" · terminó en {final}" if final != BASE + ruta else ""))
        if titulo:
            lineas.append(f"- título: {html.unescape(titulo.group(1)).strip()[:150]}")
        if "json" in tipo:
            try:
                j = json.loads(texto)
                if isinstance(j, dict):
                    lineas.append(f"- claves: {', '.join(list(j)[:25])}")
                    for k in ("namespaces", "events"):
                        if k in j:
                            v = j[k]
                            lineas.append(f"- {k}: {json.dumps(v if k == 'namespaces' else [{x: e.get(x) for x in ('id', 'title', 'start_date', 'url')} for e in v[:15]], ensure_ascii=False)[:3000]}")
                elif isinstance(j, list):
                    lineas.append(f"- {len(j)} elementos: " + json.dumps([{k: e.get(k) for k in ('id', 'title', 'url', 'link', 'subtype', 'type') if k in e} for e in j[:30]], ensure_ascii=False)[:3000])
            except ValueError:
                pass
        elif "calendar" in tipo or texto.startswith("BEGIN:VCALENDAR"):
            lineas.append(f"- iCal: {texto.count('BEGIN:VEVENT')} eventos")
        else:
            enlaces = sorted({html.unescape(h) for h in re.findall(r'(?:href|<loc>)\s*=?\s*"?([^"\s<>]+)', texto) if CLAVES.search(h)})
            if enlaces:
                lineas.append(f"- enlaces de interés ({len(enlaces)}):")
                lineas += [f"  - {h}" for h in enlaces[:60]]
        lineas.append("")
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text("\n".join(lineas) + "\n", encoding="utf-8")
    print("\n".join(lineas))
    return 0 if portada and portada < 500 else 1


if __name__ == "__main__":
    sys.exit(main())
