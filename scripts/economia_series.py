#!/usr/bin/env python3
"""Series de la pestaña Economía: cada cifra sale del documento oficial de quien la produce, con el
lugar exacto (hoja, columna y fila, o página) → data/fuentes/economia-series.json.

Los informes del repertorio se leen de su copia en R2, con la huella comprobada. Los del Censo se bajan
del original y se apunta su huella (la copia en R2 la hace documentos.yml por fuentes-citadas.json).
El desempleo se lee del servicio público del BLS. Una cifra que no aparece tal cual en el documento, o
dos documentos que no cuadran, detienen el programa: nunca se adivina ni se rellena un año que falta.

Uso: python3 scripts/economia_series.py   (corre en .github/workflows/economia-series.yml)
Las migraciones las genera scripts/generar-economia.mjs."""
import csv, hashlib, io, json, os, re, subprocess, sys, tempfile, time, urllib.parse, urllib.request, zipfile
from datetime import date
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extraer_datos import leer_xlsx
from fuentes_citadas import cita_id

SAL = "data/fuentes/economia-series.json"
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev/"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}
DOCS = json.load(open("data/fuentes/documentos-estadisticas.json", encoding="utf-8"))["documentos"]
APE = "apendice-estadistico-del-informe-economico-al-gobernador"

def copia(u, h):
    """Ruta en R2 de la copia de un documento citado, solo si su huella es la misma que se acaba de leer."""
    with open("data/fuentes/documentos-citados.json", encoding="utf-8") as f: L = json.load(f)["documentos"]
    return next((d["ruta"] for d in L if d["url"] == urllib.parse.unquote(u) and d["sha256"] == h), None)


def baja(u, datos=None):
    for i in range(4):
        try:
            h = dict(UA, **({"Content-Type": "application/json"} if datos else {}))
            return urllib.request.urlopen(urllib.request.Request(u, datos, h), timeout=120).read()
        except Exception:
            if i == 3: raise
            time.sleep(4 * (i + 1))

_c = {}
def informe(producto, patron):
    """El archivo más reciente del informe cuya ruta cumple el patrón: (registro del inventario, bytes)."""
    L = sorted((d for d in DOCS if d["producto"] == producto and re.search(patron, d["ruta"])), key=lambda d: re.search(r"20\d\d(-\d\d)?", d["ruta"].rsplit("/", 1)[1]).group())
    d = L[-1]
    if d["ruta"] not in _c:
        b = baja(R2 + d["ruta"])
        if hashlib.sha256(b).hexdigest() != d["sha256"]: sys.exit(f"Huella distinta: {d['ruta']}")
        _c[d["ruta"]] = b
    return d, _c[d["ruta"]]

def dentro(b, patron):
    z = zipfile.ZipFile(io.BytesIO(b)); n = [x for x in z.namelist() if re.search(patron, x)]
    if len(n) != 1: sys.exit(f"Se esperaba un archivo «{patron}» en el ZIP: {n}")
    return n[0], z.read(n[0])

def paginas(b):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
        t.write(b); t.flush()
        return subprocess.run(["pdftotext", "-layout", t.name, "-"], capture_output=True, text=True, check=True).stdout.split("\f")

lim = lambda v: re.sub(r"\s+", " ", str("" if v is None else v)).strip()
num = lambda s: float(s.replace(",", ""))

