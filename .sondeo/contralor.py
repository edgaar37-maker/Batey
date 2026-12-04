# Temporal: explora qué publica la Oficina del Contralor (auditorías y contratos). Se borra antes de la PR.
import re, urllib.request, os, html
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
os.makedirs(".sondeo/html", exist_ok=True)
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60)
        return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        return getattr(e, "code", str(e)), u, ""
def guardar(u, t):
    open(".sondeo/html/" + re.sub(r"[^a-z0-9]+", "_", u.lower())[-70:] + ".html", "w").write(t)
vistos = set()
def ver(u, n=80):
    if u in vistos: return ""
    vistos.add(u)
    s, f, t = get(u); print("==", u, s, f, len(t))
    if t:
        guardar(u, t)
        hs = sorted(set(re.findall(r'href="([^"#]+)"', t)))
        print("   ", hs[:n])
        print("   forms:", re.findall(r"<form[^>]*>", t)[:5], "inputs:", re.findall(r'<input[^>]*name="([^"]+)"', t)[:20])
    return t
t = ver("https://www.ocpr.gov.pr/", 200)
cand = sorted(set(l for l in re.findall(r'href="([^"#]+)"', t) if re.search(r"auditor|informe|contrat|consulta|registro|datos", l, re.I)))
print("CAND", cand)
for l in cand[:15]:
    ver(l if l.startswith("http") else "https://www.ocpr.gov.pr" + l)
for u in ["https://consultacontratos.ocpr.gov.pr/", "https://consultacontratos.ocpr.gov.pr/contract", "https://www.ocpr.gov.pr/informes-de-auditoria/",
          "https://www.ocpr.gov.pr/datos-abiertos/", "https://data.ocpr.gov.pr/", "https://www.ocpr.gov.pr/wp-json/wp/v2/types"]:
    ver(u)
