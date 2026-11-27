#!/usr/bin/env python3
"""Extrae el voto de cada legislador de los PDF oficiales de votación final.

Entrada: data/fuentes/votos-sutra-2025.json (inventario de PDF de votación) y el texto
de cada PDF en data/fuentes/votos-texto/ (pdftotext -layout y, para los PDF escaneados
de la Cámara, una segunda lectura OCR propia: *.ocr.txt).
Salida: data/fuentes/votos-extraidos-2025.json, una entrada por PDF con:
  estado = "completo"   cada voto se leyó y los totales coinciden con los del PDF y SUTRA
           "deducido"   todos se leyeron menos algunos cuyo valor solo puede ser uno según
                        el total oficial (se dice cuáles en la nota)
           "sin_votos"  no se pudo leer con certeza: solo se guardan los totales
Nunca se adivina: un nombre o un voto dudoso no se guarda.

Uso: python3 scripts/extraer_votos.py
"""
import difflib, json, re, subprocess, sys, unicodedata
from pathlib import Path

root = Path(__file__).resolve().parent.parent
TXT = root / "data/fuentes/votos-texto"
VALORES = {"afavor": "yes", "encontra": "no", "ausente": "absent", "abstenido": "abstain", "abstenida": "abstain"}
ES = {"yes": "a favor", "no": "en contra", "abstain": "abstenido", "absent": "ausente"}


def plano(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z ]+", " ", s).split()


# Cómo aparece en las listas oficiales de votación quien en el padrón usa otro nombre
ALIAS = {'José "Conny" Varela': "Varela Fernández, José M.", 'Reinaldo "Rey" Figueroa': "Figueroa Acevedo, Reinaldo",
         'Lilibeth "Lilly" Rosas': "Rosas Vargas, Lilibeth"}
# Representantes que figuran en las listas oficiales de votación de la Cámara y que el padrón
# de la página (data/data.js) no tiene. Se añaden con el PDF como fuente, sin partido ni escaño.
EXTRA = {"house": ["Vimarie Peña Dávila"]}


def roster():
    js = 'global.window={};require("./data/data.js");const M=window.PR_DATA.members;console.log(JSON.stringify({senate:M["senate-2025"].members.map(m=>m.name),house:M["house-2025"].members.map(m=>m.name)}))'
    r = json.loads(subprocess.check_output(["node", "-e", js], cwd=root))
    for k, v in EXTRA.items():
        r[k] += v
    return r


def claves(nombre):
    """Formas comparables de un nombre del padrón: «apellidos nombre» con y sin apodos/iniciales."""
    sin = re.sub(r'"[^"]*"', " ", nombre)
    t = [x for x in plano(sin) if len(x) > 1]
    out = {pdf_clave(ALIAS[nombre])} if nombre in ALIAS else set()
    for k in (2, 1, 3):  # apellidos = últimas k palabras
        if len(t) > k:
            out.add(" ".join(t[-k:] + t[:-k]))
    return out


def pdf_clave(n):
    """«Apellido1 Apellido2, Nombre» → «apellido1 apellido2 nombre»."""
    if "," in n:
        a, b = n.split(",", 1)
        return " ".join([x for x in plano(a) if len(x) > 1] + [x for x in plano(b) if len(x) > 1])
    return " ".join(x for x in plano(n) if len(x) > 1)


def valor(s):
    k = "".join(plano(s))
    if not k:
        return None
    sc = sorted(((difflib.SequenceMatcher(None, k, c).ratio(), v) for c, v in VALORES.items()), reverse=True)
    best, seg = sc[0], next((x for x in sc[1:] if x[1] != sc[0][1]), (0, None))
    return best[1] if best[0] >= 0.7 and best[0] - seg[0] >= 0.2 else None


def _cuerpo(texto):
    """Las líneas de la lista: entre el encabezado «… Voto» y «Certifico»/«Página»."""
    ls = texto.splitlines()
    ini = next((i for i, l in enumerate(ls) if re.search(r"\bVoto\b", l) and re.search(r"Senador|Representante", l)), None)
    if ini is None:  # encabezado ilegible: la lista empieza tras la línea «Generado el …»
        ini = next((i + 1 for i, l in enumerate(ls) if re.search(r"Generad[oa]", l)), None)
    if ini is None:
        return []
    out = []
    for l in ls[ini + 1:]:
        if re.search(r"Certifico|P[áa]gina \d|Secretari", l):
            break
        out.append(l)
    return out


