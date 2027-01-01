// Abre cada pantalla principal y comprueba que se ve lo esencial y que no hay
// errores de JavaScript. No compara píxeles: el objetivo es saber si algo se rompió
// al reorganizar el código, no vigilar el diseño.
import { test, expect, abrir, ficha, fuentes } from "./ayuda.mjs";
import { readFileSync, readdirSync } from "node:fs";

test.describe("Pestañas", () => {
  test("Gobierno", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "gov");
    await expect(page.locator('.tabbar [data-tab="gov"]')).toHaveAttribute("aria-current", "page");
    await expect(page.locator("#gterm [data-tdd]")).toContainText("2025–2029");
    // Resumen (la casita): el mapa y «Lo más reciente»; cada rama vive solo en su pestaña
    await expect(page.locator('[data-gtab="res"]')).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#elec .emap")).toBeVisible();
    await expect(page.locator("#novedades .nov-it").first()).toBeVisible();
    await expect(page.locator(".hxbtn[data-gov]")).toHaveCount(0);
    await expect(page.locator("#lawentry")).toBeHidden();
    await page.locator('[data-gtab="eje"]').click();
    await expect(page).toHaveURL(/#gobierno\/ejecutivo$/);
    // Ejecutivo (aprobado por el dueño, 21 dic. 2026): dos pestañas, Gobernación y Comisionado residente
    await expect(page.locator('.ej [data-ejsub="gob"]')).toHaveAttribute("aria-selected", "true");
    // Cada pestaña lleva el nombre completo, no solo los apellidos (pedido del dueño, 30 dic. 2026)
    await expect(page.locator('.ej [data-ejsub="gob"] small')).toHaveText("Jenniffer González Colón");
    await expect(page.locator('.ej [data-ejsub="rc"] small')).toHaveText(/^Pablo .*Hernández Rivera$/);
    await expect(page.locator(".ej-card .ej-nm")).toContainText("González Colón");
    await expect(page.locator(".ej-card .srci")).toBeVisible();
    await expect(page.locator(".ej-tiles a")).toHaveCount(4);
    // Todo lo de la gobernadora a la vista en la pestaña (pedido del dueño, 25 dic. 2026): sus secciones, una a la vez
    await expect(page.locator("#ejGF #gfEOSec")).toBeVisible();
    await expect(page.locator("#ejGF #gfLawSec")).toBeHidden();
    // Sin títulos en la pestaña (25 dic. 2026)
    await expect(page.locator("#ejGF h3")).toHaveCount(0);
    await page.locator('#ejCard [data-ejsec="gfLawSec"]').click();
    await expect(page.locator("#ejGF #gfLawSec")).toBeVisible();
    await expect(page.locator("#ejGF #gfEOSec")).toBeHidden();
    await expect(page.locator(".gf:not([hidden])")).toHaveCount(0);
    await expect(page).toHaveURL(/#gobierno\/ejecutivo$/);
    await expect(page.locator(".ej-ex [data-gov]").first()).toBeVisible();
    await expect(page.locator("#elec .emap")).toHaveCount(0);
    await page.locator('.ej [data-ejsub="rc"]').click();
    await expect(page).toHaveURL(/#gobierno\/ejecutivo\/comisionado$/);
    await expect(page.locator(".ej-card .ej-nm")).toContainText("Hernández Rivera");
    // Sin R2 (las pruebas no tienen red), la foto cae en las iniciales
    await expect(page.locator(".ej-card .ej-ph .ini")).toBeVisible();
    // Lo mismo con el comisionado (25 dic. 2026): sus medidas en la pestaña, filtradas por la cifra; las comisiones, aparte
    await expect(page.locator("#ejRF #rcFlSec .sen-fl li").first()).toBeVisible();
    await expect(page.locator("#ejRF #rcR")).toHaveValue("autor");
    await expect(page.locator("#ejRF #rcComSec")).toBeHidden();
    await page.locator('#ejCard [data-ejrc="coautor"]').click();
    await expect(page.locator("#ejRF #rcR")).toHaveValue("coautor");
    await page.locator('#ejCard [data-ejrc="com"]').first().click();
    await expect(page.locator("#ejRF #rcComSec")).toContainText("Committee on");
    await expect(page.locator("#ejRF #rcFlSec")).toBeHidden();
    await expect(page.locator(".rcf:not([hidden])")).toHaveCount(0);
    await page.locator('.ej-ex [data-rc]').first().click();
    await expect(page).toHaveURL(/#gobierno\/comisionado\/\d{4}\//);
    await page.goBack();
    await expect(page).toHaveURL(/#gobierno\/ejecutivo\/comisionado$/);
    await expect(page.locator('.ej [data-ejsub="rc"]')).toHaveAttribute("aria-selected", "true");
    // Senado y Cámara: la ficha completa del cuerpo dentro de la pestaña, sin el mapa de Resumen
    await expect(page.locator("#ficha")).toBeHidden();
    await page.locator('[data-gtab="sen"]').click();
    await expect(page.locator("#gtfull .hx .hx-h .insess")).toBeVisible();
    await expect(page.locator("#gtfull .hx #hxq")).toHaveCount(0);
    await expect(page.locator("#gtfull .hx .hxrole")).toContainText(/Cámara alta|upper chamber/);
    // «Lista» junto al hemiciclo; la lista ya no va al final de la página
    await expect(page.locator("#gtfull .hxfind")).toHaveCount(0);
    await page.locator('#gtfull [data-hxview="list"]').click();
    await expect(page.locator("#gtfull .hxv-list .hxall li").first()).toBeVisible();
    await expect(page.locator("#gtfull .hxsvg")).toBeHidden();
    // «16 por distrito · 11 por acumulación · 1 por minoría» también filtran la lista, sin volver al hemiciclo
    const todos = await page.locator("#gtfull .hxv-list .hxall li:visible").count();
    await page.locator('#gtfull [data-hxsf="a"]').click();
    await expect(page.locator('#gtfull [data-hxview="list"]')).toHaveAttribute("aria-pressed", "true");
    const acum = await page.locator('#gtfull [data-hxsf="a"]').innerText();
    await expect(page.locator("#gtfull .hxv-list .hxall li:visible")).toHaveCount(parseInt(acum, 10));
    await page.locator('#gtfull [data-hxsf="a"]').click();
    await expect(page.locator("#gtfull .hxv-list .hxall li:visible")).toHaveCount(todos);
    // La lista mide siempre lo mismo (scroll propio), filtre o no
    const alto = (await page.locator("#gtfull .hxv-list .hxall").boundingBox()).height;
    await page.locator('#gtfull [data-hxsf="x"]').click();
    expect((await page.locator("#gtfull .hxv-list .hxall").boundingBox()).height).toBe(alto);
    await page.locator('#gtfull [data-hxsf="x"]').click();
    // Recuadro de la persona: el nombre abre la ficha; sin «Volver al resumen» ni botones; una X lo cierra
    await page.locator("#gtfull .hxv-list [data-hxk]").first().click();
    await expect(page.locator("#gtfull #hxdet .hxname [data-hxsen]")).toBeVisible();
    await expect(page.locator("#gtfull #hxdet .hxback, #gtfull #hxdet .hxact")).toHaveCount(0);
    await page.locator("#gtfull #hxdet .hxx").click();
    await expect(page.locator("#gtfull #hxdet .hxname")).toHaveCount(0);
    await expect(page.locator("#elec .emap")).toHaveCount(0);
    await page.locator('[data-gtab="cam"]').click();
    await expect(page.locator("#gtfull .hx .hxrole")).toContainText(/Cámara baja|lower chamber/);
    await expect(page.locator("#elec .emap")).toHaveCount(0);
    await page.locator('[data-gtab="ley"]').click();
    await expect(page.locator("#lawentry")).toBeVisible();
    // El título va pegado a las pestañas, sin antetítulo ni descripción (pedido del dueño, 28 dic. 2026)
    await expect(page.locator("#lawentry .eyebrow")).toHaveCount(0);
    const tabs = await page.locator(".gtabs").boundingBox(), arriba = await page.locator("#lawSw").boundingBox(); // sin título a la vista: lo primero es el selector
    expect(arriba.y - (tabs.y + tabs.height)).toBeLessThan(32);
    // Reglamentos y auditorías ya no van en Gobierno (decidido por el dueño, 10 dic. 2026): viven en el repertorio
    await expect(page.locator("#regentry")).toBeHidden();
    await expect(page.locator("#audentry")).toBeHidden();
  });

  test("Repertorio: bases de datos con buscador", async ({ page, errores }) => {
    // Cada base va dentro de la entidad que la produce (29 dic. 2026)
    await abrir(page, "#estructura/fuentes/entidad/estado");
    await page.locator('[data-fudb="reglamentos"]').click();
    await expect(page).toHaveURL(/#estructura\/fuentes\/bd\/reglamentos$/);
    await expect(page.locator(".fu-dbm #regentry #regQ")).toBeVisible();
    await page.locator('[data-fudb="reglamentos"]').click();
    await expect(page).toHaveURL(/entidad\/estado$/);
    await abrir(page, "#estructura/fuentes/entidad/contr");
    await page.locator('[data-fudb="auditorias"]').click();
    await expect(page.locator(".fu-dbm #audentry #audQ")).toBeVisible();
    await abrir(page, "#estructura/fuentes/entidad/jsf");
    await expect(page.locator("[data-fudb]")).toHaveCount(4);
    await page.locator('[data-fudb="jsf-presupuesto"]').click();
    await expect(page.locator(".fu-dbm .regsum")).toContainText("registros");
    await expect(page.locator(".fu-dbm .regl > li").first()).toBeVisible();
  });

  test("Estructura", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "eco");
    await expect(page.locator('[data-oview="list"]')).toBeVisible();
    // Sin botón «Fuentes de datos» ni recuadros de presupuesto y puestos en el encabezado
    await expect(page.locator(".ostats, #orgchart .ig-head [data-fubox]")).toHaveCount(0);
    // El diagrama es la vista inicial; la lista está a un toque
    await expect(page.locator('[data-oview="chart"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".odbr")).toHaveCount(3);
    await page.locator('[data-oview="list"]').click();
    // la Lista abre con las tres ramas cerradas, como el diagrama
    // tres ramas y, aparte, la Junta de Supervisión Fiscal
    await expect(page.locator("button.olbr")).toHaveCount(4);
    await expect(page.locator('button.olbr[data-olbt="junta"]')).toBeVisible();
    await expect(page.locator("button.olgh").first()).toBeHidden();
    await page.locator("[data-olall]").click();
    await expect(page.locator("button.olgh").first()).toBeVisible();
    await expect(page.locator("[data-olall]")).toHaveText(/Colapsar todo|Collapse all/);
    await page.locator("[data-olall]").click();
    await expect(page.locator("button.olgh").first()).toBeHidden();
  });

  test("Gobernantes y momentos de la quiebra: solo fuentes oficiales", async ({ page }) => {
    await abrir(page, "#economia/graficas");
    // nga.org: única excepción (perfil de los exgobernadores, aprobado por el dueño)
    const malas = await page.evaluate(() => {
      const D = window.PR_DATA, ok = /(\.gov|\.pr\.gov|\.mil|ceepur\.org|poderjudicial\.pr|estadisticas\.pr|oversightboard\.pr\.gov)$/;
      const deEventos = D.events.flatMap((e) => e.sources), deGob = D.governors.flatMap((g) => g.sources).filter((s) => !/(^|\.)nga\.org$/.test(new URL(s.url).hostname));
      return [...deEventos, ...deGob].map((s) => s.url).filter((u) => !ok.test(new URL(u).hostname));
    });
    expect(malas).toEqual([]);
  });
  test("Economía: el mapa del dinero va a escala y cada recuadro crece en su sitio", async ({ page, errores }) => {
    await abrir(page, "#economia");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "econ");
    await expect(page.locator(".ec-bx")).toHaveCount(6);
    const cortados = (sel) => page.locator(sel).evaluateAll((l) => l.filter((b) => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).map((b) => b.textContent));
    expect(await cortados(".ec-bx, .ec-gr")).toEqual([]);
    // Todos los recuadros usan la misma escala: alto entre cifra da lo mismo
    const k = await page.locator(".ec-bx").evaluateAll((l) => l.map((b) => b.getBoundingClientRect().height / Number(b.querySelector("b").textContent.replace(/\D/g, ""))));
    expect(Math.max(...k) / Math.min(...k)).toBeLessThan(1.01);
    // El dinero federal es un recuadro con sus dos partes, y los informes quedan a la vista debajo
    await expect(page.locator(".ec-fed .ec-bx")).toHaveCount(2);
    // Entra, Sale y Debe: títulos a la misma altura, más grandes que lo de adentro, y lo que paga el presupuesto mide lo mismo que él
    await expect(page.locator(".ec-mp h3")).toHaveText(["Entra", "Sale", "Debe"]);
    const m = await page.locator(".ec-mp").evaluate((e) => { const r = (s) => e.querySelector(s).getBoundingClientRect(), f = (s) => parseFloat(getComputedStyle(e.querySelector(s)).fontSize); return { h: [...e.querySelectorAll("h3")].map((x) => x.getBoundingClientRect().top), pre: r('[data-ecr="pre"]'), pro: r('[data-ecr="pro"]').top, gob: r('.ec-fl').bottom, fin: r('[data-ecr="gob"]').bottom, t: f("h3"), l: f(".ec-bx span") }; });
    expect(new Set(m.h).size).toBe(1);
    expect(m.t).toBeGreaterThan(m.l * 1.5);
    expect(Math.abs(m.pre.top - m.pro)).toBeLessThan(1);
    expect(Math.abs(m.pre.bottom - m.gob)).toBeLessThan(1);
    expect(m.gob - m.fin).toBeGreaterThan(10); // el PAN: la parte de «Al ciudadano» que pasa por el presupuesto
    // Los años de las cifras, en el ⓘ
    await page.locator(".ec-mp > .srci").click();
    await expect(page.locator(".srcpop")).toContainText("2026-27");
    await page.locator(".srcpop-x").click();
    await expect(page.locator(".ec-nov .nov-it")).toHaveCount(6);
    await expect(page.locator(".ec-nov .nov-up .nov-ue").first()).toBeVisible();
    // Tocar, tocar un pedazo y volver con «atrás», con el camino de arriba y con Escape
    await page.locator('.ec-bx[data-ecr="per"]').click();
    await expect(page).toHaveURL(/#economia\/federales$/);
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Dinero federal al ciudadano");
    await expect(page.locator(".ec-nov")).toBeHidden(); // los informes, solo en la página principal
    await page.locator('.mz[data-ecr="per/medicare"]').click();
    await expect(page).toHaveURL(/#economia\/federales\/medicare$/);
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Medicare");
    await expect(page.locator(".ec-vel, .ec-gh")).toHaveCount(0);
    await expect(page.locator(".ec-tt")).toHaveText(/^\$9,152 millones en 2025, preliminar$/);
    await expect(page.locator(".ec-tt .srci")).toHaveCount(1);
    await page.goBack();
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Dinero federal al ciudadano");
    await page.locator('.ec-cr [data-ecr=""]').click();
    await expect(page.locator(".ec-mp")).toBeVisible();
    await expect(page.locator(".ec-nov")).toBeVisible();
    await expect(page).toHaveURL(/#economia$/);
    await page.locator('.ec-bx[data-ecr="deu"]').click();
    await expect(page.locator(".ec-tt")).toContainText("$44,894");
    await page.keyboard.press("Escape");
    await expect(page.locator(".ec-mp")).toBeVisible();
    // Un pedazo que no existe lleva a su sección
    await page.goto("/#economia/impuestos/no-existe");
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Impuestos y otros");
  });
  test("Economía: al abrir un recuadro, la pantalla anterior no reaparece debajo", async ({ page, errores }) => {
    await abrir(page, "#economia");
    await expect(page.locator(".ec-mp")).toBeVisible();
    // Con las animaciones detenidas en cada punto: cuando el recuadro empieza a aclarar, de lo de antes ya no queda nada, y antes no se ve lo nuevo
    const m = await page.evaluate(() => {
      document.querySelector('.ec-bx[data-ecr="gob"]').click();
      const A = document.getElementById("ecNv").getAnimations({ subtree: true }), op = (s) => Number(getComputedStyle(document.querySelector(s)).opacity), L = [];
      A.forEach((a) => a.pause());
      for (let t = 0; t < 870; t += 20) { A.forEach((a) => { a.currentTime = t; }); L.push({ t, ve: op(".ec-vel"), gh: op(".ec-gh"), pz: op("#ecNv > .ec-pz") }); }
      A.forEach((a) => a.play());
      return L;
    });
    expect(m.filter((x) => x.t > 140 && x.ve < 1 && x.gh > 0)).toEqual([]);
    expect(m.filter((x) => x.gh > 0 && x.pz > 0)).toEqual([]);
    expect(m.some((x) => x.ve > 0 && x.ve < 1 && x.pz === 1)).toBe(true);
    await expect(page.locator(".ec-vel, .ec-gh")).toHaveCount(0);
    await expect(page.locator(".ec-nov")).toBeHidden();
    // Volver antes de que termine de abrirse no deja restos
    await page.keyboard.press("Escape");
    await page.locator('.ec-bx[data-ecr="deu"]').click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".ec-vel, .ec-gh")).toHaveCount(0);
    await expect(page.locator(".ec-mp")).toBeVisible();
    await expect(page.locator(".ec-nov")).toBeVisible();
    expect(await page.locator("#ecNv").evaluate((e) => e.style.overflow)).toBe("");
  });
  test("Economía: cada cifra escoge su gráfica, informes recientes y decisiones de la Junta", async ({ page, errores }) => {
    await abrir(page, "#economia");
    await page.locator(".ec-gr").click();
    await expect(page).toHaveURL(/#economia\/graficas$/);
    await expect(page.locator("[data-ecind]")).toHaveCount(12);
    // Ninguna cifra ni etiqueta queda cortada (en el teléfono se cortaba «Ingreso mediano del hogar»)
    const cortadas = await page.locator("[data-ecind]").evaluateAll((l) => l.filter((b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > b.closest(".ec-card").getBoundingClientRect().right).length);
    expect(cortadas).toBe(0);
    for (const k of ["gdp", "gnp", "act", "part", "cpi", "medinc", "pov", "rev", "fed", "debt", "pop", "unemp"]) {
      await page.locator(`[data-ecind="${k}"]`).click();
      await expect(page.locator(`[data-ecind="${k}"]`)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#ecPlot svg .v").first()).toBeVisible();
      await expect(page.locator(".ec-now .srci")).toHaveCount(1);
    }
    // La cifra en millones lo dice en su recuadro; el ingreso son dólares por hogar. El nombre completo va como título
    for (const [k, corta, titulo] of [["gdp", /^\$[\d,]+\sM$/, "Producto Interno Bruto (PIB)"], ["debt", /^\$[\d,]+\sM$/, "Deuda pública y PNB"], ["medinc", /^\$[\d,]+$/, "Ingreso mediano del hogar"]]) {
      await page.locator(`[data-ecind="${k}"]`).click();
      await expect(page.locator(`[data-ecind="${k}"] b`)).toHaveText(corta);
      await expect(page.locator(".ec-cap h3")).toHaveText(titulo);
    }
    // Deuda: dos líneas en la misma escala (la de la deuda, cortada en 2018), rotuladas «PNB» y «Deuda», con los cinco momentos y quién sigue en quiebra
    await page.locator('[data-ecind="debt"]').click();
    await expect(page.locator("#ecPlot .ln")).toHaveCount(3);
    await expect(page.locator("#ecPlot .v")).toHaveText([/^PNB \$[\d,]+\sM$/, /^Deuda \$[\d,]+\sM$/]);
    await expect(page.locator(".ec-per")).toContainText(/^Por cada dólar de PNB, el gobierno debe \d+¢/);
    await expect(page.locator(".ec-hi li .srci")).toHaveCount(5);
    await expect(page.locator(".ec-st p .srci")).toHaveCount(2);
    await page.locator(".ec-per .srci").click();
    await expect(page.locator(".srcpop .srci")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await page.locator('[data-ecind="medinc"]').click();
    await expect(page.locator(".ec-hi")).toHaveCount(0);
    // Todas las cifras de la serie, cada una con el botón de su documento
    await page.locator(".ec-tab summary").click();
    await expect(page.locator(".ec-tab tr").nth(1)).toContainText("2025");
    expect(await page.locator(".ec-tab td .srci").count()).toBe(await page.locator(".ec-tab tr").count() - 1);
    // Los informes no salen con un recuadro abierto
    await expect(page.locator(".ec-nov")).toBeHidden();
    await expect(page.locator("#ecJ")).toHaveCount(0);
    // Lo que decide la Junta va en Presupuesto; la dirección vieja también llega
    await page.goto("/#economia/junta");
    await expect(page).toHaveURL(/#economia\/junta$/);
    await expect(page.locator("#ecJ .ec-seg")).toHaveCount(2);
    await page.locator("#ecJ [data-jfo]").click();
    await expect(page.locator("#jfsheet")).toBeVisible();
    await page.locator("#jfsheet button[data-jfx]").click();
    await expect(page.locator("#jfsheet")).toHaveCount(0);
    await expect(page).toHaveURL(/#economia\/junta$/);
  });

  test("Economía: Federales, Presupuesto e Impuestos, cada cifra con su documento", async ({ page, errores }) => {
    const ninguna = () => page.locator("#economia .ec-sw button, #economia .mz, #economia .ep-tr li > *").evaluateAll((l) => l.filter((b) => b.scrollWidth > b.clientWidth + 1).length);
    const sumaMz = () => page.locator(".mz").evaluateAll((l) => l.reduce((a, b) => a + Number(b.getAttribute("aria-label").match(/\$([\d,]+(?:\.\d+)?) millones/)[1].replace(/,/g, "")), 0));
    await abrir(page, "#economia/federales");
    // Sin contar doble: el PAN va aquí y se resta de «Al gobierno»; los subsidios a industrias no van a personas
    await expect(page.locator(".ec-tt")).toContainText("$38,457 millones");
    expect(Math.abs(await sumaMz() - 38457)).toBeLessThan(10);
    await expect(page.locator('.mz[data-ecr="per/nutricion"]')).toHaveCount(1);
    await page.locator("[data-eptodo]").click();
    await expect(page.locator(".ec-bars.dos li .srci")).toHaveCount(12);
    await page.locator('.ec-bars [data-ecr="per/medicare"]').click();
    await expect(page.locator("#epPlot .cg")).toHaveCount(10);
    await page.locator(".ed-tab summary").click();
    await expect(page.locator(".ed-tab td .srci")).toHaveCount(10);
    await page.locator('.ec-cr [data-ecr="per"]').click();
    await page.locator('.ec-sw [data-ecr="gob"]').click();
    await expect(page).toHaveURL(/#economia\/federales-gobierno$/);
    expect(Math.abs(await sumaMz() - 11992)).toBeLessThan(10);
    expect(await page.locator("#epMz").evaluate((e) => { const d = e.getBoundingClientRect().right; return [...e.children].filter((b) => b.getBoundingClientRect().right > d + 1).length; })).toBe(0);
    await expect(page.locator(".ec-tt")).toContainText("$11,992 millones");
    await page.locator(".ec-tt .srci").click();
    await expect(page.locator(".srcpop")).toContainText("$14,933 millones");
    await expect(page.locator(".srcpop")).toContainText("$2,941 millones");
    await page.locator(".srcpop-x").click();
    await expect(page.locator(".ep-l li")).toHaveCount(15);
    await page.locator('[data-epfi="fg_salud"]').click();
    await expect(page.locator(".ep-g h4")).toHaveText("Departamento de Salud, 2016 a 2025");
    expect(await ninguna()).toBe(0);
    // Presupuesto: el mosaico suma el total y cada recuadro dice de dónde sale su dinero
    await page.locator('.ec-cr [data-ecr=""]').click();
    await page.locator('.ec-bx[data-ecr="pro"]').click();
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Ingresos propios y especiales");
    expect(Math.abs(await sumaMz() - 5474)).toBeLessThan(10);
    await page.locator('.ec-cr [data-ecr=""]').click();
    await page.locator('.ec-bx[data-ecr="pre"]').click();
    await expect(page).toHaveURL(/#economia\/presupuesto$/);
    expect(Math.abs(await sumaMz() - 33581)).toBeLessThan(10);
    await expect(page.locator(".ep-o b")).toHaveText(["44.5%", "39.2%", "16.3%"]);
    await page.locator('.mz[data-ecr="pre/educ"]').click();
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Departamento de Educación");
    await expect(page.locator(".ec-yrs .srcn")).toHaveCount(3);
    await expect(page.locator("#ecNv > .ec-pz .ec-leg li").first()).toBeVisible();
    // En qué gasta: conceptos y programas, cada uno con sus tres años y su documento
    await expect(page.locator(".ec-pz .ga-l li").first()).toContainText("Nómina");
    await page.locator('.ec-pz [data-gak="programa"]').click();
    await expect(page.locator('.ec-pz [data-gak="programa"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator(".ec-pz [data-gat]").click();
    const prog = await page.locator(".ec-pz .ga-l li b").allTextContents();
    expect(prog.length).toBeGreaterThan(7);
    await page.locator(".ec-pz .ga-l .srci").first().click();
    await expect(page.locator(".srcpop")).toContainText("2024-25, gastado");
    await expect(page.locator(".srcpop .srcn")).toHaveAttribute("data-fut", /^Hoja «.+», agencia 081, filas/);
    await page.keyboard.press("Escape");
    expect(await ninguna()).toBe(0);
    await page.locator('.ec-cr [data-ecr="pre"]').click();
    await page.locator("[data-eptodo]").click();
    expect(await page.locator(".ec-bars li").count()).toBeGreaterThan(50);
    await page.locator('[data-epag="uso"]').click();
    await page.locator("[data-eptodo]").click();
    await expect(page.locator(".ec-bars li .srci")).toHaveCount(20);
    await page.locator('.mz[data-ecr="pre/uso_nomina"]').click();
    await expect(page.locator(".ec-yrs .srci")).toHaveCount(3);
    // Impuestos: el cálculo cuadra con la tabla oficial (41,500 → 3,430) y su dirección la abre directo
    await page.goto("/#economia/impuestos");
    await expect(page.locator("#ecNv > .ec-pz h2")).toHaveText("Impuestos y otros");
    await page.locator("[data-eptodo]").click();
    await expect(page.locator(".ec-bars li .srci")).toHaveCount(9);
    expect(await ninguna()).toBe(0);
    await page.locator('.mz[data-ecr="imp/individuos"]').click();
    await expect(page.locator(".ep-tr li")).toHaveCount(5);
    await page.locator("#epIng").fill("41500");
    await expect(page.locator("#epCalc")).toContainText("$3,430");
    await expect(page.locator("#epIng")).toHaveAttribute("max", "150000");
    await expect(page.locator("#economia")).not.toContainText("La contribución adicional"); // la explicación vive en el ⓘ
    await page.locator("#economia .ec-card .ep-t .srci").first().click();
    await expect(page.locator(".srcpop .srcn")).toHaveCount(1);
    await page.keyboard.press("Escape");
    // IVU: las cuatro porciones suman la tasa entera
    await page.goto("/#economia/impuestos/ivu");
    await expect(page.locator(".ep-il li")).toHaveCount(4);
    const iv = await page.locator(".ep-il li > b").allTextContents();
    expect(iv.map(parseFloat).reduce((a, b) => a + b, 0)).toBe(11.5);
    // Compañía: $1,000,000 paga $354,750; con decreto, $40,000
    await page.goto("/#economia/impuestos/corporaciones");
    await page.locator("#epIngC").fill("1000000");
    await expect(page.locator("#epCalcC")).toContainText("$354,750");
    await page.locator("[data-epdec]").click();
    await expect(page.locator("#epCalcC")).toContainText("$40,000");
    await expect(page.locator("#epCalcC")).toContainText("$314,750");
    await expect(page.locator(".ep-cm li > b")).toHaveText(["37.5%", "24.1%", "21.2%", "4%"]);
    expect(await ninguna()).toBe(0);
    // Deuda: las partes suman el total de antes, los pagos llegan a 2058 y las dos cuentas del proceso van aparte
    await page.locator('.ec-cr [data-ecr=""]').click();
    await page.locator('.ec-bx[data-ecr="deu"]').click();
    await expect(page).toHaveURL(/#economia\/deuda$/);
    await expect(page.locator(".ed-l li")).toHaveCount(6);
    const antes = await page.locator(".ed-l li b").evaluateAll((l) => l.reduce((a, b) => a + Number(b.textContent.match(/\$([\d,]+)/)[1].replace(/,/g, "")), 0));
    expect(antes).toBe(71000);
    await expect(page.locator("#edPlot .cg")).toHaveCount(33);
    await page.locator(".ed-tab summary").click();
    await expect(page.locator(".ed-tab tbody tr")).toHaveCount(33);
    const pagos = await page.locator(".ed-tab tbody tr td:last-child").allTextContents();
    expect(Math.max(...pagos.map((t) => Number(t.replace(/[$,]/g, ""))))).toBeLessThanOrEqual(1301);
    await expect(page.locator(".ed-c > div")).toHaveCount(2);
    await expect(page.locator(".ed-j li")).toHaveCount(9);
    await expect(page.locator(".ed-j li .srci")).toHaveCount(9);
    await page.goto("/#economia/impuestos/individuos");
    await page.reload();
    await expect(page.locator("#ecNv > .ec-pz h2")).toContainText("individuos");
    await expect(page.locator(".ep-tr li")).toHaveCount(5);
  });

  test("Junta de Supervisión Fiscal: recuadro en Estructura y su ficha", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await expect(page.locator(".odfed")).toHaveText(/^Junta de Supervisión Fiscal\s*›$/);
    await page.locator(".odfed").click();
    // Se expande y muestra los puestos: persona, regla, quién nombró y quién propuso
    await expect(page).toHaveURL(/#estructura\/diagrama\/junta$/);
    const p = page.locator("#odrill .odpanel.c-jf");
    await expect(p.locator(".jp")).toHaveCount(9);
    await expect(p.locator(".jp.off")).toHaveCount(3);
    const pre = p.locator(".jp", { hasText: "Puesto D" });
    await expect(pre).toContainText("Arthur J. Gonzalez");
    await expect(pre).toContainText("De una lista del líder de la minoría de la Cámara federal");
    await expect(pre).toContainText("Joe Biden, anunciado el 26 de junio de 2024");
    await expect(pre).toContainText("Hakeem Jeffries");
    await pre.locator(".srci").click();
    await expect(page.locator(".srcpop small")).toHaveCount(6);
    await page.keyboard.press("Escape");
    await p.locator(".jp .ohlink").click();
    await expect(page).toHaveURL(/#gobierno\/gobernacion\//);
    await page.goBack();
    await expect(page).toHaveURL(/#estructura\/diagrama\/junta$/);
    await p.locator("[data-jfo]").click();
    await expect(page).toHaveURL(/#estructura\/junta$/);
    const f = page.locator("#jfsheet:not(.fx-ghost)");
    await expect(f.locator(".jf-pow li")).toHaveCount(4);
    await expect(f.locator(".jf-mem li")).toHaveCount(6);
    await expect(f.locator(".jf-lists button")).toHaveCount(4);
    // Una lista de documentos se abre encima; al volver, la ficha sigue ahí
    await f.locator('[data-jsfo="jsf-contratos"]').click();
    await expect(page).toHaveURL(/#estructura\/fuentes\/bd\/jsf-contratos$/);
    await page.goBack();
    await expect(page).toHaveURL(/#estructura\/junta$/);
    await expect(f).toBeVisible();
    await f.locator("[data-jfe]").click();
    await expect(page.locator("body")).toHaveAttribute("data-tab", "econ");
    await expect(page).toHaveURL(/#economia\/presupuesto$/);
    // El enlace directo la abre
    await page.goto("about:blank");
    await abrir(page, "#estructura/junta");
    await expect(page.locator("#jfsheet")).toBeVisible();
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
    // Al abrir directo en Cuenta, los cuatro nombres ya están («Economía» salía «undefined»)
    await expect(page.locator("#cuenta [data-ustart]")).toHaveText(["Gobierno", "Estructura", "Economía", "El Batey"]);
    await page.locator("[data-uclose]").click();
    await expect(page.locator("body")).toHaveAttribute("data-tab", "gov");
  });

  test("El símbolo de arriba abre Cuenta desde cada pestaña y «Volver» regresa al mismo lugar", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await expect(page.locator(".tabbar button")).toHaveCount(4);
    for (const [tab, hash] of [["gov", "#gobierno/senado"], ["eco", "#estructura"], ["econ", "#economia"], ["batey", "#batey"]]) {
      await page.evaluate((h) => { location.hash = h; }, hash);
      await expect(page.locator("body")).toHaveAttribute("data-tab", tab);
      await page.locator("#acctBtn").click();
      await expect(page).toHaveURL(/#cuenta$/);
      await expect(page.locator("#cuenta h2")).toHaveText("Cuenta");
      await page.locator("[data-uclose]").click();
      await expect(page.locator("body")).toHaveAttribute("data-tab", tab);
      await expect(page).toHaveURL(new RegExp(hash + "$"));
    }
  });

  test("La barra inferior cambia de pestaña", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    for (const [tab, hash] of [["eco", "#estructura"], ["econ", "#economia"], ["batey", "#batey"], ["gov", "#gobierno"]]) {
      await page.locator(`.tabbar [data-tab="${tab}"]`).click();
      await expect(page.locator("body")).toHaveAttribute("data-tab", tab);
      await expect(page).toHaveURL(new RegExp(hash + "$"));
    }
  });
});

test.describe("Gobierno", () => {
  test("Hemiciclo del Senado", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado");
    await expect(page.locator("#gtfull .hx .hx-h .insess")).toBeVisible();
    // tocar un integrante muestra su detalle; Escape lo quita sin cerrar la ficha de la pestaña
    await page.locator('#gtfull [data-hxview="hemi"]').click();
    await expect(page.locator('#gtfull [data-hxview="hemi"]')).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator("#gtfull .hx")).toBeVisible();
  });

  test("Pestaña Municipios: el mapa de Resumen con los 78, la lista y los cambios de alcaldía", async ({ page, errores }) => {
    await abrir(page, "#gobierno/municipios");
    const pane = page.locator(".gt-alc"), info = page.locator("#einfo");
    // las cinco pestañas y la casita caben en una línea, también en un teléfono angosto
    for (const w of [320, 360, 390]) {
      const antes = page.viewportSize(); await page.setViewportSize({ width: w, height: 740 });
      expect(await page.evaluate(() => { const t = document.querySelector(".gtabs"); return t.scrollWidth <= t.clientWidth && document.documentElement.scrollWidth <= innerWidth; }), String(w)).toBe(true);
      await page.setViewportSize(antes);
    }
    await expect(pane.locator(".mybar")).toContainText("PPD");
    // Descripción corta y siempre a la vista, con su ⓘ al Código Municipal (pedido del dueño, 29 dic. 2026)
    const rol = pane.locator(".mu-role");
    await expect(rol).toContainText("Legislatura Municipal, de hasta 16 miembros (17 en San Juan)");
    await expect(rol.locator('.srci[data-fuo="leyes-2025-texto"]')).toBeVisible();
    // lo que quitó el dueño el 30 dic. 2026: cómo funciona, tamaño de las legislaturas y el botón de fuentes
    await expect(pane.locator(".msize, .hxhow, .fu-see")).toHaveCount(0);
    await expect(pane.locator(".emap path.m")).toHaveCount(78);
    await expect(pane.locator(".mu-chg li")).toHaveCount(3);
    // tocar un municipio lo escoge sin salir del mapa; su presupuesto sale en el recuadro
    await pane.locator('path.m[aria-label^="Ponce"]').click({ force: true });
    await expect(info).toContainText("Marlese Sifre");
    await expect(info).toContainText("$107,872,424");
    await expect(page).toHaveURL(/#gobierno\/municipios$/);
    await page.locator('[data-muview="list"]').click();
    await expect(pane.locator(".mu-list li")).toHaveCount(78);
    await expect(pane.locator(".emap")).toBeHidden();
    await page.fill("#muQ", "marlese");
    await expect(pane.locator(".mu-list li:visible")).toHaveCount(1);
  });

  test("Un municipio se abre por su nombre dentro de la pestaña y «‹» deja el mapa como estaba", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const hash of ["#gobierno", "#gobierno/municipios"]) {
      await abrir(page, hash);
      await page.locator('#elec path.m[data-i]').and(page.locator('[aria-label^="Villalba"]')).click({ force: true });
      const vb = await page.locator("#elec .emap").getAttribute("viewBox");
      await page.locator("#einfo .mc-name a").click();
      await expect(page).toHaveURL(/#gobierno\/municipios\/villalba$/);
      await expect(page.locator("#muH")).toHaveText("Villalba");
      // dentro de la pestaña Municipios, con el encabezado, las pestañas y el cuatrienio a la vista (dueño, 31 dic. 2026)
      await expect(page.locator('#elec .gtabs [data-gtab="alc"]')).toHaveAttribute("aria-selected", "true");
      await expect(page.locator("#gterm")).toBeVisible();
      await expect(page.locator(".mu-scr .fi-path")).toContainText("Villalba");
      await expect(page.locator(".mu-big")).toContainText("$11,987,821");
      await page.locator('.mu-tabs [data-mugo="rep"]').click();
      await expect(page.locator("#muPane")).toContainText("Danny Santiago Núñez");
      await page.locator("[data-muback]").click();
      await expect(page.locator("#einfo .mc-name")).toHaveText("Villalba");
      expect(await page.locator("#elec .emap").getAttribute("viewBox")).toBe(vb);
      expect(await page.evaluate(() => location.hash)).toBe(hash);
      await page.goto("about:blank");
    }
  });

  test("Un municipio con movimiento: ida y vuelta, su pestaña, la búsqueda y otro cuatrienio", async ({ page, errores }) => {
    const villalba = page.locator('#elec path.m[aria-label^="Villalba"]'), alc = page.locator('#elec .gtabs [data-gtab="alc"]');
    await abrir(page, "#gobierno");
    await villalba.click({ force: true });
    await page.locator("#einfo .mc-name a").click();
    await expect(page.locator("#muH")).toHaveText("Villalba");
    await expect(page.locator(".mu-big")).toContainText("$11,987,821");
    // nada del movimiento queda en la página
    await expect(page.locator("html")).not.toHaveClass(/fi-(in|out|mv)/);
    await expect(page.locator(".fi-seed")).toHaveCount(0);
    for (const w of [320, 360, 390]) {
      const antes = page.viewportSize(); await page.setViewportSize({ width: w, height: 740 });
      expect(await page.evaluate(() => { const t = document.querySelector(".mu-tabs"); return t.scrollWidth <= t.clientWidth && document.documentElement.scrollWidth <= innerWidth; }), String(w)).toBe(true);
      await page.setViewportSize(antes);
    }
    // desde Inicio, «Municipios» lleva al mapa de la pestaña con el municipio escogido
    await alc.click();
    await expect(page.locator("#einfo .mc-name")).toHaveText("Villalba");
    await expect(page).toHaveURL(/#gobierno\/municipios$/);
    await expect(alc).toHaveAttribute("aria-selected", "true");
    // y desde la propia pestaña, «atrás» también
    await page.locator("#einfo .mc-name a").click();
    await expect(page.locator("#muH")).toHaveText("Villalba");
    await page.goBack();
    await expect(page.locator("#einfo .mc-name")).toHaveText("Villalba");
    await page.locator("#einfo .mc-name a").click();
    await expect(page.locator("#muH")).toHaveText("Villalba");
    // otro cuatrienio sale del municipio
    await page.locator("#gterm [data-tdd]").click(); await page.locator('#gterm [data-term="2021"]').click();
    await expect(page.locator(".mu-scr")).toHaveCount(0);
    await expect(page).toHaveURL(/#gobierno\/municipios$/);
    // la búsqueda abre el municipio en su pestaña
    await page.locator(".bq").click(); await page.fill("#bqQ", "adjuntas");
    await page.locator('[data-bq="l"]').first().click();
    await expect(page.locator("#muH")).toHaveText("Adjuntas");
  });

  test("Presupuesto de un municipio: cada cifra abre su tabla de la OGP", async ({ page, errores }) => {
    await abrir(page, "#gobierno/municipios/ponce/presupuesto");
    await expect(page.locator(".mu-yr:not(.mu-yr9) > div")).toHaveCount(6);
    // los sueldos salen de «Estimados de nómina»; los de «Ingresos y gastos» ($54,475,002) son una suma de ingresos
    await expect(page.locator(".mu-bars:not(.mu-dep)").first()).toContainText("$40,029,856");
    await expect(page.locator("#muPane")).not.toContainText("54,475,002");
    const suma = (n) => page.locator(".mu-bars:not(.mu-dep)").nth(n).locator("b").evaluateAll((L) => L.reduce((a, b) => a + +b.firstChild.textContent.replace(/[^0-9]/g, ""), 0));
    expect(await suma(0)).toBe(107872424);
    expect(Math.abs(await suma(1) - 107872424)).toBeLessThan(5);
    let pedido = "";
    await page.route("**/citadas/ogp/**", (r) => { pedido = r.request().url(); return r.fulfill({ contentType: "application/pdf", headers: { "Access-Control-Allow-Origin": "*" }, path: "tests/pantallas/datos-fijos/documento.pdf" }); });
    await page.locator(".mu-big .srci").click();
    await expect(page.locator(".docv h3")).toContainText("presupuestos municipales aprobados, 2025–26");
    expect(pedido).toContain("presupuestos-aprobados-25-26.pdf");
  });

  test("Gasto por departamento de un municipio: suma el presupuesto y cada cuenta abre su página", async ({ page, errores }) => {
    let pedido = "";
    await page.route("**/municipios/20*/**", (r) => { pedido = r.request().url(); return r.fulfill({ contentType: "application/pdf", headers: { "Access-Control-Allow-Origin": "*" }, path: "tests/pantallas/datos-fijos/documento.pdf" }); });
    await abrir(page, "#gobierno/municipios/villalba/presupuesto");
    const dep = page.locator("#muDep");
    await expect(dep.locator("[data-mudep]")).toHaveCount(8);
    await dep.locator("[data-mudepall]").click();
    expect(await dep.locator("[data-mudep]").count()).toBeGreaterThan(8);
    const suma = await dep.locator("[data-mudep] b").evaluateAll((L) => L.reduce((a, b) => a + +b.firstChild.textContent.replace(/[^0-9]/g, ""), 0));
    expect(Math.abs(suma - 11987821)).toBeLessThan(30);
    await dep.locator("[data-mudep]").first().click();
    await expect(dep.locator("[data-mudep]").first()).toHaveAttribute("aria-expanded", "true");
    await dep.locator(".mu-cta .srci").first().click();
    await expect(page.locator(".docv h3")).toContainText("Presupuesto de Villalba, 2025–26");
    expect(pedido).toContain("municipios/2025-2026/villalba_2026.pdf");
    await page.keyboard.press("Escape");
    await expect(page.locator(".mu-yr9 > div")).toHaveCount(9);
    await expect(page.locator("[data-mufull]")).toHaveCount(9);
    // un presupuesto que no se pudo leer con certeza no enseña cifras, pero deja abrir el documento
    await page.selectOption("#muSel", "Gurabo");
    await expect(dep).toContainText("no se pudo leer con certeza");
    await expect(dep.locator(".srci")).toHaveCount(0);
    await expect(page.locator("[data-mufull]").first()).toBeVisible();
  });

  test("Dinero federal de un municipio: total, programas y FEMA, cada cifra con su fuente", async ({ page, errores }) => {
    await abrir(page, "#gobierno/municipios/villalba/presupuesto");
    await page.locator('.mu-sw [data-mugo="fed"]').click();
    await expect(page).toHaveURL(/villalba\/federal$/);
    await expect(page.locator('.mu-tabs [data-mugo="pre"]')).toHaveAttribute("aria-selected", "true");
    const d = JSON.parse(readFileSync("data/fuentes/municipios-federal.json", "utf8")), y = d.anios.at(-1), x = d.t.Villalba[y];
    const tot = Object.entries(x).reduce((a, [k, v]) => (k === "prestamos" ? a : a + v), 0);
    await expect(page.locator("#muPane .mu-big").first()).toContainText("$" + Math.round(tot).toLocaleString("en-US"));
    await expect(page.locator(".mu-yr10 > div")).toHaveCount(10);
    await expect(page.locator("#muFedP li")).toHaveCount(8);
    await page.locator("[data-mufedall]").click();
    expect(await page.locator("#muFedP li").count()).toBeGreaterThan(8);
    await page.locator("#muPane .mu-big .srci").first().click();
    await expect(page.locator(".srcpop")).toContainText("código " + d.fips.Villalba);
    await expect(page.locator(".srcpop a")).toHaveAttribute("data-fuu", /usaspending\.gov/);
    await page.locator(".srcpop-x").click();
    await expect(page.locator("#muPane")).toContainText("Huracán María");
    // el Medicare de toda la isla sale en San Juan y Guaynabo: se dice en los dos casos
    await expect(page.locator("#muPane")).toContainText("No incluye Medicare");
    await page.selectOption("#muSel", "San Juan");
    await expect(page.locator("#muPane")).toContainText("incluye pagos por residentes de otros municipios");
  });

  test("Dinero federal: los 78 municipios, y programas y contratos suman el total", () => {
    const d = JSON.parse(readFileSync("data/fuentes/municipios-federal.json", "utf8")), y = d.anios.at(-1);
    expect(d.dudas).toEqual([]);
    expect(Object.keys(d.t)).toHaveLength(78);
    for (const f of readdirSync("data/fuentes/municipios-federal")) {
      const m = JSON.parse(readFileSync("data/fuentes/municipios-federal/" + f, "utf8")), x = d.t[m.n][y];
      const tot = Object.entries(x).reduce((a, [k, v]) => (k === "prestamos" ? a : a + v), 0);
      expect(Math.abs(m.programas.reduce((a, p) => a + p[2], 0) + (x.contratos || 0) - tot), f).toBeLessThan(Math.max(5, Math.abs(tot) * 0.001));
      expect(Math.abs(m.fema.desastres.reduce((a, p) => a + p[2], 0) - d.fema[m.n][1]), f).toBeLessThan(1);
    }
  });

  test("Los 70 presupuestos leídos suman el total de su municipio y las tablas traen los 78", () => {
    const E = JSON.parse(readFileSync("data/fuentes/municipios-datos.json", "utf8")), F = readdirSync("data/fuentes/municipios");
    expect(F.length + E.sin_leer.length).toBe(78);
    expect(Object.keys(E.completo)).toHaveLength(78);
    for (const f of F) {
      const d = JSON.parse(readFileSync("data/fuentes/municipios/" + f, "utf8"));
      expect(Math.abs(d.deps.reduce((a, x) => a + x.v, 0) - d.total), f).toBeLessThan(5);
      for (const x of d.deps) expect(Math.abs(x.l.reduce((a, l) => a + l[1], 0) - x.v), f + " " + x.n).toBeLessThan(1);
    }
    for (const t of ["empleados", "policias", "sueldo", "deuda"]) expect(Object.keys(E.t[t]["2026"]), t).toHaveLength(78);
  });

  test("Otro cuatrienio", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.locator("#gterm [data-tdd]").click();
    await page.locator('.tchip[data-term="2013"]').click();
    await expect(page.locator("#gterm [data-tdd]")).toContainText("2013–2017");
    await expect(page.locator("#tddm")).toBeHidden();
    await page.locator("#gterm [data-tdd]").click();
    await expect(page.locator('.tchip[data-term="2013"]')).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator("#tddm")).toBeHidden();
  });

  test("Mapa: se ve y responde igual en todos los cuatrienios", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap"), alto = [];
    for (const y of ["2025", "2017", "2009", "1981"]) {
      await page.locator("#gterm [data-tdd]").click();
      await page.locator(`.tchip[data-term="${y}"]`).click();
      await page.locator('#elec [data-emode="sen"]').click();
      await expect(mapa.locator(".bd [data-sd]")).toHaveCount(8);
      await expect(page.locator("#elec .emapcard")).toHaveClass(/ewide/);
      alto.push(Math.round((await mapa.boundingBox()).width));
      await page.locator('#elec [data-emode="house"]').click();
      await expect(mapa.locator(".bd [data-hd]")).toHaveCount(40);
      // el municipio abre los mismos tres grupos, y su distrito representativo acerca el mapa
      await mapa.locator('path.m[aria-label^="Ponce:"]').dispatchEvent("click");
      await expect(page.locator("#einfo .mc-sec")).toHaveCount(3);
      await expect(mapa.locator('.bd [data-hd="24"]')).toHaveAttribute("aria-pressed", "true");
      await expect(mapa).not.toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
      await page.locator("#elec [data-ezout]").click();
      // solo antes de 2005 hay que decir qué distritos se ven
      await expect(page.locator("#elec .eplan")).toHaveCount(y < "2005" ? 1 : 0);
    }
    expect(new Set(alto).size).toBe(1);
    // los distritos son los de entonces: Aguas Buenas era del distrito 31 (Humacao) en 2009, y del 5 en 2017
    for (const [y, d] of [["2009", "31"], ["2017", "5"]]) {
      await page.locator("#gterm [data-tdd]").click();
      await page.locator(`.tchip[data-term="${y}"]`).click();
      await mapa.locator('path.m[aria-label^="Aguas Buenas:"]').dispatchEvent("click");
      await expect(page.locator("#einfo")).toContainText("Distrito " + d);
      await page.locator("#elec [data-ezout]").click();
      await page.locator("#elec [data-ekey]").click();
      await expect(page.locator("#ekey a")).toContainText("Negociado del Censo");
    }
  });

  test("Mapa: el círculo del distrito escoge el distrito y acerca el mapa", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap");
    await expect(mapa).toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
    await expect(page.locator("#elec .ekey")).toBeHidden();
    await page.locator("#elec [data-ekey]").click();
    await expect(page.locator("#elec .ekey .sp")).toBeVisible();
    await page.locator("#gterm .tddb").click();
    await expect(page.locator("#elec .ekey")).toBeHidden();
    await page.locator("#gterm .tddb").click();
    await mapa.locator('.bd [data-sd="2"]').click();
    await expect(page.locator('#elec .elegend [data-sd="2"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#einfo")).toContainText("Arecibo");
    await expect(mapa).not.toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
    await expect(page.locator("#elec [data-ezout]")).toHaveAttribute("aria-label", "Ver toda la isla");
    await page.locator("#elec [data-ezout]").click();
    await expect(mapa).toHaveAttribute("viewBox", /^0\.00 0\.00 /);
    // el botón de alejar solo se ve con el mapa acercado
    await expect(page.locator("#elec [data-ezout]")).toBeHidden();
  });

  test("Mapa de representativos: círculo del distrito, acercamiento y municipio con varios distritos", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    // el selector de distritos de Resumen cambia a los 40 distritos representativos
    await page.locator('#elec [data-emode="house"]').click();
    await expect(page.locator('#elec [data-emode="house"]')).toHaveAttribute("aria-pressed", "true");
    const mapa = page.locator("#elec .emap");
    await mapa.locator('.bd [data-hd="21"]').click();
    await expect(mapa.locator('.bd [data-hd="21"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#einfo")).toContainText("Distrito representativo 21");
    await expect(mapa).not.toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
    await page.locator("#elec [data-ezout]").click();
    await mapa.locator('path.m[aria-label^="San Juan:"]').dispatchEvent("click");
    for (const d of ["1", "2", "3", "4", "5"]) await expect(mapa.locator(`.bd [data-hd="${d}"]`)).toHaveAttribute("aria-pressed", "true");
    await expect(mapa.locator(".mpin")).toHaveAttribute("d", /^M/);
  });

  test("Mapa: al escoger se quita la leyenda y el mapa acercado se mueve arrastrando", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap");
    await expect(page.locator("#elec .elegend")).toBeVisible();
    await mapa.locator('.bd [data-sd="3"]').click();
    await expect(page.locator("#elec .elegend")).toBeHidden();
    await expect(page.locator("#einfo")).toContainText("Mayagüez");
    const antes = await mapa.getAttribute("viewBox");
    const caja = await mapa.boundingBox();
    await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
    await page.mouse.down();
    await page.mouse.move(caja.x + caja.width / 2 + 80, caja.y + caja.height / 2 + 10, { steps: 5 });
    await page.mouse.up();
    await expect(mapa).not.toHaveAttribute("viewBox", antes);
    await expect(page.locator('#elec .elegend [data-sd="3"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator("#elec [data-ezout]").click();
    await expect(page.locator("#elec .elegend")).toBeVisible();
  });

  test("Mapa: con el ratón, pasar el cursor por un municipio lo muestra", async ({ page, errores }, info) => {
    test.skip(info.project.name !== "escritorio", "solo con ratón");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    await page.locator('#elec .emap path.m[aria-label^="Arecibo:"]').hover();
    await expect(page.locator("#einfo")).toContainText("Arecibo");
  });

  test("Mapa: al acercarlo llega hasta los bordes de la tarjeta, en todos los cuatrienios", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    for (const [cuatrienio, modo] of [["2025", "sen"], ["2025", "house"], ["2013", "sen"]]) {
      if (cuatrienio !== "2025") { await page.locator("#gterm [data-tdd]").click(); await page.locator(`.tchip[data-term="${cuatrienio}"]`).click(); }
      await page.locator(`#elec [data-emode="${modo}"]`).click();
      const m = await page.locator("#elec .emap").boundingBox();
      await page.mouse.move(m.x + m.width * .4, m.y + m.height / 2);
      await page.keyboard.down("Control");
      for (let k = 0; k < 3; k++) await page.mouse.wheel(0, -60);
      await page.keyboard.up("Control");
      await expect(page.locator("#elec [data-ezout]")).toBeVisible();
      // a 4 px de cada lado de la tarjeta ya hay mapa, y se puede tocar
      const lados = await page.evaluate(() => {
        const t = document.querySelector("#elec .emapcard").getBoundingClientRect(), v = document.querySelector("#elec .emap").getBoundingClientRect(), y = v.top + v.height * .5;
        return [t.left + 4, t.right - 4].map((x) => !!document.elementFromPoint(x, y)?.closest(".emap"));
      });
      expect(lados, `${cuatrienio} ${modo}`).toEqual([true, true]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });

  // Lo señalado (bajo el cursor o entre los dos dedos) se queda en su sitio desde el primer paso, al acercar y al
  // alejar (pedido del dueño, 30 dic. 2026: al empezar, el mapa se centraba en vez de ir hacia donde se apuntaba)
  for (const [nombre, hash, sel] of [["Resumen", "#gobierno", "#elec .emap"], ["Municipios", "#gobierno/municipios", "#elec .emap"]]) {
    test(`Mapa de ${nombre}: el zoom va hacia donde se apunta`, async ({ page, errores, hasTouch }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await abrir(page, hash);
      const mapa = page.locator(sel), cdp = hasTouch ? await page.context().newCDPSession(page) : null;
      const listo = async () => {
        await expect(mapa).toBeVisible();
        await mapa.evaluate((e) => e.scrollIntoView({ block: "center" }));
        await page.waitForFunction(() => !document.getAnimations().some((a) => a.transitionProperty === "padding-right"));
      };
      await listo();
      const inicio = (await mapa.getAttribute("viewBox")).split(" ").map(Number);
      const punto = (x, y) => mapa.evaluate((e, [x, y]) => { const m = e.getScreenCTM(), i = m.inverse(); return { x: i.a * x + i.e, y: i.d * y + i.f, k: m.a }; }, [x, y]);
      for (const [fx, fy] of [[.2, .3], [.35, .6], [.5, .5], [.65, .8], [.85, .4]]) {
        const r = await mapa.boundingBox(), x = Math.round(r.x + r.width * fx), y = Math.round(r.y + r.height * fy), p0 = await punto(x, y);
        const igual = async (paso, mx = x, my = y) => {
          const p = await punto(mx, my);
          expect(Math.abs(p.x - p0.x) * p.k, `${fx},${fy} ${paso}: a lo ancho`).toBeLessThan(3);
          expect(Math.abs(p.y - p0.y) * p.k, `${fx},${fy} ${paso}: a lo alto`).toBeLessThan(3);
          return p.k / p0.k;
        };
        let z = 1;
        if (hasTouch) {
          const dedos = (d, mx = x, my = y) => [{ x: mx - d, y: my, id: 1 }, { x: mx + d, y: my, id: 2 }];
          const toque = async (type, touchPoints) => {
            await cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
            await page.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)))); // el navegador lo entrega en el próximo cuadro
          };
          await toque("touchStart", dedos(20));
          for (const d of [22, 25, 30, 40, 55, 70]) { await toque("touchMove", dedos(d)); z = await igual("acercar " + d); }
          expect(z).toBeGreaterThan(3);
          await toque("touchMove", dedos(70, x + 10, y + 8)); await igual("mover los dos dedos", x + 10, y + 8);
          for (const d of [55, 40, 30, 25, 22]) { await toque("touchMove", dedos(d)); await igual("alejar " + d); }
          await toque("touchMove", dedos(20));
          await toque("touchEnd", []);
        } else {
          await page.mouse.move(x, y);
          await page.keyboard.down("Control");
          for (let k = 0; k < 16; k++) { await page.mouse.wheel(0, -20); z = await igual("acercar " + k); }
          expect(z).toBeGreaterThan(4);
          for (let k = 0; k < 15; k++) { await page.mouse.wheel(0, 20); if (k < 8) await igual("alejar " + k); }
          for (let k = 0; k < 6 && nombre === "Resumen"; k++) await page.mouse.wheel(0, 20);
          await page.keyboard.up("Control");
        }
        // de vuelta a toda la isla, en su lugar
        if (nombre === "Resumen") await expect.poll(async () => (await mapa.getAttribute("viewBox")).split(" ").map(Number)).toEqual(inicio);
        else { await page.goto("about:blank"); await abrir(page, hash); await listo(); } // este mapa no tiene botón de volver
      }
    });
  }

  test("Mapa: con el ratón se arrastra con toda la isla a la vista, sin escoger nada", async ({ page, errores }, info) => {
    test.skip(info.project.name !== "escritorio", "solo con ratón");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap"), caja = await mapa.boundingBox(), cx = caja.x + caja.width / 2, cy = caja.y + caja.height / 2;
    await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 120, cy + 40, { steps: 6 }); await page.mouse.up();
    const vista = await mapa.getAttribute("viewBox");
    expect(vista).toMatch(/^-\d+\.\d\d -\d+\.\d\d 640/);
    await expect(mapa.locator(".mpin")).not.toHaveAttribute("d", /./);
    // pasar el cursor por otros municipios no lo devuelve
    await page.mouse.move(cx - 100, cy, { steps: 4 });
    expect(await mapa.getAttribute("viewBox")).toBe(vista);
    await page.locator("#elec [data-ezout]").click();
    await expect(mapa).toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
    await expect(page.locator("#elec [data-ezout]")).toBeHidden();
  });

  test("Mapa: un municipio en dos distritos escoge los dos", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    // con el mapa más grande, el círculo «I» queda encima del centro de Guaynabo: se toca el municipio mismo
    await page.locator('#elec .emap path.m[aria-label^="Guaynabo:"]').dispatchEvent("click");
    await expect(page.locator('#elec .elegend [data-sd="0"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('#elec .elegend [data-sd="1"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#elec .emap")).not.toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
  });
});

test.describe("Toques en el teléfono", () => {
  test.beforeEach(({}, info) => { test.skip(info.project.name !== "telefono", "solo en tamaño de teléfono"); });

  test("Mapa: un toque escoge el municipio y el toque no cambia el recuadro como si pasara el cursor", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap"), muni = mapa.locator('path.m[aria-label^="Arecibo:"]');
    // el teléfono manda mouseover al tocar: si cambiaba el recuadro, el iPhone no mandaba el clic (había que tocar dos veces)
    const antes = await page.locator("#einfo").innerHTML();
    await muni.dispatchEvent("mouseover");
    await muni.dispatchEvent("pointerover", { pointerType: "touch" });
    expect(await page.locator("#einfo").innerHTML()).toBe(antes);
    // un solo toque lo escoge
    const caja = await muni.boundingBox();
    await page.touchscreen.tap(caja.x + caja.width / 2, caja.y + caja.height / 2);
    await expect(mapa.locator(".mpin")).toHaveAttribute("d", /^M/);
    await expect(page.locator("#einfo")).toContainText("Arecibo");
    await expect(mapa).not.toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
  });

  test("Mapa: con toda la isla a la vista, un dedo hacia los lados lo mueve y hacia arriba baja la página", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap"), cdp = await page.context().newCDPSession(page);
    const caja = await mapa.boundingBox(), cx = caja.x + caja.width / 2, cy = caja.y + caja.height / 2;
    const dedo = async (dx, dy) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy }] });
      for (let k = 1; k <= 10; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx + dx * k / 10, y: cy + dy * k / 10 }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await dedo(-80, 0);
    await expect(mapa).toHaveAttribute("viewBox", /^1\d\d\.\d\d 0\.00 640/);
    await expect(page.locator("#einfo")).toHaveClass(/idle/);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.locator("#elec [data-ezout]").click();
    await expect(mapa).toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
    await dedo(0, -120);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
    await expect(mapa).toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
  });

  test("La barra de abajo se queda a la vista con la página ampliada, también en el tope", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    const cdp = await page.context().newCDPSession(page);
    const mover = async (a, b) => {
      const en = (k) => a.map(([x, y], id) => ({ id, x: x + (b[id][0] - x) * k, y: y + (b[id][1] - y) * k }));
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: en(0) });
      for (let k = 1; k <= 10; k++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: en(k / 10) }); await page.waitForTimeout(16); }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const zoom = () => page.evaluate(() => visualViewport.scale);
    // cuánto se aparta la barra de los bordes de lo que se ve: izquierda, derecha y abajo
    const fuera = () => page.evaluate(() => { const r = document.querySelector(".tabbar").getBoundingClientRect(), v = visualViewport; return Math.max(Math.abs(r.left - v.offsetLeft), Math.abs(r.right - v.offsetLeft - v.width), Math.abs(r.bottom - v.offsetTop - v.height)); });
    // dos dedos en la orilla de la tarjeta, debajo del dibujo: acercan el mapa, no la página
    const t = await page.locator("#elec .mapcol").boundingBox(), m = await page.locator("#elec .emap").boundingBox(), y = (m.y + m.height + t.y + t.height) / 2;
    await mover([[180, y], [230, y]], [[110, y], [300, y]]);
    expect(await zoom()).toBe(1);
    expect(+(await page.locator("#elec .emap").getAttribute("viewBox")).split(" ")[2]).toBeLessThan(500);
    // la página ampliada un poco: la barra sigue lo que se ve, en el tope y al bajar
    await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1.3 });
    expect(await zoom()).toBeGreaterThan(1.2);
    await expect.poll(fuera).toBeLessThan(2);
    const abajo = page.viewportSize().height - 260;
    await mover([[150, abajo]], [[150, 150]]);
    await expect.poll(() => page.evaluate(() => scrollY + visualViewport.offsetTop)).toBeGreaterThan(50);
    await expect.poll(fuera).toBeLessThan(2);
    // y responde donde se ve (cuando la página ya paró: un toque mientras corre solo la detiene)
    await page.waitForTimeout(700);
    const b = await page.evaluate(() => { const r = document.querySelector('.tabbar [data-tab="econ"]').getBoundingClientRect(), v = visualViewport; return { x: r.left + r.width / 2 - v.offsetLeft, y: r.top + r.height / 2 - v.offsetTop }; });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [b] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(page.locator("body")).toHaveAttribute("data-tab", "econ");
  });

  test("La barra de abajo sale entera con «Hide Toolbar» de Safari (medidas de un iPhone)", async ({ page, errores }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // lo que informó Safari: se ven los puntos 46 a 799 de lo fijo, y los recuadros se cuentan desde lo visible
    await page.addInitScript(() => {
      window.safari = { offsetTop: 0, height: 844 };
      for (const k of ["offsetTop", "height"]) Object.defineProperty(visualViewport, k, { get: () => window.safari[k] });
      const rect = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () { const r = rect.call(this); return new DOMRect(r.x, r.y - window.safari.offsetTop, r.width, r.height); };
    });
    await abrir(page, "#gobierno");
    const fin = async () => { const b = await page.locator(".tabbar").boundingBox(); return Math.round(b.y + b.height); };
    const safari = (offsetTop, height) => page.evaluate(([offsetTop, height]) => { window.safari = { offsetTop, height }; visualViewport.dispatchEvent(new Event("resize")); }, [offsetTop, height]);
    await expect.poll(fin).toBe(844);
    await safari(46, 753);
    await expect.poll(fin).toBe(799);
    await safari(0, 844); // vuelve la barra de Safari
    await expect.poll(fin).toBe(844);
  });

  test("Mapa: dos dedos lo acercan sin escoger nada, salen los nombres y un toque escoge el municipio", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#gobierno");
    const mapa = page.locator("#elec .emap"), nombres = mapa.locator(".mlab text"), cdp = await page.context().newCDPSession(page);
    const ancho = async () => +(await mapa.getAttribute("viewBox")).split(" ")[2];
    const pellizco = async (x, y, d0, d1) => {
      const dedos = (d) => [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }];
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: dedos(d0).slice(0, 1) });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: dedos(d0) });
      for (let k = 1; k <= 8; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: dedos(d0 + (d1 - d0) * k / 8) });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await mapa.scrollIntoViewIfNeeded();
    await expect(nombres).toHaveCount(0);
    const caja = await mapa.boundingBox(), cx = caja.x + caja.width / 2, cy = caja.y + caja.height / 2;
    await pellizco(cx, cy, 15, 75);
    expect(await ancho()).toBeLessThan(640 / 4);
    await expect(page.locator("#einfo")).toHaveClass(/idle/);
    await expect(page.locator("#elec .elegend")).toBeVisible();
    await expect(nombres.filter({ hasText: "Orocovis" })).toHaveCount(1);
    // más cerca, todos los municipios tienen su nombre
    await pellizco(cx, cy, 15, 75);
    await expect(nombres).toHaveCount(78);
    // escoger no mueve la vista que se acercó con los dedos
    await page.waitForTimeout(400);
    const vista = await mapa.getAttribute("viewBox");
    await page.touchscreen.tap(cx, cy);
    await expect(mapa.locator(".mpin")).toHaveAttribute("d", /^M/);
    await expect(page.locator("#einfo")).not.toHaveClass(/idle/);
    expect(await mapa.getAttribute("viewBox")).toBe(vista);
    await page.locator("#elec [data-ezout]").click();
    await expect(mapa).toHaveAttribute("viewBox", /^0\.00 0\.00 640/);
    await expect(nombres).toHaveCount(0);
    await expect(page.locator("#elec [data-ezout]")).toBeHidden();
  });
});

