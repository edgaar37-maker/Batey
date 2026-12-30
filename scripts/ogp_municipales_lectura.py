#!/usr/bin/env python3
"""Lee los documentos municipales de la OGP (inventario de ogp_municipales_docs.py): en qué departamentos y cuentas
reparte su Fondo General cada municipio (2025-26) y las tablas de empleados, policías, sueldo de la alcaldía y deuda por año.

Gasto por departamento: el presupuesto de casi todos los municipios trae el mismo informe, cuenta por cuenta
(«Fondo General 01 03 04 92.01 Materiales de Oficina 03 - Finanzas 1,000 …»): fondo, departamento, programa y cuenta del
Esquema de Cuentas de la OGP. Se lee la columna del presupuesto 2025-26. Si ese informe no cuadra, se busca la tabla de la
resolución con una cifra por departamento. Nunca adivina: solo vale si TODO lo leído suma, con menos de $3 de diferencia,
el presupuesto aprobado que publica la OGP en su tabla de los 78 (municipios-ogp.json). Lo que no cuadra queda en «sin_leer» y la página
solo ofrece el documento.
Tablas: una fila por municipio; valen si traen los 78 una sola vez y suman el total impreso (la de sueldos no trae total).
Lo que no cuadra va a «dudas»: la tabla no se publica.

Salida:
  data/fuentes/municipios-datos.json      docs, tablas (t.<tabla>.<año>.<municipio>), presupuestos completos por año, nombres
                                          de departamentos y cuentas, sin_leer, dudas
  data/fuentes/municipios/<municipio>.json   deps: [{c: código, n: nombre, v: total, l: [[cuenta, cifra, página, box]]}]
  data/fuentes/documentos-municipales.json   inventario que documentos.yml copia a R2
Uso: python3 scripts/ogp_municipales_lectura.py   (GitHub Actions: ogp-municipales.yml)
"""
import collections, hashlib, html, json, os, re, statistics, subprocess, sys, tempfile, urllib.parse
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ogp_ubicaciones import RAIZ, caja, norm, pedir  # noqa: E402

F = os.path.join(RAIZ, "data", "fuentes")
leer = lambda f: json.load(open(os.path.join(F, f), encoding="utf-8"))
ANIO = "2025-2026"
MARGEN = 2.99
CODIGO = re.compile(r"\b(\d\d)\s+(\d\d)\s+(\d\d)(?:\s+\d\d)*\s+(9\d)\s?[.,]\s?(\d\d)\b")