def filas(texto, ocr=False):
    """[(columna, nombre_pdf, texto_del_voto)] de una lectura, en el orden de la lista
    (columna izquierda de arriba abajo y luego la derecha)."""
    out = []
    if not ocr:
        for ln in _cuerpo(texto):
            segs = [s.strip(" |.:;") for s in re.split(r"\s{2,}", ln.strip()) if s.strip(" |.:;—-")]
            col, i = 0, 0
            while i < len(segs):
                if "," in segs[i] and i + 1 < len(segs) and "," not in segs[i + 1]:
                    v = segs[i + 1]
                    if i + 2 < len(segs) and "," not in segs[i + 2] and len(v) <= 3:  # «A  Favor» partido
                        v += " " + segs[i + 2]; i += 1
                    out.append((col, segs[i], v)); col += 1; i += 2
                else:
                    i += 1
        return [x for c in (0, 1) for x in out if x[0] == c]
    for col, parte in enumerate(re.split(r"^== derecha ==$", texto, flags=re.M)):
        for ln in _cuerpo(parte):
            w = ln.strip(" |.:;—-").split()
            if len(w) < 3 or not any("," in x for x in w):
                continue
            mejor = None
            for k in (2, 1):  # el voto son las últimas 1–2 palabras: la que mejor se lee
                if len(w) > k + 1 and valor(" ".join(w[-k:])):
                    mejor = (col, " ".join(w[:-k]), " ".join(w[-k:])); break
            out.append(mejor or (col, " ".join(w[:-2]), " ".join(w[-2:])))
    return out


def asignar(pares, padron):
    """Une cada nombre del PDF con un integrante del padrón; solo uniones claras y únicas."""
    cand = []
    for i, (_, n, _v) in enumerate(pares):
        pk = pdf_clave(n)
        for m in padron:
            r = max(difflib.SequenceMatcher(None, pk, c).ratio() for c in claves(m))
            cand.append((r, i, m))
    cand.sort(reverse=True)
    usado_i, usado_m, out = set(), set(), {}
    for r, i, m in cand:
        if r < 0.72 or i in usado_i or m in usado_m:
            continue
        # debe ganar con margen sobre el segundo mejor integrante para ese nombre
        seg = max([x for x, j, mm in cand if j == i and mm != m] or [0])
        if r - seg < 0.08:
            continue
        usado_i.add(i); usado_m.add(m); out[i] = m
    return out


def orden_clave(m):
    """Clave alfabética «apellidos nombre», como ordena la lista oficial."""
    if m in ALIAS:
        return pdf_clave(ALIAS[m])
    t = [x for x in plano(re.sub(r'"[^"]*"', " ", m)) if len(x) > 1]
    k = 2 if len(t) > 2 else 1
    return " ".join(t[-k:] + t[:-k])


def leer(texto, padron, ocr=False):
    """Votos de los nombres identificados y, para cada fila con nombre ilegible, sus vecinos."""
    pares = filas(texto, ocr)
    a = asignar(pares, padron)
    votos, sueltos = {}, []
    for i, (_, n, v) in enumerate(pares):
        if i in a:
            votos[a[i]] = valor(v)
        else:
            antes = next((a[j] for j in range(i - 1, -1, -1) if j in a), None)
            despues = next((a[j] for j in range(i + 1, len(pares)) if j in a), None)
            sueltos.append((n, v, antes, despues))
    return votos, sueltos


def totales_pdf(texto):
    m = re.search(r"Resultado\s+(\d+)\s*x\s*(\d+)\s*x\s*(\d+)\s*x\s*(\d+)\s+(Aprobad|Derrotad|Rechazad)", texto)
    return (tuple(int(x) for x in m.groups()[:4]), "passed" if m.group(5) == "Aprobad" else "failed") if m else (None, None)


