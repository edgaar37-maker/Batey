#!/usr/bin/env python3
"""Registro de Reglamentos del Departamento de Estado de Puerto Rico (Ley 38-2017, LPAU).

Fuente oficial: «Reglamentos Registrados» del Departamento de Estado,
http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx (enlazado desde estado.pr.gov).

Cómo se lee (la página es un formulario ASP.NET):
  · La página trae la lista de agencias (campo «Agencia») y los campos ocultos del formulario
    (__VIEWSTATE, __EVENTVALIDATION…). Una búsqueda sin filtro no devuelve nada, así que se busca
    agencia por agencia con «Status: Todos»; cada búsqueda devuelve todas sus filas, sin páginas.
  · Cada fila da el número del reglamento, el título (tal cual: a veces dice «Enmendado por…» o
    «Anulado por…»), la agencia, la fecha de radicación, el estatus (Activo, Enmendado, Derogado)
    y el enlace al PDF en español y, si lo hay, en inglés (/ReglamentosOnLine/Reglamentos/<n>.pdf).
  · Nada se adivina: si la fecha no se entiende queda vacía; un número que sale en dos agencias
    se guarda como está y se anota en «inconsistencias».
  · Un reglamento que ya no aparece en el registro no se borra: queda «retirado» con la fecha en
    que se notó su ausencia («retirado»).

PDF: se copian (huella SHA-256, data/fuentes/documentos-reglamentos-estado.json, que documentos.yml
sube a R2) los de los reglamentos radicados desde DESDE (por defecto 2025-01-01). Los anteriores
se enlazan al PDF oficial. Un PDF guardado nunca se vuelve a bajar ni se reemplaza; si el registro
publica otro archivo con el mismo número, sale como «Revisar:».

Corre en GitHub Actions (el registro no responde desde la nube de Claude).
Uso: python3 scripts/estado_reglamentos.py [--sin-pdf] [--desde AAAA-MM-DD] [--turno D/M | --verificar] [--tamanos N]
     (un PDF ya guardado se vuelve a bajar solo para comprobar su huella: los de su turno, o todos con --verificar)
     (--tamanos N: pide el tamaño de N PDF anteriores al azar, para estimar cuánto ocuparía copiarlos)
Escribe data/fuentes/reglamentos-estado.json, documentos-reglamentos-estado.json y el resumen
data/fuentes/.actualizacion/reglamentos.json. Sale con 1 si el registro no respondió.
"""
import datetime, hashlib, html as H, http.cookiejar, json, random, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
OUT = FUENTES / "reglamentos-estado.json"
DOCS = FUENTES / "documentos-reglamentos-estado.json"
RES = FUENTES / ".actualizacion/reglamentos.json"
BASE = "http://app.estado.gobierno.pr"
URL = BASE + "/ReglamentosOnLine/ReglOnLine.aspx"
args = sys.argv[1:]
SIN_PDF = "--sin-pdf" in args
DESDE = args[args.index("--desde") + 1] if "--desde" in args else "2025-01-01"
TURNO = tuple(map(int, args[args.index("--turno") + 1].split("/"))) if "--turno" in args else None
VERIFICAR = "--verificar" in args
TAMANOS = int(args[args.index("--tamanos") + 1]) if "--tamanos" in args else 0
# El registro escribe la fecha «26-Mar-1964» (mes en inglés o, a veces, en español: «26-Ago-2026») o, en
# registros viejos, «10/14/1969» (mes/día/año: hay días mayores que 12 en la segunda posición, nunca en la primera)
MESES = {m: i for i, m in enumerate("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(), 1)}
MESES.update({m: i for i, m in enumerate("Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic".split(), 1)})
ESTATUS = {"activo": "active", "enmendado": "amended", "derogado": "repealed"}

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


def leer(url, datos=None, timeout=180):
    r = op.open(url, datos, timeout=timeout)
    return r.read()


def texto(s):
    return re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def ocultos(t):
    return {n: H.unescape(v) for n, v in re.findall(r'<input type="hidden" name="([^"]+)" id="[^"]*" value="([^"]*)"', t)}


def agencias(t):
    sel = re.search(r'<select name="fldAgencia".*?</select>', t, re.S)
    vals = [H.unescape(v) for v in re.findall(r'<option[^>]*value="([^"]*)"', sel.group(0))] if sel else []
    return list(dict.fromkeys(v for v in vals if v.strip()))


def fecha(s):
    s = s.strip()
    m = re.fullmatch(r"(\d{1,2})-([A-Za-z]{3})-(\d{4})", s)
    u = re.fullmatch(r"(\d{1,2})/(\d{1,2})/(\d{4})", s)
    try:
        if m and m.group(2).title() in MESES:
            return datetime.date(int(m.group(3)), MESES[m.group(2).title()], int(m.group(1))).isoformat()
        if u:
            return datetime.date(int(u.group(3)), int(u.group(1)), int(u.group(2))).isoformat()
    except ValueError:
        pass
    return None


def filas(t, agencia):
    out = []
    for fila in re.findall(r"<tr>(.*?)</tr>", t, re.S):
        c = re.findall(r"<td[^>]*>(.*?)</td>", fila, re.S)
        if len(c) < 5:
            continue
        es = re.search(r'title="Español"\s+href="([^"]+)"', fila)
        en = re.search(r'title="Inglés"\s+href="([^"]+)"', fila)
        f = texto(c[3])
        out.append({"numero": texto(c[0]), "titulo": texto(c[1]), "agencia": texto(c[2]) or agencia,
                    "radicado": fecha(f), "radicado_texto": f, "estatus": texto(c[4]),
                    "pdf": BASE + H.unescape(es.group(1)) if es else None,
                    "pdf_ingles": BASE + H.unescape(en.group(1)) if en else None})
    return out


def buscar(t0, agencia):
    d = ocultos(t0)
    d.update({"fldNumero": "", "fldTitulo": "", "fldAgencia": agencia, "txtStatus": "Todos", "btnSearch": "Buscar Reglamento"})
    return leer(URL, urllib.parse.urlencode(d).encode()).decode("utf-8", "replace")


def clave(r):
    return f"{r['numero']}|{r['agencia']}"


def main():
    previo = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"reglamentos": []}
    antes = {clave(r): r for r in previo["reglamentos"]}
    hoy = datetime.date.today().isoformat()
    res = {"reglamentos": 0, "nuevos": [], "cambios": [], "retirados": [], "fallas": [], "revisar": [], "pdf_nuevos": 0}
    try:
        t0 = intentar(lambda: leer(URL, timeout=90).decode("utf-8", "replace"))
        ags = agencias(t0)
        if len(ags) < 50:
            raise RuntimeError(f"solo {len(ags)} agencias en el formulario")
    except Exception as e:
        print(f"⚠️ El registro de reglamentos del Departamento de Estado no respondió: {e}")
        res["fallas"].append(str(e)); RES.parent.mkdir(exist_ok=True); RES.write_text(json.dumps(res, ensure_ascii=False, indent=1))
        return 1
    vistos, fallidas = {}, []
    for i, ag in enumerate(ags):
        try:
            t = intentar(lambda: buscar(t0, ag))
        except Exception as e:
            fallidas.append(ag); res["fallas"].append(f"{ag}: {e}"); continue
        for r in filas(t, ag):
            vistos.setdefault(clave(r), r)
        time.sleep(0.5)
    if fallidas and len(fallidas) > len(ags) // 4:
        print(f"⚠️ El registro falló en {len(fallidas)} de {len(ags)} agencias; no se cambia nada.")
        RES.parent.mkdir(exist_ok=True); RES.write_text(json.dumps(res, ensure_ascii=False, indent=1))
        return 1
    lista = []
    for k, r in vistos.items():
        a = antes.get(k)
        r["primera_vez"] = a.get("primera_vez", hoy) if a else hoy
        if not a:
            res["nuevos"].append(k)
        else:
            cambio = {c: [a.get(c), r[c]] for c in ("titulo", "estatus", "radicado", "pdf", "pdf_ingles") if a.get(c) != r[c]}
            if cambio:
                res["cambios"].append({"reglamento": k, "cambio": cambio})
        lista.append(r)
    # Los que ya no aparecen (y cuya agencia sí se leyó) quedan «retirados»; nunca se borran
    for k, a in antes.items():
        if k in vistos:
            continue
        a = dict(a)
        if a["agencia"] in fallidas or a.get("retirado"):
            lista.append(a); continue
        a["retirado"] = hoy
        res["retirados"].append(k); lista.append(a)
    lista.sort(key=lambda r: (int(re.sub(r"\D", "", r["numero"]) or 0), r["numero"], r["agencia"]))
    # Inconsistencias visibles: mismo número en dos agencias, fecha que no se entiende
    por_num = {}
    for r in lista:
        if not r.get("retirado"):
            por_num.setdefault(r["numero"], []).append(r["agencia"])
    incons = [{"numero": n, "nota": "El registro lo muestra en varias agencias: " + "; ".join(a)} for n, a in por_num.items() if len(a) > 1]
    incons += [{"numero": r["numero"], "nota": f"Fecha de radicación que no se entiende: «{r['radicado_texto']}»"}
               for r in lista if r["radicado_texto"] and not r["radicado"]]
    res["reglamentos"] = sum(1 for r in lista if not r.get("retirado"))
    out = {"fuente": "Departamento de Estado de Puerto Rico, Registro de Reglamentos («Reglamentos Registrados»)",
           "url": URL, "consultado": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "nota": "Cada reglamento radicado en el Departamento de Estado según la Ley 38-2017 (LPAU), tal como lo muestra el registro "
                   "oficial: número, título, agencia, fecha de radicación, estatus y PDF. Se lee agencia por agencia con «Status: Todos».",
           "agencias": len(ags), "agencias_fallidas": fallidas, "inconsistencias": incons, "reglamentos": lista}
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    # PDF de los reglamentos recientes
    docs = json.loads(DOCS.read_text(encoding="utf-8"))["documentos"] if DOCS.exists() else []
    for d in docs:
        d.setdefault("archivo", urllib.parse.unquote(d["url"].rsplit("/", 1)[-1]))
    ya = {d["url"]: d for d in docs}
    if not SIN_PDF:
        for r in lista:
            if r.get("retirado") or not r["radicado"] or r["radicado"] < DESDE:
                continue
            for url, idioma in ((r["pdf"], "es"), (r["pdf_ingles"], "en")):
                # Un PDF ya guardado se vuelve a bajar solo para comprobar su huella: en su turno o con --verificar
                if not url or (url in ya and not VERIFICAR and not en_turno(url)):
                    continue
                try:
                    b = intentar(lambda: leer(url))
                except Exception as e:
                    res["fallas"].append(f"PDF {url}: {e}"); continue
                if not b.startswith(b"%PDF"):
                    res["fallas"].append(f"PDF {url}: no es un PDF"); continue
                h = hashlib.sha256(b).hexdigest()
                if url in ya:
                    if ya[url]["sha256"] != h:
                        res["revisar"].append(f"Reglamento {r['numero']} ({r['agencia']}): el PDF {url} cambió de huella "
                                              f"({ya[url]['sha256'][:12]} → {h[:12]}); se conserva la copia guardada.")
                    continue
                n = re.sub(r"[^0-9A-Za-z-]", "", r["numero"]) or "sin-numero"
                d = {"reglamento": r["numero"], "agencia": r["agencia"], "radicado": r["radicado"], "idioma": idioma,
                     "url": url, "archivo": urllib.parse.unquote(url.rsplit("/", 1)[-1]), "ruta": f"reglamentos-estado/{n}{'-ingles' if idioma == 'en' else ''}.pdf",
                     "sha256": h, "bytes": len(b)}
                if any(x["ruta"] == d["ruta"] for x in docs):
                    d["ruta"] = d["ruta"][:-4] + "-" + h[:8] + ".pdf"
                docs.append(d); ya[url] = d; res["pdf_nuevos"] += 1
                time.sleep(0.3)
        docs.sort(key=lambda d: (d["radicado"], d["reglamento"], d["idioma"]))
        DOCS.write_text(json.dumps({"fuente": out["fuente"], "consultado": out["consultado"],
                                    "nota": f"PDF de cada reglamento radicado desde {DESDE}, tal como lo publica el registro oficial, con su huella SHA-256.",
                                    "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    if TAMANOS:
        viejos = [r for r in lista if r["pdf"] and (not r["radicado"] or r["radicado"] < DESDE)]
        random.seed(1)
        muestra = random.sample(viejos, min(TAMANOS, len(viejos)))
        tam = []
        for r in muestra:
            try:
                rq = urllib.request.Request(r["pdf"], method="HEAD")
                tam.append(int(op.open(rq, timeout=60).headers.get("Content-Length") or 0))
            except Exception:
                pass
        if tam:
            prom = sum(tam) / len(tam)
            n_en = sum(1 for r in viejos if r["pdf_ingles"])
            print(f"Tamaño: {len(tam)} PDF de muestra, promedio {prom / 1e6:.2f} MB; {len(viejos)} anteriores a {DESDE} "
                  f"(+{n_en} en inglés) ≈ {prom * (len(viejos) + n_en) / 1e9:.1f} GB si se copiaran todos.")

    RES.parent.mkdir(exist_ok=True)
    RES.write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    est = {}
    for r in lista:
        if not r.get("retirado"):
            est[r["estatus"]] = est.get(r["estatus"], 0) + 1
    print(f"Reglamentos: {res['reglamentos']} en {len(ags)} agencias ({', '.join(f'{k}: {v}' for k, v in sorted(est.items()))}); "
          f"nuevos {len(res['nuevos'])}, cambios {len(res['cambios'])}, retirados {len(res['retirados'])}, "
          f"PDF nuevos {res['pdf_nuevos']}, agencias que fallaron {len(fallidas)}, inconsistencias {len(incons)}.")
    for x in res["revisar"]:
        print("⚠️ Revisar:", x)
    return 0


if __name__ == "__main__":
    sys.exit(main())
