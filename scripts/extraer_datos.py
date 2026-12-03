#!/usr/bin/env python3
"""Recetas de extracción: saca datos concretos (p. ej. puestos ocupados por agencia) de los
archivos del repertorio de fuentes, con la página o la celda exacta de donde salen.

Cada receta (data/fuentes/recetas-extraccion.json) dice de qué informe se lee, qué campos y cómo:
  · metodo «tabla»: Excel o CSV (también dentro de un ZIP). Se lee directo, sin IA.
  · metodo «claude»: PDF. Claude (modelo pequeño) lee el documento y devuelve cada número con su
    página y el texto donde aparece. Luego se comprueba sin IA que ese número está impreso en esa
    página (pdftotext). Necesita la variable ANTHROPIC_API_KEY (secreto de GitHub); sin ella, la
    receta se salta y se avisa.
Cada archivo se baja del original y se verifica contra la huella SHA-256 que ya está en
data/fuentes/estadisticas-archivos.json: si no coincide, no se extrae nada.

Validación (nunca se publica un dato dudoso):
  · un cambio mayor que «cambio_max» respecto al periodo anterior → pendiente de revisar;
  · un valor menor que «minimo» (p. ej. 0 puestos: la agencia no informó) → pendiente;
  · confianza menor que «confianza_min», o el número no aparece en la página citada → pendiente;
  · el primer dato de una receta de PDF siempre pasa por revisión (no hay con qué compararlo).
Un dato pendiente no se muestra en la página hasta que el dueño lo aprueba (--aprobar).

Salida: data/fuentes/datos-extraidos.json (todos los valores, con su estado y su motivo).

Uso:
  python3 scripts/extraer_datos.py                  # archivos nuevos de cada receta
  python3 scripts/extraer_datos.py --receta empleados-dcr-roster
  python3 scripts/extraer_datos.py --aprobar a1b2c3d4e5      # publica un dato pendiente revisado a mano
  python3 scripts/extraer_datos.py --local ruta=archivo      # usa un archivo ya bajado (pruebas)
"""
import argparse, base64, hashlib, io, json, os, re, subprocess, sys, tempfile, zipfile, html
from datetime import date, datetime, timezone

RECETAS = "data/fuentes/recetas-extraccion.json"
ARCH = "data/fuentes/estadisticas-archivos.json"
SAL = "data/fuentes/datos-extraidos.json"
CONF = {"baja": 0, "media": 1, "alta": 2}
MAX_PDF = 30 * 1024 * 1024

# ---------- lectura de Excel sin dependencias (algunos .xlsx del Instituto rompen openpyxl) ----------
def leer_xlsx(datos):
    """Hojas de un .xlsx: {nombre: [[valor, ...], ...]} con texto o número."""
    z = zipfile.ZipFile(io.BytesIO(datos))
    ss = []
    if "xl/sharedStrings.xml" in z.namelist():
        x = z.read("xl/sharedStrings.xml").decode("utf-8")
        for si in re.findall(r"<si>(.*?)</si>", x, re.S):
            ss.append(html.unescape("".join(re.findall(r"<t[^>]*>(.*?)</t>", si, re.S))))
    wb = z.read("xl/workbook.xml").decode("utf-8")
    rels = z.read("xl/_rels/workbook.xml.rels").decode("utf-8")
    rid = {}
    for m in re.finditer(r"<Relationship\b([^>]*)/?>", rels):
        a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
        if "Id" in a: rid[a["Id"]] = a.get("Target", "")
    out = {}
    for m in re.finditer(r"<sheet\b([^>]*)/?>", wb):
        a = dict(re.findall(r'([\w:]+)="([^"]*)"', m.group(1)))
        t = rid[a["r:id"]].lstrip("/")
        t = t if t.startswith("xl/") else "xl/" + t
        x = z.read(t).decode("utf-8")
        filas = []
        for fila in re.findall(r"<row\b[^>]*>(.*?)</row>", x, re.S):
            celdas = {}
            for c in re.finditer(r"<c\b([^>]*?)(?:/>|>(.*?)</c>)", fila, re.S):
                at, cuerpo = c.group(1), c.group(2) or ""
                ref = re.search(r'r="([A-Z]+)\d+"', at); tipo = re.search(r't="([^"]+)"', at)
                v = re.search(r"<v>(.*?)</v>", cuerpo, re.S)
                tp = tipo.group(1) if tipo else ""
                if tp == "inlineStr": val = html.unescape("".join(re.findall(r"<t[^>]*>(.*?)</t>", cuerpo, re.S)))
                elif not v: continue
                elif tp == "s": val = ss[int(v.group(1))]
                elif tp in ("str", "e"): val = html.unescape(v.group(1))
                else:
                    try: f = float(v.group(1)); val = int(f) if f.is_integer() else f
                    except ValueError: val = v.group(1)
                col = 0
                for ch in ref.group(1): col = col * 26 + ord(ch) - 64
                celdas[col - 1] = val
            filas.append([celdas.get(i) for i in range(max(celdas) + 1)] if celdas else [])
        out[html.unescape(a["name"])] = filas
    return out

