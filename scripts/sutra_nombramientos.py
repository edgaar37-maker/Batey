#!/usr/bin/env python3
"""Nombramientos del gobernador que pasan por la Asamblea Legislativa (cuatrienio 2025-2028), según SUTRA.

SUTRA trata cada nombramiento como una medida («Nombramiento (NM0001)»):
  · El listado (https://sutra.oslpr.org/medidas?num_medida=NM, por páginas) da cada número de
    SUTRA, su código (NM0001…), la fecha de radicación y el título («<nombre> como <cargo>»).
  · La ficha (https://sutra.oslpr.org/medidas/<id>) da cada evento del trámite tal cual lo escribe
    SUTRA (Nominado, Referido a Comisión, Vista Pública, Informe, Confirmado por Senado / por Cámara,
    Rechazado, Nombramiento retirado…), su fecha, los votos de cada confirmación (a favor, en contra,
    abstenidos, ausentes) y el PDF de cada evento que lo tiene (carta de nominación, informe,
    votación, notificación, retiro).
  · El estado sale solo de esos eventos (ver estado()); además se guarda el último evento literal.
    Nombre y cargo se separan por « como » solo si el título lo dice así; si no, quedan vacíos y
    se muestra el título completo. Nunca se adivina.
  · Cada PDF se baja una vez, se comprueba que es un PDF y se guarda su huella SHA-256 en
    data/fuentes/documentos-nombramientos-2025.json (documentos.yml lo copia a R2). Un PDF ya
    guardado nunca se vuelve a bajar ni se reemplaza.

Incremental como sutra_medidas_senado.py: los nombramientos nuevos se leen siempre; los que tuvieron
un evento en los últimos 45 días, todos los días; los demás, en su turno (--turno D/M); con
--completo, todos. Corre en GitHub Actions (SUTRA no responde desde la nube de Claude).

Uso: python3 scripts/sutra_nombramientos.py [--completo | --turno D/M] [--html DIR]
     (--html lee DIR/lista_<n>.html y DIR/<id>.html en vez de SUTRA, para probar)
Escribe data/fuentes/nombramientos-2025.json, documentos-nombramientos-2025.json y un resumen en
data/fuentes/.actualizacion/nombramientos.json. Sale con 1 si SUTRA no respondió.
"""
import datetime, hashlib, html as H, json, re, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # get, BASE, descargar, slug
import sutra_autores as A     # intentar, en_turno, espacios, fold

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
OUT = FUENTES / "nombramientos-2025.json"
DOCS = FUENTES / "documentos-nombramientos-2025.json"
args = sys.argv[1:]
COMPLETO = "--completo" in args
HTML = Path(args[args.index("--html") + 1]) if "--html" in args else None
RECIENTE = 45  # días
CUATRIENIO = "2025-2028"
VOTOS = {"Votos a favor:": "a_favor", "Votos en contra:": "en_contra", "Votos abstenidos:": "abstenidos", "Votos ausentes:": "ausentes"}


def get(nombre, url):
    return (HTML / nombre).read_text(encoding="utf-8") if HTML else A.intentar(lambda: S.get(url))


def iso(mdy):
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", mdy or "")
    return m and f"{m.group(3)}-{m.group(1)}-{m.group(2)}"


def lineas(h):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "\n", h, flags=re.S)
    t = H.unescape(re.sub(r"<[^>]+>", "\n", t))
    return [A.espacios(x) for x in t.split("\n") if x.strip()]


def listado():
    """[{sutra, codigo_sutra, radicada, titulo}] de todas las páginas del listado de nombramientos."""
    out, vistos = [], set()
    for pag in range(1, 200):
        h = get(f"lista_{pag}.html", f"{S.BASE}/medidas?num_medida=NM&per_page=50&page={pag}")
        nuevos = 0
        for m in re.finditer(r'<a href="/medidas/(\d+)"[^>]*>(.*?)</a>', h, flags=re.S):
            x = A.espacios(H.unescape(re.sub(r"<[^>]+>", " ", m.group(2))))
            c = re.search(r"Medida:\s*(NM\d{4})\b", x)
            if not c or int(m.group(1)) in vistos:
                continue
            f = re.search(r"Radicada\s+(\d{2}/\d{2}/\d{4})", x)
            t = re.search(r"Título:\s*(.*?)(?:\s+Nominado\b.*)?$", x)
            vistos.add(int(m.group(1))); nuevos += 1
            out.append({"sutra": int(m.group(1)), "codigo_sutra": c.group(1), "radicada": iso(f and f.group(1)),
                        "titulo": t and t.group(1).strip()})
        total = re.search(r"de\s+(\d+)\s+records", A.espacios(H.unescape(re.sub(r"<[^>]+>", " ", h))))
        if not nuevos or (total and len(out) >= int(total.group(1))):
            if total and len(out) != int(total.group(1)):
                raise ValueError(f"el listado dice {total.group(1)} nombramientos y se leyeron {len(out)}")
            break
    if not out:
        raise ValueError("el listado de SUTRA no trae nombramientos")
    return out


