#!/usr/bin/env python3
"""Documentos de la Junta de Supervisión y Administración Financiera para Puerto Rico (JSF, «FOMB»).

Fuente oficial: la biblioteca de documentos de la Junta (oversightboard.pr.gov/documents y
juntasupervision.pr.gov/documentos). Las dos páginas se llenan desde el servicio público de la Junta
(Oracle REST, https://documentlibrary.oversightboard.pr.gov/ords/fomb_intra/), que da cada lista
completa en páginas (offset/limit, «hasMore»):

  · biblioteca  — WEB_PUBLIC_DOCS_ESP y WEB_PUBLIC_DOCS_ENG: cada documento (cartas, planes fiscales,
                  presupuestos, resoluciones, minutas, informes, divulgaciones…) con su título, fecha,
                  categoría, tipo y enlace de descarga (Google Drive). El mismo archivo puede salir en las
                  dos listas (un solo registro con título en español y en inglés); la traducción de un
                  documento suele ser otro archivo (otro registro).
  · presupuesto — DOCS/list: cada solicitud de cambio de presupuesto que una entidad hace a la Junta
                  (año fiscal, entidad, categoría, monto, resolución, fecha de cierre) con la carta de
                  solicitud y la respuesta de la Junta.
  · contratos   — LIST/LIST: cada contrato que la Junta revisó (entidad, contraparte, monto, estatus,
                  fecha) con su carta.
  · leyes       — WEB_PUBLIC_NL_DOCS: revisión de leyes nuevas (sección 204 de PROMESA).

Todo va tal cual lo publica la Junta. Un registro que desaparece no se borra: queda «retirado» con la
fecha en que se notó. Cada archivo se copia (huella SHA-256 en data/fuentes/documentos-jsf.json, que
documentos.yml sube a R2) por tandas: a lo sumo --max archivos nuevos por corrida (los más recientes
primero), hasta tenerlos todos. Un archivo guardado nunca se reemplaza: si la Junta publica otro con la
misma dirección, sale como «Revisar:». Se vuelve a bajar solo para comprobar su huella (--turno D/M).

Corre en GitHub Actions (la Junta y Google Drive no responden desde la nube de Claude).
Uso: python3 scripts/jsf_documentos.py [--sin-copias] [--max N] [--minutos M] [--hilos H] [--turno D/M]
Escribe data/fuentes/jsf-documentos.json, documentos-jsf.json y el resumen
data/fuentes/.actualizacion/jsf-documentos.json. Sale con 1 si la Junta no respondió.
"""
import datetime, hashlib, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
OUT = FUENTES / "jsf-documentos.json"
DOCS = FUENTES / "documentos-jsf.json"
RES = FUENTES / ".actualizacion/jsf-documentos.json"
API = "https://documentlibrary.oversightboard.pr.gov/ords/fomb_intra/"
PAGINA_ES = "https://juntasupervision.pr.gov/documentos/"
PAGINA_EN = "https://oversightboard.pr.gov/documents/"
args = sys.argv[1:]
SIN_COPIAS = "--sin-copias" in args
MAX = int(args[args.index("--max") + 1]) if "--max" in args else 2500
MINUTOS = float(args[args.index("--minutos") + 1]) if "--minutos" in args else 240
HILOS = int(args[args.index("--hilos") + 1]) if "--hilos" in args else 4
TURNO = tuple(map(int, args[args.index("--turno") + 1].split("/"))) if "--turno" in args else None
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
MINIMOS = {"biblioteca": 9000, "presupuesto": 4000, "contratos": 2500, "leyes": 1}


def intentar(fn, veces=4, espera=5):
    for i in range(1, veces + 1):
        try:
            return fn()
        except Exception:
            if i == veces:
                raise
            time.sleep(espera * i)


def leer(url, timeout=300):
    r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)
    return r.read(), r.headers


def lista(ruta):
    """Toda la lista del servicio de la Junta, página por página."""
    out, off = [], 0
    while True:
        b, _ = intentar(lambda: leer(f"{API}{ruta}?offset={off}&limit=5000"))
        j = json.loads(b.decode("utf-8"))
        out += j["items"]; off += len(j["items"])
        if not j.get("hasMore") or not j["items"]:
            return out


def limpio(s):
    s = re.sub(r"<br\s*/?>", "\n", s or "", flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"[ \t]+", " ", s).strip() or None


def enlaces(s):
    return [u.replace("&amp;", "&") for u in re.findall(r'href="([^"]+)"', s or "")]


