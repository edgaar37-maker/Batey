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

- Las cuatro pestañas (Gobierno, Estructura, El Batey, Cuenta) y la barra inferior.
- Gobierno: hemiciclo del Senado y cambio de cuatrienio.
- Fichas: senador (actual y pasado), representante, gobernante, exgobernante,
  comisionado residente, y «Volver».
- Estructura: repertorio de fuentes, organigrama (lista y diagrama), ficha de una
  entidad, gráficas y análisis.
- Idioma (inglés/español) y modo oscuro del sistema.

## Sin red externa

Las pruebas bloquean todo lo que no sea la página local: Supabase, R2 y cualquier
otro sitio. La app usa entonces su respaldo (`data/data.js`), igual que cuando la
base de datos no responde. Así no dependen de que un servicio esté arriba ni de
datos que cambian a diario. Lo que solo viene de la base de datos (lista de leyes,
visor de una ley, votaciones, calendario) todavía no está cubierto: hará falta una
copia fija de esas respuestas.

## Agregar una prueba

En `pantallas.spec.mjs`, con `abrir(page, "#dirección")` y el parámetro `errores`
(revisa al final que no hubo errores de JavaScript). No comparar píxeles: el
objetivo es detectar roturas, no vigilar el diseño.
