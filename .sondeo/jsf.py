import json, re, random, urllib.request
from pathlib import Path
O = Path(".sondeo/out")
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
B = "https://documentlibrary.oversightboard.pr.gov/ords/fomb_intra/"
get = lambda u, t=300: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read()
res = {"catalogo": json.loads(get(B + "metadata-catalog/"))["items"]}
def todo(path):
    out, off = [], 0
    while True:
        sep = "&" if "?" in path else "?"
        j = json.loads(get(B + path + f"{sep}offset={off}&limit=5000"))
        out += j["items"]; off += len(j["items"])
        if not j.get("hasMore") or not j["items"]: return out
for it in res["catalogo"]:
    for l in it["links"]:
        if l["rel"] == "describes" and "NL" in it["name"] and "VIEW" not in it["name"]:
            p = l["href"].replace(B, "")
            try:
                x = todo(p); res["NL"] = {"path": p, "n": len(x), "muestra": x[:3]}
                (O / "nl.json").write_text(json.dumps(x, ensure_ascii=False))
            except Exception as e: res["NL"] = {"path": p, "error": str(e)}
random.seed(2)
def tam(urls, k=30):
    t = []
    for u in random.sample(urls, min(k, len(urls))):
        try: t.append(len(get(u, 180)))
        except Exception as e: pass
    return {"n": len(t), "prom": sum(t) / len(t) if t else None, "urls": len(urls)}
bud = json.load(open(O / "DOCS_list.json")); con = json.load(open(O / "LIST_LIST.json"))
hr = lambda s: re.findall(r'href="([^"]+)"', s or "")
ub = sorted({u for x in bud for k in ("request", "response") for u in hr(x.get(k))})
uc = sorted({u for x in con for u in hr(x.get("document"))})
res["bud"] = tam(ub); res["con"] = tam(uc)
(O / "resumen3.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
