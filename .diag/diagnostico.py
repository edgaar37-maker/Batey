import hashlib, html, json, re, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120) as r:
        return r.status, dict(r.headers), r.read()
def meta(b):
    return {k: (re.search(rb"/" + k.encode() + rb"\s*\(([^)]*)\)", b) or [None, b""])[1].decode("latin-1")[:60]
            for k in ["CreationDate", "ModDate", "Producer", "Creator"]}
cam = json.load(open("data/fuentes/documentos-calendario-camara.json"))["documentos"]
s, h, b = get(cam[0]["url"])
print("ESTABLE", s, h.get("Content-Type"), len(b), hashlib.sha256(b).hexdigest()[:16]); print(b[:600])
s, h, pg = get("https://www.camara.pr.gov/calendario-de-ordenes-especiales/")
pg = pg.decode("utf-8", "replace")
for d in cam:
    rid = d["url"].split("=")[1]
    m = re.search(r'href="([^"]*recursos_download=' + rid + r'[^"0-9][^"]*)"', pg) or re.search(r'href="([^"]*recursos_download=' + rid + r')"', pg)
    if not m: print("NO-EN-LISTADO", rid); continue
    try:
        s, h, b = get(html.unescape(m.group(1)))
        print(rid, "OK" if hashlib.sha256(b).hexdigest() == d["sha256"] else "DISTINTO", len(b), d["bytes"], h.get("Content-Type"), m.group(1)[-60:], meta(b))
    except Exception as e: print(rid, "ERROR", e)
con = [x for x in json.load(open("data/fuentes/documentos-contralor-informes.json"))["documentos"] if x["informe"] == "OC-27-42"][0]
for i in range(2):
    s, h, b = get(con["url"])
    print("OCPR", i, s, h.get("Content-Type"), h.get("Last-Modified"), len(b), con["bytes"], hashlib.sha256(b).hexdigest(), meta(b))
    open(f"/tmp/oc-27-42-{i}.pdf", "wb").write(b)
