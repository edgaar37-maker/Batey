// El filtro de El Batey con respuestas de mentira de OpenAI y Claude. Uso: npm run test:filtro
import test from "node:test";
import assert from "node:assert/strict";
import { revisar } from "../../supabase/functions/filtro/filtro.mjs";

const oa = (flagged = false, cats = {}, scores = {}) => async () => ({ results: [{ flagged, categories: { sexual: false, violence: false, ...cats }, category_scores: { sexual: 0, violence: 0, ...scores } }] });
const cl = (resultado, motivo = "", stop_reason = "end_turn") => async () => ({ stop_reason, parsed_output: { resultado, motivo } });
const pasa = (openai, claude) => revisar({ texto: "Hola", fotos: [] }, { openai, claude });

test("limpio solo si los dos lo dan por limpio", async () => assert.equal((await pasa(oa(), cl("limpio"))).resultado, "limpio"));
test("si OpenAI marca algo, espera aunque Claude diga limpio", async () => {
  const r = await pasa(oa(true, { harassment: true }, { harassment: 0.6 }), cl("limpio"));
  assert.deepEqual(r, { resultado: "dudoso", motivo: "OpenAI marcó: acoso" });
});
test("si Claude duda, espera con su motivo", async () => assert.deepEqual(await pasa(oa(), cl("dudoso", "Nombra a una persona")), { resultado: "dudoso", motivo: "Nombra a una persona" }));
test("lo inequívoco se bloquea", async () => {
  assert.equal((await pasa(oa(true, { sexual: true }, { sexual: 0.97 }), cl("limpio"))).resultado, "grave");
  assert.equal((await pasa(oa(), cl("grave", "x"))).resultado, "grave");
});
test("basta una foto marcada entre varias", async () => {
  const varias = async () => ({ results: [...(await oa()()).results, ...(await oa(true, { violence: true }, { violence: 0.7 })()).results] });
  assert.equal((await pasa(varias, cl("limpio"))).resultado, "dudoso");
});
test("nunca sale si algo falla", async () => {
  const cae = async () => { throw new Error("OpenAI 429"); };
  assert.equal((await pasa(cae, cl("limpio"))).resultado, "error");
  assert.equal((await pasa(oa(), async () => { throw new Error("Claude 400"); })).resultado, "error");
  assert.equal((await pasa(async () => ({}), cl("limpio"))).resultado, "error");
  assert.equal((await pasa(oa(), async () => ({ stop_reason: "end_turn", parsed_output: null }))).resultado, "error");
  assert.equal((await pasa(oa(), cl("limpio", "", "refusal"))).resultado, "dudoso");
  assert.equal((await pasa(oa(), cl("limpio", "", "max_tokens"))).resultado, "dudoso");
});
