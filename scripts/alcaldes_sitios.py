#!/usr/bin/env python3
"""Busca el sitio oficial de cada uno de los 78 municipios y, en él, la página y la foto del alcalde.

No existe un directorio oficial con el sitio web de cada municipio (el de pr.gov solo da dirección,
teléfono y fax). Este programa prueba las direcciones habituales de cada municipio (dominios .gov.pr y
.pr.gov, «municipiode<nombre>», las que lista Wikidata) y, para cada una que responde, guarda:
  · la dirección final y el título de la página;
  · los enlaces que mencionan al alcalde («alcalde», «alcaldesa», «alcaldía», «mensaje del alcalde»…);
  · en esas páginas, las imágenes cuyo texto alternativo, nombre de archivo o leyenda contienen el
    apellido del alcalde (según la base).

El resultado es SOLO una propuesta para revisar a mano: no se publica nada a partir de aquí. Lo
revisado (sitio, perfil y foto de cada municipio) va en data/fuentes/alcaldes-sitios.json, que lee
scripts/alcaldes_perfiles.py.

Escribe data/fuentes/alcaldes-descubrimiento.json.
Los sitios municipales no responden desde la nube de desarrollo; sí desde GitHub Actions.
"""
import concurrent.futures as cf
import html
import json
import re
import ssl
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
DATA = root / "data/data.js"
SALIDA = root / "data/fuentes/alcaldes-descubrimiento.json"
UA = "Mozilla/5.0 (compatible; investigacion-civica)"
PRE = "window.PR_DATA = "
# Sitios que Wikidata lista como «sitio web oficial» (P856) de cada municipio, consultado el 10 dic. 2026.
# Solo son candidatos: se comprueban igual que los demás.
WIKIDATA = {
    "Trujillo Alto": "https://www.trujilloalto.pr/", "San Germán": "http://www.municipiodesangerman.com/",
    "Rincón": "http://rincon.gov.pr/", "Lajas": "http://www.lajaspr.com/", "Adjuntas": "http://www.adjuntas.com",
    "Coamo": "http://www.coamo.puertorico.pr/", "Luquillo": "https://www.municipiodeluquillo.com/",
    "Jayuya": "http://www.jayuya.net/", "Gurabo": "http://www.gurabopr.com/", "Vega Baja": "http://www.vegabaja.gov.pr/",
    "Toa Baja": "http://www.toabaja.com/", "Cayey": "http://www.cayey.gobierno.pr/", "Ceiba": "http://www.ceiba-pr.com/",
    "Juncos": "https://www.municipiodejuncos.gov.pr/", "Juana Díaz": "http://www.juanadiaz.org/",
    "Añasco": "http://www.anascopr.net/", "San Sebastián": "http://ssdelpepino.com/", "Barranquitas": "http://barranquitaspr.org/",
    "Fajardo": "https://fajardopr.org/", "Guaynabo": "http://www.guaynabocity.gov.pr", "Bayamón": "https://www.municipiodebayamon.com/",
    "San Juan": "https://sanjuan.pr/", "Peñuelas": "https://www.municipiodepenuelas.com/", "Aguada": "http://www.aguadapuertorico.com/",
    "Aguadilla": "http://www.aguadilla.city", "Arroyo": "https://www.arroyopr.gov/", "Caguas": "http://www.caguas.gov.pr/",
}
# Otros candidatos conocidos (resultados de búsqueda), también por comprobar
OTROS = {"Aguada": ["https://www.poraguadaes.com/"]}
CLAVES = re.compile(r"alcald|mayor|mensaje|ejecutiv|gobierno municipal|nuestro gobierno|biograf", re.I)


def fold(s):
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower()


def slug(n):
    return re.sub(r"[^a-z0-9]", "", fold(n))


def candidatos(n):
    s, g = slug(n), re.sub(r"[^a-z0-9]+", "-", fold(n)).strip("-")
    c = [WIKIDATA.get(n)] + OTROS.get(n, [])
    for b in {s, g}:
        c += [f"https://{b}.gov.pr/", f"https://www.{b}.gov.pr/", f"https://municipiode{b}.gov.pr/", f"https://www.municipiode{b}.gov.pr/",
              f"https://{b}.pr.gov/", f"https://www.{b}pr.gov/", f"https://{b}pr.gov/", f"https://www.municipiode{b}.com/",
              f"https://municipiode{b}.com/", f"https://www.{b}pr.com/", f"https://www.{b}.pr/", f"https://www.municipio{b}.com/",
              f"https://www.{b}.gobierno.pr/", f"https://www.municipiode{b}.org/", f"https://www.{b}pr.org/"]
    out = []
    for u in c:
        if u and u not in out:
            out.append(u)
    return out


