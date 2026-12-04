import json, os, urllib.parse, urllib.request, http.cookiejar
B = "https://iapconsulta.ocpr.gov.pr"; API = B + "/app/server/code/handler/InformesPublicos.ashx"
cj = http.cookiejar.CookieJar(); op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders = [("User-Agent", "Mozilla/5.0")]
os.makedirs(".sondeo/html", exist_ok=True)
def get(u, d=None, h=None):
    try:
        r = op.open(urllib.request.Request(u, d, h or {}), timeout=90); return r.status, r.read()
    except urllib.error.HTTPError as e: return e.code, e.read()
s, b = get(B + "/"); print("home", s, len(b))
s, b = get(B + "/bootstrap5.2/informesFilter.js"); print("filter", s, len(b)); open(".sondeo/html/informesFilter.js", "wb").write(b)
COLS = ["NumInforme", "NombreInforme", "TipoInforme", "Entidad", "Rama", "Publicacion", "Inicio", "Fin", "Open", "BookAvailable"]
def pag(start, length=10, col=5, dr="desc", extra=None):
    d = {"draw": "1", "start": str(start), "length": str(length), "order[0][column]": str(col), "order[0][dir]": dr, "test": "true"}
    for i, c in enumerate(COLS): d[f"columns[{i}][data]"] = c
    d.update(extra or {})
    s, b = get(API, urllib.parse.urlencode(d).encode(), {"Content-Type": "application/x-www-form-urlencoded; charset=utf-8", "X-Requested-With": "XMLHttpRequest"})
    try: j = json.loads(b); return s, j["recordsTotal"], j["recordsFiltered"], len(j["data"]), [x["NumInforme"] for x in j["data"]][:3]
    except Exception: return s, b[:200]
for st in (0, 90, 100, 110, 500, 4140): print("start", st, pag(st))
for ln in (10, 25, 100, -1): print("length", ln, pag(0, ln))
print("asc", pag(0, 10, 5, "asc")); print("col0", pag(0, 10, 0, "asc"))
print("search", pag(0, 10, extra={"search[value]": "Ponce"}))
