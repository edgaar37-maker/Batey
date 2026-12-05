#!/bin/sh
# Prepara la carpeta dist/ que publica Cloudflare (la llama wrangler.jsonc al publicar).
# La página se arma desde src/ (esqueleto src/index.html + un archivo por pantalla) con scripts/armar.mjs.
# No hace falta ninguna variable secreta: la página solo usa la clave publicable
# de Supabase, que ya está en data/supabase.js.
# Solo se publica lo que la página usa (más data/fuentes, que es la evidencia pública);
# scripts, migraciones, pruebas y configuración del repositorio quedan fuera.
set -eu
rm -rf dist
mkdir -p dist
node scripts/armar.mjs dist/index.html
cp -R data vendor dist/
echo "Listo: $(find dist -type f | wc -l | tr -d ' ') archivos en dist/"
