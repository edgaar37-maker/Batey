#!/usr/bin/env python3
"""Dinero federal por municipio, de dos servicios oficiales del gobierno federal.

1. USAspending.gov (Departamento del Tesoro): obligaciones por lugar donde se usa el dinero («place of performance»),
   por año fiscal federal, tipo de ayuda y programa. API pública sin clave: https://api.usaspending.gov
2. OpenFEMA (FEMA): proyectos de Asistencia Pública por municipio y desastre.

Son dos cuentas distintas: nunca se suman. Cada cifra sale tal cual de la respuesta; si los municipios que devuelve
un año no son municipios conocidos o una suma no cuadra, va en «dudas» y no se adivina nada.

Salida: data/fuentes/municipios-federal.json (totales por año y tipo) y data/fuentes/municipios-federal/<municipio>.json
(programas del año más reciente y proyectos de FEMA).
Uso: python3 scripts/municipios_federal.py   (GitHub Actions: municipios-federal.yml; la nube no alcanza estos servicios)
"""
import collections, concurrent.futures as cf, datetime, json, os, re, time, unicodedata, urllib.parse, urllib.request

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
F = os.path.join(RAIZ, "data", "fuentes")
API = "https://api.usaspending.gov/api/v2/"
FEMA = "https://www.fema.gov/api/open/v2/PublicAssistanceFundedProjectsDetails"
HOY = datetime.date.today()
ULT = HOY.year if HOY.month >= 11 else HOY.year - 1   # último año fiscal federal cerrado (termina el 30 de septiembre)
ANIOS = list(range(ULT - 9, ULT + 1))
# Tipos de USAspending. Los préstamos (07, 08) van aparte: su obligación es el costo del subsidio, no lo prestado.
TIPOS = {"ayudas": ["02", "03", "04", "05"], "pagos": ["06", "10"], "contratos": ["A", "B", "C", "D", "IDV_A", "IDV_B", "IDV_B_A", "IDV_B_B", "IDV_B_C", "IDV_C", "IDV_D", "IDV_E"], "otros": ["09", "11", "-1"], "prestamos": ["07", "08"]}
SIN_PRESTAMOS = [c for k, v in TIPOS.items() if k not in ("prestamos",) for c in v]


def fold(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z]+", "-", s).strip("-")


