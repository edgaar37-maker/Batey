import json, sys, time, urllib.parse, urllib.request, http.cookiejar
sys.path.insert(0, "scripts")
B = "https://iapconsulta.ocpr.gov.pr"; API = B + "/app/server/code/handler/InformesPublicos.ashx"
COLS = ["NumInforme", "NombreInforme", "TipoInforme", "Entidad", "Rama", "Publicacion", "Inicio", "Fin", "Open", "BookAvailable"]
def nuevo():
    cj = http.cookiejar.CookieJar(); op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj)); op.addheaders = [("User-Agent", "Mozilla/5.0")]; return op
def pag(op, start):
    d = {"draw": "1", "start": str(start), "length": "10", "order[0][column]": "5", "order[0][dir]": "desc", "test": "true"}
    for i, c in enumerate(COLS): d[f"columns[{i}][data]"] = c
    b = op.open(urllib.request.Request(API, urllib.parse.urlencode(d).encode(), {"Content-Type": "application/x-www-form-urlencoded; charset=utf-8", "X-Requested-With": "XMLHttpRequest"}), timeout=90).read()
    return json.loads(b)["data"]
op = nuevo(); op.open(B + "/", timeout=90).read()
ids = set()
for st in range(0, 300, 10):
    d = pag(op, st); ids |= {x["ID"] for x in d}
    print(st, len(d), d[0]["NumInforme"] if d else "-", d[0]["ID"][:8] if d else "-", len(ids)); time.sleep(0.3)
op2 = nuevo()
for st in (150, 250):
    d = pag(op2, st); print("sin home", st, d[0]["NumInforme"] if d else "-", d[0]["ID"][:8] if d else "-")
