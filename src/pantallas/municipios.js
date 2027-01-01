  // Pestaña Municipios de Gobierno y pantalla propia de cada municipio (pedidos del dueño, 30 dic. 2026).
  // Pestaña (#gobierno/municipios): el mismo mapa de Resumen (mapa-electoral.js, ELEC.mode «mun»: arrastrar, acercar,
  // escoger) en colores suaves de partido, o la lista de los 78, y debajo las alcaldías que cambiaron. Escoger un municipio
  // no abre nada: su nombre sale subrayado, como enlace, y ese enlace (MUN.link) abre la pantalla.
  // Municipio (#gobierno/municipios/<municipio>[/presupuesto|representantes|auditorias]): vive dentro de la pestaña (dueño,
  // 31 dic. 2026), con el encabezado, las pestañas y el cuatrienio en su sitio; se dibuja en #elec mientras ELEC.muni tenga
  // un municipio, y «‹» deja el mapa como estaba.
  // Cifras: data/fuentes/municipios-ogp.json (scripts/ogp_municipios.py), municipios-datos.json y municipios/<municipio>.json
  // (scripts/ogp_municipales_lectura.py), cada una con su página y su lugar en el documento.
  var MUN = (function () {
    Object.assign(UI.es, { muPick: "Cambiar de municipio", muSecs: "Secciones del municipio", mu_res: "Resumen", mu_pre: "Presupuesto", mu_rep: "Representantes", mu_aud: "Auditorías",
      muView: "Cómo ver los municipios", muMap: "Mapa", muList: "Lista", muFind: "Buscar municipio o alcalde", muNoHit: "Ningún municipio coincide.", muChg: "Alcaldías que cambiaron desde la elección de 2024", muTap: "Toque un municipio para ver su alcalde, sus legisladores y su presupuesto.",
      muOpen: "Abrir la pantalla de {m}", muPop: "{n} habitantes (Censo 2020)", muBud: "Presupuesto 2025–26", muPer: "por habitante", muPerC: "Presupuesto aprobado 2025–26 ÷ habitantes del Censo de 2020.", muPopL: "Habitantes, Censo 2020", muDebt: "deuda pública, al 28 de febrero de 2025", muDebtNo: "La tabla de deuda trae un guion en este municipio.",
      muGoBud: "Ver el presupuesto", muGoBudS: "Por departamento, en qué se usa y de dónde sale", muGoRep: "Quién representa a {m}", muGoRepS: "Alcaldía, Senado y Cámara", muGoAud: "Auditorías del Contralor", muGoAudS: "Informes publicados sobre el municipio",
      muBudH: "Presupuesto aprobado, 2025–26", muBudN: "Fondo General: lo que el municipio planificó gastar, no lo que gastó. No incluye los fondos federales ni otros fondos especiales.", muSix: "Seis años", muSixN: "Fondo General aprobado cada año, en millones de dólares, sin ajustar por inflación. Toque una cifra para ver su documento.",
      muUse: "En qué se usa", muSrc: "De dónde sale", muSrcN: "Ingresos que el municipio estimó para ese año.", muT_sueldos: "Sueldos", muT_beneficios: "Beneficios marginales", muT_asistencia: "Asistencia social", muT_capital: "Mejoras capitales", muT_resto: "Todo lo demás",
      muT_8101: "Patentes municipales", muT_prop: "Contribución sobre la propiedad", muT_8231: "Contribución sobre la propiedad exonerada", muT_8404: "Otros ingresos intergubernamentales", muT_8410: "Compensaciones estatales", muT_8507: "Desperdicios sólidos", muT_8103: "Impuesto municipal sobre ventas", muT_8402: "Compensación de la AEE", muT_otros: "Otros ingresos",
      muRestC: "Presupuesto − sueldos − beneficios marginales − asistencia social − mejoras capitales. Es un cálculo.", muPayN: "Los sueldos salen de la tabla «Estimados de nómina» de la OGP. La tabla «Ingresos y gastos» trae otra cifra de sueldos que, en casi todos los municipios, es una suma de ingresos y no de salarios; por eso no se usa y «Todo lo demás» se calcula.",
      muN_Guayanilla: "Guayanilla: la OGP indica que en 2025–26 rige el presupuesto del año anterior, el de 2024–25.", muN_prev: "{m}: la cifra de 2024–25 que publica la OGP corresponde al año anterior.", muN_Arroyo: "Arroyo: la OGP indica que su presupuesto de 2024–25 está desbalanceado.",
      muDep: "Por departamento", muDepN: "Cada cifra sale del presupuesto que el municipio radicó en la OGP. Toque un departamento para ver sus cuentas.", muDepNR: "Cada cifra sale de la resolución de presupuesto que el municipio radicó en la OGP.", muDepAll: "Ver los {n} departamentos", muDepLess: "Ver menos", muDepC: "Suma de {n} renglones del documento. Una cuenta con un número al lado sale en varios renglones: tóquela para verlos.", muDepNo: "El desglose de este municipio no se pudo leer con certeza ni comprobar contra su total, así que no se muestra. Más abajo puede abrir el presupuesto completo.", muCta: "Cuenta {c}",
      muFull: "Presupuesto completo de cada año", muFullN: "El documento que el municipio radicó en la OGP.", muFullB: "{p} páginas · {mb} MB", muDebtH: "Deuda, nueve años", muDebtN: "En millones de dólares, según la tabla que la OGP publica cada año. Toque una cifra para ver su documento.",
      muEmp: "empleados, julio de 2025", muEmpNo: "La tabla de empleados no trae el dato de este municipio.", muPol: "policías municipales presupuestados, 2025–26", muPolNo: "La OGP no pudo determinar cuántos policías hay: están en otros fondos.", muSue: "sueldo mensual de la alcaldía, 2025–26",
      muSueNo: "sueldo de la alcaldía: la tabla de la OGP no trae la cantidad", muD_empleados: "OGP y Contralor: empleados municipales, julio de 2025", muD_policias: "OGP: policías municipales, 2025–26", muD_sueldo: "OGP: sueldo de alcaldes y alcaldesas, 2025–26", muD_deudaY: "OGP: deuda pública municipal, {y}", muD_full: "Presupuesto de {m}, {y}",
      muSwPre: "Del municipio", muSwFed: "Federal", muSw: "Qué dinero ver", muGoFed: "Dinero federal", muGoFedS: "Seguro Social, veteranos, becas y reconstrucción",
      muFedH: "Dinero federal, {y}", muFedN: "Lo que el gobierno federal comprometió para usarse en {m} entre el 1 de octubre de {a} y el 30 de septiembre de {y}. Incluye el Seguro Social y otros pagos directos, además de ayudas y contratos; no es dinero del gobierno municipal.", muFedPer: "por habitante",
      muFedMed: "USAspending registra el Medicare de toda la isla en San Juan y Guaynabo, así que esta cantidad incluye pagos por residentes de otros municipios.", muFedNoMed: "No incluye Medicare: USAspending registra el de toda la isla en San Juan y Guaynabo.", muFedIsl: "Otros ${v} millones para Puerto Rico no se asignan a ningún municipio.",
      muFedC: "Obligaciones federales con {m} como lugar donde se usa el dinero (código {f}), año fiscal federal {y}. No incluye préstamos. Datos consultados el {d}.", muFedF: "Fuente", muFedLbl: "USAspending.gov, Departamento del Tesoro", muFemaLbl: "OpenFEMA, Asistencia Pública", muFedTip: "De dónde sale esta cifra",
      muF_ayudas: "Ayudas a gobiernos y entidades", muF_pagos: "Pagos directos (Seguro Social, veteranos, becas…)", muF_contratos: "Contratos", muF_otros: "Otras ayudas",
      muFedTen: "Diez años", muFedTenN: "En millones de dólares, sin ajustar por inflación. Años fiscales federales.", muFedPro: "Programas principales", muFedProN: "Los nombres en inglés son los oficiales del programa.", muFedAll: "Ver los {n} programas", muFedCon: "Contratos con el gobierno federal", muFedPC: "Programa federal {c}: {t}.", muFedConC: "Total de contratos; USAspending no los reparte por programa de ayuda.",
      muFem: "Reconstrucción con FEMA", muFemN: "Parte federal aprobada para {p} proyectos de {m} desde 2001: carreteras, edificios, parques y otros daños. Es una cuenta aparte y no se suma a la de arriba. Los proyectos que FEMA registra para toda la isla no están aquí.", muFemD: "Por desastre", muFemT: "Los {n} proyectos más grandes", muFemTN: "Nombres tal como los escribe FEMA.", muFemP: "{n} proyectos", muFemP1: "1 proyecto", muFemC: "Parte federal obligada de los proyectos de Asistencia Pública con {m} como municipio. Datos consultados el {d}. FEMA advierte que no responde por el análisis que otros hagan de sus datos.",
      muWait: "Cargando el presupuesto…", muFail: "El presupuesto no cargó. Vuelva a intentarlo más tarde.", muP: "Página {p}", muPg: "Ver en el PDF oficial de la OGP (página {p})", muD: "OGP: presupuestos municipales aprobados, {y}", muD_deuda: "OGP: deuda pública municipal, 2025–26", muD_nomina: "OGP: estimados de nómina municipal, 2025–26", muD_iyg: "OGP: ingresos y gastos municipales, 2025–26" });
    Object.assign(UI.en, { muPick: "Change municipality", muSecs: "Municipality sections", mu_res: "Overview", mu_pre: "Budget", mu_rep: "Representatives", mu_aud: "Audits",
      muView: "How to view the municipalities", muMap: "Map", muList: "List", muFind: "Find a municipality or mayor", muNoHit: "No municipality matches.", muChg: "Mayors who changed since the 2024 election", muTap: "Tap a municipality to see its mayor, legislators and budget.",
      muOpen: "Open the {m} screen", muPop: "{n} residents (2020 Census)", muBud: "2025–26 budget", muPer: "per resident", muPerC: "Approved 2025–26 budget ÷ residents in the 2020 Census.", muPopL: "Residents, 2020 Census", muDebt: "public debt, as of February 28, 2025", muDebtNo: "The debt table shows a dash for this municipality.",
      muGoBud: "See the budget", muGoBudS: "What it is used for and where it comes from", muGoRep: "Who represents {m}", muGoRepS: "Mayor, Senate and House", muGoAud: "Comptroller audits", muGoAudS: "Published reports on the municipality",
      muBudH: "Approved budget, 2025–26", muBudN: "General Fund: what the municipality planned to spend, not what it spent. It does not include federal or other special funds.", muSix: "Six years", muSixN: "General Fund approved each year, in millions of dollars, not adjusted for inflation. Tap a figure to see its document.",
      muUse: "What it is used for", muSrc: "Where it comes from", muSrcN: "Revenue the municipality estimated for that year.", muT_sueldos: "Salaries", muT_beneficios: "Fringe benefits", muT_asistencia: "Social assistance", muT_capital: "Capital improvements", muT_resto: "Everything else",
      muT_8101: "Municipal license taxes", muT_prop: "Property tax", muT_8231: "Exonerated property tax", muT_8404: "Other intergovernmental revenue", muT_8410: "State compensation", muT_8507: "Solid waste", muT_8103: "Municipal sales tax", muT_8402: "PREPA compensation", muT_otros: "Other revenue",
      muRestC: "Budget − salaries − fringe benefits − social assistance − capital improvements. It is a calculation.", muPayN: "Salaries come from OGP's “payroll estimates” table. The “revenue and expenses” table shows a different salary figure that, in almost every municipality, is a sum of revenues and not of salaries; it is not used, and “Everything else” is calculated.",
      muN_Guayanilla: "Guayanilla: OGP states that the previous year's budget, 2024–25, is in force in 2025–26.", muN_prev: "{m}: the 2024–25 figure OGP publishes is from the previous year.", muN_Arroyo: "Arroyo: OGP states that its 2024–25 budget is unbalanced.",
      muDep: "By department", muDepN: "Every figure comes from the budget the municipality filed with OGP. Tap a department to see its accounts.", muDepNR: "Every figure comes from the budget resolution the municipality filed with OGP.", muDepAll: "See all {n} departments", muDepLess: "See fewer", muDepC: "Sum of {n} lines in the document. An account with a number beside it appears on several lines: tap it to see them.", muDepNo: "This municipality's breakdown could not be read with certainty or checked against its total, so it is not shown. You can open the full budget below.", muCta: "Account {c}",
      muFull: "Full budget for each year", muFullN: "The document the municipality filed with OGP.", muFullB: "{p} pages · {mb} MB", muDebtH: "Debt, nine years", muDebtN: "In millions of dollars, from the table OGP publishes each year. Tap a figure to see its document.",
      muEmp: "employees, July 2025", muEmpNo: "The employee table has no figure for this municipality.", muPol: "budgeted municipal police officers, 2025–26", muPolNo: "OGP could not determine how many officers there are: they are paid from other funds.", muSue: "mayor's monthly salary, 2025–26",
      muSueNo: "mayor's salary: the OGP table does not give the amount", muD_empleados: "OGP and Comptroller: municipal employees, July 2025", muD_policias: "OGP: municipal police, 2025–26", muD_sueldo: "OGP: mayors' salaries, 2025–26", muD_deudaY: "OGP: municipal public debt, {y}", muD_full: "{m} budget, {y}",
      muSwPre: "Municipal", muSwFed: "Federal", muSw: "Which money to see", muGoFed: "Federal money", muGoFedS: "Social Security, veterans, student aid and rebuilding",
      muFedH: "Federal money, {y}", muFedN: "What the federal government committed for use in {m} between October 1, {a} and September 30, {y}. It includes Social Security and other direct payments, plus grants and contracts; it is not the municipal government's money.", muFedPer: "per resident",
      muFedMed: "USAspending records Medicare for the whole island in San Juan and Guaynabo, so this amount includes payments for residents of other municipalities.", muFedNoMed: "Medicare is not included: USAspending records the whole island's in San Juan and Guaynabo.", muFedIsl: "Another ${v} million for Puerto Rico is not assigned to any municipality.",
      muFedC: "Federal obligations with {m} as the place where the money is used (code {f}), federal fiscal year {y}. Loans are not included. Data retrieved on {d}.", muFedF: "Source", muFedLbl: "USAspending.gov, U.S. Treasury", muFemaLbl: "OpenFEMA, Public Assistance", muFedTip: "Where this figure comes from",
      muF_ayudas: "Grants to governments and organizations", muF_pagos: "Direct payments (Social Security, veterans, student aid…)", muF_contratos: "Contracts", muF_otros: "Other assistance",
      muFedTen: "Ten years", muFedTenN: "In millions of dollars, not adjusted for inflation. Federal fiscal years.", muFedPro: "Main programs", muFedProN: "Official program names, except the most common ones.", muFedAll: "See all {n} programs", muFedCon: "Contracts with the federal government", muFedPC: "Federal program {c}: {t}.", muFedConC: "Total contracts: they are not broken down by program.",
      muFem: "Rebuilding with FEMA", muFemN: "Federal share approved for {p} projects in {m} since 2001: roads, buildings, parks and other damage. This is a separate account and is not added to the one above. Projects FEMA records for the whole island are not here.", muFemD: "By disaster", muFemT: "The {n} largest projects", muFemTN: "Names as FEMA writes them.", muFemP: "{n} projects", muFemP1: "1 project", muFemC: "Obligated federal share of Public Assistance projects with {m} as the municipality. Data retrieved on {d}. FEMA does not vouch for analyses others make with its data.",
      muWait: "Loading the budget…", muFail: "The budget did not load. Try again later.", muP: "Page {p}", muPg: "View in the official OGP PDF (page {p})", muD: "OGP: approved municipal budgets, {y}", muD_deuda: "OGP: municipal public debt, 2025–26", muD_nomina: "OGP: municipal payroll estimates, 2025–26", muD_iyg: "OGP: municipal revenue and expenses, 2025–26" });
    var J = null, E = null, FD = null, FM = {}, DEP = {}, all = false, open1 = {}, fail = false, asked = false, tab = "res", saved = null, q = "";
    var SEC = { res: "", pre: "presupuesto", fed: "federal", rep: "representantes", aud: "auditorias" }, YRS = ["2021", "2022", "2023", "2024", "2025", "2026"];
    function rows() { return (D.mayors && D.mayors.rows) || {}; }
    function names() { return Object.keys(rows()).sort(function (a, b) { return a.localeCompare(b, "es"); }); }
    function slug(n) { return fold(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function idx(n) { return D.map.munis.map(function (m) { return m.n; }).indexOf(n); }
    function pop(n) { return (D.mayors.pop || {})[n]; }
    function hash() { return "#gobierno/municipios/" + slug(ELEC.muni) + (SEC[tab] ? "/" + SEC[tab] : ""); }
    function load() {
      if (asked) return; asked = true;
      fetch("data/fuentes/municipios-datos.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { E = j; if (ELEC.muni) draw(); }, function () {});
      fetch("data/fuentes/municipios-ogp.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { J = j; }, function () { fail = true; asked = false; }).then(function () { if (ELEC.muni) draw(); else elecSet(); });
    }
    // ----- Cifras: cada una abre su tabla de la OGP en la página y el renglón donde está -----
    function of(n) { return J && J.munis[n]; }
    function yl(y) { return (y - 1) + "–" + String(y).slice(2); }
    function docOf(k) {
      var m = J.docs[k], b = window.BateySupabase && BateySupabase.config && BateySupabase.config.docs, t = /^\d/.test(k) ? tt("muD", { y: yl(k) }) : tt("muD_" + k);
      return { url: b ? b + "/" + m.ruta.split("/").map(encodeURIComponent).join("/") : m.url, original: m.url, title_es: t, title_en: t, date: "", file: m.archivo, bytes: m.bytes, sha256: m.sha256 };
    }
    function r2(ruta, url) { var b = window.BateySupabase && BateySupabase.config && BateySupabase.config.docs; return b ? b + "/" + ruta.split("/").map(encodeURIComponent).join("/") : url; }
    // Dinero federal: totales de los 78 (FD) y los programas y proyectos de cada uno (FM), solo al abrir esa vista
    function loadFed(n) {
      function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
      if (FM[n] !== undefined) return; FM[n] = null;
      Promise.all([FD || get("data/fuentes/municipios-federal.json"), get("data/fuentes/municipios-federal/" + slug(n) + ".json")]).then(function (a) { FD = a[0]; FM[n] = a[1]; }, function () { delete FM[n]; FM["!" + n] = 1; }).then(function () { if (ELEC.muni === n && tab === "fed") draw(); });
    }
    // Presupuesto completo que radicó el municipio (y: año fiscal en que termina)
    function fullDoc(n, y) { var c = E.completo[n][y], t = tt("muD_full", { m: n, y: yl(+y) }); return { url: r2(c[1], c[0]), original: c[0], title_es: t, title_en: t, date: "", file: decodeURIComponent(c[0].split("/").pop()), bytes: c[2], sha256: c[3] }; }
    // Tablas por año (empleados, policías, sueldo, deuda): el ⓘ abre la celda
    function cell(t, y, n) { return E && E.t[t] && E.t[t][y] && E.t[t][y][n]; }
    function refT(t, y, n, c) { var x = cell(t, y, n), d = E.docs[t + y], l = t === "deuda" ? tt("muD_deudaY", { y: yl(+y) }) : tt("muD_" + t); return { doc: { url: r2(d.ruta, d.url), original: d.url, title_es: l, title_en: l, date: "", file: d.archivo, bytes: d.bytes, sha256: d.sha256 }, at: { page: x.p, box: x.c[c][1], row: x.row } }; }
    function loadDep(n) {
      if (DEP[n] !== undefined) return; DEP[n] = null;
      fetch("data/fuentes/municipios/" + slug(n) + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { DEP[n] = j; }, function () { delete DEP[n]; DEP["!" + n] = 1; }).then(function () { var b = document.getElementById("muDep"); if (b && ELEC.muni === n) b.innerHTML = deps(n); });
    }
    // x: la fila del municipio en la tabla k; c: la columna, cuando la tabla trae varias
    function ref(k, x, c) { return { doc: docOf(k), at: { page: x.p, box: c ? x.c[c][1] : x.box, row: x.row } }; }
    function I(k, x, c) { return srcI(ref(k, x, c), tt("muPg", { p: x.p })); }
    function usd(v) { return "$" + fmtN(v); }
    function pr(l, v) { return '<p class="mu-pr"><span>' + esc(l) + '</span><b>' + v + '</b></p>'; }
    function wait() { return '<p class="note" role="status">' + esc(tt(fail ? "muFail" : "muWait")) + '</p>'; }
    // ----- Pestaña -----
    function top() {
      var c = {}; names().forEach(function (n) { var p = rows()[n].p; c[p] = (c[p] || 0) + 1; });
      return '<div class="mu-top"><span class="mybar">' + Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).map(function (p) { return '<span><i class="sw" style="background:' + pcol(p) + '"></i>' + esc(p) + ' <b>' + c[p] + '</b></span>'; }).join("") + '</span><p class="mu-role">' + myRole() + '</p></div>' +
        '<div class="seg mu-views" role="group" aria-label="' + esc(tt("muView")) + '">' + [["map", "muMap"], ["list", "muList"]].map(function (x) { return '<button class="tab" type="button" data-muview="' + x[0] + '" aria-pressed="' + ((ELEC.mview || "map") === x[0]) + '">' + esc(tt(x[1])) + '</button>'; }).join("") + '</div>';
    }
    function below() {
      var ch = names().filter(function (n) { return rows()[n].note; });
      return '<section class="mu-list"><label class="hxq"><span>' + esc(tt("muFind")) + '</span><input type="search" class="search" id="muQ" autocomplete="off" value="' + esc(q) + '"></label><p class="note" id="muNone" role="status" hidden>' + esc(tt("muNoHit")) + '</p><ul>' + names().map(function (n) { var r = rows()[n]; return '<li data-s="' + esc(fold(n + " " + r.m + " " + r.p)) + '">' + link(n) + '<span><i class="sw" style="background:' + pcol(r.p) + '"></i>' + ALCF.link(n, esc(r.m)) + ' <small>' + esc(r.p) + '</small></span></li>'; }).join("") + '</ul></section>' +
        (ch.length ? '<section class="mu-chg"><h3>' + esc(tt("muChg")) + '</h3><ul>' + ch.map(function (n) { var r = rows()[n]; return '<li><p>' + link(n) + '</p><p><i class="sw" style="background:' + pcol(r.p) + '"></i>' + ALCF.link(n, esc(r.m)) + ' <small>' + esc(r.p) + '</small></p><p class="note">' + esc(r.note[lang] || r.note.en) + '</p></li>'; }).join("") + '</ul></section>' : '');
    }
    function find() { var f = fold(q.trim()), k = 0; Array.prototype.forEach.call(document.querySelectorAll(".mu-list li"), function (li) { li.hidden = !!f && li.dataset.s.indexOf(f) < 0; if (!li.hidden) k++; }); var e = document.getElementById("muNone"); if (e) e.hidden = k > 0; }
    // El nombre del municipio, subrayado: abre su pantalla
    function link(n) { return '<a class="mu-lnk" href="#gobierno/municipios/' + slug(n) + '" data-mun="' + esc(n) + '" title="' + esc(tt("muOpen", { m: n })) + '">' + esc(n) + '</a>'; }
    // Presupuesto del municipio escogido, en el recuadro junto al mapa de la pestaña
    // (se guarda hecho: si cambiara en cada llamada, el recuadro se volvería a dibujar bajo el dedo y se perdería el toque)
    var BR = {};
    function brief(n) { var x = of(n), k = lang + n; return x ? BR[k] || (BR[k] = '<div class="mc-sec"><h5>' + esc(tt("muBud")) + '</h5><p class="mu-br">' + usd(x["2026"].v) + I("2026", x["2026"]) + '</p></div>') : ''; }
    // ----- Pantalla -----
    function where(n) {
      var G = D.map, b = muBox(G.munis[idx(n)]), w = G.w / 2.2, h = G.h / 1.7;
      function cl(a, z) { return Math.max(0, Math.min(z, a)); }
      return '<svg class="mu-map" viewBox="' + [cl((b[0] + b[2]) / 2 - w / 2, G.w - w), cl((b[1] + b[3]) / 2 - h / 2, G.h - h), w, h].map(function (v) { return v.toFixed(1); }).join(" ") + '" role="img" aria-label="' + esc(n) + '">' + G.munis.map(function (m) { return '<path d="' + m.d + '"' + (m.n === n ? ' class="on"' : '') + '/>'; }).join("") + '</svg>';
    }
    function go(k, h, s) { return '<button type="button" data-mugo="' + k + '"><span><b>' + esc(h) + '</b><small>' + esc(s) + '</small></span><i aria-hidden="true">&#8250;</i></button>'; }
    function res(n) {
      var x = of(n), p = pop(n), s = '<h2>' + esc(tt("muBud")) + '</h2>';
      if (!x) s += wait();
      else {
        var B = x["2026"], d = x.deuda;
        s += '<p class="mu-big">' + usd(B.v) + I("2026", B) + '</p><div class="mu-kv">' + (p ? '<div><b>' + usd(Math.round(B.v / p)) + srcI({ pop: '<p>' + esc(tt("muPerC")) + '</p>' + pr(tt("muBud"), usd(B.v) + I("2026", B)) + pr(tt("muPopL"), fmtN(p) + (D.mayors.popsrc ? srcIa('data-fuo="' + citaId(D.mayors.popsrc.u) + '" data-fuu="' + esc(D.mayors.popsrc.u) + '"', D.mayors.popsrc.t || tt("muPopL")) : "")) }, tt("calcTip")) + '</b><span>' + esc(tt("muPer")) + '</span></div>' : '') +
          '<div><b>' + (d.guion ? "—" : usd(d.v)) + I("deuda", d) + '</b><span>' + esc(tt(d.guion ? "muDebtNo" : "muDebt")) + '</span></div>' + people(n) + '</div>' + notes(n, ["Guayanilla"]);
      }
      return '<div class="mu-g"><section>' + where(n) + '</section><section>' + s + '</section></div><section class="mu-rows">' + go("pre", tt("muGoBud"), tt("muGoBudS")) + go("fed", tt("muGoFed"), tt("muGoFedS")) + go("rep", tt("muGoRep", { m: n }), tt("muGoRepS")) + go("aud", tt("muGoAud"), tt("muGoAudS")) + '</section>';
    }
    // Lo que la propia tabla de la OGP advierte de un municipio
    function notes(n, only) {
      var t = n === "Guayanilla" ? tt("muN_Guayanilla") : only ? "" : n === "Arroyo" ? tt("muN_Arroyo") : n === "Mayagüez" || n === "Utuado" ? tt("muN_prev", { m: n }) : "";
      return t ? '<p class="note mu-nt">' + esc(t) + I(n === "Guayanilla" ? "2026" : "2025", of(n)[n === "Guayanilla" ? "2026" : "2025"]) + '</p>' : "";
    }
    function bars(L, tot) {
      var mx = Math.max.apply(null, L.map(function (x) { return x.v; }));
      return '<ul class="mu-bars">' + L.map(function (x) { return '<li><p><span>' + esc(tt("muT_" + x.t)) + '</span><b>' + usd(x.v) + x.i + ' <small>' + (x.v / tot * 100).toLocaleString(NL(), { maximumFractionDigits: 1 }) + '%</small></b></p><i style="width:' + Math.max(.4, x.v / mx * 100).toFixed(2) + '%"></i></li>'; }).join("") + '</ul>';
    }
    function pre(n) {
      var x = of(n); if (!x) return wait();
      var g = x.iyg, m = x.nomina, tot = x["2026"].v, mx = Math.max.apply(null, YRS.map(function (y) { return x[y].v; }));
      function col(k, t, c) { var r = k === "nomina" ? m : g; return { t: t, v: r.c[c][0], i: I(k, r, c) }; }
      function up(a, b) { return b.v - a.v; }
      var U = [col("nomina", "sueldos", "sueldos"), col("nomina", "beneficios", "beneficios"), col("iyg", "asistencia", "asistencia"), col("iyg", "capital", "capital")], sum = U.reduce(function (a, u) { return a + u.v; }, 0);
      U.sort(up).push({ t: "resto", v: tot - sum, i: srcI({ pop: '<p>' + esc(tt("muRestC")) + '</p>' + pr(tt("muBud"), usd(tot) + I("2026", x["2026"])) + U.map(function (u) { return pr(tt("muT_" + u.t), usd(u.v) + u.i); }).join("") }, tt("calcTip")) });
      var S = ["8101", "8722", "8231", "8404", "8410", "8507", "8103", "8402", "otros"].map(function (c) { return col("iyg", c === "8722" ? "prop" : c, c); }).filter(function (s) { return s.v; });
      S.sort(function (a, b) { return (a.t === "otros") - (b.t === "otros") || up(a, b); });
      return sw("pre") + '<section><h2>' + esc(tt("muBudH")) + '</h2><p class="mu-big">' + usd(tot) + I("2026", x["2026"]) + '</p><p class="note">' + esc(tt("muBudN")) + '</p></section>' +
        '<section><h2>' + esc(tt("muSix")) + '</h2><p class="note">' + esc(tt("muSixN")) + '</p><div class="mu-yr">' + YRS.map(function (y) { return '<div>' + srcN((x[y].v / 1e6).toLocaleString(NL(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }), ref(y, x[y]), tt("muD", { y: yl(y) })) + '<i style="height:' + (x[y].v / mx * 140).toFixed(1) + 'px"></i><span>' + String(y - 1).slice(2) + "–" + y.slice(2) + '</span></div>'; }).join("") + '</div>' + notes(n) + '</section>' +
        '<section id="muDep">' + deps(n) + '</section>' +
        '<div class="mu-g"><section><h2>' + esc(tt("muUse")) + '</h2>' + bars(U, tot) + '<p class="note">' + esc(tt("muPayN")) + '</p></section><section><h2>' + esc(tt("muSrc")) + '</h2><p class="note">' + esc(tt("muSrcN")) + '</p>' + bars(S, tot) + '</section></div>' + debt(n) + full(n);
    }
    function sw(k) { return '<div class="seg mu-views mu-sw" role="group" aria-label="' + esc(tt("muSw")) + '">' + [["pre", "muSwPre"], ["fed", "muSwFed"]].map(function (x) { return '<button type="button" class="tab" data-mugo="' + x[0] + '" aria-pressed="' + (x[0] === k) + '">' + esc(tt(x[1])) + '</button>'; }).join("") + '</div>'; }
    // Programas federales más comunes, con nombre en español; los demás llevan su nombre oficial
    var CF = { "96.002": "Seguro Social: retiro", "96.001": "Seguro Social: incapacidad", "96.004": "Seguro Social: sobrevivientes", "93.773": "Medicare: hospital (parte A)", "93.774": "Medicare: servicios médicos (parte B)", "93.770": "Medicare: medicinas (parte D)", "64.109": "Veteranos: compensación por incapacidad", "64.104": "Veteranos: pensión", "64.105": "Veteranos: pensión a sobrevivientes", "64.110": "Veteranos: compensación a sobrevivientes", "64.028": "Veteranos: estudios (GI Bill)", "64.117": "Veteranos: estudios de dependientes", "64.101": "Veteranos: gastos de entierro", "84.063": "Beca Pell", "84.033": "Estudio y trabajo", "84.010": "Título I: escuelas", "84.027": "Educación especial", "20.205": "Carreteras", "14.871": "Sección 8: vales de vivienda", "14.195": "Sección 8: alquiler por proyecto", "14.850": "Vivienda pública: operación", "14.872": "Vivienda pública: mejoras", "14.157": "Vivienda para personas mayores", "97.036": "FEMA: Asistencia Pública", "97.039": "FEMA: mitigación de riesgos", "10.427": "Alquiler en zonas rurales" };
    // Nombre de cada declaración de FEMA (declarationTitle); las 3xxx son declaraciones de emergencia
    var LL = ["Lluvias, inundaciones y derrumbes", "Storms, flooding and landslides"], DIS = { "4339": ["Huracán María", "Hurricane Maria"], "4336": ["Huracán Irma", "Hurricane Irma"], "3384": ["Huracán Irma, emergencia", "Hurricane Irma, emergency"], "4671": ["Huracán Fiona", "Hurricane Fiona"], "4017": ["Huracán Irene", "Hurricane Irene"], "3326": ["Huracán Irene, emergencia", "Hurricane Irene, emergency"], "4473": ["Terremotos de 2019 y 2020", "2019 and 2020 earthquakes"], "4493": ["Pandemia de COVID-19", "COVID-19 pandemic"], "4850": ["Tormenta Ernesto", "Tropical Storm Ernesto"], "1552": ["Tormenta Jeanne", "Tropical Storm Jeanne"], "1946": ["Tormenta Otto", "Tropical Storm Otto"], "3306": ["Explosión y fuego", "Explosions and fire"], "1798": ["Lluvias e inundaciones", "Storms and flooding"], "1919": ["Lluvias e inundaciones", "Storms and flooding"], "1372": LL, "1396": LL, "1501": LL, "1613": LL, "4004": LL, "4805": LL };
    function fsum(x) { return x ? Object.keys(x).reduce(function (a, k) { return k === "prestamos" ? a : a + x[k]; }, 0) : 0; }
    function sgn(v) { v = Math.round(v); return (v < 0 ? "−" : "") + usd(Math.abs(v)); }
    function fedSrc(k) { var f = k === "fema", u = (D.rulesSources.municipios || []).filter(function (x) { return x.k === (f ? "fema" : "usaspending"); })[0]; return u ? pr(tt("muFedF"), fuA(u.u, esc(tt(f ? "muFemaLbl" : "muFedLbl")))) : ""; }
    function fed(n) {
      if (!FD || !FM[n]) { if (!FM["!" + n]) loadFed(n); return sw("fed") + (FM["!" + n] ? '<p class="note">' + esc(tt("muFail")) + '</p>' : wait()); }
      var m = FM[n], y = m.anio, T = FD.t[n], x = T[y], tot = fsum(x), p = pop(n), day = fmtDate(FD.consultado);
      function why(a, more) { return srcI({ pop: '<p>' + esc(tt("muFedC", { m: n, f: m.fips, y: a, d: day })) + '</p>' + (more || "") + fedSrc() }, tt("muFedTip")); }
      function kinds(a) { return ["pagos", "ayudas", "contratos", "otros"].filter(function (k) { return T[a][k]; }).map(function (k) { return pr(tt("muF_" + k), sgn(T[a][k])); }).join(""); }
      var isl = Object.keys(FD.pr[y]).reduce(function (a, k) { return k === "prestamos" ? a : a + FD.pr[y][k][0] - FD.pr[y][k][1]; }, 0), med = m.programas.some(function (q) { return /^93\.77[034]$/.test(q[0]) && q[2] > 1e6; });
      var L = m.programas.map(function (q) { return { t: CF[q[0]] && lang === "es" ? CF[q[0]] : q[1].trim(), v: q[2], i: why(y, '<p>' + esc(tt("muFedPC", { c: q[0], t: q[1].trim() })) + '</p>') }; });
      if (x.contratos) L.push({ t: tt("muFedCon"), v: x.contratos, i: why(y, '<p>' + esc(tt("muFedConC")) + '</p>') });
      L = L.filter(function (q) { return Math.round(q.v); }).sort(function (a, b) { return b.v - a.v; });
      var Y = FD.anios, mx = Math.max.apply(null, Y.map(function (a) { return fsum(T[a]); })), S = all ? L : L.slice(0, 8);
      function list(A, top) { return '<ul class="mu-bars">' + A.map(function (q) { return '<li><p><span>' + esc(q.t) + (q.s ? ' <small>' + esc(q.s) + '</small>' : '') + '</span><b>' + sgn(q.v) + q.i + '</b></p><i style="width:' + Math.max(.4, q.v / top * 100).toFixed(2) + '%"></i></li>'; }).join("") + '</ul>'; }
      return sw("fed") + '<section><h2>' + esc(tt("muFedH", { y: y })) + '</h2><p class="mu-big">' + sgn(tot) + why(y, kinds(y)) + '</p><p class="note">' + esc(tt("muFedN", { m: n, a: y - 1, y: y })) + '</p><p class="note">' + esc(tt(med ? "muFedMed" : "muFedNoMed")) + ' ' + esc(tt("muFedIsl", { v: fmtN(Math.round(isl / 1e6)) })) + '</p></section>' +
        '<section><h2>' + esc(tt("muFedTen")) + '</h2><p class="note">' + esc(tt("muFedTenN")) + '</p><div class="mu-yr mu-yr9 mu-yr10' + (mx >= 1e10 ? ' mu-yrx' : '') + '">' + Y.map(function (a) { var v = fsum(T[a]); return '<div>' + srcN(v >= 1e9 ? fmtN(Math.round(v / 1e6)) : (v / 1e6).toLocaleString(NL(), { maximumFractionDigits: v >= 1e8 ? 0 : 1 }), { pop: '<p>' + esc(tt("muFedC", { m: n, f: m.fips, y: a, d: day })) + '</p>' + kinds(a) + fedSrc() }, tt("muFedTip")) + '<i style="height:' + (Math.max(0, v) / mx * 140).toFixed(1) + 'px"></i><span>' + a + '</span></div>'; }).join("") + '</div></section>' +
        '<section id="muFedP"><h2>' + esc(tt("muFedPro")) + '</h2><p class="note">' + esc(tt("muFedProN")) + '</p>' + list(S, L[0].v) + (L.length > 8 ? '<button type="button" class="btn sm" data-mufedall>' + esc(all ? tt("muDepLess") : tt("muFedAll", { n: L.length })) + '</button>' : '') + '</section>' + fema(n, m.fema, day, list);
    }
    function fema(n, f, day, list) {
      var s = FD.fema[n]; if (!s[0]) return "";
      function why() { return srcI({ pop: '<p>' + esc(tt("muFemC", { m: n, d: day })) + '</p>' + fedSrc("fema") }, tt("muFedTip")); }
      function dis(k) { var t = FD.desastres[k]; var l = DIS[k] ? DIS[k][lang === "es" ? 0 : 1] : t[0]; return /\b20\d\d\b/.test(l) ? l : l + ", " + t[1].slice(0, 4); }
      return '<section><h2>' + esc(tt("muFem")) + '</h2><p class="mu-big">' + sgn(s[1]) + why() + '</p><p class="note">' + esc(tt("muFemN", { p: fmtN(s[0]), m: n })) + '</p><h3>' + esc(tt("muFemD")) + '</h3>' +
        list(f.desastres.filter(function (q) { return Math.round(q[2]) > 0; }).map(function (q) { return { t: dis(q[0]), s: q[1] === 1 ? tt("muFemP1") : tt("muFemP", { n: fmtN(q[1]) }), v: q[2], i: why() }; }), f.desastres[0][2]) +
        '<details class="mu-fem"><summary>' + esc(tt("muFemT", { n: f.mayores.length })) + '</summary><p class="note">' + esc(tt("muFemTN")) + '</p>' + f.mayores.map(function (q) { return '<p class="mu-pr"><span lang="en">' + esc(q[2] || "#" + q[1]) + ' <small>' + esc(dis(q[0])) + '</small></span><b>' + sgn(q[5]) + '</b></p>'; }).join("") + '</details></section>';
    }
    // Gasto por departamento: cada departamento se abre a sus cuentas, y cada cuenta lleva a su renglón en el documento
    function deps(n) {
      var h = '<h2>' + esc(tt("muDep")) + '</h2>', d = DEP[n];
      if (!E || (!d && !DEP["!" + n] && E.sin_leer.indexOf(n) < 0)) { if (E) loadDep(n); return h + wait(); }
      if (!d) return h + '<p class="note">' + esc(tt(E.sin_leer.indexOf(n) < 0 ? "muFail" : "muDepNo")) + '</p>';
      var F = fullDoc(n, d.anio), mx = d.deps[0].v, cta = d.modo === "cuentas", L = all ? d.deps : d.deps.slice(0, 8);
      function at(l) { return srcI({ doc: F, at: { page: l[2], box: l[3] } }, tt("muPg", { p: l[2] })); }
      function bar(x) { return '<i style="width:' + Math.max(.4, x.v / mx * 100).toFixed(2) + '%"></i>'; }
      function num(x) { return usd(Math.round(x.v)); }
      function pct(x) { return ' <small>' + (x.v / d.total * 100).toLocaleString(NL(), { maximumFractionDigits: 1 }) + '%</small>'; }
      return h + '<p class="note">' + esc(tt(cta ? "muDepN" : "muDepNR")) + '</p><ul class="mu-bars mu-dep">' + L.map(function (x) {
        if (!cta) return '<li><p><span>' + esc(x.n) + '</span><b>' + num(x) + at(x.l[0]) + pct(x) + '</b></p>' + bar(x) + '</li>';
        var o = !!open1[x.c];
        return '<li><button type="button" data-mudep="' + x.c + '" aria-expanded="' + o + '"><p><span>' + esc(x.n) + '</span><b>' + num(x) + pct(x) + '</b></p>' + bar(x) + '</button>' + (o ? '<div class="mu-cta"><p class="note">' + esc(tt("muDepC", { n: x.l.length })) + '</p>' + accts(x.l, at) + '</div>' : '') + '</li>';
      }).join("") + '</ul>' + (d.deps.length > 8 ? '<button type="button" class="btn sm" data-mudepall>' + esc(all ? tt("muDepLess") : tt("muDepAll", { n: d.deps.length })) + '</button>' : '');
    }
    // Las cuentas de un departamento; la que sale en varios programas va una vez, con su suma, y se abre a sus renglones
    function accts(l, at) {
      var g = {};
      l.forEach(function (x) { (g[x[0]] = g[x[0]] || { c: x[0], v: 0, l: [] }).l.push(x); g[x[0]].v += x[1]; });
      return Object.keys(g).map(function (c) { return g[c]; }).sort(function (a, b) { return b.v - a.v; }).map(function (a) {
        var t = E.cuentas[a.c] || tt("muCta", { c: a.c }), m = function (x) { return usd(Math.round(x[1])) + at(x); };
        if (a.l.length < 2) return pr(t, m(a.l[0]));
        return '<details><summary>' + pr(t + ' (' + a.l.length + ')', usd(Math.round(a.v))) + '</summary>' + a.l.map(function (x) { return pr(tt("muP", { p: x[2] }), m(x)); }).join("") + '</details>';
      }).join("");
    }
    function debt(n) {
      var Y = E ? Object.keys(E.t.deuda || {}).filter(function (y) { return cell("deuda", y, n); }).sort() : [];
      if (Y.length < 2) return "";
      var mx = Math.max.apply(null, Y.map(function (y) { return cell("deuda", y, n).c.deuda[0]; })) || 1;
      return '<section><h2>' + esc(tt("muDebtH")) + '</h2><p class="note">' + esc(tt("muDebtN")) + '</p><div class="mu-yr mu-yr9">' + Y.map(function (y) { var v = cell("deuda", y, n).c.deuda[0]; return '<div>' + srcN((v / 1e6).toLocaleString(NL(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }), refT("deuda", y, n, "deuda"), tt("muD_deudaY", { y: yl(+y) })) + '<i style="height:' + (v / mx * 140).toFixed(1) + 'px"></i><span>' + String(y - 1).slice(2) + "–" + y.slice(2) + '</span></div>'; }).join("") + '</div></section>';
    }
    function full(n) {
      if (!E) return "";
      return '<section><h2>' + esc(tt("muFull")) + '</h2><p class="note">' + esc(tt("muFullN")) + '</p><ul class="mu-full">' + Object.keys(E.completo[n]).sort().reverse().map(function (y) { var c = E.completo[n][y]; return '<li><button type="button" data-mufull="' + y + '"><b>' + esc(yl(+y)) + '</b><small>' + esc(tt("muFullB", { p: fmtN(c[4]), mb: (c[2] / 1e6).toLocaleString(NL(), { maximumFractionDigits: 1 }) })) + '</small></button></li>'; }).join("") + '</ul></section>';
    }
    // Empleados, policías y sueldo de la alcaldía, en Resumen
    function people(n) {
      if (!E) return "";
      var e = cell("empleados", "2026", n), p = cell("policias", "2026", n), s = cell("sueldo", "2026", n);
      function box(v, i, l) { return '<div><b>' + v + i + '</b><span>' + esc(l) + '</span></div>'; }
      return (e ? box(e.c.total[0] ? fmtN(e.c.total[0]) : "—", srcI(refT("empleados", "2026", n, "total"), tt("muPg", { p: e.p })), tt(e.c.total[0] ? "muEmp" : "muEmpNo")) : box("—", E.docs.empleados2026 ? srcI({ doc: refDoc("empleados2026"), at: null }, tt("muD_empleados")) : "", tt("muEmpNo"))) +
        (p ? box(p.c.policias[0] ? fmtN(p.c.policias[0]) : "—", srcI(refT("policias", "2026", n, "policias"), tt("muPg", { p: p.p })), tt(p.c.policias[0] ? "muPol" : "muPolNo")) : "") +
        (s ? box(s.c.mensual[0] ? usd(s.c.mensual[0]) : "—", srcI(refT("sueldo", "2026", n, "mensual"), tt("muPg", { p: s.p })), tt(s.c.mensual[0] ? "muSue" : "muSueNo")) : "");
    }
    function refDoc(k) { var d = E.docs[k], l = tt("muD_" + k.replace(/\d+$/, "")); return { url: r2(d.ruta, d.url), original: d.url, title_es: l, title_en: l, date: "", file: d.archivo, bytes: d.bytes, sha256: d.sha256 }; }
    function html() {
      var n = ELEC.muni, p = pop(n);
      return '<div class="mu-scr">' + FX.path("data-muback", "alc", n) + '<div class="mu-hd"><div><h1 id="muH" tabindex="-1">' + esc(n) + '</h1>' + (p ? '<p>' + esc(tt("muPop", { n: fmtN(p) })) + '</p>' : '') + '</div><select id="muSel" aria-label="' + esc(tt("muPick")) + '">' + names().map(function (m) { return '<option' + (m === n ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join("") + '</select></div>' +
        '<nav class="gtabs mu-tabs" role="tablist" aria-label="' + esc(tt("muSecs")) + '">' + Object.keys(SEC).filter(function (k) { return k !== "fed"; }).map(function (k) { return '<button type="button" role="tab" data-mugo="' + k + '" aria-selected="' + (k === (tab === "fed" ? "pre" : tab)) + '"' + '>' + esc(tt("mu_" + k)) + '</button>'; }).join("") + '</nav>' +
        '<div id="muPane">' + (tab === "pre" ? pre(n) : tab === "fed" ? fed(n) : tab === "rep" ? '<div class="mcard mu-rep">' + muniSecs(idx(n)) + '</div>' : tab === "aud" ? AUD.slot("e:MUNICIPIO DE " + n.toLocaleUpperCase("es"), tt("afNoAud")) : res(n)) + '</div></div>';
    }
    function draw(focus) { if (FX.wait(function () { if (ELEC.muni) draw(focus); })) return; var b = document.querySelector("#elec .mu-scr"); if (!b) { renderElec(); return; } b.outerHTML = html(); if (focus) { var f = document.querySelector(focus); if (f) f.focus({ preventScroll: true }); } }
    function put(st, h) { try { history.replaceState(st, "", h || hash()); } catch (x) {} }
    // ----- Movimiento (FX): la silueta del municipio viaja del mapa a su lugar en la pantalla y el nombre se convierte en el
    // título, con las pestañas quietas; al volver, el mismo camino al revés -----
    function shape(p) {
      if (!FX.rect(p)) return;
      var c = getComputedStyle(p), b = p.getBBox(), d = FX.seed(p.getBoundingClientRect(), "");
      d.innerHTML = '<svg style="display:block;width:100%;height:100%" preserveAspectRatio="none" viewBox="' + [b.x, b.y, b.width, b.height].join(" ") + '"><path d="' + p.getAttribute("d") + '" fill="' + esc(c.fill.replace(/"/g, "'")) + '" fill-opacity="' + c.fillOpacity + '"/></svg>';
      FX.tag(d, "ph"); FX.hide(p); // viaja la copia
    }
    // El mapa y su recuadro, ya en su tamaño final: si se acomodaran a mitad del viaje, la silueta llegaría a otro lugar
    function settle() { var c = document.querySelector("#elec .emapcard"); if (c && c.getAnimations) c.getAnimations({ subtree: true }).forEach(function (a) { try { a.finish(); } catch (x) {} }); }
    // En la pestaña o en Resumen: el nombre (el que se tocó o el primero a la vista) y el municipio en el mapa
    function markTab(n, a) {
      var l = FX.rect(a) ? a : [].filter.call(document.querySelectorAll('#elec [data-mun="' + n + '"]'), FX.rect)[0];
      if (l) FX.tag(l, "name");
      shape(document.querySelector('#elec .emap path.m[data-i="' + idx(n) + '"]'));
    }
    function markScr() {
      var h = document.getElementById("muH"), b = document.querySelector("#elec .mu-scr"); if (!b) return;
      if (FX.rect(h)) FX.tag(h, "name");
      shape(b.querySelector(".mu-map .on")); FX.tag(b, "body");
    }
    function open(n, how) {
      if (!rows()[n]) return false;
      how = how || {};
      var t = how.tab || "res", h = "#gobierno/municipios/" + slug(n) + (SEC[t] ? "/" + SEC[t] : "");
      if (!how.fromHash) { try { history.pushState({ mu: 1 }, "", h); } catch (x) {} }
      function change() {
        if (!ELEC.muni) {
          var s = document.querySelector("#elec .emap"), l = document.querySelector("#elec .mu-list ul"); saved = { y: window.scrollY, ls: l && l.scrollTop, st: {}, free: s && s.__free, moved: s && s.__moved, vb: s && s.__vb };
          ["term", "gtab", "mode", "sd", "sd2", "hd", "pin"].forEach(function (k) { saved.st[k] = ELEC[k]; });
        }
        if (FX.on()) FX.quit(function () { put({ mu: 1 }, h); });
        ELEC.muni = n; open1 = {}; all = false; ELEC.gtab = "alc"; ELEC.term = "2025"; ELEC.hover = -1; tab = t;
        setTab("gov", false); renderElec(); window.scrollTo(0, 0);
        var f = document.getElementById("muH"); if (f) f.focus({ preventScroll: true });
      }
      if (how.still) change(); else FX.move("in", function () { markTab(n, how.a); }, change, markScr);
      return true;
    }
    // Al salir, el mapa vuelve como estaba: lo escogido, el acercamiento y el punto de la página. Si se llegó de otra
    // pantalla, la pestaña Municipios sale con ese municipio escogido
    function leave(g) {
      var n = ELEC.muni;
      function change() {
        var s = saved, m, l; if (!ELEC.muni) return; n = ELEC.muni; ELEC.muni = null; saved = null;
        if (!s || s.st.gtab !== g) {
          govTab(g, true); if (g === "alc") { ELEC.pin = idx(n); renderElec(); settle(); }
          window.scrollTo(0, 0); return;
        }
        Object.keys(s.st).forEach(function (k) { ELEC[k] = s.st[k]; }); renderElec();
        m = document.querySelector("#elec .emap"); l = document.querySelector("#elec .mu-list ul"); if (l && s.ls) l.scrollTop = s.ls;
        if (m && s.vb && (s.free || s.moved)) { m.__free = s.free; m.__moved = s.moved; m.__zt = null; if (m.__raf) { cancelAnimationFrame(m.__raf); m.__raf = 0; } zoomApply(m, s.vb); m.classList.toggle("zoomed", s.vb[2] < D.map.w / 1.001); var z = document.querySelector("#elec .ezout"); if (z) z.disabled = false; }
        settle();
        function back() { window.scrollTo(0, s.y); } back(); requestAnimationFrame(back);
        l = document.querySelector('#elec [data-mun="' + n + '"]'); if (l && l.offsetParent) l.focus({ preventScroll: true });
      }
      FX.move("out", markScr, change, function () { markTab(n); });
    }
    // «Municipios», en las pestañas o en el camino de arriba: vuelve al mapa de la pestaña
    function toTab() {
      if (!ELEC.muni) return false;
      if (history.state && history.state.mu && saved && saved.st.gtab === "alc") history.back();
      else { leave("alc"); put(null, "#gobierno/municipios"); }
      return true;
    }
    // Otro cuatrienio, con un municipio abierto: se sale de él
    function drop() { if (ELEC.muni) { ELEC.muni = null; saved = null; put(null, "#gobierno/municipios"); } }
    function fromHash(e) {
      var m = /^#gobierno\/municipios\/([^/]+)(?:\/([a-z]+))?$/.exec(location.hash), g;
      if (m) {
        var s = decodeURIComponent(m[1]), n = names().filter(function (x) { return slug(x) === slug(s); })[0], t = Object.keys(SEC).filter(function (k) { return k !== "res" && SEC[k] === m[2]; })[0] || "res";
        if (!n) return false;
        if (n !== ELEC.muni) open(n, { fromHash: true, tab: t, still: !e || !!ELEC.muni }); else if (t !== tab) { tab = t; draw(); }
        return true;
      }
      if (ELEC.muni && (g = gtFromHash())) leave(g);
      // «atrás» hasta otra pestaña (se llegó desde la búsqueda): Gobierno queda como estaba
      else if (ELEC.muni && saved && /^#(economia|estructura|batey)/.test(location.hash)) { var st = saved.st; ELEC.muni = null; saved = null; Object.keys(st).forEach(function (k) { ELEC[k] = st[k]; }); renderElec(); }
      return false;
    }
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", function (e) {
      if (!e.target.closest || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (e.target.closest("#elec .emap path.m")) load(); // sus cifras, listas para cuando se toque el nombre
      var a = e.target.closest("[data-mun]"); if (a) { if (open(a.dataset.mun, { a: a })) e.preventDefault(); return; }
      var v = e.target.closest("[data-muview]"); if (v) { ELEC.mview = v.dataset.muview; Array.prototype.forEach.call(document.querySelectorAll("[data-muview]"), function (b) { b.setAttribute("aria-pressed", String(b === v)); }); document.querySelector(".gt-alc").setAttribute("data-mview", ELEC.mview); return; }
      var u = e.target.closest("[data-mufull]"); if (u) { docOpen(fullDoc(ELEC.muni, u.dataset.mufull)); return; }
      if (e.target.closest("[data-mufedall]")) { all = !all; draw("[data-mufedall]"); return; }
      var k = e.target.closest("[data-mudep],[data-mudepall]");
      if (k) { var c = k.dataset.mudep; if (c) open1[c] = !open1[c]; else all = !all; var P = document.getElementById("muDep"); P.innerHTML = deps(ELEC.muni); k = P.querySelector(c ? '[data-mudep="' + c + '"]' : "[data-mudepall]"); if (k) k.focus({ preventScroll: !!c }); return; }
      var g = e.target.closest("[data-mugo]"); if (g) { var sub = g.closest(".mu-sw"); tab = g.dataset.mugo; all = false; put(history.state); draw((sub ? '.mu-sw' : '.mu-tabs') + ' [data-mugo="' + (sub || tab !== "fed" ? tab : "pre") + '"]'); if (!sub && !g.closest(".mu-tabs")) window.scrollTo(0, 0); return; }
      if (e.target.closest("[data-muback]")) { if (history.state && history.state.mu) history.back(); else toTab(); return; }
      if (e.target.closest(".mu-scr [data-figo]")) toTab();
    });
    document.addEventListener("change", function (e) { if (e.target.id === "muSel") { ELEC.muni = e.target.value; open1 = {}; all = false; put(history.state); draw("#muSel"); var b = document.querySelector("#elec .mu-scr"); if (b && b.animate && !calmNow()) b.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); } });
    document.addEventListener("input", function (e) { if (e.target.id === "muQ") { q = e.target.value; find(); } });
    return { open: open, toTab: toTab, drop: drop, html: html, top: top, below: below, find: find, link: link, brief: brief, load: load, hash: hash, fromHash: fromHash };
  })();
