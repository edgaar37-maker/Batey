#!/usr/bin/env python3
"""Todas las medidas que presentó cada senador (o, con --camara house, cada representante) del
cuatrienio, con su trámite, según SUTRA.

  · La página del legislador en SUTRA (https://sutra.oslpr.org/legisladores/M-<n>) lista cada
    medida en la que figura como autor o coautor: número de SUTRA, código (PS0031, RS0012…),
    fecha de radicación y título.
  · La ficha de cada medida (https://sutra.oslpr.org/medidas/<id>) da la cabecera, los autores
    (pestaña «Autores», el mismo lector de scripts/sutra_autores.py), los eventos del trámite
    (pestaña «Eventos»: nombre y fecha de cada uno) y, si llegó a ser ley, su número.
  · El estado se deriva solo de los eventos que SUTRA publica (ver etapa()); además se guarda el
    último evento tal cual lo escribe SUTRA.
  · Si un evento es un veto («Veto Expreso», «Veto de Bolsillo»), se guarda en «veto» con su fecha
    y, si SUTRA lo publica, la ruta de su PDF (scripts/sutra_vetos.py lo copia con su huella).

El M-<n> de cada legislador sale de data/fuentes/autores-leyes-2025.json (scripts/sutra_autores.py
lo ata por nombre y cuerpo); si falta, del directorio de SUTRA (/directorio), por nombre exacto. Corre en GitHub Actions (SUTRA no responde desde la nube de Claude).

  · Las medidas nuevas se leen siempre; las que tuvieron un evento en los últimos 45 días, todos
    los días; las demás, en su turno (--turno D/M, 1/7 cada día); con --completo, todas.

Uso: python3 scripts/sutra_medidas_senado.py [--camara house] [--completo | --turno D/M] [--html DIR]
     (--html lee DIR/legisladores_<M-n>.html y DIR/<id>.html en vez de SUTRA, para probar)
Escribe data/fuentes/medidas-senado-2025.json (o medidas-camara-2025.json) y un resumen en
data/fuentes/.actualizacion/medidas.json (o medidas-camara.json).
Sale con 1 si SUTRA no respondió para ningún legislador; lo que falló se conserva como estaba.
"""
import datetime, html as H, json, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sutra_documentos as S  # get, BASE
import sutra_autores as A     # leer, armar, padron, intentar, en_turno, espacios, fold

root = Path(__file__).resolve().parent.parent
FUENTES = root / "data/fuentes"
args = sys.argv[1:]
CAMARA = args[args.index("--camara") + 1] if "--camara" in args else "senate"
OUT = FUENTES / ("medidas-senado-2025.json" if CAMARA == "senate" else "medidas-camara-2025.json")
LEG = "senadores" if CAMARA == "senate" else "representantes"  # clave de la lista en el archivo
CUERPO = "Senado" if CAMARA == "senate" else "Cámara de Representantes"  # como lo escribe SUTRA
RESUMEN = "medidas.json" if CAMARA == "senate" else "medidas-camara.json"
COMPLETO = "--completo" in args
HTML = Path(args[args.index("--html") + 1]) if "--html" in args else None
RECIENTE = 45  # días
PREFIJOS = {"PS": "P. del S.", "PC": "P. de la C.", "RS": "R. del S.", "RC": "R. de la C.",
            "RCS": "R. C. del S.", "RCC": "R. C. de la C.", "RKS": "R. Conc. del S.", "RKC": "R. Conc. de la C."}
ETAPAS = ["radicada", "comision", "aprobada_senado", "aprobada_camara", "aprobada_ambos", "gobernador",
          "vetada", "derrotada", "retirada", "firmada", "ley"]


def codigo(sutra):
    """PS0031 -> («P. del S. 31», senate); RKS0026 -> «R. Conc. del S. 26». Otro tipo: el código de SUTRA."""
    m = re.fullmatch(r"([A-Z]+?)(\d{4})", sutra or "")
    if not m:
        return sutra, None
    origen = "senate" if m.group(1).endswith("S") else "house" if m.group(1).endswith("C") else None
    pre = PREFIJOS.get(m.group(1))
    return (f"{pre} {int(m.group(2))}" if pre else sutra), origen


def iso(mdy):
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", mdy or "")
    return m and f"{m.group(3)}-{m.group(1)}-{m.group(2)}"


def lineas(h):
    t = re.sub(r"<script.*?</script>", "\n", h, flags=re.S)
    t = H.unescape(re.sub(r"<[^>]+>", "\n", t))
    return [x.strip() for x in t.split("\n") if x.strip()]


