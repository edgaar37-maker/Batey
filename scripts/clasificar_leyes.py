#!/usr/bin/env python3
"""Clasifica cada ley del cuatrienio por su NATURALEZA y su MATERIA (aprobado por el dueño el 16 dic. 2026).

No es una categoría oficial: es una etiqueta de Borinquen con la regla visible y la evidencia de cada ley.

NATURALEZA (una ley puede tener varias). Se lee solo el título oficial de SUTRA, sin IA, con estas reglas
(antes de leerlo se quitan los nombres citados entre comillas, para que «Ley Orgánica del …» o
«Ley para Crear el Programa …» no cuenten como lo que la ley hace):
  · enmienda       el título dice «Para enmendar / añadir / insertar / reenumerar …» una ley vigente
  · derogacion     el título deroga una ley o un plan de reorganización COMPLETO («derogar la Ley …»)
  · nueva          el título crea o adopta una ley con nombre propio («Para crear la "Ley …"»)
  · organica       el título crea, adscribe, fusiona, disuelve o reorganiza una entidad del gobierno
  · presupuesto    el título asigna fondos («asignar … fondos / la cantidad de $ …»)
  · contributiva   el título trata impuestos, arbitrios, créditos o el Código de Rentas Internas
  · conmemorativa  el título declara un día, semana, mes o patrimonio, o designa un nombre
Una ley cuyas reglas no son claras (solo una pista débil, o ninguna) queda PENDIENTE y no se muestra
hasta que se revise a mano (data/fuentes/clasificacion-revisada.json).

MATERIA: el título de las Leyes de Puerto Rico Anotadas (LPRA) donde está codificada la ley que se
enmienda (la primera ley que nombra el título). La tabla «ley base → título LPRA» se revisa a mano, con
la fuente de cada fila: data/fuentes/leyes-base-lpra.json. Si la ley base no está en la tabla, o la ley no
enmienda ninguna, la materia queda pendiente. Con --haiku, Claude Haiku propone naturaleza y materia de
las pendientes (secreto ANTHROPIC_API_KEY): la propuesta se guarda, pero sigue pendiente hasta que el
dueño la aprueba (--aprobar 12-2025,13-2025).

Salida: data/fuentes/clasificacion-leyes.json

Uso:
  python3 scripts/clasificar_leyes.py
  python3 scripts/clasificar_leyes.py --haiku
  python3 scripts/clasificar_leyes.py --aprobar 64-2025
  python3 scripts/clasificar_leyes.py --anteriores   # leyes de 1993 a 2024: solo las reglas, sin Haiku
                                                     # → data/fuentes/clasificacion-leyes-1993-2024.json
"""
import argparse, json, os, re, sys, unicodedata
from datetime import datetime, timezone

LEYES = "data/fuentes/leyes-2025-2028-sutra.json"
TITULOS = "data/fuentes/lpra-titulos.json"
BASES = "data/fuentes/leyes-base-lpra.json"
REVISADA = "data/fuentes/clasificacion-revisada.json"
SAL = "data/fuentes/clasificacion-leyes.json"
ANTERIORES = "data/fuentes/leyes-1993-2024-sutra.json"
SAL_ANT = "data/fuentes/clasificacion-leyes-1993-2024.json"
ORDEN = ["enmienda", "nueva", "derogacion", "organica", "presupuesto", "contributiva", "conmemorativa"]

