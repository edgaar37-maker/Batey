// «Informes recientes» y «Próximos informes» de Economía, y los proyectos que cambiarían los tramos contributivos
// (data/economia-novedades.json). No consulta ninguna fuente: lee lo que ya guardaron los lectores en data/fuentes/.
//
//   node scripts/economia-novedades.mjs
//
// Informes: el archivo más nuevo de cada informe de economía, trabajo o construcción que el Instituto de Estadísticas
// subió en los últimos 45 días. El día sale del id del archivo en su servidor y el periodo, del nombre del archivo; si
// el nombre no lo dice o es de hace más de 15 meses (archivo histórico), no sale. De la Junta, solo planes,
// presupuestos e informes (no cartas ni comunicados). Próximos: calendario oficial del Instituto, 30 días.
// Corre en actualizar-fuentes.yml, junto a novedades.mjs.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const F = new URL("../data/fuentes/", import.meta.url), leer = (f) => JSON.parse(readFileSync(new URL(f, F), "utf8"));
const hoy = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10), dia = (n) => new Date(Date.parse(hoy) + n * 864e5).toISOString().slice(0, 10);
const desde = dia(-45), hasta = dia(30), viejo = dia(-456).slice(0, 7);
const TEMAS = { "Economía y Finanzas": "eco", "Trabajo": "tra", "Vivienda y Construcción": "con" };
const R = leer("repertorio-fuentes.json"), A = leer("estadisticas-archivos.json").productos, agencia = new Map(R.agencias.map((a) => [a.id, a.nombre]));

const subida = (u) => { const m = /\/([0-9a-f]{8})[0-9a-f]{16}_/.exec(u); return m ? new Date(parseInt(m[1], 16) * 1000 - 4 * 3600e3).toISOString().slice(0, 10) : null; };
// 2026-11 · 2026-T1 · 2026
function periodo(n) {
  let m = /(20\d\d)[-_]?Q([1-4])/i.exec(n); if (m) return { p: `${m[1]}-T${m[2]}`, ym: `${m[1]}-${String(m[2] * 3).padStart(2, "0")}` };
  m = /(20\d\d)-(0[1-9]|1[0-2])(?!\d)/.exec(n); if (m) return { p: `${m[1]}-${m[2]}`, ym: `${m[1]}-${m[2]}` };
  m = /^(20\d\d)\.\w+$/.exec(n); return m ? { p: m[1], ym: m[1] + "-12" } : null;
}
const items = [];
for (const p of R.productos) {
  const t = TEMAS[p.categoria]; if (!t || !A[p.id]) continue;
  const L = A[p.id].archivos.filter((x) => x.sha256).map((x) => ({ ...x, s: subida(x.url), per: periodo(x.archivo) })).filter((x) => x.s >= desde && x.s <= hoy && x.per && x.per.ym >= viejo);
  if (!L.length) continue;
  L.sort((a, b) => b.per.ym.localeCompare(a.per.ym) || (b.formato === "pdf") - (a.formato === "pdf") || b.s.localeCompare(a.s));
  const x = L[0];
  items.push({ f: x.s, t, id: p.id, n: p.titulo.replace(/\s*\([^()]*[A-Za-z]{4,} [^()]*\)$/, ""), p: x.per.p, a: agencia.get(p.agencia) || null, u: x.url, ...(x.formato === "pdf" ? { ruta: x.ruta, archivo: x.archivo, sha256: x.sha256, bytes: x.bytes } : {}) });
}
const copias = new Map(leer("documentos-jsf.json").documentos.filter((d) => d.lista === "biblioteca").map((d) => [d.registro, d]));
for (const r of leer("jsf-documentos.json").biblioteca) {
  if (r.retirado || !r.titulo_es || !(r.fecha >= desde && r.fecha <= hoy) || !/^(Planes Fiscales|Presupuesto|Otros$|JSAF Reportes)/.test(r.tipo_es || "")) continue;
  const c = copias.get(r.id) || {};
  items.push({ f: r.fecha, t: "jsf", n: r.titulo_es.replace(/^(JSAF|JSF)\s*[-–]\s*/, "").replace(/^(Informe|Documento de política pública)\s*[-–]\s*/, ""), a: null, u: r.url, ...(/\.pdf$/i.test(c.ruta || "") ? { ruta: c.ruta, archivo: c.archivo, sha256: c.sha256, bytes: c.bytes } : {}) });
}
items.sort((a, b) => b.f.localeCompare(a.f) || a.n.localeCompare(b.n, "es"));