def drive_id(u):
    m = re.search(r"/d/([\w-]{10,})", u or "") or re.search(r"[?&]id=([\w-]{10,})", u or "")
    return m.group(1) if m else None


def descarga(u):
    """Dirección de descarga directa: Google Drive da la página del visor; la copia se baja de usercontent."""
    i = drive_id(u) if "drive.google.com" in (u or "") else None
    return f"https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t" if i else urllib.parse.quote(u or "", safe=":/?&=%#+;,@()!$'*~")


def fecha_en(s):
    """«May 12 2021» → 2021-05-12; ISO se deja igual; otra cosa → None."""
    s = (s or "").strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}", s):
        return s[:10]
    for f in ("%b %d %Y", "%B %d %Y", "%b %d, %Y", "%B %d, %Y"):
        try:
            return datetime.datetime.strptime(s, f).date().isoformat()
        except ValueError:
            pass
    return None


def clave(*partes):
    return hashlib.sha1("|".join(str(p or "") for p in partes).encode()).hexdigest()[:16]


def biblioteca():
    es, en = lista("WEB_PUBLIC_DOCS_ESP/DOC_LIST"), lista("WEB_PUBLIC_DOCS_ENG/DOC_LIST")
    regs, dup = {}, 0
    for lang, L, k in (("es", es, ("documento", "fecha", "categoria", "tipo", "descargar")), ("en", en, ("document", "date", "category", "type", "download"))):
        for x in L:
            u = (x.get(k[4]) or "").strip()
            if not u:
                continue
            i = drive_id(u) or clave(u)
            r = regs.setdefault(i, {"id": i, "fecha": (x.get(k[1]) or "")[:10] or None, "url": u})
            if r.get("titulo_" + lang):
                dup += 1; continue
            r["titulo_" + lang] = limpio(x.get(k[0]))
            r["categoria_" + lang] = limpio(x.get(k[2]))
            r["tipo_" + lang] = limpio(x.get(k[3]))
            if lang == "en" and not r["fecha"]:
                r["fecha"] = (x.get(k[1]) or "")[:10] or None
    print(f"Biblioteca: {len(es)} filas en español, {len(en)} en inglés, {len(regs)} archivos distintos ({dup} filas repetidas).")
    return list(regs.values())


def presupuesto():
    out = []
    for x in lista("DOCS/list"):
        sol, resp = enlaces(x.get("request")), enlaces(x.get("response"))
        # clave: lo que no cambia cuando la Junta responde (año, entidad, categoría, monto y carta de solicitud)
        r = {"id": clave(x.get("fiscal year"), x.get("entity"), x.get("category"), x.get("amount"), *sol),
             "fecha": (x.get("date closed") or "")[:10] or None, "ano_fiscal": limpio(x.get("fiscal year")), "entidad": limpio(x.get("entity")),
             "categoria_en": limpio((x.get("category") or "").replace("- ", "")), "monto": x.get("amount"), "estatus": limpio(x.get("resolution")),
             "solicitud": sol, "respuesta": resp}
        out.append(r)
    return out


def contratos():
    out = []
    for x in lista("LIST/LIST"):
        d = enlaces(x.get("document"))
        out.append({"id": clave(x.get("entity"), x.get("counterpart"), x.get("amount"), *d),
                    "fecha": (x.get("completed") or "")[:10] or None, "entidad": limpio(x.get("entity")), "contraparte": limpio(x.get("counterpart")),
                    "monto": x.get("amount"), "estatus": limpio(x.get("status")), "url": d[0] if d else None})
    return out


def leyes():
    out = []
    for x in lista("WEB_PUBLIC_NL_DOCS/DOC_LIST"):
        d = enlaces(x.get("document"))
        out.append({"id": clave(x.get("law"), x.get("document type"), *d), "ley": limpio(x.get("law")),
                    "fecha": fecha_en(x.get("certification date")) or fecha_en(x.get("approval date")),
                    "aprobada": fecha_en(x.get("approval date")), "certificada": fecha_en(x.get("certification date")), "revisada": fecha_en(x.get("review date")),
                    "impacto": limpio(x.get("fp impact")), "evaluacion": limpio(x.get("fomb assesment")), "estatus": limpio(x.get("status")),
                    "tipo_en": limpio(x.get("document type")), "url": d[0] if d else None})
    return out


def archivos(r):
    """(papel, enlace) de cada archivo de un registro."""
    if "solicitud" in r:
        return [("solicitud", u) for u in r["solicitud"]] + [("respuesta", u) for u in r["respuesta"]]
    return [("documento", r["url"])] if r.get("url") else []


