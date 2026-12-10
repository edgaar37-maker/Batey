import json, re, time, urllib.request, urllib.error
from pathlib import Path
O = Path(".sondeo/out"); O.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
res = {}
def get(u, t=120, n=None):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t)
    return r, (r.read(n) if n else r.read())
B = "https://documentlibrary.oversightboard.pr.gov/ords/fomb_intra/"
for path in ["WEB_PUBLIC_DOCS_ENG/DOC_LIST?limit=1", "WEB_PUBLIC_DOCS_ENG/DOC_LIST?offset=6000&limit=6000",
             "WEB_PUBLIC_DOCS_ENG/DOC_LIST?offset=12000&limit=6000", "metadata-catalog/WEB_PUBLIC_DOCS_ENG/item",
             "WEB_PUBLIC_DOCS_ESP/DOC_LIST?limit=1", "WEB_PUBLIC_DOCS_SPA/DOC_LIST?limit=1", "WEB_PUBLIC_DOCS_ES/DOC_LIST?limit=1",
             "metadata-catalog/", "open-api-catalog/"]:
    try:
        r, b = get(B + path)
        s = b.decode("utf-8", "replace")
        res[path] = {"status": r.status, "bytes": len(b), "head": s[:1500]}
        try:
            j = json.loads(s); res[path]["keys"] = {k: (len(v) if isinstance(v, list) else v) for k, v in j.items() if k != "links"}
        except Exception: pass
    except Exception as e:
        res[path] = {"error": str(e)}
# lista completa
todos, off = [], 0
try:
    while True:
        r, b = get(B + f"WEB_PUBLIC_DOCS_ENG/DOC_LIST?offset={off}&limit=5000", 300)
        j = json.loads(b); todos += j["items"]; off += len(j["items"])
        if not j.get("hasMore") or not j["items"]: break
    res["total"] = len(todos)
    (O / "lista.json").write_text(json.dumps(todos, ensure_ascii=False))
except Exception as e:
    res["total_error"] = str(e)
# muestra de Drive
ids = []
for x in todos[::max(1, len(todos)//40)][:40]:
    m = re.search(r"/d/([\w-]+)", x.get("download") or "") or re.search(r"id=([\w-]+)", x.get("download") or "")
    if m: ids.append((m.group(1), x["download"]))
mu = []
for i, u in ids:
    for url in [f"https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t"]:
        try:
            r, b = get(url, 180)
            mu.append({"id": i, "status": r.status, "ct": r.headers.get("Content-Type"), "bytes": len(b), "pdf": b[:5] == b"%PDF-",
                       "cd": r.headers.get("Content-Disposition"), "head": b[:200].decode("latin1") if b[:5] != b"%PDF-" else ""})
        except Exception as e:
            mu.append({"id": i, "error": str(e)})
        time.sleep(1)
res["drive"] = mu
ok = [m["bytes"] for m in mu if m.get("pdf")]
res["drive_prom"] = sum(ok) / len(ok) if ok else None
(O / "resumen.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
print(json.dumps({k: v for k, v in res.items() if k != "drive"}, ensure_ascii=False)[:3000])
