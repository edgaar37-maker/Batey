#!/usr/bin/env python3
"""Inventario de todo lo municipal que publica la OGP (Gerencia Municipal).

Lee la página oficial https://www.ogp.pr.gov/ogp/gerencia-municipal con todas sus listas (cada lista tiene sus propias
páginas, «?<lista>_page=N»), y baja cada documento enlazado de docs.pr.gov: presupuesto completo de cada municipio por
año y tablas con los 78. No adivina direcciones: solo cuenta lo que la página enlaza.

Salida: data/fuentes/ogp-municipales.json, un registro por documento: url, texto del enlace, sección y año (carpetas
de la dirección), y del archivo: bytes, sha256, páginas y letras de texto por página («texto»: 0 = escaneado).

Uso: python3 scripts/ogp_municipales_docs.py   (GitHub Actions: ogp-municipales.yml; la nube no alcanza docs.pr.gov)
"""
import hashlib, html, json, os, re, subprocess, sys, tempfile, urllib.parse
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ogp_ubicaciones import RAIZ, pedir  # noqa: E402

PAGINA = "https://www.ogp.pr.gov/ogp/gerencia-municipal"
SALIDA = os.path.join(RAIZ, "data", "fuentes", "ogp-municipales.json")


def enlaces():
    docs, cola, vistas = {}, [PAGINA], set()
    while cola and len(vistas) < 400:
        u = cola.pop(0)
        if u in vistas:
            continue
        vistas.add(u)
        t = pedir(u).decode("utf-8", "replace")
        for href, txt in re.findall(r'<a\b[^>]*?href="([^"]+)"[^>]*>(.*?)</a>', t, re.S):
            href = urllib.parse.urljoin(u, html.unescape(href))
            txt = " ".join(html.unescape(re.sub(r"<[^>]+>", " ", txt)).split())
            if re.search(r"\?[0-9a-f]+_page=\d+$", href) and href.startswith(PAGINA):
                cola.append(href)
            elif re.search(r"\.(pdf|xlsx?|docx?|csv)$", href, re.I):
                docs.setdefault(href, {"url": href, "texto_enlace": txt, "pagina": u})
    print(f"== {len(vistas)} páginas leídas, {len(docs)} documentos enlazados")
    return docs


def medir(d):
    p = urllib.parse.unquote(urllib.parse.urlparse(d["url"]).path).split("/")
    d["seccion"], d["anio"] = (p[-3], p[-2]) if len(p) > 3 else ("", "")
    try:
        b = pedir(d["url"])
    except Exception as e:  # noqa: BLE001
        d["error"] = str(e)[:120]
        return d
    d["bytes"], d["sha256"] = len(b), hashlib.sha256(b).hexdigest()
    if b[:1024].find(b"%PDF") < 0:
        d["error"] = "" if not d["url"].lower().endswith(".pdf") else "no es un PDF"
        return d
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(b); f.flush()
        t = subprocess.run(["pdftotext", "-layout", f.name, "-"], capture_output=True).stdout.decode("utf-8", "replace")
    pp = t.split("\f")[:-1]
    d["paginas"] = len(pp)
    d["con_texto"] = sum(len(re.sub(r"\s", "", x)) > 80 for x in pp)
    # páginas que parecen el gasto por departamento: «departamento/dependencia» y muchas cifras
    d["depto"] = [i + 1 for i, x in enumerate(pp) if re.search(r"(?i)(departamento|dependencia|oficina|programa)", x) and re.search(r"(?i)(resumen|gastos?|asignaci|presupuesto)", x)
                  and len(re.findall(r"\d{1,3}(?:,\d{3})+", x)) >= 12][:12]
    return d


def main():
    docs = enlaces()
    with ThreadPoolExecutor(6) as ex:
        L = sorted(ex.map(medir, docs.values()), key=lambda d: d["url"])
    json.dump({"pagina": PAGINA, "documentos": L}, open(SALIDA, "w"), ensure_ascii=False, indent=0)
    c = {}
    for d in L:
        k = (d["seccion"], d["anio"]); c.setdefault(k, [0, 0, 0]); c[k][0] += 1; c[k][1] += bool(d.get("error")); c[k][2] += d.get("bytes", 0)
    for k in sorted(c):
        print(f"== {k[0]} {k[1]}: {c[k][0]} documentos, {c[k][1]} con error, {c[k][2] / 1e6:.0f} MB")


main()
# dos
