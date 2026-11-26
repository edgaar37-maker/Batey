#!/usr/bin/env python3
"""Limpia el listado de leyes de SUTRA y genera la migración de datos.

Uso:
  python3 scripts/leyes_sutra.py <crudo.json>

Entrada: el JSON recopilado del listado público de SUTRA
(https://sutra.oslpr.org/prontuarios/leyes-aprobadas).
Salidas:
  data/fuentes/leyes-2025-2028-sutra.json  (datos limpios, con su fuente)
  supabase/migrations/20261126000000_leyes_2025_2028.sql
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIGRATION = ROOT / "supabase/migrations/20261126000000_leyes_2025_2028.sql"
OUT_JSON = ROOT / "data/fuentes/leyes-2025-2028-sutra.json"


def iso(mdy):
    if not mdy:
        return None
    m, d, y = mdy.split("/")
    return f"{y}-{m}-{d}"


def code(medida):
    # PC0267 -> "P. de la C. 267"; PS0012 -> "P. del S. 12"
    m = re.fullmatch(r"(PC|PS)(\d{4})", medida)
    assert m, medida
    n = int(m.group(2))
    return (f"P. de la C. {n}", "house") if m.group(1) == "PC" else (f"P. del S. {n}", "senate")


def q(s):
    return "null" if s is None else "'" + s.replace("'", "''") + "'"


def main(src):
    raw = json.loads(Path(src).read_text(encoding="utf-8"))
    leyes = []
    for l in raw["leyes"]:
        t = l["titulo"].strip()
        # El listado muestra «Para» separado del resto del título; se restituye.
        if not t.lower().startswith("para "):
            t = "Para " + t
        c, origin = code(l["medida"])
        leyes.append({
            "ley": l["ley"],
            "medida": c,
            "medida_sutra": l["medida"],
            "camara_origen": origin,
            "firma": iso(l["firma"]),
            "efectividad": iso(l["efectividad"]),
            "titulo": t,
            "tema": l["tema"] or None,
            "subtema": l["subtema"] or None,
            "ficha": raw["ficha_base"] + str(l["sid"]),
        })
    leyes.sort(key=lambda x: (int(x["ley"].split("-")[1]), int(x["ley"].split("-")[0])))

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps({
        "fuente": raw["fuente"],
        "listado": raw["listado"],
        "cuatrienio": raw["cuatrienio"],
        "consultado": raw["consultado"],
        "total": len(leyes),
        "nota": "Fechas en formato ISO (AAAA-MM-DD) convertidas del formato MM/DD/AAAA de SUTRA. "
                "Se restituyó la palabra inicial «Para» de cada título.",
        "leyes": leyes,
    }, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    accessed = raw["consultado"][:10]
    rows_src, rows_m = [], []
    for l in leyes:
        rows_src.append(
            f"({q(l['ficha'])}, {q('Ley ' + l['ley'] + ' (' + l['medida'] + ') — SUTRA')}, {q(l['firma'])}::date)")
        n = l["ley"]
        rows_m.append(
            f"({q(l['medida'])}, {q(l['camara_origen'])}, {q(l['titulo'])}, {q('Ley ' + n)}, {q('Law ' + n)}, "
            f"{q(n)}, {q(l['ficha'])}, {q(l['firma'])}::date, {q(l['efectividad'])}::date, {q(l['tema'])}, {q(l['subtema'])})")

    sql = f"""-- Leyes aprobadas del cuatrienio 2025-2028 (415), según SUTRA.
-- Generado por scripts/leyes_sutra.py a partir de data/fuentes/leyes-2025-2028-sutra.json.
-- No editar a mano: regenerar con el script. Fuente consultada el {accessed}.

-- Campos que SUTRA ofrece y el modelo aún no tenía.
alter table public.measures
  add column signed_on    date,
  add column effective_on date,
  add column topic_es     text,
  add column subtopic_es  text;

-- Aún no hay traducción oficial al inglés: la interfaz usa el título en español.
alter table public.measures alter column title_en drop not null;

with src (url, title, published_on) as (values
  {(","+chr(10)+"  ").join(rows_src)}
)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on, created_by)
select 'official', title, 'Oficina de Servicios Legislativos — SUTRA', url, published_on, date '{accessed}', null
from src;

with m (code, origin, title_es, status_es, status_en, law_number, url, signed_on, effective_on, topic_es, subtopic_es) as (values
  {(","+chr(10)+"  ").join(rows_m)}
)
insert into public.measures (code, origin, title_es, title_en, status_es, status_en, law_number,
                             source_id, source_locator, signed_on, effective_on, topic_es, subtopic_es)
select m.code, m.origin, m.title_es, null, m.status_es, m.status_en, m.law_number,
       s.id, 'Ficha de la ley en SUTRA', m.signed_on, m.effective_on, m.topic_es, m.subtopic_es
from m join public.sources s on s.url = m.url and s.publisher = 'Oficina de Servicios Legislativos — SUTRA'
-- Algunas leyes ya estaban cargadas como medidas con votación (20261125230100):
-- se completan con la ficha oficial de SUTRA en vez de duplicarlas.
on conflict (code) do update set
  origin = excluded.origin, title_es = excluded.title_es, title_en = excluded.title_en,
  status_es = excluded.status_es, status_en = excluded.status_en, law_number = excluded.law_number,
  source_id = excluded.source_id, source_locator = excluded.source_locator,
  signed_on = excluded.signed_on, effective_on = excluded.effective_on,
  topic_es = excluded.topic_es, subtopic_es = excluded.subtopic_es;
"""
    MIGRATION.write_text(sql, encoding="utf-8")
    print(f"{len(leyes)} leyes → {OUT_JSON.relative_to(ROOT)} y {MIGRATION.relative_to(ROOT)}")


if __name__ == "__main__":
    main(sys.argv[1])
