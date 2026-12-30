#!/usr/bin/env python3
"""Presupuesto y deuda de los 78 municipios, de las tablas oficiales de la OGP (Gerencia Municipal).

Lee, con sus coordenadas (`pdftotext -bbox`), las tablas que la OGP publica con los 78 municipios:
  - Presupuestos Municipales Aprobados (Fondo General), años fiscales 2020-21 a 2025-26
  - Deuda Pública Municipal 2025-26
  - Estimados de Nómina Municipal 2025-26 (salarios y beneficios marginales)
  - Ingresos y Gastos 2025-26 (de dónde sale el dinero, asistencia social y mejoras capitales)
La columna «Total Sueldos» de «Ingresos y Gastos» no se usa: en casi todos los municipios es la suma exacta de
varios ingresos (patentes 81.01, contribución sobre la propiedad 87.22…), un error de la tabla, y «Otros Gastos Operacionales»
sale de restarla. Los sueldos se toman de «Estimados de Nómina», que sí trae los salarios.
Nunca adivina: cada tabla debe traer los 78 municipios una sola vez, su suma debe dar el total impreso y,
en «Ingresos y Gastos», los ingresos de cada municipio deben sumar su presupuesto. Lo que no
cuadra se escribe en «dudas» y no se publica en la página.

Salida: data/fuentes/municipios-ogp.json
  docs.<id>: documento (URL oficial, ruta en R2, huella, páginas, total impreso)
  munis.<municipio>.<id>: {"v": cifra en dólares, "p": página, "box": [x, y, ancho, alto], "row": [...]}
     (box en centésimas de por ciento de la página, como en ogp-ubicaciones.json); «guion» = la tabla trae «-».
  munis.<municipio>.nomina: {"p", "row", "c": {columna: [cifra, box]}}
  munis.<municipio>.iyg: {"p", "row", "c": {columna: [cifra, box]}}

Uso: python3 scripts/ogp_municipios.py   (GitHub Actions: ogp-municipios.yml; la nube no alcanza docs.pr.gov)
"""
import hashlib, json, os, re, sys, tempfile, urllib.parse
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fuentes_citadas import cita_id  # noqa: E402
from ogp_ubicaciones import RAIZ, caja, datos, leer_pdf, norm, pedir  # noqa: E402

BASE = "https://docs.pr.gov/files/OGP/Website_OGP/Estadisticas-Municipales/"
SALIDA = os.path.join(RAIZ, "data", "fuentes", "municipios-ogp.json")
DOCS = {
    "2021": "2020-2021/Presupuesto%20Aprobado%202020-2021.pdf",
    "2022": "2021-2022/Presupuesto%20Aprobado%202021-2022%20RevJul2022.pdf",
    "2023": "2022-2023/Presupuesto%20Aprobado%202022-2023.pdf",
    "2024": "2023-2024/Presupuestos%20Aprobados%2023-24%20rev_Dic23.pdf",
    "2025": "2024-2025/Presupuestos_Aprobados_24-25.pdf",
    "2026": "2025-2026/Presupuestos-Aprobados-25-26.pdf",
    "deuda": "2025-2026/Deuda_Publica_Municipal_25-26.pdf",
    "nomina": "2025-2026/Estimados_Nomina_Municipal_25-26.pdf",
    "iyg": "2025-2026/Ingresos_y_Gastos_25-26.pdf",
}
# Columnas de «Ingresos y Gastos», en el orden en que van impresas (el código es el de la partida en la tabla)
INGRESOS = ["8101", "8231", "8404", "8410", "8507", "8722", "8103", "8402", "otros"]
GASTOS = ["sueldos", "beneficios", "asistencia", "capital", "operacion"]
COLS = ["presupuesto"] + INGRESOS + GASTOS
NOMINA = ["presupuesto", "sueldos", "beneficios", "nomina"]


def cifra(t):
    t = t.replace("$", "").replace(",", "").strip()
    neg = re.fullmatch(r"\((\d+(?:\.\d+)?)\)", t)  # contabilidad: entre paréntesis = negativo
    if neg:
        return -round(float(neg.group(1)))
    if t in ("-", "–", "—"):
        return 0
    return round(float(t)) if re.fullmatch(r"\d+(\.\d+)?", t) else None


def clave(s):
    return re.sub(r"[^a-z]", "", norm(s))


def juntar(filas):
    """Une una fila de solo letras con la de solo cifras que se le monta encima en vertical (la tabla de 2025-26
    imprime el nombre y la cifra a distinta altura dentro del mismo renglón)."""
    out = []
    for f in filas:
        a = out[-1] if out else None
        hay = lambda x: any(re.search(r"\d", w[4]) for w in x["w"])
        if a and hay(a) != hay(f):
            a0, a1 = min(w[1] for w in a["w"]), max(w[3] for w in a["w"])
            f0, f1 = min(w[1] for w in f["w"]), max(w[3] for w in f["w"])
            if min(a1, f1) - max(a0, f0) > 0.5 * min(a1 - a0, f1 - f0):
                out[-1] = {"cy": a["cy"], "w": sorted(a["w"] + f["w"], key=lambda w: w[0])}
                continue
        out.append(f)
    return out


def filas_de(paginas, munis):
    """[(municipio, página, fila, [(palabra, cifra)…])] y la fila del total."""
    out, total = [], None
    for pi, pg in enumerate(paginas):
        for f in pg["filas"]:
            letras = [w for w in f["w"] if re.search(r"[^\W\d_]", w[4])]
            nums = [(w, cifra(w[4])) for w in f["w"] if cifra(w[4]) is not None]
            if letras: nums = [a for a in nums if a[0][0] > letras[0][0]]  # el número de renglón, a la izquierda, no es una cifra
            k = clave(" ".join(w[4] for w in letras))
            if not nums:
                continue
            if k in munis:
                out.append((munis[k], pi, f, nums))
            elif k.startswith("total"):
                total = nums
    return out, total