def leer_csv(datos):
    import csv
    t = datos.decode("utf-8-sig", "replace")
    return {"csv": [r for r in csv.reader(io.StringIO(t))]}

def miembros(nombre, datos):
    """El archivo y, si es ZIP, cada archivo de adentro: [(nombre, bytes)]."""
    if nombre.lower().endswith(".zip"):
        z = zipfile.ZipFile(io.BytesIO(datos))
        return [(i.filename, z.read(i)) for i in z.infolist() if not i.is_dir()]
    return [(nombre, datos)]

# ---------- utilidades ----------
def vid(receta, campo, entidad, url):
    return hashlib.sha1(f"{receta}|{campo}|{entidad or ''}|{url}".encode()).hexdigest()[:10]

def periodo_de(v):
    """'2026-08-01' / datetime de Excel (número de serie) → '2026-08'."""
    if isinstance(v, (int, float)) and 20000 < v < 80000:
        from datetime import timedelta
        return (date(1899, 12, 30) + timedelta(days=int(v))).isoformat()[:7]
    m = re.match(r"^(\d{4})-(\d{2})", str(v or ""))
    return f"{m.group(1)}-{m.group(2)}" if m else None

def cambio(a, b):
    return abs(a - b) / b if b else (0 if a == b else float("inf"))

def num_en_texto(n, texto):
    """¿Aparece el número n impreso en el texto? (5469, 5,469 o 5 469)"""
    t = re.sub(r"(?<=\d)[,  .](?=\d{3}\b)", "", texto)
    return re.search(rf"(?<![\d.,]){n}(?![\d])", t) is not None

def texto_pagina(pdf, p):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(pdf); f.flush()
        r = subprocess.run(["pdftotext", "-layout", "-f", str(p), "-l", str(p), f.name, "-"], capture_output=True, text=True)
        return r.stdout if r.returncode == 0 else None

def paginas_pdf(pdf):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(pdf); f.flush()
        r = subprocess.run(["pdfinfo", f.name], capture_output=True, text=True)
        m = re.search(r"^Pages:\s+(\d+)", r.stdout, re.M)
        return int(m.group(1)) if m else None

# ---------- método «tabla» (sin IA) ----------
def extraer_tabla(rec, archivo, datos):
    L = rec["lectura"]; out = []
    for nombre, b in miembros(archivo["archivo"], datos):
        if not re.search(L["archivo"], nombre, re.I): continue
        H = leer_xlsx(b) if nombre.lower().endswith((".xlsx", ".xlsm")) else leer_csv(b)
        filas = H.get(L["hoja"]) or next(iter(H.values()))
        cab = [str(c or "").strip() for c in filas[0]]
        cf = cab.index(L["columna_fecha"])
        datos_f = [f for f in filas[1:] if len(f) > cf and periodo_de(f[cf])]
        if not datos_f: raise ValueError(f"{nombre}: la hoja «{L['hoja']}» no tiene filas con fecha")
        ultima = datos_f[-1]; per = periodo_de(ultima[cf])
        for ent, info in rec["entidades"].items():
            col = L["columna"].format(codigo=info["codigo"])
            if col not in cab:
                out.append({"entidad": ent, "error": f"no está la columna {col}"}); continue
            j = cab.index(col)
            serie = [(periodo_de(f[cf]), f[j] if j < len(f) else None) for f in datos_f]
            serie = [(p, v) for p, v in serie if isinstance(v, (int, float))]
            if not serie or serie[-1][0] != per:
                out.append({"entidad": ent, "error": f"{col} no tiene dato para {per}"}); continue
            v = serie[-1][1]; prev = serie[-2] if len(serie) > 1 else None
            rep = 1
            for p, x in reversed(serie[:-1]):
                if x == v: rep += 1
                else: break
            for c in rec["campos"]:
                out.append({"entidad": ent, "campo": c["id"], "valor": int(v) if float(v).is_integer() else v, "periodo": per,
                            "anterior": {"periodo": prev[0], "valor": prev[1]} if prev else None, "repetido": rep,
                            "ubicacion": f"{nombre}, hoja «{L['hoja']}», columna {col}, fila {ultima[cf] if isinstance(ultima[cf], str) else per}",
                            "pagina": None, "cita": f"{info['nombre']} ({info['codigo']})", "confianza": "alta"})
        return out
    raise ValueError(f"{archivo['archivo']}: ningún archivo coincide con «{L['archivo']}»")

