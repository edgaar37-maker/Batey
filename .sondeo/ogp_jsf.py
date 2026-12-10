import json, os, re, urllib.request, urllib.parse
os.makedirs(".sondeo/html", exist_ok=True)
op = urllib.request.build_opener(); op.addheaders = [("User-Agent", "Mozilla/5.0 (compatible; investigacion-civica)")]
def get(u, n=None, head=False):
    try:
        r = op.open(urllib.request.Request(u, method="HEAD" if head else "GET"), timeout=60)
        return r.status, dict(r.headers), (b"" if head else r.read(n) if n else r.read())
    except urllib.error.HTTPError as e: return e.code, dict(e.headers), b""
    except Exception as e: return str(e)[:80], {}, b""
def save(name, b): open(".sondeo/html/" + re.sub(r"[^a-z0-9]+", "_", name.lower())[:80], "wb").write(b[:400000])
H = lambda h: {k: v for k, v in h.items() if k.lower() in ("content-type", "content-length", "x-wp-total", "x-wp-totalpages", "last-modified")}
for u in ["https://oversightboard.pr.gov/", "https://oversightboard.pr.gov/documents/", "https://oversightboard.pr.gov/sitemap.xml", "https://oversightboard.pr.gov/sitemap_index.xml",
          "https://oversightboard.pr.gov/wp-json/wp/v2/media?per_page=1", "https://oversightboard.pr.gov/wp-json/wp/v2/media?per_page=1&mime_type=application/pdf",
          "https://oversightboard.pr.gov/wp-json/wp/v2/types", "https://oversightboard.pr.gov/wp-json/",
          "https://ogp.pr.gov/", "https://docs.pr.gov/files/OGP/", "https://bvirtualogp.pr.gov/", "https://bvirtualogp.pr.gov/ogp/Bvirtual/",
          "https://www.presupuesto.pr.gov/", "https://presupuesto.pr.gov/", "https://ogp.pr.gov/sitemap.xml", "https://ogp.pr.gov/wp-json/wp/v2/media?per_page=1"]:
    s, h, b = get(u); print("==", u, s, H(h), len(b)); save(u, b)
s, h, b = get("https://oversightboard.pr.gov/wp-json/wp/v2/media?per_page=100&mime_type=application/pdf")
try:
    j = json.loads(b); print("JSF media muestra", len(j), [ (x.get("date"), x.get("source_url")) for x in j[:5]])
    sz = [x.get("media_details", {}).get("filesize") for x in j]; print("filesizes", sz[:20])
except Exception as e: print("media json", e)
