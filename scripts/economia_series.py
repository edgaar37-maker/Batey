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
from economia_base import baja, copia

SAL = "data/fuentes/economia-series.json"
R2 = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev/"
DOCS = json.load(open("data/fuentes/documentos-estadisticas.json", encoding="utf-8"))["documentos"]
APE = "apendice-estadistico-del-informe-economico-al-gobernador"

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

O = "https://docs.pr.gov/files/OGP/"; IVU = "https://hacienda.pr.gov/sites/default/files/distribucion_de_recaudos_mensuales-_ivu-junio_2026.pdf"
COFINA = "https://docs.pr.gov/files/AAFAF/Puerto%20Rico%20Issuers/Puerto%20Rico%20Sales%20Tax%20Corporation%20(COFINA)/COFINA-2025-Audited-Financial-Statements.pdf"
MUNI = "https://sutra.oslpr.org/SutraFilesGen/130693/0107s1333%20(Conf).doc"; CORP = "https://hacienda.pr.gov/sites/default/files/inst_corporaciones_2025.pdf"
INCEN = "https://docs.pr.gov/files/DDEC/Incentivo-%20Leyes/Ley60-2019.pdf"
OCDE = "https://www.oecd.org/content/dam/oecd/en/publications/reports/2025/11/corporate-tax-statistics-2025_09806d11/6a915941-en.pdf"
def punto(u, h, ruta, a, v, pag, lugar, e=None): return {"a": a, "v": v, "e": e, "producto": cita_id(u), "url": u, "ruta": ruta, "sha256": h if ruta else None, "pagina": pag, "lugar": lugar}
def pdf(u):
    b = baja(u); h = hashlib.sha256(b).hexdigest(); return h, copia(u, h), [lim(p) for p in paginas(b)], paginas(b)
def halla(P, patron, que):
    """(página, coincidencia) de un texto que tiene que estar; si no está, se detiene."""
    for i, p in enumerate(P, 1):
        m = re.search(patron, p)
        if m: return i, m
    sys.exit(f"No aparece en el documento: {que}")