# Departamentos: como los imprime el informe de cada municipio; los que allí salen partidos en dos renglones, como en el
# Esquema de Cuentas (Rev. abril 2025, págs. 26 y 27).
DEPS = dict(x.split(" ", 1) for x in """01 Legislatura Municipal|02 Oficina del Alcalde o Alcaldesa|03 Finanzas|04 Obras Públicas|05 Salud|06 Manejo de Emergencias|07 Guardia Municipal|08 Recursos Humanos|09 Recreación y Deportes|10 Sanidad o Saneamiento|11 Centro de Envejecientes|12 Relaciones Públicas|13 Aportaciones Federales|14 Cultura y Turismo|15 Centro de Cuidado Diurno|16 Asuntos del Ciudadano|17 Empresas Municipales|18 Vivienda|19 Secretaría Municipal|20 Asuntos Legales|21 Auditoría Interna|22 Gerencia y Presupuesto|23 Centro de Procesamiento de Datos|24 Educación|25 Planificación y Desarrollo|26 Servicios Administrativos|27 Transportación y Mantenimiento|28 Conservación y Ornato|29 Desarrollo Económico|30 Sistemas y Procedimientos|31 Bomberos Municipales|32 Prensa y Comunicación|33 Oficina del Vicealcalde|34 Empresas Médicas|35 Compras y Suministros|36 Turismo|37 Servicios Humanos Institucionales|38 Control Ambiental|39 Subastas|40 Oficina de Permisos|41 Centro Histórico|42 Desarrollo Social y Participación Ciudadana|43 Reciclaje|44 Centro de Bellas Artes|45 Mecánica y Transportación|46 Secretaría de Infraestructura, Ornato y Conservación|47 Conservación de Edificios y Estructuras|48 Asuntos de la Juventud|49 Asuntos de la Mujer|50 Contribución, Recaudos e Ingresos Municipales (CRIM)|51 Facilidades Municipales|52 Secretaría de Administración|53 Secretaría de Desarrollo Social|54 Oficina Administradora de la Ciudad|55 Oficina del Ingeniero Principal|56 Secretaría de Asuntos Federales, Vivienda y Desarrollo Urbano|57 Agricultura|58 Secretaría de Seguridad y Protección Pública|59 Oficina del Asesor Ejecutivo|60 Oficina de Iniciativa de Bases de Fe y Comunitaria|61 Oficina de Asuntos o Eventos Públicos|62 Oficina de Servicios Generales|63 Oficina para el Control de Bienes Inmuebles|64 Oficina Municipal de Emergencias Médicas""".split("|"))
# Cuentas: nombres del Esquema de Cuentas de la OGP (Rev. abril 2025)
CUENTAS = dict(x.split(" ", 1) for x in """91.01 Empleados regulares|91.03 Guardias médicas|91.04 Programa de preretiro voluntario|91.05 Empleados transitorios|91.06 Empleados irregulares|91.07 Vacaciones acumuladas, licencia regular|91.08 Vacaciones acumuladas, licencia por enfermedad|91.09 Renuncias voluntarias incentivadas|91.10 Seguro choferil|91.11 Sistema de Retiro|91.12 Aportación atrasada de retiro|91.13 Aportación al Sistema de Retiro, pensionados|91.14 Cargo de PayGo (pensiones)|91.15 Incentivos|91.31 Seguro Social federal|91.41 Plan médico|91.45 Seguro por desempleo|91.47 Seguro por incapacidad (SINOT)|91.51 Fondo del Seguro del Estado|91.70 Bono de verano|91.71 Bono navideño|91.73 Beneficios marginales|91.74 Intereses y penalidades de deudas de servicios personales|91.75 Tiempo compensatorio estatal|91.76 Tiempo compensatorio federal|92.01 Materiales de oficina|92.05 Herramientas|92.11 Drogas, medicinas y otros suministros médicos|92.15 Materiales de mantenimiento|92.21 Alimentos|92.23 Compra de uniformes|92.25 Combustibles y lubricantes|92.28 Energía eléctrica|92.29 Utilidades atrasadas|92.32 Acueductos y alcantarillados|92.35 Teléfonos y comunicaciones|92.38 Materiales de construcción|92.42 Materiales y suministros de operación|93.01 Equipo de oficina|93.02 Programas de computadoras|93.05 Equipo de mecánica|93.11 Vehículos municipales|93.15 Equipo médico|93.21 Equipo de mantenimiento|93.25 Equipo de construcción|93.27 Compra de equipos|93.50 Compra de edificios|93.60 Compra de terrenos|94.01 Dietas|94.02 Dietas artísticas|94.03 Gasto de cobro del IVU|94.04 Adquisición de animales y efectos asociados|94.05 Gastos de representación|94.06 Adiestramiento|94.07 Mantenimiento de biblioteca|94.10 Auditoría sencilla (Single Audit)|94.11 Servicios profesionales no clasificados|94.12 Servicios no profesionales|94.13 Pruebas de dopaje|94.14 CRIM, mapas de catastro|94.15 Relaciones públicas|94.21 Gastos de viaje|94.22 Transportación de estudiantes|94.25 Servicios legales|94.31 Ingeniería y arquitectura|94.32 Costos de construcción|94.33 Costos de relocalización|94.34 Costos de adquisición|94.35 Tasaciones|94.36 Canon por excavaciones y demoliciones|94.37 Paisajismo|94.38 Obras de arte|94.39 Cargos por servicios bancarios|94.41 Inspección de edificios y construcciones|94.42 Seguros|94.43 Gastos de salud|94.44 Cuotas y suscripciones|94.47 Donaciones|94.48 Aportación municipal|94.49 Becas|94.50 Renta de edificios, locales y terrenos|94.51 Renta de equipos y vehículos|94.53 Renta atrasada|94.55 Intereses|94.56 Intereses y recargos por adelanto de remesa|94.57 Pago del principal de préstamos|94.58 Déficit|94.59 Reserva de déficit|94.60 Intereses de cuentas vendidas|94.61 Mantenimiento de equipo|94.62 Reparación y mantenimiento de estructuras|94.63 Mantenimiento de vehículos|94.64 Mantenimiento de edificios|94.65 Misceláneos|94.67 Publicaciones y anuncios|94.69 Franqueo|94.70 Sentencias y reclamaciones|94.71 Reclamaciones de años anteriores|94.73 Disposición de desperdicios|94.75 Reserva|94.76 Aportación al Fondo de Equiparación|94.77 Aportación al CRIM|94.78 Liquidación de deuda con el CRIM|94.79 Devolución de intereses y otros|94.80 Fiestas patronales|94.81 Festival o actividad I|94.82 Festival o actividad II|94.83 Festival o actividad III|94.84 Otros festivales o actividades|94.93 Subsidio para la compra de vivienda|94.95 Renta de vivienda subsidiada|94.96 Programa Hogar Propio|99.01 Transferencias que salen""".split("|"))