def main():
    D = datos()
    nombres = [m["n"] for m in D["map"]["munis"]]
    munis = {clave(n): n for n in nombres}
    citados = {d["url"]: d for d in json.load(open(os.path.join(RAIZ, "data", "fuentes", "documentos-citados.json"), encoding="utf-8"))["documentos"]}
    out = {"nota": "Presupuesto aprobado (Fondo General), deuda pública e ingresos y gastos de cada municipio, leídos de las tablas oficiales de la OGP "
                   "(scripts/ogp_municipios.py). box y row = [x, y, ancho, alto] en centésimas de por ciento de la página.",
           "generado": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "docs": {}, "dudas": [], "munis": {n: {} for n in nombres}}
    for k, ruta in DOCS.items():
        url = BASE + ruta
        b = pedir(url)
        sha = hashlib.sha256(b).hexdigest()
        c = citados.get(urllib.parse.unquote(url))
        if c and c["sha256"] != sha:
            sys.exit(f"⚠️ {url} cambió desde que se guardó su copia; no se lee.")
        with tempfile.NamedTemporaryFile(suffix=".pdf") as t:
            t.write(b); t.flush()
            pags = leer_pdf(t.name)
        if k in ("2026", "nomina"):
            for pg in pags: pg["filas"] = juntar(pg["filas"])
        idc, nombre = cita_id(url), re.sub(r"[^a-z0-9._-]+", "-", urllib.parse.unquote(url.rsplit("/", 1)[-1]).lower()).strip("-.")
        filas, total = filas_de(pags, munis)
        print(f"\n== {k}: {url}\n   {len(b)} bytes · {len(pags)} páginas · {len(filas)} filas")
        # Encabezados y notas de la tabla, para revisar a ojo en el registro qué dice cada columna
        for pg in pags:
            for f in pg["filas"]:
                if not any(f is x[2] for x in filas):
                    print("   |", " ".join(f"{w[4]}@{w[0]:.0f}" for w in f["w"])[:420])
        dudas = []
        vistos = [x[0] for x in filas]
        falta = [n for n in nombres if n not in vistos]
        rep = sorted({n for n in vistos if vistos.count(n) > 1})
        if falta or rep:
            dudas.append(f"{k}: faltan {falta}; repetidos {rep}")
        suma = mal = 0
        for n, pi, f, nums in filas:
            pg, W, H = pags[pi], pags[pi]["W"], pags[pi]["H"]
            fila = caja(f["w"], W, H, 1)
            if k not in ("iyg", "nomina"):
                if len(nums) != 1:
                    dudas.append(f"{k}: {n} trae {len(nums)} cifras: {[a[0][4] + '@' + str(round(a[0][0])) for a in nums]}"); continue
                w, v = nums[0]
                x = {"v": v, "p": pi + 1, "box": caja([w], W, H), "row": fila}
                if not re.search(r"\d", w[4]): x["guion"] = True
                out["munis"][n][k] = x
                suma += v
                continue
            p26 = (out["munis"][n].get("2026") or {}).get("v")
            cols = NOMINA if k == "nomina" else COLS
            # «Otros Gastos Operacionales» sale en blanco o negativa en algunos municipios; no se usa
            if len(nums) != len(cols) and not (k == "iyg" and len(nums) == len(COLS) - 1):
                dudas.append(f"{k}: {n} trae {len(nums)} cifras y no {len(cols)}: {[a[0][4] for a in nums]}"); continue
            v = {c: a[1] for c, a in zip(cols, nums)}
            suma += v["presupuesto"]
            parte = v["sueldos"] + v["beneficios"] if k == "nomina" else sum(v[c] for c in INGRESOS)
            if abs(parte - (v["nomina"] if k == "nomina" else v["presupuesto"])) > 5 or p26 is None or abs(p26 - v["presupuesto"]) > 5:
                dudas.append(f"{k}: {n} no cuadra: {v}, suma {parte}, aprobado {p26}"); continue
            if k == "iyg":
                nb = ((out["munis"][n].get("nomina") or {}).get("c") or {}).get("beneficios")
                if not nb or abs(nb[0] - v["beneficios"]) > 5:
                    dudas.append(f"iyg: {n}: beneficios {v['beneficios']} y en nómina {nb}")
                if abs(v["sueldos"] - sum(v[c] for c in ("8101", "8231", "8410", "8507", "8722"))) < 5: mal += 1
            out["munis"][n][k] = {"p": pi + 1, "row": fila, "c": {c: [a[1], caja([a[0]], W, H)] for c, a in zip(cols, nums) if k == "nomina" or c not in ("sueldos", "operacion")}}
        imp = total[0][1] if total else None
        if imp is None or abs(imp - suma) > 40:
            dudas.append(f"{k}: la suma de los municipios da {suma} y el total impreso es {imp}")
        out["docs"][k] = {"url": url, "ruta": c["ruta"] if c else f"citadas/ogp/{idc}-{nombre}", "archivo": url.rsplit("/", 1)[-1], "sha256": sha, "bytes": len(b), "paginas": len(pags), "total": imp, "suma": suma}
        if k == "iyg":
            out["docs"][k]["sueldos_mal"] = mal
            print(f"   sueldos = suma de ingresos en {mal} municipios")
        out["dudas"] += dudas
        for d in dudas: print("   ⚠️", d)
    json.dump(out, open(SALIDA, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    open(SALIDA, "a").write("\n")
    print(f"\n{len(out['dudas'])} dudas")


if __name__ == "__main__":
    main()