def en_turno(k):
    return TURNO is not None and int(hashlib.sha256(k.encode()).hexdigest(), 16) % TURNO[1] == TURNO[0] % TURNO[1]


EXT = {b"%PDF": "pdf", b"PK\x03\x04": None, b"\xd0\xcf\x11\xe0": None}


def extension(b, h):
    cd = (h.get("Content-Disposition") or "") if h else ""
    m = re.search(r"filename\*=UTF-8''([^;]+)", cd) or re.search(r'filename="([^"]+)"', cd)
    nombre = urllib.parse.unquote(m.group(1)) if m else ""
    e = nombre.rsplit(".", 1)[-1].lower() if "." in nombre else ""
    if b.startswith(b"%PDF"):
        return "pdf", nombre
    if re.fullmatch(r"xlsx|xls|docx|doc|csv|zip|pptx|ppt|txt|jpg|jpeg|png", e):
        return e, nombre
    return None, nombre


def ruta_de(lista_, u, ext):
    if "drive.google.com" in u:
        return f"jsf/{lista_}/{drive_id(u)}.{ext}"
    p = urllib.parse.urlparse(u)
    n = urllib.parse.unquote(p.path.rsplit("/", 1)[-1])
    n = re.sub(r"[^a-z0-9._-]+", "-", n.lower()).strip("-.")
    n = re.sub(r"\.[a-z0-9]+$", "", n)[:120] or clave(u)
    return f"jsf/{lista_}/{n}.{ext}"