def ivu():
    """El 11.5% del IVU: las partes (COFINA, nota 6), lo recaudado de cada una (Hacienda) y a qué fondos va lo de los municipios (Código Municipal)."""
    out = {}; h, r, P, _ = pdf(COFINA)
    n, m = halla(P, r"SUT imposed was ([\d.]+)% and was allocated as follows: ([\d.]+)% for the benefit of the Commonwealth.{0,60}?, ([\d.]+)% for the benefit of the Municipal Administration Fund, ([\d.]+)% as an SUT surcharge for the benefit of the Commonwealth and ([\d.]+)% for the municipalities", "reparto del IVU")
    T = [float(x) for x in m.groups()]
    if abs(sum(T[1:]) - T[0]) > .001: sys.exit("Las partes del IVU no suman la tasa")
    for k, nom, v in (("total", "IVU: tasa total", T[0]), ("estado", "IVU: parte que primero paga los bonos de COFINA y luego va al Fondo General", T[1]), ("fam", "IVU: parte del Fondo de Administración Municipal", T[2]), ("sobretasa", "IVU: sobretasa para el Fondo General", T[3]), ("municipal", "IVU: parte de los municipios", T[4])):
        out["ivu_" + k] = (nom, "por ciento", "fiscal", "Corporación del Fondo de Interés Apremiante (COFINA)", [punto(COFINA, h, r, 2025, v, n, f"Página {n}, nota 6 (Future Sales and Use Tax Receivable)")])
    h, r, P, C = pdf(IVU)
    if not re.search(r"Año Fiscal / Fiscal Year 2025-2026", P[0]): sys.exit("La tabla del IVU no es la de 2025-2026")
    S = 0
    for k, fila, nom in (("estado", "5.5% SUT", "IVU recaudado: 5.5%"), ("sobretasa", "4.5% SUT Surcharge", "IVU recaudado: sobretasa de 4.5%"), ("servicios", "4% Services SUT", "IVU recaudado: 4% de ciertos servicios"), ("fam", "0.5% FAM SUT", "IVU recaudado: 0.5% del Fondo de Administración Municipal"), ("municipal", "1% Municipal SUT", "IVU recaudado por Hacienda: 1% municipal (solo internet e importaciones, entre otros)"), ("total", "Total SUT Collections", "IVU recaudado por Hacienda, total"), ("subtotal", "Subtotal", "IVU recaudado por Hacienda, antes de multas e intereses")):
        l = next((l for l in C[0].split("\n") if re.match(r"\s*" + re.escape(fila) + r"(\s+\d)?\s{2,}", l)), None) or sys.exit(f"Sin la fila «{fila}» del IVU")
        V = [num(x) for x in re.findall(r"\d[\d,]{3,}", l[l.index(fila) + len(fila):])]
        if len(V) != 13 or abs(sum(V[:12]) - V[12]) > 8: sys.exit(f"Los meses de «{fila}» no suman su total: {V}")
        if k not in ("total", "subtotal"): S += V[12]
        if k == "subtotal" and abs(S - V[12]) > 5: sys.exit("Las partes del IVU no suman el subtotal")
        out["ivurec_" + k] = (nom, "miles de dólares", "fiscal", "Departamento de Hacienda", [punto(IVU, h, r, 2026, V[12], 1, f"Página 1, fila {fila}, columna Total AF 2026", "p")])
    n, m = halla(P, r"The amount for the fiscal year is \$([\d.]+) million, after this amount the 5\.5% of the SUT pass to the General Fund", "parte de COFINA")
    out["ivurec_cofina"] = ("IVU: primeros recaudos del 5.5% que van a los bonos de COFINA", "miles de dólares", "fiscal", "Departamento de Hacienda", [punto(IVU, h, r, 2026, round(float(m.group(1)) * 1000), n, "Página 1, nota 1", "p")])
    # El Código Municipal está en Word: se lee su copia del repertorio de leyes
    d = next(x for x in json.load(open("data/fuentes/documentos-leyes-1993-2024.json", encoding="utf-8"))["documentos"] if x["ley"] == "107-2020" and x["ruta"].endswith(".doc"))
    b = baja(R2 + d["ruta"])
    if hashlib.sha256(b).hexdigest() != d["sha256"]: sys.exit("Huella distinta: " + d["ruta"])
    with tempfile.NamedTemporaryFile(suffix=".doc") as t:
        t.write(b); t.flush(); X = lim(subprocess.run(["antiword", "-w", "0", "-m", "UTF-8.txt", t.name], capture_output=True, text=True, check=True).stdout)
    for k, letras, v, fondo in (("desarrollo", "cuarenta", 40, "Fondo de Desarrollo Municipal"), ("redencion", "cuarenta", 40, "Fondo de Redención Municipal"), ("mejoras", "veinte", 20, "Fondo de Mejoras Municipales")):
        if not re.search(rf"equivalente a(?:l)? {letras} por ciento \({v}%\) del cero punto cinco por ciento \(0\.5%\) del IVU estatal depositados en el FAM será transferida (?:en el|al) {fondo}", X): sys.exit(f"El Código Municipal no dice {v}% para el {fondo}")
        out["fam_" + k] = (f"Fondo de Administración Municipal: parte del {fondo}", "por ciento", "fiscal", "Asamblea Legislativa de Puerto Rico", [punto(MUNI, d["sha256"], d["ruta"], 2020, v, None, f"Código Municipal, artículo 7.299, {fondo}")])
    if not re.search(r"Los primeros recaudos del uno por ciento \(1%\) del Impuesto Sobre Ventas y Uso Municipal", X) or not re.search(r"en exceso del depósito de la COFIM para dicho año fiscal serán transferidas a los municipios", X): sys.exit("Cambió el texto del 1% municipal")
    print("IVU", {k: [p["v"] for p in s[4]] for k, s in out.items()}); return out

