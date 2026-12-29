#!/usr/bin/env python3
"""Busca en SUTRA los documentos oficiales (PDF) de las medidas que muestra la página.

Uso:
  python3 scripts/sutra_documentos.py                # lista lo hallado (no escribe nada)
  python3 scripts/sutra_documentos.py --manifiesto   # descarga cada PDF, verifica y escribe
                                                     # data/fuentes/documentos-medidas-2025.json

Para cada medida: localiza su ficha en SUTRA (https://sutra.oslpr.org/medidas/<id>),
confirma que es del cuatrienio 2025-2028 y extrae los PDF del bloque «Documento(s)»
y de los «Trámites», con su etiqueta y fecha tal como aparecen en SUTRA.
"""
import hashlib, html, json, re, sys, unicodedata, urllib.parse, urllib.request
from pathlib import Path

BASE = "https://sutra.oslpr.org"
MEDIDAS = ["Sustitutivo P. del S. 1173 y 1183", "R. C. del S. 204", "P. del S. 1096", "R. C. de la C. 356",
           "R. C. de la C. 136", "P. del S. 504", "P. del S. 81", "P. del S. 1", "P. del S. 297",
           "P. de la C. 1115", "P. de la C. 1251", "P. de la C. 1151", "P. de la C. 164", "P. de la C. 505",
           "P. de la C. 420", "P. de la C. 267"]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8", "replace")


def sutra_num(code):
    # "P. del S. 1" -> PS0001 ; "R. C. de la C. 356" -> RCC0356 ; el sustitutivo se busca por el primer número
    m = re.search(r"(R\. C\. )?(?:P\. )?(del S\.|de la C\.) (\d+)", code)
    pre = ("RC" if m.group(1) else "P") + ("S" if m.group(2) == "del S." else "C")
    return f"{pre}{int(m.group(3)):04d}"


