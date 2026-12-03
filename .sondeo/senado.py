import re, urllib.request, html
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u, data=None, h=None):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, data=data, headers={**UA, **(h or {})}), timeout=40)
        return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        return getattr(e, "code", str(e)), u, ""
s, f, t = get("https://senado.pr.gov/nombramientos")
i = t.find("function loadTabla"); print("JSINLINE", t[i-200:i+2500] if i >= 0 else "no")
for src in re.findall(r'<script[^>]*src="([^"]+)"', t):
    print("SRC", src)
    if src.startswith("http") and "senado" not in src: continue
    u = src if src.startswith("http") else "https://senado.pr.gov" + ("" if src.startswith("/") else "/") + src
    s, f, js = get(u); i = js.find("loadTabla")
    if i >= 0: print("JS", u); print(js[max(0,i-300):i+3000])
for u in ["https://sutra.oslpr.org/medidas?num_medida=NM&per_page=50", "https://sutra.oslpr.org/medidas?num_medida=NM0001&per_page=50", "https://sutra.oslpr.org/medidas?frase_titulo=como&num_medida=NM&per_page=50&page=2"]:
    s, f, t = get(u); x = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S))))
    print("==", u, s, re.findall(r"\d+ al \d+ de \d+ records", x), re.findall(r"Medida: (\w+)", x)[:60])
    print("   LINKS", sorted(set(re.findall(r'href="([^"]*page=[^"]*)"', t)))[:8])