# ---------- método «claude» (PDF) ----------
def esquema(rec):
    props = {"campos": {"type": "array", "items": {"type": "object", "additionalProperties": False,
        "required": ["id", "valor", "pagina", "cita", "confianza"],
        "properties": {"id": {"type": "string", "enum": [c["id"] for c in rec["campos"]]},
                       "valor": {"type": ["string", "null"], "description": "El dato tal como aparece impreso; null si no aparece."},
                       "pagina": {"type": ["integer", "null"], "description": "Número de página del PDF (la primera es 1), no el número impreso al pie."},
                       "cita": {"type": "string", "description": "Texto corto copiado de la página, alrededor del dato (fila y columna)."},
                       "confianza": {"type": "string", "enum": ["alta", "media", "baja"]}}}}}
    return {"type": "object", "additionalProperties": False, "required": ["campos"], "properties": props}

def preguntar_claude(rec, pdf):
    import anthropic  # pip install anthropic (solo en el flujo que lo necesita)
    cli = anthropic.Anthropic()
    campos = "\n".join(f"- {c['id']} ({c['etiqueta']}, tipo {c['tipo']}): {c.get('instrucciones', '')}" for c in rec["campos"])
    sistema = ("Extraes datos de documentos oficiales del Gobierno de Puerto Rico para una app cívica. "
               "Copia cada número exactamente como está impreso; nunca lo calcules, sumes ni estimes. "
               "Si un dato no aparece, devuelve valor null y confianza «baja». La página es la del PDF (la primera es 1).")
    r = cli.messages.create(
        model=rec["validacion"].get("modelo", "claude-haiku-5-5"), max_tokens=4000, system=sistema,
        output_config={"format": {"type": "json_schema", "schema": esquema(rec)}},
        messages=[{"role": "user", "content": [
            {"type": "document", "source": {"type": "base64", "media_type": "application/pdf", "data": base64.b64encode(pdf).decode()}},
            {"type": "text", "text": f"Informe: {rec['titulo']}.\nExtrae estos campos:\n{campos}"}]}])
    if r.stop_reason == "refusal": raise RuntimeError("el modelo no respondió (refusal)")
    txt = next(b.text for b in r.content if b.type == "text")
    return json.loads(txt), r.model, {"entrada": r.usage.input_tokens, "salida": r.usage.output_tokens}

def extraer_claude(rec, archivo, datos, uso):
    out = []
    for nombre, pdf in miembros(archivo["archivo"], datos):
        if not re.search(rec["lectura"]["archivo"], nombre, re.I): continue
        if len(pdf) > MAX_PDF: raise ValueError(f"{nombre}: el PDF pesa más de {MAX_PDF} bytes")
        npag = paginas_pdf(pdf)
        resp, modelo, u = preguntar_claude(rec, pdf)
        uso["entrada"] += u["entrada"]; uso["salida"] += u["salida"]; uso["llamadas"] += 1
        tipos = {c["id"]: c["tipo"] for c in rec["campos"]}
        fecha = next((c["valor"] for c in resp["campos"] if tipos.get(c["id"]) == "fecha" and c["valor"]), None)
        per = fecha_iso(fecha) or archivo.get("fecha")
        for c in resp["campos"]:
            if tipos.get(c["id"]) == "fecha": continue
            x = {"entidad": rec.get("entidad"), "campo": c["id"], "periodo": (per or "")[:10] or None, "pagina": c["pagina"], "cita": (c["cita"] or "")[:300],
                 "confianza": c["confianza"], "modelo": modelo, "ubicacion": nombre if nombre != archivo["archivo"] else None}
            v = re.sub(r"[^\d.-]", "", c["valor"] or "")
            x["valor"] = int(v) if re.fullmatch(r"-?\d+", v or "x") else None
            # Comprobación sin IA: el número está impreso en la página que dice el modelo
            if x["valor"] is None: x["problema"] = "el modelo no encontró el dato"
            elif not c["pagina"] or (npag and not 1 <= c["pagina"] <= npag): x["problema"] = f"página fuera del documento ({c['pagina']})"
            else:
                t = texto_pagina(pdf, c["pagina"])
                if t is not None and not num_en_texto(x["valor"], t):
                    x["problema"] = f"el número {x['valor']:,} no aparece en la página {c['pagina']} del PDF"
            out.append(x)
        return out
    raise ValueError(f"{archivo['archivo']}: ningún archivo coincide con «{rec['lectura']['archivo']}»")

