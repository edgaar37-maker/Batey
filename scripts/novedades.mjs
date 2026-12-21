// «Lo más reciente» de Gobierno: junta en un solo archivo pequeño (data/novedades.json) lo último que ya
// guardaron los lectores de las fuentes oficiales, para que la portada de Gobierno no tenga que bajar
// varios megabytes ni esperar a la base de datos. No consulta ninguna fuente: solo lee data/fuentes/*.json.
//
//   node scripts/novedades.mjs [--hoy AAAA-MM-DD] [--dias 45]
//
// Cada acontecimiento lleva su fecha oficial (firma, publicación, radicación, nominación, la que pone la Junta o la del evento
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
// Junta de Supervisión Fiscal (su biblioteca y sus listas públicas): cada documento de la biblioteca va solo, con su
// título; los contratos revisados y los cambios de presupuesto, uno por día y lista con su cantidad (son decenas al
// mes y taparían lo demás); cada revisión de ley nueva, sola. La fecha es la que publica la Junta.
{
  const J = leer("jsf-documentos.json");
  // La Junta sube muchas cartas dos veces, en español y su traducción al inglés, en archivos distintos (y con
  // siglas distintas: OGP/OMB, NEPR/PREB). En el feed, cada documento solo en inglés se empareja con uno solo en
  // español del mismo día y tipo, y no sale aparte; el que no tiene pareja sí sale. Todos siguen en su buscador.
  // El tipo en inglés de uno solo en español sale de los documentos que traen los dos («Cartas» ↔ «Letters»)
  const tipoEn = new Map((J.biblioteca || []).filter((b) => b.tipo_es && b.tipo_en).map((b) => [b.tipo_es, b.tipo_en]));
  const clave = (b) => b.fecha + "|" + (b.tipo_en || tipoEn.get(b.tipo_es) || b.tipo_es), esSolo = new Map();
  for (const b of J.biblioteca || []) if (dentro(b.fecha) && b.titulo_es && !b.titulo_en) esSolo.set(clave(b), (esSolo.get(clave(b)) || 0) + 1);
  for (const b of J.biblioteca || []) {
    if (!dentro(b.fecha) || b.retirado) continue;
    if (!b.titulo_es && esSolo.get(clave(b)) > 0) { esSolo.set(clave(b), esSolo.get(clave(b)) - 1); continue; }
    const tit = b.titulo_es || b.titulo_en;
    out.push({ f: b.fecha, t: "jsf", g: "biblioteca", k: b.tipo_es || b.tipo_en, n: tit, q: tit, u: b.url });
  }
  for (const g of ["contratos", "presupuesto"]) {
    const dias = new Map();
    for (const r of J[g] || []) {
      if (!dentro(r.fecha) || r.retirado) continue;
      if (!dias.has(r.fecha)) dias.set(r.fecha, []);
      dias.get(r.fecha).push(r);
    }
    for (const [f, rs] of dias) {
      const ents = [...new Set(rs.map((r) => r.entidad).filter(Boolean))];
      out.push({ f, t: "jsf", g, c: rs.length, m: ents.slice(0, 3).join(" · ") + (ents.length > 3 ? ` +${ents.length - 3}` : "") });
    }
  }
  for (const l of J.leyes || []) {
    if (!dentro(l.fecha) || l.retirado) continue;
    out.push({ f: l.fecha, t: "jsf", g: "leyes", n: l.ley, d: l.impacto || l.estatus, q: l.ley, u: l.url });
  }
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
const orden = { ley: 0, oe: 1, nm: 2, rg: 3, oc: 4, jsf: 5, cal: 6 };
out.sort((a, b) => b.f.localeCompare(a.f) || orden[a.t] - orden[b.t] || String(b.n).localeCompare(String(a.n), "es", { numeric: true }));
for (const x of out) for (const k of Object.keys(x)) if (x[k] == null || x[k] === "") delete x[k];
const res = {
  nota: "Lo más reciente de las fuentes oficiales, armado por scripts/novedades.mjs con lo que ya guardaron los lectores de data/fuentes/. Cada acontecimiento lleva su enlace oficial (u).",
  hoy: HOY, desde: DESDE, hasta: HASTA, total: out.length, items: out
};
writeFileSync(new URL("../data/novedades.json", import.meta.url), JSON.stringify(res, null, 0).replace(/},{/g, "},\n{") + "\n");
console.log(`Novedades: ${out.length} acontecimientos del ${DESDE} al ${HASTA} → data/novedades.json`);
