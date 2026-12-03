# Temporal: explora qué publica el Senado sobre nombramientos. Se borra antes de la PR.
import re, urllib.request, html
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40)
        return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        return getattr(e, "code", str(e)), u, ""
pat = re.compile(r"nombr|confirm|design|consentim|appointment", re.I)
for u in ["https://senado.pr.gov/", "https://sutra.oslpr.org/", "https://sutra.oslpr.org/medidas"]:
    s, f, t = get(u); print("==", u, s, f, len(t))
    for h, x in sorted(set(re.findall(r'href="([^"]+)"[^>]*>(.*?)</a>', t, re.S))):
        x = re.sub(r"<[^>]+>|\s+", " ", x).strip()
        if pat.search(h + " " + x): print("  ", h, "|", x[:80])
for p in ["nombramientos", "nombramiento", "nombramientos-del-gobernador", "designaciones", "comision-de-nombramientos", "comisiones"]:
    s, f, t = get("https://senado.pr.gov/" + p); print("--", p, s, f, len(t))
    if t:
        tt = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S)
        txt = html.unescape(re.sub(r"<[^>]+>", " ", tt)); txt = re.sub(r"\s+", " ", txt)
        i = txt.lower().find("nombr"); print("   ", txt[max(0, i-200):i+1500] if i >= 0 else txt[:500])
        for h, x in sorted(set(re.findall(r'href="([^"]+)"[^>]*>(.*?)</a>', t, re.S)))[:400]:
            x = re.sub(r"<[^>]+>|\s+", " ", x).strip()
            if pat.search(h + " " + x) or h.lower().endswith(".pdf"): print("     ", h, "|", x[:80])
