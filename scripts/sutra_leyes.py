#!/usr/bin/env python3
"""Pone al día las leyes del cuatrienio desde el listado público de SUTRA y localiza el PDF
de cada ley nueva.

Corre en GitHub Actions (.github/workflows/actualizar-fuentes.yml): SUTRA no responde desde
la nube de Claude, pero sí desde GitHub. Solo usa la biblioteca estándar.

  1. Recorre https://sutra.oslpr.org/prontuarios/leyes-aprobadas (todas sus páginas) y
     reescribe data/fuentes/leyes-2025-2028-sutra.json con el mismo formato de siempre
     (scripts/leyes_sutra.py). Si nada cambió, el archivo queda idéntico.
  2. Para cada ley que todavía no tiene su PDF en un inventario (documentos-*.json), abre su
     ficha, toma el PDF del trámite «Ley Núm.», lo descarga, calcula su SHA-256 y lo añade a
     data/fuentes/documentos-leyes-2025.json. La copia en R2 la hace documentos.yml al fusionar.
  3. Con --turno D/M, vuelve a bajar el PDF de una de cada M leyes ya guardadas (las del turno D,
     siempre las mismas para cada D) y compara su huella; con D = día % M, cada día revisa una
     parte igual y en M días se revisan todas. Con --completo, todas a la vez.
     Una huella distinta nunca reemplaza nada: queda como aviso para revisarla a mano.

Uso: python3 scripts/sutra_leyes.py [--completo | --turno D/M] [--listado ARCHIVO.html] [--sin-pdf]
  --listado  lee el listado de un archivo (para probar sin red)
  --sin-pdf  no busca PDF (para probar)
Escribe un resumen en data/fuentes/.actualizacion/leyes.json (no se sube al repositorio).
Sale con 1 si SUTRA no respondió o el listado vino incompleto; en ese caso no escribe nada.
"""
import datetime, hashlib, html, json, re, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # get, descargar, slug, BASE
from leyes_sutra import code, iso

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
LEYES = FUENTES / "leyes-2025-2028-sutra.json"
DOCS_LEYES = FUENTES / "documentos-leyes-2025.json"
LISTADO = S.BASE + "/prontuarios/leyes-aprobadas"
FICHA = LISTADO + "/"
args = sys.argv[1:]
COMPLETO = "--completo" in args
TURNO = tuple(map(int, args[args.index("--turno") + 1].split("/"))) if "--turno" in args else None


def en_turno(clave):
    """La misma clave cae siempre en el mismo turno (no depende del orden del listado)."""
    return TURNO is not None and int(hashlib.sha256(clave.encode()).hexdigest(), 16) % TURNO[1] == TURNO[0] % TURNO[1]


def intentar(fn, veces=5):
    for i in range(1, veces + 1):
        try:
            return fn()
        except Exception:
            if i == veces:
                raise
            time.sleep(5 * i)