def clave(s):
    return re.sub(r"[^a-z]", "", norm(s))


def slug(n):
    return re.sub(r"[^a-z0-9]+", "-", norm(n)).strip("-")


def paginas(b):
    """[(ancho, alto, [palabra: [x0, y0, x1, y1, texto]])] de cada página del PDF."""
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(b); f.flush()
        t = subprocess.run(["pdftotext", "-bbox", f.name, "-"], capture_output=True, check=True).stdout.decode("utf-8", "replace")
    out = []
    for p in t.split("<page ")[1:]:
        w = re.search(r'width="([\d.]+)" height="([\d.]+)"', p)
        out.append((float(w[1]), float(w[2]), [[float(a) for a in x[:4]] + [html.unescape(x[4])] for x in
                    re.findall(r'<word xMin="([\d.-]+)" yMin="([\d.-]+)" xMax="([\d.-]+)" yMax="([\d.-]+)">(.*?)</word>', p)]))
    return out


def filas(ws):
    out = []
    for w in sorted(ws, key=lambda w: (w[1] + w[3]) / 2):
        y = (w[1] + w[3]) / 2
        if out and abs(y - out[-1][0]) < max(3, (w[3] - w[1]) * .4): out[-1][1].append(w)
        else: out.append([y, [w]])
    return [sorted(f[1]) for f in out]


def cifra(t):
    """Una cantidad impresa («$1,234.50», «1.234», «100»), o None. La lectura del PDF confunde a veces l con 1 y O con 0."""
    if not re.search(r"\d", t): return None
    x = re.sub(r"[\s$]", "", t).replace("l", "1").replace("O", "0")
    if not re.fullmatch(r"\(?-?[\d.,]+\)?", x): return None
    x = x.strip("()-,.")
    m = re.fullmatch(r"([\d.,]*?)[.,](\d\d)", x)
    a, c = (m[1], m[2]) if m else (x, "00")
    return int(re.sub(r"\D", "", a) or 0) + int(c) / 100


