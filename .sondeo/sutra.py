import re, sys, html
sys.path.insert(0, "scripts")
import sutra_documentos as S
h = S.get(S.BASE + "/directorio")
ids = re.findall(r'href="(/legisladores/M-\d+)"[^>]*>(.*?)</a>', h, flags=re.S)
print(len(h), "bytes;", len(ids), "enlaces")
for i, t in ids: print(i, "|", re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t))).strip()[:120])
if not ids:
    t = re.sub(r"<script.*?</script>", "\n", h, flags=re.S); t = html.unescape(re.sub(r"<[^>]+>", "\n", t))
    print([x.strip() for x in t.split("\n") if x.strip()][:200])
    print(sorted(set(re.findall(r'href="([^"]+)"', h)))[:100])
