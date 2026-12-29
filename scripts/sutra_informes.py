#!/usr/bin/env python3
"""Informes de comisión y entirillados electrónicos de los proyectos de ley en trámite, según SUTRA, con su huella.

Lee data/fuentes/medidas-senado-2025.json y medidas-camara-2025.json (scripts/sutra_medidas_senado.py) y, de cada
proyecto del Senado o de la Cámara que sigue en trámite, la ficha /medidas/<id>:
  · toma los documentos de sus eventos de informe (positivo, negativo, parcial, de conferencia) y de entirillado
    (el texto con las enmiendas marcadas), en PDF o Word, con el nombre literal del evento;
  · baja cada archivo nuevo, comprueba que es un PDF o un Word y calcula su huella SHA-256;
  · un archivo ya guardado nunca se vuelve a bajar ni se reemplaza; uno que está en otro inventario no se repite.
Solo relee una ficha si no se ha leído, si cambió su cantidad de eventos o si le toca (--turno D/M).
Lo que no dio tiempo (--minutos) o falló se intenta en la próxima corrida.

Escribe data/fuentes/documentos-informes-2025.json (un documento por línea; al fusionar, documentos.yml sube la copia
exacta a R2 y la verifica) y un resumen en data/fuentes/.actualizacion/informes.json. scripts/generar-documentos.mjs
genera la migración (measure_documents, doc_type «committee_report»). Corre en GitHub Actions (SUTRA no responde desde la nube).

Uso: python3 scripts/sutra_informes.py [--turno D/M] [--minutos N]
"""
import datetime, hashlib, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # BASE, get, text, docs_de, slug
import sutra_autores as A     # intentar, en_turno, fold

FUENTES = Path(__file__).resolve().parent.parent / "data/fuentes"
OUT = FUENTES / "documentos-informes-2025.json"
VIVAS = {"radicada", "comision", "aprobada_senado", "aprobada_camara", "aprobada_ambos", "gobernador"}
args = sys.argv[1:]
FIN = time.time() + 60 * float(args[args.index("--minutos") + 1]) if "--minutos" in args else None


def clase(evento):
    """entirillado, negativo o informe; None si el documento es otra cosa (texto radicado, votación…)."""
    f = A.fold(evento)
    if re.search(r"aprueba|derrota|concurre con las enmiendas|proponiendo", f):
        return None
    if "entirillado" in f:
        return "entirillado"
    if "no recomienda" in f:
        return "negativo"
    return "informe" if re.search(r"\binforme\b", f) else None


def bajar(url):
    q = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers={"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"})
    with urllib.request.urlopen(q, timeout=180) as r:
        b = r.read()
    # PDF, .docx (ZIP), .doc (OLE) o .doc guardado como RTF
    if not (b"%PDF" in b[:1024] or b[:4] in (b"PK\x03\x04", b"\xd0\xcf\x11\xe0") or b[:5] == b"{\\rtf"):
        raise ValueError("la respuesta no es un PDF ni un Word")
    return b


