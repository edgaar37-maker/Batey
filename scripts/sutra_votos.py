#!/usr/bin/env python3
"""Localiza en SUTRA el PDF de cada votación final de las leyes del cuatrienio, lo descarga,
calcula su huella y guarda su texto (pdftotext -layout) para extraer los votos.

Se ejecuta en GitHub Actions (.github/workflows/votos-sutra.yml): SUTRA no responde desde
la nube de Claude, pero sí desde GitHub.

Uso: python3 scripts/sutra_votos.py <dir_texto> [--limite N] [--leyes 231-2026,232-2026]
  --leyes  solo revisa esas leyes (las demás se conservan tal como estaban): lo usa la
           actualización diaria (.github/workflows/actualizar-fuentes.yml) para las leyes nuevas.
Escribe data/fuentes/votos-sutra-2025.json (y, sin los ya guardados, documentos-votos-2025.json): un registro por PDF de votación con la ley,
el evento, la fecha y los totales que publica SUTRA, la URL oficial, sha256 y bytes.
"""
import hashlib, json, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # get, documentos, tipo, camara_voto, slug, descargar, BASE

root = Path(__file__).resolve().parent.parent
out_txt = Path(sys.argv[1])
limite = int(sys.argv[sys.argv.index("--limite") + 1]) if "--limite" in sys.argv else None
leyes = json.load(open(root / "data/fuentes/leyes-2025-2028-sutra.json"))["leyes"][:limite]
SOLO = set(sys.argv[sys.argv.index("--leyes") + 1].split(",")) if "--leyes" in sys.argv else None
if SOLO is not None:
    leyes = [L for L in leyes if L["ley"] in SOLO]


def ocr(pdf, dest):
    """Lee de nuevo un PDF escaneado con tesseract (300 ppp), cada mitad de la página por separado."""
    partes = []
    for nombre, x in (("izquierda", 0), ("derecha", 1275)):
        img = pdf.with_suffix(f".{nombre}")
        subprocess.run(["pdftoppm", "-r", "300", "-gray", "-png", "-singlefile", "-x", str(x), "-y", "0", "-W", "1275", "-H", "3300", str(pdf), str(img)], check=False)
        r = subprocess.run(["tesseract", str(img) + ".png", "-", "-l", "spa", "--psm", "6"], capture_output=True, text=True)
        partes.append(f"== {nombre} ==\n{r.stdout}")
        Path(str(img) + ".png").unlink(missing_ok=True)
    dest.write_text("\n".join(partes), encoding="utf-8")


# Lo hallado en la corrida anterior: si SUTRA falla (502) se conserva, y un PDF cuyo texto ya
# está completo no se vuelve a descargar.
_prev_path = root / "data/fuentes/votos-sutra-2025.json"
_PREV_JSON = json.load(open(_prev_path)) if _prev_path.exists() else {}
PREVIO = _PREV_JSON.get("documentos", [])
PREV_URL = {r["url"]: r for r in PREVIO}


def intentar(fn, veces=5):
    import time
    for i in range(1, veces + 1):
        try:
            return fn()
        except Exception:
            if i == veces:
                raise
            time.sleep(5 * i)


def texto_listo(r):
    t = out_txt / (r["ruta"][:-4] + ".txt")
    if not t.exists():
        return False
    return "Senado de Puerto Rico" in t.read_text(errors="replace")[:600] or t.with_suffix(".ocr.txt").exists()


