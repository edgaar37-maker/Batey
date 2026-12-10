#!/usr/bin/env python3
"""Informes de auditoría y de investigación de la Oficina de la Contralora de Puerto Rico (OCPR).

Fuente oficial: «Búsqueda de Informes de Auditoría / Investigaciones», https://iapconsulta.ocpr.gov.pr/
(enlazada desde ocpr.pr.gov). La tabla de la página se llena desde
/app/server/code/handler/InformesPublicos.ashx (DataTables, del lado del servidor), que devuelve por
cada informe: su número (OC-27-43…), título, tipo (Regular, Investigaciones…), entidad auditada,
rama (Ejecutiva, Judicial, Legislativa, Municipio), fecha de publicación, periodo auditado y el
enlace al documento (/OpenDoc.aspx?id=<GUID>&nombre=<número>).

  · Todo va tal cual lo publica la OCPR; un periodo «N/A» queda vacío. Nada se adivina.
  · Un informe que ya no aparece en la búsqueda no se borra: queda «retirado» con la fecha en que se
    notó su ausencia.
  · PDF: se copian (huella SHA-256 en data/fuentes/documentos-contralor-informes.json, que
    documentos.yml sube a R2) los publicados desde DESDE (por omisión 2025-01-01); los anteriores se
    enlazan al documento oficial. Un PDF guardado nunca se reemplaza: si la OCPR publica otro con la
    misma dirección, sale como «Revisar:». Se vuelve a bajar solo para comprobar su huella (--turno D/M
    o --verificar).

Corre en GitHub Actions (la OCPR no responde desde la nube de Claude).
Uso: python3 scripts/contralor_informes.py [--sin-pdf] [--desde AAAA-MM-DD] [--turno D/M | --verificar] [--tamanos N]
Escribe data/fuentes/contralor-informes.json, documentos-contralor-informes.json y el resumen
data/fuentes/.actualizacion/contralor-informes.json. Sale con 1 si la OCPR no respondió.
"""
import datetime, hashlib, http.cookiejar, json, random, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
OUT = FUENTES / "contralor-informes.json"
DOCS = FUENTES / "documentos-contralor-informes.json"
RES = FUENTES / ".actualizacion/contralor-informes.json"
BASE = "https://iapconsulta.ocpr.gov.pr"
API = BASE + "/app/server/code/handler/InformesPublicos.ashx"
args = sys.argv[1:]
SIN_PDF = "--sin-pdf" in args
DESDE = args[args.index("--desde") + 1] if "--desde" in args else "2025-01-01"
TURNO = tuple(map(int, args[args.index("--turno") + 1].split("/"))) if "--turno" in args else None
VERIFICAR = "--verificar" in args
TAMANOS = int(args[args.index("--tamanos") + 1]) if "--tamanos" in args else 0
COLS = ["NumInforme", "NombreInforme", "TipoInforme", "Entidad", "Rama", "Publicacion", "Inicio", "Fin", "Open", "BookAvailable"]
PAGINA = 10  # la OCPR sirve 10 por página; con otro «length» la paginación se desordena

cj = http.cookiejar.CookieJar()
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; investigacion-civica)")]


def intentar(fn, veces=4):
    for i in range(1, veces + 1):
        try:
            return fn()
        except Exception:
            if i == veces:
                raise
            time.sleep(5 * i)


def en_turno(clave):
    """El mismo PDF cae siempre en el mismo turno (--turno D/M: cada día se comprueba 1/M de los guardados)."""
    return TURNO is not None and int(hashlib.sha256(clave.encode()).hexdigest(), 16) % TURNO[1] == TURNO[0] % TURNO[1]


def leer(url, datos=None, h=None, timeout=180):
    return op.open(urllib.request.Request(url, datos, h or {}), timeout=timeout).read()


def fecha(s):
    """«11/25/2026 12:00:00 AM» (mes/día/año, como lo devuelve la OCPR) → 2026-11-25; «N/A» o vacío → None."""
    m = re.match(r"(\d{1,2})/(\d{1,2})/(\d{4})\b", (s or "").strip())
    if not m:
        return None
    try:
        return datetime.date(int(m.group(3)), int(m.group(1)), int(m.group(2))).isoformat()
    except ValueError:
        return None