def main():
    med = {}
    for c in ("senado", "camara"):
        for m in json.loads((FUENTES / f"medidas-{c}-2025.json").read_text("utf-8"))["medidas"]:
            if m["tipo"] in ("Proyecto del Senado", "Proyecto de la Cámara") and m["etapa"] in VIVAS and not m["ley"]:
                med[m["sutra"]] = m
    prev = json.loads(OUT.read_text("utf-8")) if OUT.exists() else {"documentos": [], "leidas": {}}
    docs, leidas = list(prev["documentos"]), dict(prev["leidas"])
    propios = {d["url"]: d for d in docs}
    antes = json.dumps(docs)
    urls = set(propios)
    for p in FUENTES.glob("documentos-*.json"):
        if p != OUT:
            urls |= {d.get("url") for d in json.loads(p.read_text("utf-8")).get("documentos", [])}
    rutas = {d["ruta"] for d in docs}
    tocan = [s for s in sorted(med, reverse=True) if leidas.get(str(s)) != med[s]["eventos"] or A.en_turno(str(s))]

    def una(sid):
        """(sid, [(documento de SUTRA, bytes, huella)], fallas); None si no dio tiempo."""
        if FIN and time.time() > FIN:
            return sid, None, []
        try:
            t = A.intentar(lambda: S.text(S.get(f"{S.BASE}/medidas/{sid}")))
        except Exception as e:
            return sid, None, [f"{med[sid]['medida']}: {e}"]
        hall, fallas, vistos = [], [], set()
        for d in S.docs_de(t, 400):
            url = S.BASE + d["ruta"]
            if url in propios and clase(d["evento"]):  # ya guardado: solo se pone al día el nombre literal del evento
                propios[url]["evento"] = A.espacios(d["evento"])
            if not clase(d["evento"]) or url in urls or url in vistos:
                continue
            vistos.add(url)
            if not re.search(r"\.(pdf|docx?)$", url, flags=re.I):
                fallas.append(f"{med[sid]['medida']}: archivo de otro tipo ({url})"); continue
            try:
                b = A.intentar(lambda: bajar(url), 3)
                hall.append((d, url, len(b), hashlib.sha256(b).hexdigest()))
            except Exception as e:
                fallas.append(f"{med[sid]['medida']}: {e} ({url})")
        return sid, hall, fallas

    nuevos, fallas, pendientes = [], [], 0
    with ThreadPoolExecutor(6) as ex:
        for sid, hall, f in ex.map(una, tocan):
            fallas += f
            if hall is None:
                pendientes += 1; continue
            m = med[sid]
            for d, url, n, h in hall:
                mm, dd, yy = d["fecha"].split("/")
                nombre = url.rsplit("/", 1)[-1]
                base, ext = nombre.rsplit(".", 1)
                raiz = f"medidas/{sid}/{yy}{mm}{dd}-{S.slug(base) or 'informe'}"
                ruta, k = f"{raiz}.{ext.lower()}", 2
                while ruta in rutas:
                    ruta, k = f"{raiz}-{k}.{ext.lower()}", k + 1
                rutas.add(ruta); urls.add(url)
                nuevos.append({"medida": m["medida"], "sutra_id": sid, "ficha": m["ficha_medida"], "fecha": f"{yy}-{mm}-{dd}", "evento": A.espacios(d["evento"]),
                               "tipo": "committee_report", "clase": clase(d["evento"]),
                               "titulo_en": {"entirillado": "Marked-up text with amendments", "negativo": "Negative committee report"}.get(clase(d["evento"]), "Committee report"),
                               "camara": None, "votos": None, "url": url, "archivo": nombre, "ruta": ruta, "sha256": h, "bytes": n})
            if not f:  # con una falla se vuelve a leer en la próxima corrida
                leidas[str(sid)] = m["eventos"]
    # El número con que la app muestra cada medida puede cambiar (número repetido en SUTRA): sigue al de su ficha
    docs += nuevos
    for d in docs:
        if d["sutra_id"] in med:
            d["medida"] = med[d["sutra_id"]]["medida"]
    docs.sort(key=lambda d: (d["fecha"], d["sutra_id"], d["ruta"]), reverse=True)
    if json.dumps(docs) != antes or leidas != prev["leidas"] or not OUT.exists():
        J = lambda x: json.dumps(x, ensure_ascii=False)
        cab = {"fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico: trámites de la ficha de cada medida (/medidas/<id>)",
               "consultado": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") if nuevos or not OUT.exists() else prev["consultado"],
               "nota": "Informes de comisión y entirillados electrónicos (texto con las enmiendas marcadas) de los proyectos de ley que estaban en trámite al "
                       "leerlos, tal como los publica SUTRA, en PDF o Word, con su huella SHA-256. «evento» es el nombre literal en SUTRA. "
                       "«leidas»: cantidad de eventos de cada ficha la última vez que se leyó.",
               "leidas": dict(sorted(leidas.items()))}
        OUT.write_text("{\n" + ",\n".join(f" {J(k)}: {J(v)}" for k, v in cab.items()) + ",\n \"documentos\": [\n" + ",\n".join("  " + J(d) for d in docs) + "\n ]\n}\n", "utf-8")
    (FUENTES / ".actualizacion").mkdir(exist_ok=True)
    (FUENTES / ".actualizacion/informes.json").write_text(json.dumps({"nuevos": [d["url"] for d in nuevos], "fallas": fallas, "pendientes": pendientes}, ensure_ascii=False, indent=1), "utf-8")
    print(f"Informes y entirillados: {len(med)} proyectos en trámite, {len(tocan)} fichas por leer; {len(nuevos)} archivos nuevos "
          f"({sum(d['bytes'] for d in nuevos) / 1e6:,.0f} MB); {len(docs)} en el inventario ({sum(d['bytes'] for d in docs) / 1e9:.2f} GB); {pendientes} fichas quedan para otra corrida")
    print("Eventos: " + "; ".join(f"{k} ({n})" for k, n in __import__("collections").Counter(re.sub(r"^Comisi.*?(?=\d|Entirillado|Comisi\w+ no|Informe)", "", d["evento"]) for d in nuevos).most_common(40)))
    for f in fallas[:60]:
        print("  · no se pudo copiar " + f)
    return 1 if tocan and len(fallas) > max(20, len(tocan) // 4) else 0


if __name__ == "__main__":
    sys.exit(main())