def de_hoja(producto, zip_, xlsx, hoja, fila, anios=None, dec=1):
    """La primera fila con ese rótulo debajo de la fila de años (o la de encima, si la hoja trae las cifras una fila más arriba): un punto por columna."""
    d, b = informe(producto, zip_); nom, x = dentro(b, xlsx); R = next(f for h, f in leer_xlsx(x).items() if h.strip() == hoja)
    cab = next(i for i, r in enumerate(R) if sum(bool(re.fullmatch(r"20\d\d\s*[rp]?", lim(int(c) if isinstance(c, float) and c == int(c) else c))) for c in r) >= 5)
    if fila.startswith("encima de "): i = next(i for i, r in enumerate(R) if i > cab and r and lim(r[0]) == fila[10:]); f = R[i - 1]
    else: f = next(r for r in R[cab + 1:] if r and lim(r[0]) == fila)
    out = []
    for i, c in enumerate(R[cab]):
        t = lim(int(c) if isinstance(c, float) and c == int(c) else c); m = re.fullmatch(r"(20\d\d)\s*([rp]?)", t)
        if not m or i >= len(f) or not isinstance(f[i], (int, float)): continue
        a = int(m.group(1))
        if anios and a not in anios: continue
        out.append({"a": a, "v": round(f[i], dec), "e": m.group(2) or None, "producto": producto, "url": d["url"], "ruta": d["ruta"], "sha256": d["sha256"], "pagina": None,
                    "lugar": f"{nom}, hoja «{hoja}», columna {t}, fila {fila}"})
    if not out: sys.exit(f"Sin cifras: {nom} {hoja} {fila}")
    return out

def une(*L):
    P = {}
    for l in L:
        for p in l: P[p["a"]] = p  # el documento más reciente manda
    return [P[a] for a in sorted(P)]

def participacion():
    d, b = informe("empleo-y-desempleo-waal0", r"2026-\d\d\.zip$|202[7-9]-\d\d\.zip$"); nom, x = dentro(b, r"(?i)EMPLEO Y DESEMPLEO.*\.pdf$")
    for n, p in enumerate(paginas(x), 1):
        F = [m for m in (re.match(r"\s*(20\d\d)\s?(R|P|\d/)?\s+([\d,]+)\s+([\d,]+)\s+(\d\d\.\d)\s", l) for l in p.split("\n")) if m]
        if len(F) >= 8 and "articipa" in p: break
    else: sys.exit("No se encontró la tabla de participación laboral")
    out = []
    for m in F:
        pob, grupo, t = num(m.group(3)), num(m.group(4)), float(m.group(5))
        if abs(grupo / pob * 100 - t) > .11: sys.exit(f"Participación {m.group(1)} no cuadra")
        out.append({"a": int(m.group(1)), "v": t, "e": "r" if m.group(2) == "R" else None, "producto": d["producto"], "url": d["url"], "ruta": d["ruta"], "sha256": d["sha256"], "pagina": n, "lugar": f"{nom}, promedios anuales"})
    return out

def recaudos_cierre():
    """El año fiscal que cerró después del Apéndice: informe de Hacienda de junio (acumulado de julio a junio)."""
    d, b = informe("ingresos-netos-al-fondo-general", r"2026-06\.pdf$")
    for n, p in enumerate(paginas(b), 1):
        for l in p.split("\n"):
            if l.strip().startswith("Ingreso Neto al Fondo General"):
                print("Hacienda junio:", re.sub(r"\s+", " ", l)); return d, n, [num(x) for x in re.findall(r"\d[\d,]{6,}", l)], p
    sys.exit("Sin total en el informe de Hacienda")

CB = "https://www2.census.gov/library/publications/"
CENSO = {  # informe del Censo → (año de la segunda columna)
 "pov": [("https://www.census.gov/content/dam/Census/library/publications/2023/acs/acsbr-016.pdf", 2022), (CB + "2024/demo/acsbr-022.pdf", 2023), (CB + "2025/demo/acsbr-026.pdf", 2024), (CB + "2026/demo/acsbr-029.pdf", 2025)],
 "medinc": [("https://www.census.gov/content/dam/Census/library/publications/2023/acs/acsbr-017.pdf", 2022), (CB + "2024/demo/acsbr-023.pdf", 2023), (CB + "2025/demo/acsbr-025.pdf", 2024), (CB + "2026/demo/acsbr-028.pdf", 2025)]}