// Nombre corto en español de las series que el calendario trae en inglés
const ES = { "Puerto Rico Commonwealth population and demographic components of population change; Voting-age (18+) Population Estimates": "Estimado de población", "Puerto Rico Commonwealth population by age and sex": "Población por edad y sexo", "Puerto Rico municipio population": "Población por municipio", "Puerto Rico municipio population by age and sex": "Población por municipio, edad y sexo",
  "Puerto Rico Community Survey 1 year estimates": "Encuesta de la comunidad, un año", "Puerto Rico Community Survey 5 years estimates": "Encuesta de la comunidad, cinco años", "Puerto Rico Community Survey 5-Year Estimates": "Encuesta de la comunidad, cinco años", "Purchasing Managers Index for Manufacturing": "Índice de gerentes de compras de manufactura (PMI)", "State Employment and Unemployment": "Empleo y desempleo por estado",
  "Quarterly Data Series on Business Employment Dynamics": "Dinámica del empleo en las empresas", "Quarterly House Price Index": "Índice de precios de vivienda", "Monthly Statistics Report": "Estadísticas mensuales de turismo", "Informe del Origen de los Registros Hoteleros": "Registros hoteleros", "Indice de precios al consumidor": "Índice de Precios al Consumidor" };
const FUERA = /Policía|Salud|Corrección/, MES = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const per = (s) => { let m = /^([A-Z][a-z]{2})-(\d\d)$/.exec(s); if (m && MES[m[1].toLowerCase()]) return `20${m[2]}-${String(MES[m[1].toLowerCase()]).padStart(2, "0")}`; m = /^(20\d\d) T([1-4])$/.exec(s); return m ? `${m[1]}-T${m[2]}` : /^20\d\d([-–]20\d\d)?$/.test(s) ? s.replace("-", "–") : null; };
const ficha = (serie) => (R.productos.find((p) => p.calendario?.series?.includes(serie)) || {}).id || null;
const proximos = [];
for (const f of readdirSync(F).filter((x) => /^estadisticas-calendario-20\d\d\.json$/.test(x)))
  for (const s of leer(f).series) if (!FUERA.test(s.entidad) && !/PUMS/.test(s.serie)) for (const [d, p] of s.fechas) if (d >= hoy && d <= hasta) proximos.push({ f: d, n: ES[s.serie] || s.serie, o: s.serie, a: s.entidad, p: per(p), id: ficha(s.serie) });
proximos.sort((a, b) => a.f.localeCompare(b.f) || a.n.localeCompare(b.n, "es"));

// Proyectos de este cuatrienio que enmiendan la sección de los tramos (1021.01 del Código de Rentas Internas), según su título oficial
const vistos = new Set(), enmiendas = [];
for (const m of [...leer("medidas-senado-2025.json").medidas, ...leer("medidas-camara-2025.json").medidas])
  if (/^P\. de/.test(m.medida) && /\b1021\.01\b/.test(m.titulo || "") && !vistos.has(m.medida)) { vistos.add(m.medida); enmiendas.push({ m: m.medida, u: m.ficha_medida, e: m.etapa, ley: m.ley || null }); }

writeFileSync(new URL("../data/economia-novedades.json", import.meta.url), JSON.stringify({ nota: "Lo arma scripts/economia-novedades.mjs con lo que ya guardaron los lectores de data/fuentes/. No editar a mano.", hoy, items, proximos, enmiendas }, null, 1) + "\n");
console.log(`economia-novedades.json: ${items.length} informes, ${proximos.length} próximos, ${enmiendas.length} proyectos sobre los tramos`);