def legislador(h):
    """Medidas de la página de un legislador: [{sutra, codigo_sutra, radicada, titulo}]."""
    L = lineas(h)
    campo = lambda k: L[L.index(k) + 1] if k in L else None
    if campo("Cuatrienio") != "2025-2028" or campo("Cuerpo") != CUERPO:
        raise ValueError(f"la página es de {campo('Cuerpo')} {campo('Cuatrienio')}")
    out = []
    for m in re.finditer(r'<a href="/medidas/(\d+)">(.*?)</a>', h, flags=re.S):
        x = A.espacios(H.unescape(re.sub(r"<[^>]+>", " ", m.group(2))))
        c = re.search(r"Medida:\s*\(\s*([A-Z]+\d+)\s*\)", x)
        f = re.search(r"Radicada:\s*(\d{2}/\d{2}/\d{4})", x)
        t = re.search(r"Título:\s*(.*)$", x)
        if not c:
            raise ValueError(f"medida {m.group(1)}: la página cambió de formato")
        out.append({"sutra": int(m.group(1)), "codigo_sutra": c.group(1), "radicada": iso(f and f.group(1)),
                    "titulo": t and t.group(1)})
    if not out:
        raise ValueError("la página no lista medidas")
    return out


def ficha(h):
    """Cabecera, eventos y número de ley de la ficha de una medida (además de sus autores)."""
    r = A.leer(h)
    L = lineas(h)
    i = L.index("Cuatrienio:") if "Cuatrienio:" in L else None
    tipo = i and re.sub(r"\s*\([A-Z]+\d+\)\s*$", "", L[i - 1])
    rad = L[L.index("Fecha de Radicación:") + 1] if "Fecha de Radicación:" in L else None
    tit = None
    if "Título:" in L:
        j = L.index("Título:") + 1
        k = next((n for n in range(j, len(L)) if L[n] == "Select a tab" or re.fullmatch(r"Eventos \(\d+\)", L[n])), len(L))
        tit = A.espacios(" ".join(L[j:k]))
    n_ev = next((int(m.group(1)) for x in L if (m := re.fullmatch(r"Eventos \((\d+)\)", x))), None)
    eventos, ley = [], None
    for n, x in enumerate(L):
        if x == "Fecha:" and n > 0 and n + 1 < len(L):
            nombre, fecha = A.espacios(L[n - 1]), iso(L[n + 1])
            if not fecha:
                continue
            m = re.fullmatch(r"(?:Ley|Resolución Conjunta)\s+(\d+-\d{4})", nombre)
            if m:
                ley = {"numero": m.group(1), "nombre": nombre, "fecha": fecha}
            else:
                eventos.append({"evento": nombre, "fecha": fecha})
    # La firma de la ley cuenta como un evento más en la pestaña
    if n_ev is not None and n_ev != len(eventos) + bool(ley):
        raise ValueError(f"la ficha dice {n_ev} eventos y se leyeron {len(eventos) + bool(ley)}")
    veto = None
    for e in eventos:
        if "veto" in A.fold(e["evento"]):
            veto = {"evento": e["evento"], "fecha": e["fecha"], "documento": None}
    if veto:  # el PDF del veto, si SUTRA lo publica en los trámites (el de bolsillo no tiene)
        for d in S.docs_de(S.text(h)):
            if "veto" in A.fold(d["evento"]) and d["ruta"].lower().endswith(".pdf"):
                veto["documento"] = d["ruta"]
    r.update({"tipo": tipo, "radicada": iso(rad), "titulo": tit, "eventos": eventos, "ley": ley, "veto": veto})
    return r


