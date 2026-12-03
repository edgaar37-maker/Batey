# Temporal: explora qué publica el Departamento de Estado sobre reglamentos. Se borra antes de la PR.
import re, urllib.request, html, os
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
os.makedirs(".sondeo/html", exist_ok=True)
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
        return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        return getattr(e, "code", str(e)), u, ""
s, f, t = get("https://www.estado.pr.gov/"); open(".sondeo/html/home.html", "w").write(t)
links = sorted(set(re.findall(r'href="([^"#]+)"', t)))
cand = [l for l in links if re.search(r"regla|registro|ley|reglament", l, re.I)]
print("HOME", s, len(t), cand)
for p in cand[:8] + ["https://www.estado.pr.gov/reglamentos", "https://www.estado.pr.gov/registro-de-reglamentos"]:
    u = p if p.startswith("http") else "https://www.estado.pr.gov" + p
    s, f, t = get(u); print("==", u, s, f, len(t))
    if t:
        open(".sondeo/html/" + re.sub(r"[^a-z0-9]+", "_", u.lower())[-60:] + ".html", "w").write(t)
        print("   ", sorted(set(re.findall(r'href="([^"]+)"', t)))[:60])
