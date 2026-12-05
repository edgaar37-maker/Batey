// Arma la página que se publica: lee src/index.html (el esqueleto) y reemplaza cada
// línea de inclusión por el archivo que nombra, tal cual. Escribe dist/index.html.
//
//   En el JavaScript:   //@incluir pantallas/ficha-gobernante.js
//   En el CSS:          /*@incluir pantallas/ficha-gobernante.css*/
//
// La línea debe estar sola (se permiten espacios delante). Las rutas son relativas a
// src/. Todo queda en un solo index.html, igual que antes: las piezas comparten las
// mismas variables (D, tt, esc…) porque se pegan dentro del mismo <script>.
// Uso: node scripts/armar.mjs [salida]   (por omisión, dist/index.html)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const SRC = resolve("src");
const salida = resolve(process.argv[2] || "dist/index.html");
const MARCA = /^[ \t]*(?:\/\/@incluir[ \t]+(\S+)|\/\*@incluir[ \t]+(\S+?)[ \t]*\*\/)[ \t]*$/;

function armar(archivo, cadena = []) {
  if (cadena.includes(archivo)) throw new Error("Inclusión circular: " + [...cadena, archivo].join(" → "));
  const texto = readFileSync(archivo, "utf8");
  const lineas = texto.split("\n").map((linea, i) => {
    const m = MARCA.exec(linea);
    if (!m) return linea;
    const ruta = join(SRC, m[1] || m[2]);
    if (!ruta.startsWith(SRC + "/")) throw new Error(`${archivo}:${i + 1}: ruta fuera de src/: ${m[1] || m[2]}`);
    if (!existsSync(ruta)) throw new Error(`${archivo}:${i + 1}: no existe ${ruta}`);
    // El archivo incluido termina en salto de línea; la línea de la marca ya aporta el suyo
    return armar(ruta, [...cadena, archivo]).replace(/\n$/, "");
  });
  return lineas.join("\n");
}

const html = armar(join(SRC, "index.html"));
mkdirSync(dirname(salida), { recursive: true });
writeFileSync(salida, html);
console.log(`Armado ${salida} (${Buffer.byteLength(html).toLocaleString("es-PR")} bytes)`);