def llave(nombre):
    """Nombre de archivo para comparar el texto del enlace con su ruta: sin espacios, guiones ni acentos."""
    return re.sub(r"[^a-z0-9]", "", A.fold(urllib.parse.unquote(nombre)))


def ficha(h):
    """Cabecera y eventos de la ficha de un nombramiento: cada evento con su fecha, sus documentos
    (ruta en SUTRA, en el mismo orden en que aparecen) y, si es una votación, los votos."""
    L = lineas(h)
    if "Cuatrienio:" not in L or "Título:" not in L:
        raise ValueError("la ficha cambió de formato")
    i = L.index("Cuatrienio:")
    cab = re.fullmatch(r"(.*?)\s*\((NM\d{4})\)", L[i - 1] or "")
    if not cab or L[i + 1] != CUATRIENIO:
        raise ValueError(f"no es un nombramiento del cuatrienio {CUATRIENIO}: {L[i - 1]} {L[i + 1]}")
    rad = iso(L[L.index("Fecha de Radicación:") + 1]) if "Fecha de Radicación:" in L else None
    j = L.index("Título:") + 1
    k = next((n for n in range(j, len(L)) if L[n] == "Select a tab" or re.fullmatch(r"Eventos \(\d+\)", L[n])), len(L))
    tit = A.espacios(" ".join(L[j:k]))
    n_ev = next((int(m.group(1)) for x in L if (m := re.fullmatch(r"Eventos \((\d+)\)", x))), None)
    fin = next((n for n in range(k, len(L)) if L[n] == "Sistema Único de Trámite Legislativo"), len(L))
    # Rutas de los PDF del trámite, en orden (dos formas en SUTRA: /SutraFiles/anejos/<id>/ y /SutraFilesGen/<id>/)
    cuerpo = h[h.find("Eventos ("):]
    rutas = [H.unescape(r) for r in re.findall(r'href="(/SutraFiles[^"]+)"', cuerpo)]
    eventos, r = [], 0
    for n in range(k, fin):
        if L[n] == "Fecha:" and n + 1 < fin and iso(L[n + 1]):
            eventos.append({"evento": L[n - 1], "fecha": iso(L[n + 1]), "documentos": [], "votos": None, "detalle": []})
        elif eventos and n > 0 and L[n - 1] == "Fecha:":
            continue
        elif eventos and L[n] in VOTOS and n + 1 < fin and L[n + 1].isdigit():
            eventos[-1]["votos"] = eventos[-1]["votos"] or {}
            eventos[-1]["votos"][VOTOS[L[n]]] = int(L[n + 1])
        elif eventos and re.search(r"\.(pdf|docx?)$", L[n], re.I):
            if r >= len(rutas) or llave(rutas[r].rsplit("/", 1)[-1]) != llave(L[n]):
                raise ValueError(f"el documento «{L[n]}» no coincide con su enlace")
            eventos[-1]["documentos"].append(rutas[r]); r += 1
        elif eventos and n + 1 < fin and L[n + 1] != "Fecha:" and not L[n].isdigit() and L[n] not in VOTOS and L[n] != "Hora:" \
                and not (n > 0 and L[n - 1] == "Hora:"):
            eventos[-1]["detalle"].append(L[n])  # comisión, lugar…
    if n_ev is not None and n_ev != len(eventos):
        raise ValueError(f"la ficha dice {n_ev} eventos y se leyeron {len(eventos)}")
    if r != len(rutas):
        raise ValueError(f"la ficha enlaza {len(rutas)} documentos y se ataron {r}")
    for e in eventos:
        if not e["detalle"]:
            del e["detalle"]
    return {"codigo_sutra": cab.group(2), "tipo": cab.group(1), "radicada": rad, "titulo": tit, "eventos": eventos}