# ----- Gasto por departamento: informe cuenta por cuenta -----
def cuentas(pp, T):
    """Renglones del informe: (página, departamento, cuenta, [(borde derecho, cifra, palabra)])."""
    out = []
    for k, (W, H, ws) in enumerate(pp, 1):
        # solo las páginas del informe: varias cuentas y «Fondo General» en cada renglón, o la última, con el total
        if not (sum(bool(re.fullmatch(r"9[1-5][.,]\d\d", w[4])) for w in ws) >= 4 and sum(w[4] == "General" for w in ws) >= 4) \
                and not any(abs((cifra(w[4]) or 0) - T) <= 2 for w in ws): continue
        for f in filas(ws):
            m = CODIGO.search(" ".join(w[4] for w in f))
            if not m: continue
            i = next((i for i, w in enumerate(f) if re.search(r"9\d\s?[.,]\s?\d\d$|^9\d[.,]\d\d", w[4])), 0)
            nums = [(w[2], cifra(w[4]), w) for w in f[i + 1:] if cifra(w[4]) is not None and w[2] - w[0] > 3]
            # sin el fondo «01» delante (otro renglón), el primer par ya es el departamento
            out.append((k, m[2] if m[1] == "01" else m[1], m[4] + "." + m[5], nums))
    return out


def grupos(xs, d):
    G = []
    for a in sorted(xs):
        if G and a - G[-1][-1] < d: G[-1].append(a)
        else: G.append([a])
    return G


def por_cuentas(pp, T):
    X, mejor = cuentas(pp, T), None
    for g in sorted(grupos({x[0] for x in X}, 2.5), key=len, reverse=True):
        P = [x for x in X if x[0] in g]
        dec = lambda L: [b[0] for x in L for b in x[3] if re.search(r"[.,]\d\d", b[2][4])]
        fijas = [statistics.median(h) for h in grupos(dec(P), 5) if len(h) >= .15 * len(P)][:3]
        pag = {}
        for k in g:
            L = [x for x in P if x[0] == k]
            h = [h for h in grupos(dec(L), 6) if len(h) >= max(2, .25 * len(L))]
            pag[k] = statistics.median(h[0]) if h else (dec(L) or [0])[0]
        for col, tol in [(lambda k: pag[k], 14)] + [((lambda k, c=c: c), 16) for c in fijas]:
            Q = [(x, next((b for b in reversed(x[3]) if abs(b[0] - col(x[0])) < tol), None)) for x in P]
            d = sum(b[1] for _, b in Q if b) - T
            if mejor is None or abs(d) < abs(mejor[0]): mejor = (d, Q)
    if not mejor or abs(mejor[0]) > MARGEN: return None, mejor and mejor[0]
    D = {}
    for (k, dep, cta, _), b in mejor[1]:
        if b and b[1]: D.setdefault(dep, []).append([cta, b[1], k, caja([b[2]], pp[k - 1][0], pp[k - 1][1])])
    return [{"c": c, "n": DEPS.get(c, "Departamento " + c), "v": round(sum(l[1] for l in L), 2), "l": L} for c, L in D.items()], mejor[0]


