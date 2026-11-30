#!/usr/bin/env python3
"""Autores de la medida de cada ley del cuatrienio, tal como los lista SUTRA.

La ficha de la medida en SUTRA (https://sutra.oslpr.org/medidas/<id>, el mismo número que la
ficha de la ley en /prontuarios/leyes-aprobadas/<id>) tiene una pestaña «Autores (N)»: cada
autor o coautor con su enlace /legisladores/M-<n>-<id>, su nombre y su cargo («Senador por
Acumulación, PNP», «Representante por Distrito 36, PNP», «Senador de Mayoría, PNP» cuando
la autora es la delegación). La cabecera dice además si es una «Medida de Administración»
(A-001…), es decir, propuesta por el Poder Ejecutivo.

Corre en GitHub Actions (.github/workflows/actualizar-fuentes.yml): SUTRA no responde desde la
nube de Claude, pero sí desde GitHub. Solo usa la biblioteca estándar.

  · Las leyes que aún no están en data/fuentes/autores-leyes-2025.json se leen siempre.
  · Con --turno D/M se vuelven a leer las del turno del día (las mismas que revisa
    sutra_leyes.py), así cada ley se revisa una vez por semana; con --completo, todas.
  · Cada autor se ata a su legislador del cuatrienio (data/data.js) por su nombre y su cuerpo;
    si no hay uno solo que cuadre, queda sin atar («persona»: null) y se informa. Nunca se
    adivina.

Uso: python3 scripts/sutra_autores.py [--completo | --turno D/M] [--leyes 1-2025,2-2025]
                                      [--html DIR]   (lee DIR/<id>.html en vez de SUTRA, para probar)
Escribe un resumen en data/fuentes/.actualizacion/autores.json (no se sube al repositorio).
Sale con 1 si SUTRA no respondió para ninguna ley; lo que falló se conserva como estaba.
"""
import datetime, hashlib, json, re, sys, time, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # get, BASE

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
LEYES = FUENTES / "leyes-2025-2028-sutra.json"
AUTORES = FUENTES / "autores-leyes-2025.json"
args = sys.argv[1:]
COMPLETO = "--completo" in args
TURNO = tuple(map(int, args[args.index("--turno") + 1].split("/"))) if "--turno" in args else None
SOLO = set(args[args.index("--leyes") + 1].split(",")) if "--leyes" in args else None
HTML = Path(args[args.index("--html") + 1]) if "--html" in args else None
CUERPO = {"Senador": "senate", "Senadora": "senate", "Representante": "house"}
PARTICULAS = {"de", "del", "la", "las", "los", "y"}


def en_turno(clave):
    """Igual que sutra_leyes.py: la misma ley cae siempre en el mismo turno."""
    return TURNO is not None and int(hashlib.sha256(clave.encode()).hexdigest(), 16) % TURNO[1] == TURNO[0] % TURNO[1]


def intentar(fn, veces=4):
    for i in range(1, veces + 1):
        try:
            return fn()
        except Exception:
            if i == veces:
                raise
            time.sleep(4 * i)


def espacios(s):
    return re.sub(r"\s+", " ", s or "").strip()