MESES = {m: i + 1 for i, m in enumerate(["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"])}
def fecha_iso(t):
    if not t: return None
    m = re.search(r"(\d{4})-(\d{2})-(\d{2})", t)
    if m: return m.group(0)
    m = re.search(r"(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})", t.lower())
    if m and m.group(2) in MESES: return f"{m.group(3)}-{MESES[m.group(2)]:02d}-{int(m.group(1)):02d}"
    return None

# ---------- validación ----------
def validar(rec, x, previos):
    V = rec.get("validacion", {}); mot = []
    if x.get("problema"): mot.append(x["problema"])
    if x.get("valor") is not None and x["valor"] < V.get("minimo", 0):
        mot.append(f"valor {x['valor']:,} menor que el mínimo ({V.get('minimo')}): la entidad pudo no informar")
    if CONF.get(x.get("confianza"), 0) < CONF.get(V.get("confianza_min", "baja"), 0):
        mot.append(f"confianza {x.get('confianza')}")
    ant = x.get("anterior")
    if not ant:  # el anterior publicado de la misma receta, campo y entidad
        p = sorted((v for v in previos if v["estado"] == "publicado" and v["campo"] == x["campo"] and v.get("entidad") == x.get("entidad") and (v.get("periodo") or "") < (x.get("periodo") or "")),
                   key=lambda v: v.get("periodo") or "")
        ant = {"periodo": p[-1]["periodo"], "valor": p[-1]["valor"]} if p else None
        if not ant and rec["metodo"] == "claude": mot.append("primer dato de esta receta: se revisa a mano una vez")
    if ant and x.get("valor") is not None and isinstance(ant.get("valor"), (int, float)) and "cambio_max" in V:
        c = cambio(x["valor"], ant["valor"])
        if c > V["cambio_max"]:
            mot.append(f"cambió {c:.0%} respecto a {ant['periodo']} ({ant['valor']:,} → {x['valor']:,}); el límite es {V['cambio_max']:.0%}")
    nota = None
    if x.get("repetido", 1) >= V.get("repetido_meses", 99):
        nota = f"La misma cifra se repite {x['repetido']} meses seguidos: el Instituto pudo imputarla con la última que informó la entidad."
    return ("pendiente" if mot else "publicado"), "; ".join(mot) or None, nota, ant

