// Pruebas del modelo de datos: ejecuta las migraciones en un Postgres local
// (PGlite) y verifica las reglas de permisos. Uso: npm run test:db
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const db = new PGlite();
let passed = 0, failed = 0;

async function ok(name, fn) {
  try { await fn(); passed++; console.log("  ✓ " + name); }
  catch (e) { failed++; console.log("  ✗ " + name + "\n      " + e.message); }
}
async function fails(name, fn, match) {
  try { await fn(); failed++; console.log("  ✗ " + name + " (debía fallar y no falló)"); }
  catch (e) {
    if (match && !String(e.message).includes(match)) { failed++; console.log("  ✗ " + name + "\n      error inesperado: " + e.message); }
    else { passed++; console.log("  ✓ " + name); }
  }
}
function eq(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg}: esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`); }

// Actuar como un usuario (o anónimo) bajo RLS
async function as(user, sql, params) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user || ""]);
  await db.exec(user ? "set role authenticated" : "set role anon");
  try { return await db.query(sql, params); } finally { await db.exec("reset role"); }
}
const owner = (sql, params) => db.query(sql, params);

await db.exec(readFileSync(join(root, "tests/sql/supabase_stubs.sql"), "utf8"));
for (const f of readdirSync(join(root, "supabase/migrations")).sort()) {
  await db.exec(readFileSync(join(root, "supabase/migrations", f), "utf8"));
  console.log("Migración aplicada: " + f);
}

const mk = async (name) => (await owner(
  "insert into auth.users (raw_user_meta_data) values (jsonb_build_object('display_name', $1::text)) returning id", [name])).rows[0].id;
const A = await mk("Admin"), E = await mk("Editora"), V = await mk("Verificador"), U = await mk("Usuario");
await owner("insert into public.staff_roles (user_id, role) values ($1, 'admin')", [A]); // arranque manual del primer admin

console.log("\nCuentas y roles");
await ok("el registro crea el perfil con su nombre", async () => {
  eq((await as(U, "select display_name from public.profiles where id = $1", [U])).rows[0].display_name, "Usuario", "nombre");
});
await ok("admin asigna roles", async () => {
  await as(A, "select public.grant_role($1, 'editor'), public.grant_role($2, 'verifier')", [E, V]);
});
await fails("un usuario común no puede asignarse roles", () => as(U, "select public.grant_role($1, 'admin')", [U]), "Solo un admin");
await fails("nadie inserta roles directamente", () => as(U, "insert into public.staff_roles (user_id, role) values ($1, 'admin')", [U]));
await fails("un usuario no cambia el nombre de otro", async () => {
  const r = await as(U, "update public.profiles set display_name = 'X' where id = $1", [E]);
  if (r.affectedRows === 0) throw new Error("bloqueado por RLS");
});

console.log("\nFuentes y datos");
let srcId;
await ok("una editora registra una fuente", async () => {
  srcId = (await as(E, "insert into public.sources (kind, title, publisher, url, created_by) values ('official', 'Acta del Senado, 25 de junio de 2026', 'Senado de Puerto Rico', 'https://senado.pr.gov/document_vault/actas_senado/act0625.26.pdf', $1) returning id", [E])).rows[0].id;
});
await fails("un usuario común no registra fuentes", () =>
  as(U, "insert into public.sources (kind, title, publisher, url, created_by) values ('other', 'Mi blog', 'Yo', 'https://example.com', $1)", [U]));
await fails("una fuente sin enlace solo se permite si es un cálculo", () =>
  as(E, "insert into public.sources (kind, title, publisher, created_by) values ('press', 'Artículo', 'Diario', $1)", [E]));
await fails("nadie escribe directamente en los datos", () =>
  as(E, "insert into public.parties (code, name_es, name_en, color, source_id) values ('PNP', 'Partido Nuevo Progresista', 'New Progressive Party', '#1F4FA0', $1)", [srcId]));

console.log("\nAprobación en dos pasos");
let cr1;
await ok("una editora propone un dato nuevo", async () => {
  cr1 = (await as(E, "insert into public.change_requests (target_table, op, payload, reason, source_id) values ('parties', 'insert', $1, 'Alta del PNP', $2) returning id",
    [JSON.stringify({ code: "PNP", name_es: "Partido Nuevo Progresista", name_en: "New Progressive Party", color: "#1F4FA0" }), srcId])).rows[0].id;
});
await fails("un usuario común no propone cambios", () =>
  as(U, "insert into public.change_requests (target_table, op, payload, reason, source_id) values ('parties', 'insert', '{}', 'intento', $1)", [srcId]));
await ok("el público no ve solicitudes pendientes", async () => {
  eq((await as(null, "select count(*)::int n from public.change_requests")).rows[0].n, 0, "pendientes visibles");
});
await fails("quien propone no puede aprobar", () => as(E, "select public.review_change_request($1, true)", [cr1]), "Solo un verificador");
await ok("el verificador aprueba y el dato aparece con su fuente", async () => {
  await as(V, "select public.review_change_request($1, true, 'Confirmado en el acta')", [cr1]);
  const r = (await as(null, "select code, source_id from public.parties")).rows;
  eq(r, [{ code: "PNP", source_id: srcId }], "partido");
});
await fails("una solicitud no se revisa dos veces", () => as(V, "select public.review_change_request($1, false)", [cr1]), "ya fue revisada");
await ok("el resultado de la solicitud es público", async () => {
  eq((await as(null, "select status::text from public.change_requests where id = $1", [cr1])).rows[0].status, "approved", "estado");
});

await ok("un verificador que también es editor no aprueba lo suyo", async () => {
  await as(A, "select public.grant_role($1, 'editor')", [V]);
  const id = (await as(V, "insert into public.change_requests (target_table, op, record_key, payload, reason, source_id) values ('parties', 'update', '{\"code\":\"PNP\"}', '{\"color\":\"#000000\"}', 'prueba', $1) returning id", [srcId])).rows[0].id;
  let blocked = false;
  try { await as(V, "select public.review_change_request($1, true)", [id]); } catch (e) { blocked = e.message.includes("no puede aprobarlo"); }
  if (!blocked) throw new Error("no se bloqueó la autoaprobación");
  await as(A, "select public.revoke_role($1, 'editor')", [V]);
});

await ok("actualizar y borrar también pasan por aprobación", async () => {
  const up = (await as(E, "insert into public.change_requests (target_table, op, record_key, payload, reason, source_id) values ('parties', 'update', '{\"code\":\"PNP\"}', '{\"color\":\"#1B4D9B\"}', 'Color oficial', $1) returning id", [srcId])).rows[0].id;
  await as(V, "select public.review_change_request($1, true)", [up]);
  eq((await owner("select color from public.parties where code = 'PNP'")).rows[0].color, "#1B4D9B", "color");
  const del = (await as(E, "insert into public.change_requests (target_table, op, record_key, reason) values ('parties', 'delete', '{\"code\":\"PNP\"}', 'Prueba de borrado') returning id")).rows[0].id;
  await as(V, "select public.review_change_request($1, true)", [del]);
  eq((await owner("select count(*)::int n from public.parties")).rows[0].n, 0, "partidos tras borrar");
});
await fails("una solicitud con columnas inventadas se rechaza", async () => {
  const id = (await as(E, "insert into public.change_requests (target_table, op, payload, reason, source_id) values ('parties', 'insert', '{\"code\":\"PPD\",\"hack\":1}', 'columna falsa', $1) returning id", [srcId])).rows[0].id;
  await as(V, "select public.review_change_request($1, true)", [id]);
}, "Columna desconocida");

console.log("\nHistorial");
await ok("cada cambio queda registrado con su solicitud", async () => {
  const r = (await as(null, "select count(*)::int n from public.audit_log where table_name = 'parties' and change_request_id is not null")).rows[0].n;
  if (r !== 3) throw new Error("se esperaban 3 registros de partidos, hay " + r);
});
await fails("el historial no se puede borrar (ni siquiera el dueño)", () => owner("delete from public.audit_log"), "solo escritura");
await fails("el historial no se puede editar", () => owner("update public.audit_log set op = 'x'"), "solo escritura");
await fails("el público no escribe en el historial", () => as(U, "insert into public.audit_log (table_name, op) values ('x', 'y')"));

console.log("\nLeyes 2025-2028 (SUTRA)");
await ok("se cargan las 415 leyes, cada una con su fuente oficial", async () => {
  const r = (await as(null, `select count(*)::int n, count(distinct m.source_id)::int f,
      count(*) filter (where s.kind = 'official' and s.url like 'https://sutra.oslpr.org/%')::int o
    from public.measures m join public.sources s on s.id = m.source_id where m.law_number is not null`)).rows[0];
  eq(r, { n: 415, f: 415, o: 415 }, "leyes");
});
await ok("la Ley 1-2025 conserva medida, fecha y título", async () => {
  const r = (await as(null, "select code, origin, signed_on::text d, left(title_es, 13) t from public.measures where law_number = '1-2025'")).rows[0];
  eq(r, { code: "P. de la C. 267", origin: "house", d: "2025-03-19", t: "Para enmendar" }, "ley 1-2025");
});
await ok("las leyes quedan en el historial", async () => {
  const n = (await as(null, "select count(*)::int n from public.audit_log where table_name = 'measures' and op = 'insert'")).rows[0].n;
  if (n < 415) throw new Error("se esperaban al menos 415 registros, hay " + n);
});
await fails("el público no puede alterar una ley", async () => {
  const r = await as(U, "update public.measures set title_es = 'X' where law_number = '1-2025'");
  if (r.affectedRows === 0) throw new Error("bloqueado");
});

console.log("\nEliminar cuenta");
await ok("una persona elimina su propia cuenta y el historial se conserva", async () => {
  await as(E, "select public.delete_my_account()");
  eq((await owner("select count(*)::int n from public.profiles where id = $1", [E])).rows[0].n, 0, "perfil");
  eq((await owner("select count(*)::int n from public.change_requests where proposed_by is null")).rows[0].n > 0, true, "solicitudes anonimizadas");
});

console.log(`\n${passed} pruebas superadas, ${failed} fallidas`);
process.exit(failed ? 1 : 0);