def fold(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")

# Nombres citados: “…”, "…" o «…». Se cambian por un marcador del mismo largo para no mover posiciones.
CITA = re.compile(r'[“"«][^”"»]{3,300}[”"»]')
def sin_citas(t):
    return CITA.sub(lambda m: "«" + "x" * (len(m.group(0)) - 2) + "»", t)

VERBO_ENM = r"(?:enmendar|emnendar|enmedar|anadir|adicionar|insertar|reenumerar|renumerar)"
REGLAS = {
    "enmienda": rf"(?:^para|\by|;|,)\s+{VERBO_ENM}\b|\bderogar\s+(?:el|los|la|las)\s+(?:actual(?:es)?\s+)?(?:articulo|articulos|seccion|secciones|inciso|incisos|regla|reglas|capitulo)",
    "derogacion": r"\bderogar\s+(?:en su totalidad\s+)?(?:la|el)\s+(?:ley|plan de reorganizacion|resolucion conjunta)\b",
    "nueva": r"^para (?:crear|establecer|adoptar|aprobar|promulgar)(?: y (?:crear|adoptar|establecer))?(?: una nueva| un nuevo| la| el)?\s*(?:ley\s*)?«[^«»”]{3,200}[«»”]",
    "organica": r"\breorganiz(?:ar|acion de)\b|\badscribir\b|\bfusionar\b|\bdisolver\b|\btransferir\b[^;]{0,80}\b(?:funciones|programa|oficina|facultades|jurisdiccion)|\bcrear (?:la|el|una|un)\s+(?:nueva\s+|nuevo\s+)?(?:oficina|comision|junta|autoridad|consejo|departamento|corporacion|instituto|negociado|administracion|comite|cuerpo)\b",
    "presupuesto": r"\basignar\b[^;]{0,80}\b(?:fondos|la cantidad|la suma|\$)|\bpresupuesto (?:general|funcional|consolidado)\b",
    "contributiva": r"codigo de rentas internas|contributiv|\bimpuestos?\b|\barbitrios?\b|\bivu\b|\btributari|codigo de incentivos",
    "conmemorativa": r"\b(?:declarar|designar|decretar|denominar|proclamar|reconocer)\b[^;]{0,200}\b(?:dia|semana|mes|ano|decada|patrimonio)\b|\b(?:designar|denominar|nombrar|renombrar)\b[^;]{0,160}\bcon el nombre\b|\bdesignar oficialmente\b",
}
# Pistas débiles: si aparecen sin una regla clara, la ley queda pendiente de revisión
DEBIL = {
    "contributiva": r"\bexencion|\bexento|\bincentivos?\b|\bcreditos?\b",
    "presupuesto": r"\bfondos?\b|\bpresupuest",
    "organica": r"\bcrear (?:la|el|una|un)\s+(?:programa|registro|fondo)\b",
    "nueva": r"^para (?:establecer|crear|prohibir|reconocer|disponer|requerir|ordenar|autorizar|conceder|permitir|garantizar|demarcar)\b",
}

# Ley base: la primera ley que nombra el título (sin contar los nombres entre comillas)
BASE = re.compile(r"ley\s*(?:num\.?|no\.?|numero)?\s*(\d{1,3})\s*[-–]\s*(\d{4})"
                  r"|ley\s*(?:num\.?|no\.?|numero)?\s*(\d{1,3})\s+de\s+\d{1,2}\s+de\s+[a-z]+\s+de\s+(\d{4})"
                  r"|(codigo (?:civil|penal|politico|municipal|de seguros|de rentas internas|de incentivos|electoral))"
                  r"|plan de reorganizacion\s*(?:num\.?|numero)?\s*(\d{1,2})\s*(?:-|de)\s*(?:\d{1,2} de [a-z]+ de )?(\d{4})"
                  r"|(reglas de (?:procedimiento civil|procedimiento criminal|evidencia))")
def bases(t, propia):
    out = []
    for m in BASE.finditer(t):
        g = m.groups()
        if g[0]: k = f"Ley {int(g[0])}-{g[1]}"
        elif g[2]: k = f"Ley {int(g[2])}-{g[3]}"
        elif g[4]: k = g[4][0].upper() + g[4][1:]
        elif g[5]: k = f"Plan de Reorganización {int(g[5])}-{g[6]}"
        else: k = g[7][0].upper() + g[7][1:]
        if k != f"Ley {propia}" and k not in out: out.append(k)
    return out

def literal(titulo, m, t):
    """El trozo del título original que activó la regla (para mostrarlo como evidencia)."""
    a, b = m.span()
    a = max(0, a - (1 if t[a:a + 1] in ",;" else 0))
    frag = titulo[a:b].strip(" ,;\"”“")
    return (frag[:80] + "…") if len(frag) > 80 else frag

def clasificar(l, tabla):
    titulo = l["titulo"]
    t = re.sub(r"\s+", " ", fold(titulo))
    ts = sin_citas(t)
    nat, ev, debil = [], {}, []
    for k in ORDEN:
        # «nueva» necesita ver las comillas del nombre de la ley; «contributiva» cuenta también si la
        # ley que se enmienda es el Código de Rentas Internas o de Incentivos (va entre comillas)
        src = re.sub(r'[“"]', "«", t) if k == "nueva" else t if k == "contributiva" else ts
        m = re.search(REGLAS[k], src)
        if m: nat.append(k); ev[k] = literal(titulo, m, t)
    for k, r in DEBIL.items():
        if k not in nat and re.search(r, ts): debil.append(k)
    if "nueva" in debil and ({"enmienda", "conmemorativa", "derogacion"} & set(nat)): debil.remove("nueva")
    pend = []
    if not nat or debil: pend.append("naturaleza")
    bs = bases(t, l["ley"])
    base = bs[0] if bs else None
    fila = tabla.get(base) if base else None
    mat = fila["titulo"] if fila else None
    if mat is None: pend.append("materia")
    return {"n": nat, "ev": ev, "pistas": debil, "base": base, "otras_bases": bs[1:], "m": mat,
            "pend": pend}

def preguntar_haiku(ley, titulos):
    import anthropic
    cli = anthropic.Anthropic()
    lista = "\n".join(f"{n}: {t['es']}" for n, t in titulos.items())
    esquema = {"type": "object", "additionalProperties": False, "required": ["naturaleza", "titulo_lpra", "confianza", "razon"],
               "properties": {"naturaleza": {"type": "array", "items": {"type": "string", "enum": ORDEN}},
                              "titulo_lpra": {"type": ["integer", "null"]},
                              "confianza": {"type": "string", "enum": ["alta", "media", "baja"]},
                              "razon": {"type": "string"}}}
    r = cli.messages.create(
        model="claude-haiku-5-5", max_tokens=600,
        system=("Clasificas leyes de Puerto Rico para una app cívica neutral. Usa solo el título oficial. "
                "Naturaleza: enmienda, nueva (nueva política pública), derogacion (de una ley completa), organica, "
                "presupuesto, contributiva, conmemorativa; puede haber varias. Materia: el número del título de las "
                "Leyes de Puerto Rico Anotadas donde se codificaría; null si no se puede saber."),
        output_config={"format": {"type": "json_schema", "schema": esquema}},
        messages=[{"role": "user", "content": f"Títulos LPRA:\n{lista}\n\nLey {ley['ley']}. Título oficial:\n{ley['titulo']}"}])
    if r.stop_reason == "refusal": raise RuntimeError("el modelo no respondió")
    return json.loads(next(b.text for b in r.content if b.type == "text")), r.model

def cargar(ruta, defecto):
    try:
        with open(ruta, encoding="utf-8") as f: return json.load(f)
    except FileNotFoundError: return defecto

def anteriores():
    """Leyes de los cuatrienios anteriores, con las mismas reglas. La clave es el id de SUTRA: un número de ley puede repetirse."""
    fuente = cargar(ANTERIORES, None)
    tabla = {k: v for k, v in cargar(BASES, {"bases": {}})["bases"].items() if v.get("titulo")}
    out = {}
    for l in fuente["leyes"]:
        # Muchos títulos de los noventa empiezan sin «Para» («Enmendar la Ley…»): las reglas lo esperan
        t = l["titulo"] if not re.match(r"[^\W\d_]+(?:ar|er|ir)\b", l["titulo"], re.I) else "Para " + l["titulo"]
        c = clasificar({**l, "titulo": t}, tabla)
        out[l["sutra"]] = {"n": c["n"], "m": c["m"], "pend": c["pend"]}
    with open(SAL_ANT, "w", encoding="utf-8") as f:
        json.dump({"fuente": "Clasificación de Borinquen a partir del título oficial de cada ley en SUTRA; no es una categoría oficial.",
                   "regla": "scripts/clasificar_leyes.py --anteriores", "generado": fuente.get("consultado"), "leyes": out}, f, ensure_ascii=False, separators=(",", ":")); f.write("\n")
    n = len(out)
    print(f"{n} leyes · naturaleza lista {sum('naturaleza' not in c['pend'] for c in out.values())} · materia lista {sum(c['m'] is not None for c in out.values())}")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--haiku", action="store_true", help="propone (sin publicar) naturaleza y materia de las pendientes")
    ap.add_argument("--aprobar", help="leyes (coma) cuya propuesta de Haiku se publica tras revisarla a mano")
    ap.add_argument("--anteriores", action="store_true", help="clasifica las leyes de 1993 a 2024 (solo las reglas)")
    a = ap.parse_args()
    if a.anteriores: return anteriores()
    fuente = cargar(LEYES, None)
    titulos = cargar(TITULOS, {})["titulos"]
    tabla = {k: v for k, v in cargar(BASES, {"bases": {}})["bases"].items() if v.get("titulo")}
    revisada = cargar(REVISADA, {"nota": "Clasificación revisada a mano: manda sobre las reglas.", "leyes": {}})
    previa = cargar(SAL, {"leyes": {}})["leyes"]
    if a.aprobar:
        for k in a.aprobar.split(","):
            p = (previa.get(k.strip()) or {}).get("propuesta")
            if not p: print(f"{k}: no tiene propuesta pendiente", file=sys.stderr); continue
            revisada["leyes"][k.strip()] = {"n": p["naturaleza"], "m": p["titulo_lpra"], "nota": "Propuesta de Claude Haiku revisada y aprobada por el dueño.",
                                            "revisado": datetime.now(timezone.utc).date().isoformat()}
        with open(REVISADA, "w", encoding="utf-8") as f: json.dump(revisada, f, ensure_ascii=False, indent=1); f.write("\n")
    out, cuenta = {}, {"leyes": 0, "naturaleza_lista": 0, "materia_lista": 0, "pendientes": 0}
    for l in fuente["leyes"]:
        c = clasificar(l, tabla)
        r = revisada["leyes"].get(l["ley"])
        if r:
            if r.get("n") is not None: c["n"] = [k for k in ORDEN if k in r["n"]]; c["pend"] = [p for p in c["pend"] if p != "naturaleza"]; c["rev"] = r.get("nota") or "Revisada a mano."
            if r.get("m") is not None: c["m"] = r["m"]; c["pend"] = [p for p in c["pend"] if p != "materia"]; c["mrev"] = True
        prev = (previa.get(l["ley"]) or {}).get("propuesta")
        if c["pend"] and prev: c["propuesta"] = prev
        if a.haiku and c["pend"] and not prev:
            if not os.environ.get("ANTHROPIC_API_KEY"):
                print("Falta ANTHROPIC_API_KEY: no se piden propuestas a Haiku", file=sys.stderr); a.haiku = False
            else:
                try:
                    p, modelo = preguntar_haiku(l, titulos)
                    p["modelo"] = modelo; p["fecha"] = datetime.now(timezone.utc).date().isoformat()
                    c["propuesta"] = p
                except Exception as e:  # una falla no detiene la revisión diaria
                    print(f"{l['ley']}: Haiku falló ({e})", file=sys.stderr)
        out[l["ley"]] = c
        cuenta["leyes"] += 1
        cuenta["naturaleza_lista"] += "naturaleza" not in c["pend"]
        cuenta["materia_lista"] += "materia" not in c["pend"]
        cuenta["pendientes"] += bool(c["pend"])
    res = {"fuente": "Clasificación de Borinquen a partir del título oficial de cada ley en SUTRA; no es una categoría oficial.",
           "regla": "scripts/clasificar_leyes.py", "titulos_lpra": TITULOS, "tabla_bases": BASES,
           "generado": fuente.get("consultado"), "cuenta": cuenta, "leyes": out}
    with open(SAL, "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, separators=(",", ":")); f.write("\n")
    print(f"{cuenta['leyes']} leyes · naturaleza lista {cuenta['naturaleza_lista']} · materia lista {cuenta['materia_lista']} · con algo pendiente {cuenta['pendientes']}")

if __name__ == "__main__":
    main()