# ---------- principal ----------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--receta"); ap.add_argument("--aprobar"); ap.add_argument("--local", action="append", default=[])
    ap.add_argument("--rehacer", action="store_true", help="volver a leer el archivo más reciente aunque ya se haya leído")
    ap.add_argument("--sin-pdf", action="store_true", help="no leer PDF con Claude hoy (fin de semana): quedan para la próxima revisión")
    a = ap.parse_args()
    R = json.load(open(RECETAS, encoding="utf-8"))
    try: S = json.load(open(SAL, encoding="utf-8"))
    except FileNotFoundError: S = {"nota": "", "valores": []}
    S["nota"] = ("Datos extraídos de los archivos del repertorio con las recetas de data/fuentes/recetas-extraccion.json "
                 "(scripts/extraer_datos.py). Solo los «publicado» se muestran en la página; los «pendiente» esperan revisión.")
    hoy = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if a.aprobar:
        n = 0
        for v in S["valores"]:
            if v["id"] in a.aprobar.split(",") and v["estado"] == "pendiente":
                v.update({"estado": "publicado", "motivo": None, "revisado": f"Aprobado a mano el {hoy[:10]} (antes: {v.get('motivo')})"}); n += 1
        json.dump(S, open(SAL, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"{n} datos aprobados"); return
    A = json.load(open(ARCH, encoding="utf-8"))["productos"]
    locales = dict(x.split("=", 1) for x in a.local)
    hay = {(v["receta"], v["url"]) for v in S["valores"]}
    uso = {"entrada": 0, "salida": 0, "llamadas": 0}; avisos = []; nuevos = []
    for rec in R["recetas"]:
        if a.receta and rec["id"] != a.receta: continue
        arch = [f for f in (A.get(rec["producto"]) or {}).get("archivos", []) if f.get("sha256")]
        arch.sort(key=lambda f: (f.get("fecha") or "", f["url"]))
        if not arch: avisos.append(f"{rec['id']}: el informe no tiene archivos copiados"); continue
        f = arch[-1]  # solo el más reciente: los anteriores quedan como historial en el repertorio
        if (rec["id"], f["url"]) in hay and not a.rehacer:
            print(f"{rec['id']}: {f['archivo']} ya leído"); continue
        if rec["metodo"] == "claude" and a.sin_pdf and f["ruta"] not in locales:
            print(f"{rec['id']}: {f['archivo']} sin leer hoy (PDF solo de lunes a viernes); queda para la próxima revisión"); continue
        if rec["metodo"] == "claude" and not os.environ.get("ANTHROPIC_API_KEY") and f["ruta"] not in locales:
            avisos.append(f"{rec['id']}: falta la llave de Claude (secreto ANTHROPIC_API_KEY); {f['archivo']} queda para la próxima revisión"); continue
        try:
            if f["ruta"] in locales: datos = open(locales[f["ruta"]], "rb").read()
            else:
                from estadisticas_archivos import pedir
                datos = pedir(f["url"])
            if hashlib.sha256(datos).hexdigest() != f["sha256"]:
                avisos.append(f"{rec['id']}: {f['archivo']} no coincide con la huella guardada; no se extrae nada"); continue
            filas = extraer_tabla(rec, f, datos) if rec["metodo"] == "tabla" else extraer_claude(rec, f, datos, uso)
        except Exception as e:
            avisos.append(f"{rec['id']}: no se pudo leer {f['archivo']} ({e})"); continue
        previos = [v for v in S["valores"] if v["receta"] == rec["id"]]
        if a.rehacer: S["valores"] = [v for v in S["valores"] if not (v["receta"] == rec["id"] and v["url"] == f["url"])]
        for x in filas:
            if x.get("error"): avisos.append(f"{rec['id']} · {x['entidad']}: {x['error']}"); continue
            estado, motivo, nota, ant = validar(rec, x, previos)
            v = {"id": vid(rec["id"], x["campo"], x.get("entidad"), f["url"]), "receta": rec["id"], "campo": x["campo"], "entidad": x.get("entidad"),
                 "valor": x["valor"], "periodo": x.get("periodo"), "producto": rec["producto"], "url": f["url"], "archivo": f["archivo"], "ruta": f["ruta"],
                 "sha256": f["sha256"], "pagina": x.get("pagina"), "ubicacion": x.get("ubicacion"), "cita": x.get("cita"), "metodo": rec["metodo"],
                 "modelo": x.get("modelo"), "confianza": x.get("confianza"), "anterior": ant, "estado": estado, "motivo": motivo, "nota": nota, "extraido": hoy}
            S["valores"].append(v); nuevos.append(v)
        print(f"{rec['id']}: {f['archivo']} → {sum(1 for v in nuevos if v['receta'] == rec['id'])} datos")
    S["valores"].sort(key=lambda v: (v["receta"], v.get("entidad") or "", v["campo"], v.get("periodo") or "", v["url"]))
    json.dump(S, open(SAL, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    pend = [v for v in nuevos if v["estado"] == "pendiente"]
    costo = uso["entrada"] * 0.10 / 1e6 + uso["salida"] * 0.50 / 1e6  # Claude Haiku 5.5: $0.10 / $0.50 por millón de tokens
    print(f"{len(nuevos)} datos nuevos · {len(pend)} pendientes de revisar · Claude: {uso['llamadas']} lecturas, ~${costo:.4f}")
    for v in pend: print(f"  · Revisar: {v['receta']} · {v.get('entidad') or ''} · {v['campo']} = {v['valor']} ({v['periodo']}): {v['motivo']} [id {v['id']}]")
    for x in avisos: print(f"  · Aviso: {x}")

if __name__ == "__main__":
    main()