def censo(k):
    out, antes = [], None
    for u, a in CENSO[k]:
        b = baja(u); h = hashlib.sha256(b).hexdigest(); P = paginas(b)
        def punto(anio, v, n): return {"a": anio, "v": v, "e": None, "producto": cita_id(u), "url": u, "ruta": copia(u, h), "sha256": h, "pagina": n, "lugar": "Fila Puerto Rico" + (f", en dólares de {anio}" if k == "medinc" else "")}
        hit = None
        for n, p in enumerate(P, 1):
            for l in p.split("\n"):
                m = re.match(r"\s*Puerto Rico[ .]+(\S.*)$", l)
                if not m: continue
                c = [re.sub(r"[*^]", "", x) for x in m.group(1).split()]
                if k == "pov" and len(c) >= 8 and re.fullmatch(r"\d,\d{3},\d{3}", c[0]): hit = (n, float(c[2]), float(c[6]))
                if k == "medinc" and len(c) >= 6 and re.fullmatch(r"\d\d,\d{3}", c[0]): hit = (n, num(c[0]), num(c[2]))
        if not hit: sys.exit(f"Sin fila de Puerto Rico: {u}")
        # Pobreza: el año anterior de cada informe tiene que coincidir con el informe anterior
        if k == "pov":
            if antes is not None and antes != hit[1]: sys.exit(f"Pobreza {a - 1} no coincide entre informes")
            if antes is None: out.append(punto(a - 1, hit[1], hit[0]))
            antes = hit[2]
        out.append(punto(a, hit[2], hit[0]))
    return out

def poblacion():
    out = []
    for u, ini, fin in (("https://www2.census.gov/programs-surveys/popest/datasets/2010-2020/state/totals/nst-est2020-alldata.csv", 2010, 2019), ("https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/NST-EST2025-ALLDATA.csv", 2020, 2025)):
        b = baja(u); h = hashlib.sha256(b).hexdigest()
        r = next(x for x in csv.DictReader(io.StringIO(b.decode("latin-1").lstrip("\ufeffï»¿"))) if x["NAME"] == "Puerto Rico")
        for a in range(ini, fin + 1):
            out.append({"a": a, "v": int(r[f"POPESTIMATE{a}"]), "e": None, "producto": cita_id(u), "url": u, "ruta": copia(u, h), "sha256": h, "pagina": None, "lugar": f"Fila Puerto Rico, columna POPESTIMATE{a}"})
    return out

def bls(serie):
    pub, out = "https://data.bls.gov/timeseries/" + serie, {}
    for i in range(1976, date.today().year + 1, 10):
        r = json.loads(baja(f"https://api.bls.gov/publicAPI/v2/timeseries/data/{serie}?startyear={i}&endyear={i + 9}&annualaverage=true"))
        S = r.get("Results", {}).get("series", [{}])[0].get("data", [])
        if r["status"] != "REQUEST_SUCCEEDED": sys.exit(f"BLS: {r}")
        M = {}
        for x in S:
            if x["value"] != "-": M.setdefault(int(x["year"]), {})[x["period"]] = float(x["value"])
        for a, m in M.items():
            # Con el promedio anual del BLS; sin él (la versión pública a veces no lo da), no se calcula
            if "M13" in m: out[a] = {"a": a, "v": m["M13"], "e": None, "producto": cita_id(pub), "url": pub, "ruta": None, "sha256": None, "pagina": None, "lugar": f"Serie {serie}, promedio anual de {a}"}
        print("BLS", i, len(M), "años;", sum("M13" in m for m in M.values()), "con promedio", r.get("message"))
    return [out[a] for a in sorted(out)]

IEG13 = "https://docs.pr.gov/files/JP-Junta%20de%20Planificacion/Programa%20de%20Planificaci%C3%B3n%20Econ%C3%B3mica%20y%20Social/Informe%20Economico%20Gobernadora/Informe-Economico-al-Gobernador-2013.pdf"
def informe_2013(tabla, fila, anios, _p={}):
    """Los años anteriores a los que traen los Apéndices en Excel: el Informe Económico al Gobernador de 2013 (PDF)."""
    if not _p:
        b = baja(IEG13); _p.update(h=hashlib.sha256(b).hexdigest(), P=paginas(b))
    for n, p in enumerate(_p["P"], 1):
        if not re.search(rf"TABLA {tabla} - ", p): continue
        Y = next(([int(y) for y in re.findall(r"\b(20\d\d)[rp]?\b", l)] for l in p.split("\n") if len(re.findall(r"\b20\d\d[rp]?\b", l)) == 10), None)
        l = next((l for l in p.split("\n") if l.strip().startswith(fila)), None)
        if not Y or not l: continue
        V = [num(x) for x in re.findall(r"\d[\d,]*\.\d", l)]
        if len(V) != len(Y): sys.exit(f"Tabla {tabla}: {len(V)} cifras para {len(Y)} años")
        return [{"a": a, "v": v, "e": None, "producto": cita_id(IEG13), "url": IEG13, "ruta": copia(IEG13, _p["h"]), "sha256": _p["h"], "pagina": n,
                 "lugar": f"Informe Económico al Gobernador 2013, Tabla {tabla}, fila {fila}, columna {a}"} for a, v in zip(Y, V) if a in anios]
    sys.exit(f"Sin la tabla {tabla} en el informe de 2013")