def pagina(inicio, draw):
    d = {"draw": str(draw), "start": str(inicio), "length": str(PAGINA), "order[0][column]": "5", "order[0][dir]": "desc", "test": "true"}
    for i, c in enumerate(COLS):
        d[f"columns[{i}][data]"] = c
    b = leer(API, urllib.parse.urlencode(d).encode(), {"Content-Type": "application/x-www-form-urlencoded; charset=utf-8", "X-Requested-With": "XMLHttpRequest"})
    return json.loads(b.decode("utf-8"))


def informe(x):
    m = re.search(r'href="\.\./\.\./(OpenDoc\.aspx\?[^"]+)"', x.get("Open") or "")
    pub = x.get("Publicacion") or ""
    return {"id": x["ID"], "numero": (x.get("NumInforme") or "").strip(), "titulo": re.sub(r"\s+", " ", x.get("NombreInforme") or "").strip(),
            "tipo": (x.get("TipoInforme") or "").strip() or None, "entidad": re.sub(r"\s+", " ", x.get("Entidad") or "").strip(),
            "rama": (x.get("Rama") or "").strip() or None, "publicado": fecha(pub), "publicado_texto": pub.strip() or None,
            "desde": fecha(x.get("Inicio")), "hasta": fecha(x.get("Fin")),
            "url": urllib.parse.quote(BASE + "/" + m.group(1).replace("&amp;", "&"), safe=":/?&=%#+;,@") if m else None}  # la OCPR pone un espacio duro al final del nombre