def estado(eventos):
    """Estado según el último evento decisivo de SUTRA (en el orden de la ficha):
    confirmado, rechazado, retirado, expirado o en trámite. Devuelve (estado, evento, fecha)."""
    est = ("en_tramite", None, None)
    for e in eventos:
        f = A.fold(e["evento"])
        if "retirad" in f:
            est = ("retirado", e["evento"], e["fecha"])
        elif "rechaz" in f:
            est = ("rechazado", e["evento"], e["fecha"])
        elif re.search(r"^confirmad", f):
            est = ("confirmado", e["evento"], e["fecha"])
        elif "expir" in f:
            est = ("expirado", e["evento"], e["fecha"])
    return est


def separar(titulo):
    """«Lcda. Ana Pérez como Secretaria de Estado.» -> («Lcda. Ana Pérez», «Secretaria de Estado»). Si no dice « como », nada."""
    m = re.fullmatch(r"(.+?)\s+como\s+(.+?)\.?", titulo or "")
    if not m:
        return None, None
    # «Lcda. Ana Pérez para un ascenso como Fiscal II»: el ascenso va con el cargo, no con el nombre
    n = re.fullmatch(r"(.+?),?\s+para\s+(?:un\s+)?ascenso", m.group(1))
    return (n.group(1), "Ascenso a " + m.group(2)) if n else (m.group(1), m.group(2))


def armar(item, f):
    nom, cargo = separar(f["titulo"])
    est, ev, fe = estado(f["eventos"])
    ult = f["eventos"][-1] if f["eventos"] else None
    votos = {}
    for e in f["eventos"]:
        cf = A.fold(e["evento"])
        if e["votos"] and ("senado" in cf or "camara" in cf):
            votos["senado" if "senado" in cf else "camara"] = dict(e["votos"], evento=e["evento"], fecha=e["fecha"])
    return {
        "sutra": item["sutra"], "codigo_sutra": f["codigo_sutra"], "numero": int(f["codigo_sutra"][2:]),
        "ficha": f"{S.BASE}/medidas/{item['sutra']}", "radicada": f["radicada"] or item["radicada"],
        "titulo": f["titulo"], "nominado": nom, "cargo": cargo,
        "estado": est, "estado_evento": ev, "estado_fecha": fe,
        "ultimo_evento": ult and {"evento": ult["evento"], "fecha": ult["fecha"]},
        "votos": votos or None, "eventos": f["eventos"]}