# ----- Gasto por departamento: tabla de la resolución -----
# Nombres de la resolución, revisados a mano (el PDF trae mayúsculas, sin tildes o con letras separadas)
NOMBRES = {clave(x.split("=")[-1]): x.split("=")[0] for x in """Legislatura Municipal|Oficina del Alcalde|Finanzas|Obras Públicas|Policía Municipal|Recursos Humanos|Recreación y Deportes|Control Ambiental|Centro de Envejecientes=CENTRO ENVEJECIENTES|Cultura y Turismo|Servicio al Ciudadano|Auditoría Interna|Transportación y Mantenimiento|Compras y Suministros|Ordenamiento Territorial y Permisos|Manejo de Emergencias|Departamento de Finanzas|Departamento de Obras Públicas|Oficina para el Manejo de Emergencias y Administración de Desastres=OFICINA PARA EL MANEJO DE EMERG. Y ADMINISTRACIÓN DE DESASTRES|Departamento de la Policía Municipal|Oficina de Recursos Humanos|Departamento de Recreación y Deportes|Departamento de Control Ambiental y Reciclaje|Oficina de Servicios a Personas de Edad Avanzada y Personas con Impedimentos|Oficina de Asuntos Federales|Departamento de Arte, Cultura y Turismo|Oficina de Head Start Municipal|Departamento de Servicios a la Familia|Departamento de Instalaciones Forestales y Naturales|Departamento de la Vivienda|Oficina de Secretaría Municipal|Oficina de Asuntos Legales|Oficina de Auditoría Interna|Oficina de Gerencia y Presupuesto|Departamento de Informática|Oficina de Planificación y Ordenamiento Territorial|Departamento de Servicios Generales y Administrativos|Departamento de Transportación y Mantenimiento|Departamento de Ornato y Conservación|Departamento de Emergencias Médicas y Administración de Salud=DEPARTAMENTO DE EMERGENCIAS MÉDICAS Y ADM. DE SALUD|Oficina de Compras y Suministros|Oficina de Permisos Urbanísticos|Cultura, Arte y Turismo|Asuntos del Ciudadano|Secretaría Municipal|Servicios Administrativos|Oficina de Comunicaciones|Centro de Bellas Artes|Oficina del Administrador de la Ciudad|Oficina de Ingeniería|Gastos de Salud|Oficina de Manejo de Emergencias=OFICINA DE MANEJOS DE EMERGENCIA|Guardia Municipal|Departamento de Recursos Humanos|Centro de Cuidado Diurno Pablo Suárez|Compras|Emergencias Médicas|Programas Federales|Ayuda al Ciudadano|Auditoría|Servicios al Ciudadano|Planificación y Desarrollo|Asamblea Legislativa""".split("|")}
SI = ["obras pub", "alcalde", "finanzas", "legislatura", "policia", "seguridad", "recursos humanos", "secretari", "auditor", "recreacion", "emergencia", "programas federales", "cultura", "desperdicios", "turismo"]
NO = ["sueldo", "patente", "seguro social", "jornales", "plan medico", "energia electrica", "contribucion"]


def por_resolucion(pp, T):
    seq, mejor = [], None
    for k, (W, H, ws) in enumerate(pp, 1):
        for f in filas(ws):
            txt, nums = [], []
            for w in f:
                v = cifra(w[4]) if re.search(r"[.,]", w[4]) else None
                if v is not None: nums.append((w[2], v, w))
                elif not nums and w[4] != "$": txt.append(w[4])
            seq.append((k, " ".join(txt), nums))
    for i, (k, _, nums) in enumerate(seq):
        for xr, v, _ in nums:
            if abs(v - T) > 2: continue
            s, R = 0, []
            for kk, t, vv in reversed(seq[max(0, i - 140):i]):
                c = [a for a in vv if abs(a[0] - xr) < 14]
                if k - kk > 2: break
                if not c: continue
                if abs(c[-1][1] - T) <= 2: break
                s += c[-1][1]; R.append((t, c[-1][1], kk, c[-1][2]))
                if s > T + 2 or (abs(s - T) <= 2.5 and len(R) >= 6): break
            if abs(s - T) > 2.5: continue
            t = norm(" | ".join(r[0] for r in R)); p = sum(q in t for q in SI) - 2 * sum(q in t for q in NO)
            if p >= 4 and (mejor is None or p > mejor[0]): mejor = (p, R[::-1])
    if not mejor: return None
    out = []
    for t, v, k, w in mejor[1]:
        if not v: continue
        t = re.sub(r"^\d\d?\b[\s.-]*", "", t)
        if clave(t) not in NOMBRES: print("   ⚠️ nombre por revisar:", t)
        out.append({"c": "", "n": NOMBRES.get(clave(t), t), "v": v, "l": [["", v, k, caja([w], pp[k - 1][0], pp[k - 1][1])]]})
    return out


# ----- Tablas de los 78 -----
TABLAS = {"empleados": (r"Total.*Empleados", ["confianza", "regular", "transitorio", "irregular", "otros", "total"]),
          "policias": (r"Total.*Policias", None), "sueldo": (r"(Salarios?|Sueldos?)[ _-](de[ _-])?Alcaldes?", ["mensual"]), "deuda": (r"^Deuda", ["deuda"])}
