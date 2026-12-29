  // Pestaña Economía (#economia; aprobada por el dueño, 28 dic. 2026): las cifras que escogen la gráfica
  // y, justo debajo, los departamentos y agencias con su presupuesto (una sola página, escogida por el dueño, 29 dic. 2026);
  // después, lo que decide la Junta de Supervisión Fiscal. La cronología completa desde 1947
  // (graficas.js) se abre desde aquí; antes estaba al fondo de Estructura. Las series salen de la base de datos
  // (economic_series y economic_values, BateySupabase.econ; respaldo data/fuentes/economia-series.json): solo fuentes
  // oficiales, y cada cifra abre su documento en el lugar exacto. El presupuesto es el de D.org (OGP; también en la base) y lo
  // de la Junta, data/junta-resumen.json (ficha-junta.js).
  var ECON = (function () {
    Object.assign(UI.es, { tabEcon: "Economía", ecChrono: "Cronología desde 1947", ecSrc: "Ver la fuente en el repertorio", ecMax: "{v} en {y}", ecPromesa: "2016: PROMESA y la Junta", ecTable: "Año", ecPick: "Escoja una cifra para ver su gráfica",
      ecS_gdp: "PIB", ecS_gnp: "PNB", ecS_act: "Actividad", ecS_unemp: "Desempleo", ecS_part: "Participación", ecS_cpi: "Inflación", ecS_medinc: "Ingreso", ecS_pov: "Pobreza", ecS_rev: "Recaudos", ecS_fed: "Federales", ecS_debt: "Deuda", ecS_pop: "Población",
      ecL_gnp: "Producto Nacional Bruto (PNB)", ecL_act: "Índice de Actividad Económica", ecL_part: "Tasa de participación laboral", ecL_cpi: "Inflación", ecL_pov: "Personas bajo el nivel de pobreza", ecL_rev: "Ingresos netos al Fondo General", ecL_fed: "Transferencias federales",
      ecC_gnp: "Valor de lo que producen los residentes de Puerto Rico en un año fiscal, sin ajustar por inflación.", ecC_act: "Combina empleo, venta de cemento, gasolina y energía eléctrica. Enero de 1980 es 100.", ecC_part: "Parte de la población de 16 años o más que trabaja o busca trabajo, promedio de cada año.", ecC_cpi: "Cuánto subieron los precios al consumidor en cada año fiscal.", ecC_pov: "Parte de la población con ingresos bajo el nivel de pobreza federal.", ecC_rev: "Lo que recauda Hacienda para el Fondo General en cada año fiscal.", ecC_fed: "Lo que el gobierno federal transfiere a personas y al gobierno de Puerto Rico en cada año fiscal.",
      ecL_unemp: "Tasa de desempleo", ecL_medinc: "Ingreso mediano del hogar", ecL_pop: "Población", ecL_gdp: "Producto Interno Bruto (PIB)", ecL_debt: "Deuda pública",
      ecHh: "por hogar al año", ecAllV: "Cifras y documentos", ecVal: "Cifra", ecDoc: "Documento", ecDocI: "{y}. Abrir el documento oficial: {l}", ecSt_p: "preliminar", ecSt_r: "revisada", ecFail: "No se pudieron cargar las cifras. Intente de nuevo más tarde.", ecBreak: "Desde 2020, según el Censo 2020",
      ecC_unemp: "Personas sin empleo, como parte de la fuerza laboral, promedio de cada año. No hay cifra anual de 2020.", ecC_medinc: "La mitad de los hogares recibe menos y la otra mitad, más. Cada cifra es el estimado de ese año, en dólares de ese año.",
      ecC_pop: "Personas que residen en Puerto Rico, estimado al 1 de julio. Desde 2020 se calcula a partir del Censo de ese año, por eso la línea se corta.", ecC_gdp: "Valor de lo que se produce en Puerto Rico en un año fiscal, sin ajustar por inflación.",
      ecC_debt: "Deuda del gobierno central, los municipios y las corporaciones públicas al cierre de cada año fiscal, según la AAFAF, sin auditar.",
      ecBud: "Departamentos y agencias", ecBudY: "AF2027 aprobado", ecBudCh: "{p} vs. AF2026", ecAll: "Ver todas las entidades ({n})", ecLess: "Ver solo las primeras",
      ecJT: "Lo que decide sobre el dinero público", ecPlan: "Plan fiscal certificado más reciente", ecChg: "Cambios de presupuesto, AF{y}", ecChgN: "solicitudes cerradas", ecCon: "Contratos revisados en {y}", ecConN: "contratos", ecWho: "Quiénes son y qué poder tienen",
      ecP_aprobado: "Aprobadas", ecP_observaciones: "Aprobadas con observaciones", ecP_parte: "Aprobadas en parte", ecP_condiciones: "Aprobadas con condiciones", ecP_denegado: "Denegadas", ecP_retirado: "Retiradas o cerradas sin respuesta", ecP_otros: "Otras",
      ecK_aprobado: "Aprobados", ecK_observaciones: "Aprobados con observaciones", ecK_parte: "Aprobados en parte", ecK_condiciones: "Aprobados con condiciones", ecK_denegado: "Rechazados", ecK_retirado: "Retirados o cerrados sin respuesta", ecK_otros: "Otros" });
    Object.assign(UI.en, { tabEcon: "Economy", ecChrono: "Timeline since 1947", ecSrc: "View the source in the directory", ecMax: "{v} in {y}", ecPromesa: "2016: PROMESA and the Board", ecTable: "Year", ecPick: "Choose a figure to see its chart",
      ecS_gdp: "GDP", ecS_gnp: "GNP", ecS_act: "Activity", ecS_unemp: "Jobless", ecS_part: "Participation", ecS_cpi: "Inflation", ecS_medinc: "Income", ecS_pov: "Poverty", ecS_rev: "Revenue", ecS_fed: "Federal", ecS_debt: "Debt", ecS_pop: "Population",
      ecL_gnp: "Gross National Product (GNP)", ecL_act: "Economic Activity Index", ecL_part: "Labor force participation rate", ecL_cpi: "Inflation", ecL_pov: "People below the poverty level", ecL_rev: "Net General Fund revenue", ecL_fed: "Federal transfers",
      ecC_gnp: "Value of what residents of Puerto Rico produce in a fiscal year, not adjusted for inflation.", ecC_act: "Combines employment, cement sales, gasoline and electricity. January 1980 is 100.", ecC_part: "Share of the population aged 16 or older that works or looks for work, yearly average.", ecC_cpi: "How much consumer prices rose in each fiscal year.", ecC_pov: "Share of the population with income below the federal poverty level.", ecC_rev: "What the Treasury collects for the General Fund in each fiscal year.", ecC_fed: "What the federal government transfers to people and to the government of Puerto Rico in each fiscal year.",
      ecL_unemp: "Unemployment rate", ecL_medinc: "Median household income", ecL_pop: "Population", ecL_gdp: "Gross Domestic Product (GDP)", ecL_debt: "Public debt",
      ecHh: "per household a year", ecAllV: "Figures and documents", ecVal: "Figure", ecDoc: "Document", ecDocI: "{y}. Open the official document: {l}", ecSt_p: "preliminary", ecSt_r: "revised", ecFail: "The figures could not be loaded. Please try again later.", ecBreak: "From 2020, based on the 2020 Census",
      ecC_unemp: "People without a job as a share of the labor force, yearly average. There is no annual figure for 2020.", ecC_medinc: "Half of households receive less and half receive more. Each figure is that year's estimate, in that year's dollars.",
      ecC_pop: "People living in Puerto Rico, estimated on July 1. From 2020 on it is based on that year's census, which is why the line breaks.", ecC_gdp: "Value of what is produced in Puerto Rico in a fiscal year, not adjusted for inflation.",
      ecC_debt: "Debt of the central government, municipalities and public corporations at the close of each fiscal year, per AAFAF, unaudited.",
      ecBud: "Departments and agencies", ecBudY: "FY2027 approved", ecBudCh: "{p} vs. FY2026", ecAll: "View all entities ({n})", ecLess: "Show only the first ones",
      ecJT: "What it decides about public money", ecPlan: "Most recent certified fiscal plan", ecChg: "Budget changes, FY{y}", ecChgN: "closed requests", ecCon: "Contracts reviewed in {y}", ecConN: "contracts", ecWho: "Who they are and what powers they have",
      ecP_aprobado: "Approved", ecP_observaciones: "Approved with observations", ecP_parte: "Partially approved", ecP_condiciones: "Approved with conditions", ecP_denegado: "Denied", ecP_retirado: "Withdrawn or closed without answer", ecP_otros: "Other",
      ecK_aprobado: "Approved", ecK_observaciones: "Approved with observations", ecK_parte: "Partially approved", ecK_condiciones: "Approved with conditions", ecK_denegado: "Rejected", ecK_retirado: "Withdrawn or closed without answer", ecK_otros: "Other" });
    var TOP = 6, sel = "unemp", all = false, wide = null;
    var usd = function (v) { return "$" + fmtN(v); }, usdM = function (v) { return usd(Math.round(v)) + (v ? "\u00a0M" : ""); };
    // f: cifra completa · a: cifra corta (selector, eje y gráfica), con «M» si es en millones (pedido del dueño, 29 dic. 2026) · y: cómo se escribe el año de la cifra
    var pct = function (v) { return v.toFixed(1) + "%"; }, dec = function (v) { return v.toFixed(1); }, af = function (y) { return (lang === "es" ? "AF" : "FY") + y; }, mil = function (v) { return money(v * 1000); };
    var K = {
      gdp: { f: mil, a: usdM, y: af },
      gnp: { f: mil, a: usdM, y: af },
      act: { f: dec, a: dec, y: af },
      unemp: { f: pct, a: pct },
      part: { f: pct, a: pct },
      cpi: { f: pct, a: pct, y: af },
      medinc: { f: usd, a: usd },
      pov: { f: pct, a: pct },
      rev: { f: mil, a: usdM, y: af },
      fed: { f: mil, a: usdM, y: af },
      debt: { f: mil, a: usdM, y: af },
      pop: { f: fmtN, a: function (v) { return (v / 1e6).toFixed(2) + "\u00a0M"; } }
    };
    var SER = {}, state = "load";
    function keys() { return Object.keys(K).filter(function (k) { return SER[k]; }); }
    function pts(k) { return SER[k]; }
    // La línea no une años sin dato ni el cambio de serie de la población (Censo 2020)
    function runs(k) { var o = []; splitRuns(pts(k)).forEach(function (r) { var c = k === "pop" ? r.filter(function (p) { return p.yr < 2020; }).length : 0; if (c && c < r.length) o.push(r.slice(0, c), r.slice(c)); else o.push(r); }); return o; }
    function load() {
      return BateySupabase.econ().then(function (L) {
        var S = {}; L.forEach(function (v) { if (K[v.series_id]) (S[v.series_id] = S[v.series_id] || []).push({ yr: v.year, v: v.value_num, e: v.status, s: v }); });
        Object.keys(S).forEach(function (k) { S[k].sort(function (a, b) { return a.yr - b.yr; }); });
        SER = S; state = keys().length ? "ok" : "fail"; if (!SER[sel]) sel = keys()[0] || sel;
      }).catch(function () { state = "fail"; }).then(refresh);
    }
    // ⓘ de una cifra: su celda en la hoja oficial, su página en el PDF guardado o, si la fuente no es un documento, su ficha en el repertorio
    function docI(k, p) {
      var v = p.s, tip = tt("ecDocI", { y: when(k, p), l: v.locator }), t = tt("ecL_" + k) + ", " + yl(k, p.yr), m = /^(.+?\.(?:xlsx|pdf))(?:, hoja «(.+?)», columna (.+?), fila (.+))?/.exec(v.locator);
      var u = v.storage_path && BateySupabase.config.docs + "/" + v.storage_path.split("/").map(encodeURIComponent).join("/"), file = u && v.storage_path.split("/").pop();
      if (u && /\.zip$/i.test(file) && m) return srcI({ zip: { url: u, sha: v.sha256, prod: v.product_id, ruta: v.storage_path, name: m[1], title: t, original: v.original_url, zipFile: file, fb: { t: v.locator }, at: m[2] ? { sheet: m[2], col: m[3], row: m[4] } : { page: v.page } } }, tip);
      if (u && /\.pdf$/i.test(file)) return srcI({ doc: { url: u, original: v.original_url, title_es: t, title_en: t, date: "", file: file, sha256: v.sha256 }, at: v.page ? { page: v.page } : null }, tip);
      return srcIa('data-fuo="' + esc(v.product_id) + '" data-fut="' + esc(v.locator) + '" data-fuu="' + esc(v.original_url) + '"', tip);
    }
    function when(k, p) { return yl(k, p.yr) + (p.e ? " (" + tt("ecSt_" + p.e) + ")" : ""); }
    function last(k) { var p = pts(k); return p[p.length - 1]; }
    function yl(k, y) { return K[k].y ? K[k].y(y) : String(y); }
    function info(l) { var ids = fuIds(l, l[0].u ? "u" : "url"); return srcIa('data-fubox="" data-fucita="' + ids + '" data-fuhl="' + ids + '"', tt("ecSrc")); }
    // La unidad va aparte y más pequeña para que la cifra quepa en el teléfono
    function big(k) { return esc(K[k].f(last(k).v)).replace(/ (millones|million)$/, ' <span>$1</span>') + (k === "medinc" ? ' <span>' + esc(tt("ecHh")) + '</span>' : ""); }

    // ----- Gráfica de línea -----
    function chart(k) {
      var P = pts(k), box = document.getElementById("ecPlot"), W = Math.max(280, box ? box.clientWidth : 340), small = W < 600, H = small ? 176 : 280;
      var mx = niceMax(Math.max.apply(null, P.map(function (p) { return p.v; }))), n = 4, i, step = mx / n, neg = Math.min.apply(null, P.map(function (p) { return p.v; })) < 0 ? 1 : 0, lo = -neg * step;
      var L = Math.ceil(Math.max.apply(null, [0, 1, 2, 3, 4].map(function (t) { return K[k].a(Math.min(mx, step * t)).length; })) * 6.7) + 10, R = 14, T = small ? 44 : 54, B = 24;
      var a = P[0].yr, b = Math.max(last(k).yr, a + 1), X = function (y) { return L + (y - a) / (b - a) * (W - L - R); }, Y = function (v) { return H - B - (v - lo) / (mx - lo) * (H - T - B); };
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
      for (i = neg ? -1 : 0; i <= n; i++) { var v = step * i; s += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (L - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + esc(K[k].a(v)) + '</text>'; }
      var px = 0, span = b - a, st = span <= 8 ? 2 : span <= 25 ? 5 : small ? 20 : 10;
      for (i = Math.ceil(a / st) * st; i <= b; i += st) { if (X(i) > L + 8 || i === a) s += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="' + (X(i) > W - 24 ? "end" : "middle") + '">' + i + '</text>'; }
      if (a < 2016 && b > 2016) {
        px = X(2016.5); var lf = px + 162 > W;
        s += '<line class="pr" x1="' + px + '" x2="' + px + '" y1="12" y2="' + (H - B) + '"/><text class="prt" x="' + (px + (lf ? -7 : 7)) + '" y="21" text-anchor="' + (lf ? "end" : "start") + '">' + esc(tt("ecPromesa")) + '</text>';
      }
      runs(k).forEach(function (r) {
        if (r.length > 1) s += '<path class="ln" d="M' + r.map(function (p) { return X(p.yr).toFixed(1) + "," + Y(p.v).toFixed(1); }).join("L") + '"/>';
        else s += '<circle class="dt" cx="' + X(r[0].yr) + '" cy="' + Y(r[0].v) + '" r="4"/>';
      });
      var e = last(k), m = P.reduce(function (u, p) { return p.v > u.v ? p : u; }), before = P[Math.max(0, P.length - 4)];
      function mark(p, txt, dy) { var x = X(p.yr), an = x > W * .72 ? "end" : x < L + 40 ? "start" : "middle", w = txt.length * 7.4, tx = an === "end" ? x + 5 : an === "start" ? x - 4 : x;
        // Un rótulo de antes de 2016 no cruza la raya de PROMESA: se corre a su izquierda
        if (px && x < px && an === "middle" && x + w / 2 > px - 5) { an = "end"; tx = px - 6; }
        return '<circle class="dt" cx="' + x + '" cy="' + Y(p.v) + '" r="4.5"/><text class="v" x="' + tx + '" y="' + (Y(p.v) + dy) + '" text-anchor="' + an + '">' + esc(txt) + '</text>'; }
      if (m !== e) s += mark(m, tt("ecMax", { v: K[k].a(m.v), y: m.yr }), -11);
      s += mark(e, tt("ecMax", { v: K[k].a(e.v), y: e.yr }), before.v > e.v || (m !== e && X(e.yr) - X(m.yr) < 200) ? 20 : -11);
      s += '<g class="hv" hidden><line y1="' + (T - 24) + '" y2="' + (H - B) + '"/><circle class="dt" r="5"/></g></svg><div class="ec-tip" hidden></div>';
      return { html: s, X: X, Y: Y, W: W };
    }
    var C = null;
    function plot() {
      var box = document.getElementById("ecPlot"); if (!box) return;
      if (state !== "ok") return;
      C = chart(sel); wide = box.clientWidth; box.innerHTML = C.html;
    }
    function hover(e) {
      var box = document.getElementById("ecPlot"), g = box.querySelector(".hv"), t = box.querySelector(".ec-tip"); if (!g || !C) return;
      var x = e.clientX - box.getBoundingClientRect().left, p = pts(sel).reduce(function (u, q) { return Math.abs(C.X(q.yr) - x) < Math.abs(C.X(u.yr) - x) ? q : u; });
      var px = C.X(p.yr); g.removeAttribute("hidden");
      g.querySelector("line").setAttribute("x1", px); g.querySelector("line").setAttribute("x2", px);
      g.querySelector("circle").setAttribute("cx", px); g.querySelector("circle").setAttribute("cy", C.Y(p.v));
      t.hidden = false; t.innerHTML = '<b>' + esc(K[sel].f(p.v)) + '</b> ' + esc(when(sel, p));
      t.style.left = Math.max(0, Math.min(C.W - t.offsetWidth, px - t.offsetWidth / 2)) + "px";
    }
    function unhover() { var g = document.querySelector("#ecPlot .hv"), t = document.querySelector("#ecPlot .ec-tip"); if (g) { g.setAttribute("hidden", ""); t.hidden = true; } }

    // ----- Presupuesto por entidad (AF2027, OGP) -----
    // Las entidades que la OGP publica juntas (Asamblea Legislativa, Tribunal General de Justicia) van una sola vez, con ese nombre
    function buds() {
      var seen = {};
      return D.org.nodes.filter(function (n) {
        if (!n.bud || !n.bud.c[2]) return false;
        if (!n.bud.shared) return true;
        if (seen[n.bud.shared]) return false; return (seen[n.bud.shared] = true);
      }).sort(function (a, b) { return b.bud.c[2] - a.bud.c[2]; });
    }
    function budget() {
      var L = buds(), mx = L[0].bud.c[2], t = D.org.total, show = all ? L : L.slice(0, TOP);
      return '<section class="ec-card ec-ag"><div class="ec-agh"><h3>' + esc(tt("ecBud")) + '</h3><p><b>' + money(t[2]) + '</b> <small>' + esc(tt("ecBudY")) + ' · ' + srcN(esc(tt("ecBudCh", { p: pctTxt(t[2], t[1]) })), { pop: '<p>' + esc(tt("calcChg")) + '</p>' + popRow(tt("orgFy27"), totN(2)) + popRow(tt("orgFy26"), totN(1)) }, tt("calcTip")) +
        srcI({ doc: ogpDoc("c"), at: ogpAt(OGP.d && OGP.d.total && OGP.d.total[2]) }, tt("ogpDoc")) + '</small></p></div><ul class="ec-bars">' + show.map(function (n) {
          var nm = n.bud.shared ? tt(n.bud.shared === "legis" ? "orgSharedLegS" : "orgSharedCrtS") : oname(n);
          return '<li><button type="button" class="nm" data-ecorg="' + n.id + '">' + esc(nm) + '</button><b>' + budN(money(n.bud.c[2]), n.id, "c", 2) + '</b><i style="width:' + Math.max(.6, n.bud.c[2] / mx * 100).toFixed(2) + '%"></i></li>'; }).join("") +
        '</ul><button type="button" class="ec-lnk" data-ecall aria-expanded="' + all + '">' + esc(tt(all ? "ecLess" : "ecAll", { n: L.length })) + (all ? "" : " &rsaquo;") + '</button></section>';
    }

    // ----- Lo que decide la Junta -----
    var ST = [["aprobado", 1], ["observaciones", 2], ["parte", 3], ["condiciones", 3], ["denegado", 4], ["retirado", 5], ["otros", 5]];
    function seg(x, pre) {
      var L = ST.filter(function (s) { return x.estados[s[0]]; });
      return '<div class="ec-seg" aria-hidden="true">' + L.map(function (s) { return '<i class="s' + s[1] + '" style="flex-grow:' + x.estados[s[0]] + '"></i>'; }).join("") + '</div><ul class="ec-leg">' +
        L.map(function (s) { return '<li><i class="s' + s[1] + '"></i>' + esc(tt(pre + s[0])) + ' <b>' + fmtN(x.estados[s[0]]) + '</b></li>'; }).join("") + '</ul>';
    }
    function board() {
      var R = JFIC.resumen(), src = info(D.rulesSources.jsf);
      var h = '<section class="ec-card" id="ecJ"><p class="eyebrow">' + esc(tt("jsfH")) + '</p><h3>' + esc(tt("ecJT")) + '</h3>';
      if (R) h += '<h4 class="ec-sub">' + esc(tt("ecPlan")) + '</h4>' + JFIC.docRow(R.plan[lang === "es" ? "es" : "en"] || R.plan.es || R.plan.en) +
        '<h4 class="ec-sub">' + esc(tt("ecChg", { y: R.presupuesto.af })) + '</h4><p class="ec-q"><button type="button" class="srcn" data-jsfo="jsf-presupuesto">' + fmtN(R.presupuesto.total) + '</button> ' + esc(tt("ecChgN")) + src + '</p>' + seg(R.presupuesto, "ecP_") +
        '<h4 class="ec-sub">' + esc(tt("ecCon", { y: R.contratos.anio })) + '</h4><p class="ec-q"><button type="button" class="srcn" data-jsfo="jsf-contratos">' + fmtN(R.contratos.total) + '</button> ' + esc(tt("ecConN")) + src + '</p>' + seg(R.contratos, "ecK_");
      return h + '<button type="button" class="ec-fic" data-jfo><span>' + esc(tt("ecWho")) + '</span><span aria-hidden="true">&rsaquo;</span></button></section>';
    }

    function caption() { return '<h3>' + esc(tt("ecL_" + sel)) + '</h3><div class="ec-now"><b>' + big(sel) + docI(sel, last(sel)) + '</b></div><p>' + esc(tt("ecC_" + sel)) + '</p>'; }
    // Todas las cifras de la serie, cada una con su documento
    function table() { return '<table><tr><th>' + esc(tt("ecTable")) + '</th><th>' + esc(tt("ecVal")) + '</th><th>' + esc(tt("ecDoc")) + '</th></tr>' + pts(sel).slice().reverse().map(function (p) { return '<tr><td>' + esc(when(sel, p)) + '</td><td>' + esc(K[sel].f(p.v)) + '</td><td>' + docI(sel, p) + '</td></tr>'; }).join("") + '</table>'; }
    function render() {
      var el = document.getElementById("economia");
      if (state === "load") load(state = "wait");
      var top = state !== "ok" ? '<section class="ec-card ec-wait"><p class="note" role="status">' + (state === "fail" ? esc(tt("ecFail")) : "") + '</p><button type="button" class="ec-lnk" id="ecoOpen">' + esc(tt("ecChrono")) + ' &rsaquo;</button></section>' : '<section class="ec-card"><div class="ec-inds" role="group" aria-label="' + esc(tt("ecPick")) + '">' + keys().map(function (k) {
          return '<button type="button" data-ecind="' + k + '" aria-pressed="' + (k === sel) + '" title="' + esc(tt("ecL_" + k)) + '"><span>' + esc(tt("ecS_" + k)) + '</span><b>' + esc(K[k].a(last(k).v)).replace(/\u00a0M$/, '<small>\u00a0M</small>') + '</b></button>'; }).join("") +
        '</div><div class="ec-cap">' + caption() + '</div><div class="ec-plot" id="ecPlot"></div><div class="ec-ft"><details class="ec-tab"><summary>' + esc(tt("ecAllV")) + '</summary><div></div></details><button type="button" class="ec-lnk" id="ecoOpen">' + esc(tt("ecChrono")) + ' &rsaquo;</button></div></section>';
      el.innerHTML = top + '<div class="ec-cols">' + budget() + board() + '</div>';
      el.setAttribute("aria-label", tt("tabEcon"));
      plot();
    }
    // La tabla se dibuja solo al abrirla (el desempleo trae medio siglo)
    function fillTab() { var t = document.querySelector(".ec-tab"); if (t && t.open) t.lastElementChild.innerHTML = table(); }
    function on() { return document.body.getAttribute("data-tab") === "econ"; }
    function refresh() { if (on()) render(); }
    var root = document.getElementById("economia");
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ecind]"), o;
      if (b) {
        sel = b.dataset.ecind;
        Array.prototype.forEach.call(root.querySelectorAll("[data-ecind]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        root.querySelector(".ec-cap").innerHTML = caption(); plot(); fillTab(); return;
      }
      if (e.target.closest("[data-ecall]")) {
        all = !all; var c = e.target.closest(".ec-card"), d = document.createElement("div"); d.innerHTML = budget();
        c.replaceWith(d.firstChild); root.querySelector("[data-ecall]").focus({ preventScroll: true });
        if (!all) root.querySelector(".ec-bars").scrollIntoView({ block: "center" });
        return;
      }
      o = e.target.closest("[data-ecorg]"); if (o) openSheet(o.dataset.ecorg);
    });
    root.addEventListener("toggle", fillTab, true);
    root.addEventListener("pointermove", function (e) { if (e.target.closest("#ecPlot")) hover(e); else unhover(); });
    root.addEventListener("pointerdown", function (e) { if (e.target.closest("#ecPlot")) hover(e); });
    root.addEventListener("pointerleave", unhover);
    window.addEventListener("resize", function () { var p = document.getElementById("ecPlot"); if (on() && p && p.clientWidth !== wide) plot(); });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(refresh, 0); });
    JFIC.ready.then(refresh);
    return { show: render, refresh: refresh };
  })();
