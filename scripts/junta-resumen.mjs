// Resumen de la Junta de Supervisión Fiscal para la pestaña Economía y la ficha de la Junta (data/junta-resumen.json).
// Un archivo pequeño, para no bajar la biblioteca completa (varios megabytes) ni esperar a la base de datos.
// No consulta ninguna fuente: solo cuenta lo que ya guardó scripts/jsf_documentos.py en data/fuentes/.
//
//   node scripts/junta-resumen.mjs
//
// Cada estatus se cuenta tal como lo publica la Junta; uno nuevo que no esté en la tabla va a «otros».
// Corre en actualizar-fuentes.yml, junto a novedades.mjs.
import { readFileSync, writeFileSync } from "node:fs";

const leer = (f) => JSON.parse(readFileSync(new URL("../data/fuentes/" + f, import.meta.url), "utf8"));
const J = leer("jsf-documentos.json");
const copias = new Map(leer("documentos-jsf.json").documentos.filter((d) => d.lista === "biblioteca").map((d) => [d.registro, d]));

// Estatus literal de la Junta → grupo que muestra la gráfica
const GRUPO = {
  "Approved": "aprobado", "Approved with Observations": "observaciones", "Partially Approved": "parte", "Approved, Contingent": "condiciones",
  "Denied": "denegado", "Rejected": "denegado", "Withdrawn": "retirado", "Closed without Answers": "retirado", "Closed Without Answer": "retirado"
};
const contar = (filas) => {
  const e = {};
  for (const r of filas) { const g = GRUPO[r.estatus] || "otros"; e[g] = (e[g] || 0) + 1; }
  return { total: filas.length, estados: e };
};
const vivos = (l) => J[l].filter((r) => !r.retirado);
const max = (a) => a.filter(Boolean).sort().pop();

const af = max(vivos("presupuesto").map((r) => r.ano_fiscal)), anio = (max(vivos("contratos").map((r) => r.fecha)) || "").slice(0, 4);
const biblioteca = vivos("biblioteca").filter((r) => r.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha));
const doc = (r) => {
  if (!r) return null;
  const c = copias.get(r.id) || {};
  return { fecha: r.fecha, es: r.titulo_es || null, en: r.titulo_en || null, tipo_es: r.tipo_es || null, tipo_en: r.tipo_en || null, u: r.url, ruta: c.ruta || null, archivo: c.archivo || null, bytes: c.bytes || null };
};
// El plan fiscal certificado más reciente del gobierno central (no el de una corporación pública)
const plan = (k, tipo, re) => doc(biblioteca.find((r) => r["tipo_" + k] === tipo && re.test(r["titulo_" + k] || "")));

const out = {
  consultado: J.consultado.slice(0, 10),
  totales: Object.fromEntries(["biblioteca", "presupuesto", "contratos", "leyes"].map((l) => [l, vivos(l).length])),
  presupuesto: { af: af.replace(/^FY\s*/, ""), ...contar(vivos("presupuesto").filter((r) => r.ano_fiscal === af)) },
  contratos: { anio, ...contar(vivos("contratos").filter((r) => (r.fecha || "").startsWith(anio))) },
  plan: { es: plan("es", "Planes Fiscales", /certificado.*gobierno de puerto rico|gobierno de puerto rico.*certificado/i), en: plan("en", "Fiscal Plans", /certified.*commonwealth|commonwealth.*certified/i) },
  recientes: { es: biblioteca.filter((r) => r.titulo_es).slice(0, 3).map(doc), en: biblioteca.filter((r) => r.titulo_en).slice(0, 3).map(doc) }
};
writeFileSync(new URL("../data/junta-resumen.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`junta-resumen.json: ${out.presupuesto.total} cambios de presupuesto (AF${out.presupuesto.af}), ${out.contratos.total} contratos (${anio}), plan fiscal del ${out.plan.es && out.plan.es.fecha}`);