OGPC = "https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Reportes-Presupuesto/FY27-Consolidado-po-%20Concepto-y-Origen.pdf"
INST = "https://hacienda.pr.gov/sites/default/files/inst_individuos_2025_27_feb_262.pdf"

APE25 = "Junta de Planificación"
# Rótulo de la fila en la hoja del Apéndice → serie. «encima de X»: la hoja trae las cifras una fila más arriba que su rótulo.
FED_PERSONAS = {"seguro_social": ("Seguro Social", "Beneficios de Seguro Social"), "medicare": ("Medicare", "Beneficios de Medicare"), "nutricion": ("Asistencia Nutricional", "Asistencia Nutricional"),
 "veteranos": ("Beneficios a veteranos", "Beneficios a veteranos"), "desastre": ("Ayuda a familias en áreas de desastre", "áreas de desastre"), "vivienda": ("Ayuda para la vivienda", "Ayuda para la vivienda"),
 "rehabilitacion": ("Rehabilitación de vivienda", "Rehabilitación de vivienda"), "becas": ("Becas", "Becas"), "industrias": ("Subsidios a industrias", "Subsidios a industrias"), "retiro": ("Pensiones del sistema federal de retiro", "de retiro"),
 "prestamos": ("Cancelaciones de préstamos", "Cancelaciones de préstamos"), "sin_fines": ("Transferencias a instituciones privadas sin fines de lucro", "privadas sin fines de lucro (1)"), "otros": ("Otras transferencias a individuos", "Otros (2)")}
FED_GOBIERNO = {"total": ("Aportaciones federales al gobierno, total", "Total"), "salud": ("Departamento de Salud", "Departamento de Salud"), "vivienda": ("Departamento de la Vivienda", "Departamento de la Vivienda"), "educacion": ("Departamento de Educación", "Departamento de Educación"),
 "municipios": ("Municipios", "encima de Municipios"), "carreteras": ("Autoridad de Carreteras y Transportación", "y Transportación (1)"), "puertos": ("Autoridad de los Puertos", "Autoridad de los Puertos"), "acueductos": ("Autoridad de Acueductos y Alcantarillados", "y Alcantarillados"),
 "upr": ("Universidad de Puerto Rico", "Universidad de Puerto Rico (1)"), "familia": ("Departamento de la Familia", "Departamento de la Familia"), "desempleo": ("Fondo en Fideicomiso del Seguro por Desempleo", "Fondo en Fideicomiso del Seguro"), "ddec": ("Departamento de Desarrollo Económico y Comercio", "y Comercio"),
 "energia": ("Autoridad de Energía Eléctrica", "Autoridad de Energía Eléctrica"), "emergencias": ("Fondos de manejo de emergencias y desastres, sin especificar la agencia", "encima de y desastres (2)"), "covid": ("Fondos COVID, sin especificar la agencia", "encima de Fondos COVID (2)")}
# Lo que no lleva fila propia en la página (suma de estas partes + lo demás = total): solo para comprobar la hoja
RESTO_GOB = ("Gobierno central", "Empresas públicas")

# La propia hoja 21 no suma su total en estos años (partes − total, en millones); la página lo avisa. 2021: es casi la «Rehabilitación de vivienda» (922.0).
HOJA21 = {2016: -22.4, 2017: 3.2, 2018: -22.8, 2019: -21.6, 2021: 921.9}

