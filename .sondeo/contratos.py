import json, re, os, urllib.request, http.cookiejar
B = "https://consultacontratos.ocpr.gov.pr/"
cj = http.cookiejar.CookieJar(); op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj)); op.addheaders = [("User-Agent", "Mozilla/5.0")]
os.makedirs(".sondeo/html", exist_ok=True)
h = op.open(B + "contract", timeout=90).read().decode("utf-8", "replace")
tok = re.search(r'name="__RequestVerificationToken"[^>]*value="([^"]+)"', h).group(1)
def s(extra, start=0, length=10):
    d = {"draw": 1, "start": start, "length": length, "order": [{"column": 4, "dir": "desc"}], "columns": [{"data": c} for c in ["", "ContractNumber", "EntityId", "Contractors", "DateOfGrant", "EffectiveDateFrom", "EffectiveDateTo", "AmountToPay", "Service", "CancellationDate"]],
         "EntityId": None, "ContractNumber": None, "ContractorName": None, "DateOfGrantFrom": None, "DateOfGrantTo": None, "EffectiveDateFrom": None, "EffectiveDateTo": None, "AmountFrom": None, "AmountTo": None, "ServiceGroupId": None, "ServiceId": None, "FundId": None, "ContractingFormId": None, "PCONumber": None}
    d.update(extra)
    try:
        b = op.open(urllib.request.Request(B + "contract/search", json.dumps(d).encode(), {"Content-Type": "application/json; charset=utf-8", "__RequestVerificationToken": tok, "X-Requested-With": "XMLHttpRequest"}), timeout=120).read()
        return json.loads(b)
    except Exception as e:
        return {"error": str(e)}
r = s({}); print("todo", {k: v for k, v in r.items() if k != "data"}, len(r.get("data", [])))
open(".sondeo/html/contratos-muestra.json", "w").write(json.dumps(r, ensure_ascii=False, indent=1)[:20000])
for a in ("2023", "2024", "2025", "2026"):
    r = s({"DateOfGrantFrom": f"01/01/{a}", "DateOfGrantTo": f"31/12/{a}"}); print(a, r.get("recordsTotal"), r.get("recordsFiltered"), r.get("error"))
r = s({"DateOfGrantFrom": "01/01/2025", "DateOfGrantTo": "31/12/2026"}, 0, 500); print("len500", len(r.get("data", [])), r.get("error"))
r = s({"DateOfGrantFrom": "01/01/2025", "DateOfGrantTo": "31/12/2026"}, 5000, 10); print("start5000", len(r.get("data", [])), r.get("error"))
