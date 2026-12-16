// «Lo más reciente» de Gobierno: junta en un solo archivo pequeño (data/novedades.json) lo último que ya
// guardaron los lectores de las fuentes oficiales, para que la portada de Gobierno no tenga que bajar
// varios megabytes ni esperar a la base de datos. No consulta ninguna fuente: solo lee data/fuentes/*.json.
//
//   node scripts/novedades.mjs [--hoy AAAA-MM-DD] [--dias 45]
//
// Cada acontecimiento lleva su fecha oficial (firma, publicación, radicación, nominación o la del evento
// del calendario), el texto literal de la fuente y el enlace oficial (u). Lo que tiene fecha futura (vistas y
// sesiones ya anunciadas) también entra: la página lo muestra aparte, en «Próximo en el calendario».
// Corre en actualizar-fuentes.yml justo antes de generar la migración.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const hoyPR = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
const HOY = arg("--hoy", hoyPR()), DIAS = +arg("--dias", 45), ADELANTE = 30;
const masDias = (f, n) => new Date(Date.parse(f + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const DESDE = masDias(HOY, -DIAS), HASTA = masDias(HOY, ADELANTE);
const leer = (f) => JSON.parse(readFileSync(new URL("../data/fuentes/" + f, import.meta.url), "utf8"));
const dentro = (f) => f && f >= DESDE && f <= HOY;

// Quién gobernaba en cada fecha (para abrir su ficha desde un nombramiento): data/data.js
const require = createRequire(import.meta.url);
globalThis.window = globalThis.window || {};
require("../data/data.js");
const GOVS = window.PR_DATA.governors;
const govEn = (f) => (GOVS.find((g) => g.start <= f && (!g.end || g.end > f)) || {}).id || null;

const out = [];
// Leyes firmadas (SUTRA)
for (const l of leer("leyes-2025-2028-sutra.json").leyes) {
  if (!dentro(l.firma)) continue;
  out.push({ f: l.firma, t: "ley", n: "Ley " + l.ley, d: l.titulo, m: l.medida, ley: l.ley, u: l.ficha });
}
// Órdenes ejecutivas (Departamento de Estado)
for (const o of leer("ordenes-ejecutivas.json").ordenes) {
  if (!dentro(o.fecha)) continue;
  out.push({ f: o.fecha, t: "oe", n: o.numero, d: o.titulo.replace(/^ORDEN EJECUTIVA DE L[AO] GOBERNADOR[A]? DE PUERTO RICO,? HON\.? [^,]+,\s*/i, ""), gov: o.gobernante || govEn(o.fecha), u: o.url });
}
// Nombramientos: cada evento de su trámite en SUTRA (nominado, confirmado, retirado…)
for (const a of leer("nombramientos-2025.json").nombramientos) {
  for (const e of a.eventos || []) {
    if (!dentro(e.fecha)) continue;
    out.push({ f: e.fecha, t: "nm", k: e.evento, n: a.nominado || a.titulo, d: a.cargo || "", gov: govEn(a.radicada || e.fecha), u: a.ficha });
  }
}
// Reglamentos radicados (Registro de Reglamentos del Departamento de Estado)
for (const r of leer("reglamentos-estado.json").reglamentos) {
  if (!dentro(r.radicado) || r.estatus === "retirado") continue;
  out.push({ f: r.radicado, t: "rg", n: "Reglamento " + r.numero, d: r.titulo, m: r.agencia, q: r.numero, u: r.pdf });
}
// Informes del Contralor
for (const c of leer("contralor-informes.json").informes) {
  if (!dentro(c.publicado) || c.retirado) continue;
  out.push({ f: c.publicado, t: "oc", n: c.numero, d: c.titulo, m: c.titulo === c.entidad ? "" : c.entidad, q: c.numero, u: c.url });
}
// Calendario del Senado y de la Cámara (también lo anunciado para los próximos días)
for (const [f, ch] of [["calendario-senado.json", "senate"], ["calendario-camara.json", "house"]]) {
  for (const e of leer(f).eventos) {
    if (!e.fecha || e.fecha < DESDE || e.fecha > HASTA || e.estado === "retirado") continue;
    let com = e.comision || "";
    if (ch === "house" && com && !/^Comisi[oó]n/i.test(com)) com = "Comisión de " + com;
    const tit = String(e.titulo || "").replace(new RegExp("^" + (e.categoria || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ",\\s*"), "");
    out.push({ f: e.fecha, h: e.hora || null, t: "cal", ch, k: e.categoria || "", n: tit || e.categoria, d: com, u: e.url });
  }
}
const orden = { ley: 0, oe: 1, nm: 2, rg: 3, oc: 4, cal: 5 };
out.sort((a, b) => b.f.localeCompare(a.f) || orden[a.t] - orden[b.t] || String(b.n).localeCompare(String(a.n), "es", { numeric: true }));
for (const x of out) for (const k of Object.keys(x)) if (x[k] == null || x[k] === "") delete x[k];
const res = {
  nota: "Lo más reciente de las fuentes oficiales, armado por scripts/novedades.mjs con lo que ya guardaron los lectores de data/fuentes/. Cada acontecimiento lleva su enlace oficial (u).",
  hoy: HOY, desde: DESDE, hasta: HASTA, total: out.length, items: out
};
writeFileSync(new URL("../data/novedades.json", import.meta.url), JSON.stringify(res, null, 0).replace(/},{/g, "},\n{") + "\n");
console.log(`Novedades: ${out.length} acontecimientos del ${DESDE} al ${HASTA} → data/novedades.json`);