def pedir(url, cuerpo=None, veces=6):
    for i in range(veces):
        try:
            r = urllib.request.Request(url, data=json.dumps(cuerpo).encode() if cuerpo is not None else None,
                                       headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"})
            with urllib.request.urlopen(r, timeout=120) as x:
                return json.load(x)
        except Exception as e:
            det = e.read()[:300] if hasattr(e, "read") else ""
            if i == veces - 1 or getattr(e, "code", 0) in (400, 422):
                raise RuntimeError(f"{url}: {e} {det}")
            time.sleep(4 * (i + 1))


def periodo(a):
    return [{"start_date": f"{a - 1}-10-01", "end_date": f"{a}-09-30"}]


def geografia(a, tipos):
    r = pedir(API + "search/spending_by_geography/", {"scope": "place_of_performance", "geo_layer": "county", "geo_layer_filters": [f"72{i:03d}" for i in range(1, 154, 2)] + ["72054"], "spending_level": "transactions",
              "filters": {"time_period": periodo(a), "award_type_codes": tipos}})
    return {x["shape_code"]: (x["display_name"], round(x["aggregated_amount"], 2)) for x in r["results"] if x["shape_code"]}


def estado(a, tipos):
    r = pedir(API + "search/spending_by_geography/", {"scope": "place_of_performance", "geo_layer": "state", "geo_layer_filters": ["PR"], "spending_level": "transactions",
              "filters": {"time_period": periodo(a), "award_type_codes": tipos}})
    return round(sum(x["aggregated_amount"] for x in r["results"]), 2)


def categoria(cat, fips, a):
    sal, pag = [], 1
    while True:
        r = pedir(API + f"search/spending_by_category/{cat}/", {"limit": 100, "page": pag, "spending_level": "transactions",
                  "filters": {"time_period": periodo(a), "award_type_codes": SIN_PRESTAMOS, "place_of_performance_locations": [{"country": "USA", "state": "PR", "county": fips[-3:]}]}})
        sal += [[x.get("code"), x["name"], round(x["amount"], 2)] for x in r["results"]]
        if not r["page_metadata"]["hasNext"]:
            return sal
        pag += 1


def main():
    nombres = {fold(n): n for n in next(v for v in json.load(open(os.path.join(F, "municipios-datos.json"), encoding="utf-8"))["t"]["deuda"].values() if len(v) == 78)}
    assert len(nombres) == 78, len(nombres)
    dudas, tot, fips = [], collections.defaultdict(lambda: collections.defaultdict(dict)), {}
    with cf.ThreadPoolExecutor(4) as ex:
        tareas = {(a, t): ex.submit(geografia, a, c) for a in ANIOS for t, c in TIPOS.items()}
        isla = {(a, t): ex.submit(estado, a, c) for a in ANIOS for t, c in TIPOS.items()}
        pr = {}
        for (a, t), f in tareas.items():
            suma = 0
            for cod, (nom, v) in f.result().items():
                n = nombres.get(fold(re.sub(r" Municipio$", "", nom)))
                if not n:
                    dudas.append(f"USAspending {a} {t}: «{nom}» ({cod}) no es un municipio, {v:,.0f}")
                    continue
                if fips.setdefault(n, cod) != cod:
                    dudas.append(f"{n}: dos códigos, {fips[n]} y {cod}")
                tot[n][a][t] = v
                suma += v
            pr.setdefault(a, {})[t] = [isla[(a, t)].result(), round(suma, 2)]
        assert len(fips) == 78, (len(fips), dudas[:20])
        print("== USAspending", len(fips), "municipios,", ANIOS)
        for a in ANIOS:
            print("  ", a, {t: f"{x[0]/1e6:,.0f} M en PR; {x[1]/1e6:,.0f} M con municipio" for t, x in pr[a].items()})
        P = {n: ex.submit(categoria, "cfda", fips[n], ULT) for n in fips}
        A = {n: ex.submit(categoria, "awarding_agency", fips[n], ULT) for n in fips}
        P = {n: f.result() for n, f in P.items()}
        A = {n: f.result() for n, f in A.items()}
    for n in sorted(fips):
        x = tot[n][ULT]
        sin = sum(v for t, v in x.items() if t != "prestamos")
        ag, pg = sum(y[2] for y in A[n]), sum(y[2] for y in P[n])
        if abs(ag - sin) > max(5, abs(sin) * .001):
            dudas.append(f"{n} {ULT}: agencias suman {ag:,.0f} y el total es {sin:,.0f}")
        if abs(pg - (sin - x.get("contratos", 0))) > max(5, abs(sin) * .001):
            dudas.append(f"{n} {ULT}: programas suman {pg:,.0f} y lo que no es contrato es {sin - x.get('contratos', 0):,.0f}")

    filas, salto = [], 0
    while True:
        q = urllib.parse.urlencode({"$filter": "stateAbbreviation eq 'PR'", "$top": 1000, "$skip": salto}, quote_via=urllib.parse.quote)
        try:
            r = pedir(f"{FEMA}?{q}")
        except RuntimeError as e:
            q = q.replace("stateAbbreviation%20eq%20%27PR%27", "stateNumberCode%20eq%20%2772%27")
            r = pedir(f"{FEMA}?{q}")
        x = r["PublicAssistanceFundedProjectsDetails"]
        filas += x
        if not salto:
            print("== FEMA, muestra:", json.dumps(x[0], ensure_ascii=False)[:2000])
        if len(x) < 1000:
            break
        salto += 1000
    unicas = {json.dumps(x, sort_keys=True) for x in filas}
    if len(unicas) != len(filas):
        dudas.append(f"FEMA: {len(filas)} filas y {len(unicas)} distintas")
    filas = [json.loads(x) for x in sorted(unicas)]
    print("== FEMA", len(filas), "proyectos")
    print("   condados:", collections.Counter(str(x.get("county")) for x in filas).most_common(90))
    print("   desastres:", collections.Counter((x.get("disasterNumber"), x.get("incidentType"), (x.get("declarationDate") or "")[:10]) for x in filas).most_common(40))
    print("   categorías:", collections.Counter((x.get("damageCategoryCode"), x.get("damageCategoryDescrip") or x.get("damageCategory")) for x in filas).most_common(20))
    fema = collections.defaultdict(list)
    fuera = collections.Counter()
    for x in filas:
        n = nombres.get(fold(re.sub(r"\s*(\(Municipio\)|Municipio)$", "", x.get("county") or "")))
        if n:
            fema[n].append(x)
        else:
            fuera[x.get("county")] += float(x.get("federalShareObligated") or 0)
    print("   sin municipio:", fuera.most_common(10))
    # Nombre oficial de cada declaración de desastre
    tit, salto = {}, 0   # viene un renglón por municipio: hay que pasar todas las páginas
    while True:
        q = urllib.parse.urlencode({"$filter": "state eq 'PR'", "$top": 1000, "$skip": salto, "$select": "disasterNumber,declarationTitle,incidentBeginDate"}, quote_via=urllib.parse.quote)
        x = pedir(f"https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries?{q}")["DisasterDeclarationsSummaries"]
        tit.update({y["disasterNumber"]: [y["declarationTitle"], y["incidentBeginDate"][:10]] for y in x})
        if len(x) < 1000:
            break
        salto += 1000
    tit = {str(k): tit.get(k) for k in sorted({x["disasterNumber"] for x in filas})}
    dudas += [f"FEMA: sin nombre oficial del desastre {k}" for k, v in tit.items() if not v]
    os.makedirs(os.path.join(F, "municipios-federal"), exist_ok=True)
    S = {}
    for n in sorted(nombres.values()):
        L = fema[n]
        des = collections.defaultdict(lambda: [0, 0.0])
        cat = collections.defaultdict(lambda: [0, 0.0])
        for x in L:
            v = float(x.get("federalShareObligated") or 0)
            for g, k in ((des, x["disasterNumber"]), (cat, x.get("damageCategoryCode"))):
                g[k][0] += 1
                g[k][1] += v
        r2 = lambda g: sorted([[k, v[0], round(v[1], 2)] for k, v in g.items()], key=lambda y: -y[2])
        S[n] = [len(L), round(sum(float(x.get("federalShareObligated") or 0) for x in L), 2)]
        top = sorted(L, key=lambda x: -float(x.get("federalShareObligated") or 0))[:20]
        with open(os.path.join(F, "municipios-federal", fold(n) + ".json"), "w", encoding="utf-8") as f:
            json.dump({"n": n, "fips": fips.get(n), "anio": ULT, "programas": P.get(n, []), "agencias": A.get(n, []),
                       "fema": {"desastres": r2(des), "categorias": r2(cat), "mayores": [[x["disasterNumber"], x.get("pwNumber"), x.get("applicationTitle"), x.get("applicantName") or x.get("applicantId"), x.get("damageCategoryCode"), round(float(x.get("federalShareObligated") or 0), 2)] for x in top]}},
                      f, ensure_ascii=False, separators=(",", ":"))
            f.write("\n")
    with open(os.path.join(F, "municipios-federal.json"), "w", encoding="utf-8") as f:
        json.dump({"consultado": HOY.isoformat(), "fuentes": {"usaspending": "https://api.usaspending.gov/api/v2/search/spending_by_geography/", "fema": FEMA},
                   "anios": ANIOS, "pr": pr, "dudas": dudas, "t": {n: tot[n] for n in sorted(tot)}, "fips": fips, "fema": S,
                   "desastres": tit},
                  f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print("== desastres:", tit)
    print("== dudas:", len(dudas))
    for d in dudas[:60]:
        print("  ⚠️", d)
    for n in ("Ponce", "Villalba", "San Juan"):
        print(n, dict(tot[n][ULT]), P[n][:12], A[n][:6], S[n])


if __name__ == "__main__":
    main()
