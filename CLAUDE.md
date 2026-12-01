# Borinquen — instrucciones para Claude

## Comunicación con el dueño del proyecto
- Responder en español, de forma impersonal (sin primera persona: no «yo», «verifiqué», etc.).
- Concisión: resultado primero, sin narrar cada paso.

## Flujo de trabajo (obligatorio)
1. Cada tarea empieza en una rama nueva creada desde `main`: `fase-N/descripcion-corta` o `datos/descripcion`, `arreglo/descripcion`, `config/descripcion`.
2. Nunca hacer commit ni push directo a `main`. Nunca hacer merge de una PR: eso lo decide el dueño del proyecto.
3. Antes de subir, ejecutar las pruebas (`npm install` y `npm run test:db` si existen) y revisar visualmente los cambios de interfaz.
4. Subir la rama y abrir una PR con `gh api repos/edgaar37-maker/batey/pulls` (REST). La descripción va en español con tres secciones: **Qué cambia**, **Cómo se probó** y **Qué revisar**.
5. Las migraciones de base de datos van en `supabase/migrations/` con nombre `AAAAMMDDHHMMSS_descripcion.sql` y nunca se editan una vez fusionadas: un cambio posterior es una migración nueva.
6. Nunca pedir, mostrar ni guardar contraseñas, la clave `service_role` ni tokens. Supabase se actualiza solo desde `main` mediante la integración con GitHub.
7. Al terminar, informar en 2–4 líneas: qué se hizo, el enlace a la PR y el siguiente paso.

## Principios del producto
- **Todo dato lleva su fuente.** Ningún número, voto, nombre o fecha se añade sin una fuente verificable (preferir documentos oficiales: actas del Senado, OGP, Junta de Supervisión Fiscal, CEE). Si una fuente tiene inconsistencias, se documentan en una nota visible.
- **Nunca inventar datos.** Si no se encuentra una fuente, se deja el dato fuera y se informa.
- **Neutralidad:** el contenido trata hechos, leyes y propuestas, no promueve candidatos ni partidos.
- **Revelación por capas:** la pantalla principal se mantiene limpia; fuentes, historial y transparencia están a un toque.
- No incluir fotografías de personas reales. Única excepción (aprobada por el dueño, 30 nov 2026): la foto oficial de cada legislador tomada de su perfil en el sitio oficial (p. ej. senado.pr.gov), con copia exacta en R2 y su huella en `data/fuentes/documentos-fotos-*.json`.

## Formato
- Números con locale es-PR (`toLocaleString("es-PR")`): punto decimal, coma de miles.
- Montos en millones completos: `$33,581 millones`, nunca `$33.58 mil millones`.

