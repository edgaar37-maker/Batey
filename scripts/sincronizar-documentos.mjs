// Sube a Supabase Storage (bucket «documentos») la copia exacta de cada PDF oficial
// del inventario data/fuentes/documentos-*.json.
//
// Para cada documento: si la copia ya existe con el mismo tamaño, no hace nada; si no,
// descarga el original, comprueba que su SHA-256 sea el del inventario (revisado en
// la PR) y lo sube. Si el original cambió en la fuente, se detiene y lo informa:
// nunca sube un archivo distinto al aprobado.
//
// Uso:
//   node scripts/sincronizar-documentos.mjs --verificar   # solo descarga y verifica huellas
//   SUPABASE_SECRET_KEY=… node scripts/sincronizar-documentos.mjs
// La clave secreta solo existe como secreto de GitHub Actions (nunca en el repositorio).
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const URL_BASE = process.env.SUPABASE_URL || "https://kwdvjvjrytftmzgrsfos.supabase.co";
const KEY = process.env.SUPABASE_SECRET_KEY;
const SOLO_VERIFICAR = process.argv.includes("--verificar");
const BUCKET = "documentos";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const docs = readdirSync(join(root, "data/fuentes")).filter((f) => /^documentos-.*\.json$/.test(f))
  .flatMap((f) => JSON.parse(readFileSync(join(root, "data/fuentes", f), "utf8")).documentos);

if (!SOLO_VERIFICAR && !KEY) {
  console.log("Sin SUPABASE_SECRET_KEY: no se sube nada. Agregue el secreto en GitHub (Settings → Secrets and variables → Actions).");
  process.exit(0);
}

async function intentar(fn, veces = 4) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (e) { if (i >= veces) throw e; await sleep(3000 * i); }
  }
}

async function descargar(d) {
  const r = await intentar(async () => {
    const res = await fetch(encodeURI(d.url), { headers: { "User-Agent": "Mozilla/5.0 (compatible; investigacion-civica)" } });
    if (!res.ok) throw new Error(`HTTP ${res.status} al descargar ${d.url}`);
    return Buffer.from(await res.arrayBuffer());
  });
  const h = createHash("sha256").update(r).digest("hex");
  if (h !== d.sha256) throw new Error(`El original cambió en la fuente: ${d.url}\n  esperado ${d.sha256}\n  obtenido ${h}\n  Revise el documento y actualice el inventario en una PR.`);
  return r;
}

const publica = (ruta) => `${URL_BASE}/storage/v1/object/public/${BUCKET}/${ruta}`;
const auth = { apikey: KEY, Authorization: `Bearer ${KEY}` };

async function existe(d) {
  const r = await fetch(publica(d.ruta), { method: "HEAD" });
  return r.ok && Number(r.headers.get("content-length")) === d.bytes;
}

async function bucketListo() {
  for (let i = 0; i < 20; i++) { // la migración que crea el bucket puede tardar en aplicarse
    const r = await fetch(`${URL_BASE}/storage/v1/bucket/${BUCKET}`, { headers: auth });
    if (r.ok) return;
    console.log(`  esperando el bucket «${BUCKET}» (${r.status})…`); await sleep(30000);
  }
  throw new Error(`El bucket «${BUCKET}» no existe: ¿se aplicó la migración en Supabase?`);
}

let subidos = 0, presentes = 0, verificados = 0;
if (!SOLO_VERIFICAR) await bucketListo();
for (const d of docs) {
  if (!SOLO_VERIFICAR && await existe(d)) { presentes++; continue; }
  const pdf = await descargar(d);
  verificados++;
  if (SOLO_VERIFICAR) { console.log(`  ✓ ${d.ruta}`); continue; }
  await intentar(async () => {
    const r = await fetch(`${URL_BASE}/storage/v1/object/${BUCKET}/${d.ruta}`, {
      method: "POST", body: pdf,
      headers: { ...auth, "Content-Type": "application/pdf", "x-upsert": "true", "Cache-Control": "max-age=31536000" }
    });
    if (!r.ok) throw new Error(`No se pudo subir ${d.ruta}: HTTP ${r.status} ${await r.text()}`);
  });
  subidos++;
  console.log(`  ↑ ${d.ruta}`);
}
console.log(SOLO_VERIFICAR ? `${verificados} documentos verificados contra su huella.` : `${subidos} subidos, ${presentes} ya estaban, ${docs.length} en total.`);
