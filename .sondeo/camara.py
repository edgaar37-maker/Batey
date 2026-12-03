import re, html, urllib.request, json
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def req(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60); return r, r.read().decode("utf-8", "replace")
B = "https://www.camara.pr.gov"
r, t = req(B + "/wp-json/wp/v2/class?per_page=100&page=1&orderby=id&order=asc&_fields=id,date,modified,link,title,wcs-type,wcs-room,wcs-instructor")
print("== total", r.headers.get("X-WP-Total"), "paginas", r.headers.get("X-WP-TotalPages"))
j = json.loads(t); print(json.dumps(j[:2], ensure_ascii=False)[:1500])
for tax in ("wcs-type", "wcs-room", "wcs-instructor"):
    r, t = req(f"{B}/wp-json/wp/v2/{tax}?per_page=100&_fields=id,name,slug,count")
    print("==", tax, r.headers.get("X-WP-Total"), t[:800])
r, e = req(B + "/evento-detalle/?event_id=100688")
i = e.find("Volver"); print("== detalle HTML"); print(re.sub(r"\n\s*\n+", "\n", e[i-500:i+5000]))
r, e = req(B + "/evento-detalle/?event_id=" + str(j[0]["id"])); i = e.find("Volver"); print("== detalle viejo", j[0]["id"]); print(re.sub(r"<[^>]+>", " ", e[i:i+3000]).split())
o = req(B + "/calendario-de-ordenes-especiales/")[1]
i = o.find('class="recursos-files'); print("== ordenes archivos"); print(re.sub(r"\n\s*\n+", "\n", o[i:i+5000]))
print(len(re.findall(r'\.pdf', o)), sorted(set(re.findall(r'(?:href|data-url|data-src|data-file)="([^"]+)"', o[i:])))[:20])