def federales():
    out = {"fp_" + k: (n, "millones de dólares", "fiscal", APE25, de_hoja(APE, r"/2025\.zip$", r"\.xlsx$", "21", f)) for k, (n, f) in FED_PERSONAS.items()}
    out.update({"fg_" + k: (n, "millones de dólares", "fiscal", APE25, de_hoja(APE, r"/2025\.zip$", r"\.xlsx$", "22", f)) for k, (n, f) in FED_GOBIERNO.items()})
    v = lambda L: {p["a"]: p["v"] for p in L}
    tot, partes = v(de_hoja(APE, r"/2025\.zip$", r"\.xlsx$", "21", "Gobierno federal, total")), [v(out["fp_" + k][4]) for k in FED_PERSONAS]
    for a, t in tot.items():
        d = round(sum(x.get(a, 0) for x in partes) - t - HOJA21.get(a, 0), 1)
        if abs(d) > 1.5: sys.exit(f"Tabla 21, {a}: las partes suman {sum(x.get(a, 0) for x in partes):.1f} y el total es {t}")
    gt = v(out["fg_total"][4]); g = [v(out["fg_" + k][4]) for k in ("municipios", "emergencias", "covid", "desempleo")] + [v(de_hoja(APE, r"/2025\.zip$", r"\.xlsx$", "22", f)) for f in RESTO_GOB]
    for a, t in gt.items():
        d = t - sum(x.get(a, 0) for x in g)
        print(f"Tabla 22, {a}: total {t}, diferencia con sus partes {d:.1f}")
        if a >= 2020 and abs(d) > 1.5: sys.exit("Tabla 22: las partes no cuadran con el total")  # hasta 2019 la propia hoja no cuadra (hasta 60 millones, en 2019): «Otras» se calcula y lo absorbe
    return out

def filas_pdf(u, unidad, productor, columnas, filas, anios, pagina=lambda p: True):
    """Series de una tabla en PDF: {id: (nombre, rótulo de la fila)}; cada rótulo tiene que salir una sola vez."""
    b = baja(u); h = hashlib.sha256(b).hexdigest(); out = {}
    L = [(n, l) for n, p in enumerate(paginas(b), 1) for l in p.split("\n") if pagina(p)]
    for k, (nombre, fila) in filas.items():
        F = [(n, l) for n, l in L if re.match(r"\s*" + re.escape(fila) + r"\s{2,}", l)]
        if len(F) != 1: sys.exit(f"La fila «{fila}» sale {len(F)} veces en {u}")
        n, l = F[0]; V = re.findall(r"\(?-?[\d,]+(?:\.\d+)?\)?|-", l[l.index(fila) + len(fila):])
        if len(V) < columnas: sys.exit(f"Faltan columnas en «{fila}»: {l}")
        out[k] = (nombre, unidad, "fiscal", productor, [{"a": a, "v": num(V[i]) if V[i] != "-" else 0, "e": e, "producto": cita_id(u), "url": u, "ruta": copia(u, h), "sha256": h, "pagina": n, "lugar": f"Página {n}, fila {fila}, columna {c}"} for a, i, e, c in anios])
    return out

USO = {"incentivos": ("Incentivos y subsidios al bienestar social", "Incentivos y Subsidios al Bienestar Social"), "nomina": ("Nómina y costos relacionados", "Nómina y Costos Relacionados"), "englobadas": ("Asignaciones englobadas", "Asignaciones Englobadas"),
 "pensiones": ("Plan de pensiones (PayGo)", "Plan de Pensiones (PayGo)"), "aportaciones": ("Aportaciones a entidades no gubernamentales", "Aportaciones a Entidades no Gubernamentales"), "profesionales": ("Servicios profesionales", "Servicios Profesionales"),
 "comprados": ("Servicios comprados", "Servicios Comprados"), "deuda": ("Amortización de la deuda", "Amortización de la Deuda"), "mejoras": ("Inversión en mejoras permanentes", "Inversión en Mejoras Permanentes"), "donativos": ("Donativos, subsidios y otras distribuciones", "Donativos, Subsidios y Otras Distribuciones"),
 "materiales": ("Materiales y suministros", "Materiales y Suministros"), "otros": ("Otros gastos", "Otros Gastos"), "facilidades": ("Facilidades y pagos por servicios públicos", "Facilidades y Pagos por Servicios Públicos"), "upr": ("Universidad de Puerto Rico", "Universidad de PR (UPR)"),
 "pareo": ("Pareo de fondos federales", "Asignación Pareo de Fondos Federales"), "equipo": ("Compra de equipo", "Compra de Equipo"), "transportacion": ("Transportación y subsistencia", "Gastos de Transportación y Subsistencia"), "anuncios": ("Anuncios y pautas en medios", "Anuncios y Pautas en Medios"),
 "atrasadas": ("Deudas de años anteriores", "Pago de Deudas Contraídas en Años Anteriores"), "reserva": ("Reserva presupuestaria", "Reserva Presupuestaria")}