def leer(h):
    """Cabecera y autores de una ficha de medida. Los autores vienen en los datos de la página
    (React Server Components, texto con comillas escapadas), cada uno en un «autor_id_li_N»."""
    u = h.replace('\\"', '"')
    por = {}
    for m in re.finditer(r'"autor_id_li_(\d+)"', u):
        n = int(m.group(1))
        if n in por:
            continue
        s = u[m.end():m.end() + 4000].split('"autor_id_li_')[0]
        g = lambda pat: (re.search(pat, s) or [None, None])[1]
        sid, nombre = g(r'"href":"/legisladores/([^"]+)"'), g(r'"\$undefined"," ","([^"]*)"\]')
        if not sid or not nombre:
            raise ValueError(f"autor {n}: la ficha cambió de formato")
        por[n] = {"orden": n + 1, "sutra_id": sid.rsplit("-", 1)[0], "nombre_sutra": espacios(nombre),
                  "rol_sutra": espacios(g(r'"className":"relative truncate hover:underline","children":"([^"]*)"')),
                  "cargo_sutra": espacios(g(r'"className":"text-sm leading-6 text-gray-900","children":"([^"]*)"')) or None}
    total = re.search(r'"name":"Autores \((\d+)\)"', u)
    if not total:
        raise ValueError("la ficha no muestra la pestaña de autores")
    if int(total.group(1)) != len(por):
        raise ValueError(f"la ficha dice {total.group(1)} autores y se leyeron {len(por)}")
    texto = espacios(re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>", " ", h, flags=re.S)))
    campo = lambda k: (re.search(k + r":\s*(.+?)\s*(?=Cuatrienio:|Fecha de Radicación:|Medida de Administración:|Equivalente:|Título:|$)", texto) or [None, None])[1]
    cod = re.search(r"\(\s*([A-Z]+\d{4})\s*\)", texto)
    return {"codigo": cod and cod.group(1), "cuatrienio": campo("Cuatrienio"), "administracion": campo("Medida de Administración"),
            "autores": [por[k] for k in sorted(por)]}


def fold(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def fichas(nombre):
    """Palabras del nombre que sirven para comparar: sin apodos entre comillas, iniciales ni partículas."""
    n = re.sub(r'["“”].*?["“”]', " ", nombre)
    return [w for w in re.findall(r"[a-zñ]+", fold(n)) if len(w) > 1 and w not in PARTICULAS]


def padron():
    """Legisladores del cuatrienio por cuerpo, de data/data.js (los mismos nombres que la base)."""
    t = (root / "data/data.js").read_text(encoding="utf-8")
    D = json.loads(t[t.index("{"):t.rindex("}") + 1])
    out = {}
    for cuerpo in ("senate", "house"):
        out[cuerpo] = [m["name"] for m in D["members"][f"{cuerpo}-2025"]["members"]]
    # Quienes dejaron su escaño en el cuatrienio y siguen en la base (scripts/generar-votos.mjs)
    out["house"].append("Vimarie Peña Dávila")
    return out


def atar(a, P):
    """El legislador del padrón que corresponde a un autor, o None si no hay uno solo que cuadre:
    mismo cuerpo, mismo primer nombre y el mayor número de palabras en común (al menos dos)."""
    cargo = a["cargo_sutra"] or ""
    cuerpo = CUERPO.get(cargo.split(" ")[0])
    if a["grupo"] or not cuerpo:
        return cuerpo, None
    w = fichas(a["nombre_sutra"])
    cand = []
    for n in P[cuerpo]:
        x = fichas(n)
        if x and w and x[0] == w[0]:
            cand.append((len(set(x) & set(w)), n))
    cand.sort(reverse=True)
    if not cand or cand[0][0] < 2 or (len(cand) > 1 and cand[1][0] == cand[0][0]):
        return cuerpo, None
    return cuerpo, cand[0][1]


def una(L, P):
    sid = int(L["ficha"].rsplit("/", 1)[1])
    url = f"{S.BASE}/medidas/{sid}"
    h = (HTML / f"{sid}.html").read_text(encoding="utf-8") if HTML else intentar(lambda: S.get(url))
    r = leer(h)
    if r["codigo"] != L["medida_sutra"]:
        raise ValueError(f"la ficha {sid} es de {r['codigo']}, no de {L['medida_sutra']}")
    if r["cuatrienio"] and not r["cuatrienio"].startswith("2025"):
        raise ValueError(f"la ficha {sid} es del cuatrienio {r['cuatrienio']}")
    return armar(L, sid, r, P)


def armar(L, sid, r, P):
    """La ley con sus autores ya limpios y atados a su legislador."""
    url = f"{S.BASE}/medidas/{sid}"
    autores, vistos = [], {}
    for a in r["autores"]:
        # SUTRA a veces lista a la misma persona dos veces en una medida: se guarda una sola vez
        # (en su primer lugar) y se anota
        if a["sutra_id"] in vistos:
            vistos[a["sutra_id"]]["veces_en_sutra"] = vistos[a["sutra_id"]].get("veces_en_sutra", 1) + 1
            continue
        # «Miembros PNP -», cargo «Senador de Mayoría, PNP»: la delegación del partido, no una persona
        a["grupo"] = bool(re.match(r"Miembros\b", a["nombre_sutra"]))
        a["rol"] = "coautor" if re.search(r"co-?autor", a["rol_sutra"], re.I) else "autor"
        a["camara"], a["persona"] = atar(a, P)
        partido = re.search(r",\s*([A-Za-z.]+)\s*$", a["cargo_sutra"] or "")
        a["partido"] = partido and partido.group(1)
        autores.append({k: a[k] for k in ("orden", "rol", "rol_sutra", "nombre_sutra", "cargo_sutra", "camara", "partido", "grupo", "sutra_id", "persona")})
        vistos[a["sutra_id"]] = autores[-1]
    return {"ley": L["ley"], "medida": L["medida"], "ficha_medida": url, "administracion": r["administracion"], "autores": autores}


def main():
    leyes = json.loads(LEYES.read_text(encoding="utf-8"))["leyes"]
    previo = json.loads(AUTORES.read_text(encoding="utf-8")) if AUTORES.exists() else {"leyes": []}
    ya = {x["ley"]: x for x in previo["leyes"]}
    P = padron()
    if SOLO is not None:
        leer_ = [L for L in leyes if L["ley"] in SOLO]
    else:
        leer_ = [L for L in leyes if COMPLETO or L["ley"] not in ya or en_turno(L["ley"])]
    resumen = {"leidas": [], "nuevas": [], "cambiadas": [], "fallas": [], "sin_atar": []}

    def seguro(L):
        try:
            return L, una(L, P), None
        except Exception as e:
            return L, None, str(e)

    with ThreadPoolExecutor(1 if HTML else 3) as ex:
        for L, r, err in ex.map(seguro, leer_):
            if err:
                resumen["fallas"].append(f"{L['ley']}: {err}"); continue
            resumen["leidas"].append(L["ley"])
            a = ya.get(L["ley"])
            if a is None:
                resumen["nuevas"].append(L["ley"])
            elif a != r:
                resumen["cambiadas"].append(L["ley"])
            ya[L["ley"]] = r
    orden = {L["ley"]: i for i, L in enumerate(leyes)}
    lista = sorted((x for k, x in ya.items() if k in orden), key=lambda x: orden[x["ley"]])
    for x in lista:
        for a in x["autores"]:
            if not a["grupo"] and not a["persona"]:
                resumen["sin_atar"].append(f"{a['nombre_sutra']} ({a['cargo_sutra']}) en la Ley {x['ley']}")
    if resumen["nuevas"] or resumen["cambiadas"] or not AUTORES.exists():
        ahora = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        AUTORES.write_text(json.dumps({
            "fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico: pestaña «Autores» de la ficha de cada medida",
            "cuatrienio": "2025-2028", "consultado": ahora,
            "nota": "Autores y coautores en el orden en que los lista SUTRA. «Miembros <partido>» es la delegación del partido "
                    "(cargo «Senador/Representante de Mayoría»), no una persona. «administracion» es el número de Medida de "
                    "Administración (propuesta por el Poder Ejecutivo) según la cabecera de la ficha. «persona» es el nombre del "
                    "legislador en la base (data/data.js); null si no se pudo atar con certeza. «veces_en_sutra» aparece cuando "
                    "SUTRA lista a la misma persona más de una vez en la medida (se guarda una sola, en su primer lugar).",
            "leyes": lista}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (FUENTES / ".actualizacion").mkdir(exist_ok=True)
    (FUENTES / ".actualizacion/autores.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Autores: {len(resumen['leidas'])} leyes leídas en SUTRA; {len(resumen['nuevas'])} nuevas, {len(resumen['cambiadas'])} con cambios")
    for f in resumen["fallas"]:
        print(f"  · no se pudo leer {f}")
    for s in sorted(set(resumen["sin_atar"])):
        print(f"  · sin atar a un legislador: {s}")
    return 1 if leer_ and not resumen["leidas"] else 0


if __name__ == "__main__":
    sys.exit(main())
