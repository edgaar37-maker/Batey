// Genera la migración de datos de los nombramientos (tablas appointments, appointment_events y
// appointment_documents) a partir de data/fuentes/nombramientos-2025.json y
// documentos-nombramientos-2025.json (los produce scripts/sutra_nombramientos.py).
// Cada nombramiento se inserta o se pone al día (por su número de SUTRA) y sus eventos se reemplazan
// por los de SUTRA; un PDF ya cargado (misma ruta en R2) no se vuelve a insertar.
// Uso: node scripts/generar-nombramientos.mjs <nombramientos.json> <documentos.json | -> <migración.sql>
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [SRC = "data/fuentes/nombramientos-2025.json", DOCS = "data/fuentes/documentos-nombramientos-2025.json", OUT] = process.argv.slice(2);
if (!OUT) throw new Error("Uso: node scripts/generar-nombramientos.mjs <nombramientos.json> <documentos.json | -> <migración.sql>");
const N = JSON.parse(readFileSync(resolve(root, SRC), "utf8"));
const D = DOCS === "-" ? { documentos: [] } : JSON.parse(readFileSync(resolve(root, DOCS), "utf8"));
const q = (v) => v == null ? "null" : typeof v === "number" ? String(v) : Array.isArray(v) ? (v.length ? "array[" + v.map(q).join(", ") + "]::text[]" : "null") : "'" + String(v).replace(/'/g, "''") + "'";
// sources.title admite hasta 300 caracteres
const corto = (t) => t.length > 300 ? t.slice(0, 299) + "…" : t;
const rows = (a, f) => a.map((x) => "  (" + f(x).map(q).join(", ") + ")").join(",\n");
const ESTADO = { en_tramite: "in_process", confirmado: "confirmed", rechazado: "rejected", retirado: "withdrawn", expirado: "expired" };
// Los votos van con ::int: si ninguno de los nombramientos de la migración tiene votación, la columna
// de valores es toda null y Postgres la toma como text (falló la revisión diaria del 11 dic. 2026).
// Gobernante de cada cuatrienio (id de D.governors en data/data.js)
const GOB = { "2025-2028": "gonzalez" };
const gob = GOB[N.cuatrienio];
if (!gob) throw new Error("Sin gobernante para el cuatrienio " + N.cuatrienio);
const accedido = (N.consultado || "").slice(0, 10);
const noms = N.nombramientos;
const docs = D.documentos;
const v = (n, c, k) => n.votos?.[c]?.[k] ?? null;

let sql = `-- =====================================================================
-- Borinquen · Nombramientos del gobernador (SUTRA, cuatrienio ${N.cuatrienio})
--
-- ARCHIVO GENERADO por scripts/generar-nombramientos.mjs a partir de
-- ${SRC} (${noms.length} nombramientos, consultado el ${accedido})
-- y ${DOCS === "-" ? "ningún inventario de PDF" : DOCS} (${docs.length} PDF con huella).
-- No editar a mano.
-- =====================================================================
`;
if (noms.length) sql += `
-- Fuente: la ficha de cada nombramiento en SUTRA
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, ${q(accedido)}::date
from (values
${rows(noms, (n) => [corto(`Nombramiento ${n.codigo_sutra}: ${n.titulo} (SUTRA)`), n.ficha, n.radicada])}
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.appointments (sutra_id, code, term, governor_id, title, nominee, position, filed_on, status, status_es, status_on,
  last_event_es, last_event_on, senate_yes, senate_no, senate_abstained, senate_absent, senate_vote_on,
  house_yes, house_no, house_abstained, house_absent, house_vote_on, source_id)
select v.sutra_id, v.code, ${q(N.cuatrienio)}, ${q(gob)}, v.title, v.nominee, v.position, v.filed_on::date, v.status, v.status_es, v.status_on::date,
  v.last_event_es, v.last_event_on::date, v.sy::int, v.sn::int, v.sab::int, v.sau::int, v.son::date,
  v.hy::int, v.hn::int, v.hab::int, v.hau::int, v.hon::date,
  (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
${rows(noms, (n) => [n.sutra, n.codigo_sutra, n.titulo, n.nominado, n.cargo, n.radicada, ESTADO[n.estado], n.estado_evento, n.estado_fecha,
  n.ultimo_evento?.evento, n.ultimo_evento?.fecha,
  v(n, "senado", "a_favor"), v(n, "senado", "en_contra"), v(n, "senado", "abstenidos"), v(n, "senado", "ausentes"), v(n, "senado", "fecha"),
  v(n, "camara", "a_favor"), v(n, "camara", "en_contra"), v(n, "camara", "abstenidos"), v(n, "camara", "ausentes"), v(n, "camara", "fecha"), n.ficha])}
) v (sutra_id, code, title, nominee, position, filed_on, status, status_es, status_on, last_event_es, last_event_on,
     sy, sn, sab, sau, son, hy, hn, hab, hau, hon, url)
on conflict (sutra_id) do update set title = excluded.title, nominee = excluded.nominee, position = excluded.position,
  filed_on = excluded.filed_on, status = excluded.status, status_es = excluded.status_es, status_on = excluded.status_on,
  last_event_es = excluded.last_event_es, last_event_on = excluded.last_event_on,
  senate_yes = excluded.senate_yes, senate_no = excluded.senate_no, senate_abstained = excluded.senate_abstained,
  senate_absent = excluded.senate_absent, senate_vote_on = excluded.senate_vote_on,
  house_yes = excluded.house_yes, house_no = excluded.house_no, house_abstained = excluded.house_abstained,
  house_absent = excluded.house_absent, house_vote_on = excluded.house_vote_on;

-- Eventos del trámite: se reemplazan por los que SUTRA publica hoy
delete from public.appointment_events e using public.appointments a
where e.appointment_id = a.id and a.sutra_id in (${noms.map((n) => n.sutra).join(", ")});
insert into public.appointment_events (appointment_id, seq, event_es, event_on, detail)
select a.id, v.seq, v.event_es, v.event_on::date, v.detail::text[]
from (values
${rows(noms.flatMap((n) => n.eventos.map((e, i) => [n.sutra, i + 1, e.evento, e.fecha, e.detalle || []])), (r) => r)}
) v (sutra_id, seq, event_es, event_on, detail)
join public.appointments a on a.sutra_id = v.sutra_id;
`;
if (docs.length) sql += `
-- PDF del trámite: la URL oficial como fuente; la copia exacta va a R2 al fusionar (documentos.yml la verifica)
insert into public.sources (kind, title, publisher, url, published_on, accessed_on)
select 'official'::public.source_kind, v.title, 'Oficina de Servicios Legislativos — SUTRA', v.url, v.published_on::date, ${q((D.consultado || "").slice(0, 10))}::date
from (values
${rows(docs, (d) => [corto(`Nombramiento ${d.nombramiento}: ${d.evento} (SUTRA)`), d.url, d.fecha])}
) v (title, url, published_on)
where not exists (select 1 from public.sources s where s.url = v.url);

insert into public.appointment_documents (appointment_id, event_es, event_on, storage_path, file_name, sha256, bytes, source_id)
select a.id, v.event_es, v.event_on::date, v.storage_path, v.file_name, v.sha256, v.bytes,
  (select s.id from public.sources s where s.url = v.url order by s.id limit 1)
from (values
${rows(docs, (d) => [d.sutra_id, d.evento, d.fecha, d.ruta, d.archivo, d.sha256, d.bytes, d.url])}
) v (sutra_id, event_es, event_on, storage_path, file_name, sha256, bytes, url)
join public.appointments a on a.sutra_id = v.sutra_id
where not exists (select 1 from public.appointment_documents x where x.storage_path = v.storage_path);
`;
writeFileSync(resolve(root, OUT), sql);
console.log(`${OUT}: ${noms.length} nombramientos, ${noms.reduce((s, n) => s + n.eventos.length, 0)} eventos, ${docs.length} PDF`);
