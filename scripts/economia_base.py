"""Lo que comparten economia_series.py y gasto_agencias.py: bajar un documento y hallar su copia en R2."""
import json, time, urllib.parse, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}

def copia(u, h):
    """Ruta en R2 de la copia de un documento citado, solo si su huella es la misma que se acaba de leer."""
    with open("data/fuentes/documentos-citados.json", encoding="utf-8") as f: L = json.load(f)["documentos"]
    return next((d["ruta"] for d in L if d["url"] == urllib.parse.unquote(u) and d["sha256"] == h), None)

def baja(u, datos=None):
    for i in range(4):
        try:
            h = dict(UA, **({"Content-Type": "application/json"} if datos else {}))
            return urllib.request.urlopen(urllib.request.Request(u, datos, h), timeout=120).read()
        except Exception:
            if i == 3: raise
            time.sleep(4 * (i + 1))