POLICIAS = {2: ["policias", "gasto"], 3: ["policias", "auxiliares", "gasto"], 4: ["empleados", "policias", "auxiliares", "gasto"]}


def tabla(pp, cols, munis, etiqueta, dudas):
    F, T, vistos = {}, {}, collections.Counter()
    for k, (W, H, ws) in enumerate(pp, 1):
        for f in filas(ws):
            i = next((i for i, w in enumerate(f) if re.search(r"[^\W\d_]", w[4])), None)
            if i is None: continue
            j = next((j for j in range(i, len(f)) if cifra(f[j][4]) is not None or f[j][4] in ("-", "–")), len(f))
            n = clave(" ".join(w[4] for w in f[i:j]))
            nums = [(0 if w[4] in ("-", "–") else cifra(w[4]), w) for w in f[j:] if w[4] in ("-", "–") or cifra(w[4]) is not None]
            if n in munis and nums: vistos[n] += 1; F[munis[n]] = (k, nums, caja(f, W, H, 1), W, H)
            elif n.startswith("total") and nums: T["total" if len(nums) == 1 and cols and len(cols) > 1 else "cols"] = nums
    malos = [n for n in munis.values() if vistos[clave(n)] != 1]
    if cols is None:
        cols = POLICIAS.get(collections.Counter(len(x[1]) for x in F.values()).most_common(1)[0][0]) if F else []
    out = {}
    for n, (k, nums, fila, W, H) in F.items():
        if len(cols) > 4 and len(nums) == 1 and not nums[0][0]: continue  # «Aguada 0»: la tabla no trae el dato
        if len(nums) != len(cols): malos.append(f"{n}: {len(nums)} cifras"); continue
        out[n] = {"p": k, "row": fila, "c": {c: [v, caja([w], W, H)] for c, (v, w) in zip(cols, nums)}}
        c = out[n]["c"]
        if "total" in c and sum(c[x][0] for x in cols[:-1]) != c["total"][0]: malos.append(f"{n}: las categorías no suman {c['total'][0]}")
    if etiqueta[:6] == "sueldo" and len(malos) == 1: print("   sin fila legible:", malos); malos = []
    if malos: dudas.append(f"{etiqueta}: {malos}")
    if etiqueta[:6] != "sueldo":
        for q, c in enumerate(cols):
            L = T.get("cols", [])  # en la de empleados, los totales por categoría van en un renglón y el general en otro
            s = round(sum(x["c"][c][0] for x in out.values())); t = T["total"][0][0] if c == "total" and "total" in T else L[q][0] if q < len(L) else None
            if t is None or abs(t - s) > (40 if c in ("deuda", "gasto") else 0): dudas.append(f"{etiqueta}: {c} suma {s} y el total impreso es {t}")
    return out


