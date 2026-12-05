// Abre cada pantalla principal y comprueba que se ve lo esencial y que no hay
// errores de JavaScript. No compara píxeles: el objetivo es saber si algo se rompió
// al reorganizar el código, no vigilar el diseño.
import { test, expect, abrir, ficha } from "./ayuda.mjs";

test.describe("Pestañas", () => {
  test("Gobierno", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "gov");
    await expect(page.locator('.tabbar [data-tab="gov"]')).toHaveAttribute("aria-current", "page");
    await expect(page.locator('.tchip[data-term="2025"]')).toBeVisible();
    await expect(page.locator('.hxbtn[data-hx="senate"]')).toBeVisible();
    await expect(page.locator('.hxbtn[data-hx="house"]')).toBeVisible();
    await expect(page.locator(".hxbtn[data-gov]")).toBeVisible();
    await expect(page.locator(".hxbtn[data-rc]")).toBeVisible();
    await expect(page.locator("#lawentry")).toBeVisible();
    await expect(page.locator("#regentry #regQ")).toBeVisible();
    await expect(page.locator("#audentry #audQ")).toBeVisible();
  });

  test("Estructura", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "eco");
    await expect(page.getByText("$33,581 millones").first()).toBeVisible();
    await expect(page.locator('[data-oview="list"]')).toBeVisible();
    await expect(page.locator("button.olgh").first()).toBeVisible();
    await expect(page.locator("#ecoOpen")).toBeVisible();
  });

  test("El Batey", async ({ page, errores }) => {
    await abrir(page, "#batey");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "batey");
    await expect(page.locator("#batey")).toContainText("El Batey");
  });

  test("Cuenta", async ({ page, errores }) => {
    await abrir(page, "#cuenta");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "user");
    await expect(page.locator("#cuenta")).toBeVisible();
  });

  test("La barra inferior cambia de pestaña", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    for (const [tab, hash] of [["eco", "#estructura"], ["batey", "#batey"], ["user", "#cuenta"], ["gov", "#gobierno"]]) {
      await page.locator(`.tabbar [data-tab="${tab}"]`).click();
      await expect(page.locator("body")).toHaveAttribute("data-tab", tab);
      await expect(page).toHaveURL(new RegExp(hash + "$"));
    }
  });
});

test.describe("Gobierno", () => {
  test("Hemiciclo del Senado", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.locator('.hxbtn[data-hx="senate"]').click();
    await expect(page.locator("#hxq")).toBeVisible();
  });

  test("Otro cuatrienio", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.locator('.tchip[data-term="2013"]').click();
    await expect(page.locator('.tchip[data-term="2013"]')).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("Fichas", () => {
  test("Senador, cuatrienio actual", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado/2025/thomas-rivera-schatz");
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
    await expect(ficha(page)).toContainText("Presidente del Senado");
  });

  test("Senador, cuatrienio pasado", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado/2013/thomas-rivera-schatz");
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
    await expect(ficha(page)).toContainText("2013–2017");
  });

  test("Representante", async ({ page, errores }) => {
    await abrir(page, "#gobierno/camara/2025/carlos-johnny-mendez-nunez");
    await expect(ficha(page)).toContainText("Méndez Núñez");
  });

  test("Gobernante", async ({ page, errores }) => {
    await abrir(page, "#gobierno/gobernacion/2025/jenniffer-gonzalez-colon");
    await expect(ficha(page)).toContainText("Jenniffer González Colón");
  });

  test("Exgobernante", async ({ page, errores }) => {
    await abrir(page, "#gobierno/gobernacion/2021/pedro-pierluisi");
    await expect(ficha(page)).toContainText("Pedro Pierluisi");
  });

  test("Comisionado residente", async ({ page, errores }) => {
    await abrir(page, "#gobierno/comisionado/2025/pablo-jose-hernandez-rivera");
    await expect(ficha(page)).toContainText("Pablo José Hernández Rivera");
  });

  test("Volver cierra la ficha", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.goto("/#gobierno/senado/2025/thomas-rivera-schatz");
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
    await ficha(page).getByRole("button", { name: /Volver/ }).click();
    await expect(ficha(page)).toHaveCount(0);
  });
});

test.describe("Estructura", () => {
  test("Repertorio de fuentes", async ({ page, errores }) => {
    await abrir(page, "#estructura/fuentes");
    await expect(ficha(page)).toContainText("Caja de fuentes");
    await expect(ficha(page).locator("#fuQ")).toBeVisible();
  });

  test("Organigrama: lista y diagrama", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator('button.olgh[data-olgt="dep"]').click();
    await page.locator('[data-oview="chart"]').click();
    await expect(page.locator('[data-oview="chart"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator('[data-oview="list"]').click();
    await expect(page.locator('[data-oview="list"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("Ficha de una entidad del organigrama", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator('button.olgh[data-olgt="dep"]').click();
    const entidad = page.locator('section[data-olg="dep"] .olb').first();
    const nombre = (await entidad.locator("b").first().innerText()).trim();
    await entidad.click();
    await expect(page.locator("#osheet.open")).toBeVisible();
    await expect(page.locator("#osheet")).toContainText(nombre);
  });

  test("Gráficas y análisis", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator("#ecoOpen").click();
    await expect(page.locator("#ecowin")).toBeVisible();
    await page.locator("#ecoClose").click();
    await expect(page.locator("#ecowin")).toBeHidden();
  });
});

test.describe("Idioma y apariencia", () => {
  test("Cambiar a inglés y volver a español", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.locator('[data-lang="en"]').click();
    await expect(page.locator('.tabbar [data-tab="gov"]')).toContainText("Government");
    await page.locator('[data-lang="es"]').click();
    await expect(page.locator('.tabbar [data-tab="gov"]')).toContainText("Gobierno");
  });

  test("Modo oscuro del sistema", async ({ page, errores }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await abrir(page, "#gobierno");
    const fondo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const [r, g, b] = fondo.match(/\d+/g).map(Number);
    expect(r + g + b, `fondo ${fondo} debería ser oscuro`).toBeLessThan(200);
  });
});