def limpio(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def filas(h):
    """Cada ley del listado, con los mismos campos que el JSON crudo de leyes_sutra.py."""
    out = []
    for m in re.finditer(r'<a href="/prontuarios/leyes-aprobadas/(\d+)">(.*?)</a>', h, re.S):
        sid, it = m.group(1), m.group(2).replace("<!-- -->", "")
        ley = re.search(r"<h1[^>]*>\s*Ley (\d+-\d{4})\s*</h1>", it)
        med = re.search(r"<h2[^>]*>[^<]*\(\s*([A-Z]+\d{4})\s*\)\s*</h2>", it)
        if not ley or not med:
            raise ValueError(f"ficha {sid}: el listado cambió de formato")
        ps = re.findall(r"<p[^>]*>(.*?)</p>", it, re.S)
        dato = lambda etiqueta: next((limpio(p.split("</strong>", 1)[1]) for p in ps if etiqueta in p), "")
        titulo = next((limpio(p) for p in ps if "<strong" not in p), "")
        out.append({"sid": int(sid), "ley": ley.group(1), "medida": med.group(1), "firma": dato("Fecha de Firma") or None,
                    "efectividad": dato("Fecha de Efectividad") or None, "titulo": titulo,
                    "tema": dato("Tema:"), "subtema": dato("Subtema:")})
    return out


def listado():
    if "--listado" in args:
        return filas(Path(args[args.index("--listado") + 1]).read_text(encoding="utf-8"))
    todas, n = [], 1
    while True:
        h = intentar(lambda: S.get(f"{LISTADO}?per_page=50&page={n}"))
        p = filas(h)
        todas += p
        if len(p) < 50 or n > 60:
            break
        n += 1
    return todas


def limpiar(l):
    """Igual que scripts/leyes_sutra.py: fechas ISO, «Para» al inicio del título, código de la medida."""
    t = l["titulo"].strip()
    if not t.lower().startswith("para "):
        t = "Para " + t
    c, origin = code(l["medida"])
    return {"ley": l["ley"], "medida": c, "medida_sutra": l["medida"], "camara_origen": origin,
            "firma": iso(l["firma"]), "efectividad": iso(l["efectividad"]), "titulo": t,
            "tema": l["tema"] or None, "subtema": l["subtema"] or None, "ficha": FICHA + str(l["sid"])}


def pdf_de_la_ley(sid):
    """El PDF del trámite «Ley Núm.» de la ficha (lo mismo que scripts/sutra-leyes-pdf.navegador.js)."""
    h = intentar(lambda: S.get(FICHA + str(sid)))
    i = h.find(">Trámites<")
    if i < 0:
        raise ValueError("la ficha no muestra sus trámites")
    out = []
    for fecha, dd in re.findall(r"<dt[^>]*>\s*(\d{2}/\d{2}/\d{4})\s*</dt>\s*<dd[^>]*>(.*?)</dd>", h[i:], re.S):
        tramite = limpio(dd)
        if not tramite.startswith("Ley N"):
            continue
        for href in re.findall(r'href="([^"]+\.pdf)"', dd, re.I):
            out.append((fecha, tramite, html.unescape(href)))
    return out


def documento(L, fecha, tramite, href):
    sid = int(L["ficha"].rsplit("/", 1)[1])
    url = S.BASE + href if href.startswith("/") else href
    b = intentar(lambda: S.descargar(url))
    archivo = url.rsplit("/", 1)[1]
    m, d, y = fecha.split("/")
    return {"medida": L["medida"], "ley": L["ley"], "sutra_id": sid, "ficha": L["ficha"],
            "fecha": f"{y}-{m}-{d}", "evento": f"Ley {L['ley']}", "evento_sutra": tramite, "tipo": "law", "titulo_en": "Signed law",
            "camara": None, "votos": None, "url": url, "archivo": archivo,
            "ruta": f"medidas/{sid}/{y}{m}{d}-{S.slug(archivo[:-4])}.pdf", "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)}


def main():
    previo = json.loads(LEYES.read_text(encoding="utf-8"))
    resumen = {"fuente": LISTADO, "nuevas": [], "cambiadas": [], "pdf_nuevos": [], "sin_pdf": [], "avisos": []}
    try:
        crudo = listado()
    except Exception as e:
        print(f"✗ SUTRA no respondió o cambió el listado: {e}")
        return 1
    leyes = sorted((limpiar(l) for l in crudo), key=lambda x: (int(x["ley"].split("-")[1]), int(x["ley"].split("-")[0])))
    ant = {l["ley"]: l for l in previo["leyes"]}
    if len({l["ley"] for l in leyes}) != len(leyes):
        print("✗ El listado repite leyes: no se escribe nada"); return 1
    faltan = [k for k in ant if k not in {l["ley"] for l in leyes}]
    if faltan:
        # Una ley no desaparece: un listado más corto es un error de la fuente, no un cambio
        print(f"✗ El listado vino sin {len(faltan)} leyes que ya estaban ({', '.join(faltan[:10])}): no se escribe nada"); return 1
    for l in leyes:
        a = ant.get(l["ley"])
        if not a:
            resumen["nuevas"].append(l["ley"])
        elif a != l:
            resumen["cambiadas"].append({"ley": l["ley"], "campos": [k for k in l if a.get(k) != l[k]]})
    if resumen["nuevas"] or resumen["cambiadas"]:
        previo.update({"consultado": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                       "total": len(leyes), "leyes": leyes})
        LEYES.write_text(json.dumps(previo, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(leyes)} leyes en SUTRA; {len(resumen['nuevas'])} nuevas, {len(resumen['cambiadas'])} con cambios")

    if "--sin-pdf" not in args:
        inv = json.loads(DOCS_LEYES.read_text(encoding="utf-8"))
        todos = [d for f in sorted(FUENTES.glob("documentos-*.json")) for d in json.loads(f.read_text(encoding="utf-8"))["documentos"]]
        con_pdf = {d["medida"] for d in todos if d.get("tipo") == "law"}
        por_ley = {d["ley"]: d for d in inv["documentos"]}
        buscar = [l for l in leyes if l["medida"] not in con_pdf]
        revisar = [l for l in leyes if l["ley"] in por_ley and (COMPLETO or en_turno(l["ley"]))]
        resumen["revisadas"] = [l["ley"] for l in revisar]
        fallas = []

        def una(L):
            try:
                return L, pdf_de_la_ley(int(L["ficha"].rsplit("/", 1)[1])), None
            except Exception as e:
                return L, [], str(e)

        with ThreadPoolExecutor(3) as ex:
            for L, hallados, err in ex.map(una, buscar + revisar):
                if err:
                    fallas.append(f"{L['ley']}: ficha: {err}"); continue
                if L["ley"] in por_ley and L in revisar:
                    d0 = por_ley[L["ley"]]
                    if not any(S.BASE + h == d0["url"] for _, _, h in hallados):
                        resumen["avisos"].append(f"Ley {L['ley']}: la ficha ya no enlaza el PDF guardado ({d0['archivo']})")
                        continue
                    try:
                        b = intentar(lambda: S.descargar(d0["url"]))
                    except Exception as e:
                        fallas.append(f"{L['ley']}: {e}"); continue
                    if hashlib.sha256(b).hexdigest() != d0["sha256"]:
                        resumen["avisos"].append(f"Ley {L['ley']}: el PDF oficial cambió (huella distinta a la guardada). No se reemplazó: revisar a mano.")
                    continue
                if not hallados:
                    resumen["sin_pdf"].append(L["ley"]); continue
                fecha, tramite, href = hallados[0]
                try:
                    d = documento(L, fecha, tramite, href)
                except Exception as e:
                    fallas.append(f"{L['ley']}: {e}"); continue
                inv["documentos"].append(d)
                resumen["pdf_nuevos"].append(L["ley"])
                print(f"  ✓ Ley {L['ley']}: {d['archivo']} {d['bytes']:,} bytes")
        if resumen["pdf_nuevos"]:
            rutas = [d["ruta"] for d in todos] + [d["ruta"] for d in inv["documentos"] if d["ley"] in resumen["pdf_nuevos"]]
            if len(set(rutas)) != len(rutas):
                print("✗ Dos PDF con la misma ruta: no se escribe el inventario"); return 1
            inv["documentos"].sort(key=lambda x: (x["fecha"], x["ley"]))
            DOCS_LEYES.write_text(json.dumps(inv, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        resumen["avisos"] += fallas
        print(f"{len(resumen['pdf_nuevos'])} PDF nuevos; sin PDF en SUTRA: {', '.join(resumen['sin_pdf']) or 'ninguna'}; {len(fallas)} fallas")
        if fallas and len(fallas) == len(buscar) + len(revisar):
            print("✗ Ninguna ficha respondió"); _guardar(resumen); return 1

    for a in resumen["avisos"]:
        print("  ·", a)
    _guardar(resumen)
    return 0


def _guardar(resumen):
    d = FUENTES / ".actualizacion"
    d.mkdir(exist_ok=True)
    (d / "leyes.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