ORIGEN = {"general": ("Fondo General", "Subtotal Fondo General"), "federal": ("Fondos federales", "Subtotal Fondos Federales"), "especial": ("Ingresos propios y otros fondos especiales", "Subtotal Fondos Ingresos Especiales (SRF's)")}

def presupuesto_ogp():
    A = [(2025, 0, None, "2025 Gastado"), (2026, 1, None, "2026 Aprobado"), (2027, 2, None, "2027 Aprobado")]; OGP = "Oficina de Gerencia y Presupuesto"
    out = filas_pdf(OGPC, "miles de dólares", OGP, 3, {**{"uso_" + k: v for k, v in USO.items()}, **{"origen_" + k: v for k, v in ORIGEN.items()}}, A)
    t = open("data/data.js", encoding="utf-8").read(); total = json.loads(t[t.index("{"):t.rindex("}") + 1])["org"]["total"]
    for pre in ("uso_", "origen_"):
        for i, a in enumerate((2025, 2026, 2027)):
            suma = sum(s[4][i]["v"] for k, s in out.items() if k.startswith(pre))
            print(f"OGP {pre}{a}: {suma:,.0f}, total {total[i]:,}")
            if abs(suma - total[i]) > 12: sys.exit("El presupuesto por concepto u origen no suma el total consolidado")
    return out

IMP = {"corporaciones": ("Contribución sobre ingresos: corporaciones", "Corporaciones"), "ivu": ("Impuesto sobre Ventas y Uso (IVU)", "Impuesto sobre Ventas y Uso (IVU)"), "individuos": ("Contribución sobre ingresos: individuos", "Individuos"), "no_residentes": ("Contribución retenida a no residentes", "Retenida a No Residentes"),
 "vehiculos": ("Arbitrio de vehículos de motor", "Vehículos de Motor"), "petroleo": ("Arbitrio de productos del petróleo", "Productos del Petróleo"), "sociedades": ("Contribución sobre ingresos: sociedades", "Sociedades"), "alcohol": ("Bebidas alcohólicas", "Bebidas Alcohólicas, Total")}

def impuestos():
    """De qué impuestos sale el Fondo General: informe de Hacienda de junio, acumulado de julio a junio."""
    d, b = informe("ingresos-netos-al-fondo-general", r"2026-06\.pdf$"); out = {}
    P = paginas(b); n = next(i for i, p in enumerate(P) if re.search(r"July to June", p)); L = P[n].split("\n")
    if not re.search(r"2024-2025\s+2025-2026\s+2024-2025\s+2025-2026", P[n]): sys.exit("El informe de Hacienda de junio cambió de columnas")
    for k, (nombre, fila) in {**{"imp_" + k: v for k, v in IMP.items()}, "imp_total": ("Ingreso neto al Fondo General, en miles", "Ingreso Neto al Fondo General")}.items():
        F = [l for l in L if re.match(r"\s*" + re.escape(fila) + r"\s{2,}", l)]  # «Vehículos de Motor» sale primero en los arbitrios y luego en las licencias
        if not F: sys.exit(f"Sin la fila «{fila}» en el informe de Hacienda")
        V = [num(x) for x in re.findall(r"\d[\d,]*", F[0][F[0].index(fila) + len(fila):])]
        out[k] = (nombre, "miles de dólares", "fiscal", "Departamento de Hacienda", [{"a": a, "v": V[i], "e": e, "producto": d["producto"], "url": d["url"], "ruta": d["ruta"], "sha256": d["sha256"], "pagina": n + 1, "lugar": f"Página {n + 1}, fila {fila}, columna {c}"} for a, i, e, c in ((2025, 2, None, "julio a junio 2024-2025"), (2026, 3, "p", "julio a junio 2025-2026"))])
    for i in (0, 1):
        s = sum(x[4][i]["v"] for k, x in out.items() if k != "imp_total"); print("Hacienda, suma de los impuestos con fila propia", s, "de", out["imp_total"][4][i]["v"])
        if s >= out["imp_total"][4][i]["v"]: sys.exit("Los impuestos suman más que el total")
    return out

