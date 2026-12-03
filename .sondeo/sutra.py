import re, sys, html
sys.path.insert(0, "scripts")
import sutra_documentos as S
def lin(h):
    t = re.sub(r"<script.*?</script>", "\n", h, flags=re.S); t = html.unescape(re.sub(r"<[^>]+>", "\n", t))
    return [x.strip() for x in t.split("\n") if x.strip()]
def prueba(nombre, f):
    print(f"\n===== {nombre}")
    try: f()
    except Exception as e: print("ERROR", e)
def legisladores():
    h = S.get(S.BASE + "/legisladores")
    ids = sorted(set(re.findall(r'href="(/legisladores/M-\d+)"', h)))
    print(len(h), "bytes;", len(ids), "enlaces M-", ids[:5])
    print(sorted(set(re.findall(r'href="([^"]+)"', h)))[:80])
    print(lin(h)[:120])
def rep():
    h = S.get(S.BASE + "/legisladores/M-969"); L = lin(h)
    for k in ("Cuatrienio", "Cuerpo"): print(k, L[L.index(k)+1] if k in L else None)
    print(len(re.findall(r'<a href="/medidas/(\d+)">', h)), "medidas"); print(L[:60])
def veto(mid):
    def f():
        t, d = S.documentos(mid)
        for x in d: print(x)
    return f
def prontuarios():
    h = S.get(S.BASE + "/")
    print(sorted(set(re.findall(r'href="([^"]+)"', h))))
    for p in ("/prontuarios", "/prontuarios/vetos", "/prontuarios/medidas-vetadas", "/prontuarios/leyes-aprobadas"):
        try:
            h2 = S.get(S.BASE + p); print(p, len(h2), sorted(set(re.findall(r'href="(/prontuarios[^"]*)"', h2)))[:40])
        except Exception as e: print(p, "ERROR", e)
prueba("legisladores", legisladores)
prueba("representante M-969", rep)
prueba("veto expreso PS1248", veto(161180))
prueba("veto de bolsillo RCS141", veto(160435))
prueba("prontuarios", prontuarios)
