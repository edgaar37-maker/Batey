import re, html, urllib.request, json
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r: return r.read().decode("utf-8", "replace")
def lin(h):
    t = re.sub(r"<(script|style).*?</\1>", "\n", h, flags=re.S); t = html.unescape(re.sub(r"<[^>]+>", "\n", t))
    return [x.strip() for x in t.split("\n") if x.strip()]
B = "https://www.camara.pr.gov"
h = get(B + "/calendario/")
i = h.find("evento-detalle"); print("== calendario: contexto HTML alrededor del primer evento"); print(h[max(0, i-3000):i+1500])
print("== scripts/ajax:", sorted(set(re.findall(r'(admin-ajax\.php[^"\']*|wp-json/[^"\']+|action["\']?\s*[:=]\s*["\'][a-z_]+)', h)))[:40])
L = lin(h); k = next((n for n, x in enumerate(L) if "Calendario" in x), 0); print(L[k:k+120])
for eid in (100684, 100688):
    e = get(f"{B}/evento-detalle/?event_id={eid}"); L = lin(e)
    k = next((n for n, x in enumerate(L) if re.search(r"Vista|Sesi|Reuni|Fecha", x)), 0)
    print(f"== evento {eid}", L[k-10:k+60])
    print(sorted(set(re.findall(r'href="([^"]+\.pdf)"', e)))[:10])
for u in ("/asesiones/", "/calendario-de-ordenes-especiales/", "/wp-json/wp/v2/types/audiencias", "/wp-json/wp/v2/audiencias?per_page=5"):
    try:
        x = get(B + u); print("==", u, len(x)); print(x[:1500] if u.startswith("/wp-json") else lin(x)[:80]); print(sorted(set(re.findall(r'href="([^"]+\.pdf)"', x)))[:15])
    except Exception as ex: print("==", u, "ERROR", ex)