CTX = ssl.create_default_context()
CTX_LAX = ssl._create_unverified_context()  # solo para descubrir: muchos sitios municipales tienen certificados vencidos


def bajar(url, lax=False):
    q = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "es-PR,es;q=0.9"})
    with urllib.request.urlopen(q, timeout=20, context=CTX_LAX if lax else CTX) as r:
        ct = r.headers.get("content-type", "")
        b = r.read(3_000_000)
        return r.geturl(), ct, b.decode("utf-8", "replace")


def probar(url):
    for lax in (False, True):
        try:
            fin, ct, t = bajar(url, lax)
            if "html" not in ct:
                return None
            return {"url": url, "final": fin, "cert_invalido": lax, "titulo": html.unescape((re.search(r"<title[^>]*>(.*?)</title>", t, re.S | re.I) or [None, ""])[1]).strip()[:200], "html": t}
        except Exception as e:  # noqa: BLE001
            err = str(e)[:120]
            if "CERTIFICATE" not in err.upper() and "SSL" not in err.upper():
                return None
    return None


def enlaces(base, t):
    out = []
    for m in re.finditer(r"<a\b[^>]*href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", t, re.S | re.I):
        h, tx = m.group(1), re.sub(r"<[^>]+>", " ", m.group(2))
        tx = re.sub(r"\s+", " ", html.unescape(tx)).strip()
        if CLAVES.search(tx) or CLAVES.search(h):
            u = urllib.parse.urljoin(base, html.unescape(h))
            if urllib.parse.urlparse(u).netloc == urllib.parse.urlparse(base).netloc and (u, tx[:80]) not in out:
                out.append((u, tx[:80]))
    return out[:12]


def imagenes(base, t, apellidos):
    out = []
    for m in re.finditer(r"<img\b[^>]*>", t, re.I):
        tag = m.group(0)
        src = re.search(r"\b(?:data-src|src)=[\"']([^\"']+)[\"']", tag)
        if not src:
            continue
        alt = html.unescape((re.search(r"\balt=[\"']([^\"']*)[\"']", tag) or [None, ""])[1])
        u = urllib.parse.urljoin(base, html.unescape(src.group(1)))
        ctx = fold(alt + " " + urllib.parse.unquote(u) + " " + t[max(0, m.start() - 300):m.end() + 300])
        if any(a in ctx for a in apellidos) or re.search(r"alcald", fold(alt + " " + u)):
            out.append({"src": u, "alt": alt[:120]})
    return out[:10]


def municipio(n, alcalde):
    apellidos = [w for w in fold(re.sub(r"\(.*?\)", " ", alcalde)).split() if len(w) > 3][-2:]
    r = {"municipio": n, "alcalde_base": alcalde, "sitios": []}
    vistos = set()
    for u in candidatos(n):
        p = probar(u)
        if not p:
            continue
        dom = urllib.parse.urlparse(p["final"]).netloc.lower().removeprefix("www.")
        if dom in vistos:
            continue
        vistos.add(dom)
        t = p.pop("html")
        s = dict(p, menciona_municipio=fold(n) in fold(t), menciona_alcalde=any(a in fold(t) for a in apellidos),
                 enlaces=[], fotos=imagenes(p["final"], t, apellidos))
        for lu, lt in enlaces(p["final"], t)[:6]:
            e = {"url": lu, "texto": lt}
            q = probar(lu)
            if q:
                e["fotos"] = imagenes(q["final"], q["html"], apellidos)
                e["menciona_alcalde"] = any(a in fold(q["html"]) for a in apellidos)
            s["enlaces"].append(e)
        r["sitios"].append(s)
    return r


def main():
    s = DATA.read_text(encoding="utf-8")
    D = json.loads(s[len(PRE):].rstrip().rstrip(";"))
    rows = D["mayors"]["rows"]
    with cf.ThreadPoolExecutor(8) as ex:
        res = list(ex.map(lambda n: municipio(n, rows[n]["m"]), sorted(rows, key=fold)))
    for r in res:
        print(f"{r['municipio']}: " + (", ".join(x["final"] for x in r["sitios"]) or "sin sitio hallado"))
    SALIDA.write_text(json.dumps({"nota": "Propuesta automática para revisar a mano; nada de aquí se publica.", "municipios": res}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
