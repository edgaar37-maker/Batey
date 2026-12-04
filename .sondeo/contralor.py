# Temporal: explora la Oficina del Contralor (v2: scripts de las búsquedas). Se borra antes de la PR.
import re, urllib.request, os
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
os.makedirs(".sondeo/html", exist_ok=True)
def get(u, n=None):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90)
        b = r.read(n) if n else r.read()
        return r.status, dict(r.headers), b
    except Exception as e:
        return getattr(e, "code", str(e)), {}, b""
for u in ["https://iapconsulta.ocpr.gov.pr/bootstrap5.2/informes.js", "https://iapconsulta.ocpr.gov.pr/bootstrap5.2/informesFilter.js",
          "https://consultacontratos.ocpr.gov.pr/content/contract/search?v=lS8RHcd6_dfMuSR-FWHtzvVZ72t1xv2Z7ec7pskOahA1"]:
    s, h, b = get(u); print("==", u, s, len(b))
    open(".sondeo/html/" + re.sub(r"[^a-z0-9]+", "_", u.lower())[-60:] + ".js", "wb").write(b)
for q in ["2023-2024", "2010-2011"]:
    u = "https://consultacontratos.ocpr.gov.pr/contract/downloadfrequentsearchfiscalyeardocument?q=" + q
    s, h, b = get(u, 4000); print("==", u, s, {k: v for k, v in h.items() if k.lower() in ("content-type", "content-length", "content-disposition", "last-modified")}, b[:300])