ORD = ("uno", "dos", "tres", "cuatro", "cinco")
def tramos():
    """Tramos de la contribución regular a individuos (instrucciones de la planilla 2025). Cada «más» impreso tiene que ser la suma de los tramos anteriores."""
    b = baja(INST); h = hashlib.sha256(b).hexdigest(); P = paginas(b)
    n = next(i for i, p in enumerate(P, 1) if "TABLA PARA EL CÓMPUTO DE LA CONTRIBUCIÓN" in p and "En exceso de $61,500" in p); p = P[n - 1]
    m = re.search(r"No mayor de \$([\d,]+)\s+(\d+)%", p); T = [(0, float(m.group(2)), 0.0)]; tope = num(m.group(1))
    for m in re.finditer(r"En exceso de \$([\d,]+),?\s+(?:\$([\d,]+) más el )?(\d+)%", p): T.append((num(m.group(1)), float(m.group(3)), num(m.group(2) or "0")))
    if len(T) != 5 or T[1][0] != tope: sys.exit(f"Tramos inesperados: {T}")
    for i in range(1, 5):
        c = sum((T[j + 1][0] - T[j][0]) * T[j][1] / 100 for j in range(i))
        if abs(c - T[i][2]) > .5: sys.exit(f"El tramo {i + 1} no cuadra: {c} y la tabla dice {T[i][2]}")
    q = next(i for i, x in enumerate(P, 1) if "La Sección 1021.01(c) del Código establece" in x)
    if not (re.search(r"determinada será el 95%", P[q - 1]) and re.search(r"no exceda de \$100,000", P[q - 1]) and re.search(r"determinada será el 92%", P[q - 1])): sys.exit("Cambió el texto del ajuste de la línea 17")
    H = "Departamento de Hacienda"
    s = lambda nombre, unidad, v, pag, lugar: (nombre, unidad, "natural", H, [{"a": 2025, "v": v, "e": None, "producto": cita_id(INST), "url": INST, "ruta": copia(INST, h), "sha256": h, "pagina": pag, "lugar": lugar}])
    out = {}
    for i, (d, tasa, _) in enumerate(T):
        l = f"Página {n}, tabla para el cómputo de la contribución, " + (f"en exceso de ${d:,.0f}" if d else f"no mayor de ${tope:,.0f}")
        out[f"tramo_{ORD[i]}_desde"] = s(f"Contribución a individuos, tramo {i + 1}: ingreso desde", "dólares", d, n, l); out[f"tramo_{ORD[i]}_tasa"] = s(f"Contribución a individuos, tramo {i + 1}: tasa", "por ciento", tasa, n, l)
    for k, nombre, v, un in (("menor", "Parte de la contribución que se paga con ingreso bruto de hasta el tope", 92, "por ciento"), ("mayor", "Parte de la contribución que se paga con ingreso bruto sobre el tope", 95, "por ciento"), ("tope", "Tope de ingreso bruto para pagar la parte menor", 100000, "dólares")):
        out["tramo_ajuste_" + k] = s(nombre, un, v, q, f"Página {q}, línea 17, Sección 1021.01(c)")
    print("Tramos", T); return out

X25 = X20 = r"\.xlsx$"
def ape(hoja, fila, **k): return une(de_hoja(APE, r"/2020\.zip$", X20, hoja, fila, anios=range(2011, 2016), **k), de_hoja(APE, r"/2025\.zip$", X25, hoja, fila, **k))