def companias():
    """Contribución de una corporación (instrucciones de la planilla 2025), tasa con decreto (Código de Incentivos) y promedios de la OCDE."""
    out = {}; h, r, P, C = pdf(CORP); H = "Departamento de Hacienda"; un = lambda nom, uni, v, n, l: (nom, uni, "natural", H, [punto(CORP, h, r, 2025, v, n, l)])
    n, m = halla(P, r"contribución de ([\d.]+)% del", "tasa normal"); out["corp_normal"] = un("Corporaciones: contribución normal", "por ciento", float(m.group(1)), n, f"Página {n}, Parte IV, línea 1, Sección 1022.01")
    n, m = halla(P, r"Esta cantidad no debe exceder de \$([\d,]+) al año", "deducción de la contribución adicional"); out["corp_deduccion"] = un("Corporaciones: deducción antes de la contribución adicional", "dólares", num(m.group(1)), n, f"Página {n}, Parte III, línea 14")
    n, _ = halla(P, r"Tabla para el Cómputo de la Contribución Adicional", "tabla de la contribución adicional"); t = C[n - 1]
    # La página tiene dos columnas: se lee solo la izquierda
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(baja(CORP)); f.flush(); t = lim(subprocess.run(["pdftotext", "-f", str(n), "-l", str(n), "-x", "0", "-y", "0", "-W", "306", "-H", "800", "-layout", f.name, "-"], capture_output=True, text=True, check=True).stdout)
    t = t[t.index("Tabla para el Cómputo"):]
    m = re.search(r"No mayor de \$([\d,]+) (\d+)%", t) or sys.exit("Sin el primer tramo de la contribución adicional: " + t[:900])
    T = [(0, float(m.group(2)), 0)]; tope = num(m.group(1))
    D = [num(x) for x in re.findall(r"En exceso de \$([\d,]+)", t)]; B = re.findall(r"\$([\d,]+) más el (\d+)%", t)
    if len(D) != len(B) or D[0] != tope: sys.exit(f"Tramos inesperados: {D} {B}")
    T += [(d, float(q), num(b)) for d, (b, q) in zip(D, B)]
    for i in range(1, len(T)):
        c = sum((T[j + 1][0] - T[j][0]) * T[j][1] / 100 for j in range(i))
        if abs(c - T[i][2]) > .5: sys.exit(f"El tramo {i + 1} de corporaciones no cuadra: {c} y la tabla dice {T[i][2]}")
    for i, (d, q, _) in enumerate(T):
        k = ("uno", "dos", "tres", "cuatro", "cinco", "seis")[i]; l = f"Página {n}, tabla de la contribución adicional, " + (f"en exceso de ${d:,.0f}" if d else f"no mayor de ${tope:,.0f}")
        out[f"corp_{k}_desde"] = un(f"Corporaciones, contribución adicional, tramo {i + 1}: ingreso desde", "dólares", d, n, l); out[f"corp_{k}_tasa"] = un(f"Corporaciones, contribución adicional, tramo {i + 1}: tasa", "por ciento", q, n, l)
    h, r, P, _ = pdf(INCEN); L = P
    for k, pat, sec in (("general", r"estará sujeto a una tasa fija preferencial de contribución sobre ingresos de un cuatro por ciento \((\d)%\)", "regla general de los Negocios Exentos"), ("exportacion", r"El ingreso neto derivado de la Exportación de Servicios.{0,200}?estará sujeto a una tasa fija preferencial de contribución sobre ingresos de cuatro por ciento \((\d)%\)", "exportación de servicios"), ("manufactura", r"sobre su Ingreso de Desarrollo Industrial de cuatro por ciento \((\d)%\)", "manufactura (Ingreso de Desarrollo Industrial)")):
        n, m = halla([a + " " + b for a, b in zip(L, L[1:] + [""])], pat, "tasa del Código de Incentivos: " + sec)
        if re.search(pat, L[n - 1]) is None and re.search(pat, L[n]) is not None: n += 1
        out["decreto_" + k] = (f"Contribución fija con decreto de incentivos: {sec}", "por ciento", "natural", "Departamento de Desarrollo Económico y Comercio", [punto(INCEN, h, r, 2026, float(m.group(1)), n, f"Página {n}, {sec}")])
    h, r, P, _ = pdf(OCDE)
    n, m = halla(P, r"average STR across all jurisdictions covered has remained relatively stable with a rate of [\d.]+% in 2019 and ([\d.]+)% in 2025", "promedio mundial de la OCDE")
    n2, m2 = halla(P, r"from [\d.]+% in 2000 to ([\d.]+)% in 2025\) followed by LAC", "promedio de la OCDE")
    for k, nom, v, q in (("mundo", "Tasa de ley de las compañías: promedio de todas las jurisdicciones", m, n), ("miembros", "Tasa de ley de las compañías: promedio de los países de la OCDE", m2, n2)):
        out["ocde_" + k] = (nom, "por ciento", "natural", "Organización para la Cooperación y el Desarrollo Económicos (OCDE)", [punto(OCDE, h, r, 2025, float(v.group(1)), q, f"Página {q}, Corporate tax rate trends across regions")])
    print("Compañías", {k: [p["v"] for p in s[4]] for k, s in out.items()}); return out