def procesar(d, padrones):
    base = TXT / d["ruta"][:-4]
    t1 = (base.with_suffix(".txt")).read_text(errors="replace") if base.with_suffix(".txt").exists() else ""
    t2 = (base.with_suffix(".ocr.txt")).read_text(errors="replace") if base.with_suffix(".ocr.txt").exists() else ""
    sv = d.get("votos") or {}
    oficial = (sv.get("si"), sv.get("no"), sv.get("abstenidos"), sv.get("ausentes")) if sv else None
    tp, res = totales_pdf(t1)
    if not tp and t2:
        tp, res = totales_pdf(t2.replace("\n", " "))
    cab = (t1 + "\n" + t2)[:1500]
    cam_pdf = "senate" if "Senado de Puerto Rico" in cab else "house" if re.search(r"Representantes", cab) else None
    cam = cam_pdf or d["camara"] or ("house" if re.search(r"C[aá]mara de Rep", t1 + t2) else "senate" if "Senado de Puerto Rico" in t1 + t2 else None)
    r = {"ruta": d["ruta"], "camara": cam, "fecha": d["fecha"], "totales_sutra": oficial, "totales_pdf": tp, "resultado": res, "votos": {}, "estado": "sin_votos", "nota": None, "publica_es": [], "publica_en": []}
    notas = []
    if oficial and tp and tuple(oficial) != tp:
        notas.append(f"SUTRA publica {oficial[0]}-{oficial[1]}-{oficial[2]}-{oficial[3]} y el PDF dice {tp[0]}-{tp[1]}-{tp[2]}-{tp[3]} (a favor-en contra-abstenidos-ausentes).")
        r["publica_es"].append(notas[-1] + " Se usan los totales del PDF.")
        r["publica_en"].append(f"SUTRA lists {oficial[0]}-{oficial[1]}-{oficial[2]}-{oficial[3]} and the PDF says {tp[0]}-{tp[1]}-{tp[2]}-{tp[3]} (yes-no-abstained-absent). The PDF totals are used.")
    tot = tp or (tuple(oficial) if oficial and None not in oficial else None)
    if not cam or not tot:
        r["nota"] = " ".join(notas + ["No se pudo leer el encabezado del PDF."]); return r
    padron = padrones[cam]
    lecturas = [leer(t1, padron)] + ([leer(t2, padron, ocr=True)] if t2 else [])
    votos, dudas = {}, []

    def unir(m, vals):
        vals = [x for x in vals if x is not None]
        if len(set(vals)) == 1:
            votos[m] = vals[0]
        else:  # ilegible en todas las lecturas, o lecturas que no coinciden
            dudas.append(m)

    for m in padron:
        if any(m in v for v, _ in lecturas):
            unir(m, [v.get(m) for v, _ in lecturas])
    # Nombres ilegibles: la lista oficial va en orden alfabético, así que una fila ilegible
    # es de quien falta y cabe entre sus vecinos legibles; solo si hay uno solo posible.
    faltan = [m for m in padron if m not in votos and m not in dudas]
    por = {}
    for vl, sueltos in lecturas:
        libres = [m for m in padron if m not in vl]  # quienes esta lectura no identificó
        for n, v, antes, despues in sueltos:
            lo = orden_clave(antes) if antes else ""
            hi = orden_clave(despues) if despues else "~"
            c = [m for m in libres if lo < orden_clave(m) < hi]
            parecido = lambda m: max(difflib.SequenceMatcher(None, pdf_clave(n), k).ratio() for k in claves(m))
            c = [m for m in c if m in faltan and parecido(m) >= 0.45] if len(c) == 1 else []
            if len(c) == 1:
                por.setdefault(c[0], []).append(valor(v))
    for m, vals in por.items():
        unir(m, vals)
    leidos = set(votos) | set(dudas)
    faltan_nombres = sorted({n for _, su in lecturas for n, *_ in su} if len(leidos) < len(padron) else [])
    total = sum(tot)
    if len(leidos) != total:
        notas.append(f"El PDF lista {total} votos y se identificaron {len(leidos)} legisladores del padrón" + (f"; nombres sin identificar: {', '.join(faltan_nombres)}" if faltan_nombres else "") + ".")
        r["nota"] = " ".join(notas); r["sin_identificar"] = faltan_nombres; return r
    cuenta = dict(zip(["yes", "no", "abstain", "absent"], tot))
    for v in votos.values():
        cuenta[v] -= 1
    if any(c < 0 for c in cuenta.values()):
        notas.append("Los votos leídos no cuadran con los totales del PDF.")
        r["nota"] = " ".join(notas); return r
    if dudas:
        resto = [k for k, c in cuenta.items() if c > 0]
        if len(resto) == 1 and cuenta[resto[0]] == len(dudas):
            for m in dudas:
                votos[m] = resto[0]
            r["estado"] = "deducido"
            r["deducidos"] = dudas
            notas.append(f"El voto de {', '.join(dudas)} no se lee con claridad en el PDF escaneado; el total oficial del PDF obliga a que sea «{ES[resto[0]]}».")
            r["publica_es"].append(notas[-1])
            r["publica_en"].append(f"The vote of {', '.join(dudas)} is not clearly legible in the scanned PDF; the PDF's official total requires it to be “{ {'yes': 'yes', 'no': 'no', 'abstain': 'abstained', 'absent': 'absent'}[resto[0]] }”.")
        else:
            notas.append(f"No se pudo leer con certeza el voto de {len(dudas)} legisladores del PDF escaneado; se guardan solo los totales.")
            r["nota"] = " ".join(notas); r["dudas"] = dudas; return r
    else:
        r["estado"] = "completo"
    r["votos"] = votos
    r["nota"] = " ".join(notas) or None
    return r


def main():
    padrones = roster()
    docs = json.load(open(root / "data/fuentes/votos-sutra-2025.json"))["documentos"]
    out = [procesar(d, padrones) for d in docs]
    from collections import Counter
    c = Counter(x["estado"] for x in out)
    for x in out:
        if x["estado"] != "completo" or "-v" in sys.argv:
            print(f"{x['estado']:9} {x['ruta']}: {x['nota']}")
    print(dict(c), "de", len(out))
    json.dump({"generado_con": "scripts/extraer_votos.py", "votaciones": out}, open(root / "data/fuentes/votos-extraidos-2025.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
