import json, os, re, random, urllib.request, urllib.parse
os.makedirs(".sondeo/html", exist_ok=True)
op = urllib.request.build_opener(); op.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; investigacion-civica)")]
def get(u, head=False, t=60):
    try:
        r = op.open(urllib.request.Request(u, method="HEAD" if head else "GET"), timeout=t)
        return r.status, dict(r.headers), (b"" if head else r.read())
    except urllib.error.HTTPError as e: return e.code, dict(e.headers), b""
    except Exception as e: return str(e)[:60], {}, b""
DOC = re.compile(r'(?:href|src)=["\']([^"\']+\.(?:pdf|xlsx?|csv|zip|docx?))["\']', re.I)
res = {}
def pagina(u):
    s, h, b = get(u); t = b.decode("utf-8", "replace")
    docs = sorted({urllib.parse.urljoin(u, x) for x in DOC.findall(t)})
    sub = sorted({urllib.parse.urljoin(u, x) for x in re.findall(r'href=["\']([^"\'#]+)["\']', t)})
    print("==", u, s, len(b), "docs", len(docs)); res[u] = {"docs": docs, "links": sub}
    open(".sondeo/html/" + re.sub(r"[^a-z0-9]+", "_", u.lower())[:80], "w").write(t)
    return docs, sub
JSF = ["https://oversightboard.pr.gov/documents/", "https://oversightboard.pr.gov/fiscal-plans/", "https://oversightboard.pr.gov/budgets/", "https://oversightboard.pr.gov/debt/", "https://oversightboard.pr.gov/public-meetings/"]
OGP = ["https://ogp.pr.gov/ogp/documentos", "https://ogp.pr.gov/ogp/cartas-circulares", "https://ogp.pr.gov/ogp/memorandos", "https://ogp.pr.gov/ogp/memoriales", "https://ogp.pr.gov/ogp/transparencia", "https://ogp.pr.gov/ogp/gerencia-municipal",
       "https://www.presupuestos.pr.gov/aprobado-26-27/aprobado-27", "https://www.presupuestos.pr.gov/aprobado-24-25/aprobado-25", "https://www.presupuestos.pr.gov/presupuestos-26-27/propuesto-26-27", "https://www.presupuestos.pr.gov/",
       "https://presupuesto.pr.gov/Pages/PRESUPUESTOSANTERIORES.aspx", "https://bvirtualogp.pr.gov/ogp/Bvirtual/leyesreferencia/Pages/main_view.aspx"]
tot = {}
for grupo, L in (("jsf", JSF), ("ogp", OGP)):
    d = set()
    for u in L: d |= set(pagina(u)[0])
    tot[grupo] = sorted(d)
    random.seed(1); m = random.sample(tot[grupo], min(40, len(tot[grupo]))); sz = []
    for u in m:
        s, h, _ = get(u, head=True, t=40)
        try: sz.append(int(h.get("Content-Length") or h.get("content-length")))
        except Exception: pass
    prom = sum(sz) / len(sz) if sz else 0
    print(f"TOTAL {grupo}: {len(d)} documentos únicos; muestra {len(sz)} con tamaño, promedio {prom/1e6:.2f} MB, estimado {prom*len(d)/1e9:.2f} GB")
    hosts = {}
    for u in d: hosts[urllib.parse.urlparse(u).netloc] = hosts.get(urllib.parse.urlparse(u).netloc, 0) + 1
    print("hosts", grupo, hosts)
json.dump({"res": res, "tot": tot}, open(".sondeo/html/resumen.json", "w"), indent=1)
