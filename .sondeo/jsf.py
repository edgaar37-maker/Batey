import json, urllib.request
from pathlib import Path
O = Path(".sondeo/out"); O.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
B = "https://documentlibrary.oversightboard.pr.gov/ords/fomb_intra/"
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=300).read()
res = {"catalogo": json.loads(get(B + "metadata-catalog/"))}
def todo(path):
    out, off = [], 0
    while True:
        sep = "&" if "?" in path else "?"
        j = json.loads(get(B + path + f"{sep}offset={off}&limit=5000"))
        out += j["items"]; off += len(j["items"])
        if not j.get("hasMore") or not j["items"]: return out
for p in ["WEB_PUBLIC_DOCS_ESP/DOC_LIST", "DOCS/list", "LIST/LIST"]:
    try:
        x = todo(p); res[p] = {"n": len(x), "muestra": x[:3]}
        (O / (p.replace("/", "_") + ".json")).write_text(json.dumps(x, ensure_ascii=False))
    except Exception as e:
        res[p] = {"error": str(e)}
(O / "resumen2.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