def una(L):
    sid = int(L["ficha"].rsplit("/", 1)[1])
    origen = L["camara_origen"]
    try:
        _, docs = intentar(lambda: S.documentos(sid))
    except Exception as e:
        return L, sid, [r for r in PREVIO if r["sutra_id"] == sid], f"ficha: {e}"
    regs, err = [], None
    for d in docs:
        t, en = S.tipo(d["evento"])
        if t != "vote" or not d["ruta"].lower().endswith(".pdf"):
            continue
        url = S.BASE + d["ruta"]
        if url in PREV_URL and texto_listo(PREV_URL[url]):
            regs.append(PREV_URL[url]); continue
        try:
            b = intentar(lambda: S.descargar(url))
        except Exception as e:
            err = f"{url}: {e}"
            if url in PREV_URL:
                regs.append(PREV_URL[url])
            continue
        mm, dd, yy = d["fecha"].split("/")
        nombre = d["ruta"].split("/")[-1]
        ruta = f"medidas/{sid}/{yy}{mm}{dd}-{S.slug(nombre[:-4])}.pdf"
        p = out_txt / (ruta[:-4] + ".txt"); p.parent.mkdir(parents=True, exist_ok=True)
        pdf = out_txt / "tmp" / f"{sid}-{S.slug(nombre)}.pdf"; pdf.parent.mkdir(parents=True, exist_ok=True)
        pdf.write_bytes(b)
        subprocess.run(["pdftotext", "-layout", str(pdf), str(p)], check=False)
        # Todo PDF que no sea la lista con texto limpio del Senado es un escaneo: segunda lectura propia
        if "Senado de Puerto Rico" not in p.read_text(errors="replace")[:600]:
            ocr(pdf, p.with_suffix(".ocr.txt"))  # PDF escaneado: segunda lectura propia, columna por columna
        pdf.unlink()
        v = {k: int(n) for k, n in (re.match(r"Votos (a favor|en contra|abstenidos|ausentes): (\d+)", x).groups() for x in d["detalle"])}
        regs.append({"medida": L["medida"], "ley": L["ley"], "sutra_id": sid, "ficha": f"{S.BASE}/medidas/{sid}",
                     "fecha": f"{yy}-{mm}-{dd}", "evento": d["evento"], "tipo": "vote", "titulo_en": en,
                     "camara": S.camara_voto(d["evento"], origen),
                     "votos": {"si": v.get("a favor"), "no": v.get("en contra"), "abstenidos": v.get("abstenidos"), "ausentes": v.get("ausentes")} if v else None,
                     "url": url, "archivo": nombre, "ruta": ruta,
                     "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)})
    return L, sid, regs, err


with ThreadPoolExecutor(3) as ex:
    res = list(ex.map(una, leyes))
todos, sin, errores = [], [], []
if SOLO is not None:  # las leyes que no se revisaron quedan como estaban
    todos = [r for r in PREVIO if r["ley"] not in SOLO]
    sin = [x for x in _PREV_JSON.get("leyes_sin_votacion_pdf", []) if x not in SOLO]
    errores = [x for x in _PREV_JSON.get("errores", []) if x.split(":")[0] not in SOLO]
for L, sid, regs, err in res:
    todos += regs
    if not regs: sin.append(L["ley"])
    if err: errores.append(f"{L['ley']}: {err}")
    print(f"{L['ley']:9} {sid} {len(regs)} PDF de votación" + (f"  ✗ {err}" if err else ""))
# SUTRA a veces enlaza el mismo PDF en dos trámites del mismo día: se guarda una vez
_u = set(); todos = [r for r in todos if not (r["url"] in _u or _u.add(r["url"]))]
for r in todos:
    r["ruta"] = re.sub(r"-[0-9a-f]{8}\.pdf$", ".pdf", r["ruta"]) if r["url"] in PREV_URL else r["ruta"]
rutas = [r["ruta"] for r in todos]
dup = {r for r in rutas if rutas.count(r) > 1}
for r in todos:  # dos PDF con el mismo nombre normalizado el mismo día: se distinguen por la huella
    if r["ruta"] in dup: r["ruta"] = r["ruta"][:-4] + "-" + r["sha256"][:8] + ".pdf"
# Sin PDF nuevos ni cambios, los archivos quedan idénticos (la fecha de consulta no cambia sola):
# así la actualización diaria solo propone cambios reales.
_clave = lambda rs: sorted(json.dumps(r, sort_keys=True, ensure_ascii=False) for r in rs)
igual = _PREV_JSON and _clave(PREVIO) == _clave(todos) and sorted(_PREV_JSON.get("leyes_sin_votacion_pdf", [])) == sorted(sin)
if not igual:
    hoy = __import__("datetime").date.today().isoformat()
    json.dump({"fuente": "SUTRA, Oficina de Servicios Legislativos", "consultado": hoy,
               "nota": "PDF de cada votación final (trámites «Aprobado por el Senado/Cámara en Votación Final», concurrencias, reconsideraciones e informes de conferencia) en la ficha de cada ley en SUTRA.",
               "leyes_sin_votacion_pdf": sin, "errores": errores, "documentos": todos},
              open(root / "data/fuentes/votos-sutra-2025.json", "w"), ensure_ascii=False, indent=1)
    # Inventario para la copia en R2 (documentos-*.json): sin los PDF que ya estaban en otro inventario
    previos = {d["url"] for f in (root / "data/fuentes").glob("documentos-*.json") if f.name != "documentos-votos-2025.json"
               for d in json.load(open(f))["documentos"]}
    json.dump({"fuente": "SUTRA, Oficina de Servicios Legislativos", "consultado": hoy,
               "nota": "PDF de cada votación final de las leyes del cuatrienio (ver votos-sutra-2025.json). No repite los que ya están en documentos-medidas-2025.json.",
               "documentos": [r for r in todos if r["url"] not in previos]},
              open(root / "data/fuentes/documentos-votos-2025.json", "w"), ensure_ascii=False, indent=1)
print(f"{len(todos)} PDF, {sum(r['bytes'] for r in todos):,} bytes; {len(sin)} leyes sin PDF de votación; {len(errores)} errores")
# Ninguna ficha respondió: la fuente falló (la actualización diaria lo avisa)
nuevos = [e for e in errores if SOLO is None or e.split(":")[0] in SOLO]
if leyes and sum(1 for e in nuevos if ": ficha:" in e) == len(leyes):
    sys.exit(1)
