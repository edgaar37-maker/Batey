// Copia exacta de cada PDF oficial del inventario data/fuentes/documentos-*.json en
// Cloudflare R2 (bucket «borinquen-documentos», público para lectura).
//
// Para cada documento: si la copia pública en R2 ya existe con el mismo tamaño, no hace
// nada; si no, obtiene el PDF (de la copia anterior en Supabase Storage si existe, o del
// original oficial), comprueba que su SHA-256 sea el del inventario (revisado en la PR)
// y lo sube. Nunca sube un archivo distinto al aprobado.
//
// Uso:
//   node scripts/sincronizar-documentos.mjs --verificar [--solo texto]  # solo descarga los originales y verifica huellas
//       (--solo: solo los documentos cuya ruta o URL contiene ese texto; vale en todos los modos)
//   R2_…=… node scripts/sincronizar-documentos.mjs             # sube a R2 lo que falte
//   node scripts/sincronizar-documentos.mjs --verificar-r2 [--turno D/M]  # descarga cada copia pública de R2 (o 1/M) y verifica su huella
//   R2_…=… SUPABASE_SECRET_KEY=… node scripts/sincronizar-documentos.mjs --borrar-supabase
//       # verifica cada copia en R2 y, solo si coincide, borra la copia vieja de Supabase Storage
// Las llaves solo existen como secretos de GitHub Actions (nunca en el repositorio).
import { readFileSync, readdirSync } from "node:fs";
import { createHash, createHmac } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const R2_PUBLICA = "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev";
const R2_BUCKET = "borinquen-documentos";
const { R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, SUPABASE_SECRET_KEY } = process.env;
// R2_ACCOUNT_ID puede venir como el id solo o como la URL completa del punto de acceso S3
// (https://<id>.r2.cloudflarestorage.com[/bucket]): se queda solo con el id.
const R2_ACCOUNT_ID = (process.env.R2_ACCOUNT_ID || "").trim()
  .replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/\.r2\.cloudflarestorage\.com$/, "");
if (R2_ACCOUNT_ID && !/^[0-9a-f]{32}$/i.test(R2_ACCOUNT_ID)) {
  console.log("R2_ACCOUNT_ID no tiene la forma de un id de cuenta de Cloudflare (32 caracteres hexadecimales). Revíselo en GitHub → Settings → Secrets.");
  process.exit(1);
}
const SUPABASE = process.env.SUPABASE_URL || "https://kwdvjvjrytftmzgrsfos.supabase.co";
const MODO = process.argv.includes("--verificar") ? "verificar" : process.argv.includes("--verificar-r2") ? "verificar-r2"
  : process.argv.includes("--borrar-supabase") ? "borrar-supabase" : "subir";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (b) => createHash("sha256").update(b).digest("hex");

const iSolo = process.argv.indexOf("--solo"), SOLO = iSolo > 0 ? process.argv[iSolo + 1] : null;
const docs = readdirSync(join(root, "data/fuentes")).filter((f) => /^documentos-.*\.json$/.test(f)).sort()
  .flatMap((f) => JSON.parse(readFileSync(join(root, "data/fuentes", f), "utf8")).documentos)
  .filter((d) => !SOLO || d.ruta.includes(SOLO) || d.url.includes(SOLO));

if ((MODO === "subir" || MODO === "borrar-supabase") && !(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY)) {
  console.log("Faltan los secretos R2_ACCOUNT_ID, R2_ACCESS_KEY_ID o R2_SECRET_ACCESS_KEY: no se sube nada. Agréguelos en GitHub (Settings → Secrets and variables → Actions).");
  process.exit(MODO === "subir" ? 0 : 1);
}

async function intentar(fn, veces = 6) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (e) { if (i >= veces) throw e; await sleep(3000 * i); }
  }
}
async function bajar(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)" } });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status} al descargar ${url}`), { status: res.status });
  return Buffer.from(await res.arrayBuffer());
}
// Tipo según la extensión: PDF oficiales, fotos de los perfiles oficiales y archivos de datos.
const TIPOS = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  // archivos de datos del Instituto de Estadísticas (documentos-estadisticas.json)
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", xls: "application/vnd.ms-excel", csv: "text/csv", zip: "application/zip",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", doc: "application/msword", json: "application/json", txt: "text/plain",
  // informes federales en HTML (fuentes citadas: documentos-citados.json)
  html: "text/html; charset=utf-8" };
const tipoDe = (ruta) => TIPOS[ruta.split(".").pop().toLowerCase()] || "application/octet-stream";
const rutaUrl = (ruta) => ruta.split("/").map(encodeURIComponent).join("/");
const publicaR2 = (d) => `${R2_PUBLICA}/${rutaUrl(d.ruta)}`;
const publicaSupabase = (d) => `${SUPABASE}/storage/v1/object/public/documentos/${rutaUrl(d.ruta)}`;

