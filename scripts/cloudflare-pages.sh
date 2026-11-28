#!/bin/sh
# Prepara la carpeta que publica Cloudflare Pages.
# Configuración en Cloudflare: comando de compilación «sh scripts/cloudflare-pages.sh»,
# carpeta de salida «dist». No hace falta ninguna variable secreta: la página solo usa
# la clave publicable de Supabase, que ya está en data/supabase.js.
# Solo se publica lo que la página usa (más data/fuentes, que es la evidencia pública);
# scripts, migraciones, pruebas y configuración del repositorio quedan fuera.
set -eu
rm -rf dist
mkdir -p dist
cp index.html dist/
cp -R data vendor dist/
echo "Listo: $(find dist -type f | wc -l | tr -d ' ') archivos en dist/"
