import re, html, urllib.request, json
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r: return r.read().decode("utf-8", "replace")
B = "https://www.camara.pr.gov"
x = json.loads(get(B + "/wp-json/weekly-class/v1"))
print("== weekly-class rutas:", list(x.get("routes", {}).keys()))
for r, v in x.get("routes", {}).items():
    print(r, [(e.get("methods"), list((e.get("args") or {}).keys())) for e in v.get("endpoints", [])])
h = get(B + "/calendario/")
f = h[h.find("<form"):h.find("</form>")]
print("== form:", re.findall(r'<form[^>]*>', h)[:3], sorted(set(re.findall(r'name="([^"]+)"', f))))
ev = re.findall(r'evento-detalle/\?event_id=(\d+)', h); print("== eventos en /calendario/:", len(set(ev)), sorted(set(ev))[:5], sorted(set(ev))[-5:])
print("fechas:", re.findall(r"Fecha: ([^<]+)<", h)[:3], re.findall(r"Fecha: ([^<]+)<", h)[-3:])
print("paginación:", sorted(set(re.findall(r'href="([^"]*(?:page|paged|pg)[^"]*)"', h)))[:10])
for u in ("/wp-json/wp/v2/class?per_page=3&_fields=id,date,modified,link,title,meta", "/wp-json/wp/v2/types/class"):
    try: print("==", u, get(B + u)[:2500])
    except Exception as e: print("==", u, "ERROR", e)
o = get(B + "/calendario-de-ordenes-especiales/")
print("== ordenes especiales ajax/scripts:", sorted(set(re.findall(r'(?:action|nonce|ajaxurl|data-[a-z-]+)["\']?\s*[:=]\s*["\']([^"\']{3,80})', o)))[:60])
i = o.find("Filtros"); print(o[i:i+4000])