def pdfs(noms, previo):
    """Baja cada PDF nuevo del trámite (nunca uno ya guardado) y devuelve (documentos, nuevos, fallas)."""
    docs = list(previo)
    ya = {d["url"] for d in docs}
    nuevos, fallas = [], []
    for n in noms:
        for e in n["eventos"]:
            for ruta in e["documentos"]:
                url = S.BASE + ruta
                if url in ya or not ruta.lower().endswith(".pdf"):
                    continue
                try:
                    b = A.intentar(lambda: S.descargar(url))
                except Exception as ex:
                    fallas.append(f"{n['codigo_sutra']}: {ex}"); continue
                nombre = ruta.rsplit("/", 1)[-1]
                fecha = e["fecha"].replace("-", "")
                docs.append({"nombramiento": n["codigo_sutra"], "sutra_id": n["sutra"], "ficha": n["ficha"], "fecha": e["fecha"],
                             "evento": e["evento"], "url": url, "archivo": nombre,
                             "ruta": f"nombramientos/{n['sutra']}/{fecha}-{S.slug(nombre.rsplit('.', 1)[0])}.pdf",
                             "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)})
                ya.add(url); nuevos.append(url)
    # Dos PDF distintos que acabarían en la misma ruta de R2: se distinguen con la huella
    vistas = {}
    for d in docs:
        if d["ruta"] in vistas and vistas[d["ruta"]] != d["url"]:
            d["ruta"] = d["ruta"][:-4] + "-" + d["sha256"][:8] + ".pdf"
        vistas[d["ruta"]] = d["url"]
    return docs, nuevos, fallas


def main():
    previo = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"nombramientos": []}
    antes = {n["sutra"]: n for n in previo["nombramientos"]}
    try:
        lista = listado()
    except Exception as e:
        print(f"⚠️ SUTRA no respondió con el listado de nombramientos: {e}")
        return 1
    hoy = datetime.date.today()
    reciente = lambda n: n.get("ultimo_evento") and (hoy - datetime.date.fromisoformat(n["ultimo_evento"]["fecha"])).days <= RECIENTE
    leer = [x for x in lista if COMPLETO or x["sutra"] not in antes or reciente(antes[x["sutra"]]) or A.en_turno(str(x["sutra"]))]
    res = {"nombramientos": len(lista), "leidos": len(leer), "nuevos": [], "cambios": [], "fallas": []}

    def uno(x):
        try:
            return x, armar(x, ficha(get(f"{x['sutra']}.html", f"{S.BASE}/medidas/{x['sutra']}"))), None
        except Exception as e:
            return x, None, str(e)
    with ThreadPoolExecutor(4) as ex:
        hechos = list(ex.map(uno, leer))
    nuevos = dict(antes)
    for x, n, err in hechos:
        if err:
            res["fallas"].append(f"{x['codigo_sutra']}: {err}"); continue
        v = antes.get(x["sutra"])
        if not v:
            res["nuevos"].append(f"{n['codigo_sutra']} · {n['titulo']}")
        elif (v["estado"], v.get("ultimo_evento")) != (n["estado"], n["ultimo_evento"]):
            res["cambios"].append(f"{n['codigo_sutra']} · {n['titulo']}: {(n['ultimo_evento'] or {}).get('evento')}")
        nuevos[x["sutra"]] = n
    if len(res["fallas"]) == len(leer) and leer:
        print("⚠️ SUTRA no respondió con ninguna ficha de nombramiento")
        for f in res["fallas"][:5]:
            print("  ·", f)
        return 1
    noms = sorted(nuevos.values(), key=lambda n: n["numero"], reverse=True)
    ahora = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    cambio = res["nuevos"] or res["cambios"] or not OUT.exists()
    if cambio:
        OUT.write_text(json.dumps({
            "fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico: listado de nombramientos (/medidas?num_medida=NM) y ficha de cada uno (/medidas/<id>)",
            "cuatrienio": CUATRIENIO, "consultado": ahora,
            "nota": "Cada nombramiento que la gobernadora envió a la Asamblea Legislativa en el cuatrienio, con su trámite tal "
                    "como lo publica SUTRA. El estado sale del último evento decisivo (confirmado, rechazado, retirado o "
                    "expirado); si no hay ninguno, está en trámite. Nombre y cargo salen del título solo cuando dice «<nombre> "
                    "como <cargo>».",
            "nombramientos": noms}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    prev_docs = json.loads(DOCS.read_text(encoding="utf-8"))["documentos"] if DOCS.exists() else []
    docs, pnuevos, pfallas = pdfs(noms, prev_docs)
    res["pdf_nuevos"] = len(pnuevos); res["fallas"] += pfallas
    if pnuevos or not DOCS.exists():
        docs.sort(key=lambda d: (d["fecha"], d["nombramiento"], d["url"]), reverse=True)
        DOCS.write_text(json.dumps({
            "fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico: trámites de la ficha de cada nombramiento (/medidas/<id>)",
            "consultado": ahora,
            "nota": "PDF de cada evento del trámite de los nombramientos del cuatrienio 2025-2028 (carta de nominación, informe de "
                    "comisión, votación, notificación, retiro), tal como los publica SUTRA, con su huella SHA-256.",
            "documentos": docs}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (FUENTES / ".actualizacion").mkdir(exist_ok=True)
    (FUENTES / ".actualizacion/nombramientos.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    cuenta = {}
    for n in noms:
        cuenta[n["estado"]] = cuenta.get(n["estado"], 0) + 1
    print(f"Nombramientos: {len(noms)} en SUTRA ({', '.join(f'{v} {k}' for k, v in sorted(cuenta.items()))}); "
          f"{len(leer)} fichas leídas, {len(res['nuevos'])} nuevos, {len(res['cambios'])} con cambios; "
          f"{len(pnuevos)} PDF nuevos, {len(docs)} en el inventario")
    for f in res["fallas"][:20]:
        print("  · no se pudo leer", f)
    return 0


if __name__ == "__main__":
    sys.exit(main())
