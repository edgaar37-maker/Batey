# Borinquen

Herramienta cívica para entender quién gobierna a Puerto Rico y cómo: Senado, Cámara de Representantes, alcaldías, el organigrama del Gobierno y la historia económica y política desde 1947.

**Principio central:** ningún dato aparece sin su fuente. Cada número, voto o nombre debe poder corroborarse dentro de la aplicación.

## Estado actual

Página web estática (sin backend):

- `src/index.html` — esqueleto de la página (diseño y lógica: hemiciclos, mapas por distrito, votaciones, organigrama y la ventana de gráficas económicas).
- `src/pantallas/` — cada pantalla ya separada del esqueleto (fichas de funcionarios con su CSS común en `fichas.css`, lista de leyes, visor de documentos, reglamentos, auditorías, Cuenta, repertorio de fuentes, organigrama, gráficas económicas, mapa electoral, calendario de las Cámaras y hemiciclos). `src/compartido/` — piezas que usan varias pantallas (texto, formato de números, enlaces de fuentes y ⓘ). Cada pantalla lleva su `.css` al lado; el CSS general (colores, tipografía, cabecera, portada de Gobierno y barra de pestañas) sigue en el esqueleto. `scripts/armar.mjs` las une en `dist/index.html`.
- `data/data.js` — datos estructurados: legisladores, alcaldes, votaciones del Senado, medidas de la Cámara, organigrama, jueces, series económicas y eventos.
- `data/i18n.js` — textos de la interfaz en español e inglés.

Para verla: `sh scripts/cloudflare-pages.sh` (arma `dist/`) y servir esa carpeta, p. ej. `node tests/pantallas/servidor.mjs dist 4173` y abrir http://127.0.0.1:4173. Las pruebas de pantallas: `npm run test:pantallas`.

## Cómo se trabaja

Ver [docs/flujo-de-trabajo.md](docs/flujo-de-trabajo.md): cada cambio se hace en una rama, se revisa en una pull request y entra a `main` solo con aprobación.

## Hoja de ruta

1. **Backend y cuentas** — base de datos, tabla única de fuentes, registro por correo, roles y permisos, aprobación de datos en dos pasos, historial de cambios.
2. **Conversaciones y moderación** — hilos por ley, legislador y municipio; votos «útil» con peso por acuerdo; prioridad a comentarios con fuente reputable; reportes, bloqueo y registro público de moderación.
3. **Iniciativas ciudadanas** — del problema a la propuesta, ligadas a la entidad o los legisladores responsables, con exportación como ponencia.
4. **Notificaciones** — seguir leyes, legisladores, municipios e iniciativas.
5. **App y publicación** — empaquetado para iPhone y publicación en el App Store.

## Convenciones

- Idioma principal: español de Puerto Rico; interfaz también en inglés.
- Números con formato es-PR: punto decimal y coma de miles (`$33,581 millones`).
- Montos en millones completos, no «mil millones».
