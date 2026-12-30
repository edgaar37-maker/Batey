// Filtro automático de El Batey: OpenAI Moderation + Claude Haiku.
// Lo llama la app al publicar o comentar: { tipo: "topic" | "comment", id }.
// Una persona de moderación lo enciende con { accion: "encender" }, que comprueba las dos llaves.
// Secretos (Supabase › Edge Functions › Secrets): OPENAI_API_KEY y ANTHROPIC_API_KEY. Nunca en el repositorio.
import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";
import { jsonSchemaOutputFormat } from "npm:@anthropic-ai/sdk@1.25.0/helpers/json-schema";
import { createClient } from "npm:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";
import { ESQUEMA, REGLAS, revisar } from "./filtro.mjs";

const env = (k: string) => Deno.env.get(k) ?? "";
const clave = () => { try { return JSON.parse(env("SUPABASE_SECRET_KEYS")).default as string; } catch { return env("SUPABASE_SERVICE_ROLE_KEY"); } };
const db = createClient(env("SUPABASE_URL"), clave() || env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const dar = (x: unknown, status = 200) => Response.json(x, { status, headers: CORS });

async function openai(texto: string, fotos: string[]) {
  // Una foto por pedido, con el texto en el primero
  const partes = [texto ? [{ type: "text", text: texto }] : [], ...fotos.map((f) => [{ type: "image_url", image_url: { url: "data:image/jpeg;base64," + f } }])].filter((p) => p.length);
  const rs = await Promise.all(partes.map(async (input) => {
    const r = await fetch((env("OPENAI_BASE_URL") || "https://api.openai.com/v1") + "/moderations", {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + env("OPENAI_API_KEY") },
      body: JSON.stringify({ model: "omni-moderation-latest", input }),
    });
    if (!r.ok) { await r.body?.cancel(); throw new Error("OpenAI " + r.status); }
    return (await r.json()).results;
  }));
  return { results: rs.flat() };
}

async function claude(texto: string, fotos: string[]) {
  const c = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), timeout: 40000, maxRetries: 1 });
  try {
    return await c.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      system: REGLAS,
      output_config: { effort: "low", format: jsonSchemaOutputFormat(ESQUEMA as never) },
      messages: [{
        role: "user",
        content: [
          ...fotos.map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
          { type: "text" as const, text: "<publicacion>\n" + texto.replaceAll("</publicacion>", "") + "\n</publicacion>" },
        ],
      }],
    });
  } catch (e) {
    // El mensaje completo puede traer detalles de la cuenta: solo sale el número
    throw new Error("Claude " + (e instanceof Anthropic.APIError && e.status ? e.status : "sin respuesta"));
  }
}

async function encender(uid: string) {
  const { data, error } = await db.from("staff_roles").select("role").eq("user_id", uid).in("role", ["moderator", "admin"]);
  if (error || !data?.length) return dar({ error: "Solo moderación enciende el filtro" }, 403);
  const faltan = ["OPENAI_API_KEY", "ANTHROPIC_API_KEY"].filter((k) => !env(k));
  if (faltan.length) return dar({ encendido: false, motivo: "Falta poner: " + faltan.join(" y ") });
  const r = await revisar({ texto: "El sábado vamos a limpiar la playa. Traigan guantes y agua.", fotos: [] }, { openai, claude });
  if (r.resultado !== "limpio") return dar({ encendido: false, motivo: r.motivo || "La prueba no salió limpia" });
  const e = await db.rpc("filter_enable");
  return e.error ? dar({ error: "No se pudo encender" }, 500) : dar({ encendido: true });
}

async function limpiarFotos() {
  const { data } = await db.rpc("photo_orphans");
  if (data?.length) await db.storage.from("batey-fotos").remove(data as string[]);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return dar({ error: "Método no admitido" }, 405);
  try {
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
    const u = jwt ? (await db.auth.getUser(jwt)).data.user : null;
    if (!u) return dar({ error: "Hace falta iniciar sesión" }, 401);
    const p = await req.json().catch(() => ({}));
    if (p.accion === "encender") return await encender(u.id);
    if (!["topic", "comment"].includes(p.tipo) || !Number.isSafeInteger(p.id)) return dar({ error: "Pedido no válido" }, 400);

    const b = await db.rpc("filter_begin", { p_kind: p.tipo, p_id: p.id, p_uid: u.id });
    if (b.error) throw b.error;
    if (!b.data) return dar({ estado: "pending" });
    const { run, text, photos } = b.data as { run: number; text: string; photos: string[] };
    let r: { resultado: string; motivo: string };
    try {
      const fotos = await Promise.all(photos.map(async (path) => {
        const f = await db.storage.from("batey-fotos").download(path);
        if (f.error) throw new Error("no se pudo abrir una foto");
        const bytes = new Uint8Array(await f.data.arrayBuffer());
        if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("una foto no es JPEG");
        return encodeBase64(bytes);
      }));
      r = await revisar({ texto: text, fotos }, { openai, claude });
    } catch (e) {
      r = { resultado: "error", motivo: "El filtro no respondió: " + (e as Error).message };
    }
    const f = await db.rpc("filter_end", { p_run: run, p_verdict: r.resultado, p_note: r.motivo || null });
    if (f.error) throw f.error;
    // deno-lint-ignore no-explicit-any
    (globalThis as any).EdgeRuntime?.waitUntil(limpiarFotos().catch(() => {}));
    return dar({ estado: f.data });
  } catch (e) {
    console.error("filtro", (e as Error).message);
    return dar({ estado: "pending" });  // ante cualquier fallo, espera por una persona
  }
});