def main():
    M = leer("municipios-ogp.json")["munis"]; munis = {clave(n): n for n in M}
    inv = [d for d in leer("ogp-municipales.json")["documentos"] if d.get("sha256") and d["seccion"] in ("Presupuestos-Municipales", "Estadisticas-Municipales", "Website_OGP")]
    citados = {d["url"]: d for d in leer("documentos-citados.json")["documentos"]}
    docs, vistos = [], {}
    for d in inv:
        url = urllib.parse.unquote(d["url"]); nombre = url.rsplit("/", 1)[-1]
        d["n"] = munis.get(clave(re.sub(r"[ _-]*20\d\d.*", "", nombre))) if d["seccion"] == "Presupuestos-Municipales" else None
        if d["seccion"] == "Presupuestos-Municipales" and not d["n"]: print("⚠️ sin municipio:", url)
        ya = citados.get(url) or citados.get(d["url"])
        base = "ogp-municipal/" + (d["anio"] if d["anio"][:2] == "20" else "guias") + "/"
        d["ruta"] = ya["ruta"] if ya else base + re.sub(r"[^a-z0-9._-]+", "-", norm(nombre)).strip("-.")
        if ya: continue
        if d["ruta"] in vistos: sys.exit("ruta repetida " + d["ruta"])
        vistos[d["ruta"]] = 1
        docs.append({"url": d["url"], "ruta": d["ruta"], "archivo": nombre, "sha256": d["sha256"], "bytes": d["bytes"], "anio": d["anio"] if d["anio"][:2] == "20" else None, "municipio": d["n"], "paginas": d.get("paginas")})
    json.dump({"generado": None, "documentos": docs}, open(os.path.join(F, "documentos-municipales.json"), "w"), ensure_ascii=False, indent=1)
    out = {"nota": "Leído por scripts/ogp_municipales_lectura.py de los documentos oficiales de la OGP. box y row = [x, y, ancho, alto] en centésimas de por ciento de la página.",
           "deps": DEPS, "cuentas": CUENTAS, "sin_leer": [], "dudas": [], "docs": {}, "t": {}, "completo": {n: {} for n in M}}
    for d in inv:
        if d["n"]: out["completo"][d["n"]][str(int(d["anio"][:4]) + 1)] = [d["url"], d["ruta"], d["bytes"], d["sha256"], d["paginas"]]
    os.makedirs(os.path.join(F, "municipios"), exist_ok=True)

    def uno(d):
        b = pedir(d["url"])
        if hashlib.sha256(b).hexdigest() != d["sha256"]: return d, None
        return d, paginas(b)
    trabajo = [d for d in inv if (d["n"] and d["anio"] == ANIO) or (d["seccion"] == "Estadisticas-Municipales" and any(re.search(r, urllib.parse.unquote(d["url"]).rsplit("/", 1)[-1]) for r, _ in TABLAS.values()))]
    with ThreadPoolExecutor(6) as ex:
        for d, pp in ex.map(uno, trabajo):
            if pp is None: out["dudas"].append("cambió la huella: " + d["url"]); continue
            y = str(int(d["anio"][:4]) + 1)
            if d["n"]:
                T = M[d["n"]]["2026"]["v"]; L, dif = por_cuentas(pp, T); modo = "cuentas"
                if not L: L, modo = por_resolucion(pp, T), "resolucion"
                print(f"{d['n']}: {modo if L else 'SIN LEER'} ({len(L or [])} departamentos; cuentas: dif {dif})")
                f = os.path.join(F, "municipios", slug(d["n"]) + ".json")
                if not L:
                    out["sin_leer"].append(d["n"])
                    if os.path.exists(f): os.remove(f)
                    continue
                L.sort(key=lambda x: -x["v"])
                json.dump({"n": d["n"], "anio": y, "modo": modo, "total": T, "deps": L}, open(f, "w"), ensure_ascii=False, separators=(",", ":"))
                continue
            nombre = urllib.parse.unquote(d["url"]).rsplit("/", 1)[-1]
            t = next(t for t, (r, _) in TABLAS.items() if re.search(r, nombre))
            # la tabla de empleados lleva su propia fecha (julio de 2025 en la de 2025-26)
            dudas = []; x = tabla(pp, TABLAS[t][1], munis, f"{t} {y}", dudas)
            print(f"{t} {y}: {len(x)} municipios", dudas or "")
            if dudas: out["dudas"] += dudas; continue
            out["t"].setdefault(t, {})[y] = x
            out["docs"][t + y] = {"url": d["url"], "ruta": d["ruta"], "archivo": nombre, "bytes": d["bytes"], "sha256": d["sha256"]}
    json.dump(out, open(os.path.join(F, "municipios-datos.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"== {len(docs)} documentos nuevos en el inventario; sin leer: {out['sin_leer']}; {len(out['dudas'])} dudas")


if __name__ == "__main__":
    main()
