# Pruebas de pantallas

Abren cada pantalla principal de la app en un navegador real (Chromium), en tamaño
de teléfono y de escritorio, y fallan si alguna no carga, si falta lo esencial o si
la página lanza un error de JavaScript. Corren en cada PR (`.github/workflows/pruebas.yml`,
trabajo «pantallas»).

Sirven sobre todo para reorganizar la página (`src/`) sin romper nada: si una prueba
falla después de mover código, algo cambió para la gente.

## Cómo correrlas

```sh
npm install
npx playwright install chromium   # solo la primera vez
npm run test:pantallas
```

Primero se arma `dist/` con `scripts/cloudflare-pages.sh` (lo mismo que publica
Cloudflare) y se sirve en http://127.0.0.1:4173.

## Qué cubren

- Las cuatro pestañas (Gobierno, Estructura, Economía, El Batey), la barra inferior y Cuenta, que se
  abre con el símbolo de la esquina de arriba.
- «Mi perfil» en El Batey, con una sesión de mentira: comentarios, taller y editar el perfil.
- Gobierno: hemiciclo del Senado y cambio de cuatrienio.
- Fichas: senador (actual y pasado), representante, gobernante, exgobernante,
  comisionado residente, y «Volver».
- Estructura: repertorio de fuentes, organigrama (lista y diagrama), ficha de una
  entidad, gráficas y análisis.
- Búsqueda del encabezado: una tarjeta por persona, sin acentos y con errores de
  tecleo, un lugar, una agencia y (con la copia fija) una ley por su número.
- Idioma (inglés/español, desde Cuenta) y modo oscuro del sistema.
- Con la copia fija: lista y búsqueda de leyes, una ley con sus votaciones, el visor
  de PDF, las votaciones de un senador y el calendario del Senado y de la Cámara.

## Sin red externa

Las pruebas bloquean todo lo que no sea la página local: Supabase, R2 y cualquier
otro sitio. La app usa entonces su respaldo (`data/data.js`), igual que cuando la
base de datos no responde. Así no dependen de que un servicio esté arriba ni de
datos que cambian a diario.

## Copia fija de datos (`datos-fijos.spec.mjs`)

Lo que solo viene de la base de datos (lista de leyes, una ley con su PDF y sus
votaciones, las votaciones de un senador, el calendario) se prueba con una copia
fija: `test.use({ datosFijos: true })`. Entonces:

- Supabase responde con `datos-fijos/supabase.json` solo esas consultas; las demás
  responden 503, como una base caída.
- Los PDF de R2 se sirven con `datos-fijos/documento.pdf` (una página de prueba).
- El reloj queda en la fecha de la copia (`hoy`, 1 dic 2026), para que el calendario no cambie.

La copia sale de la evidencia guardada en `data/fuentes/` (leyes 2, 3 y 4 de 2025,
sus votaciones y los calendarios del 10 nov al 10 dic 2026) con
`node tests/pantallas/datos-fijos/generar.mjs`. No se regenera sola: solo hace falta
correrla si cambia la forma de las consultas de `data/supabase.js`.

## Agregar una prueba

En `pantallas.spec.mjs`, con `abrir(page, "#dirección")` y el parámetro `errores`
(revisa al final que no hubo errores de JavaScript). No comparar píxeles: el
objetivo es detectar roturas, no vigilar el diseño.