def main():
    previo = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"informes": []}
    antes = {r["id"]: r for r in previo["informes"]}
    hoy = datetime.date.today().isoformat()
    res = {"informes": 0, "nuevos": [], "cambios": [], "retirados": [], "fallas": [], "revisar": [], "pdf_nuevos": 0}
    RES.parent.mkdir(exist_ok=True)
    vistos, total = {}, None
    try:
        intentar(lambda: leer(BASE + "/", timeout=90))
        inicio, vacias = 0, 0
        while total is None or inicio < total:
            j = intentar(lambda: pagina(inicio, 1))
            total = int(j["recordsTotal"])
            if not j["data"]:  # página vacía antes del final: la OCPR a veces corta; se espera y se reintenta
                vacias += 1
                if vacias > 4:
                    print(f"La búsqueda se detuvo en {inicio} de {total}.")
                    break
                time.sleep(15 * vacias); continue
            vacias = 0
            for x in j["data"]:
                r = informe(x); vistos.setdefault(r["id"], r)
            inicio += len(j["data"])  # la OCPR devuelve 10 por página aunque se pidan más
            time.sleep(0.3)
        if total < 1000 or len(vistos) < total * 0.98:
            raise RuntimeError(f"la búsqueda devolvió {len(vistos)} de {total} informes")
    except Exception as e:
        print(f"⚠️ La búsqueda de informes de la OCPR no respondió o vino incompleta: {e}")
        res["fallas"].append(str(e)); RES.write_text(json.dumps(res, ensure_ascii=False, indent=1))
        return 1
    lista = []
    for k, r in vistos.items():
        a = antes.get(k)
        r["primera_vez"] = a.get("primera_vez", hoy) if a else hoy
        if not a:
            res["nuevos"].append(r["numero"])
        else:
            cambio = {c: [a.get(c), r[c]] for c in ("numero", "titulo", "tipo", "entidad", "rama", "publicado", "desde", "hasta", "url") if a.get(c) != r[c]}
            if cambio:
                res["cambios"].append({"informe": r["numero"], "cambio": cambio})
        lista.append(r)
    for k, a in antes.items():
        if k in vistos:
            continue
        a = dict(a)
        if not a.get("retirado"):
            a["retirado"] = hoy; res["retirados"].append(a["numero"])
        lista.append(a)
    lista.sort(key=lambda r: (r["publicado"] or "", r["numero"]), reverse=True)
    incons = [{"numero": r["numero"], "nota": f"Fecha de publicación que no se entiende: «{r['publicado_texto']}»"} for r in lista if r["publicado_texto"] and not r["publicado"]]
    por_num = {}
    for r in lista:
        if not r.get("retirado"):
            por_num.setdefault(r["numero"], []).append(r["id"])
    incons += [{"numero": n, "nota": f"La OCPR publica {len(v)} documentos con este número."} for n, v in por_num.items() if len(v) > 1]
    res["informes"] = sum(1 for r in lista if not r.get("retirado"))
    out = {"fuente": "Oficina de la Contralora de Puerto Rico, Búsqueda de Informes de Auditoría / Investigaciones",
           "url": BASE + "/", "consultado": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "nota": "Cada informe de auditoría o de investigación que publica la OCPR, tal como lo muestra su búsqueda oficial: número, título, "
                   "tipo, entidad, rama, fecha de publicación, periodo auditado y documento.",
           "inconsistencias": incons, "informes": lista}
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    docs = json.loads(DOCS.read_text(encoding="utf-8"))["documentos"] if DOCS.exists() else []
    ya = {d["url"]: d for d in docs}
    if not SIN_PDF:
        for r in lista:
            url = r["url"]
            if r.get("retirado") or not url or not r["publicado"] or r["publicado"] < DESDE:
                continue
            if url in ya and not VERIFICAR and not en_turno(url):
                continue
            try:
                b = intentar(lambda: leer(url))
            except Exception as e:
                res["fallas"].append(f"PDF {r['numero']}: {e}"); continue
            if not b.startswith(b"%PDF"):
                res["fallas"].append(f"PDF {r['numero']}: no es un PDF"); continue
            h = hashlib.sha256(b).hexdigest()
            if url in ya:
                if ya[url]["sha256"] != h:
                    res["revisar"].append(f"Informe {r['numero']} de la OCPR: el PDF cambió de huella ({ya[url]['sha256'][:12]} → {h[:12]}); se conserva la copia guardada. Si aún no había copia en R2, la versión nueva va con ruta propia y fecha; ver «Documento que cambió en la fuente» en CLAUDE.md.")
                continue
            n = re.sub(r"[^a-z0-9-]", "", r["numero"].lower()) or r["id"][:8].lower()
            d = {"informe": r["numero"], "id": r["id"], "entidad": r["entidad"], "publicado": r["publicado"], "url": url,
                 "archivo": f"{r['numero']}.pdf", "ruta": f"contralor/{n}.pdf", "sha256": h, "bytes": len(b)}
            if any(x["ruta"] == d["ruta"] for x in docs):
                d["ruta"] = d["ruta"][:-4] + "-" + h[:8] + ".pdf"
            docs.append(d); ya[url] = d; res["pdf_nuevos"] += 1
            time.sleep(0.3)
        docs.sort(key=lambda d: (d["publicado"], d["informe"]))
        DOCS.write_text(json.dumps({"fuente": out["fuente"], "consultado": out["consultado"],
                                    "nota": f"PDF de cada informe publicado desde {DESDE}, tal como lo publica la OCPR, con su huella SHA-256.",
                                    "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    if TAMANOS:
        viejos = [r for r in lista if r["url"] and (not r["publicado"] or r["publicado"] < DESDE)]
        random.seed(1)
        tam = []
        for r in random.sample(viejos, min(TAMANOS, len(viejos))):
            try:
                tam.append(len(leer(r["url"], timeout=120)))
            except Exception:
                pass
        if tam:
            prom = sum(tam) / len(tam)
            print(f"Tamaño: {len(tam)} PDF de muestra, promedio {prom / 1e6:.2f} MB; {len(viejos)} anteriores a {DESDE} ≈ {prom * len(viejos) / 1e9:.1f} GB si se copiaran todos.")

    RES.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    tipos = {}
    for r in lista:
        if not r.get("retirado"):
            tipos[r["tipo"] or "—"] = tipos.get(r["tipo"] or "—", 0) + 1
    print(f"Informes de la OCPR: {res['informes']} ({', '.join(f'{k}: {v}' for k, v in sorted(tipos.items()))}); nuevos {len(res['nuevos'])}, "
          f"cambios {len(res['cambios'])}, retirados {len(res['retirados'])}, PDF nuevos {res['pdf_nuevos']}, fallas {len(res['fallas'])}, inconsistencias {len(incons)}.")
    for x in res["revisar"]:
        print("⚠️ Revisar:", x)
    for x in res["fallas"]:
        print("Falla:", x)
    return 0


if __name__ == "__main__":
    sys.exit(main())
