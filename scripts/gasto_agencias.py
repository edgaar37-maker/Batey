#!/usr/bin/env python3
"""En qué gasta cada agencia: el Excel de la OGP con cada renglón del presupuesto (agencia, fondo, programa,
concepto y objeto de gasto; AF2025 gastado, AF2026 y AF2027 aprobados) → data/fuentes/gasto-agencias.json,
sumado por concepto y por programa.

Una agencia del Excel se ata a su entidad del organigrama solo si sus tres años suman lo mismo que el
presupuesto que ya tiene en data/data.js (sale de otro documento de la OGP). Las que no tienen entidad
propia (custodias, Policía) quedan con «nodo» vacío. Si el total no cuadra con el de la hoja, se detiene.

Uso: python3 scripts/gasto_agencias.py   (corre en .github/workflows/economia-series.yml)
La migración la genera scripts/generar-gasto.mjs."""
import hashlib, json, os, re, sys
from collections import OrderedDict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extraer_datos import leer_xlsx
from fuentes_citadas import cita_id
from economia_base import baja, copia

URL = "https://docs.pr.gov/files/OGP/Aprobado-2026-2027/Sabana-Agencias-Integrantes-Plan-Fiscal.xlsx"
ANIOS = [2025, 2026, 2027]
v = lambda x: float(x) if isinstance(x, (int, float)) else float(x.replace(",", "")) if isinstance(x, str) and re.fullmatch(r"-?[\d,]+(\.\d+)?", x) else 0.0

def main():
    b = baja(URL); h = hashlib.sha256(b).hexdigest(); hoja, F = next(iter(leer_xlsx(b).items()))
    if [str(c or "").split(" (")[0] for c in F[0][:5]] != ["Agencias", "Fondos", "Programas", "Conceptos", "Objetos de Gasto"] or F[0][5:8] != ["FY25", "FY26", "FY27"]: sys.exit(f"Cambiaron las columnas: {F[0]}")
    A = OrderedDict(); tot = None
    for i, f in enumerate(F, 1):
        f = (f + [None] * 8)[:8]; a = str(f[0] or "").strip()
        if a.startswith("Total Agencias"): tot = [v(x) for x in f[5:]]; continue
        m = re.match(r"(\d{3})\s+(.+)", a)
        if not m: continue
        x = A.setdefault(m.group(1), {"nombre": m.group(2), "filas": [i, i], "t": [0, 0, 0], "c": OrderedDict(), "p": OrderedDict()})
        x["filas"][1] = i; V = [v(q) for q in f[5:]]; x["t"] = [p + q for p, q in zip(x["t"], V)]
        c = re.match(r"(A\d+)-(.+)", str(f[3])); p = re.match(r"P(\d{4})\d*-(.+)", str(f[2]))
        if not c or not p: sys.exit(f"Fila {i}: concepto o programa inesperado: {f[2]} | {f[3]}")
        n = re.sub(r"\s+(\d{4}\s+)?-\s.*$", "", p.group(2)).strip()  # «Escuelas de la Comunidad 1008 - Otros Servicios» → el nombre del programa
        for k, cod, nom in (("c", c.group(1), c.group(2).strip()), ("p", p.group(1), n)):
            y = x[k].setdefault(cod, [nom, 0, 0, 0, 0]); y[4] += 1
            for j in range(3): y[1 + j] += V[j]
    S = [sum(x["t"][j] for x in A.values()) for j in range(3)]; print("Agencias", len(A), "suma", S, "total de la hoja", tot)
    if not tot or any(abs(p - q) > 5 for p, q in zip(S, tot)): sys.exit("La suma de las agencias no da el total de la hoja")
    t = open("data/data.js", encoding="utf-8").read(); O = json.loads(t[t.index("{"):t.rindex("}") + 1])["org"]
    if any(abs(p - q) > 5 for p, q in zip(tot, O["total"])): sys.exit("El total de la hoja no es el del presupuesto de la app")
    N = {}
    for n in O["nodes"]:
        if n.get("bud") and any(n["bud"]["c"]): N.setdefault(tuple(n["bud"]["c"]), []).append(n["id"])
    ent = []; atadas = set()
    for cod, x in A.items():
        cerca = [ids for k, ids in N.items() if all(abs((p or 0) - q) <= 60 for p, q in zip(k, x["t"]))]
        if len(cerca) > 1: sys.exit(f"{cod} {x['nombre']}: cuadra con más de una entidad: {cerca}")
        ids = cerca[0] if cerca else []; atadas |= set(ids)
        if not ids: print("  sin entidad:", cod, x["nombre"], [round(q) for q in x["t"]])
        fila = lambda k: [[c, y[0], *[round(q) for q in y[1:4]], y[4]] for c, y in sorted(x[k].items(), key=lambda z: -z[1][3]) if any(round(q) for q in y[1:4])]
        ent.append({"codigo": cod, "nombre": x["nombre"], "nodos": ids, "filas": x["filas"], "total": [round(q) for q in x["t"]], "conceptos": fila("c"), "programas": fila("p")})
    print("Entidades con presupuesto que no salieron en el Excel:", [i for ids in N.values() for i in ids if i not in atadas])
    json.dump({"nota": "Presupuesto de cada agencia por concepto y por programa, en miles de dólares: [código, nombre, 2025 gastado, 2026 aprobado, 2027 aprobado, renglones sumados]. Lo escribe scripts/gasto_agencias.py; no editar a mano.",
               "documento": {"producto": cita_id(URL), "url": URL, "ruta": copia(URL, h), "sha256": h, "hoja": hoja}, "anios": ANIOS, "entidades": ent}, open("data/fuentes/gasto-agencias.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__": main()