def text(s):
    s = re.sub(r"<script.*?</script>", " ", s, flags=re.S)
    s = re.sub(r'<a [^>]*href="(/SutraFilesGen/[^"]+)"[^>]*>', lambda m: " [[DOC " + m.group(1) + "]] ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return html.unescape(re.sub(r"\s+", " ", s))


def documentos(mid, intentos=3):
    """Eventos con documento: [{fecha, evento, ruta, detalle}] tal como los lista SUTRA."""
    for _ in range(intentos):
        t = text(get(f"{BASE}/medidas/{mid}"))
        if "Fecha:" in t[t.rfind("Trámites"):]:
            break
    return t, docs_de(t)


def docs_de(t, largo=110):
    """Eventos con documento del texto de una ficha (text(html)): [{fecha, evento, ruta, detalle}].
    largo: cuántos caracteres del final del nombre se guardan (el nombre de una comisión puede ser largo)."""
    body = t[t.rfind("Trámites"):]
    partes = re.split(r" Fecha: (\d{2}/\d{2}/\d{4})", body)
    docs = []
    # partes = [antes, fecha1, despues1, fecha2, despues2, ...]; el nombre del evento k es la cola de la parte anterior
    for k in range(1, len(partes), 2):
        prev, fecha, despues = partes[k - 1], partes[k], partes[k + 1] if k + 1 < len(partes) else ""
        cola = re.split(r"\.pdf|\.docx?|\b[AP]M\b|Ordinarias|Extraordinarias|Votos [^:]+: \d+|Fecha de Radicación: \S+", prev)[-1]
        evento = re.sub(r"^.*Documentos \(\d+\) ", "", cola).strip()[-largo:]
        if evento.endswith("Radicado") and k == 1:
            evento = "Radicado"  # el primer evento; delante aparece el estado de la medida (p. ej. «Ley 222-2026»)
        m = re.search(r"^(.*?)\[\[DOC ([^\]]+)\]\]", despues)
        if not m:
            continue
        detalle = re.findall(r"Votos [^:]+: \d+", despues[:400])
        docs.append({"fecha": fecha, "evento": evento, "ruta": m.group(2), "detalle": detalle})
    return docs


TIPOS = [  # (patrón del evento en SUTRA, tipo, título en inglés)
    (r"^Radicado$|Sustitutivo radicado", "filed_text", "Bill as filed"),
    (r"Informe|Entirillado", "committee_report", "Committee report"),
    (r"Texto de Aprobación Final", "final_text", "Final text sent to the other chamber"),
    (r"enrolado", "enrolled", "Enrolled text"),
    (r"^Ley |^Res\. Conj\.", "law", "Signed law"),
    (r"Veto", "veto", "Governor's veto"),
    (r"Senado|Cámara|concurre|reconsider", "vote", "Final vote record"),
]


def tipo(evento):
    for pat, t, en in TIPOS:
        if re.search(pat, evento):
            return t, en
    return "other", "Document"


def camara_voto(evento, origen):
    if re.search(r"Senado", evento): return "senate"
    if re.search(r"Cámara", evento): return "house"
    if re.search(r"concurre|reconsider", evento): return origen  # el cuerpo de origen
    return None


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()[:60]


def descargar(url):
    req = urllib.request.Request(urllib.parse.quote(url, safe=":/?=&%"), headers={"User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)"})
    with urllib.request.urlopen(req, timeout=120) as r:
        b = r.read()
    if not b.startswith(b"%PDF"):
        raise ValueError("no es un PDF: " + url)
    return b


def ps1(mid):
    """La ficha /medidas/ de P. del S. 1 no carga completa: se usa la de leyes aprobadas."""
    t = text(get(f"{BASE}/prontuarios/leyes-aprobadas/{mid}"))
    docs = []
    for m in re.finditer(r"(\d{2}/\d{2}/\d{4}) \[\[DOC ([^\]]+\.pdf)\]\] (.+?)(?= \d{2}/\d{2}/\d{4} | Ley Núm\.|$)", t):
        ev = m.group(3).strip()
        docs.append({"fecha": m.group(1), "evento": "Ley 14-2025" if m.group(2).endswith("0014s0001.pdf") else ev, "ruta": m.group(2), "detalle": []})
    return docs


def manifiesto(medidas):
    out = []
    for med in medidas:
        origen = "senate" if "del S." in med["codigo"] else "house"
        for d in med["docs"]:
            if not d["ruta"].lower().endswith(".pdf"):
                continue
            url = BASE + d["ruta"]
            b = descargar(url)
            t, en = tipo(d["evento"])
            mm, dd, yy = d["fecha"].split("/")
            nombre = d["ruta"].split("/")[-1]
            votos = {k: int(v) for k, v in (re.match(r"Votos (a favor|en contra|abstenidos|ausentes): (\d+)", x).groups() for x in d["detalle"])}
            out.append({
                "medida": med["codigo"], "sutra_id": med["id"], "ficha": med["url"],
                "fecha": f"{yy}-{mm}-{dd}", "evento": d["evento"], "tipo": t, "titulo_en": en,
                "camara": camara_voto(d["evento"], origen) if t == "vote" else None,
                "votos": {"si": votos.get("a favor"), "no": votos.get("en contra"), "abstenidos": votos.get("abstenidos"), "ausentes": votos.get("ausentes")} if votos else None,
                "url": url, "archivo": nombre,
                "ruta": f"medidas/{med['id']}/{yy}{mm}{dd}-{slug(nombre[:-4])}.pdf",
                "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b),
            })
            print(f"  ✓ {med['codigo'][:22]:22} {t:16} {len(b):>9,} {nombre}")
    return out


def actas_senado():
    """Actas del Senado citadas por la página (data/data.js, senVotes[].u)."""
    import subprocess
    root = Path(__file__).resolve().parent.parent
    lista = json.loads(subprocess.check_output(["node", "-e",
        'global.window={};require("./data/data.js");console.log(JSON.stringify(window.PR_DATA.senVotes.list.map(v=>({m:v.m,d:v.d,u:v.u}))))'], cwd=root))
    out = []
    for v in lista:
        b = descargar(v["u"])
        nombre = v["u"].split("/")[-1]
        y, mo, d = v["d"].split("-")
        out.append({"medida": v["m"], "sutra_id": None, "ficha": None, "fecha": v["d"], "evento": "Acta de la sesión del Senado",
                    "tipo": "session_record", "titulo_en": "Senate session record", "camara": "senate", "votos": None,
                    "url": v["u"], "archivo": nombre, "ruta": f"actas/senado/{y}{mo}{d}-{slug(nombre[:-4])}.pdf",
                    "sha256": hashlib.sha256(b).hexdigest(), "bytes": len(b)})
        print(f"  ✓ {v['m'][:22]:22} session_record   {len(b):>9,} {nombre}")
    return out


def main():
    out = []
    for code in MEDIDAS:
        num = sutra_num(code)
        ids = sorted(set(re.findall(r'href="/medidas/(\d+)"', get(f"{BASE}/medidas?num_medida={num}"))), key=int)
        elegido = None
        for mid in reversed(ids):  # la más reciente primero
            t, docs = documentos(mid)
            cu = re.search(r"Cuatrienio: (\d{4})-(\d{4})", t)
            year = int(cu.group(1)) if cu else None
            if year and year >= 2025:
                elegido = {"codigo": code, "sutra": num, "id": int(mid), "url": f"{BASE}/medidas/{mid}", "radicada": year, "docs": docs}
                break
        if elegido and not elegido["docs"] and code == "P. del S. 1":
            elegido["docs"] = ps1(elegido["id"])
        if not elegido:
            print(f"✗ {code} ({num}): no se halló la medida del cuatrienio 2025-2028 entre {ids}")
            continue
        pdfs = [d for d in elegido["docs"] if d["ruta"].lower().endswith(".pdf")]
        print(f"✓ {code} → {elegido['url']} ({len(pdfs)} PDF de {len(elegido['docs'])} documentos)")
        for d in pdfs:
            print(f"    {d['fecha']:10} {d['evento'][-60:]:60} {d['ruta'].split('/')[-1][:40]:40} {' '.join(x.split(':')[1].strip() for x in d['detalle'])}")
        out.append(elegido)
    if "--manifiesto" in sys.argv:
        man = manifiesto(out) + actas_senado()
        rutas = [x["ruta"] for x in man]
        assert len(set(rutas)) == len(rutas), "rutas repetidas"
        dest = Path(__file__).resolve().parent.parent / "data/fuentes/documentos-medidas-2025.json"
        dest.write_text(json.dumps({"fuente": "SUTRA, Oficina de Servicios Legislativos", "consultado": __import__("datetime").date.today().isoformat(),
                                    "documentos": man}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"{len(man)} documentos, {sum(x['bytes'] for x in man):,} bytes → {dest.name}")


if __name__ == "__main__":
    main()
