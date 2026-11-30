#!/usr/bin/env python3
"""Teléfono y correo de la oficina de cada senador, tomados de su perfil oficial en senado.pr.gov.

Lee los enlaces de perfil de data/data.js (members["senate-2025"]), abre cada perfil y guarda
lo que la página publica: teléfonos y correos electrónicos, con la URL de la fuente y la fecha
de consulta, en data/fuentes/senado-contactos.json. No inventa nada: si un perfil no publica
un dato, queda vacío. Con --aplicar, copia el resultado a data/data.js (campo «contacto»).

senado.pr.gov no responde desde la nube de desarrollo; sí desde GitHub Actions.

Uso:
  python3 scripts/senado_contactos.py            # consulta los perfiles y escribe el JSON
  python3 scripts/senado_contactos.py --aplicar  # además actualiza data/data.js
"""
import datetime
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
DATA = root / "data/data.js"
SALIDA = root / "data/fuentes/senado-contactos.json"
UA = "Mozilla/5.0 (compatible; investigacion-civica)"
PRE = "window.PR_DATA = "


def leer_datos():
    s = DATA.read_text(encoding="utf-8")
    assert s.startswith(PRE)
    cuerpo = s[len(PRE):].rstrip().rstrip(";")
    return json.loads(cuerpo), s.rstrip().endswith(";")


def bajar(url):
    q = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%#"), headers={"User-Agent": UA})
    for i in range(3):
        try:
            with urllib.request.urlopen(q, timeout=40) as r:
                return r.read().decode("utf-8", "replace")
        except Exception:
            if i == 2:
                raise
            time.sleep(3 * (i + 1))


TEL = re.compile(r"(?:\+?1[\s.-]?)?\(?\b(787|939)\)?[\s.\-]?(\d{3})[\s.\-]?(\d{4})\b(?:\s*(?:,|ext\.?|extensi[oó]n|x)\s*(\d{2,6}(?:\s*[-,/y]\s*\d{2,6})*))?", re.I)
CORREO = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


def texto_visible(h):
    h = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", h)
    h = re.sub(r"(?i)<br\s*/?>|</(p|div|li|h\d|tr)>", "\n", h)
    t = html.unescape(re.sub(r"<[^>]+>", " ", h))
    return re.sub(r"[ \t\r\f\v]+", " ", t)


def principal(h):
    """El cuerpo del perfil, sin el encabezado ni el pie comunes a todo el sitio."""
    m = re.search(r"(?is)<main\b.*?</main>", h) or re.search(r'(?is)<div[^>]+(?:id|class)="[^"]*(?:content|contenido|perfil|senador)[^"]*".*', h)
    return m.group(0) if m else h


def contacto(url):
    h = bajar(url)
    cuerpo = principal(h)
    t = texto_visible(cuerpo)
    tels, vistos = [], set()
    for m in TEL.finditer(t):
        n = f"({m.group(1)}) {m.group(2)}-{m.group(3)}"
        ext = re.sub(r"\s+", "", m.group(4)) if m.group(4) else None
        k = n + "|" + (ext or "")
        if k in vistos:
            continue
        vistos.add(k)
        tels.append({"numero": n, "ext": ext, "texto": m.group(0).strip()})
    correos = []
    for c in CORREO.findall(" ".join(re.findall(r'(?i)mailto:([^"\'?>\s]+)', cuerpo)) + " " + t):
        c = c.strip(".").lower()
        if c not in correos:
            correos.append(c)
    # Los datos comunes a todos los perfiles (pie del sitio) no son de la oficina del senador
    return {"telefonos": tels, "correos": correos, "extracto": [ln.strip() for ln in t.split("\n") if TEL.search(ln) or CORREO.search(ln)][:12]}


def main():
    args = sys.argv[1:]
    D, _ = leer_datos()
    gente = [m for m in D["members"]["senate-2025"]["members"] if m.get("url")]
    hoy = datetime.date.today().isoformat()
    out, errores = [], []
    for m in gente:
        try:
            c = contacto(m["url"])
            out.append({"nombre": m["name"], "url": m["url"], **c})
            print(f"✓ {m['name']}: {len(c['telefonos'])} teléfonos, {len(c['correos'])} correos")
        except Exception as e:
            errores.append({"nombre": m["name"], "url": m["url"], "error": str(e)[:200]})
            print(f"✗ {m['name']}: {e}")
        time.sleep(1)
    # Un correo que se repite en todos los perfiles es del sitio, no de la oficina: se descarta.
    # (El teléfono sí se conserva: cada perfil publica el número general del Senado.)
    if len(out) > 3:
        for campo, clave in (("correos", None),):
            cuenta = {}
            for s in out:
                for x in s[campo]:
                    k = x[clave] if clave else x
                    cuenta[k] = cuenta.get(k, 0) + 1
            comunes = {k for k, n in cuenta.items() if n >= len(out) * 0.6}
            for s in out:
                s[campo] = [x for x in s[campo] if (x[clave] if clave else x) not in comunes]
    # Si nada cambió, se conserva la fecha anterior (la revisión diaria no deja cambios vacíos)
    try:
        prev = json.loads(SALIDA.read_text(encoding="utf-8"))
        clave = lambda L: [(x["nombre"], [t["numero"] + "|" + str(t["ext"]) for t in x["telefonos"]], x["correos"]) for x in L]
        if clave(prev["senadores"]) == clave(out) and not errores:
            hoy = prev["consultado"]
    except (OSError, ValueError, KeyError):
        pass
    if errores and len(errores) == len(gente):
        print("Ningún perfil respondió: se deja el archivo anterior")
        sys.exit(1)
    SALIDA.write_text(json.dumps({"fuente": "Senado de Puerto Rico: perfil oficial de cada senador (senado.pr.gov)", "consultado": hoy,
                                  "nota": "Teléfonos y correos tal como los publica el perfil oficial de cada senador. Un correo que aparece en todos los perfiles (pie del sitio) se descarta. Un correo que no termina en @senado.pr.gov se guarda tal cual, con una nota.",
                                  "senadores": out, "errores": errores}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(out)} perfiles leídos, {len(errores)} con error")
    if "--aplicar" in args:
        aplicar()


def aplicar():
    D, punto = leer_datos()
    C = json.loads(SALIDA.read_text(encoding="utf-8"))
    por = {s["nombre"]: s for s in C["senadores"]}
    n = 0
    for m in D["members"]["senate-2025"]["members"]:
        s = por.get(m["name"])
        if not s:
            continue
        nuevo = {"tel": [{"n": t["numero"], **({"x": t["ext"]} if t["ext"] else {})} for t in s["telefonos"]], "mail": s["correos"], "u": s["url"], "d": C["consultado"]}
        # Se muestra tal como lo publica el perfil; si el dominio no es el del Senado, se marca
        raros = [c for c in s["correos"] if not c.endswith("@senado.pr.gov")]
        if raros:
            nuevo["mailOdd"] = raros
        if not nuevo["tel"] and not nuevo["mail"]:
            m.pop("contacto", None)
            continue
        m["contacto"] = nuevo
        n += 1
    DATA.write_text(PRE + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + (";" if punto else "") + "\n", encoding="utf-8")
    print(f"data/data.js: contacto de {n} senadores")


if __name__ == "__main__":
    if sys.argv[1:] == ["--solo-aplicar"]:
        aplicar()
    else:
        main()
