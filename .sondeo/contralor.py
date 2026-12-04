# Temporal: explora la Oficina del Contralor (v3: API de informes y de contratos). Se borra antes de la PR.
import re, urllib.request, urllib.parse, os, json, http.cookiejar
cj = http.cookiejar.CookieJar(); op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; investigacion-civica)")]
os.makedirs(".sondeo/html", exist_ok=True)
def go(u, data=None, h=None):
    try:
        rq = urllib.request.Request(u, data, h or {})
        r = op.open(rq, timeout=120); return r.status, r.read()
    except Exception as e:
        return getattr(e, "code", str(e)), (e.read() if hasattr(e, "read") else b"")
# Informes de auditoría (DataTables, servidor)
op.open("https://iapconsulta.ocpr.gov.pr/", timeout=60).read()
d = {"draw": "1", "start": "0", "length": "5", "order[0][column]": "5", "order[0][dir]": "desc", "test": "true"}
for i, c in enumerate(["NumInforme", "NombreInforme", "TipoInforme", "Entidad", "Rama", "Publicacion", "Inicio", "Fin", "Open", "BookAvailable"]):
    d[f"columns[{i}][data]"] = c
s, b = go("https://iapconsulta.ocpr.gov.pr/app/server/code/handler/InformesPublicos.ashx", urllib.parse.urlencode(d).encode(),
          {"Content-Type": "application/x-www-form-urlencoded; charset=utf-8", "X-Requested-With": "XMLHttpRequest"})
print("== INFORMES", s, b[:3000])
open(".sondeo/html/informes.json", "wb").write(b)
# Contratos: el script de la búsqueda
s, b = go("https://consultacontratos.ocpr.gov.pr/scripts/contract/search?v=dZZ0pZLTpbU9peQe8a_h_blmnClDT2EoERUGN3VpXvY1")
print("== JS contratos", s, len(b)); open(".sondeo/html/contratos-search.js", "wb").write(b)
s, b = go("https://consultacontratos.ocpr.gov.pr/scripts/contract/plugins/search?v=mKbCm6QSBdo3sWsE9dDv2ejKxIu_KbZeBktp0gPEsQI1")
print("== JS plugins", s, len(b))