S = {
 "gdp": ("Producto interno bruto", "millones de dólares", "fiscal", "Junta de Planificación", ape("1", "Producto interno bruto")),
 "gnp": ("Producto nacional bruto", "millones de dólares", "fiscal", "Junta de Planificación", une(informe_2013(1, "Producto nacional bruto", range(2004, 2011)), ape("1", "Producto bruto"))),
 "act": ("Índice de Actividad Económica", "índice, enero de 1980 = 100", "fiscal", "Departamento de Desarrollo Económico y Comercio", de_hoja("indice-de-actividad-economica-coincidente", r"\.zip$", r"Data.*\.xlsx$", "EAI01", "Average")),
 "unemp": ("Desempleo", "por ciento", "natural", "Negociado de Estadísticas del Trabajo federal (BLS)", bls("LAUST720000000000003")),
 "lf": ("Fuerza laboral (cronología)", "personas", "natural", "Negociado de Estadísticas del Trabajo federal (BLS)", bls("LAUST720000000000006")),
 "part": ("Participación laboral", "por ciento", "natural", "Departamento del Trabajo y Recursos Humanos", participacion()),
 "cpi": ("Inflación", "por ciento", "fiscal", "Junta de Planificación, con el índice de precios del Departamento del Trabajo y Recursos Humanos", ape("1", "Tasa de inflación")),
 "medinc": ("Ingreso mediano del hogar", "dólares", "natural", "Negociado del Censo federal", censo("medinc")),
 "pov": ("Personas bajo el nivel de pobreza", "por ciento", "natural", "Negociado del Censo federal", censo("pov")),
 "rev": ("Ingresos netos al Fondo General", "millones de dólares", "fiscal", "Departamento de Hacienda", ape("28", "TOTAL")),
 "fed": ("Transferencias federales", "millones de dólares", "fiscal", "Junta de Planificación", ape("21", "Gobierno federal, total")),
 "debt": ("Deuda pública bruta", "millones de dólares", "fiscal", "Banco Gubernamental de Fomento y, desde 2017, Autoridad de Asesoría Financiera (AAFAF), en los informes de la Junta de Planificación",
          une(informe_2013(29, "TOTAL", range(2004, 2009)), de_hoja(APE, r"/2020\.zip$", X20, "29", "TOTAL"), de_hoja(APE, r"/2025\.zip$", X25, "29", "TOTAL"))),
 "pop": ("Población", "personas", "natural", "Negociado del Censo federal", poblacion()),
}
S.update(federales()); S.update(presupuesto_ogp()); S.update(impuestos()); S.update(tramos())
# El índice de actividad del año fiscal en curso trae un promedio parcial: solo años con sus doce meses
hoy = date.today(); ult = hoy.year if hoy.month > 7 else hoy.year - 1
S["act"][4][:] = [p for p in S["act"][4] if p["a"] <= ult]
# Cierre del año fiscal más reciente, de Hacienda: el año anterior tiene que cuadrar con el Apéndice
d, n, V, pag = recaudos_cierre(); R = {p["a"]: p["v"] for p in S["rev"][4]}
i = next((i for i, v in enumerate(V) if abs(v / 1000 - R[2025]) < .1), None)
if i is not None and re.search(r"2024-2025\s+2025-2026", pag):
    S["rev"][4].append({"a": 2026, "v": round(V[i + 1] / 1000, 1), "e": "p", "producto": d["producto"], "url": d["url"], "ruta": d["ruta"], "sha256": d["sha256"], "pagina": n, "lugar": "Ingreso Neto al Fondo General, acumulado de julio a junio"})
else: print("AVISO: el informe de Hacienda de junio no cuadra con el Apéndice; se deja fuera el AF2026", V)

for k, s in S.items(): print(k, [(p["a"], p["v"], p["e"]) for p in s[4]])
json.dump({"nota": "Series de la pestaña Economía: cada cifra con su documento oficial y el lugar exacto. Lo escribe scripts/economia_series.py; no editar a mano.", "consultado": hoy.isoformat(),
           "series": {k: {"nombre": s[0], "unidad": s[1], "anio": s[2], "productor": s[3], "puntos": s[4]} for k, s in S.items()}}, open(SAL, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