// Las fichas van dentro de la página (pedido del dueño, 31 dic. 2026): el encabezado, las pestañas y la barra de abajo
// no se mueven, lo que había queda igual debajo y se vuelve al mismo punto
test.describe("Fichas dentro de la página", () => {
  const marco = async (page, pest, barra) => {
    await expect(page.locator(".masthead")).toBeVisible();
    await expect(page.locator(".masthead .lgo")).toBeVisible();
    await expect(page.locator(".tabbar")).toBeVisible();
    await expect(page.locator('.tabbar [aria-current="page"]')).toHaveAttribute("data-tab", barra);
    if (pest) await expect(page.locator("#ficha [data-gtab][aria-selected=true]")).toHaveAttribute("data-gtab", pest);
    else await expect(page.locator("#ficha [data-gtab]")).toHaveCount(0);
    await expect(page.locator("#elec")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  };
  const quieta = (page) => expect.poll(() => page.evaluate(() => document.querySelectorAll(".fi-seed, .fx-ghost").length + (/fi-(in|out)/.test(document.documentElement.className) ? 1 : 0)
    + [...document.querySelectorAll('[style*="view-transition-name: fi-"]')].length)).toBe(0);

  for (const [ruta, pest, barra] of [["#gobierno/senado/2025/thomas-rivera-schatz", "sen", "gov"], ["#gobierno/camara/2025/carlos-johnny-mendez-nunez", "cam", "gov"],
    ["#gobierno/gobernacion/2025/jenniffer-gonzalez-colon", "eje", "gov"], ["#gobierno/alcaldias/ponce", "alc", "gov"], ["#estructura/entidad/just", null, "eco"], ["#estructura/junta", null, "eco"]])
    test(`Enlace directo con el encabezado y la barra en su sitio: ${ruta}`, async ({ page, errores }) => {
      await abrir(page, ruta);
      await expect(page.locator("#ficha .fi-path")).toBeVisible();
      await marco(page, pest, barra);
      // la flecha vuelve a su lugar en la app aunque no haya pantalla anterior
      await page.locator("#ficha .fi-bk").click();
      await expect(page.locator("#ficha")).toBeHidden();
      await expect(page.locator("#elec")).toBeVisible();
    });

  test("Del hemiciclo a la ficha y de vuelta al mismo punto", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado");
    await page.locator("#gtfull .hxd").first().click();
    const nombre = page.locator("[data-hxsen]"); await nombre.scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => scrollY);
    await nombre.click();
    await expect(ficha(page)).toBeVisible(); await marco(page, "sen", "gov"); await quieta(page);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.evaluate(() => scrollTo(0, 500));
    await expect(page.locator("#ficha .fi-path")).toBeInViewport();
    await page.goBack();
    await expect(page.locator("#ficha")).toBeHidden(); await quieta(page);
    await expect(nombre).toBeVisible(); // la persona sigue escogida
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
  });

  test("Una pestaña o el cuatrienio salen de la ficha", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado/2025/thomas-rivera-schatz");
    await page.locator('#ficha [data-gtab="ley"]').click();
    await expect(page.locator("#ficha")).toBeHidden();
    await expect(page).toHaveURL(/#gobierno\/leyes$/);
    await abrir(page, "#gobierno/senado/2013/thomas-rivera-schatz");
    await expect(page.locator("#gterm .tddb")).toContainText("2013–2017");
    await page.locator("#gterm [data-tdd]").click(); await page.locator('#gterm [data-term="2021"]').click();
    await expect(page.locator("#ficha")).toBeHidden();
    await expect(page.locator("#gterm .tddb")).toContainText("2021–2025");
    await expect(page).toHaveURL(/#gobierno\/senado$/);
  });

  test("Entidad: el camino lleva a su nivel, y una ficha sobre otra vuelve a la anterior", async ({ page, errores }) => {
    await abrir(page, "#estructura/diagrama/leg");
    await page.locator('[data-olo="sen"]').click();
    await expect(page).toHaveURL(/#estructura\/entidad\/sen$/); await marco(page, null, "eco");
    await page.locator('#osheet .ohlink[data-ohf="senate"]').click();
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz"); await marco(page, "sen", "gov");
    await expect(page.locator("#osheet")).toBeHidden();
    await page.goBack();
    await expect(page.locator("#osheet")).toBeVisible(); await expect(ficha(page)).toHaveCount(0); await marco(page, null, "eco");
    await page.goBack();
    await expect(page.locator("#ficha")).toBeHidden(); await expect(page).toHaveURL(/#estructura\/diagrama\/leg$/);
    await abrir(page, "#estructura/entidad/just");
    await page.locator('#osheet .fi-path [data-odgo="exe"]').click();
    await expect(page.locator("#osheet")).toHaveCount(0);
    await expect(page).toHaveURL(/#estructura\/diagrama\/exe$/);
    await expect(page.locator('.odgrp[data-odk="dep"], [data-odgo="exe/dep"]').first()).toBeVisible();
  });

  test("Desde una ficha, el buscador queda encima y lleva a otra o a un lugar", async ({ page, errores }) => {
    await abrir(page, "#gobierno/gobernacion/2025/jenniffer-gonzalez-colon");
    await page.fill("#bqQ", "rivera schatz");
    await page.locator("#bqP .bq-pp .bq-m").first().click();
    await expect(ficha(page).filter({ visible: true })).toContainText("Presidente del Senado"); await marco(page, "sen", "gov");
    await page.fill("#bqQ", "bayamon");
    await page.locator("#bqP .bq-m", { hasText: /^Bayamón/ }).first().click();
    await expect(page.locator("#ficha")).toBeHidden();
    await expect(page.locator("#muH")).toHaveText("Bayamón");
  });

  test("Cuenta y «Volver» regresan a la ficha", async ({ page, errores }) => {
    await abrir(page, "#estructura/entidad/just");
    await page.locator("#acctBtn").click(); await expect(page.locator("#ficha")).toBeHidden();
    await page.locator("#cuenta [data-uclose]").click();
    await expect(page.locator("#osheet")).toContainText("Departamento de Justicia");
  });

  test("Con «reducir movimiento» no hay transición", async ({ page, errores }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "#estructura/diagrama/exe/dep");
    await page.evaluate(() => { window.__vt = 0; const f = document.startViewTransition; if (f) document.startViewTransition = function (c) { window.__vt++; return f.call(document, c); }; });
    await page.locator('.odent[data-odid="just"] .odmain').click();
    await expect(page.locator("#osheet")).toBeVisible(); await page.goBack(); await expect(page.locator("#osheet")).toHaveCount(0);
    expect(await page.evaluate(() => window.__vt)).toBe(0);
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
    await expect(ficha(page).locator(".sen-role")).toContainText("Rama Ejecutiva");
  });

  test("Exgobernante", async ({ page, errores }) => {
    await abrir(page, "#gobierno/gobernacion/2021/pedro-pierluisi");
    await expect(ficha(page)).toContainText("Pedro Pierluisi");
  });

  test("Comisionado residente", async ({ page, errores }) => {
    await abrir(page, "#gobierno/comisionado/2025/pablo-jose-hernandez-rivera");
    await expect(ficha(page)).toContainText("Pablo José Hernández Rivera");
    await expect(ficha(page).locator(".sen-role")).toContainText("no vota en la aprobación final");
  });

  test("Alcalde: ficha con contacto, elección de 2024 y auditorías", async ({ page, errores }) => {
    await abrir(page, "#gobierno/alcaldias/ponce");
    await expect(ficha(page)).toContainText("Marlese Sifre");
    await expect(ficha(page)).toContainText("Alcaldía de Ponce");
    await expect(ficha(page).locator(".af-el .af-win")).toContainText("30,968");
    await expect(ficha(page)).toContainText("(787) 284-4141");
    await expect(ficha(page).locator("#afAudSec")).toContainText("OC-");
  });

  test("Alcalde sustituto: la ficha muestra a quien ocupa el cargo y a quien ganó en 2024", async ({ page, errores }) => {
    await abrir(page, "#gobierno/alcaldias/gurabo");
    await expect(ficha(page).locator("h2")).toHaveText("Vimarie Peña Dávila");
    await expect(ficha(page).locator(".af-el .af-win")).toContainText("Rosachely Rivera Santana");
  });

  test("El nombre del alcalde en el panel del municipio abre su ficha", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.fill("#bqQ", "bayamon");
    await page.locator("#bqP .bq-m", { hasText: /^Bayamón/ }).first().click();
    await page.locator('.mu-tabs [data-mugo="rep"]').click();
    await page.locator("#muPane [data-alc]").first().click();
    await expect(ficha(page)).toContainText("Ramón Luis Rivera Cruz");
    await expect(page).toHaveURL(/#gobierno\/alcaldias\/bayamon$/);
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
  // Pantalla «Fuentes» (escogida por el dueño, 29 dic. 2026): símbolo arriba, por quién la produjo, buscador y temas
  test("Fuentes: del símbolo de arriba al informe y de vuelta", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    const libro = await page.locator("#fuTop").boundingBox(), cuenta = await page.locator("#acctBtn").boundingBox(), lupa = await page.locator(".bq").boundingBox();
    expect(libro.x + libro.width).toBeLessThanOrEqual(cuenta.x + 1);
    expect(lupa.x + lupa.width).toBeLessThanOrEqual(libro.x + 1);
    await page.locator("#fuTop").click();
    const f = fuentes(page), atras = f.locator("[data-fux]");
    await expect(f.locator("#fuT")).toHaveText("Fuentes");
    // Es una página, no una ventana: la barra de abajo y los dos símbolos siguen ahí (pedido del dueño, 29 dic. 2026)
    await expect(page.locator(".tabbar")).toBeInViewport();
    await expect(page.locator("#acctBtn")).toBeVisible();
    await expect(page.locator("[role=dialog]:visible")).toHaveCount(0);
    await expect(f.locator('[data-fugr="leg"]')).toHaveAttribute("aria-expanded", "true");
    // Cada rama lleva el color de su franja en Estructura (pedido del dueño, 29 dic. 2026)
    for (const [r, c] of [["leg", "rgb(225, 174, 170)"], ["exe", "rgb(183, 221, 232)"], ["jud", "rgb(217, 179, 255)"]]) await expect(f.locator(`[data-fugr="${r}"]`)).toHaveCSS("background-color", c);
    await f.locator('[data-fugr="exe"]').click();
    await f.locator('[data-fuall="exe"]').click();
    await f.locator('.fu-tree [data-fuag="salud"]').click();
    await expect(page).toHaveURL(/#estructura\/fuentes\/entidad\/salud$/);
    // Todo se abre debajo de su fila, en la misma página (pedido del dueño, 29 dic. 2026)
    const inf = f.locator('[data-fuo="informe-semanal-de-enfermedades-arbovirales"]');
    await inf.click();
    await expect(f.locator(".fu-files > li").first()).toContainText("Último archivo añadido");
    await expect(f.locator('[data-fugr="leg"]')).toBeAttached();
    await atras.click();
    await expect(f).toHaveCount(0);
    await expect(page).toHaveURL(/#gobierno/);
    // Al volver con el librito, lo que estaba abierto sigue abierto
    await page.locator("#fuTop").click();
    await expect(inf).toHaveAttribute("aria-expanded", "true");
  });

  test("Fuentes: «Ver» abre a pantalla completa, se vuelve al mismo punto y el hilo colapsa su rama", async ({ page, errores }) => {
    await page.route(/\.r2\.dev\/.*\.pdf/, (r) => r.fulfill({ status: 200, contentType: "application/pdf", path: "tests/pantallas/datos-fijos/documento.pdf" }));
    await abrir(page, "#estructura/fuentes/entidad/salud");
    const f = fuentes(page), salud = f.locator('.fu-in[data-k="e/salud"]'), donde = f.locator(".fu-loc"), otra = f.locator('#fuL2 [data-fuag="estado"]');
    const ancha = page.viewportSize().width >= 960;
    await f.locator('[data-fuo="informe-semanal-de-enfermedades-arbovirales"]').click();
    // Tocar el documento lo abre; descargar y original son símbolos con nombre (escogido por el dueño, 29 dic. 2026)
    const ver = f.locator(".fu-ficha [data-fudv]").nth(3), simb = f.locator(".fu-files > li").nth(3).locator(".fu-ic a");
    await expect(simb).toHaveCount(2);
    await expect(simb.first()).toHaveAttribute("aria-label", /^Descargar: /);
    await expect(simb.last()).toHaveAttribute("aria-label", /^Ver original: /);
    await ver.evaluate((n) => window.scrollBy(0, n.getBoundingClientRect().top - 200));
    // Dónde está: rama, entidad e informe a la vista
    await expect(donde).toContainText("Rama Ejecutiva");
    await expect(donde).toContainText("Departamento de Salud");
    await expect(donde).toContainText("Informe Semanal de Enfermedades Arbovirales");
    const y = await page.evaluate(() => scrollY), doc = page.locator(".docv");
    await ver.click();
    await expect(doc).toBeVisible();
    const c = await doc.boundingBox(), v = page.viewportSize();
    expect([Math.round(c.x), Math.round(c.y), Math.round(c.width), Math.round(c.height)]).toEqual([0, 0, v.width, v.height]);
    await doc.locator("[data-docx]").click();
    await expect(doc).toHaveCount(0);
    expect(await page.evaluate(() => scrollY)).toBe(y);
    if (ancha) {
      // En computadora (pedido del dueño, 29 dic. 2026): las ramas siguen a la izquierda y lo escogido va a la derecha
      const izq = await f.locator("#fuL2").boundingBox(), der = await salud.boundingBox();
      expect(izq.x + izq.width).toBeLessThanOrEqual(der.x);
      expect(izq.y).toBeGreaterThanOrEqual(0);
      await expect(f.locator('#fuL2 [data-fuag="salud"]')).toHaveAttribute("aria-current", "true");
      await otra.click();
      await expect(f.locator('#fuRb > [data-k="e/estado"]')).toBeVisible();
      await expect(salud).toHaveCount(0);
      // Al volver a la primera, lo que tenía abierto sigue abierto
      await f.locator('#fuL2 [data-fuag="salud"]').click();
      await expect(salud.locator(".fu-ficha")).toHaveCount(1);
    } else {
      // Otra entidad no cierra la primera
      await otra.click();
      await expect(f.locator('.fu-in[data-k^="e/"]:not([data-k*=">"])')).toHaveCount(2);
    }
    // El hilo del informe colapsa solo el informe; en el teléfono, el de la entidad, la entidad
    await salud.locator('.fu-in[data-k*=">p/"] > .fu-th').click({ position: { x: 12, y: 60 } });
    await expect(salud.locator(".fu-ficha")).toHaveCount(0);
    await expect(salud).toBeVisible();
    if (ancha) return;
    await salud.locator("> .fu-th").click({ position: { x: 12, y: 60 } });
    await expect(salud).toHaveCount(0);
    await expect(f.locator('[data-fuag="salud"]')).toBeInViewport();
  });

  test("Fuentes: buscador y filtro por tema", async ({ page, errores }) => {
    await abrir(page, "#estructura/fuentes");
    const f = fuentes(page);
    await f.locator("#fuTs").selectOption("reglas");
    await expect(f.locator('[data-fuag="contr"]')).toBeVisible();
    await expect(f.locator('[data-fuag="sen"]')).toHaveCount(0);
    // En computadora, la derecha pasa a una entidad con algo de ese tema (pedido del dueño, 29 dic. 2026)
    if (page.viewportSize().width >= 960) await expect(f.locator("#fuRb")).not.toContainText("Nada coincide");
    await f.locator("#fuTs").selectOption("all");
    await f.locator("#fuQh").fill("arbovirales");
    await expect(f.locator('.fu-left [data-fuo="informe-semanal-de-enfermedades-arbovirales"]')).toBeVisible();
    // Sin base de datos, se avisa que faltan listas
    await expect(f.locator(".fu-left [role=status]")).toContainText("no respondieron");
    await f.locator("#fuQh").fill("departamento de salud");
    await f.locator('.fu-left [data-fuag="salud"]').first().click();
    await expect(f.locator('.fu-in[data-k="q>e/salud"]')).toContainText("Informe Semanal de Enfermedades Arbovirales");
  });

  test("Fuentes: ningún tema sale vacío y la lista se ordena por cantidad o por nombre", async ({ page, errores }) => {
    await abrir(page, "#estructura/fuentes/entidad/osl");
    const f = fuentes(page), ancha = page.viewportSize().width >= 960;
    await expect(f.locator("#fuL2 .fu-bx").first()).toBeVisible();
    // El título va en la fila de «Volver»; sin pastillas de temas ni enlaces que el dueño quitó (29 dic. 2026)
    const v = await f.locator("[data-fux]").boundingBox(), t = await f.locator("#fuT").boundingBox();
    expect(t.x).toBeGreaterThan(v.x + v.width);
    expect(Math.abs(t.y + t.height / 2 - v.y - v.height / 2)).toBeLessThan(6);
    await expect(f.locator("[data-futm], [data-fuorg]")).toHaveCount(0);
    await expect(f).not.toContainText("Se cita en");
    const temas = await f.locator("#fuTs option").evaluateAll((L) => L.map((o) => o.value));
    expect(temas.length).toBeGreaterThan(10);
    for (const x of temas) {
      await f.locator("#fuTs").selectOption(x);
      await expect(f.locator("#fuL2 .fu-bx").first(), x).toBeVisible();
      await expect(f, x).not.toContainText("Nada coincide");
      if (ancha) await expect(f.locator("#fuRb .fu-row").first(), x).toBeAttached();
    }
    await f.locator("#fuTs").selectOption("all");
    await f.locator("#fuOs").selectOption("az");
    const N = await f.locator('.fu-bx.c-leg .fu-en b').allTextContents();
    expect(N).toEqual([...N].sort((a, b) => a.localeCompare(b, "es")));
  });

  // Todas las fuentes en el mismo lugar (pedido del dueño, 29 dic. 2026): un ⓘ abre la página «Fuentes», no otra ventana
  test("Fuentes: un ⓘ abre la misma página, filtrada, y las pestañas de abajo salen de ella", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator("#orgchart .orgsrc .srci").click();
    const f = fuentes(page);
    await expect(f.locator("#fuT")).toHaveText("Fuentes");
    await expect(f.locator(".fu-cfl")).toContainText("Fuentes de Estructura");
    await expect(f.locator("#fuQh")).toBeVisible();
    await expect(f.locator(":is(.fu-bx, .fu-rp).c-gob .fu-row").first()).toBeVisible();
    await f.locator("[data-funode]").click();
    await expect(f.locator(".fu-cfl")).toHaveCount(0);
    await expect(f.locator('[data-fugr="exe"]')).toBeVisible();
    await page.locator('.tabbar [data-tab="econ"]').click();
    await expect(f).toHaveCount(0);
    await expect(page.locator("#economia")).toBeVisible();
    await expect(page).toHaveURL(/#economia$/);
  });

  test("Fuentes: desde la ficha de un senador se vuelve a la misma ficha, y Cuenta regresa a Fuentes", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado/2025/thomas-rivera-schatz");
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
    await ficha(page).locator("[data-fubox], [data-fuo]").first().click();
    const f = fuentes(page);
    await expect(f.locator("#fuT")).toBeVisible();
    await expect(ficha(page)).toBeHidden();
    await page.locator("#acctBtn").click();
    await expect(f).toHaveCount(0);
    await page.locator("#cuenta [data-uclose]").click();
    await expect(f.locator("#fuT")).toBeVisible();
    await page.goBack();
    // Al salir, una copia de la ficha se encoge y desaparece (.fx-ghost): queda solo la ficha
    await expect(page.locator(".fx-ghost")).toHaveCount(0);
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
  });

  test("Organigrama: lista y diagrama", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator('[data-oview="list"]').click();
    await page.locator('button.olbr[data-olbt="exe"]').click();
    await page.locator('button.olgh[data-olgt="dep"]').click();
    await page.locator('[data-oview="chart"]').click();
    await expect(page.locator('[data-oview="chart"]')).toHaveAttribute("aria-pressed", "true");
    await page.locator('[data-oview="list"]').click();
    await expect(page.locator('[data-oview="list"]')).toHaveAttribute("aria-pressed", "true");
  });

  test("Diagrama por ramas: abrir, bajar, ficha y atrás", async ({ page, errores }) => {
    await abrir(page, "#estructura/diagrama");
    await expect(page.locator(".odbr")).toHaveCount(3);
    // Tres recuadros grandes uno al lado del otro, solo con el nombre de la rama
    await expect(page.locator(".odbr").nth(1)).toHaveText("Rama Ejecutiva");
    const [r1, r3] = await Promise.all([page.locator(".odbr").nth(0).boundingBox(), page.locator(".odbr").nth(2).boundingBox()]);
    expect(Math.abs(r1.y - r3.y)).toBeLessThan(2);
    // La vista inicial ya no trae leyenda, controles de zoom ni notas del documento
    await expect(page.locator(".olg, .octl, .omini, .orgnotes")).toHaveCount(0);
    await page.locator('.odbr[data-odgo="exe"]').click();
    await expect(page).toHaveURL(/#estructura\/diagrama\/exe$/);
    await expect(page.locator(".odgrp")).toHaveCount(4);
    // Los recuadros de grupo solo llevan nombre y total
    await expect(page.locator(".odgs, .odgo")).toHaveCount(0);
    await expect(page.locator(".odgrp").nth(1)).toHaveText(/^Departamentos\s*\d+ entidades$/);
    await page.locator('.odgrp[data-odgo="exe/dep"]').click();
    // La ruta es la barra de título del recuadro, sin conteo ni fila aparte
    await expect(page.locator(".odpanel .odph .odcr")).toHaveText(/^Gobierno\s*›\s*Rama Ejecutiva\s*›\s*Departamentos$/);
    await expect(page.locator(".odnav, .odup, .odph small")).toHaveCount(0);
    // Una entidad con adscritas se expande al tocarla (no abre la ficha)
    await page.locator(".odent.odhas .odmain").first().click();
    await expect(page).toHaveURL(/#estructura\/diagrama\/exe\/dep\/[^/]+$/);
    await expect(page.locator(".odhead .odent")).toHaveCount(1);
    // Atrás del navegador sube un nivel
    await page.goBack();
    await expect(page).toHaveURL(/#estructura\/diagrama\/exe\/dep$/);
    await expect(page.locator(".odpanel .odph h4")).toHaveText("Departamentos");
    // Cada parte de la ruta vuelve a su nivel
    await page.locator('.odph .odcr [data-odgo="exe"]').click();
    await expect(page.locator(".odgrp")).toHaveCount(4);
    // «Gobierno» vuelve a las tres ramas
    await page.locator('.odph .odcr [data-odgo=""]').click();
    await expect(page.locator(".odbr")).toHaveCount(3);
    await page.locator('.odbr[data-odgo="exe"]').click();
    // Tocar una entidad abre su ficha
    const ent = page.locator('.odent[data-odid="gob"] .odmain');
    await ent.click();
    await expect(page.locator("#osheet.open")).toBeVisible();
  });

  test("Diagrama: enlace directo a un grupo", async ({ page, errores }) => {
    await abrir(page, "#estructura/diagrama/exe/corp");
    await expect(page.locator('[data-oview="chart"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".odpanel .odph h4")).toHaveText("Corporaciones públicas");
  });

  test("Ficha de una entidad del organigrama", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator('[data-oview="list"]').click();
    await page.locator('button.olbr[data-olbt="exe"]').click();
    await page.locator('button.olgh[data-olgt="dep"]').click();
    const entidad = page.locator('section[data-olg="dep"] .olb').first();
    const nombre = (await entidad.locator("b").first().innerText()).trim();
    await entidad.click();
    await expect(page.locator("#osheet.open")).toBeVisible();
    await expect(page.locator("#osheet")).toContainText(nombre);
  });

  // Nombramientos de SUTRA en la ficha de la entidad (decidido por el dueño el 16 dic. 2026): el nominado en
  // trámite sale debajo de «Quién dirige»; si el Senado confirma a alguien después del titular guardado, pasa a
  // ser el titular (con SUTRA como fuente; «Sustituye a …») en la ficha y en la Lista. Copia fija del JSON de SUTRA.
  test("Ficha de una entidad: nominado en trámite y titular confirmado", async ({ page, errores }) => {
    const nm = (codigo, nominado, cargo, estado, radicada, estado_fecha) => ({ sutra: Number(codigo.slice(2)), codigo_sutra: codigo, ficha: "https://sutra.oslpr.org/medidas/" + codigo,
      radicada, titulo: nominado + " como " + cargo + ".", nominado, cargo, estado, estado_evento: null, estado_fecha, ultimo_evento: null, votos: null, eventos: [] });
    const fijo = { nombramientos: [
      nm("NM9001", "Sr. Nominado De Prueba", "Secretario del Departamento de Asuntos del Consumidor", "en_tramite", "2026-12-10", null),
      nm("NM9002", "Sra. Confirmada De Prueba", "Directora Ejecutiva de la Oficina para el Desarrollo Socioeconómico y Comunitario", "confirmado", "2026-12-01", "2026-12-15"),
      nm("NM9003", "Sr. Miembro De Prueba", "Miembro de la Junta de Directores de la Corporación de Puerto Rico para la Difusión Pública (WIPR)", "en_tramite", new Date().toISOString().slice(0, 10), null)] };
    await page.route(/\/data\/fuentes\/nombramientos-2025\.json/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(fijo) }));
    await page.route(/\/data\/fuentes\/documentos-nombramientos-2025\.json/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"documentos":[]}' }));
    const ficha = async (grupo, id) => {
      if (await page.locator("#osheet.open").count()) { await page.keyboard.press("Escape"); await expect(page.locator("#osheet.open")).toHaveCount(0); }
      await abrir(page, "#estructura/diagrama/" + grupo);
      await page.locator('[data-olo="' + id + '"]').first().click();
      await expect(page.locator("#osheet.open")).toBeVisible();
    };
    await ficha("exe/dep", "daco");
    await expect(page.locator("#osheet .onom-p")).toContainText("Nominado De Prueba");
    await expect(page.locator("#osheet .onom-p")).toContainText("NM9001");
    await ficha("exe/ind", "odsec");
    await expect(page.locator("#osheet .ohead").first()).toContainText("Confirmada De Prueba");
    await expect(page.locator("#osheet .ohead").first()).toContainText("Sustituye a");
    await ficha("exe/corp", "wipr");
    await expect(page.locator("#osheet .onom-o")).toContainText("Miembro De Prueba");
    // La Lista dice lo mismo que la ficha
    await page.keyboard.press("Escape"); await expect(page.locator("#osheet.open")).toHaveCount(0);
    await page.locator('[data-oview="list"]').click();
    await expect(page.locator('li[data-ol="odsec"]')).toContainText("Confirmada De Prueba");
  });

  // Ficha simplificada (pedido del dueño, 10 dic. 2026): sin encabezado repetido, sin «Deuda» vacía ni
  // bloque de fuentes; el presupuesto compartido muestra su cifra; años anteriores a un toque; titular enlazado
  test("Ficha del Senado: titular enlazado y presupuesto", async ({ page, errores }) => {
    await abrir(page, "#estructura/diagrama/leg");
    await page.locator('[data-olo="sen"]').click();
    const f = page.locator("#osheet.open");
    await expect(f).toBeVisible();
    await expect(f.locator(".oxc .meta, .fu-boxp")).toHaveCount(0);
    await expect(f.locator("h3", { hasText: /^Deuda$/i })).toHaveCount(0);
    await expect(f.locator("h3", { hasText: /^Fuentes$/i })).toHaveCount(0);
    await expect(f.locator(".oxbig > div").first()).toContainText("millones");
    await expect(f.locator(".byr:visible")).toHaveCount(1);
    await f.locator("[data-byx]").click();
    await expect(f.locator(".byr:visible")).toHaveCount(3);
    await expect(f.locator(".byr .byh .srci")).toHaveCount(3);
    await f.locator('.ohlink[data-ohf="senate"]').click();
    await expect(page.locator(".sen-b").first()).toContainText("Thomas Rivera Schatz");
  });

  // El ⓘ abre el repertorio y resalta unos segundos la fuente exacta (repertorio.js, hlRun)
  test("ⓘ del organigrama: resalta el organigrama oficial en el repertorio", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator("#orgchart .orgsrc .srci").click();
    const fila = fuentes(page).locator('.fu-row[data-fuo="cita-1qrgk44"]');
    await expect(fila).toHaveClass(/fu-hl/);
    await expect(fila).toBeInViewport();
    await expect(fuentes(page).locator(".fu-hl")).toHaveCount(1);
    // Es breve: se quita solo
    await expect(fila).not.toHaveClass(/fu-hl/, { timeout: 5000 });
  });

  test("Enlace de fuente: resalta el archivo copiado en su ficha", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    // Igual que fuA(url): enlace a la ficha #estructura/fuentes/<citaId(url)> con la URL oficial
    await page.evaluate(() => {
      const a = document.createElement("a"); a.id = "prueba-fu"; a.textContent = "fuente"; a.href = "#estructura/fuentes/cita-1qrgk44";
      a.dataset.fuo = "cita-1qrgk44"; a.dataset.fuu = window.PR_DATA.org.pdf; document.body.appendChild(a);
    });
    await page.locator("#prueba-fu").click();
    await expect(fuentes(page).locator('[data-fuo="cita-1qrgk44"]')).toHaveAttribute("aria-expanded", "true");
    await expect(fuentes(page).locator(".fu-files > li").first()).toHaveClass(/fu-hl/);
  });

  test("ⓘ de un informe en la ficha de la entidad: resalta su archivo más reciente", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.locator('[data-oview="list"]').click();
    await page.locator('button.olbr[data-olbt="exe"]').click();
    await page.locator('button.olgh[data-olgt="dep"]').click();
    await page.locator('[data-olo="salud"]').first().click();
    await page.locator("#osheet .fu-li .srci").first().click();
    await expect(fuentes(page).locator('.fu-files > li[data-fui="0"]')).toHaveClass(/fu-hl/);
  });
});

// Logo (escogido por el dueño, 29 dic. 2026): la silueta arriba a la izquierda en todas las pantallas, sin título en las pestañas
test.describe("Logo", () => {
  for (const [nombre, ancho] of [["teléfono", 390], ["teléfono angosto", 320], ["computadora", 1200]])
    test(`En todas las pantallas y sin montarse: ${nombre}`, async ({ page, errores }) => {
      await page.setViewportSize({ width: ancho, height: 800 });
      const sitios = [["#gobierno", ".masthead"], ["#estructura", ".masthead"], ["#economia", ".masthead"], ["#batey", ".bt-top"],
        ["#cuenta", ".uhead"], ["#estructura/fuentes", ".fu-h"], ["#gobierno/senado/2025/thomas-rivera-schatz", ".masthead"], ["#estructura/entidad/just", ".masthead"]];
      for (const [ruta, cab] of sitios) {
        await page.goto("about:blank");
        await abrir(page, ruta);
        const logo = page.locator(`${cab} .lgo`).filter({ visible: true });
        await expect(logo, ruta).toHaveCount(1);
        await expect(logo, ruta).toBeInViewport();
        const montados = await page.locator(cab).filter({ visible: true }).first().evaluate((h, cab) => {
          const q = [...h.querySelectorAll(".lgo, #gterm .tddb, .bq, .btn, h2:not(.sr), .bt-sub")];
          q.push(...document.querySelectorAll("#fuTop, #acctBtn"));
          const r = q.map((e) => e.getBoundingClientRect()).filter((x) => x.width > 1);
          return r.some((a, i) => r.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
        }, cab);
        expect(montados, `${ruta}: algo se monta en el encabezado`).toBe(false);
      }
      // Sin título de página a la vista en las pestañas; el nombre de la app solo en computadora
      await page.goto("about:blank");
      await abrir(page, "#gobierno");
      const app = await page.locator(".masthead .ttl-app").evaluate((e) => e.getBoundingClientRect().width);
      expect(app > 1).toBe(ancho > 640);
      expect(await page.locator(".masthead .ttl-gov").evaluate((e) => e.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
    });
});

test.describe("Logo: lleva a Inicio", () => {
  for (const [ruta, cab] of [["#gobierno/leyes", ".masthead"], ["#gobierno/municipios/ponce", ".masthead"], ["#estructura", ".masthead"], ["#economia", ".masthead"], ["#batey", ".bt-top"],
    ["#cuenta", ".uhead"], ["#estructura/fuentes", ".fu-h"], ["#gobierno/senado/2025/thomas-rivera-schatz", ".masthead"]])
    test(`Desde ${ruta}, y «atrás» regresa`, async ({ page, errores }) => {
      await abrir(page, ruta);
      const logo = page.locator(`${cab} .lgo-b`).filter({ visible: true });
      await logo.click();
      await expect(page).toHaveURL(/#gobierno$/);
      await expect(page.locator("body")).toHaveAttribute("data-tab", "gov");
      await expect(page.locator('[data-gtab="res"]')).toHaveAttribute("aria-selected", "true");
      await expect(page.locator("#elec .emap")).toBeVisible();
      await expect(page.locator(".sen:not([hidden]), #fuentes:not([hidden]), #osheet")).toHaveCount(0);
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(ruta.replace(/[/]/g, "\\/") + "$"));
      await expect(logo).toBeVisible();
    });

  // Dentro de una pestaña: el primer toque lleva a su inicio, «atrás» regresa y, ya en el inicio, el toque lleva a Gobierno
  for (const [ruta, tab, inicio, dentro] of [
    ["#estructura/diagrama/exe/dep", "eco", "#estructura", '#odrill [data-odk="exe"]'], ["#estructura/entidad/just", "eco", "#estructura", '#odrill [data-odk="exe"]'],
    ["#estructura/junta", "eco", "#estructura", '#odrill [data-odk="exe"]'], ["#economia/impuestos", "econ", "#economia", '#ecNv [data-ecr="deu"]'],
    ["#batey/mi-perfil", "batey", "#batey", "#batey .bt-say"], ["#batey/publicacion/1", "batey", "#batey", "#batey .bt-say"]])
    test(`Desde ${ruta}, al inicio de su pestaña`, async ({ page, errores }) => {
      await abrir(page, ruta);
      const logo = page.locator(".lgo-b").filter({ visible: true });
      const enInicio = async () => {
        await expect(page).toHaveURL(new RegExp(inicio + "$"));
        await expect(page.locator("body")).toHaveAttribute("data-tab", tab);
        await expect(page.locator(dentro).filter({ visible: true }).first()).toBeVisible();
        await expect(page.locator(".sen:not([hidden]), #osheet")).toHaveCount(0);
      };
      await logo.click();
      await enInicio();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(ruta + "$"));
      await expect(page.locator(dentro).filter({ visible: true })).toHaveCount(0);
      await logo.click();
      await enInicio();
      await logo.click();
      await expect(page).toHaveURL(/#gobierno$/);
      await expect(page.locator("#elec .emap")).toBeVisible();
    });

  test("El Batey: con un pueblo escogido, vuelve a la línea de tiempo de todos", async ({ page, errores }) => {
    await abrir(page, "#batey");
    await page.locator('#batey [data-act="where"]').first().click();
    await page.locator('#batey [data-act="pl"][data-pl="pr"]').first().click();
    await expect.poll(() => page.evaluate(() => BateyConversaciones._state.pl)).toBe("pr");
    await page.locator("#batey .lgo-b").click();
    await expect.poll(() => page.evaluate(() => BateyConversaciones._state.pl)).toBe("");
    await expect(page.locator("body")).toHaveAttribute("data-tab", "batey");
  });
});

test.describe("Idioma y apariencia", () => {
  test("Cambiar a inglés y volver a español", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    // El idioma ya no está en el encabezado: se escoge en Cuenta
    await expect(page.locator(".masthead .lang")).toBeHidden();
    await page.locator("#acctBtn").click();
    await page.locator('[data-ulang="en"]').click();
    await expect(page.locator('.tabbar [data-tab="gov"]')).toContainText("Government");
    await page.locator('[data-ulang="es"]').click();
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

// Búsqueda del encabezado: una tarjeta por persona, grupos en orden fijo, sin El Batey
test.describe("Búsqueda del encabezado", () => {
  test("Una sola tarjeta por persona, con sus cuatrienios como etiquetas", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.fill("#bqQ", "rivera schatz");
    const p = page.locator("#bqP");
    await expect(p.locator(".bq-g h3").first()).toHaveText("Personas");
    await expect(p.locator(".bq-pp")).toHaveCount(1);
    await expect(p.locator(".bq-pp")).toContainText("Thomas Rivera Schatz");
    await expect(p.locator(".bq-tags button")).not.toHaveCount(0);
    await expect(p.locator(".bq-tags")).toContainText("Senado 2025–2029");
    await p.locator(".bq-pp .bq-m").click();
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
    await expect(page).toHaveURL(/#gobierno\/senado\/2025\/thomas-rivera-schatz$/);
  });

  test("Sin acentos y con un error de tecleo", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.fill("#bqQ", "mayaguez");
    await expect(page.locator("#bqP .bq-m").first()).toContainText("Mayagüez");
    await page.fill("#bqQ", "departamento de sald");
    await expect(page.locator("#bqP")).toContainText("Departamento de Salud");
  });

  test("Un municipio se abre en la pestaña Municipios", async ({ page, errores }) => {
    await abrir(page, "#estructura");
    await page.fill("#bqQ", "bayamon");
    await page.locator("#bqP .bq-m", { hasText: /^Bayamón/ }).first().click();
    await expect(page.locator("body")).toHaveAttribute("data-tab", "gov");
    await expect(page.locator("#muH")).toHaveText("Bayamón");
    await expect(page).toHaveURL(/#gobierno\/municipios\/bayamon$/);
  });

  test("Una agencia abre su ficha y Escape cierra los resultados", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.fill("#bqQ", "salud");
    await expect(page.locator("#bqP .bq-g h3", { hasText: "Agencias e informes" })).toBeVisible();
    // Las leyes van al final: primero las fichas de personas y entidades
    await expect(page.locator("#bqP .bq-g h3").first()).toContainText("Agencias e informes");
    await expect(page.locator("#bqP .bq-m").first()).toContainText("Departamento");
    await page.keyboard.press("Escape");
    await expect(page.locator("#bqP")).toBeHidden();
    await page.locator("#bqQ").click();
    await page.locator("#bqP .bq-m", { hasText: "Departamento de Salud" }).first().click();
    await expect(page.locator("#osheet")).toContainText("Departamento de Salud");
  });

  test("Nada que coincida", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.fill("#bqQ", "zzqxw");
    await expect(page.locator("#bqP")).toContainText("Nada coincide");
  });
});

// Al acercar el hemiciclo, el punto entre los dos dedos (o bajo el cursor) se queda en su sitio
test.describe("Acercar el hemiciclo", () => {
  // Punto del dibujo en esas coordenadas de la pantalla, y cuántos píxeles mide cada unidad
  const punto = (page, x, y) => page.evaluate(([x, y]) => {
    const m = document.querySelector("#gtfull .hxsvg").getScreenCTM(), i = m.inverse();
    return { x: i.a * x + i.e, y: i.d * y + i.f, k: m.a };
  }, [x, y]);
  const cerca = (a, b) => {
    expect(Math.abs(a.x - b.x) * b.k, "horizontal, en píxeles").toBeLessThan(3);
    expect(Math.abs(a.y - b.y) * b.k, "vertical, en píxeles").toBeLessThan(3);
  };

  for (const camara of ["senado", "camara"]) {
    for (const [fx, fy] of [[0.15, 0.8], [0.5, 0.1], [0.85, 0.7], [0.3, 0.95]]) {
      test(`${camara}, en ${fx * 100}% × ${fy * 100}%`, async ({ page, errores, hasTouch }) => {
        await abrir(page, "#gobierno/" + camara);
        const svg = page.locator("#gtfull .hxsvg");
        await svg.evaluate((e) => e.scrollIntoView({ block: "center" })); // lejos de las barras fijas
        // Se mide cuando termina la transición con que se acomoda la página al abrir: mientras dura, todo se
        // corre unos pixeles de lado y el desvío saldría de la página, no del zoom
        await page.waitForFunction(() => !document.getAnimations().some((a) => a.transitionProperty === "padding-right"));
        const r = await svg.boundingBox(), x = r.x + r.width * fx, y = r.y + r.height * fy;
        const antes = await punto(page, x, y);
        if (hasTouch) {
          const cdp = await page.context().newCDPSession(page);
          const dedos = (d, px = x, py = y) => [{ x: px - d, y: py, id: 0 }, { x: px + d, y: py, id: 1 }];
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: dedos(20) });
          for (const d of [23, 30, 40, 50]) {
            await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: dedos(d) });
            const ahora = await punto(page, x, y);
            expect(ahora.k / antes.k).toBeCloseTo(d / 20, 1);
            cerca(antes, ahora);
          }
          // Los dos dedos juntos también mueven la vista
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: dedos(50, x + 12, y + 8) });
          cerca(antes, await punto(page, x + 12, y + 8));
          // Al juntar los dedos vuelve a verse completo
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: dedos(12) });
          await expect(page.locator("#gtfull .hemiz")).not.toHaveClass(/zoomed/);
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        } else {
          await page.mouse.move(x, y);
          await page.keyboard.down("Control");
          await page.mouse.wheel(0, -60);
          await page.keyboard.up("Control");
          await expect(page.locator("#gtfull .hemiz")).toHaveClass(/zoomed/);
          const ahora = await punto(page, x, y);
          expect(ahora.k).toBeGreaterThan(antes.k * 1.5);
          cerca(antes, ahora);
        }
      });
    }
  }
});

