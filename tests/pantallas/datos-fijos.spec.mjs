// Pantallas que solo viven de la base de datos: lista de leyes, una ley con su PDF y sus
// votaciones, las votaciones de un senador y el calendario. Supabase responde con una copia
// fija (datos-fijos/supabase.json) y el reloj queda en la fecha de esa copia.
import { test, expect, abrir, ficha, leyesFijas } from "./ayuda.mjs";
import { readFileSync } from "node:fs";

test.use({ datosFijos: true });

test.describe("Leyes", () => {
  test("Lista, búsqueda y una ley con sus votaciones", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    const lista = page.locator("#lawList");
    await expect(lista.locator("[data-lawtog]")).toContainText("3");
    // Nombre revisado a mano (data/fuentes/nombres-leyes.json): el título de la 3-2025 no cierra sus comillas
    await expect(lista.locator("details[data-li]").filter({ hasText: "Ley 3-2025" }).locator(".lnm")).toHaveText("Ley Orgánica del Departamento de Salud");
    await page.fill("#lawQ", "2-2025");
    await expect(lista.locator("details[data-li]")).toHaveCount(1);
    await lista.locator("details[data-li] summary").click();
    const ley = lista.locator("details[data-li]");
    await expect(ley).toContainText("P. de la C. 268");
    // Tres votaciones finales (Cámara, Senado, Cámara), con los nombres de cada voto
    await expect(ley.locator(".lvote")).toHaveCount(3);
    await expect(ley.locator(".lvote").nth(1)).toContainText("Senado");
    // «Votaciones» es su propio desplegable, como Coautores: cerrado muestra el resultado; el PDF va en el ⓘ de cada fecha
    await expect(ley.locator(".lvote").first()).toBeHidden();
    await expect(ley.locator(".lvsum")).toContainText("Senado");
    await ley.locator(".lvd > summary").click();
    await expect(ley.locator(".lvsum")).toBeHidden();
    await expect(ley.locator(".lvote .vgrp").first()).toBeVisible();
    await expect(ley.locator(".lvote .lvh .srci[data-docv]")).toHaveCount(3);
    await expect(ley.locator(".lvote .docb")).toHaveCount(0);
    await expect(ley.locator(".lau .ltr")).toHaveCount(1);
    await expect(ley).not.toContainText("Presentada por");
  });

  test("Las leyes de la gobernadora en Gobernación van como en Leyes: nombre a la vista, el resto al abrirla", async ({ page, errores }) => {
    await abrir(page, "#gobierno/ejecutivo");
    await page.locator('#ejCard [data-ejsec="gfLawSec"]').click();
    const ley = page.locator("#gfLawSec .gfll li").filter({ hasText: "Ley 3-2025" });
    await expect(ley.locator(".lnm")).toHaveText("Ley Orgánica del Departamento de Salud");
    await expect(ley.locator(".docb")).toBeHidden();
    await ley.locator("summary").first().click();
    await expect(ley.locator(".docb").first()).toBeVisible();
    // Abierta es igual que en Leyes: autoría y votaciones
    await ley.locator(".lvd > summary").click();
    await expect(ley.locator(".lvote")).toHaveCount(2);
  });

  test("Órdenes de la gobernadora en Gobernación: sin título ni párrafo, la fuente en el ⓘ del total y las que no tienen estatus aparte", async ({ page, errores }) => {
    await abrir(page, "#gobierno/ejecutivo");
    const eo = page.locator("#ejGF #gfEOSec");
    await expect(eo.locator(".sen-big .srci")).toBeVisible();
    await expect(eo.locator("h3")).toHaveCount(0);
    await expect(eo.locator(".sen-sum > .note")).toHaveCount(0);
    await expect(eo.locator('[data-gfst="none"] b')).toHaveText("2");
  });

  test("Si la base no responde, la lista lo dice y deja reintentar", async ({ page, errores }) => {
    // La primera petición de las leyes falla; al reintentar, la base responde con la copia fija
    let fallos = 1;
    await page.route(/supabase\.co\/rest\/v1\/measures\?.*law_number=not\.is\.null/, (ruta) => (fallos-- > 0 ? ruta.fulfill({ status: 503, body: "" }) : ruta.fallback()));
    await abrir(page, "#gobierno/leyes");
    const lista = page.locator("#lawList");
    await expect(lista).toContainText("no respondió");
    await lista.locator("[data-lawretry]").click();
    await expect(lista.locator("[data-lawtog]")).toContainText("3");
    await expect(page.locator("#lawUl")).toBeVisible();
  });

  test("Una ley que nombra otra del cuatrienio la enlaza y la abre", async ({ page, errores }) => {
    // La Ley 3-2025 de la copia fija pasa a nombrar la Ley 2-2025 en lo que hace
    await page.route(/supabase\.co\/rest\/v1\/measures\?.*law_number=not\.is\.null/, (ruta) => {
      // Sobre la copia fija: ruta.fetch() saldría a la base real por la red
      const filas = leyesFijas();
      filas.forEach((f) => { if (f.law_number === "3-2025") f.title_es = 'Para enmendar la Ley 81-1912, conocida como "Ley Orgánica del Departamento de Salud", a los fines de armonizarla con la Ley 2-2025; y para otros fines relacionados.'; });
      return ruta.fulfill({ json: filas });
    });
    await abrir(page, "#gobierno/leyes");
    const lista = page.locator("#lawList");
    const enlace = lista.locator('[data-lawgo="2-2025"]');
    await expect(enlace).toHaveText("Ley 2-2025");
    // El enlace sigue el texto: no toma la medida del logo (compartían la clase .lgo y salía una palabra por línea)
    await expect(enlace).toHaveCSS("display", "inline");
    await enlace.click();
    const ley2 = lista.locator("details[data-li]").filter({ hasText: "Ley 2-2025" }).filter({ hasText: "ALIVIO" });
    await expect(ley2).toHaveAttribute("open", "");
  });

  test("La lista sigue el cuatrienio escogido arriba y dice cuándo no hay leyes", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    const titulo = page.locator("#lawentry h3"), leyes = page.locator("#lawList details[data-li]");
    const escoger = async (y) => { await page.locator("#gterm [data-tdd]").click(); await page.locator(`.tchip[data-term="${y}"]`).click(); };
    await expect(titulo).toHaveText("Leyes del cuatrienio 2025–2029");
    await expect(leyes).toHaveCount(3);
    // Sin leyes en la app (antes de 1993): se dice, sin buscador ni filtros, con un botón al más reciente que sí tiene
    await escoger("1989");
    await expect(titulo).toHaveText("Leyes del cuatrienio 1989–1993");
    await expect(page.locator("#lawList")).toContainText("Las leyes del cuatrienio 1989–1993 todavía no están en la app.");
    await expect(leyes).toHaveCount(0);
    await expect(page.locator("#lawFind")).toBeHidden();
    await expect(page.locator("#lawCl")).toBeHidden();
    await page.locator("[data-lawterm]").click();
    await expect(page.locator("#gterm [data-tdd]")).toContainText("2025–2029");
    await expect(page.locator("#lawFind")).toBeVisible();
    // Abrir una ley desde la búsqueda del encabezado pone el cuatrienio de esa ley
    await escoger("2017");
    await page.fill("#bqQ", "Ley 2-2025");
    await page.locator("#bqP .bq-m").first().click();
    await expect(page.locator("#gterm [data-tdd]")).toContainText("2025–2029");
    await expect(page.locator("#lawList details[data-li][open]")).toContainText("Ley 2-2025");
  });

  test("Al pasar de Leyes a En trámite, lo de arriba y el comienzo de la lista no se mueven", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    await expect(page.locator("#lclN")).toBeVisible();
    await expect(page.locator("#lawList [data-lawtog]").first()).toContainText("3 leyes del cuatrienio 2025–2029");
    const lugar = async (s) => { const c = await page.locator(s).first().boundingBox(); return [c.x, c.y, c.width].map(Math.round); };
    // Se mide cuando termina la transición con que se acomoda la página al abrir (mientras dura, todo va corrido un pixel)
    await page.waitForFunction(() => !document.getAnimations().some((a) => a.transitionProperty === "padding-right"));
    const antes = [await lugar("#lawSw"), await lugar("#lawQ"), (await lugar("#lawUl > li"))[1]];
    await page.locator('#lawSw [data-lsub="tram"]').click();
    await expect(page.locator("#tramUl > li").first()).toBeVisible();
    expect([await lugar("#lawSw"), await lugar("#tramQ"), (await lugar("#tramUl > li"))[1]]).toEqual(antes);
  });

  test("«En trámite»: proyectos de ley, filtro por etapa, búsqueda, uno abierto y vuelta a Leyes", async ({ page, errores }) => {
    // La base fija no tiene la función: se leen los archivos de medidas del repositorio
    await abrir(page, "#gobierno/leyes");
    await page.locator('#lawSw [data-lsub="tram"]').click();
    await expect(page).toHaveURL(/#gobierno\/leyes\/tramite$/);
    await expect(page.locator("#lawList")).toBeHidden();
    const filas = page.locator("#tramList details[data-tr]");
    await expect(filas).toHaveCount(50);
    await expect(filas.first()).toContainText("En La Fortaleza");
    await page.locator("[data-trmore]").click();
    await expect(filas).toHaveCount(100);
    // La barra: cinco pasos numerados hasta ser ley; tocar uno filtra y tocarlo otra vez muestra todos
    const pasos = page.locator("#tramCl .trbar [data-trstep]");
    await expect(pasos.locator("i")).toHaveText(["1", "2", "3", "4", "5"]);
    await expect(pasos.locator("span")).toHaveText(["Radicado", "En comisión", "Un cuerpo", "Ambos cuerpos", "La Fortaleza"]);
    await pasos.nth(4).click();
    await expect(pasos.nth(4)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#tramList")).toContainText("Devuelto o en reconsideración");
    await pasos.nth(4).click();
    await expect(page.locator('#tramCl [aria-pressed="true"]')).toHaveCount(0);
    await expect(filas).toHaveCount(50);
    // En comisión: lo que hizo la comisión, en tres grupos que suman el total del paso
    await expect(page.locator(".trsub")).toHaveCount(0);
    await pasos.nth(1).click();
    const grupos = page.locator(".trsub [data-trstep]"), num = async (l) => +(await l.locator("b").innerText()).replace(/\D/g, "");
    await expect(grupos).toHaveText([/^Atendidos/, /^Sin acción/, /^Informe negativo/]);
    expect(await num(grupos.nth(0)) + await num(grupos.nth(1)) + await num(grupos.nth(2))).toBe(await num(pasos.nth(1)));
    await grupos.nth(2).click();
    await expect(filas.first()).toContainText("Informe negativo");
    await expect(pasos.nth(1)).toHaveAttribute("aria-pressed", "true");
    await filas.first().locator("summary").first().click();
    await expect(filas.first()).toContainText("No es una derrota en votación.");
    await grupos.nth(2).click();
    await expect(page.locator('.trsub [aria-pressed="true"]')).toHaveCount(0);
    await pasos.nth(3).click();
    await expect(page.locator(".trsub")).toHaveCount(0);
    await expect(filas.first()).toContainText("Aprobado por ambos cuerpos");
    await page.fill("#tramQ", "P. del S. 1173");
    await expect(filas).toHaveCount(1);
    await expect(filas.first()).toContainText("Falta acuerdo entre cuerpos");
    await filas.first().locator("summary").first().click();
    await expect(filas.first().locator(".trnot")).toContainText("todavía no es ley");
    await expect(filas.first().locator(".trk li.d")).toHaveCount(3);
    // Informes de comisión y entirillados: una fila con su total; PDF en el visor, Word para descargar
    const INF = JSON.parse(readFileSync(new URL("../../data/fuentes/documentos-informes-2025.json", import.meta.url), "utf8")).documentos;
    const con = INF.find((d) => /\.docx?$/.test(d.ruta) && INF.some((x) => x.sutra_id === d.sutra_id && /\.pdf$/.test(x.ruta))), suyos = INF.filter((d) => d.sutra_id === con.sutra_id);
    await pasos.nth(3).click(); // sin filtro
    await page.fill("#tramQ", con.medida);
    const fila = page.locator(`#tramList details[data-tr="${con.medida}"]`);
    await fila.locator("summary").first().click();
    await expect(fila.locator("[data-trinf] summary")).toHaveText(`Informes de comisión ${suyos.length}`);
    await fila.locator("[data-trinf] summary").click();
    await expect(fila.locator(".trinf li")).toHaveCount(suyos.length);
    await expect(fila.locator("[data-trword]")).toHaveCount(suyos.filter((d) => !/\.pdf$/.test(d.ruta)).length);
    // El número que SUTRA repite: las dos medidas, la segunda con su nota
    await page.fill("#tramQ", "P. del S. 701");
    await expect(filas).toHaveCount(2);
    const dup = page.locator('#tramList details[data-tr="P. del S. 701 (ficha 163292)"]');
    await dup.locator("summary").first().click();
    await expect(dup).toContainText("un número que ya tenía otra");
    await expect(dup).toContainText("Sin informes de comisión");
    await page.fill("#tramQ", "zzzzqq");
    await expect(page.locator("#tramList")).toContainText("Ningún proyecto en trámite coincide.");
    await page.locator('#lawSw [data-lsub=""]').click();
    await expect(page.locator("#lawList")).toBeVisible();
    await expect(page.locator("#tramList")).toBeHidden();
    // Otro cuatrienio no tiene proyectos cargados: sin selector
    await page.locator("#gterm [data-tdd]").click();
    await page.locator('.tchip[data-term="2017"]').click();
    await expect(page.locator("#lawSw")).toBeHidden();
  });

  test("Leyes de un cuatrienio anterior: 50 a la vez, búsqueda, filtros, votaciones y Word", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    const leyes = page.locator("#lawList details[data-li]");
    await page.locator("#gterm [data-tdd]").click();
    await page.locator('.tchip[data-term="2017"]').click();
    await expect(page.locator("#lawentry h3")).toHaveText("Leyes del cuatrienio 2017–2021");
    await expect(leyes).toHaveCount(50);
    await expect(page.locator("[data-lawtog]").first()).toContainText("60 leyes");
    await page.locator("[data-lawmore]").click();
    await expect(leyes).toHaveCount(60);
    await expect(page.locator("[data-lawmore]")).toHaveCount(0);
    // Abierta: Word para descargar y las votaciones con el texto de SUTRA; sin documento, lo dice
    await leyes.nth(0).locator("summary").first().click();
    await expect(leyes.nth(0).locator("a[download]")).toHaveAttribute("href", /leyes\/2019\/060-1060\.doc$/);
    await leyes.nth(0).locator(".lvd > summary").click();
    await expect(leyes.nth(0).locator(".lpev")).toContainText("Aprobado por Cámara en Votación Final, 46-00-00");
    await leyes.nth(1).locator("summary").first().click();
    await expect(leyes.nth(1)).toContainText("SUTRA no tiene el documento de esta ley.");
    // Un PDF se abre en el visor
    await leyes.nth(2).locator("summary").first().click();
    await expect(leyes.nth(2).locator("[data-docv]")).toBeVisible();
    await page.locator("#lclM").selectOption("3");
    await expect(leyes).toHaveCount(2);
    await page.locator("#lclM").selectOption("");
    await page.fill("#lawQ", "ley 7-2019");
    await expect(leyes).toHaveCount(1);
    await expect(leyes).toContainText("Ley 7-2019");
  });

  test("La búsqueda del encabezado encuentra una ley anterior y la abre en su cuatrienio", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    await page.fill("#bqQ", "Ley 12-2019");
    await page.locator("#bqP .bq-m").first().click();
    await expect(page.locator("#gterm [data-tdd]")).toContainText("2017–2021");
    await expect(page.locator("#lawList details[data-li][open]")).toContainText("Ley 12-2019");
  });

  test("Clasificación: filtro por naturaleza, etiquetas y la regla visible", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    const cl = page.locator("#lawCl");
    // La lista de leyes ya está abierta al entrar
    await expect(page.locator("#lawUl")).toBeVisible();
    // Naturaleza y materia son listas desplegables que empiezan en «Todas»
    await expect(cl.locator("#lclN")).toHaveValue("");
    await expect(cl.locator("#lclM")).toHaveValue("");
    await expect(cl.locator("#lclN option").first()).toHaveText("Todas");
    await cl.locator("#lclN").selectOption("conmemorativa");
    const lista = page.locator("#lawList");
    await expect(lista.locator("details[data-li]")).toHaveCount(1);
    await expect(lista.locator(".ltags")).toContainText("Conmemorativa");
    // El nombre sale del título oficial (lo que va entre comillas); al abrirla ya no hay recuadro de clasificación
    await expect(lista.locator(".lnm")).toHaveText("Dia de la Mujer en la Aviación");
    await lista.locator("details[data-li] summary").click();
    // Los botones de la propia ley; cada votación trae los suyos y llega después
    await expect(lista.locator(".lbody > .ltop > .docb")).toBeVisible();
    await expect(lista.locator(".lcla")).toHaveCount(0);
    await cl.locator("#lclN").selectOption("");
    await expect(lista.locator("details[data-li]")).toHaveCount(3);
    await cl.locator("button[data-lchow]").click();
    await expect(cl.locator("#lclHow")).toBeVisible();
    await expect(cl.locator("#lclHow")).toContainText("Código Penal");
  });

  test("La búsqueda del encabezado encuentra una ley por su número y la abre", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    await page.fill("#bqQ", "Ley 2-2025");
    const p = page.locator("#bqP");
    await expect(p.locator(".bq-g h3").first()).toContainText("Leyes");
    await expect(p.locator(".bq-m")).toHaveCount(1);
    await expect(p.locator(".bq-m")).toContainText("P. de la C. 268");
    await page.keyboard.press("Enter");
    await expect(page.locator("#lawList details[data-li][open]")).toContainText("P. de la C. 268");
    // Por número de medida también
    await page.fill("#bqQ", "p de la c 268");
    await expect(p.locator(".bq-m")).toHaveCount(1);
  });

  test("La búsqueda encuentra una medida y una orden ejecutiva en la base", async ({ page, errores }) => {
    await abrir(page, "#gobierno");
    const p = page.locator("#bqP");
    await page.fill("#bqQ", "licencias post-parto");
    const m = p.locator(".bq-m", { hasText: "P. del S. 1050" });
    await expect(m).toContainText("En comisión");
    await m.click();
    // Abre la ficha de su primer autor en «Medidas presentadas», filtrada por su número
    await expect(ficha(page)).toContainText("Roxanna I. Soto Aguilú");
    await expect(ficha(page).locator("#senFlQ")).toHaveValue("P. del S. 1050");
    await expect(ficha(page).locator("#senFlL li")).toHaveCount(1);
    await page.locator("[data-senx]").click();
    await page.fill("#bqQ", "congelacion de precios");
    await expect(p.locator(".bq-g h3").last()).toContainText("Leyes");
    const o = p.locator(".bq-m", { hasText: "OE-2026-056" });
    await expect(o).toContainText("Orden ejecutiva");
    await o.click();
    await expect(ficha(page)).toContainText("Jenniffer");
  });

  test("Votación sin votos individuales legibles", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    await page.fill("#lawQ", "3-2025");
    await page.locator("#lawList details[data-li] summary").click();
    const votos = page.locator("#lawList details[data-li] .lvote");
    await expect(votos).toHaveCount(2);
    await expect(votos.nth(1)).toContainText("52 legisladores");
  });

  test("Conversación de una ley: el globo sale siempre y el número solo si hay comentarios", async ({ page, errores }) => {
    const id = (ley) => leyesFijas().find((l) => l.law_number === ley).id;
    let comentarios = 3;
    await page.route(/\/rest\/v1\/topic_feed\?/, (r) => r.fulfill({ json: [{ id: 1, comments: comentarios }, { id: 2, comments: 1 }] }));
    await page.route(/\/rest\/v1\/topic_links\?/, (r) => r.fulfill({ json: [1, 2, 9].map((t) => ({ topic_id: t, measure_id: id("2-2025"), order_id: null })) }));
    await abrir(page, "#gobierno/leyes");
    const globo = (ley) => page.locator(`#lawList [data-btlaw="${id(ley)}"]`);
    // Dos temas la citan (3 + 1 comentarios); el tercero no tiene ninguno visible
    await page.fill("#lawQ", "2-2025");
    await page.locator("#lawList details[data-li] summary").first().click();
    await expect(globo("2-2025").locator("svg")).toBeVisible();
    await expect(globo("2-2025")).toHaveText("4");
    await expect(globo("2-2025")).toHaveAccessibleName("Conversaciones en El Batey: 4 comentarios");
    // Al volver de El Batey el número se pone al día
    comentarios = 4;
    await globo("2-2025").click();
    await expect(page.locator("body")).toHaveAttribute("data-tab", "batey");
    await page.locator('.tabbar [data-tab="gov"]').click();
    await expect(globo("2-2025")).toHaveText("5");
    await page.fill("#lawQ", "3-2025");
    await page.locator("#lawList details[data-li] summary").first().click();
    await expect(globo("3-2025").locator("svg")).toBeVisible();
    await expect(globo("3-2025")).toHaveText("");
    await expect(globo("3-2025")).toHaveAccessibleName("Conversaciones en El Batey");
  });

  test("Visor de la ley (PDF.js)", async ({ page, errores }) => {
    await abrir(page, "#gobierno/leyes");
    await page.fill("#lawQ", "2-2025");
    await page.locator("#lawList details[data-li] summary").click();
    await page.locator("#lawList details[data-li] .docb [data-docv]").first().click();
    const visor = page.locator(".docv");
    await expect(visor).toBeVisible();
    await expect(visor.locator("h3")).toContainText("Ley 2-2025");
    // Las opciones del documento viven aquí; la tarjeta de la ley solo lo abre
    await expect(visor.locator(".docv-h a[download]")).toBeVisible();
    await expect(visor.locator(".docv-h .docb a")).toHaveText(["Descargar", /Original/, /Ficha en SUTRA/]);
    await expect(page.locator("#lawList details[data-li] .docb a")).toHaveCount(0);
    await expect(visor.locator("canvas").first()).toBeVisible();
    await expect(visor.locator(".docv-msg")).toHaveCount(0);
    // El encabezado se esconde al bajar y vuelve al tercer paso de rueda hacia arriba, sin llegar al principio
    const cabeza = visor.locator(".docv-h"), hoja = visor.locator(".docv-p");
    const mover = async (dy) => { for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, dy / 10); await page.waitForTimeout(30); } };
    await expect(cabeza).toBeInViewport();
    await hoja.locator(".docv-pg").last().evaluate((e) => { e.style.marginBottom = "1500px"; }); // el PDF de prueba tiene una sola página
    await hoja.hover();
    await mover(700);
    await expect(cabeza).not.toBeInViewport();
    for (let i = 0; i < 2; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(400); }
    await expect(cabeza).not.toBeInViewport();
    await page.mouse.wheel(0, -100);
    await expect(cabeza).toBeInViewport({ ratio: 1 });
    expect(await hoja.evaluate((e) => e.scrollTop)).toBeGreaterThan(200);
    await visor.locator("[data-docx]").click();
    await expect(visor).toHaveCount(0);
  });
});

