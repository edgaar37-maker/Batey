# Temporal: explora qué publica el Senado sobre nombramientos. Se borra antes de la PR.
import re, urllib.request, html
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40)
        return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        return getattr(e, "code", str(e)), u, ""
def txt(t):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t)))
s, f, t = get("https://senado.pr.gov/nombramientos")
i = t.find("<form"); print("FORM", t[i:i+2500] if i >= 0 else "sin form")
i = t.find("<table"); j = t.find("</table>", i); print("TABLE", len(t[i:j])); print(t[i:i+5000])
print("PAGINAS", sorted(set(re.findall(r'href="([^"]*(?:page|pagina|p=)[^"]*)"', t)))[:40])
print("ULTIMO", t[j-3000:j+3000])
for u in ["https://senado.pr.gov/nombramientos?page=2", "https://sutra.oslpr.org/medidas/153069", "https://sutra.oslpr.org/medidas?tipo=NM"]:
    s, f, t = get(u); x = txt(t); i = x.find("NM0001"); print("==", u, s, len(t)); print(x[max(0, i-300):i+3000] if i >= 0 else x[3000:6000])