def main():
    t0 = time.time()
    previo = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    hoy = datetime.date.today().isoformat()
    res = {"listas": {}, "nuevos": {}, "retirados": {}, "fallas": [], "revisar": [], "copias_nuevas": 0, "sin_copia": 0}
    RES.parent.mkdir(exist_ok=True)
    listas = {}
    try:
        for nombre, fn in (("biblioteca", biblioteca), ("presupuesto", presupuesto), ("contratos", contratos), ("leyes", leyes)):
            L = fn()
            if len(L) < MINIMOS[nombre]:
                raise RuntimeError(f"la lista «{nombre}» vino con {len(L)} registros (se esperaban al menos {MINIMOS[nombre]})")
            listas[nombre] = L
    except Exception as e:
        print(f"⚠️ La biblioteca de documentos de la Junta no respondió o vino incompleta: {e}")
        res["fallas"].append(str(e)); RES.write_text(json.dumps(res, ensure_ascii=False, indent=1))
        return 1

    salida = {}
    for nombre, L in listas.items():
        antes = {r["id"]: r for r in previo.get(nombre, [])}
        vistos = {}
        for r in L:
            if r["id"] in vistos:  # misma solicitud o carta en dos filas: se queda la primera
                continue
            a = antes.get(r["id"])
            r["primera_vez"] = a.get("primera_vez", hoy) if a else hoy
            vistos[r["id"]] = r
        nuevos = [k for k in vistos if k not in antes]
        out = list(vistos.values())
        retirados = []
        for k, a in antes.items():
            if k in vistos:
                continue
            a = dict(a)
            if not a.get("retirado"):
                a["retirado"] = hoy; retirados.append(k)
            out.append(a)
        out.sort(key=lambda r: (r.get("fecha") or "", r["id"]), reverse=True)
        salida[nombre] = out
        res["listas"][nombre] = sum(1 for r in out if not r.get("retirado"))
        res["nuevos"][nombre] = len(nuevos)
        res["retirados"][nombre] = len(retirados)

    out = {"fuente": "Junta de Supervisión y Administración Financiera para Puerto Rico, biblioteca de documentos",
           "url": PAGINA_ES, "url_en": PAGINA_EN, "api": API,
           "consultado": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "nota": "Cada documento que publica la Junta en su biblioteca (en español y en inglés), cada solicitud de cambio de presupuesto, "
                   "cada contrato revisado y cada revisión de ley nueva, tal como los lista su servicio público. Títulos, categorías y estatus, literales.",
           **salida}
    # Un registro por línea: el archivo es grande y así cada cambio es una línea en git
    txt = "{\n" + ",\n".join(f" {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}" for k, v in out.items() if not isinstance(v, list))
    for k, v in out.items():
        if isinstance(v, list):
            txt += f",\n {json.dumps(k)}: [\n" + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in v) + "\n ]"
    OUT.write_text(txt + "\n}\n", encoding="utf-8")

    docs = json.loads(DOCS.read_text(encoding="utf-8"))["documentos"] if DOCS.exists() else []
    ya = {d["fuente"]: d for d in docs}
    rutas = {d["ruta"] for d in docs}
    malos = set(json.loads(DOCS.read_text(encoding="utf-8")).get("sin_copia", [])) if DOCS.exists() else set()
    if not SIN_COPIAS:
        pend = []
        for nombre, L in salida.items():
            for r in L:
                if r.get("retirado"):
                    continue
                for _, u in archivos(r):
                    pend.append((r.get("fecha") or "", nombre, r, u))
        pend.sort(key=lambda x: x[0], reverse=True)
        tareas, vistos_u, n_nuevas = [], set(), 0
        for _, nombre, r, u in pend:
            if u in vistos_u:
                continue
            vistos_u.add(u)
            if u in ya:
                if en_turno(u):
                    tareas.append((nombre, r, u))
            elif u not in malos and n_nuevas < MAX:
                tareas.append((nombre, r, u)); n_nuevas += 1

        def bajar(t):
            if time.time() - t0 > MINUTOS * 60:
                return t, None, None, "tiempo"
            try:
                b, h = intentar(lambda: leer(descarga(t[2]), 180), 3, 10)
                return t, b, h, None
            except Exception as e:
                return t, None, None, str(e)

        # HILOS descargas a la vez; si Google Drive o la Junta frenan (muchas fallas seguidas), se para y sigue en la próxima corrida
        nuevos, seguidas, corte = 0, 0, False
        with ThreadPoolExecutor(HILOS) as pool:
            for t, b, h, err in pool.map(bajar, tareas):
                nombre, r, u = t
                if corte or err == "tiempo":
                    corte = True; continue
                if err:
                    res["fallas"].append(f"{nombre} {r['id']}: {err}"); seguidas += 1
                    if seguidas >= 40:
                        print("⚠️ 40 descargas seguidas fallaron: la fuente está frenando. Se sigue en la próxima corrida."); corte = True
                    continue
                seguidas = 0
                if u in ya:
                    hh = hashlib.sha256(b).hexdigest()
                    if ya[u]["sha256"] != hh:
                        res["revisar"].append(f"Documento de la Junta «{r.get('titulo_es') or r.get('titulo_en') or r.get('entidad')}»: el archivo cambió de huella "
                                              f"({ya[u]['sha256'][:12]} → {hh[:12]}); se conserva la copia guardada.")
                    continue
                ext, nombre_arch = extension(b, h)
                if not ext or len(b) < 100:  # una página de aviso de Drive u otro formato: se enlaza el original
                    malos.add(u); res["sin_copia"] += 1; continue
                hh = hashlib.sha256(b).hexdigest()
                ruta = ruta_de(nombre, u, ext)
                if ruta in rutas:
                    ruta = ruta.rsplit(".", 1)[0] + "-" + hh[:8] + "." + ext
                d = {"lista": nombre, "registro": r["id"], "fecha": r.get("fecha"), "fuente": u, "url": descarga(u),
                     "archivo": nombre_arch or ruta.rsplit("/", 1)[-1], "ruta": ruta, "sha256": hh, "bytes": len(b)}
                docs.append(d); ya[u] = d; rutas.add(ruta); nuevos += 1
        if corte:
            print(f"Se paró antes de terminar la tanda (tiempo de {MINUTOS:.0f} min o la fuente frenó): sigue en la próxima corrida.")
        res["copias_nuevas"] = nuevos
        docs.sort(key=lambda d: (d["lista"], d["fecha"] or "", d["ruta"]))
        DOCS.write_text(json.dumps({"fuente": out["fuente"], "consultado": out["consultado"],
                                    "nota": "Copia exacta de cada archivo de la biblioteca de la Junta (Google Drive o docs.oversightboard.pr.gov), con su huella SHA-256. "
                                            "«fuente» es el enlace que publica la Junta; «url», la descarga directa. «sin_copia»: enlaces que no dieron un archivo (se enlaza el original).",
                                    "sin_copia": sorted(malos), "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    total = sum(len(archivos(r)) for L in salida.values() for r in L if not r.get("retirado"))
    res["copias"] = len(docs); res["archivos"] = total
    RES.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Junta de Supervisión: {', '.join(f'{k} {v}' for k, v in res['listas'].items())}; nuevos {res['nuevos']}, retirados {res['retirados']}; "
          f"copias {len(docs)} de {total} archivos ({res['copias_nuevas']} nuevas, {res['sin_copia']} sin copia), fallas {len(res['fallas'])}.")
    for x in res["revisar"]:
        print("⚠️ Revisar:", x)
    for x in res["fallas"][:50]:
        print("Falla:", x)
    return 0


if __name__ == "__main__":
    sys.exit(main())
