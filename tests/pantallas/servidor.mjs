// Servidor estático mínimo para las pruebas de pantallas: sirve la carpeta dist/
// (lo mismo que publica Cloudflare) en http://127.0.0.1:<puerto>.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const raiz = resolve(process.argv[2] || "dist");
const puerto = Number(process.argv[3] || 4173);
const tipos = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".pdf": "application/pdf",
  ".wasm": "application/wasm", ".txt": "text/plain; charset=utf-8", ".csv": "text/csv; charset=utf-8"
};

createServer(async (req, res) => {
  try {
    let ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let archivo = normalize(join(raiz, ruta));
    if (!archivo.startsWith(raiz)) { res.writeHead(403).end(); return; }
    if ((await stat(archivo)).isDirectory()) archivo = join(archivo, "index.html");
    const cuerpo = await readFile(archivo);
    res.writeHead(200, { "Content-Type": tipos[extname(archivo).toLowerCase()] || "application/octet-stream" });
    res.end(cuerpo);
  } catch {
    res.writeHead(404).end("No encontrado");
  }
}).listen(puerto, "127.0.0.1", () => console.log(`Sirviendo ${raiz} en http://127.0.0.1:${puerto}`));
