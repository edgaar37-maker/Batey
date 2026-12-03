# Temporal: explora el registro de reglamentos de Estado (WebForms). Se borra antes de la PR.
import re, urllib.request, urllib.parse, html, os, http.cookiejar, time
os.makedirs(".sondeo/html", exist_ok=True)
U = "http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx"
cj = http.cookiejar.CookieJar(); op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
op.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; investigacion-civica)")]
def ocultos(t):
    return {n: html.unescape(v) for n, v in re.findall(r'<input type="hidden" name="([^"]+)" id="[^"]*" value="([^"]*)"', t)}
def post(t, extra):
    d = ocultos(t); d.update(extra)
    r = op.open(U, urllib.parse.urlencode(d).encode(), timeout=120); return r.read().decode("utf-8", "replace")
t0 = op.open(U, timeout=60).read().decode("utf-8", "replace")
def resumen(nombre, t):
    open(f".sondeo/html/{nombre}.html", "w").write(t)
    print("==", nombre, len(t))
    print("  tablas:", len(re.findall(r"<table", t)), "filas:", len(re.findall(r"<tr", t)))
    print("  postbacks:", sorted(set(re.findall(r"__doPostBack\(&#39;([^&]+)&#39;,&#39;([^&]*)&#39;", t)))[:30])
    print("  hrefs:", sorted(set(re.findall(r'href="([^"]+)"', t)))[:40])
    for row in re.findall(r"<tr.*?</tr>", t, re.S)[:6]:
        print("  ROW:", re.sub(r"\s+", " ", row)[:600])
    m = re.search(r"(\d[\d,]*)\s*(registros|resultados|reglamentos)", t, re.I); print("  total:", m and m.group(0))
for nombre, extra in [("todos_activos", {"txtStatus": "Activo"}), ("todos", {"txtStatus": "Todos"}),
                      ("agencia", {"fldAgencia": "Adm. de Servicios y Desarrollo Agropecuario", "txtStatus": "Todos"}),
                      ("numero", {"fldNumero": "9000", "txtStatus": "Todos"})]:
    e = {"fldNumero": "", "fldTitulo": "", "fldAgencia": "", "txtStatus": "Todos", "btnSearch": "Buscar Reglamento"}; e.update(extra)
    try:
        t = post(t0, e); resumen(nombre, t)
    except Exception as ex:
        print("==", nombre, "ERROR", ex)
    time.sleep(2)
# página 2 del listado general si hay paginador
try:
    t = open(".sondeo/html/todos.html").read()
    pb = re.findall(r"__doPostBack\(&#39;([^&]+)&#39;,&#39;(Page\$\d+)&#39;", t)
    if pb:
        t2 = post(t, {"__EVENTTARGET": pb[0][0], "__EVENTARGUMENT": "Page$2", "fldNumero": "", "fldTitulo": "", "fldAgencia": "", "txtStatus": "Todos"})
        resumen("todos_p2", t2)
except Exception as ex:
    print("P2 ERROR", ex)