def etapa(eventos, ley):
    """La etapa del trámite que muestran los eventos de SUTRA, con la fecha en que la alcanzó.
    Solo hitos que SUTRA publica como evento; el último que ocurrió manda."""
    if ley:
        return "ley", ley["fecha"]
    hitos = {}
    for e in eventos:
        f = A.fold(e["evento"])
        if re.fullmatch(r"res\. conj\. \d+-\d{4}", f):
            k = "firmada"  # resolución conjunta firmada (su número es de resolución, no de ley)
        elif "veto" in f:
            k = "vetada"  # «Veto Expreso», «Veto de Bolsillo»
        elif re.match(r"derrotad", f):
            k = "derrotada"  # «Derrotado a viva voz», «Derrotada por el Senado en Votación Final»
        elif re.match(r"retirad", f):
            k = "retirada"  # «Retirada por su Autor»
        elif re.search(r"enviad[oa] al? (la )?gobernador", f):
            k = "gobernador"
        elif re.match(r"aprobad[oa] por el senado", f):
            k = "aprobada_senado"  # «… en Votación Final», «… conforme a la Regla 18.3»
        elif re.match(r"aprobad[oa] por (la )?camara", f):
            k = "aprobada_camara"
        elif re.match(r"referid[oa] a comision", f):
            k = "comision"
        else:
            continue
        hitos.setdefault(k, e["fecha"])
    if "aprobada_senado" in hitos and "aprobada_camara" in hitos:
        hitos["aprobada_ambos"] = max(hitos["aprobada_senado"], hitos["aprobada_camara"])
        del hitos["aprobada_senado"], hitos["aprobada_camara"]
    if not hitos:
        return "radicada", None
    # El hito más reciente; a igual fecha, el más avanzado
    k = max(hitos, key=lambda k: (hitos[k], ETAPAS.index(k)))
    return k, hitos[k]


def comision(eventos, et):
    """Qué hizo la comisión con una medida que sigue en ella, según los eventos literales de SUTRA:
      negativo    la comisión no recomendó aprobarla, y después no hubo otro informe ni se le devolvió
      atendida    hubo vista pública, reunión ejecutiva, inspección ocular, informe o sustitutivo, o se le devolvió
      sin_accion  nada de lo anterior
    Una vista cancelada no cuenta. None si la medida no está en comisión."""
    if et != "comision":
        return None
    r = "sin_accion"
    for e in sorted(eventos, key=lambda e: e["fecha"]):  # orden estable: a igual fecha, el de SUTRA
        f = A.fold(e["evento"])
        if "cancelada" in f:
            continue
        if re.match(r"comision(es)? no recomienda", f):
            r = "negativo"
        elif re.search(r"informe\b.*\brendid[oa]|proyecto sustitutivo|informe final|devuelt[oa] a la comision|se retira .*informe|se devuelve a comision", f):
            r = "atendida"
        elif r == "sin_accion" and re.match(r"vista publica|reunion ejecutiva|inspeccion ocular|comision concurre|informe de minoria", f):
            r = "atendida"
    return r


def get(nombre, url):
    return (HTML / nombre).read_text(encoding="utf-8") if HTML else A.intentar(lambda: S.get(url))


def repetidas(medidas, otras):
    """SUTRA a veces da el mismo número a dos medidas (P. del S. 701: ficha 158117, y 163292 desde el 17 dic. 2026).
    La app identifica cada medida por su número: la primera ficha lo conserva y las demás llevan el suyo al lado.
    Devuelve si cambió algún número."""
    primera, cambio = {}, False
    for m in [*medidas, *otras]:
        primera[m["codigo_sutra"]] = min(m["sutra"], primera.get(m["codigo_sutra"], m["sutra"]))
    for m in medidas:
        cod = codigo(m["codigo_sutra"])[0]
        cod = cod if m["sutra"] == primera[m["codigo_sutra"]] else f"{cod} (ficha {m['sutra']})"
        cambio, m["medida"] = cambio or m["medida"] != cod, cod
    return cambio


def directorio(faltan):
    """M-<n> de los legisladores que faltan, del directorio de SUTRA (cuatrienio actual), por nombre
    exacto (sin acentos ni espacios dobles). Nunca adivina: un nombre que no aparece igual queda fuera."""
    quiero = {A.fold(A.espacios(n)): n for n in faltan}
    hall = {}
    for pag in range(1, 40):
        h = get(f"directorio_{pag}.html", f"{S.BASE}/directorio?page={pag}")
        enl = re.findall(r'href="/legisladores/(M-\d+)(?:-[A-Z]+)?"[^>]*>(.*?)</a>', h, flags=re.S)
        if not enl:
            break
        for mid, t in enl:
            n = A.fold(A.espacios(H.unescape(re.sub(r"<[^>]+>", " ", t))))
            if n in quiero:
                hall[quiero[n]] = mid
        if len(hall) == len(quiero) or f"?page={pag + 1}" not in h:
            break
    return hall