test.describe("Votaciones de un senador", () => {
  test("Ficha con sus votaciones finales", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado/2025/thomas-rivera-schatz");
    await expect(ficha(page)).toContainText("Thomas Rivera Schatz");
    // Las tres leyes de la copia fija pasaron por el Senado
    await expect(ficha(page).locator("#senList")).toContainText("2-2025");
    await expect(ficha(page).locator("#senList")).toContainText("4-2025");
    await expect(ficha(page)).not.toContainText("No se pudieron cargar las votaciones");
  });
});

test.describe("Calendario", () => {
  test("Calendario del Senado y de la Cámara", async ({ page, errores }) => {
    for (const [cuerpo, pestana] of [["senate", "senado"], ["house", "camara"]]) {
      await abrir(page, "#gobierno/" + pestana);
      await expect(page.locator("#gtfull .hx")).toHaveAttribute("aria-label", cuerpo === "senate" ? /Senado/ : /Cámara/);
      await page.locator('[data-hxview="cal"]').click();
      await expect(page.locator('[data-hxview="cal"]')).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".calev").first()).toBeVisible();
      await expect(page.getByText("No se pudo cargar el calendario")).toHaveCount(0);
    }
  });

  test("Calendario de mes: hoy, un día escogido y un mes anterior", async ({ page, errores }) => {
    await abrir(page, "#gobierno/senado");
    await page.locator('[data-hxview="cal"]').click();
    const mes = page.locator(".calhd h4"), dia = page.locator(".calsel h4"), d = (f) => page.locator(`.cald[data-cald="${f}"]`);
    await expect(mes).toHaveText("diciembre de 2026");
    await expect(dia).toContainText("Hoy, martes, 1 de diciembre");
    await expect(d("2026-12-01")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".cald")).toHaveCount(31);
    await expect(page.locator(".calto")).toHaveCount(0);
    // un día con una vista pública y uno futuro sin nada, que avisa y ofrece lo próximo
    await d("2026-12-07").click();
    await expect(page.locator(".calsel .calev")).toHaveCount(1);
    await expect(d("2026-12-07").locator(".k-v")).toHaveCount(1);
    await d("2026-12-20").click();
    await expect(page.locator(".calsel")).toContainText("todavía puede tener actividad");
    await page.locator(".calnx").click();
    await expect(dia).toContainText("Mañana, miércoles, 2 de diciembre");
    // el mes anterior se pide a la base y abre en su primer día con actividad
    await page.locator('[data-calm="-1"]').click();
    await expect(mes).toHaveText("noviembre de 2026");
    await expect(dia).toContainText("11 de noviembre");
    await expect(d("2026-11-11").locator(".k-s")).toHaveCount(1);
    await expect(page.locator(".calsel .caldocs button")).toHaveCount(5);
    await page.locator(".calto").click();
    await expect(mes).toHaveText("diciembre de 2026");
    await page.locator('[data-calm="1"]').click();
    await expect(page.locator('[data-calm="1"]')).toBeDisabled();
  });

  test("Un mes que no carga lo dice y se puede volver a intentar", async ({ page, errores }) => {
    let falla = true;
    await page.route("**/rest/v1/legislative_events*lt.*", (r) => falla ? r.fulfill({ status: 503, body: "{}" }) : r.fallback());
    await abrir(page, "#gobierno/camara");
    await page.locator('[data-hxview="cal"]').click();
    await page.locator('[data-calm="-1"]').click();
    await expect(page.locator(".calsel")).toContainText("No se pudo cargar el calendario");
    falla = false;
    await page.locator(".calto").click();
    await page.locator('[data-calm="-1"]').click();
    await expect(page.locator(".calsel .calev").first()).toBeVisible();
  });
});

