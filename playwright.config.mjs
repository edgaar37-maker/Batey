// Pruebas de pantallas (Playwright): abren cada pantalla principal de la app, en
// teléfono y en escritorio, y fallan si alguna no carga o lanza un error de JavaScript.
// Se sirve dist/, lo mismo que publica Cloudflare. Detalles en tests/pantallas/README.md.
import { defineConfig, devices } from "@playwright/test";

const PUERTO = 4173;

export default defineConfig({
  testDir: "tests/pantallas",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PUERTO}`,
    locale: "es-PR",
    timezoneId: "America/Puerto_Rico",
    trace: "off",
    screenshot: "only-on-failure"
  },
  projects: [
    { name: "telefono", use: { ...devices["Pixel 7"] } },
    { name: "escritorio", use: { viewport: { width: 1280, height: 800 } } }
  ],
  webServer: {
    command: `sh scripts/cloudflare-pages.sh && node tests/pantallas/servidor.mjs dist ${PUERTO}`,
    url: `http://127.0.0.1:${PUERTO}/index.html`,
    reuseExistingServer: !process.env.CI
  }
});