// «Mi perfil» vive dentro de El Batey: comentarios, temas, Mi taller y la edición del perfil público
test.describe("Mi perfil en El Batey", () => {
  const UID = "11111111-2222-4333-8444-555555555555";
  // Sesión y base de datos de mentira, solo para esta prueba
  async function conSesion(page) {
    const perfil = { display_name: "Persona de Prueba", created_at: "2026-11-26T12:00:00Z", bio: "Vecina.", municipality: null }, cambios = [];
    await page.addInitScript((id) => {
      localStorage.setItem("batey-sesion", JSON.stringify({ access_token: "x", refresh_token: "y", expires_at: 4102444800, user: { id, email: "prueba@example.com" } }));
    }, UID);
    await page.route("**/rest/v1/**", (ruta) => {
      const q = ruta.request(), t = new URL(q.url()).pathname.replace("/rest/v1/", "");
      const da = (x) => ruta.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(x) });
      if (t === "profiles" && q.method() === "PATCH") { cambios.push(q.postDataJSON()); Object.assign(perfil, q.postDataJSON()); return da([perfil]); }
      if (t === "profiles") return da([perfil]);
      if (t === "public_profiles") return da([{ id: UID, ...perfil, topics: 0, comments: 1 }]);
      if (t === "profile_comments") return da([{ id: 1, topic_id: 7, parent_id: null, body: "Un comentario de prueba", source_url: null, source_tier: 0, useful_count: 0, created_at: "2026-11-30T12:00:00Z", topic_title: "Tema de prueba", topic_municipality: null, topic_status: "visible" }]);
      if (["batey_posts", "topic_likes", "initiative_members", "rpc/batey_feed", "rpc/batey_places", "staff_roles", "workshop_ideas", "workshop_passages"].includes(t)) return da([]);
      return ruta.fulfill({ status: 503, contentType: "application/json", body: "{}" });
    });
    return cambios;
  }

  test("Sin sesión invita a entrar", async ({ page, errores }) => {
    await abrir(page, "#batey");
    await expect(page.locator("#miPerfil")).toBeHidden();
    await abrir(page, "#batey/mi-perfil");
    await expect(page.locator('#miPerfil [data-act="signin"]')).toBeVisible();
    await page.locator('#batey [data-act="feed"]').click();
    await expect(page.locator("#miPerfil")).toBeHidden();
    await expect(page).toHaveURL(/#batey$/);
  });

  test("Con sesión: comentarios, taller y editar el perfil", async ({ page, errores }) => {
    const cambios = await conSesion(page);
    await abrir(page, "#gobierno");
    await expect(page.locator("#acctBtn b")).toHaveText("P");
    await page.locator("#acctBtn").click();
    await expect(page.locator("#usrName")).toHaveValue("Persona de Prueba");
    await page.locator('[data-uact="profile"]').click();
    await expect(page).toHaveURL(/#batey\/mi-perfil$/);
    const mio = page.locator("#miPerfil");
    await mio.locator('[data-tab="comments"]').click();
    await expect(mio).toContainText("Un comentario de prueba");
    await mio.locator('[data-tab="taller"]').click();
    await expect(mio.locator('[data-act="wsnew"]')).toBeVisible();
    await mio.locator('[data-act="pedit"]').click();
    await mio.locator("#peBio").fill("Vecina de Ponce.");
    await mio.locator("#peMuni").selectOption("Ponce");
    await expect(mio.locator("#peBio")).toHaveValue("Vecina de Ponce.");
    await mio.locator("#peShow").check();
    await mio.locator('[type="submit"]').click();
    await expect(mio.locator(".bt-bio")).toHaveText("Vecina de Ponce.");
    expect(cambios).toEqual([{ display_name: "Persona de Prueba", bio: "Vecina de Ponce.", municipality: "Ponce" }]);
  });

  test("El enlace directo abre «Mi perfil»", async ({ page, errores }) => {
    await conSesion(page);
    await abrir(page, "#batey/mi-perfil");
    await expect(page.locator("#miPerfil")).toContainText("Persona de Prueba");
    await expect(page).toHaveURL(/#batey\/mi-perfil$/);
  });
});

// El Batey: publicaciones e iniciativas. La base de datos es de mentira y vive solo en esta prueba
test.describe("El Batey: iniciativas de pueblo", () => {
  const YO = "11111111-2222-4333-8444-555555555555", OTRA = "99999999-2222-4333-8444-555555555555";
  const ini = () => ({ id: 5, title: "Pintar la cancha", municipality: "Caguas", on: "2099-01-09", at: "09:00", place: "Cancha del barrio", goal: 4, people: 2, status: "open", created_by: OTRA });
  const pub = (x) => ({ id: 1, title: "", body: "", municipality: null, district: null, created_by: OTRA, created_by_name: "Luis", created_at: "2098-12-30T12:00:00Z", last_activity_at: "2098-12-30T12:00:00Z", law_of: null, comments: 0, likes: 0, status: "visible", review: null, moment: null, initiative_id: null, initiative: null, ...x });
  async function base(page, { sesion = true, staff = false, ajustes = null, filtro = null } = {}) {
    const llamadas = [], comentarios = [], i = ini();
    const posts = [pub({ id: 1, body: "La cancha no tiene líneas.", municipality: "Caguas", moment: "start", initiative_id: 5, initiative: i }), pub({ id: 2, body: "¿Quién sale temprano hacia Caguas?", municipality: "Gurabo", likes: 3 })];
    await page.addInitScript(([id, s]) => {
      localStorage.setItem("bt-pueblo", "Caguas");
      if (s) localStorage.setItem("batey-sesion", JSON.stringify({ access_token: "x", refresh_token: "y", expires_at: 4102444800, user: { id, email: "prueba@example.com" } }));
    }, [YO, sesion]);
    await page.route("**/rest/v1/**", (ruta) => {
      const q = ruta.request(), u = new URL(q.url()), t = u.pathname.replace("/rest/v1/", ""), d = q.postDataJSON();
      const da = (x) => ruta.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(x) });
      if (t === "batey_settings") return da(ajustes ? [ajustes] : []);
      if (t === "comments" && q.method() === "POST") { llamadas.push(["comments", d]); comentarios.push({ id: 70, parent_id: null, author_id: YO, body: d.body, source_url: null, source_tier: 0, useful_count: 0, status: "hidden", review: "pending", created_at: "2098-12-30T13:00:00Z", profiles: { display_name: "Persona de Prueba" } }); return da([{ id: 70, status: "hidden" }]); }
      if (t === "comments") return da(comentarios);
      if (t === "rpc/publish_photos") { posts.push(pub({ id: 9, body: d.p_post.p_body, municipality: "Caguas", created_by: YO, created_by_name: "Persona de Prueba", review: "pending", status: "hidden", photos: d.p_photos })); llamadas.push(["publish_photos", d]); return da({ id: 9, initiative_id: null, review: true }); }
      if (t.startsWith("rpc/") && !/batey_|review_queue/.test(t)) llamadas.push([t.slice(4), d]);
      if (t === "rpc/batey_feed") return da(d.p_towns ? posts.filter((p) => d.p_towns.includes(p.municipality)) : posts.filter((p) => ![].concat(d.p_skip || []).includes(p.municipality)));
      if (t === "rpc/batey_places") return da([{ municipality: "Caguas", posts: 1, last_at: "2098-12-30T12:00:00Z" }]);
      if (t === "rpc/join_initiative") { i.people = d.p_on === false ? 2 : 3; return da(i.people); }
      if (t === "rpc/like_topic") return da(4);
      if (t === "rpc/create_post") { posts.push(pub({ id: 9, body: d.p_body, municipality: d.p_municipality, created_by: YO, created_by_name: "Persona de Prueba", review: "pending" })); return da({ id: 9, initiative_id: null, review: "pending" }); }
      if (t === "rpc/review_queue") return da(staff ? [{ kind: "topic", id: 9, topic_id: 9, at: "2098-12-30T12:00:00Z", pending: true, mine: false, author: "Omar", town: "Ponce", text: "Llame al 787-555-0123", reports: [] }] : []);
      if (t === "rpc/review_topic") return da(null);
      if (t === "batey_posts") { const n = (u.searchParams.get("id") || "").replace("eq.", ""), k = (u.searchParams.get("initiative_id") || "").replace("eq.", ""); return da(posts.filter((p) => (!n || String(p.id) === n) && (!k || String(p.initiative_id) === k))); }
      if (t === "initiatives") return da([{ ...i, starts_on: i.on, starts_at: i.at, profiles: { display_name: "Luis" }, initiative_needs: [] }]);
      if (t === "profiles") return da([{ display_name: "Persona de Prueba", created_at: "2026-11-26T12:00:00Z", bio: null, municipality: null }]);
      if (t === "staff_roles") return da(staff ? [{ user_id: YO, role: "moderator" }] : []);
      return da([]);
    });
    // Las fotos y el filtro, también de mentira
    await page.route("**/storage/v1/**", (ruta) => {
      const q = ruta.request(), u = new URL(q.url()).pathname, da = (x) => ruta.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(x) });
      if (u.endsWith("/sign/batey-fotos")) return da(q.postDataJSON().paths.map((path) => ({ path, signedURL: "/object/sign/batey-fotos/" + path + "?token=t", error: null })));
      if (q.method() === "POST") { fotos.push(q.postDataBuffer()); return da({ Key: "x" }); }
      return ruta.fulfill({ status: 200, contentType: "image/jpeg", body: fotos[0] });
    });
    const fotos = llamadas.fotos = [];
    await page.route("**/functions/v1/filtro", (ruta) => {
      const d = ruta.request().postDataJSON(), r = filtro ? filtro(d, posts, comentarios) : null; llamadas.push(["filtro", d]);
      return r ? ruta.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(r) }) : ruta.fulfill({ status: 500, contentType: "application/json", body: "{}" });
    });
    return llamadas;
  }
  // Un JPEG con una marca de lugar escondida, como los del teléfono
  const foto = async (page, w, h) => {
    const b = Buffer.from(await page.evaluate(([w, h]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#3F7A4C"; x.fillRect(0, 0, w, h); return c.toDataURL("image/jpeg").split(",")[1]; }, [w, h]), "base64");
    const m = Buffer.from("Exif\0\0LUGAR-SECRETO"), t = Buffer.from([0xff, 0xe1, 0, m.length + 2]);
    return { name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.concat([b.subarray(0, 2), t, m, b.subarray(2)]) };
  };
  const PRENDIDO = { filter_on: true, photos_open: false };

  test("Fotos: se reducen, pierden el lugar escondido, pasan por el filtro y salen", async ({ page, errores }) => {
    const llamadas = await base(page, { staff: true, ajustes: PRENDIDO, filtro: (d, posts) => { Object.assign(posts.find((p) => p.id === d.id), { status: "visible", review: null }); return { estado: "visible" }; } });
    await abrir(page, "#batey");
    await page.locator("#batey .wr").click();
    await page.locator("#pbText").fill("Así quedó la cancha");
    await page.locator("#btFotos").setInputFiles([await foto(page, 3200, 2400), await foto(page, 600, 800), await foto(page, 500, 500)]);
    await expect(page.locator("#batey .bt-pf .g img")).toHaveCount(3);
    await page.locator('#batey [data-act="phdel"]').last().click();
    await expect(page.locator("#batey .bt-pf .g img")).toHaveCount(2);
    await expect(page.locator("#pbText")).toHaveValue("Así quedó la cancha");
    await page.locator('#batey .pub [type="submit"]').click();
    await expect(page.locator("#batey .bt-ok2")).toContainText("Publicado");
    expect(llamadas.map((x) => x[0])).toEqual(["publish_photos", "filtro"]);
    expect(llamadas[0][1].p_photos.map((f) => [f.w, f.h])).toEqual([[1600, 1200], [600, 800]]);
    expect(llamadas[0][1].p_photos[0].path).toMatch(new RegExp("^" + YO + "/[0-9a-f-]{36}\\.jpg$"));
    expect(llamadas[1][1]).toEqual({ tipo: "topic", id: 9 });
    expect(llamadas.fotos.length).toBe(2);
    expect(llamadas.fotos.some((b) => b.includes("LUGAR-SECRETO"))).toBe(false);
    await expect.poll(() => page.locator("#batey .bt-ft img").first().evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator("#batey .bt-ft button").nth(1).click();
    await expect(page.locator("dialog.bt-lb img")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.bt-lb")).toHaveCount(0);
  });

  test("Si el filtro no responde, la publicación espera y no se dice que salió", async ({ page, errores }) => {
    const llamadas = await base(page, { staff: true, ajustes: PRENDIDO });
    await abrir(page, "#batey");
    await page.locator("#batey .wr").click();
    await page.locator("#pbText").fill("Vamos a limpiar la playa");
    await page.locator("#btFotos").setInputFiles(await foto(page, 400, 300));
    await expect(page.locator("#batey .bt-pf .g img")).toHaveCount(1);
    await page.locator('#batey .pub [type="submit"]').click();
    await expect(page.locator("#batey .bt-wt")).toContainText("saldrá cuando alguien del equipo la apruebe");
    await expect(page.locator("#batey .bt-ok2")).toHaveCount(0);
    expect(llamadas.map((x) => x[0])).toEqual(["publish_photos", "filtro"]);
  });

  test("Mientras las fotos no están abiertas, solo moderación puede añadirlas", async ({ page, errores }) => {
    await base(page, { ajustes: PRENDIDO });
    await abrir(page, "#batey");
    await page.locator("#batey .wr").click();
    await expect(page.locator("#pbText")).toBeVisible();
    await expect(page.locator("#batey .bt-rules")).toContainText("OpenAI y Claude");
    await expect(page.locator("#btFotos")).toHaveCount(0);
  });

  test("Un comentario dudoso sale «En revisión» solo a quien lo escribió", async ({ page, errores }) => {
    const llamadas = await base(page, { ajustes: PRENDIDO, filtro: () => ({ estado: "pending" }) });
    await abrir(page, "#batey/publicacion/2");
    await page.locator("#btBody").fill("Un comentario para revisar");
    await page.locator('#batey [data-form="post"] [type="submit"]').click();
    await expect(page.locator("#batey .bt-c .bt-wt")).toContainText("En revisión");
    expect(llamadas.map((x) => x[0])).toEqual(["comments", "filtro"]);
    expect(llamadas[1][1]).toEqual({ tipo: "comment", id: 70 });
  });

  test("Encender el filtro: dice qué falta y solo queda encendido si las llaves responden", async ({ page, errores }) => {
    let listas = false;
    const llamadas = await base(page, { staff: true, ajustes: { filter_on: false, photos_open: false }, filtro: () => (listas ? { encendido: true } : { encendido: false, motivo: "Falta poner: OPENAI_API_KEY" }) });
    await abrir(page, "#batey");
    await page.locator('#batey [data-act="queue"]').click();
    await page.locator('#batey [data-act="autoon"]').click();
    await expect(page.locator("#batey .bt-off .bt-err")).toContainText("Falta poner: OPENAI_API_KEY");
    listas = true;
    await page.locator('#batey [data-act="autoon"]').click();
    await expect(page.locator("#batey .bt-ok2")).toContainText("El filtro está encendido");
    await expect(page.locator("#batey .bt-off")).toHaveCount(0);
    expect(llamadas.map((x) => x[1])).toEqual([{ accion: "encender" }, { accion: "encender" }]);
  });

  test("Primero su pueblo, luego la isla, y «Me apunto» cuenta", async ({ page, errores }) => {
    const llamadas = await base(page);
    await abrir(page, "#batey");
    await expect(page.locator("#batey .bt-p")).toHaveCount(2);
    await expect(page.locator("#batey .bt-p").first()).toContainText("La cancha no tiene líneas.");
    await expect(page.locator("#batey")).toContainText("2 van, faltan 2");
    await expect(page.locator("#batey")).toContainText("9:00 am");
    await expect(page.locator("#batey")).not.toContainText("Novedades");
    await page.locator('#batey [data-post="1"] [data-act="join"]').click();
    await expect(page.locator('#batey [data-post="1"]')).toContainText("3 van, falta 1");
    expect([...llamadas]).toEqual([["join_initiative", { p_id: 5, p_on: true }]]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test("La iniciativa tiene su propia dirección", async ({ page, errores }) => {
    await base(page);
    await abrir(page, "#batey/iniciativa/5");
    await expect(page.locator("#batey .bt-van")).toBeVisible();
    await expect(page.locator("#batey")).toContainText("Cancha del barrio");
    await page.locator('#batey .bt-bar [data-act="back"]').click();
    await expect(page).toHaveURL(/#batey$/);
  });

  test("Publicar algo dudoso avisa que está en revisión", async ({ page, errores }) => {
    const llamadas = await base(page);
    await abrir(page, "#batey");
    await page.locator("#batey .wr").click();
    await page.locator("#pbText").fill("Llame al 787-555-0123");
    await page.locator('#batey .pub [type="submit"]').click();
    await expect(page.locator("#batey .bt-wt")).toContainText("En revisión");
    expect(llamadas[0][0]).toBe("create_post");
    expect(llamadas[0][1]).toMatchObject({ p_body: "Llame al 787-555-0123", p_municipality: "Caguas" });
  });

  test("Sin sesión se lee todo, y participar pide entrar", async ({ page, errores }) => {
    const llamadas = await base(page, { sesion: false });
    await abrir(page, "#batey");
    await expect(page.locator("#batey .bt-p")).toHaveCount(2);
    await page.locator('#batey [data-act="join"]').first().click();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
    expect([...llamadas]).toEqual([]);
  });

  // Quejas del dueño, 29 dic. 2026: «el batey se tarda mucho en cargar»
  test("Las publicaciones no esperan por lo demás ni se piden dos veces", async ({ page, errores }) => {
    await base(page, { staff: true });
    const pedidos = [], sueltos = [];
    page.on("request", (r) => { const m = /\/rest\/v1\/([\w/]+)/.exec(r.url()); if (m && r.method() !== "OPTIONS") pedidos.push(m[1]); });
    let soltar; const espera = new Promise((ok) => { soltar = ok; });
    await page.route(/\/rest\/v1\/(rpc\/batey_places|rpc\/review_queue|topic_likes|initiative_members)/, async (r) => { sueltos.push(r.request().url()); await espera; await r.fallback(); });
    await abrir(page, "#batey");
    await expect(page.locator("#batey .bt-p")).toHaveCount(2);
    await expect(page.locator('#batey [data-act="queue"]')).toHaveCount(0);
    expect(sueltos.length).toBeGreaterThan(0);
    soltar();
    await expect(page.locator('#batey [data-act="queue"]')).toBeVisible();
    await expect(page.locator("#batey .bt-p")).toHaveCount(2);
    // El pueblo propio y el resto de la isla: una vez cada uno, aunque la sesión llegue después
    expect(pedidos.filter((x) => x === "rpc/batey_feed")).toHaveLength(2);
    // Los buscadores de «Fuentes» no se piden hasta abrirlos
    expect(pedidos.filter((x) => x === "regulations" || x === "audit_reports")).toEqual([]);
  });

  test("La línea de tiempo se pide por adelantado: al tocar la pestaña ya está", async ({ page, errores }) => {
    await base(page);
    const lista = page.waitForResponse(/\/rest\/v1\/topic_links/);
    await abrir(page, "#gobierno");
    await lista;
    await page.route("**/rest/v1/**", (r) => r.abort());
    await page.locator('.tabbar [data-tab="batey"]').click();
    await expect(page.locator("#batey .bt-p")).toHaveCount(2);
  });

  test("«Por revisar» sale solo a quien modera", async ({ page, errores }) => {
    const llamadas = await base(page, { staff: true });
    await abrir(page, "#batey");
    await page.locator('#batey [data-act="queue"]').click();
    await expect(page.locator("#batey")).toContainText("Llame al 787-555-0123");
    await page.locator('#batey [data-act="qok"]').click();
    await expect.poll(() => llamadas.map((x) => x[0])).toEqual(["review_topic"]);
    expect(llamadas[0][1]).toMatchObject({ p_id: 9, p_ok: true });
  });
});

// Con una persona escogida en el hemiciclo, cada medida dice con palabras y con color cómo votó (pedido del dueño, 30 dic. 2026).
// La lista con rayas de la pestaña ya le quitó una vez el fondo de color.
test.describe("Voto de la persona escogida en cada medida", () => {
  for (const [camara, nombre] of [["senado", null], ["camara", "Roberto J. López Román"]]) {
    test(camara, async ({ page, errores }) => {
      await abrir(page, "#gobierno/" + camara);
      const filas = page.locator("#gtfull .hxvl > li > button");
      await expect(filas.first()).toBeVisible();
      await expect(page.locator("#gtfull .mvl")).toHaveCount(0);
      const quien = nombre || await page.evaluate(() => Object.keys(window.PR_DATA.senVotes.list[0].v).find((n) => window.PR_DATA.senVotes.list[0].v[n] === "n"));
      const k = await page.evaluate((n) => [...document.querySelectorAll("#gtfull .hxall [data-hxk]")].find((b) => b.textContent.includes(n)).dataset.hxk, quien);
      await page.locator(`#gtfull .hxsvg g.hxd[data-k="${k}"]`).click();
      await expect(page.locator("#gtfull .mvwho")).toContainText(quien);
      await expect(page.locator("#gtfull .mvl")).toHaveCount(await filas.count());
      const votos = await filas.evaluateAll((bs, n) => bs.map((b) => {
        const D = window.PR_DATA, i = +b.dataset.hxvote, cam = !!b.closest(".hbv");
        return { v: cam ? D.houseBills.list[i].nv?.[n] : D.senVotes.list[i].v[n], dice: b.querySelector(".mvl b").textContent, fondo: getComputedStyle(b).backgroundColor };
      }), quien);
      const fondos = {};
      for (const { v, dice, fondo } of votos) {
        if (v === "y") expect(dice).toMatch(/Votó a favor|Voted yes/);
        if (v === "n") expect(dice).toMatch(/Votó en contra|Voted no/);
        expect(fondo).not.toBe("rgba(0, 0, 0, 0)");
        fondos[v] = fondo;
      }
      if (fondos.y && fondos.n) expect(fondos.y).not.toBe(fondos.n);
      // Quien presentó la medida: su voto y, al lado, que es su autor
      if (nombre) await expect(page.locator("#gtfull .mvl", { hasText: /Autor\/a|Author/ })).toHaveText(/(Votó a favor|Voted yes).*(Autor\/a|Author)/);
    });
  }
});