test.describe("Pestañas Senado y Cámara", () => {
  test("Ficha del cuerpo con el estado de la sesión, sin encabezado, «Mapa» ni buscador", async ({ page, errores }) => {
    for (const pestana of ["senado", "camara"]) {
      await abrir(page, "#gobierno/" + pestana);
      const f = page.locator("#gtfull .hx");
      await expect(f.locator(".hx-h .insess")).toBeVisible();
      await expect(f.locator(".hx-h .insess")).not.toHaveText(/Calendario…|Sin calendario/);
      await expect(f.locator(".hx-h h3, .hx-h .eyebrow")).toHaveCount(0);
      await expect(f.locator('[data-hxview="map"]')).toHaveCount(0);
      await expect(f.locator("#hxq")).toHaveCount(0);
      await expect(f.locator('[data-hxview="cal"]')).toBeVisible();
      if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${pestana}-${test.info().project.name}.png` });
    }
  });
});


test.describe("Lo más reciente", () => {
  const items = [
    { f: "2026-12-01", t: "ley", n: "Ley 2-2025", d: "Título de prueba", ley: "2-2025", u: "https://sutra.oslpr.org/x" },
    { f: "2026-12-01", t: "oe", n: "OE-2026-001", d: "Orden de prueba", gov: "gonzalez", u: "https://docs.pr.gov/x.pdf" },
    { f: "2026-11-30", t: "rg", n: "Reglamento 9827", d: "Reglamento de prueba", q: "9827", u: "https://example.org/x.pdf" },
    { f: "2026-11-30", t: "cal", ch: "senate", k: "Vista", n: "Evento", u: "https://senado.pr.gov/calendariolegislativo?id=733" }
  ];

  test("Próximo en el calendario: solo lo esencial, y tocar un día lo abre en el calendario", async ({ page, errores }) => {
    const ev = (f, ch, h, k) => ({ f, h, t: "cal", ch, k, n: "P. del S. 1", d: "Comisión de prueba", u: "https://senado.pr.gov/x" + h });
    await page.route("**/data/novedades.json", (ruta) => ruta.fulfill({ json: { items: [
      ev("2026-12-07", "senate", "13:00", "Sesión Ordinaria"), ...["09:00", "10:00", "11:00", "13:30", "15:00", "16:00"].map((h) => ev("2026-12-04", "house", h, "Vista Pública"))
    ] } }));
    await abrir(page, "#gobierno");
    const b = page.locator(".nov-up .nov-ue");
    await expect(b).toHaveCount(2);
    await expect(b.nth(0).locator(".nov-ul")).toHaveCount(4);
    await expect(b.nth(0)).toContainText("+2 más");
    await expect(b.nth(0)).toContainText("1:30 pm");
    await expect(b.nth(1).locator(".nov-ul")).toHaveText("Sesión Ordinaria1:00 pm");
    await expect(page.locator(".nov-up")).not.toContainText("Comisión de prueba");
    await expect(page.locator(".nov-up a, .nov-up .nov-link")).toHaveCount(0);
    await b.nth(0).click();
    await expect(page.locator('[data-hxview="cal"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#gtfull .hx")).toHaveAttribute("aria-label", /Cámara/);
    await expect(page.locator(".calsel h4")).toContainText("viernes, 4 de diciembre");
    await expect(page.locator(".calsel .calev").first()).toBeInViewport();
    await expect(page.locator(".calsel .calt").first()).toHaveText(/^\d{1,2}:\d\d [ap]m$/);
  });

  test("Cada noticia se abre debajo de su tarjeta, una a la vez, sin salir de Resumen", async ({ page, errores }) => {
    await page.route("**/data/novedades.json", (ruta) => ruta.fulfill({ json: { items } }));
    await abrir(page, "#gobierno");
    const nov = page.locator("#novedades"), una = (t) => nov.locator(".nov-e-" + t);
    // Ley: lo mismo que en la pestaña Leyes, con su autoría y sus tres votaciones
    await una("ley").locator("[data-novi]").click();
    await expect(una("ley").locator(".lvote")).toHaveCount(3);
    await expect(una("ley").locator(".nov-x")).toContainText("P. de la C. 268");
    await expect(una("ley").locator("[data-novi]")).toHaveAttribute("aria-expanded", "true");
    // Al abrir otra se cierra la anterior
    await una("rg").locator("[data-novi]").click();
    await expect(una("rg").locator(".regl li")).toHaveCount(1);
    await expect(nov.locator(".nov-e.open")).toHaveCount(1);
    await una("cal").locator("[data-novi]").click();
    await expect(una("cal").locator(".calev")).toBeVisible();
    // Orden: ya abierta, como en Gobernación (estado, nombre y lo que hace), sin repetir el número ni el título de la tarjeta
    await una("oe").locator("[data-novi]").click();
    await expect(una("oe").locator(".nov-x .lnm")).toContainText("Para disponer medidas transitorias");
    await expect(una("oe").locator(".nov-x .gf-tag")).toHaveText("Activa");
    await expect(una("oe").locator(".nov-x .lwh > b")).toBeHidden();
    await expect(una("oe").locator(".nov-x .docb")).toBeVisible();
    // Descargar y el original están en el visor, no en la tarjeta (pedido del dueño, 26 dic. 2026)
    await expect(una("oe").locator(".nov-x .docb a")).toHaveCount(0);
    // Tocarla otra vez la cierra; en todo momento se sigue en Resumen
    await una("oe").locator("[data-novi]").click();
    await expect(nov.locator(".nov-e.open")).toHaveCount(0);
    await expect(page).toHaveURL(/#gobierno$/);
    await expect(page.locator('[data-gtab="res"]')).toHaveAttribute("aria-selected", "true");
    // Lo abierto sigue abierto al volver de otra pestaña; un autor abre su ficha encima y al volver todo está igual
    await una("ley").locator("[data-novi]").click();
    await page.locator('[data-gtab="ley"]').click();
    await page.locator('[data-gtab="res"]').click();
    await expect(una("ley").locator(".lvote")).toHaveCount(3);
    await una("ley").locator(".lvd > summary").click();
    await una("ley").locator(".lvote .vgrp summary").first().click();
    await una("ley").locator("[data-lawleg]").first().click();
    await expect(page.locator(".sen:not([hidden])")).toBeVisible();
    await page.goBack();
    await expect(una("ley").locator(".lvote")).toHaveCount(3);
  });

  test("Una orden que la base no entrega: lo dice y deja el documento oficial", async ({ page, errores }) => {
    await page.route("**/data/novedades.json", (ruta) => ruta.fulfill({ json: { items: [{ ...items[1], gov: "rossello" }] } }));
    await abrir(page, "#gobierno");
    const oe = page.locator("#novedades .nov-e-oe");
    await oe.locator("[data-novi]").click();
    await expect(oe.locator(".nov-x")).toContainText("No se pudo cargar");
    await expect(oe.locator(".nov-x a")).toHaveAttribute("href", "https://docs.pr.gov/x.pdf");
  });
});

// El repertorio no baja las ~6,000 páginas de medidas en SUTRA hasta que hacen falta (29 dic. 2026)
test.describe("Fuentes: medidas de SUTRA", () => {
  const med = (n) => ({ id: "cita-m" + n, title: `P. del S. ${n} en SUTRA`, category: "Fuente citada", product_type: "Página web", agency_id: "osl", url: "https://sutra.oslpr.org/medidas/" + n, external_urls: [], placement: "archive", files_on_site: 0, origin: "citada", cited_in: ["gobierno/legisladores"], sources: null });
  const MED = Array.from({ length: 2050 }, (_, i) => med(i + 1));
  const otra = { ...med(0), id: "informe-x", title: "Informe de prueba", url: "https://www.oslpr.org/informe" };
  // Responde como Supabase: a lo sumo 1,000 filas y el total en Content-Range. Devuelve los pedidos de medidas.
  async function base(page) {
    const pedidos = [];
    await page.route(/\/rest\/v1\/source_(agencies|products|releases|files)\?/, (r) => {
      const u = new URL(r.request().url()), q = (k) => u.searchParams.get(k) || "", t = u.pathname.split("/").pop();
      const esMed = q("url").startsWith("like.");
      const F = t === "source_agencies" ? [{ id: "osl", name: "Oficina de Servicios Legislativos", kind: "pr", org_node: null, relation: "propia", note: null }] : t !== "source_products" ? [] : esMed ? MED : [otra];
      if (esMed && q("limit") !== "1") pedidos.push(+q("offset"));
      const o = +q("offset"), n = Math.min(1000, +q("limit") || 1000);
      return r.fulfill({ json: F.slice(o, o + n), headers: { "Content-Range": `${o}-${o}/${F.length}`, "Access-Control-Expose-Headers": "Content-Range", "Access-Control-Allow-Origin": "*" } });
    });
    return pedidos;
  }

  test("Se cuentan sin bajarlas y salen todas al abrir su sección", async ({ page, errores }) => {
    const pedidos = await base(page);
    await abrir(page, "#estructura/fuentes/entidad/osl");
    const a = page.locator('.fu-in[data-k="e/osl"]');
    await expect(page.locator('[data-fuag="osl"] small')).toHaveText("2,050 medidas · 1 fuente");
    await expect(a.locator("details[data-fumed] summary")).toContainText("2,050");
    expect(pedidos).toEqual([]);
    await a.locator("details[data-fumed] summary").click();
    await expect(a.locator("details[open] .fu-row")).toHaveCount(20);
    await expect(a.locator("details[open] summary")).toContainText("2,050");
    await expect(page.locator('[data-fuag="osl"] small')).toHaveText("2,050 medidas · 1 fuente");
    expect(pedidos.sort((x, y) => x - y)).toEqual([0, 1000, 2000]);
  });

  // Con la base lenta, todo falla una vez (500): se intenta de nuevo antes de pasar al respaldo JSON
  test("Un fallo pasajero de la base no deja la lista del respaldo", async ({ page, errores }) => {
    await base(page);
    const vistos = new Set();
    let respaldo = 0;
    await page.route(/\/rest\/v1\/source_(agencies|products|releases)\?/, (r) => {
      const u = r.request().url();
      if (vistos.has(u)) return r.fallback();
      vistos.add(u);
      return r.fulfill({ status: 500, body: "{}", headers: { "Access-Control-Allow-Origin": "*" } });
    });
    await page.route("**/data/fuentes/repertorio-fuentes.json", (r) => { respaldo++; return r.continue(); });
    await abrir(page, "#estructura/fuentes?cita=informe-x");
    await expect(page.locator('[data-fuo="informe-x"]')).toBeVisible();
    expect(vistos.size).toBe(4);
    expect(respaldo).toBe(0);
  });

  test("Un enlace directo a una medida y el buscador las encuentran", async ({ page, errores }) => {
    await base(page);
    await abrir(page, "#estructura/fuentes/cita-m2049");
    await expect(page.locator('#fuentes [data-fuo="cita-m2049"]')).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator('.fu-ficha[data-fp="cita-m2049"]')).toBeInViewport();
    await page.goto("about:blank");
    await abrir(page, "#estructura/fuentes?cita=gobierno/legisladores");
    await expect(page.locator("#fuentes .fu-row").first()).toBeVisible();
    await expect(page.locator("#fuL2 .fu-gr small")).toContainText("2,051");
    await page.goto("about:blank");
    await abrir(page, "#estructura/fuentes");
    await page.locator("#fuQh").fill("P. del S. 1777");
    await expect(page.locator('#fuentes [data-fuo="cita-m1777"]')).toBeVisible();
  });
});
