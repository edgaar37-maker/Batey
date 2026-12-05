// Ayudas compartidas por las pruebas de pantallas.
//
// Las pruebas corren SIN red externa: solo se sirve la página local (dist/).
// Supabase, R2 y cualquier otro sitio quedan bloqueados, así que la app usa su
// respaldo (data/data.js) igual que cuando la base de datos no responde. Así las
// pruebas no dependen de que un servicio externo esté arriba ni de datos que cambian.
import { test as base, expect } from "@playwright/test";

export const test = base.extend({
  // Errores de JavaScript de la página durante la prueba
  errores: async ({ page }, use) => {
    const errores = [];
    page.on("pageerror", (e) => errores.push(e.stack || e.message));
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const t = m.text();
      // Recursos externos bloqueados a propósito (ver arriba)
      if (/Failed to load resource|ERR_FAILED|Failed to fetch|NetworkError/i.test(t)) return;
      errores.push("console.error: " + t);
    });
    await use(errores);
    expect(errores, "La página lanzó errores de JavaScript").toEqual([]);
  },
  page: async ({ page }, use) => {
    await page.route("**/*", (ruta) => {
      const u = new URL(ruta.request().url());
      if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return ruta.continue();
      return ruta.abort();
    });
    await use(page);
  }
});

export { expect };

// Abre la app en una dirección (#gobierno, #estructura/fuentes…) y espera a que arranque
export async function abrir(page, hash = "") {
  await page.goto("/" + hash);
  await expect(page.locator(".tabbar")).toBeVisible();
  // La app termina de arrancar cuando pinta Gobierno (sección de elecciones)
  await expect(page.locator("#elec")).not.toBeEmpty();
}

// Ficha a pantalla completa abierta (senador, representante, gobernante, comisionado, repertorio)
export function ficha(page) {
  return page.locator(".sen:not([hidden])");
}
