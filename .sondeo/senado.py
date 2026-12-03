import re, urllib.request, os
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
os.makedirs("sondeo-html", exist_ok=True)
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode("utf-8", "replace")
t = get("https://sutra.oslpr.org/medidas?num_medida=NM&per_page=50&page=11"); open("sondeo-html/lista11.html", "w").write(t)
t = get("https://sutra.oslpr.org/medidas?num_medida=NM&per_page=50"); open("sondeo-html/lista1.html", "w").write(t)
ids = re.findall(r'href="/medidas/(\d+)"', t)
t11 = open("sondeo-html/lista11.html").read(); ids += re.findall(r'href="/medidas/(\d+)"', t11)
for i in ids[:12] + ids[-6:]:
    open(f"sondeo-html/{i}.html", "w").write(get(f"https://sutra.oslpr.org/medidas/{i}"))
open("sondeo-html/senado-api0.html", "w").write(get("https://senado.pr.gov/api/loadTabla/nominaciones_gob/0?"))
open("sondeo-html/senado-api41.html", "w").write(get("https://senado.pr.gov/api/loadTabla/nominaciones_gob/41?"))
print("ok", len(ids))
