// Compara lo que la página leería de Supabase con data/data.js.
// Uso: npm run comparar:supabase   (necesita conexión a Supabase)
// Sale con código 1 si hay diferencias o si Supabase no responde.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {}, fetch, AbortController, setTimeout, clearTimeout, console };
ctx.window = ctx; ctx.BATEY_NO_AUTOLOAD = true;
vm.createContext(ctx);
for (const f of ["data/data.js", "data/supabase.js"]) vm.runInContext(readFileSync(join(root, f), "utf8"), ctx);

const D = ctx.PR_DATA, before = JSON.parse(JSON.stringify(D));
const info = await ctx.BateySupabase.load(D, fetch);
if (info.source !== "supabase") { console.error("✗ Supabase no respondió: " + info.error); process.exit(1); }

const norm = (o) => JSON.stringify(o, Object.keys(o).sort());
const diffs = [];
for (const k of ["senate-2025", "house-2025"]) {
  const a = new Map(before.members[k].members.map((m) => [m.name, norm(m)]));
  const b = new Map(D.members[k].members.map((m) => [m.name, norm(m)]));
  for (const [n, v] of a) if (!b.has(n)) diffs.push(`${k}: falta ${n}`); else if (b.get(n) !== v) diffs.push(`${k}: ${n}\n    data.js:  ${v}\n    Supabase: ${b.get(n)}`);
  for (const n of b.keys()) if (!a.has(n)) diffs.push(`${k}: nuevo ${n}`);
}
const sv = (l) => l.map((v) => v.id + " " + JSON.stringify(Object.entries(v.v).sort()));
const hb = (l) => l.map((v) => v.id + " " + JSON.stringify(v.t) + " " + JSON.stringify(Object.entries(v.nv || {}).sort()));
[[sv(before.senVotes.list), sv(D.senVotes.list), "Senado"], [hb(before.houseBills.list), hb(D.houseBills.list), "Cámara"]].forEach(([a, b, t]) =>
  a.forEach((x, i) => { if (x !== b[i]) diffs.push(`${t}: ${x}\n    Supabase: ${b[i]}`); }));

console.log(`Supabase: ${info.senate} senadores, ${info.house} representantes, ${info.votes} votaciones aplicadas.`);
if (diffs.length) { console.log(`✗ ${diffs.length} diferencias:\n  ` + diffs.join("\n  ")); process.exit(1); }
console.log("✓ Sin diferencias con data/data.js");