// La Cámara (camara.pr.gov) solo entrega el PDF con el enlace de su listado, que lleva un código
// («nonce») que cambia en cada visita; la dirección estable ?recursos_download=N sin el código devuelve
// la portada del sitio (HTML), no el PDF. El inventario guarda la dirección estable; aquí se busca en el
// listado oficial el enlace vigente de ese mismo número. Si no aparece, se intenta la dirección estable.
const CAMARA_LISTADO = "https://www.camara.pr.gov/calendario-de-ordenes-especiales/";
let camaraEnlaces = null;
async function enlaceCamara(url) {
  const id = (url.match(/^https:\/\/www\.camara\.pr\.gov\/\?recursos_download=(\d+)$/) || [])[1];
  if (!id) return null;
  camaraEnlaces ??= intentar(() => bajar(CAMARA_LISTADO)).then((b) => {
    const m = new Map();
    for (const [, href, n] of b.toString("utf8").matchAll(/href="([^"]*[?&]recursos_download=(\d+)[^"]*)"/g))
      m.set(n, href.replace(/&#0?38;|&amp;/g, "&"));
    return m;
  }).catch((e) => { console.log(`  … el listado de la Cámara no respondió (${e.message}): se usa la dirección estable`); return new Map(); });
  return (await camaraEnlaces).get(id) || null;
}
const urlDescarga = async (d) => (await enlaceCamara(d.url)) || (/%[0-9A-Fa-f]{2}/.test(d.url) ? d.url : encodeURI(d.url)) /* ya codificada: no se codifica dos veces */;

// El PDF aprobado: primero la copia anterior en Supabase (más rápida), si no el original oficial.
async function obtener(d) {
  try {
    const b = await bajar(publicaSupabase(d));
    if (sha(b) === d.sha256) return b;
  } catch { /* no estaba en Supabase */ }
  const u = await urlDescarga(d);
  const b = await intentar(() => bajar(u));
  const h = sha(b);
  if (h !== d.sha256 && /\.pdf$/i.test(d.ruta) && !b.subarray(0, 1024).includes("%PDF"))
    throw new Error(`La fuente no entregó el documento (respondió ${b.subarray(0, 200).toString("latin1").match(/<html|<!doctype/i) ? "una página HTML" : "algo que no es un PDF"}): ${u}\n  Se intentará de nuevo en la próxima corrida.`);
  if (h !== d.sha256) throw new Error(`El original cambió en la fuente: ${d.url}\n  esperado ${d.sha256}\n  obtenido ${h}\n  Revise el documento y actualice el inventario en una PR.`);
  return b;
}

// Se pregunta por decenas de miles de archivos seguidos: un corte de la conexión, un límite (429) o una falla
// del servidor (5xx) se reintenta con espera. Solo una respuesta clara (p. ej., 404) dice que la copia no está.
async function existeR2(d) {
  return intentar(async () => {
    const r = await fetch(publicaR2(d), { method: "HEAD" });
    if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status} al comprobar ${d.ruta} en R2`);
    return r.ok && Number(r.headers.get("content-length")) === d.bytes;
  });
}
async function verificadoR2(d) {
  try { return sha(await intentar(() => bajar(publicaR2(d)), 3)) === d.sha256; } catch { return false; }
}
// r2.dev limita las descargas seguidas: una falla en la pasada en paralelo no prueba que la copia falte.
// Los que fallan se vuelven a comprobar uno a uno, con espera; solo cuenta como malo lo que sigue fallando.
async function comprobarR2(lista) {
  const malos = [];
  await enParalelo(lista, 6, async (d) => { if (!(await verificadoR2(d))) malos.push(d); });
  const siguen = [];
  for (const d of malos) {
    let ok = false;
    for (let i = 1; i <= 4 && !ok; i++) {
      await sleep(5000 * i);
      try { const b = await bajar(publicaR2(d)); ok = sha(b) === d.sha256; if (!ok) break; }
      catch (e) { console.log(`  … ${d.ruta}: ${e.message.replace(/ al descargar .*/, "")} (intento ${i})`); }
    }
    if (!ok) siguen.push(d.ruta);
  }
  return siguen;
}

// Firma AWS Signature V4 (API S3 de R2) para un PUT con el SHA-256 ya conocido.
function hmac(k, s) { return createHmac("sha256", k).update(s).digest(); }
async function subirR2(d, body) {
  const host = `${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
  const path = `/${R2_BUCKET}/${rutaUrl(d.ruta)}`;
  const fecha = new Date().toISOString().replace(/[-:]|\.\d{3}/g, ""), dia = fecha.slice(0, 8);
  const h = { "cache-control": "public, max-age=31536000, immutable", "content-type": tipoDe(d.ruta),
    host, "x-amz-content-sha256": d.sha256, "x-amz-date": fecha };
  const nombres = Object.keys(h).sort();
  const canon = ["PUT", path, "", ...nombres.map((k) => `${k}:${h[k]}`), "", nombres.join(";"), d.sha256].join("\n");
  const alcance = `${dia}/auto/s3/aws4_request`;
  const firmar = ["AWS4-HMAC-SHA256", fecha, alcance, sha(canon)].join("\n");
  let k = hmac("AWS4" + R2_SECRET_ACCESS_KEY, dia);
  for (const p of ["auto", "s3", "aws4_request"]) k = hmac(k, p);
  const firma = createHmac("sha256", k).update(firmar).digest("hex");
  const { host: _, ...enviar } = h;
  const r = await fetch(`https://${host}${path}`, { method: "PUT", body, headers: { ...enviar,
    Authorization: `AWS4-HMAC-SHA256 Credential=${R2_ACCESS_KEY_ID}/${alcance}, SignedHeaders=${nombres.join(";")}, Signature=${firma}` } });
  if (!r.ok) throw new Error(`No se pudo subir ${d.ruta} a R2: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
}

async function enParalelo(lista, n, fn) {
  const cola = [...lista];
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await fn(cola.shift()); }));
}

if (MODO === "verificar") {
  let n = 0;
  await enParalelo(docs, 4, async (d) => { await obtener(d); n++; console.log(`  ✓ ${d.ruta}`); });
  console.log(`${n} documentos verificados contra su huella.`);
} else if (MODO === "subir") {
  // Un original que cambió en la fuente (o que la fuente no entregó) no detiene la subida de los demás:
  // se apartan y se informan al final.
  let subidos = 0, presentes = 0;
  const cambiados = [];
  await enParalelo(docs, 3, async (d) => {
    if (await existeR2(d)) { presentes++; return; }
    let pdf;
    try { pdf = await obtener(d); }
    catch (e) { if (!/^(El original cambió|La fuente no entregó)/.test(e.message)) throw e; cambiados.push(e.message); return; }
    await intentar(() => subirR2(d, pdf));
    if (!(await verificadoR2(d))) throw new Error(`La copia pública de ${d.ruta} en R2 no coincide con su huella.`);
    subidos++; console.log(`  ↑ ${d.ruta}`);
  });
  console.log(`${subidos} subidos a R2 y verificados, ${presentes} ya estaban, ${docs.length} en total.`);
  if (cambiados.length) {
    console.log(`\n${cambiados.length} sin subir porque el original cambió en la fuente o no se pudo obtener (nunca se sube un archivo distinto al aprobado):`);
    cambiados.forEach((m) => console.log("  ✗ " + m.replace(/\n/g, "\n    ")));
    process.exit(1);
  }
} else if (MODO === "verificar-r2") {
  // --turno D/M: solo 1/M de las copias (siempre las mismas para el mismo D): con decenas de miles de archivos,
  // bajarlos todos en cada corrida tarda horas. Lo recién subido ya se verificó al subirlo.
  const iT = process.argv.indexOf("--turno"), T = iT > 0 ? process.argv[iT + 1].split("/").map(Number) : null;
  const lista = T ? docs.filter((d) => parseInt(sha(d.ruta).slice(0, 8), 16) % T[1] === T[0] % T[1]) : docs;
  const malos = await comprobarR2(lista);
  malos.forEach((r) => console.log(`  ✗ ${r}`));
  console.log(`${lista.length - malos.length} de ${lista.length} copias en R2 coinciden con su huella${T ? ` (turno ${T[0] % T[1]}/${T[1]} de ${docs.length})` : ""}.`);
  if (malos.length) process.exit(1);
} else {
  if (!SUPABASE_SECRET_KEY) { console.log("Falta SUPABASE_SECRET_KEY."); process.exit(1); }
  const auth = { apikey: SUPABASE_SECRET_KEY, Authorization: `Bearer ${SUPABASE_SECRET_KEY}` };
  const malos = await comprobarR2(docs);
  const listos = docs.map((d) => d.ruta).filter((r) => !malos.includes(r));
  if (malos.length) { malos.forEach((r) => console.log(`  ✗ falta o no coincide en R2: ${r}`)); console.log("No se borra nada de Supabase hasta que R2 tenga todas las copias."); process.exit(1); }
  let borrados = 0;
  for (let i = 0; i < listos.length; i += 100) {
    const lote = listos.slice(i, i + 100);
    const r = await fetch(`${SUPABASE}/storage/v1/object/documentos`, { method: "DELETE",
      headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: lote }) });
    if (!r.ok) throw new Error(`No se pudo borrar en Supabase: HTTP ${r.status} ${await r.text()}`);
    borrados += (await r.json()).length;
  }
  console.log(`${listos.length} copias verificadas en R2; ${borrados} archivos borrados de Supabase Storage.`);
}