def main():
    autores = json.loads((FUENTES / "autores-leyes-2025.json").read_text(encoding="utf-8"))
    P = A.padron()
    sen = {}
    for l in autores["leyes"]:
        for a in l["autores"]:
            if a["camara"] == CAMARA and a["persona"]:
                sen.setdefault(a["persona"], a["sutra_id"])
    previo = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {LEG: [], "medidas": []}
    for s_ in previo[LEG]:
        sen.setdefault(s_["nombre"], s_["sutra_id"])
    faltan = [n for n in P[CAMARA] if n not in sen]
    if faltan:
        try:
            sen.update(directorio(faltan))
        except Exception as e:
            print(f"Directorio de SUTRA: {e}")
    sin_id = [n for n in P[CAMARA] if n not in sen]
    if sin_id and CAMARA == "senate":
        raise SystemExit(f"Sin número de SUTRA para: {', '.join(sin_id)}")
    ya = {m["sutra"]: m for m in previo["medidas"]}
    listas = {s["nombre"]: s for s in previo[LEG]}
    resumen = {LEG: [], "leidas": [], "nuevas": [], "cambiadas": [], "fallas": [],
               "sin_numero": sin_id}  # legisladores sin M-<n>: sus medidas solo entran si otro autor las lista
    listado = {}  # sutra -> fila del listado

    def pagina(nombre):
        mid = sen[nombre]
        try:
            return nombre, legislador(get(f"legisladores_{mid}.html", f"{S.BASE}/legisladores/{mid}")), None
        except Exception as e:
            return nombre, None, str(e)

    with ThreadPoolExecutor(1 if HTML else 3) as ex:
        for nombre, filas, err in ex.map(pagina, [n for n in P[CAMARA] if n in sen]):
            if err:
                resumen["fallas"].append(f"{nombre} ({sen[nombre]}): {err}"); continue
            resumen[LEG].append(nombre)
            listas[nombre] = {"nombre": nombre, "sutra_id": sen[nombre], "pagina": f"{S.BASE}/legisladores/{sen[nombre]}",
                              "medidas": [f["sutra"] for f in filas]}
            for f in filas:
                listado[f["sutra"]] = f
    hoy = datetime.date.today()
    corte = (hoy - datetime.timedelta(days=RECIENTE)).isoformat()

    def toca(sid):
        m = ya.get(sid)
        return (COMPLETO or m is None or A.en_turno(str(sid))
                or (m.get("ultimo_evento") or {}).get("fecha", "") >= corte)

    leer_ = sorted(s for s in listado if toca(s))
    nombres = {}  # nombre de evento -> veces (para revisar etapa() cuando SUTRA use uno nuevo)

    def una(sid):
        try:
            r = ficha(get(f"{sid}.html", f"{S.BASE}/medidas/{sid}"))
            lst = listado[sid]
            if r["codigo"] != lst["codigo_sutra"]:
                raise ValueError(f"la ficha es de {r['codigo']}, no de {lst['codigo_sutra']}")
            if r["cuatrienio"] and not r["cuatrienio"].startswith("2025"):
                raise ValueError(f"la ficha es del cuatrienio {r['cuatrienio']}")
            cod, origen = codigo(r["codigo"])
            x = A.armar({"ley": r["ley"] and r["ley"]["numero"], "medida": cod}, sid, r, P)
            et, et_f = etapa(r["eventos"], r["ley"])
            for e in r["eventos"]:
                nombres[e["evento"]] = nombres.get(e["evento"], 0) + 1
            return sid, {
                "sutra": sid, "codigo_sutra": r["codigo"], "medida": cod, "camara_origen": origen, "tipo": r["tipo"],
                "ficha_medida": x["ficha_medida"], "radicada": r["radicada"] or lst["radicada"],
                "titulo": r["titulo"] or lst["titulo"], "administracion": r["administracion"],
                "eventos": len(r["eventos"]),
                # El de fecha más reciente (a igual fecha, el que SUTRA pone después)
                "ultimo_evento": max(reversed(r["eventos"]), key=lambda e: e["fecha"]) if r["eventos"] else None,
                "etapa": et, "etapa_fecha": et_f, "comision": comision(r["eventos"], et), "ley": x["ley"],
                "veto": r["veto"] and {**r["veto"], "documento": r["veto"]["documento"] and S.BASE + r["veto"]["documento"]},
                "autores": x["autores"]}, None
        except Exception as e:
            return sid, None, str(e)

    with ThreadPoolExecutor(1 if HTML else 3) as ex:
        for sid, r, err in ex.map(una, leer_):
            if err:
                resumen["fallas"].append(f"medida {sid}: {err}"); continue
            resumen["leidas"].append(sid)
            if sid not in ya:
                resumen["nuevas"].append(sid)
            elif ya[sid] != r:
                resumen["cambiadas"].append(sid)
            ya[sid] = r
    # Un autor que SUTRA lista sin cargo (no se puede saber su cuerpo por el texto) se ata por su número
    # de legislador en SUTRA (M-<n>), si ese mismo número está atado en otra ficha: es el mismo legislador.
    por_id = {}
    for m in ya.values():
        for a_ in m["autores"]:
            if a_.get("persona") and a_.get("sutra_id"):
                por_id.setdefault(a_["sutra_id"], a_)
    for m in ya.values():
        for a_ in m["autores"]:
            o = por_id.get(a_.get("sutra_id"))
            if not a_.get("persona") and not a_.get("grupo") and not a_.get("cargo_sutra") and o:
                a_.update({"persona": o["persona"], "camara": o["camara"], "partido": o["partido"], "atado_por": "sutra_id"})
    vigentes = {s for l in listas.values() for s in l["medidas"]}
    medidas = sorted((m for s, m in ya.items() if s in vigentes),
                     key=lambda m: (m["radicada"] or "", m["codigo_sutra"]), reverse=True)
    otro = FUENTES / ("medidas-camara-2025.json" if CAMARA == "senate" else "medidas-senado-2025.json")
    renombro = repetidas(medidas, json.loads(otro.read_text(encoding="utf-8"))["medidas"] if otro.exists() else [])
    senadores = [listas[n] for n in P[CAMARA] if n in listas]
    cambio = (renombro or resumen["nuevas"] or resumen["cambiadas"] or len(medidas) != len(previo["medidas"])
              or senadores != previo[LEG])
    if cambio or not OUT.exists():
        ahora = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
        OUT.write_text(json.dumps({
            "fuente": "SUTRA, Oficina de Servicios Legislativos de Puerto Rico: página de cada legislador "
                      "(/legisladores/M-<n>) y ficha de cada medida (/medidas/<id>)",
            "cuatrienio": "2025-2028", "consultado": ahora,
            "nota": f"Cada medida en la que un {'senador' if CAMARA == 'senate' else 'representante'} del cuatrienio figura como autor o coautor según su página en SUTRA. "
                    "«etapa» se deriva de los eventos que publica SUTRA: radicada, comision (referida a comisión), "
                    "aprobada_senado / aprobada_camara (votación final en ese cuerpo), aprobada_ambos, gobernador "
                    "(enviada al gobernador o la gobernadora), vetada, derrotada, retirada, firmada (resolución conjunta firmada) o ley; «etapa_fecha» es la fecha del evento. "
                    "«comision», solo en las que siguen en comisión: negativo (la comisión no recomendó aprobarla), atendida (hubo vista pública, "
                    "reunión ejecutiva, inspección ocular o informe) o sin_accion. "
                    "«ultimo_evento» es el último evento tal como lo escribe SUTRA. «veto»: el evento de veto (Veto Expreso o "
                    "Veto de Bolsillo), su fecha y el PDF que SUTRA publica (el veto de bolsillo no tiene). Los autores siguen las mismas reglas "
                    "que autores-leyes-2025.json. Fechas ISO convertidas del formato MM/DD/AAAA de SUTRA.",
            LEG: senadores, "medidas": medidas}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    resumen["eventos"] = dict(sorted(nombres.items(), key=lambda x: -x[1]))
    (FUENTES / ".actualizacion").mkdir(exist_ok=True)
    (FUENTES / ".actualizacion" / RESUMEN).write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Medidas {'del Senado' if CAMARA == 'senate' else 'de la Cámara'}: {len(resumen[LEG])} de {len(P[CAMARA])} {LEG}; {len(medidas)} medidas; "
          f"{len(resumen['leidas'])} fichas leídas, {len(resumen['nuevas'])} nuevas, {len(resumen['cambiadas'])} con cambios")
    # Todos los nombres de evento que usa SUTRA, para revisar etapa() y comision()
    print("Eventos leídos: " + "; ".join(f"{k} ({n})" for k, n in resumen["eventos"].items()))
    for f in resumen["fallas"][:50]:
        print(f"  · no se pudo leer {f}")
    if len(resumen["fallas"]) > 50:
        print(f"  · … y {len(resumen['fallas']) - 50} fallas más")
    return 1 if not resumen[LEG] else 0


if __name__ == "__main__":
    sys.exit(main())
