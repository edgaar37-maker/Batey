// Ayudas compartidas por las pruebas de pantallas.
//
// Las pruebas corren SIN red externa (salvo datosFijos, abajo): solo se sirve la página local (dist/).
// Supabase, R2 y cualquier otro sitio quedan bloqueados, así que la app usa su
// respaldo (data/data.js) igual que cuando la base de datos no responde. Así las
// pruebas no dependen de que un servicio externo esté arriba ni de datos que cambian.
import { test as base, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const FIJOS = JSON.parse(readFileSync(new URL("./datos-fijos/supabase.json", import.meta.url), "utf8"));
// Respuestas de la función buscar (medidas y órdenes ejecutivas) para dos búsquedas, tal como
// las da la migración *_busqueda_texto.sql sobre los datos de las migraciones (PGlite).
const BUSQ = JSON.parse(readFileSync(new URL("./datos-fijos/busqueda.json", import.meta.url), "utf8"));
// Órdenes ejecutivas de la gobernadora, tal como las guarda el repositorio (data/fuentes/ordenes-ejecutivas.json)
const ORDENES_PDF = new Map(JSON.parse(readFileSync(new URL("../../data/fuentes/documentos-ordenes-ejecutivas.json", import.meta.url), "utf8")).documentos.map((d) => [d.numero, d]));
const ORDENES = JSON.parse(readFileSync(new URL("../../data/fuentes/ordenes-ejecutivas.json", import.meta.url), "utf8")).ordenes
  .filter((o) => o.gobernante === "gonzalez").sort((a, b) => b.fecha.localeCompare(a.fecha) || b.numero.localeCompare(a.numero))
  .map((o, i, _, d = ORDENES_PDF.get(o.numero) || {}) => ({ id: i + 1, number: o.numero, title: o.titulo, signed_on: o.fecha, status: o.estatus, governor_id: o.gobernante, storage_path: d.ruta || null, file_name: d.archivo || null, sha256: d.sha256 || null, bytes: d.bytes || null, sources: { url: o.url } }));
const PDF = readFileSync(new URL("./datos-fijos/documento.pdf", import.meta.url));
const json = (cuerpo) => ({ status: 200, contentType: "application/json", body: JSON.stringify(cuerpo) });
// Copia nueva de las leyes fijas, para la prueba que necesita cambiarles algo
export const leyesFijas = () => structuredClone(FIJOS.leyes);
// Leyes de 2017 a 2020 inventadas para las pruebas (tabla past_laws): 60, para probar «Ver más». La 60-2019 es Word y la 59, sin documento.
const PASADAS = Array.from({ length: 60 }, (_, i) => 60 - i).map((n) => ({ sutra_id: 1000 + n, law_number: n + "-2019", measure_code: "P. de la C. " + (n + 100), title_es: `Para enmendar la Ley 81-1912, conocida como "Ley de Prueba ${n}", a los fines de probar la lista; y para otros fines relacionados.`,
  signed_on: "2019-07-01", nature: ["enmienda"], nature_pending: false, subject: n > 58 ? 3 : null, doc_path: n === 59 ? null : `leyes/2019/0${n}-${1000 + n}.${n === 60 ? "doc" : "pdf"}`, doc_url: "https://sutra.oslpr.org/x.pdf", doc_file: "x.pdf", doc_bytes: 1000,
  votes: [{ f: "2019-06-20", t: "Aprobado por Cámara en Votación Final, 46-00-00", u: "https://sutra.oslpr.org/v.pdf" }], notes: null }));
function pasadas(url) {
  const q = (k) => (url.searchParams.get(k) || "");
  let f = url.searchParams.getAll("signed_on").every((x) => x.startsWith("gte.") ? "2019-07-01" >= x.slice(4) : "2019-07-01" < x.slice(3)) ? PASADAS : [];
  if (q("law_number")) f = f.filter((l) => "eq." + l.law_number === q("law_number"));
  if (q("subject")) f = f.filter((l) => "eq." + l.subject === q("subject"));
  for (const [, w] of q("and").matchAll(/ilike\.\*([^*]+)\*/g)) f = f.filter((l) => (l.law_number.replace("-", " ") + " " + l.title_es).toLowerCase().includes(w));
  const o = +q("offset");
  return { status: 200, contentType: "application/json", headers: { "Content-Range": `${o}-${o}/${f.length}`, "Access-Control-Expose-Headers": "Content-Range", "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(f.slice(o, o + +q("limit"))) };
}
const enRango = (f, qs) => qs.every((x) => x.startsWith("lt.") ? f < x.slice(3) : f >= x.replace(/^gte\./, ""));
const sinLey = ({ _ley, ...r }) => r;

// Supabase falso: responde con la copia fija (datos-fijos/supabase.json) solo las consultas
// de las pantallas que viven de la base (leyes, votaciones, calendario). Lo demás responde
// 503, como una base caída, y la app usa su respaldo igual que en las otras pruebas.
function supabaseFalso(url) {
  const tabla = url.pathname.replace("/rest/v1/", "");
  const q = (k) => url.searchParams.getAll(k);
  if (tabla === "measures" && q("law_number")[0] === "not.is.null") return json(FIJOS.leyes);
  if (tabla === "measures" && q("veto_on")[0] === "not.is.null") return json([]);
  if (tabla === "roll_calls") {
    const code = (q("measures.code")[0] || "").replace(/^eq\./, "");
    if (code && !code.startsWith("in.")) return json((FIJOS.votaciones[code] || []).map(sinLey));
    const camara = (q("chamber")[0] || "").replace(/^eq\./, "");
    if (camara) {
      const filas = Object.values(FIJOS.votaciones).flat().filter((r) => r.chamber === camara)
        .map((r) => ({ ...sinLey(r), measures: r._ley, roll_call_votes: [{ count: r.roll_call_votes.length }] }))
        .sort((a, b) => b.voted_on.localeCompare(a.voted_on) || b.id - a.id);
      return json(url.searchParams.get("offset") === "0" ? filas : []);
    }
  }
  if (tabla === "executive_orders" && q("governor_id")[0] === "in.(gonzalez)") return json(url.searchParams.get("offset") === "0" ? ORDENES : []);
  if (tabla === "past_laws") return pasadas(url);
  if (tabla === "rpc/past_laws_facets") { const n = url.searchParams.get("desde") === "2017-01-02" ? 60 : 0; return json({ total: n, pending: 0, nature: n ? { enmienda: n } : {}, subject: n ? { 3: 2 } : {} }); }
  if (tabla === "rpc/buscar") return json(BUSQ[url.searchParams.get("q")] || []);
  if (tabla === "roll_call_votes") return json(FIJOS.votosDe[(q("people.full_name")[0] || "").replace(/^eq\./, "")] || []);
  if (tabla === "legislative_events") return json(FIJOS.calendario.eventos.filter((e) => enRango(e.starts_on, q("starts_on"))));
  if (tabla === "session_documents") return json(FIJOS.calendario.documentos.filter((d) => enRango(d.session_on, q("session_on"))));
  return { status: 503, contentType: "application/json", body: '{"message":"sin copia fija en las pruebas"}' };
}

export const test = base.extend({
  // Con datosFijos, Supabase responde con la copia fija, los PDF de R2 con un PDF de prueba y
  // el reloj queda en la fecha de esa copia (FIJOS.hoy), para que el calendario no cambie.
  datosFijos: [false, { option: true }],
  // Errores de JavaScript de la página durante la prueba
  errores: async ({ page }, use) => {
    const errores = [];
    page.on("pageerror", (e) => errores.push(e.stack || e.message));
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const t = m.text();
      // Recursos externos bloqueados a propósito (ver arriba)
      if (/Failed to load resource|ERR_FAILED|Failed to fetch|NetworkError/i.test(t)) return;
      errores.push("console.error: " + t);
    });
    await use(errores);
    expect(errores, "La página lanzó errores de JavaScript").toEqual([]);
  },
  page: async ({ page, datosFijos }, use) => {
    if (datosFijos) await page.clock.setFixedTime(new Date(FIJOS.hoy + "T12:00:00-04:00"));
    await page.route("**/*", (ruta) => {
      const u = new URL(ruta.request().url());
      if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return ruta.continue();
      if (datosFijos && u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/rest/v1/")) return ruta.fulfill(supabaseFalso(u));
      if (datosFijos && u.hostname.endsWith(".r2.dev") && u.pathname.endsWith(".pdf")) return ruta.fulfill({ status: 200, contentType: "application/pdf", body: PDF });
      return ruta.abort();
    });
    await use(page);
  }
});

export { expect };

// Abre la app en una dirección (#gobierno, #estructura/fuentes…) y espera a que arranque
export async function abrir(page, hash = "") {
  await page.goto("/" + hash);
  await expect(page.locator(".tabbar")).toBeVisible();
  // La app termina de arrancar cuando pinta Gobierno (sección de elecciones)
  await expect(page.locator("#elec")).not.toBeEmpty();
}

// Ficha a pantalla completa abierta (senador, representante, gobernante, comisionado)
export function ficha(page) {
  return page.locator(".sen:not([hidden])");
}

// Página «Fuentes» (el librito de arriba): va en el cuerpo de la app, no encima
export function fuentes(page) {
  return page.locator("#fuentes:not([hidden])");
}
