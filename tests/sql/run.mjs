// Pruebas del modelo de datos: ejecuta las migraciones en un Postgres local
// (PGlite) y verifica las reglas de permisos. Uso: npm run test:db
import { PGlite } from "@electric-sql/pglite";
import { unaccent } from "@electric-sql/pglite/contrib/unaccent";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const db = new PGlite({ extensions: { unaccent } });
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
const migs = readdirSync(join(root, "supabase/migrations")).sort();
// Supabase identifica cada migración por su fecha: dos archivos con la misma fecha chocan.
const vers = migs.map((f) => (/^(\d{14})_[a-z0-9_]+\.sql$/.exec(f) || [])[1]);
if (vers.some((v) => !v) || new Set(vers).size !== vers.length) {
  console.log("✗ Nombres de migración inválidos o con la misma fecha: " + migs.join(", ")); process.exit(1);
}
for (const f of migs) {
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

await ok("un nombre demasiado corto no impide registrarse", async () => {
  const id = await mk("x");
  const n = (await owner("select display_name from public.profiles where id = $1", [id])).rows[0].display_name;
  if (!/^Usuario [0-9a-f]{8}$/.test(n)) throw new Error("nombre: " + n);
});
await ok("el nombre se limpia de espacios repetidos y caracteres de control", async () => {
  const id = await mk("  Ana\u0007   del   Río ");
  eq((await owner("select display_name from public.profiles where id = $1", [id])).rows[0].display_name, "Ana del Río", "registro");
  await as(id, "update public.profiles set display_name = '  Ana   María  ' where id = $1", [id]);
  eq((await owner("select display_name from public.profiles where id = $1", [id])).rows[0].display_name, "Ana María", "cambio");
});
await fails("un nombre de un carácter no se acepta al cambiarlo", async () => {
  await as(U, "update public.profiles set display_name = ' a ' where id = $1", [U]);
});
await ok("cada persona cambia su propio nombre visible", async () => {
  await as(U, "update public.profiles set display_name = 'Usuario' where id = $1", [U]);
});
await ok("el público no ve correos: el perfil solo tiene id, nombre, fecha, presentación y pueblo", async () => {
  for (const t of ["profiles", "public_profiles"]) {
    const cols = (await as(null, `select * from public.${t} limit 1`)).fields.map((f) => f.name);
    if (cols.some((c) => /mail|phone|tel/i.test(c))) throw new Error(t + ": " + cols.join(", "));
  }
  const cols = (await as(null, "select * from public.profiles limit 1")).fields.map((f) => f.name);
  eq(cols, ["id", "display_name", "created_at", "bio", "municipality"], "columnas");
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
  as(E, "insert into public.parties (code, name_es, name_en, color, source_id) values ('PRB', 'Partido de Prueba', 'Test Party', '#1F4FA0', $1)", [srcId]));

console.log("\nAprobación en dos pasos");
let cr1;
await ok("una editora propone un dato nuevo", async () => {
  cr1 = (await as(E, "insert into public.change_requests (target_table, op, payload, reason, source_id) values ('parties', 'insert', $1, 'Alta de un partido de prueba', $2) returning id",
    [JSON.stringify({ code: "PRB", name_es: "Partido de Prueba", name_en: "Test Party", color: "#1F4FA0" }), srcId])).rows[0].id;
});
await fails("un usuario común no propone cambios", () =>
  as(U, "insert into public.change_requests (target_table, op, payload, reason, source_id) values ('parties', 'insert', '{}', 'intento', $1)", [srcId]));
await ok("el público no ve solicitudes pendientes", async () => {
  eq((await as(null, "select count(*)::int n from public.change_requests")).rows[0].n, 0, "pendientes visibles");
});
await fails("quien propone no puede aprobar", () => as(E, "select public.review_change_request($1, true)", [cr1]), "Solo un verificador");
await ok("el verificador aprueba y el dato aparece con su fuente", async () => {
  await as(V, "select public.review_change_request($1, true, 'Confirmado en el acta')", [cr1]);
  const r = (await as(null, "select code, source_id from public.parties where code = 'PRB'")).rows;
  eq(r, [{ code: "PRB", source_id: srcId }], "partido");
});
await fails("una solicitud no se revisa dos veces", () => as(V, "select public.review_change_request($1, false)", [cr1]), "ya fue revisada");
await ok("el resultado de la solicitud es público", async () => {
  eq((await as(null, "select status::text from public.change_requests where id = $1", [cr1])).rows[0].status, "approved", "estado");
});

await ok("un verificador que también es editor no aprueba lo suyo", async () => {
  await as(A, "select public.grant_role($1, 'editor')", [V]);
  const id = (await as(V, "insert into public.change_requests (target_table, op, record_key, payload, reason, source_id) values ('parties', 'update', '{\"code\":\"PRB\"}', '{\"color\":\"#000000\"}', 'prueba', $1) returning id", [srcId])).rows[0].id;
  let blocked = false;
  try { await as(V, "select public.review_change_request($1, true)", [id]); } catch (e) { blocked = e.message.includes("no puede aprobarlo"); }
  if (!blocked) throw new Error("no se bloqueó la autoaprobación");
  await as(A, "select public.revoke_role($1, 'editor')", [V]);
});

await ok("actualizar y borrar también pasan por aprobación", async () => {
  const up = (await as(E, "insert into public.change_requests (target_table, op, record_key, payload, reason, source_id) values ('parties', 'update', '{\"code\":\"PRB\"}', '{\"color\":\"#1B4D9B\"}', 'Color oficial', $1) returning id", [srcId])).rows[0].id;
  await as(V, "select public.review_change_request($1, true)", [up]);
  eq((await owner("select color from public.parties where code = 'PRB'")).rows[0].color, "#1B4D9B", "color");
  const del = (await as(E, "insert into public.change_requests (target_table, op, record_key, reason) values ('parties', 'delete', '{\"code\":\"PRB\"}', 'Prueba de borrado') returning id")).rows[0].id;
  await as(V, "select public.review_change_request($1, true)", [del]);
  eq((await owner("select count(*)::int n from public.parties where code = 'PRB'")).rows[0].n, 0, "partido de prueba tras borrar");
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
await ok("se cargan las leyes (al menos las 415 iniciales), cada una con su fuente oficial", async () => {
  const r = (await as(null, `select count(*)::int n, count(distinct m.source_id)::int f,
      count(*) filter (where s.kind = 'official' and s.url like 'https://sutra.oslpr.org/%')::int o
    from public.measures m join public.sources s on s.id = m.source_id where m.law_number is not null`)).rows[0];
  // La revisión diaria añade leyes nuevas: el total crece; cada una debe tener su propia fuente oficial
  if (r.n < 415) throw new Error("se esperaban al menos 415 leyes, hay " + r.n);
  eq(r, { n: r.n, f: r.n, o: r.n }, "leyes");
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

await ok("una ley que ya tenía votación se completa con SUTRA sin duplicarse", async () => {
  const r = (await as(null, `select count(*)::int n, min(s.url) u, (select count(*)::int from public.roll_calls rc where rc.measure_id = min(m.id)) v
    from public.measures m join public.sources s on s.id = m.source_id where m.code = 'P. del S. 1'`)).rows[0];
  eq([r.n, r.u.startsWith("https://sutra.oslpr.org/prontuarios/"), r.v], [1, true, 1], "P. del S. 1");
});

console.log("\nFunciones internas");
await ok("el público y los usuarios no pueden llamar las funciones de los disparadores", async () => {
  for (const f of ["audit_row()", "handle_new_user()", "audit_log_is_append_only()", "profiles_clean_name()"])
    for (const r of ["anon", "authenticated"])
      if ((await owner(`select has_function_privilege('${r}', 'public.${f}', 'execute') p`)).rows[0].p) throw new Error(`${r} puede ejecutar ${f}`);
});
await ok("los disparadores siguen registrando cambios hechos por usuarios", async () => {
  const n0 = (await owner("select count(*)::int n from public.audit_log")).rows[0].n;
  await as(E, "insert into public.change_requests (target_table, op, payload, reason, source_id) values ('parties', 'insert', '{\"code\":\"ZZ\"}', 'prueba de historial', $1)", [srcId]);
  await mk("Nueva cuenta");
  const n1 = (await owner("select count(*)::int n from public.audit_log")).rows[0].n;
  if (n1 <= n0) throw new Error("el historial no creció");
  eq((await owner("select count(*)::int n from public.profiles where display_name = 'Nueva cuenta'")).rows[0].n, 1, "perfil creado por disparador");
});

console.log("\nDocumentos oficiales");
const MAN = readdirSync(join(root, "data/fuentes")).filter((f) => /^documentos-.*\.json$/.test(f) && f !== "documentos-ordenes-ejecutivas.json" && f !== "documentos-estadisticas.json" && f !== "documentos-citados.json" && f !== "documentos-municipales.json" && f !== "documentos-nombramientos-2025.json" && f !== "documentos-reglamentos-estado.json" && f !== "documentos-contralor-informes.json" && f !== "documentos-jsf.json" && f !== "documentos-leyes-1993-2024.json" && !f.startsWith("documentos-calendario-") && !f.startsWith("documentos-fotos-"))
  .flatMap((f) => JSON.parse(readFileSync(join(root, "data/fuentes", f), "utf8")).documentos);
await ok("cada PDF del inventario queda atado a su medida, con su fuente y huella", async () => {
  const r = (await as(null, `select d.storage_path, d.sha256, d.bytes, s.url, m.code from public.measure_documents d
    join public.sources s on s.id = d.source_id join public.measures m on m.id = d.measure_id`)).rows;
  eq(r.length, MAN.length, "documentos");
  const by = new Map(r.map((x) => [x.storage_path, x]));
  for (const d of MAN) {
    const x = by.get(d.ruta);
    if (!x || x.sha256 !== d.sha256 || x.bytes !== d.bytes || x.url !== d.url || x.code !== d.medida) throw new Error("no coincide: " + d.ruta);
  }
});
// Fotos de los perfiles oficiales: cada foto que muestra la página está en el inventario
// (copia exacta en R2, con su URL oficial y su huella), y viceversa.
await ok("cada foto de senador sale del inventario de fotos oficiales", async () => {
  const fotos = JSON.parse(readFileSync(join(root, "data/fuentes/documentos-fotos-senado.json"), "utf8")).documentos;
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const usadas = Object.entries(ctx.PR_DATA.members).filter(([k]) => k.startsWith("senate-"))
    .flatMap(([k, M]) => M.members.filter((m) => m.foto).map((m) => ({ t: k.slice(7), m })));
  eq(usadas.length, fotos.length, "fotos");
  for (const { t, m } of usadas) {
    const d = fotos.find((x) => x.ruta === m.foto.r);
    if (!d || d.url !== m.foto.u || d.persona !== m.name || d.cuatrienio !== t || !/^[0-9a-f]{64}$/.test(d.sha256) || !(d.bytes > 0)) throw new Error("no coincide: " + m.name);
  }
});
// Contacto de los senadores: lo que muestra la página es lo que guardó el lector de perfiles oficiales.
await ok("el contacto de cada senador sale de su perfil oficial", async () => {
  const C = JSON.parse(readFileSync(join(root, "data/fuentes/senado-contactos.json"), "utf8"));
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const por = new Map(C.senadores.map((x) => [x.nombre, x]));
  for (const m of ctx.PR_DATA.members["senate-2025"].members.filter((x) => x.contacto)) {
    const x = por.get(m.name);
    if (!x || x.url !== m.contacto.u || JSON.stringify(x.correos) !== JSON.stringify(m.contacto.mail) || JSON.stringify(x.telefonos.map((t) => t.numero)) !== JSON.stringify(m.contacto.tel.map((t) => t.n))) throw new Error("no coincide: " + m.name);
  }
});
await ok("cada foto de representante sale del inventario de fotos oficiales", async () => {
  const fotos = JSON.parse(readFileSync(join(root, "data/fuentes/documentos-fotos-camara.json"), "utf8")).documentos;
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const usadas = Object.entries(ctx.PR_DATA.members).filter(([k]) => k.startsWith("house-"))
    .flatMap(([k, M]) => M.members.filter((m) => m.foto).map((m) => ({ t: k.slice(6), m })));
  eq(usadas.length, fotos.length, "fotos");
  for (const { t, m } of usadas) {
    const d = fotos.find((x) => x.ruta === m.foto.r);
    if (!d || d.url !== m.foto.u || d.persona !== m.name || d.cuatrienio !== t || d.cuerpo !== "house" || !/^[0-9a-f]{64}$/.test(d.sha256) || !(d.bytes > 0)) throw new Error("no coincide: " + m.name);
  }
});
// Representantes: contacto y comisiones tal como los leyó el lector de perfiles oficiales (camara.pr.gov)
await ok("el contacto y la comisión de cada representante salen de su perfil oficial", async () => {
  const C = JSON.parse(readFileSync(join(root, "data/fuentes/camara-representantes.json"), "utf8"));
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const por = new Map(C.representantes.filter((x) => x.persona).map((x) => [x.persona, x]));
  for (const m of ctx.PR_DATA.members["house-2025"].members) {
    const x = por.get(m.name);
    if (!x) { if (m.contacto || m.comisiones) throw new Error("sin perfil oficial: " + m.name); continue; }
    const ct = m.contacto || { tel: [], mail: [], u: x.url };
    if (m.url !== x.url || ct.u !== x.url || JSON.stringify(x.correos) !== JSON.stringify(ct.mail) || JSON.stringify(x.telefonos) !== JSON.stringify(ct.tel.map((t) => t.n))) throw new Error("no coincide: " + m.name);
    if (JSON.stringify(x.comisiones.map((c) => c.comision)) !== JSON.stringify((m.comisiones || []).map((c) => c.n))) throw new Error("comisiones: " + m.name);
  }
});
await ok("las leyes del cuatrienio tienen el PDF de la ley firmada (salvo 126-2025 y 128-2025, solo en Word en SUTRA)", async () => {
  const r = (await as(null, `select m.law_number from public.measures m where m.law_number is not null
    and not exists (select 1 from public.measure_documents d where d.measure_id = m.id and d.doc_type = 'law') order by 1`)).rows;
  eq(r.map((x) => x.law_number).join(","), "126-2025,128-2025", "leyes sin PDF");
});
await ok("cada votación tiene al menos un documento oficial", async () => {
  const n = (await as(null, `select count(*)::int n from public.roll_calls rc
    where not exists (select 1 from public.measure_documents d where d.roll_call_id = rc.id)`)).rows[0].n;
  eq(n, 0, "votaciones sin documento");
});
// Diferencias conocidas y documentadas en roll_calls.note_es
const DIF_DOC = { "P. del S. 81|senate|2025-04-10": "SUTRA registra 2 abstenciones que el acta no nombra" };
await ok("los conteos de las votaciones coinciden con el PDF oficial de SUTRA (salvo diferencias documentadas)", async () => {
  const rc = (await as(null, `select m.code, rc.chamber, rc.voted_on::text d, rc.yes_count y, rc.no_count n, rc.abstain_count a, rc.note_es
    from public.roll_calls rc join public.measures m on m.id = rc.measure_id`)).rows;
  for (const x of rc) {
    const doc = MAN.find((d) => d.tipo === "vote" && d.medida === x.code && d.camara === x.chamber && d.fecha === x.d && d.votos);
    // Sin documento con desglose (P. del S. 1), sin conteo en la base (P. de la C. 164) o diferencia documentada
    // La nota pública explica la diferencia (votaciones leídas del PDF: scripts/extraer_votos.py)
    if (!doc || x.y == null || DIF_DOC[`${x.code}|${x.chamber}|${x.d}`] || /SUTRA (publica|lista)/.test(x.note_es || "")) continue;
    if (doc.votos.si !== x.y || (x.n != null && doc.votos.no !== x.n) || (x.chamber === "senate" && doc.votos.abstenidos !== x.a))
      throw new Error(`${x.code} (${x.chamber} ${x.d}): base ${x.y}-${x.n}-${x.a}, SUTRA ${JSON.stringify(doc.votos)}`);
  }
});
await ok("el bucket de documentos es público y solo acepta PDF", async () => {
  const b = (await owner("select public, allowed_mime_types from storage.buckets where id = 'documentos'")).rows[0];
  eq([b.public, b.allowed_mime_types], [true, ["application/pdf"]], "bucket");
});
await fails("nadie escribe directamente en los documentos", () =>
  as(E, "insert into public.measure_documents (measure_id, doc_type, title_es, title_en, event_on, storage_path, file_name, sha256, bytes, source_id) select id, 'other', 'x', 'x', '2025-01-01', 'medidas/x.pdf', 'x.pdf', repeat('a', 64), 1, source_id from public.measures limit 1"));

console.log("\nEl Batey: temas, conversaciones y moderación");
const M = await mk("Moderadora"), U2 = await mk("Vecina");
await as(A, "select public.grant_role($1, 'moderator')", [M]);
const law = (await owner("select id from public.measures where law_number = '1-2025'")).rows[0].id;
let t1, t2, t3, c1, c2, c3;
await fails("sin sesión no se abre un tema", () => as(null, "select public.create_topic('Fondos de emergencia municipales')"));
await ok("se abre un tema de país amarrado a una ley", async () => {
  t1 = (await as(U, "select public.create_topic('Uso de fondos de emergencia', 'Qué exige la ley a los municipios', null, $1) id", [law])).rows[0].id;
  const r = (await as(null, "select kind, measure_id from public.topic_links where topic_id = $1", [t1])).rows;
  eq(r, [{ kind: "law", measure_id: law }], "enlace a la ley");
});
await ok("se abre un tema de pueblo con un evento con fuente oficial", async () => {
  t2 = (await as(U2, "select public.create_topic('Cierre de la carretera 2 en Mayagüez', null, 'Mayagüez', null, 'Aviso de cierre del DTOP', '2026-11-20', 'https://www.dtop.pr.gov/aviso') id")).rows[0].id;
  const r = (await as(null, "select municipality m, (select source_tier from public.topic_links where topic_id = t.id) s from public.topics t where id = $1", [t2])).rows[0];
  eq(r, { m: "Mayagüez", s: 2 }, "pueblo y fuente");
  t3 = (await as(U2, "select public.create_topic('Una idea para el transporte colectivo') id")).rows[0].id;
});
await fails("un evento sin fuente se rechaza", () =>
  as(U, "select public.create_topic('Evento sin fuente', null, null, null, 'Algo pasó', '2026-11-01', null)"));
await fails("un pueblo inexistente se rechaza", () => as(U, "select public.create_topic('Tema de Atlantis', null, 'Atlantis')"));
await fails("los temas no se escriben directamente", () => as(U, "insert into public.topics (title) values ('Tema directo')"));
await ok("otra persona amarra la misma ley a otro tema y la ley lleva a ambos", async () => {
  await as(U2, "insert into public.topic_links (topic_id, kind, measure_id) values ($1, 'law', $2)", [t3, law]);
  const r = (await as(null, "select topic_id from public.topic_links where measure_id = $1 order by topic_id", [law])).rows.map((x) => x.topic_id);
  eq(r, [t1, t3], "temas de la ley");
});
await fails("la misma ley no se amarra dos veces al mismo tema", () =>
  as(U2, "insert into public.topic_links (topic_id, kind, measure_id) values ($1, 'law', $2)", [t1, law]));

console.log("\nÓrdenes ejecutivas");
await ok("cada PDF del inventario de órdenes queda en su orden, con su fuente oficial y huella", async () => {
  const OE = JSON.parse(readFileSync(join(root, "data/fuentes/documentos-ordenes-ejecutivas.json"), "utf8")).documentos;
  const r = (await as(null, "select o.number, o.storage_path, o.sha256, o.bytes, s.url from public.executive_orders o join public.sources s on s.id = o.source_id where o.storage_path is not null")).rows;
  const by = new Map(r.map((x) => [x.storage_path + "|" + x.url, x]));
  for (const d of OE) { const x = by.get(d.ruta + "|" + d.url); if (!x || x.sha256 !== d.sha256 || x.bytes !== d.bytes) throw new Error("no coincide: " + d.ruta); }
  eq((await as(null, "select count(*)::int n from public.executive_orders where governor_id is null")).rows[0].n, 1, "sin gobernante (OE-2005-26)");
});
const oeSrc = (await owner("insert into public.sources (kind, title, publisher, url) values ('official', 'Orden de prueba', 'Departamento de Estado', 'https://docs.pr.gov/files/Estado/OrdenesEjecutivas/prueba.pdf') returning id")).rows[0].id;
const oe = (await owner("insert into public.executive_orders (number, title, signed_on, status, governor_id, governor_basis, storage_path, file_name, sha256, bytes, source_id) values ('OE-PRUEBA-001', 'Orden de prueba', '2026-11-12', 'active', 'gonzalez', 'title', 'ordenes/prueba/oe-prueba-001.pdf', 'prueba.pdf', repeat('b', 64), 10, $1) returning id", [oeSrc])).rows[0].id;
await ok("las órdenes ejecutivas se leen sin sesión, con su gobernante", async () => {
  eq((await as(null, "select governor_id from public.executive_orders where id = $1", [oe])).rows[0].governor_id, "gonzalez", "gobernante");
});
await fails("nadie escribe directamente en las órdenes ejecutivas", () =>
  as(E, "update public.executive_orders set title = 'otra' where id = $1", [oe]));
await fails("una orden sin un gobernante conocido se rechaza", () =>
  owner("insert into public.executive_orders (number, title, signed_on, governor_id, governor_basis, source_id) values ('OE-X', 'Orden', '2026-01-01', 'nadie', 'date', $1)", [oeSrc]));
await ok("se abre un tema amarrado a una orden ejecutiva y se amarra a otro", async () => {
  const t = (await as(U, "select public.create_topic(p_title => 'Emergencia por la sequía', p_order_id => $1) id", [oe])).rows[0].id;
  eq((await as(null, "select kind, order_id from public.topic_links where topic_id = $1", [t])).rows, [{ kind: "order", order_id: oe }], "enlace a la orden");
  await as(U2, "insert into public.topic_links (topic_id, kind, order_id) values ($1, 'order', $2)", [t3, oe]);
  eq((await as(null, "select count(*)::int n from public.topic_links where order_id = $1", [oe])).rows[0].n, 2, "temas de la orden");
});
await fails("la misma orden no se amarra dos veces al mismo tema", () =>
  as(U2, "insert into public.topic_links (topic_id, kind, order_id) values ($1, 'order', $2)", [t3, oe]));
await fails("un enlace de orden no lleva ley", () =>
  as(U2, "insert into public.topic_links (topic_id, kind, order_id, measure_id) values ($1, 'order', $2, $3)", [t2, oe, law]));

console.log("\nCalendario legislativo");
const leerSi = (f) => existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), "utf8")) : null;
for (const [ch, f, nom] of [["senate", "calendario-senado.json", "del Senado"], ["house", "calendario-camara.json", "de la Cámara"]])
await ok(`cada evento del calendario ${nom} queda en la base con su página oficial`, async () => {
  const cal = leerSi("data/fuentes/" + f);
  const r = (await as(null, `select e.source_event_id, e.starts_on::text d, e.status, s.url from public.legislative_events e
    join public.sources s on s.id = e.source_id where e.chamber = $1`, [ch])).rows;
  eq(r.length, cal ? cal.eventos.length : 0, "eventos");
  const by = new Map(r.map((x) => [x.source_event_id, x]));
  for (const e of cal?.eventos || []) {
    const x = by.get(String(e.id));
    if (!x || x.url !== e.url || x.d !== e.fecha || x.status !== (e.estado === "retirado" ? "withdrawn" : "scheduled")) throw new Error("no coincide: evento " + e.id);
  }
});
await ok("cada PDF de sesión del inventario queda en la base, con su fuente y huella", async () => {
  const inv = ["documentos-calendario-senado.json", "documentos-calendario-camara.json"].flatMap((f) => leerSi("data/fuentes/" + f)?.documentos || []);
  const r = (await as(null, "select d.chamber, d.storage_path, d.sha256, d.bytes, s.url from public.session_documents d join public.sources s on s.id = d.source_id")).rows;
  eq(r.length, inv.length, "documentos de sesión");
  const by = new Map(r.map((x) => [x.storage_path, x]));
  for (const d of inv) { if (by.get(d.ruta)?.chamber !== d.camara) throw new Error("cuerpo distinto: " + d.ruta); }
  for (const d of inv) { const x = by.get(d.ruta); if (!x || x.sha256 !== d.sha256 || x.bytes !== d.bytes || x.url !== d.url) throw new Error("no coincide: " + d.ruta); }
});
const evSrc = (await owner("insert into public.sources (kind, title, publisher, url) values ('official', 'Evento de prueba', 'Senado de Puerto Rico', 'https://senado.pr.gov/calendariolegislativo?id=999999') returning id")).rows[0].id;
const ev = (await owner("insert into public.legislative_events (chamber, source_event_id, starts_on, starts_at, title, measure_codes, source_id) values ('senate', '999999', '2026-12-01', '10:00', 'Vista Pública, Proyecto del Senado 1', array['P. del S. 999999'], $1) returning id", [evSrc])).rows[0].id;
await ok("el calendario se lee sin sesión y se busca por medida", async () => {
  eq((await as(null, "select id from public.legislative_events where measure_codes @> array['P. del S. 999999']")).rows.map((x) => x.id), [ev], "por medida");
});
await fails("nadie escribe directamente en el calendario", () =>
  as(E, "update public.legislative_events set title = 'otra' where id = $1", [ev]));
await fails("un evento no se repite en la misma cámara", () =>
  owner("insert into public.legislative_events (chamber, source_event_id, starts_on, title, source_id) values ('senate', '999999', '2026-12-01', 'Otra', $1)", [evSrc]));
await fails("un evento retirado usa un estado conocido", () =>
  owner("update public.legislative_events set status = 'cancelado' where id = $1", [ev]));

await fails("sin sesión no se comenta", () => as(null, "insert into public.comments (topic_id, body) values ($1, 'Hola')", [t1]));
await ok("se comenta un tema y la prioridad la calcula la base", async () => {
  c1 = (await as(U, "insert into public.comments (topic_id, body, source_url) values ($1, '  Resumen del texto aprobado.  ', 'https://sutra.oslpr.org/prontuarios/leyes-aprobadas/153232') returning id", [t1])).rows[0].id;
  c2 = (await as(U2, "insert into public.comments (topic_id, body, source_url) values ($1, 'Lo leí en la prensa.', 'https://example.com/nota') returning id", [t1])).rows[0].id;
  c3 = (await as(U2, "insert into public.comments (topic_id, body) values ($1, 'Opinión sin fuente.') returning id", [t1])).rows[0].id;
  const r = (await as(null, "select id, body, source_tier t from public.comments where topic_id = $1 order by source_tier desc, id", [t1])).rows;
  eq(r.map((x) => [x.id, x.t]), [[c1, 2], [c2, 1], [c3, 0]], "prioridad");
  eq(r[0].body, "Resumen del texto aprobado.", "texto recortado");
  eq((await as(U, "insert into public.comments (topic_id, body, source_url) values ($1, 'Dato.', 'https://fakegov.com/x') returning source_tier t", [t3])).rows[0].t, 1, "fakegov.com no es .gov");
});
await ok("comentar sube el tema en la línea de tiempo", async () => {
  const r = (await as(null, "select id from public.topic_feed order by last_activity_at desc, id desc limit 1")).rows[0].id;
  eq(r, t3, "tema más reciente");
  eq((await as(null, "select comments n from public.topic_feed where id = $1", [t1])).rows[0].n, 3, "conteo");
});
await fails("el cliente no decide prioridad ni votos", () =>
  as(U, "insert into public.comments (topic_id, body, source_tier, useful_count) values ($1, 'Truco', 2, 99)", [t1]));
await ok("se responde a un comentario en el mismo tema", async () => {
  await as(U2, "insert into public.comments (topic_id, parent_id, body) values ($1, $2, 'Gracias por la fuente.')", [t1, c1]);
});
await ok("la línea de tiempo trae la publicación original y el último comentario de cada tema", async () => {
  const r = (await as(null, "select first_comment_id f, last_comment_id l from public.topic_feed where id = $1", [t1])).rows[0];
  const last = (await as(null, "select id from public.comments where topic_id = $1 and status = 'visible' order by created_at desc, id desc limit 1", [t1])).rows[0].id;
  eq([r.f, r.l], [c1, last], "primero y último");
  eq((await as(null, "select first_comment_id f from public.topic_feed where id = $1", [t2])).rows[0].f, null, "tema sin comentarios");
});
await fails("una respuesta no cambia de tema", () =>
  as(U2, "insert into public.comments (topic_id, parent_id, body) values ($1, $2, 'Fuera de lugar')", [t2, c1]), "mismo tema");
console.log("\nCitas de leyes");
const qp = (await owner("select storage_path p from public.measure_documents where doc_type = 'law' order by id limit 1")).rows[0].p;
let cq;
await ok("un comentario puede citar un pasaje de un PDF oficial", async () => {
  cq = (await as(U, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Esto dice la ley sobre los informes.', $2, 2, '{800,1200,8400,900}', 'El municipio publicará un informe trimestral.') returning id", [t1, qp])).rows[0].id;
  const r = (await as(null, "select quote_page p, quote_box b, source_tier t from public.comments where id = $1", [cq])).rows[0];
  eq([r.p, r.b], [2, [800, 1200, 8400, 900]], "cita");
  eq(r.t, 2, "la cita de una ley cuenta como fuente oficial");
});
await fails("una cita sin texto propio se rechaza (la cita no se publica sola)", () =>
  as(U, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Mire esto', $2, 1, '{0,0,9000,900}', 'Texto')", [t1, qp]), "comments_quote_needs_text");
await fails("una cita de más de 300 caracteres se rechaza", () =>
  as(U, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Un comentario largo sobre la cita', $2, 1, '{0,0,9000,900}', repeat('a', 301))", [t1, qp]), "quote_text");
await fails("un recuadro de más del 30 % de la página se rechaza", () =>
  as(U, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Un comentario sobre la cita grande', $2, 1, '{0,0,10000,6000}', 'Texto')", [t1, qp]), "quote_box");
await fails("un recuadro fuera de la página se rechaza", () =>
  as(U, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Un comentario sobre la cita de fuera', $2, 1, '{9000,0,2000,500}', 'Texto')", [t1, qp]), "quote_box");
await fails("una cita incompleta se rechaza", () =>
  as(U, "insert into public.comments (topic_id, body, quote_path, quote_text) values ($1, 'Incompleta', $2, 'Texto')", [t1, qp]), "comments_quote_complete");
await fails("solo se citan documentos oficiales cargados", () =>
  as(U, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Inventada', 'medidas/0/no-existe.pdf', 1, '{0,0,100,100}', 'Texto')", [t1]));
await ok("citar una ley abre su conversación una sola vez, sin tema a mano", async () => {
  const mid = (await owner("select measure_id m from public.measure_documents where storage_path = $1", [qp])).rows[0].m;
  const a = (await as(U, "select public.law_topic($1) t", [mid])).rows[0].t;
  const b = (await as(U2, "select public.law_topic($1) t", [mid])).rows[0].t;
  eq(a, b, "misma conversación");
  const t = (await as(null, "select created_by, law_of from public.topics where id = $1", [a])).rows[0];
  eq([t.created_by, Number(t.law_of)], [null, Number(mid)], "del sistema y de la ley");
  eq((await as(null, "select count(*)::int n from public.topic_links where topic_id = $1 and measure_id = $2", [a, mid])).rows[0].n, 1, "enlace a la ley");
  await as(U2, "insert into public.comments (topic_id, body, quote_path, quote_page, quote_box, quote_text) values ($1, 'Comento este pasaje de la ley.', $2, 1, '{0,0,9000,900}', 'Texto')", [a, qp]);
});
await fails("nadie borra la conversación de una ley", async () => {
  const mid = (await owner("select measure_id m from public.measure_documents where storage_path = $1", [qp])).rows[0].m;
  const t = (await as(U, "select public.law_topic($1) t", [mid])).rows[0].t;
  await as(U, "select public.delete_my_topic($1)", [t]);
});
await fails("sin sesión no se abre la conversación de una ley", () => as(null, "select public.law_topic(1)"));
await ok("borrar el comentario propio quita la cita", async () => {
  await as(U, "select public.delete_my_comment($1)", [cq]);
  const r = (await as(null, "select quote_path, quote_text from public.comments where id = $1", [cq])).rows[0];
  eq([r.quote_path, r.quote_text], [null, null], "cita borrada");
});

await fails("nadie edita comentarios directamente", async () => {
  const r = await as(U, "update public.comments set body = 'X' where id = $1", [c1]);
  if (r.affectedRows === 0) throw new Error("bloqueado");
});

await ok("votar «útil» suma una vez por persona y se puede quitar", async () => {
  await as(U2, "insert into public.comment_votes (comment_id) values ($1)", [c1]);
  await as(M, "insert into public.comment_votes (comment_id) values ($1)", [c1]);
  eq((await as(null, "select useful_count n from public.comments where id = $1", [c1])).rows[0].n, 2, "útiles");
  await as(M, "delete from public.comment_votes where comment_id = $1", [c1]);
  eq((await as(null, "select useful_count n from public.comments where id = $1", [c1])).rows[0].n, 1, "útiles tras quitar");
});
await fails("no se vota dos veces", () => as(U2, "insert into public.comment_votes (comment_id) values ($1)", [c1]));
await fails("no se vota «útil» lo propio", () => as(U, "insert into public.comment_votes (comment_id) values ($1)", [c1]), "propio");
await ok("los votos de cada persona son privados", async () => {
  eq((await as(null, "select count(*)::int n from public.comment_votes")).rows[0].n, 0, "votos visibles al público");
  eq((await as(U, "select count(*)::int n from public.comment_votes")).rows[0].n, 0, "votos ajenos visibles");
});

await ok("un reporte lo ven solo quien reporta y moderación", async () => {
  await as(U, "insert into public.comment_reports (comment_id, reason, note) values ($1, 'false_info', 'Dato falso')", [c3]);
  eq((await as(null, "select count(*)::int n from public.comment_reports")).rows[0].n, 0, "público");
  eq((await as(U2, "select count(*)::int n from public.comment_reports")).rows[0].n, 0, "autora del comentario");
  eq((await as(M, "select count(*)::int n from public.comment_reports")).rows[0].n, 1, "moderación");
});
await fails("un usuario común no modera", () => as(U, "select public.moderate('hide', 'spam', $1)", [c3]), "Solo un moderador");
await ok("moderación oculta un comentario y queda en el registro público", async () => {
  await as(M, "select public.moderate('hide', 'false_info', $1, null, 'Cifra sin fuente que contradice el acta')", [c3]);
  eq((await as(null, "select count(*)::int n from public.comments where id = $1", [c3])).rows[0].n, 0, "oculto al público");
  eq((await as(U2, "select status::text s from public.comments where id = $1", [c3])).rows[0].s, "hidden", "su autora lo ve como oculto");
  const log = (await as(null, "select action::text a, comment_id c, topic_id t, target_user u, reason::text r from public.moderation_log")).rows;
  eq(log, [{ a: "hide", c: c3, t: t1, u: U2, r: "false_info" }], "registro");
  eq((await as(M, "select count(*)::int n from public.comment_reports where resolved_at is null")).rows[0].n, 0, "reportes resueltos");
});
await ok("moderación oculta un tema y quita un enlace, con constancia pública", async () => {
  await as(M, "select public.moderate('hide', 'spam', null, null, 'Publicidad', null, $1)", [t3]);
  eq((await as(null, "select count(*)::int n from public.topics where id = $1", [t3])).rows[0].n, 0, "tema oculto");
  const lk = (await owner("select id from public.topic_links where topic_id = $1", [t2])).rows[0].id;
  await as(M, "select public.moderate('hide', 'false_info', null, null, 'Enlace roto', null, null, $1)", [lk]);
  eq((await as(null, "select count(*)::int n from public.topic_links where id = $1", [lk])).rows[0].n, 0, "enlace quitado");
  eq((await as(null, "select count(*)::int n from public.moderation_log")).rows[0].n, 3, "tres acciones registradas");
});
await fails("no se comenta en un tema oculto", () => as(U, "insert into public.comments (topic_id, body) values ($1, 'Hola')", [t3]), "no está disponible");
await ok("el texto de los comentarios no aparece en el historial público", async () => {
  eq((await as(null, "select count(*)::int n from public.audit_log where table_name in ('comments', 'topics')")).rows[0].n, 0, "en audit_log");
});
await fails("el registro de moderación no se borra", () => owner("delete from public.moderation_log"), "solo escritura");
await ok("una cuenta suspendida no comenta ni abre temas; al levantarla, sí", async () => {
  await as(M, "select public.moderate('suspend', 'harassment', null, $1, 'Insultos repetidos', now() + interval '7 days')", [U2]);
  let blocked = false;
  try { await as(U2, "insert into public.comments (topic_id, body) values ($1, 'Hola')", [t1]); } catch (e) { blocked = e.message.includes("suspendida"); }
  if (!blocked) throw new Error("comentó suspendida");
  blocked = false;
  try { await as(U2, "select public.create_topic('Tema de cuenta suspendida')"); } catch (e) { blocked = e.message.includes("suspendida"); }
  if (!blocked) throw new Error("abrió tema suspendida");
  await as(M, "select public.moderate('unsuspend', 'other', null, $1, 'Apelación aceptada')", [U2]);
  await as(U2, "insert into public.comments (topic_id, body) values ($1, 'He vuelto.')", [t1]);
});
await ok("su autor borra su comentario y queda solo la marca", async () => {
  await as(U, "select public.delete_my_comment($1)", [c1]);
  eq((await as(null, "select status::text s, body, source_url from public.comments where id = $1", [c1])).rows[0], { s: "deleted", body: "[eliminado]", source_url: null }, "borrado");
});
await fails("nadie borra el comentario de otro", () => as(U, "select public.delete_my_comment($1)", [c2]), "no es tuyo");
await ok("su autor borra un tema sin respuestas de otros y deja de verse", async () => {
  const t = (await as(U, "select public.create_topic('Tema que se borrará sin respuestas') id")).rows[0].id;
  await as(U, "insert into public.comments (topic_id, body) values ($1, 'Mi propia nota.')", [t]);
  await as(U, "select public.delete_my_topic($1)", [t]);
  eq((await owner("select status::text s, title, summary from public.topics where id = $1", [t])).rows[0], { s: "deleted", title: "[eliminado]", summary: null }, "marca");
  eq((await as(null, "select count(*)::int n from public.topics where id = $1", [t])).rows[0].n, 0, "público");
  eq((await as(null, "select count(*)::int n from public.topic_feed where id = $1", [t])).rows[0].n, 0, "línea de tiempo");
});
await ok("un tema borrado con respuestas de otros las conserva, sin el nombre del autor", async () => {
  const t = (await as(U, "select public.create_topic('Tema con respuestas de otra persona', 'Resumen del autor') id")).rows[0].id;
  await as(U2, "insert into public.comments (topic_id, body) values ($1, 'Mi respuesta se queda.')", [t]);
  await as(U, "select public.delete_my_topic($1)", [t]);
  eq((await as(null, "select status::text s, title, summary, created_by_name n, comments from public.topic_feed where id = $1", [t])).rows[0],
    { s: "deleted", title: "[eliminado]", summary: null, n: null, comments: 1 }, "tema");
  eq((await as(null, "select body, topic_status::text ts from public.profile_comments where topic_id = $1 and author_id = $2", [t, U2])).rows[0],
    { body: "Mi respuesta se queda.", ts: "deleted" }, "perfil de quien respondió");
  let closed = false;
  try { await as(U2, "insert into public.comments (topic_id, body) values ($1, 'Otra más.')", [t]); } catch (e) { closed = e.message.includes("no está disponible"); }
  if (!closed) throw new Error("el tema borrado admitió un comentario");
});
await fails("nadie borra el tema de otro", () => as(U, "select public.delete_my_topic($1)", [t3]), "no es tuyo");
await fails("sin sesión no se borra un tema", () => as(null, "select public.delete_my_topic($1)", [t3]));
await ok("ya no existen hilos por legislador", async () => {
  eq((await owner("select count(*)::int n from information_schema.columns where table_schema = 'public' and table_name = 'comments' and column_name in ('person_id', 'measure_id', 'municipality')")).rows[0].n, 0, "columnas viejas");
});
await ok("las funciones internas de El Batey no se llaman por la API", async () => {
  for (const f of ["comments_before_insert()", "comment_votes_guard()", "comment_votes_count()", "source_tier(text)", "is_suspended(uuid)", "touch_topic()", "topic_links_before_insert()"])
    for (const r of ["anon", "authenticated"])
      if ((await owner(`select has_function_privilege('${r}', 'public.${f}', 'execute') p`)).rows[0].p) throw new Error(`${r} puede ejecutar ${f}`);
});

console.log("\nPerfiles públicos");
await ok("cada persona escribe su presentación y su pueblo; se limpian", async () => {
  await as(U2, "update public.profiles set bio = $2, municipality = 'Mayagüez' where id = $1", [U2, "  Vecina de Mayagüez.\u0007\r\n\r\n\r\n\r\nMe interesa el transporte.  "]);
  eq((await as(null, "select bio, municipality m from public.public_profiles where id = $1", [U2])).rows[0],
    { bio: "Vecina de Mayagüez.\n\nMe interesa el transporte.", m: "Mayagüez" }, "perfil");
  await as(U2, "update public.profiles set bio = '   ' where id = $1", [U2]);
  eq((await owner("select bio from public.profiles where id = $1", [U2])).rows[0].bio, null, "vacía = null");
});
await fails("una presentación de más de 280 caracteres se rechaza", () =>
  as(U2, "update public.profiles set bio = repeat('a', 281) where id = $1", [U2]));
await fails("un pueblo inexistente no va en el perfil", () =>
  as(U2, "update public.profiles set municipality = 'Atlantis' where id = $1", [U2]));
await fails("nadie cambia la presentación de otra persona", async () => {
  const r = await as(U, "update public.profiles set bio = 'X' where id = $1", [U2]);
  if (r.affectedRows === 0) throw new Error("bloqueado por RLS");
});
await ok("el historial muestra solo comentarios visibles en temas visibles", async () => {
  const ids = (await as(null, "select id from public.profile_comments where author_id = $1", [U2])).rows.map((x) => x.id);
  if (!ids.includes(c2)) throw new Error("falta un comentario visible");
  if (ids.includes(c3)) throw new Error("aparece el comentario oculto por moderación");
  eq((await as(U2, "select count(*)::int n from public.profile_comments where id = $1", [c3])).rows[0].n, 0, "su autora tampoco lo ve en el perfil");
  const u = (await as(null, "select topic_id from public.profile_comments where author_id = $1", [U])).rows.map((x) => x.topic_id);
  if (u.includes(t3)) throw new Error("aparece un comentario de un tema oculto");
});
await ok("el perfil cuenta temas y comentarios visibles", async () => {
  const r = (await as(null, "select topics, comments from public.public_profiles where id = $1", [U2])).rows[0];
  const c = (await as(null, "select count(*)::int n from public.profile_comments where author_id = $1", [U2])).rows[0].n;
  eq(r, { topics: 1, comments: c }, "conteos (el tema oculto no cuenta)");
});
await ok("la línea de tiempo trae el nombre de quien abrió el tema", async () => {
  eq((await as(null, "select created_by_name n from public.topic_feed where id = $1", [t2])).rows[0].n, "Vecina", "autora");
});

console.log("\nMi taller (privado)");
let wi, wp;
await ok("una persona guarda una idea y un pasaje en su taller", async () => {
  wi = (await as(U, "insert into public.workshop_ideas (title, notes) values ('Permisos', 'Comparar leyes') returning id")).rows[0].id;
  wp = (await as(U, "insert into public.workshop_passages (idea_id, doc_path, page, box, text) values ($1, $2, 1, '{500,1000,9000,600}', 'Pasaje guardado') returning id, owner_id", [wi, qp])).rows[0];
  eq(wp.owner_id, U, "dueño"); wp = wp.id;
});
await ok("nadie más ve el taller de otra persona", async () => {
  eq((await as(U2, "select count(*)::int n from public.workshop_ideas")).rows[0].n, 0, "ideas ajenas");
  eq((await as(U2, "select count(*)::int n from public.workshop_passages")).rows[0].n, 0, "pasajes ajenos");
  eq((await as(M, "select count(*)::int n from public.workshop_passages")).rows[0].n, 0, "ni moderación");
});
await fails("sin sesión no se lee ningún taller", () => as(null, "select * from public.workshop_ideas"));
await ok("otra persona no puede cambiar ni borrar lo ajeno", async () => {
  await as(U2, "update public.workshop_ideas set title = 'X' where id = $1", [wi]);
  await as(U2, "delete from public.workshop_passages where id = $1", [wp]);
  eq((await as(U, "select title from public.workshop_ideas where id = $1", [wi])).rows[0].title, "Permisos", "idea intacta");
  eq((await as(U, "select count(*)::int n from public.workshop_passages where id = $1", [wp])).rows[0].n, 1, "pasaje intacto");
});
await fails("un pasaje no se mete en la idea de otra persona", async () => {
  const w2 = (await as(U2, "insert into public.workshop_ideas (title) values ('Mía') returning id")).rows[0].id;
  await as(U, "update public.workshop_passages set idea_id = $1 where id = $2", [w2, wp]);
}, "no existe en su taller");
await fails("un pasaje de más de 300 caracteres se rechaza", () =>
  as(U, "insert into public.workshop_passages (doc_path, page, box, text) values ($1, 1, '{0,0,100,100}', repeat('a', 301))", [qp]));
await ok("el texto del pasaje no se reescribe; la nota sí", async () => {
  await as(U, "update public.workshop_passages set note = 'Revisar' where id = $1", [wp]);
  eq((await as(U, "select note from public.workshop_passages where id = $1", [wp])).rows[0].note, "Revisar", "nota");
});
await fails("el texto guardado no se puede cambiar", () => as(U, "update public.workshop_passages set text = 'Otro' where id = $1", [wp]));
await ok("borrar una idea deja sus pasajes sin idea", async () => {
  await as(U, "delete from public.workshop_ideas where id = $1", [wi]);
  eq((await as(U, "select idea_id from public.workshop_passages where id = $1", [wp])).rows[0].idea_id, null, "sin idea");
});

console.log("\nEliminar cuenta");
await ok("una persona elimina su propia cuenta y el historial se conserva", async () => {
  await as(E, "select public.delete_my_account()");
  eq((await owner("select count(*)::int n from public.profiles where id = $1", [E])).rows[0].n, 0, "perfil");
  eq((await owner("select count(*)::int n from public.change_requests where proposed_by is null")).rows[0].n > 0, true, "solicitudes anonimizadas");
});

console.log("\nDatos de la Asamblea Legislativa 2025–2029");
const ctx = { window: {} };
(await import("node:vm")).runInNewContext(readFileSync(join(root, "data/data.js"), "utf8"), ctx);
const PD = ctx.window.PR_DATA;
const countBy = (arr, f) => arr.reduce((o, x) => (o[f(x)] = (o[f(x)] || 0) + 1, o), {});
for (const [body, key] of [["senate", "senate-2025"], ["house", "house-2025"]]) {
  await ok(`los escaños de ${body} coinciden con la página, por partido`, async () => {
    const r = (await as(null, "select party_code p, count(*)::int n from public.memberships where body = $1 and term_id = '2025-2029' and ends_on is null group by 1 order by 1", [body])).rows;
    const exp = countBy(PD.members[key].members, (m) => m.party === "Ind." ? "IND" : m.party);
    eq(Object.fromEntries(r.map((x) => [x.p, x.n])), Object.fromEntries(Object.entries(exp).sort()), "escaños");
  });
}
await ok("todo dato importado cita una fuente con enlace", async () => {
  for (const t of ["parties", "terms", "people", "memberships", "leadership_roles", "measures", "measure_authors", "roll_calls", "roll_call_votes"]) {
    const n = (await as(null, `select count(*)::int n from public.${t} x left join public.sources s on s.id = x.source_id where s.url is null`)).rows[0].n;
    if (n) throw new Error(`${t}: ${n} filas sin fuente con enlace`);
  }
});
await ok("los conteos del Senado cuadran con los votos nombrados en el acta", async () => {
  const r = (await as(null, `select rc.id, rc.yes_count y, rc.no_count n,
      count(*) filter (where v.value = 'yes')::int vy, count(*) filter (where v.value = 'no')::int vn
    from public.roll_calls rc join public.roll_call_votes v on v.roll_call_id = rc.id
    join public.sources s on s.id = rc.source_id
    where rc.chamber = 'senate' and s.publisher = 'Senado de Puerto Rico' group by rc.id`)).rows;
  eq(r.length, PD.senVotes.list.length, "votaciones del Senado");
  for (const x of r) if (x.y !== x.vy || x.n !== x.vn) throw new Error("votación " + x.id + " no cuadra");
});
await ok("cada votación con todos sus votos nombrados cuadra con sus totales, categoría por categoría", async () => {
  const r = (await as(null, `select rc.id, rc.yes_count y, rc.no_count n, rc.abstain_count a, rc.absent_count x,
      count(*) filter (where v.value = 'yes')::int vy, count(*) filter (where v.value = 'no')::int vn,
      count(*) filter (where v.value = 'abstain')::int va, count(*) filter (where v.value = 'absent')::int vx
    from public.roll_calls rc join public.roll_call_votes v on v.roll_call_id = rc.id
    where rc.abstain_count is not null and rc.absent_count is not null group by rc.id
    having count(*) = rc.yes_count + rc.no_count + rc.abstain_count + rc.absent_count`)).rows;
  if (!r.length) throw new Error("ninguna votación completa");
  for (const x of r) if (x.y !== x.vy || x.n !== x.vn || x.a !== x.va || x.x !== x.vx) throw new Error("votación " + x.id + " no cuadra");
});
await ok("ninguna votación tiene más votos nombrados que su total", async () => {
  const n = (await as(null, `select count(*)::int n from (select rc.id from public.roll_calls rc join public.roll_call_votes v on v.roll_call_id = rc.id
    group by rc.id having count(*) > coalesce(rc.yes_count, 0) + coalesce(rc.no_count, 0) + coalesce(rc.abstain_count, 0) + coalesce(rc.absent_count, 0)) t`)).rows[0].n;
  eq(n, 0, "votaciones con votos de más");
});
await ok("cada voto es de un integrante del cuerpo que votó", async () => {
  const n = (await as(null, `select count(*)::int n from public.roll_call_votes v
    join public.roll_calls rc on rc.id = v.roll_call_id
    where not exists (select 1 from public.memberships m where m.person_id = v.person_id and m.body = rc.chamber)
      -- quien solo figura en las listas oficiales de votación (sin escaño cargado) cuenta si no está en otro cuerpo
      and (exists (select 1 from public.memberships m where m.person_id = v.person_id)
           or not exists (select 1 from public.people p where p.id = v.person_id and p.source_locator = 'Lista oficial de votación de la Cámara')
           or rc.chamber <> 'house')`)).rows[0].n;
  eq(n, 0, "votos fuera del cuerpo");
});
await ok("cada voto cae dentro de las fechas del escaño de quien votó", async () => {
  const n = (await as(null, `select count(*)::int n from public.roll_call_votes v
    join public.roll_calls rc on rc.id = v.roll_call_id
    join public.memberships m on m.person_id = v.person_id and m.body = rc.chamber
    where rc.voted_on < coalesce(m.starts_on, rc.voted_on) or rc.voted_on > coalesce(m.ends_on, rc.voted_on)`)).rows[0].n;
  eq(n, 0, "votos fuera del período del escaño");
});
await ok("el Distrito 31 de la Cámara tiene un solo representante a la vez", async () => {
  const r = (await as(null, `select p.full_name, m.ends_on::text e from public.memberships m join public.people p on p.id = m.person_id
    where m.body = 'house' and m.district = '31' order by m.ends_on nulls last`)).rows;
  eq(r.map((x) => x.full_name + ":" + x.e).join(" | "), "Vimarie Peña Dávila:2025-08-18 | Roberto J. López Román:null", "Distrito 31");
});
await ok("medidas, votaciones, autores, partidos y cuatrienio citan solo fuentes oficiales", async () => {
  for (const t of ["parties", "terms", "measures", "measure_authors", "measure_sponsors", "roll_calls", "roll_call_votes"]) {
    const n = (await as(null, `select count(*)::int n from public.${t} x join public.sources s on s.id = x.source_id where s.kind <> 'official'`)).rows[0].n;
    eq(n, 0, t + " con fuente no oficial");
  }
});
await ok("el voto de cada representante en las medidas de la Cámara es igual en la página y en la base", async () => {
  const COD = { yes: "y", no: "n", abstain: "a", absent: "ab" }, hoy = new Set(PD.members["house-2025"].members.map((m) => m.name));
  for (const v of PD.houseBills.list) {
    const r = (await as(null, `select rc.yes_count y, rc.no_count n, rc.abstain_count a, rc.absent_count ab, json_object_agg(p.full_name, x.value) v
      from public.roll_calls rc join public.measures m on m.id = rc.measure_id join public.roll_call_votes x on x.roll_call_id = rc.id join public.people p on p.id = x.person_id
      where m.code = $1 and rc.chamber = 'house' and rc.voted_on = $2 group by rc.id`, [v.m, v.d])).rows;
    eq(r.length, 1, v.m + " votaciones");
    for (const k of ["y", "n", "a", "ab"]) eq(r[0][k], v.t[k], v.m + " " + k);
    const db = Object.entries(r[0].v).filter(([n]) => hoy.has(n)).map(([n, x]) => n + ":" + COD[x]).sort().join("|");
    eq(db, Object.entries(v.nv).map(([n, x]) => n + ":" + x).sort().join("|"), v.m + " votos");
  }
});
await ok("la importación queda en el historial", async () => {
  const n = (await as(null, "select count(*)::int n from public.audit_log where table_name = 'roll_call_votes' and op = 'insert'")).rows[0].n;
  if (n === 0) throw new Error("sin registros");
});

console.log("\nAutores de las leyes (SUTRA)");
await ok("cada ley del cuatrienio tiene al menos un autor, con su fuente", async () => {
  const r = (await as(null, `select count(*)::int n from public.measures m where m.law_number like '%-202_'
    and not exists (select 1 from public.measure_sponsors s where s.measure_id = m.id)`)).rows[0].n;
  eq(r, 0, "leyes sin autores");
  const s = (await as(null, `select count(*)::int n from public.measure_sponsors s join public.sources f on f.id = s.source_id
    where f.url ~ '^https://sutra\\.oslpr\\.org/medidas/\\d+$'`)).rows[0].n;
  const t = (await as(null, "select count(*)::int n from public.measure_sponsors")).rows[0].n;
  eq(s, t, "autores con ficha de SUTRA como fuente");
});
await ok("cada autor que no es una delegación está atado a un legislador de su cuerpo", async () => {
  const r = (await as(null, `select count(*)::int n from public.measure_sponsors s where not s.is_group and (s.person_id is null
    or not exists (select 1 from public.memberships m where m.person_id = s.person_id and m.body = s.chamber))
    and not exists (select 1 from public.people p where p.id = s.person_id and p.full_name = 'Vimarie Peña Dávila')`)).rows[0].n;
  eq(r, 0, "autores sin atar o en otro cuerpo");
});
await ok("Ley 14-2025 (P. del S. 1): autor y 7 coautores, en el orden de SUTRA", async () => {
  const r = (await as(null, `select s.role, coalesce(p.full_name, s.name_source) n from public.measure_sponsors s
    join public.measures m on m.id = s.measure_id left join public.people p on p.id = s.person_id
    where m.code = 'P. del S. 1' order by s.position`)).rows;
  eq(r.length, 8, "autores"); eq(r[0], { role: "author", n: "Thomas Rivera Schatz" }, "primer autor");
  eq(r.filter((x) => x.role === "coauthor").length, 7, "coautores");
});
await ok("las medidas de administración quedan marcadas (Ley 1-2025: A-001)", async () => {
  const r = (await as(null, "select admin_code, admin_bill from public.measures where code = 'P. de la C. 267'")).rows[0];
  eq(r, { admin_code: "A-001", admin_bill: true }, "P. de la C. 267");
});
await fails("el público no puede añadir autores", () => as(U, `insert into public.measure_sponsors (measure_id, position, role, name_source, source_member_id, source_id)
  values (1, 1, 'author', 'Alguien', 'M-1', 1)`));

console.log("\nMedidas presentadas por los senadores (SUTRA)");
await ok("cada medida radicada tiene su ficha de SUTRA, su etapa y al menos un autor", async () => {
  const r = (await as(null, `select count(*)::int n,
      count(*) filter (where m.sutra_id is null or m.stage is null or m.kind_es is null)::int faltan,
      count(*) filter (where not exists (select 1 from public.measure_sponsors s where s.measure_id = m.id))::int sin_autor,
      count(*) filter (where not exists (select 1 from public.sources f where f.id = m.source_id))::int sin_fuente
    from public.measures m where m.filed_on is not null`)).rows[0];
  // La revisión diaria añade medidas nuevas: al menos las 2,609 iniciales, todas completas
  if (r.n < 2609) throw new Error("se esperaban al menos 2,609 medidas, hay " + r.n);
  eq(r, { n: r.n, faltan: 0, sin_autor: 0, sin_fuente: 0 }, "medidas radicadas");
});
await ok("Thomas Rivera Schatz figura en al menos 505 medidas, como en su página de SUTRA", async () => {
  const r = (await as(null, `select count(distinct m.id)::int n from public.measure_sponsors s join public.people p on p.id = s.person_id
    join public.measures m on m.id = s.measure_id where p.full_name = 'Thomas Rivera Schatz' and m.filed_on is not null`)).rows[0].n;
  if (r < 505) throw new Error("medidas: se esperaban al menos 505, hay " + r);
});
await ok("P. del S. 31: radicado el 2 ene. 2025, ley el 9 abr. 2025", async () => {
  const r = (await as(null, "select kind_es, filed_on::text, stage, stage_on::text, law_number, sutra_id from public.measures where code = 'P. del S. 31'")).rows[0];
  eq(r, { kind_es: "Proyecto del Senado", filed_on: "2025-01-02", stage: "ley", stage_on: "2025-04-09", law_number: "3-2025", sutra_id: 152420 }, "P. del S. 31");
});
await ok("una medida que ya estaba conserva su título y estado, y recibe el trámite", async () => {
  const r = (await as(null, "select title_es, stage, filed_on::text from public.measures where code = 'R. C. del S. 204'")).rows[0];
  eq(r, { title_es: "Por los 250 años de Estados Unidos, pide al Presidente y al Congreso admitir a Puerto Rico como estado.", stage: "aprobada_senado", filed_on: "2026-08-20" }, "R. C. del S. 204");
});
await ok("una medida nueva entra con el título y la etapa de SUTRA (R. del S. 1)", async () => {
  const r = (await as(null, "select origin, status_es, stage, title_en, law_number from public.measures where code = 'R. del S. 1'")).rows[0];
  eq(r, { origin: "senate", status_es: "Aprobada por el Senado", stage: "aprobada_senado", title_en: null, law_number: null }, "R. del S. 1");
});
await fails("la etapa solo admite los valores definidos", () => owner("update public.measures set stage = 'inventada' where code = 'R. del S. 1'"), "check");

console.log("\nMedidas presentadas por los representantes y vetos (SUTRA)");
const MC = JSON.parse(readFileSync(join(root, "data/fuentes/medidas-camara-2025.json"), "utf8")).medidas.filter((m) => m.camara_origen);
const MS2 = JSON.parse(readFileSync(join(root, "data/fuentes/medidas-senado-2025.json"), "utf8")).medidas.filter((m) => m.camara_origen);
await ok("cada medida de un representante está en la base con su ficha, su etapa y sus autores", async () => {
  const r = (await as(null, `select m.code, m.sutra_id, m.stage, (select count(*)::int from public.measure_sponsors s where s.measure_id = m.id) a
    from public.measures m where m.sutra_id = any($1::int[])`, [MC.map((m) => m.sutra)])).rows;
  const by = new Map(r.map((x) => [x.sutra_id, x]));
  const mal = MC.filter((m) => { const x = by.get(m.sutra); return !x || x.code !== m.medida || x.stage !== m.etapa || x.a !== m.autores.length; });
  eq(mal.map((m) => m.medida).slice(0, 5), [], "medidas que no cuadran con el archivo");
});
await ok("cada veto de SUTRA está en su medida, con su fecha; el expreso, con su PDF si SUTRA lo publica", async () => {
  const vet = [...MC, ...MS2].filter((m) => m.veto);
  if (vet.length < 168) throw new Error("se esperaban al menos 168 vetos, hay " + vet.length);
  const r = (await as(null, `select m.code, m.veto_es, m.veto_on::text f,
      exists (select 1 from public.measure_documents d where d.measure_id = m.id and d.doc_type = 'veto') pdf
    from public.measures m where m.veto_on is not null`)).rows;
  eq(r.length, vet.length, "medidas con veto");
  const by = new Map(r.map((x) => [x.code, x]));
  const mal = vet.filter((m) => { const x = by.get(m.medida); return !x || x.veto_es !== m.veto.evento || x.f !== m.veto.fecha || x.pdf !== !!m.veto.documento; });
  eq(mal.map((m) => m.medida).slice(0, 5), [], "vetos que no cuadran con el archivo");
});
await fails("un veto exige su evento y su fecha juntos", () => owner("update public.measures set veto_es = 'Veto Expreso', veto_on = null where code = 'R. del S. 1'"), "check");

console.log("\nNombramientos del gobernador (SUTRA)");
const NM = leerSi("data/fuentes/nombramientos-2025.json"), DNM = leerSi("data/fuentes/documentos-nombramientos-2025.json");
const AP_ST = { en_tramite: "in_process", confirmado: "confirmed", rechazado: "rejected", retirado: "withdrawn", expirado: "expired" };
await ok("cada nombramiento de SUTRA está en la base con su ficha, su estado, sus votos y sus eventos", async () => {
  if (!NM || NM.nombramientos.length < 490) throw new Error("se esperaban al menos 500 nombramientos en el archivo");
  const r = (await as(null, `select a.sutra_id, a.code, a.governor_id g, a.status, a.status_on::text so, a.senate_yes sy, a.house_yes hy, s.url,
      (select count(*)::int from public.appointment_events e where e.appointment_id = a.id) ev
    from public.appointments a join public.sources s on s.id = a.source_id`)).rows;
  eq(r.length, NM.nombramientos.length, "nombramientos");
  const by = new Map(r.map((x) => [x.sutra_id, x]));
  const mal = NM.nombramientos.filter((n) => { const x = by.get(n.sutra); return !x || x.code !== n.codigo_sutra || x.g !== "gonzalez" || x.status !== AP_ST[n.estado] ||
    x.so !== (n.estado_fecha || null) || x.sy !== (n.votos?.senado?.a_favor ?? null) || x.hy !== (n.votos?.camara?.a_favor ?? null) || x.url !== n.ficha || x.ev !== n.eventos.length; });
  eq(mal.map((n) => n.codigo_sutra).slice(0, 5), [], "nombramientos que no cuadran con el archivo");
});
await ok("cada PDF del trámite de un nombramiento está atado a él, con su fuente y su huella", async () => {
  const docs = DNM ? DNM.documentos : [];
  const r = (await as(null, `select d.storage_path, d.sha256, d.bytes, s.url, a.sutra_id from public.appointment_documents d
    join public.sources s on s.id = d.source_id join public.appointments a on a.id = d.appointment_id`)).rows;
  eq(r.length, docs.length, "documentos");
  const by = new Map(r.map((x) => [x.storage_path, x]));
  eq(docs.filter((d) => { const x = by.get(d.ruta); return !x || x.sha256 !== d.sha256 || x.bytes !== d.bytes || x.url !== d.url || x.sutra_id !== d.sutra_id; }).map((d) => d.ruta).slice(0, 3), [], "PDF que no cuadran");
});
await fails("nadie del público escribe nombramientos", () => as(U, "update public.appointments set status = 'confirmed'"));
await fails("un estado decidido exige el evento de SUTRA y su fecha", () => owner("update public.appointments set status_es = null, status_on = null where status = 'confirmed' and id = (select min(id) from public.appointments where status = 'confirmed')"), "check");

console.log("\nReglamentos de las agencias (Departamento de Estado)");
const RG = leerSi("data/fuentes/reglamentos-estado.json"), DRG = leerSi("data/fuentes/documentos-reglamentos-estado.json");
const RG_ST = { activo: "active", enmendado: "amended", derogado: "repealed" };
await ok("cada reglamento del registro está en la base con su agencia, su fecha, su estatus literal y la fuente", async () => {
  if (!RG || RG.reglamentos.length < 9000) throw new Error("se esperaban al menos 9,000 reglamentos en el archivo");
  const r = (await as(null, `select g.number, g.agency, g.filed_on::text f, g.status, g.status_es, g.pdf_url, g.removed_on::text rm, s.url
    from public.regulations g join public.sources s on s.id = g.source_id`)).rows;
  eq(r.length, RG.reglamentos.length, "reglamentos");
  const by = new Map(r.map((x) => [x.number + "|" + x.agency, x]));
  const mal = RG.reglamentos.filter((g) => { const x = by.get(g.numero + "|" + g.agencia); return !x || x.f !== (g.radicado || null) || x.status !== (RG_ST[(g.estatus || "").toLowerCase()] || null) ||
    x.status_es !== (g.estatus || null) || x.pdf_url !== g.pdf || x.rm !== (g.retirado || null) || x.url !== RG.url; });
  eq(mal.map((g) => g.numero).slice(0, 5), [], "reglamentos que no cuadran con el archivo");
});
await ok("la agencia se ata al organigrama solo por nombre igual o revisado a mano", async () => {
  const rev = JSON.parse(readFileSync(join(root, "data/fuentes/reglamentos-agencias.json"), "utf8")).revisadas;
  const r = (await as(null, "select agency, org_node from public.regulations where org_node is not null group by agency, org_node")).rows;
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const nodes = new Map(ctx.PR_DATA.org.nodes.map((n) => [n.id, n]));
  const f = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  eq(r.filter((x) => rev[x.agency] !== x.org_node && f(nodes.get(x.org_node)?.es || "") !== f(x.agency)).map((x) => x.agency), [], "agencias atadas sin regla");
  eq((await as(null, "select org_node from public.regulations where agency = 'Departamento del Trabajo y Recursos Humanos' limit 1")).rows[0].org_node, "trab", "DTRH");
});
await ok("cada PDF copiado de un reglamento está atado a él, con su fuente y su huella", async () => {
  const docs = DRG ? DRG.documentos : [];
  const r = (await as(null, `select d.storage_path, d.sha256, d.bytes, d.language, s.url, g.number, g.agency from public.regulation_documents d
    join public.sources s on s.id = d.source_id join public.regulations g on g.id = d.regulation_id`)).rows;
  eq(r.length, docs.length, "documentos");
  const by = new Map(r.map((x) => [x.storage_path, x]));
  eq(docs.filter((d) => { const x = by.get(d.ruta); return !x || x.sha256 !== d.sha256 || x.bytes !== d.bytes || x.url !== d.url || x.number !== d.reglamento || x.agency !== d.agencia || x.language !== d.idioma; }).map((d) => d.ruta).slice(0, 3), [], "PDF que no cuadran");
});
await ok("se busca sin importar acentos ni mayúsculas", async () => {
  const n = (await as(null, "select count(*)::int n from public.regulations where search like '%educacion%' and agency = 'Departamento de Educación'")).rows[0].n;
  if (n < 10) throw new Error("búsqueda sin acentos: " + n);
});
await fails("nadie del público escribe reglamentos", () => as(U, "update public.regulations set status = 'repealed'"));

console.log("\nLeyes de 1993 a 2024 (SUTRA)");
const LA = leerSi("data/fuentes/leyes-1993-2024-sutra.json"), DLA = leerSi("data/fuentes/documentos-leyes-1993-2024.json");
await ok("cada ley del listado está en la base con su título literal, su fecha, su documento y la fuente", async () => {
  if (!LA || LA.leyes.length < 7800) throw new Error("se esperaban al menos 7,800 leyes en el archivo");
  // «Documento en proceso»: aviso que SUTRA pone en lugar del texto; la ley queda sin documento y con nota
  const docs = new Map(DLA.documentos.filter((d) => !/^documento en proceso/i.test(d.archivo)).map((d) => [d.sutra_id, d]));
  const r = (await as(null, `select l.sutra_id, l.law_number, l.measure_code, l.title_es, l.signed_on::text f, l.doc_path, l.doc_sha256, l.doc_bytes, l.doc_url, jsonb_array_length(l.votes) v, s.url
    from public.past_laws l join public.sources s on s.id = l.source_id`)).rows;
  const con = LA.leyes.filter((l) => l.firma && l.titulo), by = new Map(r.map((x) => [x.sutra_id, x]));
  eq(r.length, con.length, "leyes");
  const mal = con.filter((l) => { const x = by.get(l.sutra), d = docs.get(l.sutra); return !x || x.law_number !== l.ley || x.measure_code !== l.medida || x.title_es !== l.titulo || x.f !== l.firma ||
    x.doc_path !== (d ? d.ruta : null) || x.doc_sha256 !== (d ? d.sha256 : null) || x.doc_bytes !== (d ? d.bytes : null) || x.v !== (l.votos || []).length || x.url !== LA.listado; });
  eq(mal.map((l) => l.ley).slice(0, 5), [], "leyes que no cuadran con el archivo");
});
await ok("los totales de los filtros cuadran con la lista del cuatrienio", async () => {
  const f = (await as(null, "select public.past_laws_facets('2017-01-02', '2021-01-02') f")).rows[0].f;
  const n = (await as(null, "select count(*)::int n, count(*) filter (where nature_pending)::int p, count(*) filter (where 'enmienda' = any(nature))::int e from public.past_laws where signed_on >= '2017-01-02' and signed_on < '2021-01-02'")).rows[0];
  eq([f.total, f.pending, f.nature.enmienda], [n.n, n.p, n.e], "totales");
});
await ok("los errores de SUTRA llevan una nota visible", async () => {
  const r = Object.fromEntries((await as(null, "select sutra_id, notes from public.past_laws where sutra_id in (100428, 129049)")).rows.map((x) => [x.sutra_id, x.notes || ""]));
  if (!/a 2 medidas distintas/.test(r[100428]) || !/Documento en proceso/.test(r[129049])) throw new Error("faltan notas: " + JSON.stringify(r));
  eq((await as(null, "select count(*)::int n from public.past_laws where doc_path is null and notes is null")).rows[0].n, 14, "leyes sin documento ni enlace en SUTRA (la 140-1997, repetida, ya lleva nota)");
});
await fails("nadie del público escribe leyes anteriores", () => as(U, "update public.past_laws set title_es = 'x'"));

console.log("\nInformes de auditoría de la Oficina del Contralor");
const CI = leerSi("data/fuentes/contralor-informes.json"), DCI = leerSi("data/fuentes/documentos-contralor-informes.json");
await ok("cada informe de la búsqueda de la OCPR está en la base con su entidad, su fecha, su tipo y la fuente", async () => {
  if (!CI || CI.informes.length < 4000) throw new Error("se esperaban al menos 4,000 informes en el archivo");
  const r = (await as(null, `select a.ocpr_id, a.number, a.entity, a.kind, a.published_on::text p, a.period_from::text d, a.period_to::text h, a.pdf_url, a.removed_on::text rm, s.url
    from public.audit_reports a join public.sources s on s.id = a.source_id`)).rows;
  eq(r.length, CI.informes.length, "informes");
  const by = new Map(r.map((x) => [x.ocpr_id, x]));
  const mal = CI.informes.filter((g) => { const x = by.get(g.id); return !x || x.number !== g.numero || x.entity !== g.entidad || x.kind !== g.tipo || x.p !== (g.publicado || null) ||
    x.d !== (g.desde || null) || x.h !== (g.hasta || null) || x.pdf_url !== g.url || x.rm !== (g.retirado || null) || x.url !== CI.url; });
  eq(mal.map((g) => g.numero).slice(0, 5), [], "informes que no cuadran con el archivo");
});
await ok("la entidad auditada se ata al organigrama solo por nombre igual o revisado a mano", async () => {
  const rev = JSON.parse(readFileSync(join(root, "data/fuentes/contralor-entidades.json"), "utf8")).revisadas;
  const r = (await as(null, "select entity, org_node from public.audit_reports where org_node is not null group by entity, org_node")).rows;
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const nodes = new Map(ctx.PR_DATA.org.nodes.map((n) => [n.id, n]));
  const f = (s) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  eq(r.filter((x) => rev[x.entity] !== x.org_node && f(nodes.get(x.org_node)?.es || "") !== f(x.entity)).map((x) => x.entity), [], "entidades atadas sin regla");
  if (r.length < 5) throw new Error("muy pocas entidades atadas: " + r.length);
});
await ok("cada PDF copiado de un informe está atado a él, con su fuente y su huella", async () => {
  const docs = DCI ? DCI.documentos : [];
  const r = (await as(null, `select d.storage_path, d.sha256, d.bytes, s.url, a.ocpr_id from public.audit_report_documents d
    join public.sources s on s.id = d.source_id join public.audit_reports a on a.id = d.audit_report_id`)).rows;
  eq(r.length, docs.length, "documentos");
  const by = new Map(r.map((x) => [x.storage_path, x]));
  eq(docs.filter((d) => { const x = by.get(d.ruta); return !x || x.sha256 !== d.sha256 || x.bytes !== d.bytes || x.url !== d.url || x.ocpr_id !== d.id; }).map((d) => d.ruta).slice(0, 3), [], "PDF que no cuadran");
});
await ok("se busca sin importar acentos ni mayúsculas", async () => {
  const n = (await as(null, "select count(*)::int n from public.audit_reports where search like '%educacion%'")).rows[0].n;
  if (n < 10) throw new Error("búsqueda sin acentos: " + n);
});
await fails("nadie del público escribe informes del Contralor", () => as(U, "update public.audit_reports set kind = 'X'"));

console.log("\nDocumentos de la Junta de Supervisión Fiscal");
const JS = leerSi("data/fuentes/jsf-documentos.json"), DJS = leerSi("data/fuentes/documentos-jsf.json");
await ok("cada registro de la biblioteca de la Junta está en la base con su lista, su fecha, sus enlaces y la fuente", async () => {
  if (!JS || JS.biblioteca.length < 9000 || JS.presupuesto.length < 4000 || JS.contratos.length < 2500) throw new Error("listas de la Junta incompletas en el archivo");
  const r = (await as(null, `select o.list, o.fomb_key, o.doc_date::text f, o.title_es, o.title_en, o.entity, o.amount::float8 m, o.status, o.urls, o.response_urls, o.removed_on::text rm, s.url
    from public.oversight_documents o join public.sources s on s.id = o.source_id`)).rows;
  const todos = ["biblioteca", "presupuesto", "contratos", "leyes"].flatMap((l) => JS[l].map((g) => ({ l, g })));
  eq(r.length, todos.length, "registros");
  const by = new Map(r.map((x) => [x.list + "|" + x.fomb_key, x]));
  const mal = todos.filter(({ l, g }) => { const x = by.get(l + "|" + g.id); if (!x) return true;
    const urls = l === "presupuesto" ? g.solicitud : g.url ? [g.url] : [];
    return x.f !== (g.fecha || null) || x.title_es !== (g.titulo_es || null) || (l === "biblioteca" && x.title_en !== (g.titulo_en || null)) || x.entity !== (g.entidad || null) ||
      x.m !== (g.monto ?? null) || x.status !== (g.estatus || null) || JSON.stringify(x.urls) !== JSON.stringify(urls) ||
      JSON.stringify(x.response_urls) !== JSON.stringify(l === "presupuesto" ? g.respuesta : []) || x.rm !== (g.retirado || null) || x.url !== JS.url; });
  eq(mal.map(({ l, g }) => l + " " + g.id).slice(0, 5), [], "registros que no cuadran con el archivo");
});
await ok("la entidad de la Junta se ata al organigrama solo por nombre igual o revisado a mano", async () => {
  const rev = JSON.parse(readFileSync(join(root, "data/fuentes/jsf-entidades.json"), "utf8")).revisadas;
  const r = (await as(null, "select entity, org_node from public.oversight_documents where org_node is not null group by entity, org_node")).rows;
  const ctx = {}; new Function("window", readFileSync(join(root, "data/data.js"), "utf8"))(ctx);
  const nodes = new Map(ctx.PR_DATA.org.nodes.map((n) => [n.id, n]));
  const f = (s) => (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  eq(r.filter((x) => rev[x.entity] !== x.org_node && f(nodes.get(x.org_node)?.en) !== f(x.entity) && f(nodes.get(x.org_node)?.es) !== f(x.entity)).map((x) => x.entity), [], "entidades atadas sin regla");
  if (r.length < 50) throw new Error("muy pocas entidades atadas: " + r.length);
});
await ok("cada archivo copiado de la Junta está en la base con su enlace oficial y su huella", async () => {
  const docs = DJS ? DJS.documentos : [];
  const r = (await as(null, "select original_url, storage_path, sha256, bytes from public.oversight_files")).rows;
  eq(r.length, docs.length, "copias");
  const by = new Map(r.map((x) => [x.storage_path, x]));
  eq(docs.filter((d) => { const x = by.get(d.ruta); return !x || x.sha256 !== d.sha256 || x.bytes !== d.bytes || x.original_url !== d.fuente; }).map((d) => d.ruta).slice(0, 3), [], "copias que no cuadran");
});
await ok("se busca en los documentos de la Junta sin importar acentos ni idioma del título", async () => {
  const r = (await as(null, "select count(*) filter (where search like '%carta%')::int es, count(*) filter (where search like '%letter%')::int en from public.oversight_documents where list = 'biblioteca'")).rows[0];
  if (r.es < 1000 || r.en < 1000) throw new Error("búsqueda: " + JSON.stringify(r));
});
await fails("nadie del público escribe documentos de la Junta", () => as(U, "update public.oversight_documents set status = 'X'"));

console.log("\nRepertorio de fuentes (Instituto de Estadísticas)");
await ok("el público lee entidades, productos y el calendario oficial", async () => {
  const r = (await as(null, `select (select count(*)::int from public.source_agencies where kind in ('pr', 'federal', 'municipal', 'privado')) a,
    (select count(*)::int from public.source_products where origin = 'instituto') p,
    (select count(*)::int from public.source_releases) c, (select count(*)::int from public.source_products where placement = 'structure') e`)).rows[0];
  eq(r, { a: 124, p: 814, c: 288, e: 102 }, "conteos");
});
await ok("cada fuente que cita la app está en el repertorio con su entidad; las noticias no se copian", async () => {
  const r = (await as(null, `select count(*)::int n, count(*) filter (where p.agency_id is null)::int sin_entidad,
      count(*) filter (where 'estructura/organigrama' = any(p.cited_in))::int org,
      count(*) filter (where a.kind = 'medio' and exists (select 1 from public.source_files f where f.product_id = p.id))::int noticias_copiadas,
      bool_or(p.agency_id = 'ogp' and p.url like '%FY27-Consolidado-por-Agencia%') ogp
    from public.source_products p join public.source_agencies a on a.id = p.agency_id where p.origin = 'citada' and p.category = 'Fuente citada'`)).rows[0];
  // + la ficha de cada medida de la Cámara y de cada nombramiento en SUTRA (3 dic. 2026), y el Registro de Reglamentos del Departamento de Estado (4 dic. 2026)
  // + las fuentes de las funciones del gobernante y del comisionado residente (10 dic. 2026)
  // + quién nombró a cada miembro de la Junta de Supervisión Fiscal (29 dic. 2026) y los distritos del Censo
  // + el registro de órdenes ejecutivas del Departamento de Estado y el informe R40555 del CRS (29 dic. 2026)
  // + el Informe Económico al Gobernador 2013 (30 dic. 2026)
  // + el presupuesto por concepto y origen de la OGP y las instrucciones de la planilla 2025 de Hacienda (30 dic. 2026)
  // + las nueve tablas municipales de la OGP (30 dic. 2026)
  // + el plan fiscal de 2026 y los bonos de Obligación General de 2022 (30 dic. 2026)
  // + el gasto por agencia, el IVU, las corporaciones, el Código de Incentivos, la OCDE y los informes de la Junta (30 dic. 2026)
  // - las 17 fuentes sin copia que solo citaba la «Cronología desde 1947», que se quitó (31 dic. 2026)
  eq(r, { n: 6501, sin_entidad: 0, org: 84, noticias_copiadas: 0, ogp: true }, "citadas");
  const c = (await as(null, `select count(*)::int n, count(*) filter (where f.sha256 is null or f.storage_path not like 'citadas/%')::int mal
    from public.source_files f join public.source_products p on p.id = f.product_id where p.origin = 'citada' and p.category = 'Fuente citada'`)).rows[0];
  eq(c, { n: 79, mal: 0 }, "copias de documentos citados");
});
await ok("todo producto lleva su fuente y todo lo de Estructura tiene agencia actual en el organigrama", async () => {
  const r = (await as(null, `select count(*) filter (where s.id is null)::int sin_fuente,
      count(*) filter (where p.placement = 'structure' and (a.org_node is null or a.relation = 'sucesora'))::int mal
    from public.source_products p left join public.sources s on s.id = p.source_id left join public.source_agencies a on a.id = p.agency_id`)).rows[0];
  eq(r, { sin_fuente: 0, mal: 0 }, "fuentes y agencias");
});
await ok("el IPC es del DTRH (recuadro trab) y su próxima fecha del calendario es el 28 dic. 2026", async () => {
  const r = (await as(null, `select a.org_node, min(r.scheduled_on)::text prox from public.source_products p join public.source_agencies a on a.id = p.agency_id
    join public.source_releases r on r.product_id = p.id and r.scheduled_on >= '2026-12-03' where p.id = 'indice-de-precios-al-consumidor-ipc' group by a.org_node`)).rows[0];
  eq(r, { org_node: "trab", prox: "2026-12-28" }, "IPC");
});
await ok("una agencia propuesta no se aplica sola: el producto queda sin agencia y en la caja", async () => {
  const r = (await as(null, "select count(*)::int n from public.source_products where proposed_agency_id is not null and (agency_id is not null or placement <> 'archive')")).rows[0].n;
  eq(r, 0, "propuestas aplicadas");
});
await ok("cada archivo del Instituto tiene copia en R2, huella y fecha de copia", async () => {
  const r = (await as(null, `select count(*)::int n, count(*) filter (where storage_path is null or sha256 is null or copied_at is null)::int faltan,
    count(distinct product_id)::int productos from public.source_files f
    where exists (select 1 from public.source_products p where p.id = f.product_id and p.origin = 'instituto')`)).rows[0];
  // La revisión diaria (fase 4) añade archivos nuevos: al menos los 6,239 iniciales, todos con copia
  if (r.n < 6239 || r.productos < 599) throw new Error("archivos: se esperaban al menos 6,239 de 599 informes, hay " + r.n + " de " + r.productos);
  eq(r.faltan, 0, "archivos sin copia");
});
await ok("el archivo de Accidentes fatales que el sitio puso en Delitos Tipo I lleva nota visible", async () => {
  const r = (await as(null, `select count(*) filter (where note like 'Inconsistencia%')::int n,
    bool_or(product_id = 'delitos-tipo-i' and file_name = 'Policia-AccidentesFatales-2026-10.zip' and note like 'Inconsistencia%«Accidentes fatales»%') af
    from public.source_files`)).rows[0];
  eq(r, { n: 6, af: true }, "notas");
});
await ok("leyes, votaciones, medidas, órdenes y fotos están en el repertorio con la misma copia en R2", async () => {
  const r = (await as(null, `select count(*)::int n, count(distinct p.id)::int colecciones,
      count(*) filter (where f.copied_at is null or f.sha256 is null)::int sin_copia,
      count(*) filter (where p.id = 'ordenes-ejecutivas')::int ordenes,
      count(*) filter (where p.id like 'votaciones-%')::int votaciones,
      bool_and(case when p.id like 'votaciones-senado%' then p.agency_id = 'sen' when p.id like 'votaciones-camara%' then p.agency_id = 'cam' else true end) camaras
    from public.source_files f join public.source_products p on p.id = f.product_id where p.category = 'Documento de la app'`)).rows[0];
  // + la colección de vetos expresos (56 PDF al crearla), los PDF de las sesiones del Senado (60) y la Cámara (12), los del trámite de los nombramientos (1,856)
  // y los de los reglamentos radicados desde 2025 (216 al crear la colección, 4 dic. 2026) y los informes del Contralor publicados desde 2025 (142),
  // y el texto de las leyes de 1993 a 2024 (7,815: una colección por cuatrienio) y los informes de comisión y entirillados (2,572)
  eq(r, { n: 3893 + 56 + 72 + 1856 + 216 + 142 + 7815 + 2572 + 813, colecciones: 37, sin_copia: 0, ordenes: 2192, votaciones: 1116, camaras: true }, "documentos de la app");
});
await fails("nadie del público escribe en el repertorio", () => as(U, "insert into public.source_agencies (id, name, kind) values ('xx', 'Prueba', 'pr')"));
await fails("un archivo copiado exige ruta, huella, tamaño y fecha de copia juntos", () =>
  owner("insert into public.source_files (product_id, original_url, storage_path) values ('delitos-tipo-i', 'https://example.org/a.pdf', 'estadisticas/a.pdf')"), "check");

console.log("\nRecetas de extracción y datos extraídos");
const REC = leerSi("data/fuentes/recetas-extraccion.json"), DX = leerSi("data/fuentes/datos-extraidos.json");
await ok("cada receta del archivo está en la base, atada a su informe del repertorio", async () => {
  const r = (await as(null, "select r.id, r.method, p.id is not null tiene from public.extraction_recipes r left join public.source_products p on p.id = r.product_id order by r.id")).rows;
  eq(r.map((x) => [x.id, x.method, x.tiene]), (REC?.recetas || []).map((x) => [x.id, x.metodo, true]).sort((a, b) => a[0] < b[0] ? -1 : 1), "recetas");
});
await ok("el público solo ve los datos publicados, cada uno con su archivo copiado", async () => {
  const pub = (DX?.valores || []).filter((v) => v.estado === "publicado");
  const r = (await as(null, `select v.id, v.status, f.sha256 from public.extracted_values v
    join public.source_files f on f.product_id = v.product_id and f.original_url = v.original_url order by v.id`)).rows;
  eq(r.length, pub.length, "datos visibles");
  const by = new Map((DX?.valores || []).map((v) => [v.id, v]));
  for (const x of r) { const v = by.get(x.id); if (!v || x.status !== "publicado" || x.sha256 !== v.sha256) throw new Error("no coincide: " + x.id); }
  const todos = (await owner("select count(*)::int n from public.extracted_values")).rows[0].n;
  eq(todos, (DX?.valores || []).length, "datos en la base (publicados y pendientes)");
});
await fails("un dato pendiente exige su motivo", () => owner(`insert into public.extracted_values (id, recipe_id, field, org_node, value_num, period, product_id, original_url, method, status, extracted_at)
  select 'ffffffffff', r.id, 'puestos_ocupados', 'corr', 1, '2026-01', f.product_id, f.original_url, 'tabla', 'pendiente', now()
  from public.extraction_recipes r join public.source_files f on f.product_id = r.product_id limit 1`), "check");
await fails("un dato de PDF exige página y modelo", () => owner(`insert into public.extracted_values (id, recipe_id, field, org_node, value_num, period, product_id, original_url, method, status, extracted_at)
  select 'fffffffffe', r.id, 'puestos_ocupados', 'corr', 1, '2026-01', f.product_id, f.original_url, 'claude', 'publicado', now()
  from public.extraction_recipes r join public.source_files f on f.product_id = r.product_id limit 1`), "check");
await fails("nadie del público escribe datos extraídos", () => as(U, `insert into public.extracted_values (id, recipe_id, field, value_num, period, product_id, original_url, method, status, extracted_at)
  values ('eeeeeeeeee', 'x', 'campo', 1, '2026-01', 'x', 'https://x', 'tabla', 'publicado', now())`));

console.log("\nPestaña Economía");
await ok("cada serie de Economía está en la base igual que en su archivo, y cada cifra lleva su documento del repertorio", async () => {
  const E = leerSi("data/fuentes/economia-series.json").series;
  const r = (await as(null, "select series_id k, year a, value_num::float8 v, status e, locator l from public.economic_values where org_node is null and series_id not like 'presupuesto%' order by 1, 2")).rows;
  eq(r, Object.keys(E).sort().flatMap((k) => E[k].puntos.map((p) => ({ k, a: p.a, v: p.v, e: p.e ?? null, l: p.lugar }))), "cifras");
  const c = (await as(null, "select count(*) filter (where f.id is null)::int n from public.economic_values v left join public.source_files f on f.product_id = v.product_id and f.storage_path = v.storage_path and f.sha256 = v.sha256 where v.storage_path like 'citadas/%' or v.storage_path not similar to '(jsf|leyes)/%'")).rows[0].n;
  eq(c, 0, "cifras cuya copia no está en el repertorio");
});
await ok("la deuda: las partes de antes suman el total y cada año hasta 2046 se pagan $1,150 millones (más los de apreciación de capital)", async () => {
  const r = (await as(null, "select series_id k, year a, value_num::float8 v from public.economic_values where series_id like 'deu\\_%' or series_id in ('sv_go', 'sv_cofina')")).rows, de = (k, a) => r.find((x) => x.k === k && x.a === a)?.v;
  const P = ["gob", "cofina", "aee", "act", "bgf", "aaa"], sum = (a) => P.reduce((t, k) => t + de("deu_" + k, a), 0);
  eq([sum(2016), Math.abs(sum(2026) - de("deu_total", 2026)) <= 500], [de("deu_total", 2016), true], "partes");
  eq(Array.from({ length: 21 }, (_, i) => 2026 + i).filter((a) => Math.abs(de("sv_go", a) + de("sv_cofina", a) - 1150) > 0.2), [], "años que no dan el total");
  eq(r.filter((x) => x.k === "sv_cofina").length, 33, "años de COFINA");
});
await ok("el presupuesto de cada entidad está en la base igual que en la página, con su documento de la OGP", async () => {
  const js = readFileSync(join(root, "data/data.js"), "utf8"), O = JSON.parse(js.slice(js.indexOf("{"), js.lastIndexOf("}") + 1)).org;
  const r = (await as(null, "select org_node n, year y, value_num::float8 v from public.economic_values where series_id = 'presupuesto'")).rows, by = new Map(r.map((x) => [x.n + "|" + x.y, x.v]));
  const mal = [["null", O.total], ...O.nodes.filter((n) => n.bud?.c).map((n) => [n.id, n.bud.c])].flatMap(([id, c]) => c.map((v, i) => [id, 2025 + i, v])).filter(([id, y, v]) => v != null && by.get(id + "|" + y) !== v);
  eq(mal, [], "presupuestos que no coinciden");
});
await ok("las cifras de los informes de la Junta y del Código Municipal citan la misma copia que ya guarda la app", async () => {
  const R = new Map([...leerSi("data/fuentes/documentos-jsf.json").documentos, ...leerSi("data/fuentes/documentos-leyes-1993-2024.json").documentos].map((d) => [d.ruta, d.sha256]));
  const r = (await as(null, "select distinct storage_path r, sha256 h from public.economic_values where storage_path similar to '(jsf|leyes)/%'")).rows;
  eq([r.length > 5, r.filter((x) => R.get(x.r) !== x.h)], [true, []], "copias");
});
await ok("el gasto de cada agencia suma su total por concepto y por programa, y el del presupuesto que muestra la página", async () => {
  const mal = (await as(null, `select agency_code, year from public.agency_spending group by 1, 2 having abs(sum(amount_k) filter (where kind = 'concepto') - max(amount_k) filter (where kind = 'total')) > 12
    or abs(sum(amount_k) filter (where kind = 'programa') - max(amount_k) filter (where kind = 'total')) > 12`)).rows;
  eq(mal, [], "agencias que no suman");
  const js = readFileSync(join(root, "data/data.js"), "utf8"), O = JSON.parse(js.slice(js.indexOf("{"), js.lastIndexOf("}") + 1)).org;
  const t = (await as(null, "select org_nodes n, year y, amount_k::float8 v from public.agency_spending where kind = 'total'")).rows, by = new Map(t.flatMap((x) => x.n.map((n) => [n + "|" + x.y, x.v])));
  eq(O.nodes.filter((n) => n.bud?.c.some(Boolean)).filter((n) => n.bud.c.some((v, i) => Math.abs((v || 0) - by.get(n.id + "|" + (2025 + i))) > 60 || !by.has(n.id + "|" + (2025 + i)))).map((n) => n.id), [], "entidades");
  eq([0, 1, 2].map((i) => Math.abs(t.filter((x) => x.y === 2025 + i).reduce((a, x) => a + x.v, 0) - O.total[i]) < 60), [true, true, true], "total del gobierno");
});
await fails("nadie del público escribe el gasto de las agencias", () => as(U, "update public.agency_spending set amount_k = 0"));
await fails("nadie del público escribe cifras de Economía", () => as(U, "update public.economic_values set value_num = 0"));

console.log("\nBúsqueda del encabezado (medidas y órdenes ejecutivas)");
const busca = (q, n) => as(null, "select * from public.buscar($1, $2)", [q, n || 10]);
await ok("sin acentos y en español: «comision» encuentra «Comisión»", async () => {
  const r = (await busca("comision")).rows;
  if (!r.length || !r.some((x) => /comisi[oó]n/i.test(x.title))) throw new Error("no encontró nada con «Comisión»");
});
await ok("hasta n por tipo y el total de cada tipo", async () => {
  const r = (await busca("salud", 3)).rows;
  for (const k of ["measure", "order"]) {
    const t = r.filter((x) => x.kind === k);
    if (t.length > 3) throw new Error(k + ": más de 3");
    if (t.length && Number(t[0].total) < t.length) throw new Error(k + ": total menor que lo mostrado");
  }
});
await ok("el número exacto de una medida va primero, sin importar puntos ni espacios", async () => {
  const m = (await owner("select code from public.measures where law_number is null and code like 'P. del S. %' order by id limit 1")).rows[0];
  if (!m) throw new Error("no hay medidas en las migraciones");
  const r = (await busca(m.code.replace(/[. ]/g, "").toLowerCase())).rows.filter((x) => x.kind === "measure");
  eq(r[0] && r[0].code, m.code, "primera medida"); eq(r[0].exact, true, "exacta");
});
await ok("las leyes no salen (ya se buscan en la página)", async () => {
  const l = (await owner("select code from public.measures where law_number is not null limit 1")).rows[0];
  eq((await busca(l.code)).rows.filter((x) => x.kind === "measure" && x.code === l.code).length, 0, "ley en los resultados");
});
await ok("una orden ejecutiva por su número, con o sin ceros", async () => {
  const o = (await owner("select number from public.executive_orders where number ~ '^OE-2026-0[0-9][0-9]$' order by number limit 1")).rows[0];
  if (!o) throw new Error("no hay órdenes de 2026 en las migraciones");
  const [, y, nn] = /^OE-(\d{4})-0*(\d+)$/.exec(o.number);
  for (const q of [o.number, `oe ${y}-${nn}`, `OE-${y}-${nn}`]) {
    const r = (await busca(q)).rows.filter((x) => x.kind === "order");
    eq(r.length, 1, "órdenes para " + q); eq(r[0].code, o.number, "número"); eq(r[0].exact, true, "exacta");
  }
});
await ok("una búsqueda vacía o solo con signos no devuelve nada", async () => {
  eq((await busca("")).rows.length, 0, "vacía"); eq((await busca("- ,")).rows.length, 0, "signos");
});
await fails("la función no escribe: el público no cambia medidas a través de ella", () => as(null, "update public.measures set title_es = 'x' where id = (select id from public.measures limit 1) returning id").then((r) => { if (!r.rows.length) throw new Error("nada cambiado"); }));

console.log("\nProyectos de ley en trámite");
const tram = async (paso, q, lim, desde) => (await as(null, "select public.tramite($1, $2, $3, $4) t", [paso, q || "", lim || 50, desde || 0])).rows[0].t;
await ok("solo proyectos vivos y sin número de ley, los más avanzados primero y sin repetir entre páginas", async () => {
  const n = (await owner(`select count(*)::int n from public.measures where kind_es in ('Proyecto del Senado', 'Proyecto de la Cámara') and law_number is null
    and stage in ('radicada', 'comision', 'aprobada_senado', 'aprobada_camara', 'aprobada_ambos', 'gobernador')`)).rows[0].n;
  const a = await tram(null), b = await tram(null, "", 50, 50);
  eq(a.all, n, "todos"); eq(a.total, n, "sin filtro"); eq(a.rows.length, 50, "página");
  eq(Object.values(a.steps).reduce((s, x) => s + x, 0), n, "suma de los pasos");
  eq(a.rows[0].step, "fortaleza", "primero lo enviado a La Fortaleza");
  if (!a.rows.filter((r) => r.step === "fortaleza").every((r) => /^Enviado /.test(r.last))) throw new Error("«fortaleza» con otro evento después");
  eq(new Set([...a.rows, ...b.rows].map((r) => r.code)).size, 100, "filas distintas");
});
await ok("filtra por paso y busca sin acentos ni puntos", async () => {
  const c = await tram("conferencia"); eq(c.total, c.steps.conferencia, "total del paso");
  if (!c.rows.length || !c.rows.every((r) => r.step === "conferencia")) throw new Error("paso equivocado");
  const v = await tram("ambos,conferencia"); eq(v.total, v.steps.ambos + v.steps.conferencia, "dos pasos a la vez");
  if (!v.rows.every((r) => r.step === "ambos" || r.step === "conferencia")) throw new Error("paso ajeno");
  const k = await tram("comision,sin_accion,negativo");
  for (const p of ["comision", "sin_accion", "negativo"]) if (!(k.steps[p] > 0)) throw new Error("sin proyectos en «" + p + "»");
  eq(k.total, k.steps.comision + k.steps.sin_accion + k.steps.negativo, "los tres grupos de comisión");
  eq((await owner("select count(*)::int n from public.measures where (stage = 'comision') <> (committee_action is not null) and sutra_id is not null and kind_es like 'Proyecto%'")).rows[0].n, 0, "lo que hizo la comisión solo en las que siguen en ella");
  const r = await tram(null, c.rows[0].code.toLowerCase().replace(/\./g, ""));
  if (!r.rows.some((x) => x.code === c.rows[0].code)) throw new Error("no lo encontró por su número");
  if (!(await tram(null, "educacion")).rows.some((x) => /educaci[óo]n/i.test(x.title))) throw new Error("no encontró «educación»");
  eq((await tram(null, "zzzzqq")).total, 0, "sin resultados");
});

await ok("un número que SUTRA repite no esconde a la otra medida (P. del S. 701)", async () => {
  const r = (await tram(null, "P. del S. 701")).rows.filter((x) => /^P\. del S\. 701\b/.test(x.code)).map((x) => [x.code, x.sutra, x.step]).sort((a, b) => a[1] - b[1]);
  eq(r, [["P. del S. 701", 158117, "negativo"], ["P. del S. 701 (ficha 163292)", 163292, "radicada"]], "las dos fichas");
  const n = (await owner("select count(distinct sutra_id)::int n from public.measures where sutra_id is not null")).rows[0].n;
  const F = new Set(["senado", "camara"].flatMap((c) => JSON.parse(readFileSync(join(root, `data/fuentes/medidas-${c}-2025.json`), "utf8")).medidas.filter((m) => m.camara_origen).map((m) => m.sutra)));
  eq([...F].length <= n, true, "cada ficha del archivo tiene su fila");
});

console.log("\nEl Batey: publicaciones, iniciativas y revisión");
{
  const O = await mk("Organizadora"), P1 = await mk("Vecino 1"), P2 = await mk("Vecina 2"), Mo = await mk("Revisora");
  await as(A, "select public.grant_role($1, 'moderator')", [Mo]);
  const post = async (u, ...a) => (await as(u, `select public.create_post(${a.map((_, k) => "$" + (k + 1)).join(", ")}) r`, a)).rows[0].r;
  const feed = async (u, args = "") => (await as(u, `select public.batey_feed(${args}) r`)).rows[0].r;
  const ayer = "2020-01-01", luego = "2099-01-02";
  let ini, abre;
  await ok("abrir una iniciativa la publica, y quien organiza cuenta como la primera persona", async () => {
    const r = await post(O, "La cancha no tiene líneas desde hace años.", "Caguas", null, JSON.stringify({ title: "Pintar la cancha del barrio", on: luego, at: "09:00", place: "Cancha del barrio", goal: 12, needs: ["Rodillos", " ", "Agua"] }));
    ini = r.initiative_id; abre = r.id; eq(r.review, false, "sin revisión");
    const v = (await as(null, "select title, moment, municipality m, initiative from public.batey_posts where id = $1", [abre])).rows[0];
    eq([v.title, v.moment, v.m, v.initiative.people, v.initiative.at, v.initiative.goal], ["Pintar la cancha del barrio", "start", "Caguas", 1, "09:00", 12], "publicación");
    eq((await as(null, "select label from public.initiative_needs where initiative_id = $1 order by id", [ini])).rows.map((x) => x.label), ["Rodillos", "Agua"], "qué hace falta");
  });
  await fails("una fecha pasada se rechaza", () => post(O, "Texto", "Caguas", null, JSON.stringify({ title: "Algo que ya pasó", on: ayer })), "ya pasó");
  await fails("sin sesión no se publica", () => post(null, "Hola a todos"));
  await fails("sin texto no se publica", () => post(P1, "   "), "Escriba algo");
  await ok("«Me apunto» suma una vez, se puede quitar y nadie ve quién va", async () => {
    eq((await as(P1, "select public.join_initiative($1) n", [ini])).rows[0].n, 2, "se apunta");
    eq((await as(P1, "select public.join_initiative($1) n", [ini])).rows[0].n, 2, "dos veces cuenta una");
    eq((await as(P2, "select public.join_initiative($1) n", [ini])).rows[0].n, 3, "otra persona");
    eq((await as(P2, "select public.join_initiative($1, false) n", [ini])).rows[0].n, 2, "se quita");
    eq((await as(null, "select count(*)::int n from public.initiative_members")).rows[0].n, 0, "público");
    eq((await as(O, "select count(*)::int n from public.initiative_members where user_id <> $1", [O])).rows[0].n, 0, "quien organiza tampoco ve nombres");
  });
  await fails("quien organiza no se quita", () => as(O, "select public.join_initiative($1, false)", [ini]), "Quien organiza");
  await fails("no se escribe directo en quién va", () => as(P1, "insert into public.initiative_members values ($1, $2)", [ini, P2]));
  await ok("llevar algo también apunta a la persona; quitarse lo suelta", async () => {
    const n = (await owner("select id from public.initiative_needs where initiative_id = $1 order by id limit 1", [ini])).rows[0].id;
    eq((await as(P2, "select public.take_need($1) n", [n])).rows[0].n, 1, "lo lleva");
    eq((await owner("select people n from public.initiatives where id = $1", [ini])).rows[0].n, 3, "va");
    await as(P2, "select public.join_initiative($1, false)", [ini]);
    eq((await owner("select people n from public.initiative_needs where id = $1", [n])).rows[0].n, 0, "lo suelta");
  });
  await ok("un avance lo publica quien va, con el pueblo de la iniciativa", async () => {
    const r = await post(P1, "¡Llegó la pintura!", "Ponce", ini);
    eq((await as(null, "select municipality m, moment from public.batey_posts where id = $1", [r.id])).rows[0], { m: "Caguas", moment: "update" }, "avance");
  });
  await fails("quien no va no publica avances", () => post(P2, "Yo opino que no", null, ini), "quien va");
  await ok("apoyar suma una vez y no se apoya lo propio", async () => {
    eq((await as(P1, "select public.like_topic($1) n", [abre])).rows[0].n, 1, "apoyo");
    eq((await as(P1, "select public.like_topic($1) n", [abre])).rows[0].n, 1, "repetido");
    let own = false; try { await as(O, "select public.like_topic($1)", [abre]); } catch (e) { own = e.message.includes("propia"); }
    eq(own, true, "lo propio");
    eq((await as(null, "select count(*)::int n from public.topic_likes")).rows[0].n, 0, "privado");
  });
  await fails("solo quien organiza cambia la iniciativa", () => as(P1, "select public.update_initiative($1, null, null, 'Otro sitio', 5)", [ini]), "Solo quien organiza");
  let tel;
  await ok("un teléfono, un correo o un Seguro Social esperan por revisión; una cifra cualquiera no", async () => {
    for (const x of ["Llame al 787-555-0123", "Llame al (939) 555 0123", "Escriba a vecina@example.com", "7875550123 para detalles", "Mi número es 123-45-6789"]) eq((await owner("select public.has_personal_data($1) h", [x])).rows[0].h, true, x);
    for (const x of ["Ley 81-1912 y Ley 256-2026", "El 2 de enero de 2027 a las 9:00", "Costó $1,200,000 en 2025-2026", "OE-2026-035", "PR-52 km 20.5"]) eq((await owner("select public.has_personal_data($1) h", [x])).rows[0].h, false, x);
    const r = await post(P2, "Se vende leña, llame al 787-555-0123", "Ponce"); tel = r.id;
    eq(r.review, true, "espera");
    eq((await as(null, "select count(*)::int n from public.batey_posts where id = $1", [tel])).rows[0].n, 0, "público");
    eq((await as(P2, "select review from public.batey_posts where id = $1", [tel])).rows[0].review, "pending", "su autora la ve");
    const e = await post(P2, null, "Ponce", null, JSON.stringify({ title: "Limpiar la quebrada", place: "Llame al 787-555-0123" }));
    eq(e.review, true, "lugar de la iniciativa");
    eq((await as(null, "select count(*)::int n from public.initiatives where id = $1", [e.initiative_id])).rows[0].n, 0, "la iniciativa tampoco se ve");
    await as(P2, "select public.delete_my_topic($1)", [e.id]);
  });
  await fails("create_topic tampoco se salta la revisión", async () => {
    const t = (await as(P2, "select public.create_topic('Escriba a vecina@example.com') id")).rows[0].id;
    if ((await as(null, "select count(*)::int n from public.topics where id = $1", [t])).rows[0].n === 0) throw new Error("en revisión");
  }, "en revisión");
  await fails("solo moderación ve la cola", () => as(P1, "select public.review_queue()"), "Solo un moderador");
  await fails("nadie se aprueba a sí mismo", () => as(P2, "select public.review_topic($1, true)", [tel]), "Solo un moderador");
  await ok("moderación aprueba lo que esperaba y queda constancia", async () => {
    const q = (await as(Mo, "select public.review_queue() r")).rows[0].r;
    eq(q.some((x) => x.id === tel && x.pending), true, "en la cola");
    await as(Mo, "select public.review_topic($1, true)", [tel]);
    eq((await as(null, "select review from public.batey_posts where id = $1", [tel])).rows, [{ review: null }], "visible");
    eq((await as(null, "select action::text a from public.moderation_log where topic_id = $1", [tel])).rows, [{ a: "restore" }], "registro");
  });
  await ok("lo reportado no sube hasta revisarse, y el reporte es privado", async () => {
    for (const u of [O, P1]) await as(u, "select public.like_topic($1)", [tel]);
    await as(O, "insert into public.topic_reports (topic_id, reason, note) values ($1, 'spam', 'Es un anuncio')", [tel]);
    eq((await as(P1, "select count(*)::int n from public.topic_reports")).rows[0].n, 0, "privado");
    const f = await feed(null, "null, false, null, false, 50");
    eq(f.filter((x) => !["update", "start"].includes(x.moment)).at(-1).id, tel, "queda al final");
    eq(f.every((x) => !("held" in x) && !("score" in x)), true, "no se dice que está reportada");
    await as(Mo, "select public.review_topic($1, false, 'spam')", [tel]);
    eq((await as(null, "select count(*)::int n from public.batey_posts where id = $1", [tel])).rows[0].n, 0, "oculta");
  });
  await ok("la línea de tiempo: el pueblo propio aparte, una publicación por iniciativa y espacio para lo nuevo", async () => {
    await owner("update public.topics set created_at = now() - interval '5 days' where created_by is distinct from $1 and id <> $2", [P1, abre]);
    const ids = [];
    for (const [w, n] of [["Culebra", 20], ["San Juan", 20], ["Mayagüez", 3], ["Aguada", 2], ["Moca", 1]]) {
      const id = (await owner("insert into public.topics (title, body, municipality, created_by, created_at, likes) values ('Prueba de ' || $1, 'Texto', $1, $2, now() - interval '3 days', $3) returning id", [w, O, n])).rows[0].id; ids.push(id);
    }
    const nuevo = (await post(P2, "Acaba de abrir el huerto", "Lares")).id;
    const f = await feed(null, "null, false, 'Caguas'"), at = (id) => f.findIndex((x) => x.id === id);
    eq(f.some((x) => x.municipality === "Caguas"), false, "Caguas va aparte");
    eq([at(ids[0]) < at(ids[1]), at(ids[1]) < at(ids[2])], [true, true], "20 personas pesan más en Culebra que en San Juan");
    eq(at(nuevo), 4, "lo nuevo en el quinto espacio");
    const c = await feed(null, "array['Caguas']");
    eq(c.length, 1, "la iniciativa sale una vez"); eq(c[0].moment, "update", "con lo más reciente");
    eq((await feed(null, "array['Caguas'], false, null, true")).length, 1, "por hora, también una");
    eq(new Set([...(await feed(null, "null, false, null, false, 3, 0")), ...(await feed(null, "null, false, null, false, 3, 3"))].map((x) => x.id)).size, 6, "páginas sin repetir");
    eq((await feed(null, "null, true, null, true, 50")).every((x) => x.municipality === null), true, "todo el país");
    eq((await as(null, "select public.batey_places() r")).rows[0].r.some((x) => x.town === "Lares" && x.n === 1), true, "pueblos");
  });
  await ok("lograda: queda cerrada con su publicación, y ya nadie se apunta", async () => {
    const r = (await as(O, "select public.close_initiative($1, true, '¡Quedó pintada!') r", [ini])).rows[0].r;
    eq((await as(null, "select moment, initiative ->> 'status' s from public.batey_posts where id = $1", [r.id])).rows[0], { moment: "done", s: "done" }, "lograda");
    let no = false; try { await as(P2, "select public.join_initiative($1)", [ini]); } catch (e) { no = e.message.includes("no está disponible"); }
    eq(no, true, "cerrada");
  });
  await ok("borrar la publicación que abrió la iniciativa la cancela y quita el texto", async () => {
    const r = await post(P1, "Algo para borrar", "Lares", null, JSON.stringify({ title: "Limpiar la plaza", place: "Plaza" }));
    await as(P2, "select public.join_initiative($1)", [r.initiative_id]);
    await as(P1, "select public.delete_my_topic($1)", [r.id]);
    eq((await owner("select body, status::text s from public.topics where id = $1", [r.id])).rows[0], { body: null, s: "deleted" }, "sin texto");
    eq((await as(null, "select count(*)::int n from public.initiatives where id = $1", [r.initiative_id])).rows[0].n, 0, "público");
    eq((await as(P2, "select status, place from public.initiatives where id = $1", [r.initiative_id])).rows[0], { status: "cancelled", place: null }, "quien iba se entera");
  });
  await ok("al borrarse una cuenta, los totales bajan", async () => {
    const r = await post(O, "Otra iniciativa más", "Lares", null, JSON.stringify({ title: "Sembrar árboles" }));
    await as(P2, "select public.join_initiative($1)", [r.initiative_id]);
    await owner("delete from auth.users where id = $1", [P2]);
    eq((await owner("select people n from public.initiatives where id = $1", [r.initiative_id])).rows[0].n, 1, "van");
  });
  await ok("las funciones internas nuevas no se llaman por la API", async () => {
    for (const f of ["batey_counts()", "topics_review()", "batey_guard()", "topic_reports_guard()", "has_personal_data(text)", "topic_links_before_insert()"])
      for (const r of ["anon", "authenticated"])
        if ((await owner(`select has_function_privilege('${r}', 'public.${f}', 'execute') p`)).rows[0].p) throw new Error(`${r} puede ejecutar ${f}`);
  });
}

// ---------------------------------------------------------------------
console.log("\nEl Batey: fotos y filtro automático");
{
  const A1 = await mk("Autora"), A2 = await mk("Otra persona"), Mo2 = await mk("Moderación");
  await owner("insert into public.staff_roles (user_id, role) values ($1, 'moderator')", [Mo2]);
  const svc = async (sql, p) => { await db.exec("reset role"); await db.query("select set_config('request.jwt.claim.sub', '', false)"); await db.exec("set role service_role"); try { return await db.query(sql, p); } finally { await db.exec("reset role"); } };
  const post = async (u, txt) => (await as(u, "select public.create_post($1, 'Ponce') r", [txt])).rows[0].r;
  const pub = (u, txt, fotos) => as(u, "select public.publish_photos($1, $2) r", [JSON.stringify({ p_body: txt, p_municipality: "Ponce", p_new: null }), JSON.stringify(fotos)]).then((x) => x.rows[0].r);
  const begin = async (k, id, u) => (await svc("select public.filter_begin($1, $2, $3) r", [k, id, u])).rows[0].r;
  const end = async (run, v, n = null) => (await svc("select public.filter_end($1, $2, $3) r", [run, v, n])).rows[0].r;
  const st = async (id) => (await owner("select status::text s, review r from public.topics where id = $1", [id])).rows[0];
  const uuid = () => crypto.randomUUID();
  const sube = async (u) => { const p = `${u}/${uuid()}.jpg`; await as(u, "insert into storage.objects (bucket_id, name) values ('batey-fotos', $1)", [p]); return { path: p, w: 1200, h: 900 }; };
  const nofoto = async (u, m) => { let e = ""; try { await sube(u); } catch (x) { e = x.message; } eq(/row-level security/.test(e), true, m); };

  await ok("con el filtro apagado el texto sale como antes y no se admiten fotos", async () => {
    eq((await post(A1, "Todo sigue igual por ahora")).review, false, "sale");
    await nofoto(Mo2, "ni moderación sube fotos");
  });
  await fails("nadie enciende el filtro desde la app", () => as(Mo2, "select public.filter_enable()"), "permission denied");
  await fails("nadie se aprueba con la función del filtro", () => as(A1, "select public.filter_end(1, 'limpio')"), "permission denied");
  await svc("select public.filter_enable()");
  let id;
  await ok("con el filtro encendido todo espera, y lo limpio sale", async () => {
    const r = await post(A1, "Vamos a recoger la basura del parque"); id = r.id;
    eq(r.review, true, "espera"); eq(await st(id), { s: "hidden", r: "pending" }, "escondida");
    eq(await begin("topic", id, A2), null, "otra persona no la pasa por el filtro");
    const b = await begin("topic", id, A1); eq(b.text.includes("recoger la basura"), true, "texto");
    eq(await begin("topic", id, A1), null, "una pasada a la vez");
    eq(await end(b.run, "limpio"), "visible", "sale"); eq(await st(id), { s: "visible", r: null }, "visible");
  });
  await ok("lo dudoso espera con su motivo, que solo ve moderación", async () => {
    const r = await post(A1, "Texto con una duda para revisar"), b = await begin("topic", r.id, A1);
    eq(await end(b.run, "dudoso", "Nombra a una persona"), "pending", "espera");
    eq(await begin("topic", r.id, A1), null, "no se repite hasta que salga limpio");
    const q = (await as(Mo2, "select public.review_queue() q")).rows[0].q.find((x) => x.id === r.id && x.kind === "topic");
    eq([q.why, q.pending], ["Nombra a una persona", true], "cola");
    eq((await as(A1, "select count(*)::int n from public.filter_runs")).rows[0].n, 0, "privado");
    await as(Mo2, "select public.review_topic($1, true)", [r.id]); eq((await st(r.id)).s, "visible", "aprobada");
  });
  await ok("si el filtro falla no sale, y se puede reintentar hasta cinco veces", async () => {
    const r = await post(A1, "Una publicación cuando el filtro falla");
    for (let k = 0; k < 5; k++) { const b = await begin("topic", r.id, A1); eq(await end(b.run, "error", "sin crédito"), "pending", "espera"); }
    eq(await begin("topic", r.id, A1), null, "tope");
  });
  await ok("un teléfono lo decide una persona aunque el filtro diga limpio", async () => {
    const r = await post(A1, "Llame al 787-555-0123 para ayudar"), b = await begin("topic", r.id, A1);
    eq(await end(b.run, "limpio"), "pending", "espera");
  });
  await ok("lo grave no sale y queda en el registro público", async () => {
    const r = await post(A1, "Contenido que el filtro bloquea"), b = await begin("topic", r.id, A1);
    eq(await end(b.run, "grave", "x"), "hidden", "no sale"); eq(await st(r.id), { s: "hidden", r: null }, "cerrada");
    eq((await as(null, "select note, moderator_id from public.moderation_log where topic_id = $1", [r.id])).rows[0], { note: "Filtro automático", moderator_id: null }, "registro");
  });
  await ok("los comentarios también pasan por el filtro y se aprueban en la cola", async () => {
    const c = async (t) => (await as(A2, "insert into public.comments (topic_id, body) values ($1, $2) returning id, status::text s, review", [id, t])).rows[0];
    const a = await c("Cuenten conmigo"), b = await c("Un comentario dudoso");
    eq([a.s, a.review], ["hidden", "pending"], "espera");
    eq((await as(null, "select count(*)::int n from public.comments where id = $1", [a.id])).rows[0].n, 0, "nadie lo ve");
    eq(await end((await begin("comment", a.id, A2)).run, "limpio"), "visible", "sale");
    await end((await begin("comment", b.id, A2)).run, "dudoso", "duda");
    eq((await as(Mo2, "select public.review_queue() q")).rows[0].q.some((x) => x.kind === "comment" && x.id === b.id && x.pending && x.why === "duda"), true, "cola");
    await as(Mo2, "select public.review_comment($1, true)", [b.id]);
    eq((await owner("select status::text s, review from public.comments where id = $1", [b.id])).rows[0], { s: "visible", review: null }, "aprobado");
  });
  await ok("cambiar el lugar de una iniciativa vuelve a pasar por el filtro; cambiar la fecha no", async () => {
    const r = (await as(A1, "select public.create_post('Vamos a sembrar', 'Ponce', null, $1) r", [JSON.stringify({ title: "Sembrar en la plaza", place: "Plaza" })])).rows[0].r;
    const b = await begin("topic", r.id, A1); eq(b.text.includes("Plaza"), true, "incluye el lugar"); await end(b.run, "limpio");
    await as(A1, "select public.update_initiative($1, '2099-01-01', '09:00', 'Plaza', 12)", [r.initiative_id]); eq((await st(r.id)).s, "visible", "fecha");
    await as(A1, "select public.update_initiative($1, '2099-01-01', '09:00', 'Otro lugar', 12)", [r.initiative_id]); eq((await st(r.id)).r, "pending", "lugar");
    eq((await begin("topic", r.id, A1)) !== null, true, "texto nuevo, pasada nueva");
  });
  await ok("las fotos: por ahora solo moderación las sube y las ve", async () => {
    await nofoto(A1, "el público todavía no");
    const f = await sube(Mo2), r = await pub(Mo2, "Así quedó el parque", [f]);
    const b = await begin("topic", r.id, Mo2); eq(b.photos, [f.path], "el filtro las recibe"); await end(b.run, "limpio");
    const ve = async (u) => [(await as(u, "select photos from public.batey_posts where id = $1", [r.id])).rows[0].photos?.length ?? 0,
      (await as(u, "select count(*)::int n from storage.objects where name = $1", [f.path])).rows[0].n,
      (await as(u, "select public.batey_feed(null, false, null, true, 50) q")).rows[0].q.find((x) => x.id === r.id).photos?.length ?? 0];
    eq([await ve(Mo2), await ve(A1), await ve(null)], [[1, 1, 1], [0, 0, 0], [0, 0, 0]], "quién las ve");
    await owner("update public.batey_settings set photos_open = true");
    eq([await ve(A1), await ve(null)], [[1, 1, 1], [1, 1, 1]], "abiertas");
  });
  await ok("una foto en revisión, ajena o de una publicación borrada no se abre", async () => {
    const f = await sube(A1), r = await pub(A1, "Una foto que espera", [f]), n = async (u) => (await as(u, "select count(*)::int n from storage.objects where name = $1", [f.path])).rows[0].n;
    eq([await n(null), await n(A2), await n(A1), await n(Mo2)], [0, 0, 1, 1], "en revisión");
    let e = ""; try { await pub(A2, "Con una foto ajena", [f]); } catch (x) { e = x.message; } eq(e.includes("no llegó completa"), true, "ajena");
    e = ""; try { await pub(A1, "Con una que no existe", [{ path: `${A1}/${uuid()}.jpg`, w: 10, h: 10 }]); } catch (x) { e = x.message; } eq(e.includes("no llegó completa"), true, "sin archivo");
    e = ""; try { await as(A2, "insert into storage.objects (bucket_id, name) values ('batey-fotos', $1)", [`${A1}/${uuid()}.jpg`]); } catch (x) { e = x.message; } eq(/row-level/.test(e), true, "carpeta ajena");
    await as(A1, "select public.delete_my_topic($1)", [r.id]); eq([await n(null), await n(Mo2)], [0, 0], "borrada");
    await owner("update storage.objects set created_at = now() - interval '2 hours' where name = $1", [f.path]);
    eq((await svc("select * from public.photo_orphans() p")).rows.map((x) => x.p), [f.path], "el archivo se limpia");
  });
}

console.log(`\n${passed} pruebas superadas, ${failed} fallidas`);
process.exit(failed ? 1 : 0);
