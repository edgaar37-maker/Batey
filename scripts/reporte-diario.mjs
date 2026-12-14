// Reporte diario de cambios (pedido por el dueño el 14 dic. 2026): arma, con lo que ya escribió la
// revisión diaria en data/fuentes/.actualizacion/, un resumen en español sencillo de lo que cambió en
// las fuentes oficiales, agrupado por tipo y con el enlace de cada ley o documento. El flujo
// actualizar-fuentes.yml lo publica como issue asignado al dueño (GitHub lo envía por correo, sin costo).
// No consulta ninguna fuente ni gasta minutos aparte: solo lee los archivos de la corrida.
//
// Entra:  resumen.md (lo nuevo, de generar-actualizacion.mjs), dudas.md, pendientes.md y los *.txt de
//         cada paso (para los PDF que cambiaron en la fuente).
// Sale:   reporte.md y, en la salida estándar, «hay=1» o «hay=0» (para $GITHUB_OUTPUT). Los días sin
//         cambios no hay reporte.
// Variables: FECHA (AAAA-MM-DD), ESTADO (publicada | dudas | abierta | pruebas | sin-pr),
//         PR (número), CORRIDA (enlace), REPO (dueño/nombre), ANTERIOR (archivo con el cuerpo del
//         reporte anterior: las líneas que ya avisó no se repiten).
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TMP = process.env.TMP_DIR || join(root, "data/fuentes/.actualizacion");
const leer = (f) => existsSync(join(TMP, f)) ? readFileSync(join(TMP, f), "utf8") : "";
const lineas = (t) => t.split("\n").map((l) => l.trimEnd()).filter((l) => l.startsWith("- "));
const { FECHA = new Date().toISOString().slice(0, 10), ESTADO = "", PR = "", CORRIDA = "", REPO = "", ANTERIOR = "" } = process.env;

// Lo que ya avisó el reporte anterior (si la PR de ayer no se fusionó, hoy vuelve a salir igual)
const antes = new Set(ANTERIOR && existsSync(ANTERIOR) ? lineas(readFileSync(ANTERIOR, "utf8")) : []);
let repetidas = 0;
const nuevo = (l) => { if (antes.has(l)) { repetidas++; return false; } return true; };

// Grupos en orden fijo; la primera regla que cuadra decide (la Junta y los reglamentos antes que
// «leyes», porque sus líneas también dicen «leyes»).
const GRUPOS = [
  ["Leyes y votaciones", null],
  ["Medidas y vetos", /Medidas de |veto|Congreso/i],
  ["Nombramientos", /Nombramiento/i],
  ["Órdenes ejecutivas", /[oó]rden(es)? ejecutiva|repetidas en el listado oficial/i],
  ["Reglamentos de las agencias", /reglamento/i],
  ["Informes del Contralor", /Contralor|OCPR/],
  ["Junta de Supervisión Fiscal", /Junta de Supervisi|biblioteca de la Junta/],
  ["Calendarios del Senado y la Cámara", /Calendario|PDF de sesi/i],
  ["Funcionarios: contacto, perfil y foto", /Contacto|Perfil oficial|Foto de|Ficha de .*comisionado|representante|senador|gobernante/i],
  ["Informes del Instituto y datos (empleados y otros)", /Instituto|datos extra[ií]dos|datos aprobados|Recetas/i],
];
const ORDEN_REGLAS = [6, 4, 5, 3, 2, 1, 7, 8, 9]; // índices de GRUPOS, en el orden en que se prueban
const grupo = (l) => {
  for (const i of ORDEN_REGLAS) if (GRUPOS[i][1].test(l)) return i;
  if (/\bLey|leyes|votaci|OCR/i.test(l)) return 0;
  return -1;
};

const porGrupo = new Map();
const otros = [];
for (const l of lineas(leer("resumen.md")).filter(nuevo)) {
  const g = grupo(l);
  if (g < 0) otros.push(l); else (porGrupo.get(g) || porGrupo.set(g, []).get(g)).push(l);
}

// PDF oficiales distintos a la copia guardada (nunca se reemplazan: también salen en su issue «Revisar»)
const cambiados = [...new Set(readdirSync(TMP).filter((f) => f.endsWith(".txt"))
  .flatMap((f) => readFileSync(join(TMP, f), "utf8").split("\n"))
  .filter((l) => /cambió \(huella|ya no enlaza el PDF/.test(l))
  .map((l) => "- " + l.replace(/^\s*[·-]*\s*/, "").trim()))].filter(nuevo);
const pendientes = lineas(leer("pendientes.md")).filter(nuevo);
// Dudas que no salen ya como «⚠️» en su grupo (p. ej., votos que no cuadran con los totales)
const resumenTxt = leer("resumen.md");
const dudas = lineas(leer("dudas.md")).filter((l) => !resumenTxt.includes(l.slice(2)));

const hay = porGrupo.size || otros.length || cambiados.length || pendientes.length;
if (!hay) {
  writeFileSync(join(TMP, "reporte.md"), "");
  console.log("hay=0");
  process.exit(0);
}

const pr = PR && REPO ? `[PR #${PR}](https://github.com/${REPO}/pull/${PR})` : PR ? `PR #${PR}` : "la PR";
const ESTADOS = {
  publicada: `✅ Ya está publicado en la app (${pr}, fusionada sola porque no había dudas).`,
  dudas: `⏸️ **No se publicó solo**: hay algo que conviene mirar antes (lo marcado con ⚠️). Queda en ${pr}; al fusionarla se publica todo.`,
  abierta: `⏸️ Queda en ${pr}, sin publicar todavía.`,
  pruebas: `⚠️ **No se publicó**: las pruebas de la base fallaron con estos cambios (aviso aparte en el issue «Aviso: la revisión de las fuentes oficiales falló»). Mañana se vuelve a intentar.`,
  "sin-pr": `ℹ️ No hubo datos nuevos para publicar en la app; solo lo de abajo.`,
};

const out = [];
out.push(`Lo que encontró la revisión diaria del ${FECHA} en las fuentes oficiales.`, "");
if (ESTADOS[ESTADO]) out.push(ESTADOS[ESTADO], "");
GRUPOS.forEach(([titulo], i) => {
  const ls = porGrupo.get(i);
  if (ls?.length) out.push(`### ${titulo}`, ...ls, "");
});
if (otros.length) out.push("### Otros", ...otros, "");
if (cambiados.length) out.push("### Documentos que cambiaron en la fuente",
  "El PDF oficial ya no es igual a la copia guardada. No se reemplazó nada: la copia guardada sigue siendo la verificada.", ...cambiados, "");
if (pendientes.length) out.push("### Datos extraídos pendientes de revisar",
  "Entraron a la base sin mostrarse; la página sigue con el dato anterior hasta aprobarlos.", ...pendientes, "");
if (ESTADO === "dudas" && dudas.length) out.push("### Para revisar", ...dudas.map((l) => "- ⚠️ " + l.slice(2)), "");
if (repetidas) out.push(`_Además, ${repetidas === 1 ? "un cambio ya avisado en el reporte anterior sigue pendiente" : `${repetidas} cambios ya avisados en el reporte anterior siguen pendientes`} (no se repite${repetidas === 1 ? "" : "n"} aquí)._`, "");
out.push("---", `Cada enlace lleva a la ficha o al PDF oficial.${CORRIDA ? ` Detalle de la corrida: ${CORRIDA}` : ""}`,
  "Este reporte se cierra solo cuando llega el siguiente. Los días sin cambios no se envía nada.");
writeFileSync(join(TMP, "reporte.md"), out.join("\n") + "\n");
console.log("hay=1");
