// Genera tests/pantallas/datos-fijos/supabase.json: una copia FIJA y pequeña de lo que
// respondería Supabase para las pantallas que solo viven de la base de datos (lista de
// leyes, votaciones de una ley, votaciones de un senador, calendario). Sale de la
// evidencia guardada en data/fuentes/ (la misma lectura de SUTRA y de los calendarios
// que carga la base), con la forma exacta de las filas que pide data/supabase.js.
// No se vuelve a generar sola: si la forma de las consultas cambia, se corre a mano:
//   node tests/pantallas/datos-fijos/generar.mjs
import { readFileSync, writeFileSync } from "node:fs";

const F = (f) => JSON.parse(readFileSync("data/fuentes/" + f, "utf8"));
const HOY = "2026-12-01";                      // fecha fija de las pruebas (ver ayuda.mjs)
const LEYES = ["2-2025", "3-2025", "4-2025"];  // 3-2025: votación de la Cámara sin votos individuales legibles
const DESDE = "2026-11-10", HASTA = "2026-12-10";

const leyes = F("leyes-2025-2028-sutra.json").leyes;
const docsLey = F("documentos-leyes-2025.json").documentos;
const docsVoto = F("documentos-votos-2025.json").documentos;
const votos = new Map(F("votos-extraidos-2025.json").votaciones.map((v) => [v.ruta, v]));
const VALOR = { yes: "yes", no: "no", abstain: "abstain", absent: "absent" };

const docFila = (d, tipo, titulo) => ({
  doc_type: tipo, title_es: titulo, title_en: d.titulo_en || titulo, event_on: d.fecha,
  storage_path: d.ruta, file_name: d.archivo, bytes: d.bytes, sources: { url: d.url }
});

const salida = { generado: "tests/pantallas/datos-fijos/generar.mjs", hoy: HOY, leyes: [], votaciones: {}, votosDe: {}, calendario: { eventos: [], documentos: [] } };
let id = 1;
for (const num of LEYES) {
  const l = leyes.find((x) => x.ley === num);
  const pdf = docsLey.find((d) => d.ley === num);
  salida.leyes.push({
    id: id++, code: l.medida, law_number: l.ley, title_es: l.titulo, signed_on: l.firma, sources: { url: pdf.ficha },
    measure_documents: [docFila(pdf, "law", pdf.evento)]
  });
  salida.votaciones[l.medida] = docsVoto.filter((d) => d.medida === l.medida).map((d) => {
    const v = votos.get(d.ruta) || { votos: {} };
    const t = v.totales || v.totales_sutra || [d.votos.si, d.votos.no, d.votos.abstenidos, d.votos.ausentes];
    const rc = {
      id: id++, chamber: d.camara, voted_on: d.fecha, outcome: v.resultado || "passed",
      yes_count: t[0], no_count: t[1], abstain_count: t[2], absent_count: t[3],
      note_es: v.nota || null, note_en: null, sources: { url: d.ficha }, measures: { code: l.medida },
      roll_call_votes: Object.entries(v.votos).map(([n, x]) => ({ value: VALOR[x], people: { full_name: n } })),
      measure_documents: [docFila(d, "vote", d.evento)],
      // para la pantalla de cada legislador (memberVotes)
      _ley: { code: l.medida, law_number: l.ley, title_es: l.titulo, title_en: null, status_es: "Ley " + l.ley, status_en: "Law " + l.ley }
    };
    for (const [n, x] of Object.entries(v.votos)) (salida.votosDe[n] ||= []).push({ roll_call_id: rc.id, value: VALOR[x], people: { full_name: n } });
    return rc;
  });
}

const enRango = (f) => f >= DESDE && f <= HASTA;
for (const [archivo, camara] of [["calendario-senado.json", "senate"], ["calendario-camara.json", "house"]]) {
  for (const e of F(archivo).eventos.filter((e) => enRango(e.fecha))) {
    salida.calendario.eventos.push({
      chamber: camara, source_event_id: e.id, starts_on: e.fecha, starts_at: e.hora ? e.hora + ":00" : null, session_name: e.sesion,
      title: e.titulo, category: e.categoria, committee: e.comision, place: e.lugar, chair: e.encargado, description: e.descripcion,
      measure_codes: e.medidas || [], status: e.estado === "retirado" ? "withdrawn" : "scheduled", sources: { url: e.url }
    });
  }
}
for (const archivo of ["documentos-calendario-senado.json", "documentos-calendario-camara.json"]) {
  for (const d of F(archivo).documentos.filter((d) => enRango(d.fecha))) {
    salida.calendario.documentos.push({ chamber: d.camara, kind: d.tipo, session_on: d.fecha, title: d.titulo, storage_path: d.ruta, file_name: d.archivo, bytes: d.bytes, sources: { url: d.url } });
  }
}
salida.calendario.eventos.sort((a, b) => (a.starts_on + (a.starts_at || "")).localeCompare(b.starts_on + (b.starts_at || "")) || a.source_event_id - b.source_event_id);
writeFileSync("tests/pantallas/datos-fijos/supabase.json", JSON.stringify(salida, null, 1) + "\n");
console.log(`Leyes: ${salida.leyes.length}, votaciones: ${Object.values(salida.votaciones).flat().length}, eventos: ${salida.calendario.eventos.length}, documentos de sesión: ${salida.calendario.documentos.length}`);