GO22 = "https://docs.pr.gov/files/AAFAF/Puerto%20Rico%20Issuers/Commonwealth%20of%20Puerto%20Rico/Bond%20Offerings/2022/MARCH/GO-Restructured-Bonds-Series-2022A.pdf"
def de_junta(i):
    """Un documento de la biblioteca de la Junta desde su copia en R2, con su huella comprobada: (enlace citado, huella, ruta, bytes)."""
    d = next(x for x in json.load(open("data/fuentes/documentos-jsf.json", encoding="utf-8"))["documentos"] if x["registro"] == i); b = baja(R2 + d["ruta"])
    if hashlib.sha256(b).hexdigest() != d["sha256"]: sys.exit("Huella distinta: " + d["ruta"])
    t = open("data/data.js", encoding="utf-8").read(); L = json.loads(t[t.index("{"):t.rindex("}") + 1])["rulesSources"]["econ"]
    return next(x["u"] for x in L if i in x["u"]), d["sha256"], d["ruta"], b

def deuda():
    """La deuda antes y después de la quiebra (plan fiscal, Figura 6), lo que toca pagar cada año (bonos de 2022 y COFINA) y lo que se pagaba antes (Informe Anual 2025)."""
    J = "Junta de Supervisión Fiscal"; out = {}
    # La Figura 6 es una imagen: sus partes se leyeron a ojo (30 dic. 2026) y solo valen si suman los totales escritos en el texto de la misma página
    FIG = {"gob": ("Gobierno central y otras entidades", 27000, 7000), "act": ("Autoridad de Carreteras", 6000, 1000), "cofina": ("COFINA", 18000, 12000), "bgf": ("Banco Gubernamental de Fomento", 5000, 3000), "aaa": ("Autoridad de Acueductos y Alcantarillados", 5000, 5000), "aee": ("Autoridad de Energía Eléctrica", 10000, 2600)}
    u, h, r, b = de_junta("1MXEvsNyGcLN7f9EDiVhjSAaioqnvaImP"); P = [lim(p) for p in paginas(b)]
    n, m = halla(P, r"debt burden of \$(\d+) billion.*?on course to be reduced to \$(\d+) billion", "deuda antes y después"); T = [int(x) * 1000 for x in m.groups()]
    S6 = [sum(x[i] for x in FIG.values()) for i in (1, 2)]
    if S6[0] != T[0] or abs(S6[1] - T[1]) > 500: sys.exit(f"La Figura 6 no suma lo que dice el texto: {S6} y {T}")
    for k, (nom, x, y) in FIG.items(): out["deu_" + k] = ("Deuda antes y después de la quiebra: " + nom, "millones de dólares", "natural", J, [punto(u, h, r, a, v, n, f"Página {n}, Exhibit 6, {q}") for a, v, q in ((2016, x, "Pre-PROMESA Claims"), (2026, y, "Post-Plan Obligations"))])
    out["deu_total"] = ("Deuda antes y después de la quiebra: total", "millones de dólares", "natural", J, [punto(u, h, r, a, v, n, f"Página {n}, primer párrafo") for a, v in zip((2016, 2026), T)])
    # Bonos de Obligación General de 2022: principal de cada año (tablas de amortización) e intereses sobre lo que queda por pagar
    h, r, P, _ = pdf(GO22); n, m = halla(P, r"Series 2022A Current Interest Bonds Year Principal Amount Interest Rate CUSIP\S* (.*?) Series 2022A Capital", "bonos de 2022")
    C = [(int(a), num(v), float(t)) for a, v, t in re.findall(r"(20\d\d) \$?([\d,]{9,}) ([\d.]+)%? ", m.group(1))]; X = " ".join(P[2:6]); A = {}
    for fin, tot, tasa in C:
        q = re.search(r"maturing July 1, %d Year Amount (.*?)Stated maturity" % fin, X); F = {int(a): num(v) for a, v in re.findall(r"(20\d\d)†? \$? ?([\d,]{9,})", q.group(1))} if q else sys.exit(f"Falta la amortización de {fin}")
        if abs(sum(F.values()) - tot) > .5: sys.exit(f"La amortización de {fin} no suma: {sum(F.values())} y {tot}")
        for a, v in F.items(): A[a] = (v, tasa)
    n8, m = halla(P, r"442,506,553\.50 Initial Accreted Value.*?(2029 \$.*?2033(?:††)? \$?[\d,.]+ \$?[\d,.]+ \$?[\d,.]+)", "bonos de apreciación de capital")
    CAB = {int(a): num(v) for a, v in re.findall(r"(20\d\d)(?:††)? \$?[\d,.]+ \$?([\d,.]+) \$?[\d,.]+", m.group(1))}
    if sorted(CAB) != [2029, 2030, 2031, 2032, 2033] or any(abs(v - 15e7) > 5000 for v in CAB.values()): sys.exit(f"Los pagos de apreciación de capital no son los esperados: {CAB}")
    # La tabla del plan de ajuste trae impreso el total de cada año; se comprueba contra el cálculo con los bonos que de verdad se emitieron
    n, m = halla(P, r"Tax-Exempt and Taxable Current Interest Bonds Debt Service .*? (2026 .*? 2046 [\d,$ ]+)", "pagos de cada año"); T = {int(a): num(re.findall(r"[\d,]{9,}", f)[-1]) for a, f in re.findall(r"(20[234]\d) ((?:\$?[\d,]{9,} ?)+)", m.group(1))}
    pago = lambda y: A[y][0] + sum(v * t / 100 for a, (v, t) in A.items() if a >= y)
    if sorted(T) != list(range(2026, 2047)) or any(abs(pago(y) - v) > 1e6 for y, v in T.items()): sys.exit(f"Los pagos impresos no cuadran con los bonos: { {y: (v, pago(y)) for y, v in T.items()} }")
    out["sv_go"] = ("Pagos de los bonos de Obligación General de 2022", "millones de dólares", "fiscal", "Autoridad de Asesoría Financiera y Agencia Fiscal (AAFAF)", [punto(GO22, h, r, y, round(v / 1e6, 1), n, f"Página {n}, Aggregate Annual Debt Service Cash Flows, fila {y}, Total Debt Service") for y, v in sorted(T.items())])
    out["sv_cab"] = ("Pagos de los bonos de apreciación de capital de 2022", "millones de dólares", "fiscal", "Autoridad de Asesoría Financiera y Agencia Fiscal (AAFAF)", [punto(GO22, h, r, y, round(v / 1e6, 1), n8, f"Página {n8}, Accreted Value at Redemption Date, {y}") for y, v in sorted(CAB.items())])
    # COFINA: la tabla trae cinco años sueltos y luego de cinco en cinco. Con los bonos de 2022 el total es siempre $1,150 millones: hasta 2045 cada año es lo que falta para esa cifra, y desde 2046, el promedio del grupo
    h, r, P, _ = pdf(COFINA); n, m = halla(P, r"debt service requirements for bonds outstanding were as follows: Year ending June 30 Principal Interest Total (.*?) \$ [\d,]+ \$ [\d,]+ \$ ?([\d,]+)", "pagos de COFINA")
    F = {}; G = [(int(a), int(z or a), num(v)) for a, z, v in re.findall(r"(20\d\d)(?:-(20\d\d))? [\d,]{9,} [\d,]{9,} ([\d,]{9,})", m.group(1))]
    for a, z, v in G:
        L = [v] if a == z else [1.15e9 - T[y] for y in range(a, z + 1)] if z < 2046 else [v / (z - a + 1)] * (z - a + 1)
        if abs(sum(L) - v) > 1e5: sys.exit(f"COFINA {a}-{z}: el cálculo da {sum(L)} y la tabla dice {v}")
        for y, x in zip(range(a, z + 1), L): F[y] = (round(x / 1e6, 1), f"fila {y}" if a == z else f"cálculo: lo que falta para $1,150 millones después de los bonos de 2022; los cinco años suman lo que dice la fila {a}-{z}" if z < 2046 else f"promedio de la fila {a}-{z}")
    if sorted(F) != list(range(2026, 2059)) or abs(sum(x[2] for x in G) - num(m.group(2))) > 5: sys.exit("La tabla de COFINA no está completa")
    out["sv_cofina"] = ("Pagos de los bonos de COFINA", "millones de dólares", "fiscal", "Corporación del Fondo de Interés Apremiante (COFINA)", [punto(COFINA, h, r, y, v, n, f"Página {n}, nota 9, " + q) for y, (v, q) in sorted(F.items())])
    W = {p["a"]: p["v"] for p in out["sv_cofina"][4]}; q = [round(p["v"] + W[p["a"]], 1) for p in out["sv_go"][4]]
    if max(q) > 1151 or min(q) < 1149: sys.exit(f"El total anual no da los $1,150 millones: {q}")
    u, h, r, b = de_junta("1M7Ik4-BYuvp1GC1R9J1FkKkFQp2zkYG6"); P = [lim(p) for p in paginas(b)]
    n, m = halla(P, r"debt service consumed (\d+) cents of every tax dollar.*?saving more than \$(\d+) billion in future debt service payments.*?from as much as \$([\d.]+) billion, to a stable \$([\d.]+) billion, or just (\d+) cents", "pagos antes y después"); c0, ah, s0, s1, c1 = m.groups()
    out["sv_tope"] = ("Pago anual más alto de la deuda pagada con impuestos, antes y después", "millones de dólares", "natural", J, [punto(u, h, r, a, round(float(v) * 1000), n, f"Página {n}, From Crisis to Stability") for a, v in ((2016, s0), (2025, s1))])
    out["sv_centavos"] = ("Centavos de cada dólar de impuestos que van a la deuda", "centavos", "natural", J, [punto(u, h, r, a, int(v), n, f"Página {n}, From Crisis to Stability") for a, v in ((2016, c0), (2025, c1))])
    out["sv_ahorro"] = ("Pagos futuros de deuda que se evitan, según la Junta", "millones de dólares", "natural", J, [punto(u, h, r, 2025, int(ah) * 1000, n, f"Página {n}, From Crisis to Stability")])
    print("Deuda", {k: [(p["a"], p["v"]) for p in s[4]] for k, s in out.items()}); return out

