  // Pestaña Economía (#economia; aprobada por el dueño, 28 dic. 2026): cinco cifras que escogen la gráfica, el
  // presupuesto por entidad y lo que decide la Junta de Supervisión Fiscal. La cronología completa desde 1947
  // (graficas.js) se abre desde aquí; antes estaba al fondo de Estructura. Todo sale de lo que ya usa el resto de la
  // app: D.indicators y D.debt, el presupuesto de D.org (OGP) y data/junta-resumen.json (ficha-junta.js).
  var ECON = (function () {
    Object.assign(UI.es, { tabEcon: "Economía", ecChrono: "Ver la cronología completa desde 1947", ecSrc: "Ver la fuente en el repertorio", ecMax: "{v} en {y}", ecPromesa: "2016: PROMESA y la Junta", ecTable: "Año", ecPick: "Escoja una cifra para ver su gráfica",
      ecL_unemp: "Desempleo", ecL_medinc: "Ingreso mediano del hogar", ecL_pop: "Población", ecL_gdp: "Producto interno bruto", ecL_debt: "Deuda pública",
      ecC_unemp: "Personas sin empleo, como parte de la fuerza laboral, promedio de cada año. No hay cifra anual de 2020.", ecC_medinc: "La mitad de los hogares recibe menos y la otra mitad, más. Cada cifra cubre cinco años y lleva el último.",
      ecC_pop: "Personas que residen en Puerto Rico, por año.", ecC_gdp: "Valor de lo que se produce en Puerto Rico en un año, en millones de dólares, sin ajustar por inflación.",
      ecC_debt: "Deuda del gobierno y sus corporaciones, en millones de dólares, por año fiscal. Falta de 2018 a 2021 porque los estados auditados se atrasaron.",
      ecBud: "Presupuesto del gobierno", ecBudY: "AF2027 aprobado", ecBudCh: "{p} vs. AF2026", ecTop: "Las entidades con más presupuesto", ecEvery: "Todas las entidades", ecAll: "Ver todas las entidades ({n})", ecLess: "Ver solo las primeras",
      ecJT: "Lo que decide sobre el dinero público", ecPlan: "Plan fiscal certificado más reciente", ecChg: "Cambios de presupuesto, AF{y}", ecChgN: "solicitudes cerradas", ecCon: "Contratos revisados en {y}", ecConN: "contratos", ecWho: "Quiénes son y qué poder tienen",
      ecP_aprobado: "Aprobadas", ecP_observaciones: "Aprobadas con observaciones", ecP_parte: "Aprobadas en parte", ecP_condiciones: "Aprobadas con condiciones", ecP_denegado: "Denegadas", ecP_retirado: "Retiradas o cerradas sin respuesta", ecP_otros: "Otras",
      ecK_aprobado: "Aprobados", ecK_observaciones: "Aprobados con observaciones", ecK_parte: "Aprobados en parte", ecK_condiciones: "Aprobados con condiciones", ecK_denegado: "Rechazados", ecK_retirado: "Retirados o cerrados sin respuesta", ecK_otros: "Otros" });
    Object.assign(UI.en, { tabEcon: "Economy", ecChrono: "View the full timeline since 1947", ecSrc: "View the source in the directory", ecMax: "{v} in {y}", ecPromesa: "2016: PROMESA and the Board", ecTable: "Year", ecPick: "Choose a figure to see its chart",
      ecL_unemp: "Unemployment", ecL_medinc: "Median household income", ecL_pop: "Population", ecL_gdp: "Gross domestic product", ecL_debt: "Public debt",
      ecC_unemp: "People without a job as a share of the labor force, yearly average. There is no annual figure for 2020.", ecC_medinc: "Half of households receive less and half receive more. Each figure covers five years and is labeled by the last one.",
      ecC_pop: "People living in Puerto Rico, by year.", ecC_gdp: "Value of what is produced in Puerto Rico in a year, in millions of dollars, not adjusted for inflation.",
      ecC_debt: "Debt of the government and its public corporations, in millions of dollars, by fiscal year. 2018 to 2021 are missing because audited statements were delayed.",
      ecBud: "Government budget", ecBudY: "FY2027 approved", ecBudCh: "{p} vs. FY2026", ecTop: "Entities with the largest budgets", ecEvery: "All entities", ecAll: "View all entities ({n})", ecLess: "Show only the first ones",
      ecJT: "What it decides about public money", ecPlan: "Most recent certified fiscal plan", ecChg: "Budget changes, FY{y}", ecChgN: "closed requests", ecCon: "Contracts reviewed in {y}", ecConN: "contracts", ecWho: "Who they are and what powers they have",
      ecP_aprobado: "Approved", ecP_observaciones: "Approved with observations", ecP_parte: "Partially approved", ecP_condiciones: "Approved with conditions", ecP_denegado: "Denied", ecP_retirado: "Withdrawn or closed without answer", ecP_otros: "Other",
      ecK_aprobado: "Approved", ecK_observaciones: "Approved with observations", ecK_parte: "Partially approved", ecK_condiciones: "Approved with conditions", ecK_denegado: "Rejected", ecK_retirado: "Withdrawn or closed without answer", ecK_otros: "Other" });
    var TOP = 6, sel = "unemp", all = false, wide = null;
    var mm = function (b) { return money(b * 1e6); }, ent = function (b) { return "$" + fmtN(Math.round(b * 1000)); }, usd = function (v) { return "$" + fmtN(v); };
    // f: cifra completa · a: cifra corta (eje y gráfica) · y: cómo se escribe el año de la cifra
    var K = {
      unemp: { f: function (v) { return v.toFixed(1) + "%"; }, a: function (v) { return fmtN(v) + "%"; } },
      medinc: { f: usd, a: usd, y: function (y) { return (y - 4) + "–" + y; } },
      pop: { f: fmtN, a: fmtN },
      gdp: { f: mm, a: ent },
      debt: { f: mm, a: ent, y: function (y) { return (lang === "es" ? "AF" : "FY") + y; } }
    }, ORDER = ["unemp", "medinc", "pop", "gdp", "debt"];
    function pts(k) { return pointsOf(k); }
    function last(k) { var p = pts(k); return p[p.length - 1]; }
    function yl(k, y) { return K[k].y ? K[k].y(y) : String(y); }
    function srcs(k) { return D.indicators.series[k] ? D.indicators.series[k].sources : D.rulesSources.econ.filter(function (x) { return x.k === k; }); }
    function info(l) { var ids = fuIds(l, l[0].u ? "u" : "url"); return srcIa('data-fubox="" data-fucita="' + ids + '" data-fuhl="' + ids + '"', tt("ecSrc")); }
    // La unidad va aparte y más pequeña para que la cifra quepa en el teléfono
    function big(k) { return esc(K[k].f(last(k).v)).replace(/ (millones|million)$/, ' <span>$1</span>'); }

    // ----- Gráfica de línea -----
    function chart(k) {
      var P = pts(k), box = document.getElementById("ecPlot"), W = Math.max(280, box ? box.clientWidth : 340), small = W < 600, H = small ? 232 : 280;
      var mx = niceMax(Math.max.apply(null, P.map(function (p) { return p.v; }))), n = 4, i;
      var L = Math.ceil(Math.max.apply(null, [0, 1, 2, 3, 4].map(function (t) { return K[k].a(mx * t / n).length; })) * 6.7) + 10, R = 14, T = 54, B = 26;
      var a = P[0].yr, b = Math.max(last(k).yr, a + 1), X = function (y) { return L + (y - a) / (b - a) * (W - L - R); }, Y = function (v) { return H - B - v / mx * (H - T - B); };
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
      for (i = 0; i <= n; i++) { var v = mx * i / n; s += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (L - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + esc(K[k].a(v)) + '</text>'; }
      var px = 0, span = b - a, st = span <= 8 ? 2 : span <= 25 ? 5 : small ? 20 : 10;
      for (i = Math.ceil(a / st) * st; i <= b; i += st) { if (X(i) > L + 8 || i === a) s += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="' + (X(i) > W - 24 ? "end" : "middle") + '">' + i + '</text>'; }
      if (a < 2016 && b > 2016) {
        px = X(2016.5); var lf = px > W * .6;
        s += '<line class="pr" x1="' + px + '" x2="' + px + '" y1="12" y2="' + (H - B) + '"/><text class="prt" x="' + (px + (lf ? -7 : 7)) + '" y="21" text-anchor="' + (lf ? "end" : "start") + '">' + esc(tt("ecPromesa")) + '</text>';
      }
      splitRuns(P).forEach(function (r) {
        if (r.length > 1) s += '<path class="ln" d="M' + r.map(function (p) { return X(p.yr).toFixed(1) + "," + Y(p.v).toFixed(1); }).join("L") + '"/>';
        else s += '<circle class="dt" cx="' + X(r[0].yr) + '" cy="' + Y(r[0].v) + '" r="4"/>';
      });
      var e = last(k), m = P.reduce(function (u, p) { return p.v > u.v ? p : u; }), before = P[Math.max(0, P.length - 4)];
      function mark(p, txt, dy) { var x = X(p.yr), an = x > W * .72 ? "end" : x < L + 40 ? "start" : "middle", w = txt.length * 7.4, tx = an === "end" ? x + 5 : an === "start" ? x - 4 : x;
        // Un rótulo de antes de 2016 no cruza la raya de PROMESA: se corre a su izquierda
        if (px && x < px && an === "middle" && x + w / 2 > px - 5) { an = "end"; tx = px - 6; }
        return '<circle class="dt" cx="' + x + '" cy="' + Y(p.v) + '" r="4.5"/><text class="v" x="' + tx + '" y="' + (Y(p.v) + dy) + '" text-anchor="' + an + '">' + esc(txt) + '</text>'; }
      if (m !== e) s += mark(m, tt("ecMax", { v: K[k].a(m.v), y: m.yr }), -11);
      s += mark(e, K[k].a(e.v), before.v > e.v ? 20 : -11);
      s += '<g class="hv" hidden><line y1="' + (T - 24) + '" y2="' + (H - B) + '"/><circle class="dt" r="5"/></g></svg><div class="ec-tip" hidden></div>';
      // La misma serie en tabla, para lectores de pantalla
      s += '<div class="sr"><table><caption>' + esc(tt("ecL_" + k)) + '</caption><tr><th>' + esc(tt("ecTable")) + '</th><th>' + esc(tt("ecL_" + k)) + '</th></tr>' + P.map(function (p) { return '<tr><td>' + esc(yl(k, p.yr)) + '</td><td>' + esc(K[k].f(p.v)) + '</td></tr>'; }).join("") + '</table></div>';
      return { html: s, X: X, Y: Y, W: W };
    }
    var C = null;
    function plot() {
      var box = document.getElementById("ecPlot"); if (!box) return;
      C = chart(sel); wide = box.clientWidth; box.innerHTML = C.html;
    }
    function hover(e) {
      var box = document.getElementById("ecPlot"), g = box.querySelector(".hv"), t = box.querySelector(".ec-tip"); if (!g || !C) return;
      var x = e.clientX - box.getBoundingClientRect().left, p = pts(sel).reduce(function (u, q) { return Math.abs(C.X(q.yr) - x) < Math.abs(C.X(u.yr) - x) ? q : u; });
      var px = C.X(p.yr); g.removeAttribute("hidden");
      g.querySelector("line").setAttribute("x1", px); g.querySelector("line").setAttribute("x2", px);
      g.querySelector("circle").setAttribute("cx", px); g.querySelector("circle").setAttribute("cy", C.Y(p.v));
      t.hidden = false; t.innerHTML = '<b>' + esc(K[sel].f(p.v)) + '</b> ' + esc(yl(sel, p.yr));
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
      return '<section class="ec-card"><h3>' + esc(tt("ecBud")) + '</h3><p class="ec-tot"><b>' + money(t[2]) + '</b><small>' + esc(tt("ecBudY")) + ' · ' + srcN(esc(tt("ecBudCh", { p: pctTxt(t[2], t[1]) })), { pop: '<p>' + esc(tt("calcChg")) + '</p>' + popRow(tt("orgFy27"), totN(2)) + popRow(tt("orgFy26"), totN(1)) }, tt("calcTip")) +
        srcI({ doc: ogpDoc("c"), at: ogpAt(OGP.d && OGP.d.total && OGP.d.total[2]) }, tt("ogpDoc")) + '</small></p><h4 class="ec-sub">' + esc(tt(all ? "ecEvery" : "ecTop")) + '</h4><ul class="ec-bars">' + show.map(function (n) {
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

    // La última palabra va con su ⓘ para que el icono no quede solo en una línea
    function caption() { return '<p>' + esc(tt("ecC_" + sel)).replace(/(\S+)$/, '<span class="nw">$1' + info(srcs(sel)) + '</span>') + '</p>'; }
    function render() {
      var el = document.getElementById("economia");
      el.innerHTML = '<section class="ec-card"><div class="ec-inds" role="group" aria-label="' + esc(tt("ecPick")) + '">' + ORDER.map(function (k) {
          return '<button type="button" data-ecind="' + k + '" aria-pressed="' + (k === sel) + '"><b>' + big(k) + '</b><span>' + esc(tt("ecL_" + k)) + '</span><small>' + esc(yl(k, last(k).yr)) + '</small></button>'; }).join("") +
        '</div><div class="ec-cap">' + caption() + '</div><div class="ec-plot" id="ecPlot"></div><button type="button" class="ec-lnk" id="ecoOpen">' + esc(tt("ecChrono")) + ' &rsaquo;</button></section>' +
        '<div class="ec-cols">' + budget() + board() + '</div>';
      el.setAttribute("aria-label", tt("tabEcon"));
      plot();
    }
    function on() { return document.body.getAttribute("data-tab") === "econ"; }
    function refresh() { if (on()) render(); }
    var root = document.getElementById("economia");
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ecind]"), o;
      if (b) {
        sel = b.dataset.ecind;
        Array.prototype.forEach.call(root.querySelectorAll("[data-ecind]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        root.querySelector(".ec-cap").innerHTML = caption(); plot(); return;
      }
      if (e.target.closest("[data-ecall]")) {
        all = !all; var c = e.target.closest(".ec-card"), d = document.createElement("div"); d.innerHTML = budget();
        c.replaceWith(d.firstChild); root.querySelector("[data-ecall]").focus({ preventScroll: true });
        if (!all) root.querySelector(".ec-bars").scrollIntoView({ block: "center" });
        return;
      }
      o = e.target.closest("[data-ecorg]"); if (o) openSheet(o.dataset.ecorg);
    });
    root.addEventListener("pointermove", function (e) { if (e.target.closest("#ecPlot")) hover(e); else unhover(); });
    root.addEventListener("pointerdown", function (e) { if (e.target.closest("#ecPlot")) hover(e); });
    root.addEventListener("pointerleave", unhover);
    window.addEventListener("resize", function () { var p = document.getElementById("ecPlot"); if (on() && p && p.clientWidth !== wide) plot(); });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(refresh, 0); });
    JFIC.ready.then(refresh);
    return { show: render, refresh: refresh };
  })();
