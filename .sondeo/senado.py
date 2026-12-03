import re, urllib.request, html
UA = {"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"}
def get(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40)
        return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except Exception as e:
        return getattr(e, "code", str(e)), u, ""
s, f, t = get("https://sutra.oslpr.org/medidas")
for m in re.finditer(r"<form.*?</form>", t, re.S): print("FORM", re.sub(r"\s+", " ", m.group(0))[:6000])
for m in re.findall(r"<(?:input|select)[^>]*name=['\"]([^'\"]+)", t): print("CAMPO", m)
for m in re.findall(r"<option[^>]*value=['\"]([^'\"]*)['\"][^>]*>([^<]*)", t)[:200]: print("OPC", m)
print("LINKS", sorted(set(re.findall(r'href="(/medidas\?[^"]+)"', t)))[:20])
s, f, t = get("https://senado.pr.gov/nombramientos")
print("NFILAS", t.count("<tr>")-1, "INFO", re.findall(r"(?:Mostrando|pagin|page)[^<]{0,120}", t)[:10])
s, f, t2 = get("https://senado.pr.gov/nombramientos?estatus=275"); print("RECIBIDOS", t2.count("<tr>")-1)
for st in ["277","308","315","276","945"]:
    s,f,t3=get("https://senado.pr.gov/nombramientos?estatus="+st); print(st, t3.count("<tr>")-1, re.findall(r"<td>([^<]*de 20\d\d) </td>", t3)[-1:] )
s,f,t4=get("https://senado.pr.gov/nombramientos?fecha_pres=2025-01-02"); print("2025-01-02", t4.count("<tr>")-1)