## Estructura actual
- `index.html`: todo el HTML, CSS y JS (vanilla). Globals clave: `D = window.PR_DATA`, `tt()` (i18n), `esc()`, `lang`, `NL()`, `fmtN()`, `money()`.
- `data/data.js`: `window.PR_DATA = {...}` en JSON compacto. Editar con un script (parsear JSON y reescribir), no a mano.
- `data/i18n.js`: textos en/es. Algunas claves también viven dentro de `index.html`.
- Documentos oficiales (PDF): inventario verificado en `data/fuentes/documentos-*.json` (URL oficial + SHA-256), generado con `scripts/sutra_documentos.py --manifiesto`; la migración se genera con `scripts/generar-documentos.mjs`. El PDF de cada ley firmada (`data/fuentes/documentos-leyes-2025.json`) se localiza con `scripts/sutra-leyes-pdf.navegador.js` en un navegador (SUTRA no responde desde la nube) y se convierte con `scripts/manifiesto_leyes.py`. Al fusionar en `main`, `.github/workflows/documentos.yml` sube la copia exacta a Cloudflare R2 (bucket `borinquen-documentos`, secretos `R2_*` en GitHub; nunca en el repositorio) y la verifica contra su SHA-256. La página los muestra con PDF.js (`vendor/pdfjs/`).
- Votaciones de las leyes: `.github/workflows/votos-sutra.yml` (GitHub sí alcanza SUTRA) baja cada PDF de votación final con `scripts/sutra_votos.py` y guarda su texto (y OCR) en `data/fuentes/votos-texto/`; `scripts/extraer_votos.py` lee el voto de cada legislador (solo lo que cuadra con los totales oficiales) y `scripts/generar-votos.mjs` genera la migración.
- Órdenes ejecutivas: `.github/workflows/ordenes-ejecutivas.yml` (a mano; GitHub sí alcanza estado.pr.gov y docs.pr.gov) corre `scripts/estado_ordenes.py`, que recorre el listado del Departamento de Estado (1996 en adelante), baja cada PDF y escribe `data/fuentes/ordenes-ejecutivas.json` y `documentos-ordenes-ejecutivas.json` (este último lo sube `documentos.yml` a R2). `scripts/generar-ordenes.mjs` genera la migración de datos (tabla `executive_orders`, con `governor_id` = id de `governors` en `data/data.js`).
- Actualización de rutina: `.github/workflows/actualizar-fuentes.yml` (todos los días 6:17 a. m. PR, igual todos los días; la revisión de huellas se reparte con `--turno D/M`: 1/7 de las leyes y sus votaciones y 1/30 de las órdenes cada día) corre `scripts/sutra_leyes.py` (listado de leyes de SUTRA + PDF de cada ley nueva), `sutra_votos.py --leyes …`, `extraer_votos.py`, `ocr_leyes.py`, `estado_ordenes.py` (incremental: solo baja PDF nuevos) y `senado_calendario.py` (eventos del calendario del Senado y PDF de cada sesión → tablas `legislative_events` y `session_documents`). `camara_sondeo.py` solo informa qué responde camara.pr.gov (aún sin lector; también en el flujo manual `sondeo-calendarios.yml`). `scripts/generar-actualizacion.mjs` compara con `main` y escribe UNA migración nueva `*_actualizacion_fuentes.sql` con solo lo nuevo; el flujo corre las pruebas y abre o rehace la PR de la rama `datos/actualizacion-automatica` (el dueño la fusiona). Un PDF con huella distinta nunca reemplaza al guardado: abre un issue «Revisar: …». Si una fuente no responde, abre el issue «Aviso: …» y lo cierra cuando vuelve.
- Pantalla de cada senador: `#gobierno/senado/<cuatrienio>/<nombre>` (módulo `SEN` en `index.html`). Ficha con la foto oficial (`foto: {r: ruta en R2, u: URL oficial}` en `D.members["senate-<año>"]`) y todas sus votaciones finales del cuatrienio (`BateySupabase.memberVotes`). Sirve para cuatrienios pasados: basta cargar sus integrantes, fotos y votaciones. Teléfono y correo de la oficina: `scripts/senado_contactos.py` (perfil oficial en senado.pr.gov; corre en `contactos-senado.yml` y en la revisión diaria) → `data/fuentes/senado-contactos.json` y campo `contacto` en `data/data.js`. Un correo con dominio distinto a senado.pr.gov se muestra tal cual, con nota.
- Pantalla de cada representante: la misma (módulo `SEN`), en `#gobierno/camara/<cuatrienio>/<nombre>`. `scripts/camara_representantes.py` lee el listado y el perfil oficial en camara.pr.gov (GitHub sí lo alcanza; corre en `representantes-camara.yml` y en la revisión diaria) → `data/fuentes/camara-representantes.json`, `data/fuentes/documentos-fotos-camara.json` y los campos `url`, `foto`, `contacto` y `comisiones` de `D.members["house-2025"]`. Una foto guardada nunca se reemplaza; cambios de foto, partido o distrito salen como «Revisar:».
- Autores de cada ley: `scripts/sutra_autores.py` lee la pestaña «Autores» de la ficha de la medida en SUTRA (`/medidas/<id>`) → `data/fuentes/autores-leyes-2025.json` (ata cada autor a su legislador por nombre y cuerpo; nunca adivina) y `scripts/generar-autores.mjs` genera la migración (tabla `measure_sponsors`, `measures.admin_code`). Corre en la revisión diaria. La ley muestra «Autoría» (`AUT` en `index.html`) y la ficha del senador «Leyes de su autoría».
- Medidas de cada senador: `scripts/sutra_medidas_senado.py` lee la página de cada senador en SUTRA (`/legisladores/M-<n>`, el número sale del archivo de autores) y la ficha de cada medida (autores, eventos, ley) → `data/fuentes/medidas-senado-2025.json` (etapa derivada de los eventos de SUTRA + último evento literal); `scripts/generar-medidas.mjs` genera la migración (columnas `measures.sutra_id/kind_es/filed_on/stage/stage_on/last_event_*` y `measure_sponsors`; no toca el título ni el estado de medidas que ya estaban ni pone números de ley). Corre en la revisión diaria (nuevas, con eventos de los últimos 45 días y 1/7 del resto). La ficha del senador muestra «Medidas presentadas» (`BateySupabase.filed`).
- `data/supabase.js`: lee de Supabase los integrantes y votos del cuatrienio 2025–2029 y los aplica sobre `PR_DATA`; si no responde en 5 s, la página usa `data/data.js`. `npm run comparar:supabase` muestra diferencias entre ambos.

- Publicación: Cloudflare Workers (Worker `borinquen`, https://borinquen.edgaar37.workers.dev), conectado a `main`. `wrangler.jsonc` corre `sh scripts/cloudflare-pages.sh` y publica `dist/` (solo `index.html`, `data/` y `vendor/`). Cada PR recibe una URL de vista previa.

## Seguridad (para el backend)
- Nunca poner claves, contraseñas ni tokens en el repositorio; usar variables de entorno.
- Única excepción: la clave **publicable** de Supabase (`sb_publishable_…`) en `data/supabase.js`. Es pública por diseño (va en el navegador) y solo permite lo que las reglas de la base de datos dejan al público: leer. Nunca la `service_role`.
- Roles con permisos mínimos; cambios de datos con aprobación en dos pasos; historial que no se puede borrar.
