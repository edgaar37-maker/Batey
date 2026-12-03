#!/usr/bin/env python3
"""PDF oficial de cada veto del cuatrienio, según SUTRA, con su huella SHA-256.

Lee los vetos que ya encontró scripts/sutra_medidas_senado.py en la ficha de cada medida
(campo «veto» de data/fuentes/medidas-senado-2025.json y medidas-camara-2025.json): el evento
(«Veto Expreso», «Veto de Bolsillo»), su fecha y, si SUTRA lo publica, la ruta del PDF.
  · Baja cada PDF nuevo, comprueba que es un PDF y calcula su huella.
  · Un PDF ya guardado nunca se vuelve a bajar ni se reemplaza (su huella queda fija).
  · Un PDF que ya está en otro inventario (data/fuentes/documentos-*.json) no se repite.
  · El veto de bolsillo no tiene documento: la medida queda «vetada» con su fecha, sin PDF.

Escribe data/fuentes/documentos-vetos-2025.json (mismo formato que documentos-medidas-2025.json;
al fusionar, .github/workflows/documentos.yml sube la copia exacta a R2 y la verifica) y un resumen
en data/fuentes/.actualizacion/vetos.json. scripts/generar-documentos.mjs genera la migración
(measure_documents, doc_type «veto»). Corre en GitHub Actions (SUTRA no responde desde la nube).

Uso: python3 scripts/sutra_vetos.py
"""
import datetime, hashlib, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # descargar, slug
import sutra_autores as A     # intentar

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
OUT = FUENTES / "documentos-vetos-2025.json"
MEDIDAS = ["medidas-senado-2025.json", "medidas-camara-2025.json"]


def main():
    vetos = {}  # sutra -> medida (una medida puede estar en los dos archivos)
    for f in MEDIDAS:
        p = FUENTES / f
        if p.exists():
            for m in json.loads(p.read_text(encoding="utf-8"))["medidas"]:
                if m.get("veto"):
                    vetos[m["sutra"]] = m
    previo = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"documentos": []}
    ya = {d["url"] for d in previo["documentos"]}
    otros = set()
    for p in FUENTES.glob("documentos-*.json"):
        if p != OUT:
            otros |= {d.get("url") for d in json.loads(p.read_text(encoding="utf-8")).get("documentos", [])}
    resumen = {"vetos": len(vetos), "expresos": 0, "bolsillo": 0, "sin_pdf": [], "nuevos": [], "fallas": []}
    docs = list(previo["documentos"])
    for sid, m in sorted(vetos.items()):
        v = m["veto"]
        if "bolsillo" in A.fold(v["evento"]):
            resumen["bolsillo"] += 1
        else:
            resumen["expresos"] += 1
        url = v.get("documento")
        if not url:
            if "bolsillo" not in A.fold(v["evento"]):
                resumen["sin_pdf"].append(m["medida"])
            continue
        if url in ya or url in otros:
            continue
        try:
            b = A.intentar(lambda: S.descargar(url))
        except Exception as e:
            resumen["fallas"].append(f"{m['medida']}: {e}"); continue
        nombre = url.rsplit("/", 1)[-1]
        y, mo, d = v["fecha"].split("-")
        docs.append({
            "medida": m["medida"], "sutra_id": sid, "ficha": m["ficha_medida"], "fecha": v["fecha"],
            "evento": v["evento"], "tipo": "veto", "titulo_en": "Governor's veto", "camara": None, "votos": None,
            "url": url, "archivo": nombre, "ruta": f"medidas/{sid}/{y}{mo}{d}-{S.slug(nombre.rsplit('.', 1)[0])}.pdf",
            "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)})
        resumen["nuevos"].append(m["medida"])
        print(f"  ✓ {m['medida']:24} {v['evento']:16} {len(b):>9,} {nombre}")
    if resumen["nuevos"] or not OUT.exists():
        docs.sort(key=lambda d: (d["fecha"], d["medida"]), reverse=True)
        ahora = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        OUT.write_text(json.dumps({
            "fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico: trámites de la ficha de cada medida (/medidas/<id>)",
            "consultado": ahora,
            "nota": "PDF del veto expreso de cada medida del cuatrienio 2025-2028 que presentó un senador o un representante, "
                    "tal como lo publica SUTRA en los trámites de la medida, con su huella SHA-256. El veto de bolsillo no tiene "
                    "documento: la medida se muestra «vetada» con la fecha del evento en SUTRA.",
            "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (FUENTES / ".actualizacion").mkdir(exist_ok=True)
    (FUENTES / ".actualizacion/vetos.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Vetos: {resumen['vetos']} medidas vetadas ({resumen['expresos']} expresos, {resumen['bolsillo']} de bolsillo); "
          f"{len(resumen['nuevos'])} PDF nuevos; {len(docs)} en el inventario")
    if resumen["sin_pdf"]:
        print(f"  · veto expreso sin PDF en SUTRA: {', '.join(resumen['sin_pdf'])}")
    for f in resumen["fallas"]:
        print(f"  · no se pudo bajar {f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
