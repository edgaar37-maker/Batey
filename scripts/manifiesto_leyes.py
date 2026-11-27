#!/usr/bin/env python3
"""Convierte el TSV de scripts/sutra-leyes-pdf.navegador.js en data/fuentes/documentos-leyes-2025.json.

Uso: python3 scripts/manifiesto_leyes.py <filas.json> .
(filas.json: lista de filas [ley, id, fecha, trámite, archivo, sha256, bytes]).
Omite los PDF que ya están en documentos-medidas-2025.json (comprueba que la huella coincida)."""
import json, re, unicodedata, sys
from pathlib import Path
root = Path(sys.argv[2])
rows = json.load(open(sys.argv[1]))
leyes = {x["ley"]: x for x in json.load(open(root/"data/fuentes/leyes-2025-2028-sutra.json"))["leyes"]}
prev = {d["url"]: d for d in json.load(open(root/"data/fuentes/documentos-medidas-2025.json"))["documentos"]}
def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()[:60]
out, ya = [], []
for ley, sid, fecha, ev, archivo, sha, by in rows:
    L = leyes[ley]
    assert L["ficha"].endswith("/" + sid)
    url = f"https://sutra.oslpr.org/SutraFilesGen/{sid}/{archivo}"
    if url in prev:
        assert prev[url]["sha256"] == sha, url
        ya.append(ley); continue
    m, d, y = fecha.split("/")
    out.append({"medida": L["medida"], "ley": ley, "sutra_id": int(sid), "ficha": L["ficha"],
                "fecha": f"{y}-{m}-{d}", "evento": f"Ley {ley}", "evento_sutra": ev, "tipo": "law", "titulo_en": "Signed law",
                "camara": None, "votos": None, "url": url, "archivo": archivo,
                "ruta": f"medidas/{sid}/{y}{m}{d}-{slug(archivo[:-4])}.pdf", "sha256": sha, "bytes": int(by)})
out.sort(key=lambda x: (x["fecha"], x["ley"]))
rutas = [x["ruta"] for x in out] + [d["ruta"] for d in prev.values()]
assert len(set(rutas)) == len(rutas)
assert all(re.fullmatch(r"[a-z]+/[a-z0-9/._-]+\.pdf", r) for r in rutas)
json.dump({"fuente": "SUTRA, Oficina de Servicios Legislativos", "listado": "https://sutra.oslpr.org/prontuarios/leyes-aprobadas",
           "consultado": "2026-11-27",
           "nota": "PDF de la ley firmada: el documento del trámite «Ley Núm.» de la ficha de cada ley en SUTRA. Las leyes 126-2025 y 128-2025 solo tienen la ley en Word (.docx) en SUTRA y quedan sin PDF. Ocho leyes ya tenían su PDF en documentos-medidas-2025.json.",
           "documentos": out}, open(root/"data/fuentes/documentos-leyes-2025.json", "w"), ensure_ascii=False, indent=1)
open(root/"data/fuentes/documentos-leyes-2025.json", "a").write("\n")
print(len(out), "nuevos;", len(ya), "ya estaban:", ya, sum(x["bytes"] for x in out))