def costo_junta():
    """Lo que gastó la Junta (estados auditados; 2017 y 2025, solo presupuesto) y los honorarios de los casos de quiebra que aprobó el tribunal, según su informe anual."""
    doc = de_junta
    A = {2018: "19hTjtBi2qJv_f7JsV8WQ_laKJ2WI1heq", 2019: "1vukDTFLoS1q2xvgU4VlJ5CE5BmpMtmiT", 2020: "1mpEVAYGbOjftHwDbM7fLF9yZkaSKlZQk", 2021: "1KbHf8AJaWtjpiyA2DS0He5Gpv8H__el7", 2022: "1EQuvviLrcxlEMDSEcuQR5_yF48_wayT7", 2023: "1dBmlWTXFcAvI2uwe-3aLoMQGE7sG8IM7", 2024: "1tqCH9FycSP3hOQ0-gG9wMUCgLmdGhREP"}
    G, B = [], []; J = "Junta de Supervisión Fiscal"
    for a, i in A.items():
        u, h, r, b = doc(i); P = [lim(p) for p in paginas(b)]
        if not any(P):  # escaneado: se lee la imagen de la página y la suma tiene que cuadrar
            with tempfile.TemporaryDirectory() as t:
                open(t + "/a.pdf", "wb").write(b); subprocess.run(["pdftoppm", "-r", "200", "-gray", "-f", "13", "-l", "17", t + "/a.pdf", t + "/p"], check=True); P = [""] * 12
                for f in sorted(x for x in os.listdir(t) if x.startswith("p-")): P.append(lim(subprocess.run(["tesseract", t + "/" + f, "-", "--psm", "6"], capture_output=True, text=True, check=True).stdout))
        n, m = halla(P, r"(?i)STATEMENT OF REVENUES, EXPENDITURES AND CHANGES IN FUND BALANCES.*?General and administrative ([\d,.]+) (?:Financial|Fiscal) oversight and management ([\d,.]+) Total expenditures ([\d,.]+)", f"estado de gastos de la Junta, {a}")
        x, y, z = (int(re.sub(r"\D", "", q)) for q in m.groups())
        if x + y != z: sys.exit(f"El gasto de la Junta de {a} no suma: {x} + {y} y dice {z}")
        G.append(punto(u, h, r, a, z, n, f"Página {n}, Statement of Revenues, Expenditures and Changes in Fund Balances, fila Total expenditures"))
    for a, i, pat in ((2017, "1ea8FdbwjvD21T__PIgheHLf_YqInKJRo", r"Total expenditures \$([\d,]+)"), (2025, "1Jsf9UG_AF8UtMpRYo3-Xo1ZSBf7aQk5b", r"Total expenditures - Operating Activities \$ ?([\d,]+)")):
        u, h, r, b = doc(i); n, m = halla([lim(p) for p in paginas(b)], pat, f"presupuesto de la Junta, {a}"); B.append(punto(u, h, r, a, num(m.group(1)), n, f"Página {n}, presupuesto de la Junta, fila Total expenditures"))
    u, h, r, b = doc("1M7Ik4-BYuvp1GC1R9J1FkKkFQp2zkYG6"); P = [lim(p) for p in paginas(b)]
    n, m = halla(P, r"fee examiner through June 2025 approved \$([\d.]+) billion in restructuring fees and expenses", "honorarios aprobados")
    n2, m2 = halla(P, r"court appointed mediators total about \$(\d+) million since 2017", "honorarios del gobierno y otros") if any("total about $600 million" in p for p in P) else (n + 1, None)
    with tempfile.TemporaryDirectory() as t:  # la Figura 12 es una imagen
        open(t + "/a.pdf", "wb").write(b); subprocess.run(["pdftoppm", "-r", "250", "-gray", "-f", str(n2), "-l", str(n2), t + "/a.pdf", t + "/p"], check=True)
        F = subprocess.run(["tesseract", t + "/" + next(x for x in os.listdir(t) if x.startswith("p-")), "-", "--psm", "11"], capture_output=True, text=True, check=True).stdout
    q = re.search(r"\(\$(850)M\)", F), re.search(r"\(\$(600)M\)", F)
    if not all(q): sys.exit("La Figura 12 no dice $850M y $600M")
    tot, ju, go = round(float(m.group(1)) * 1000), int(q[0].group(1)), int(q[1].group(1))
    if ju + go != tot: sys.exit(f"Los honorarios no suman: {ju} + {go} y {tot}")
    hon = lambda nom, v, pag, l: (nom, "millones de dólares", "fiscal", J, [punto(u, h, r, 2025, v, pag, l)])
    out = {"jt_gasto": ("Gasto de la Junta de Supervisión Fiscal, según sus estados financieros auditados", "dólares", "fiscal", J, G), "jt_presupuesto": ("Presupuesto de la Junta de Supervisión Fiscal (años sin estados auditados publicados)", "dólares", "fiscal", J, B),
           "jt_honorarios_total": hon("Honorarios de los casos de quiebra aprobados, 2017 a junio de 2025", tot, n, f"Página {n}, 4.4 Restructuring-Related Fees"), "jt_honorarios_junta": hon("Honorarios de los casos de quiebra: asesores de la Junta", ju, n2, f"Página {n2}, Figura 12"), "jt_honorarios_gobierno": hon("Honorarios de los casos de quiebra: asesores del gobierno, comités y mediadores", go, n2, f"Página {n2}, Figura 12")}
    print("Junta", {k: [(p["a"], p["v"]) for p in s[4]] for k, s in out.items()}); return out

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
S.update(federales()); S.update(presupuesto_ogp()); S.update(impuestos()); S.update(tramos()); S.update(ivu()); S.update(companias()); S.update(costo_junta()); S.update(deuda())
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
