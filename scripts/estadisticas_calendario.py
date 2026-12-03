#!/usr/bin/env python3
"""Calendario de Publicación de Estadísticas (CaPE) del Instituto de Estadísticas.

Lee el .ics oficial del año (dentro de CaPE-<año>.zip, publicado en
https://www.estadisticas.pr.gov/calendario-de-publicacion) y escribe
data/fuentes/estadisticas-calendario-<año>.json: cada serie con la entidad que
la publica y cada fecha comprometida con el periodo que cubre.

Uso:
  python3 scripts/estadisticas_calendario.py --zip CaPE-2026.zip --url <URL oficial del zip>
  python3 scripts/estadisticas_calendario.py --tsv calendario.tsv ...   (fecha<TAB>entidad<TAB>resumen)

No inventa nada: si una línea del calendario no trae el periodo entre
paréntesis, se guarda tal cual con periodo vacío.
"""
import argparse, hashlib, io, json, re, sys, zipfile
from datetime import date

def eventos_ics(texto):
    texto = re.sub(r"\r?\n[ \t]", "", texto)  # líneas plegadas del formato iCalendar
    for bloque in texto.split("BEGIN:VEVENT")[1:]:
        def campo(k):
            m = re.search(r"\n" + k + r"[^:\n]*:(.*)", bloque)
            return m.group(1).strip().replace("\\,", ",").replace("\\;", ";") if m else ""
        yield campo("DTSTART"), campo("DESCRIPTION"), campo("SUMMARY")

def series(eventos):
    S = {}
    for d, entidad, resumen in eventos:
        m = re.match(r"^(.*) \(([^()]*)\)$", resumen)
        nombre, periodo = (m.group(1), m.group(2)) if m else (resumen, "")
        k = (nombre, entidad)
        S.setdefault(k, []).append([f"{d[:4]}-{d[4:6]}-{d[6:8]}", periodo])
    out = []
    for (nombre, entidad), fechas in sorted(S.items()):
        fechas.sort()
        out.append({"serie": nombre, "entidad": entidad, "fechas": fechas})
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--zip"); ap.add_argument("--tsv")
    ap.add_argument("--url", required=True, help="URL oficial del archivo")
    ap.add_argument("--zip-sha256"); ap.add_argument("--ics-sha256")
    ap.add_argument("--consultado", default=date.today().isoformat())
    ap.add_argument("--anio", default="2026")
    ap.add_argument("--salida")
    a = ap.parse_args()
    meta = {"url": a.url, "pagina": "https://www.estadisticas.pr.gov/calendario-de-publicacion", "consultado": a.consultado}
    if a.zip:
        crudo = open(a.zip, "rb").read()
        meta["sha256_zip"] = hashlib.sha256(crudo).hexdigest()
        z = zipfile.ZipFile(io.BytesIO(crudo))
        ics = [n for n in z.namelist() if n.lower().endswith(".ics")][0]
        b = z.read(ics); meta["archivo_ics"] = ics; meta["sha256_ics"] = hashlib.sha256(b).hexdigest()
        ev = list(eventos_ics(b.decode("utf-8")))
    elif a.tsv:
        if a.zip_sha256: meta["sha256_zip"] = a.zip_sha256
        if a.ics_sha256: meta["sha256_ics"] = a.ics_sha256
        meta["archivo_ics"] = f"CaPE-{a.anio}.ics"
        ev = [tuple(l.rstrip("\n").split("\t")) for l in open(a.tsv, encoding="utf-8") if l.strip()]
    else:
        sys.exit("Falta --zip o --tsv")
    S = series(ev)
    doc = {"anio": int(a.anio), "fuente": meta, "fechas": len(ev), "series": S}
    sal = a.salida or f"data/fuentes/estadisticas-calendario-{a.anio}.json"
    with open(sal, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1); f.write("\n")
    print(f"{len(ev)} fechas, {len(S)} series → {sal}")

if __name__ == "__main__":
    main()
