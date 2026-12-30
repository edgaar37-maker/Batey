  // Pestaña Municipios de Gobierno y pantalla propia de cada municipio (pedidos del dueño, 30 dic. 2026).
  // Pestaña (#gobierno/municipios): el mismo mapa de Resumen (mapa-electoral.js, ELEC.mode «mun»: arrastrar, acercar,
  // escoger) en colores suaves de partido, o la lista de los 78, y debajo las alcaldías que cambiaron. Escoger un municipio
  // no abre nada: su nombre sale subrayado, como enlace, y ese enlace (MUN.link) abre la pantalla.
  // Pantalla (#gobierno/municipios/<municipio>[/presupuesto|representantes|auditorias]): es parte de la página, no una
  // ventana; se dibuja en #elec mientras ELEC.muni tenga un municipio, y «Volver» deja el mapa como estaba.
  // Cifras: data/fuentes/municipios-ogp.json (scripts/ogp_municipios.py), cada una con su página y su lugar en la tabla.
  var MUN = (function () {
    Object.assign(UI.es, { muBack: "Volver", muPick: "Cambiar de municipio", muSecs: "Secciones del municipio", mu_res: "Resumen", mu_pre: "Presupuesto", mu_rep: "Representantes", mu_aud: "Auditorías",
      muView: "Cómo ver los municipios", muMap: "Mapa", muList: "Lista", muFind: "Buscar municipio o alcalde", muNoHit: "Ningún municipio coincide.", muChg: "Alcaldías que cambiaron desde la elección de 2024", muTap: "Toque un municipio para ver su alcalde, sus legisladores y su presupuesto.",
      muOpen: "Abrir la pantalla de {m}", muPop: "{n} habitantes (Censo 2020)", muBud: "Presupuesto 2025–26", muPer: "por habitante", muPerC: "Presupuesto aprobado 2025–26 ÷ habitantes del Censo de 2020.", muPopL: "Habitantes, Censo 2020", muDebt: "deuda pública, al 28 de febrero de 2025", muDebtNo: "La tabla de deuda trae un guion en este municipio.",
      muGoBud: "Ver el presupuesto", muGoBudS: "En qué se usa y de dónde sale", muGoRep: "Quién representa a {m}", muGoRepS: "Alcaldía, Senado y Cámara", muGoAud: "Auditorías del Contralor", muGoAudS: "Informes publicados sobre el municipio",
      muBudH: "Presupuesto aprobado, 2025–26", muBudN: "Fondo General: lo que el municipio planificó gastar, no lo que gastó. No incluye los fondos federales ni otros fondos especiales.", muSix: "Seis años", muSixN: "Fondo General aprobado cada año, en millones de dólares, sin ajustar por inflación. Toque una cifra para ver su documento.",
      muUse: "En qué se usa", muSrc: "De dónde sale", muSrcN: "Ingresos que el municipio estimó para ese año.", muT_sueldos: "Sueldos", muT_beneficios: "Beneficios marginales", muT_asistencia: "Asistencia social", muT_capital: "Mejoras capitales", muT_resto: "Todo lo demás",
      muT_8101: "Patentes municipales", muT_prop: "Contribución sobre la propiedad", muT_8231: "Contribución sobre la propiedad exonerada", muT_8404: "Otros ingresos intergubernamentales", muT_8410: "Compensaciones estatales", muT_8507: "Desperdicios sólidos", muT_8103: "Impuesto municipal sobre ventas", muT_8402: "Compensación de la AEE", muT_otros: "Otros ingresos",
      muRestC: "Presupuesto − sueldos − beneficios marginales − asistencia social − mejoras capitales. Es un cálculo.", muPayN: "Los sueldos salen de la tabla «Estimados de nómina» de la OGP. La tabla «Ingresos y gastos» trae otra cifra de sueldos que, en casi todos los municipios, es una suma de ingresos y no de salarios; por eso no se usa y «Todo lo demás» se calcula.",
      muN_Guayanilla: "Guayanilla: la OGP indica que en 2025–26 rige el presupuesto del año anterior, el de 2024–25.", muN_prev: "{m}: la cifra de 2024–25 que publica la OGP corresponde al año anterior.", muN_Arroyo: "Arroyo: la OGP indica que su presupuesto de 2024–25 está desbalanceado.",
      muWait: "Cargando el presupuesto…", muFail: "El presupuesto no cargó. Vuelva a intentarlo más tarde.", muPg: "Ver en el PDF oficial de la OGP (página {p})", muD: "OGP: presupuestos municipales aprobados, {y}", muD_deuda: "OGP: deuda pública municipal, 2025–26", muD_nomina: "OGP: estimados de nómina municipal, 2025–26", muD_iyg: "OGP: ingresos y gastos municipales, 2025–26" });
    Object.assign(UI.en, { muBack: "Back", muPick: "Change municipality", muSecs: "Municipality sections", mu_res: "Overview", mu_pre: "Budget", mu_rep: "Representatives", mu_aud: "Audits",
      muView: "How to view the municipalities", muMap: "Map", muList: "List", muFind: "Find a municipality or mayor", muNoHit: "No municipality matches.", muChg: "Mayors who changed since the 2024 election", muTap: "Tap a municipality to see its mayor, legislators and budget.",
      muOpen: "Open the {m} screen", muPop: "{n} residents (2020 Census)", muBud: "2025–26 budget", muPer: "per resident", muPerC: "Approved 2025–26 budget ÷ residents in the 2020 Census.", muPopL: "Residents, 2020 Census", muDebt: "public debt, as of February 28, 2025", muDebtNo: "The debt table shows a dash for this municipality.",
      muGoBud: "See the budget", muGoBudS: "What it is used for and where it comes from", muGoRep: "Who represents {m}", muGoRepS: "Mayor, Senate and House", muGoAud: "Comptroller audits", muGoAudS: "Published reports on the municipality",
      muBudH: "Approved budget, 2025–26", muBudN: "General Fund: what the municipality planned to spend, not what it spent. It does not include federal or other special funds.", muSix: "Six years", muSixN: "General Fund approved each year, in millions of dollars, not adjusted for inflation. Tap a figure to see its document.",
      muUse: "What it is used for", muSrc: "Where it comes from", muSrcN: "Revenue the municipality estimated for that year.", muT_sueldos: "Salaries", muT_beneficios: "Fringe benefits", muT_asistencia: "Social assistance", muT_capital: "Capital improvements", muT_resto: "Everything else",
      muT_8101: "Municipal license taxes", muT_prop: "Property tax", muT_8231: "Exonerated property tax", muT_8404: "Other intergovernmental revenue", muT_8410: "State compensation", muT_8507: "Solid waste", muT_8103: "Municipal sales tax", muT_8402: "PREPA compensation", muT_otros: "Other revenue",
      muRestC: "Budget − salaries − fringe benefits − social assistance − capital improvements. It is a calculation.", muPayN: "Salaries come from OGP's “payroll estimates” table. The “revenue and expenses” table shows a different salary figure that, in almost every municipality, is a sum of revenues and not of salaries; it is not used, and “Everything else” is calculated.",
      muN_Guayanilla: "Guayanilla: OGP states that the previous year's budget, 2024–25, is in force in 2025–26.", muN_prev: "{m}: the 2024–25 figure OGP publishes is from the previous year.", muN_Arroyo: "Arroyo: OGP states that its 2024–25 budget is unbalanced.",
      muWait: "Loading the budget…", muFail: "The budget did not load. Try again later.", muPg: "View in the official OGP PDF (page {p})", muD: "OGP: approved municipal budgets, {y}", muD_deuda: "OGP: municipal public debt, 2025–26", muD_nomina: "OGP: municipal payroll estimates, 2025–26", muD_iyg: "OGP: municipal revenue and expenses, 2025–26" });
    var J = null, fail = false, asked = false, tab = "res", saved = null, q = "";
    var SEC = { res: "", pre: "presupuesto", rep: "representantes", aud: "auditorias" }, YRS = ["2021", "2022", "2023", "2024", "2025", "2026"];
    function rows() { return (D.mayors && D.mayors.rows) || {}; }
    function names() { return Object.keys(rows()).sort(function (a, b) { return a.localeCompare(b, "es"); }); }
    function slug(n) { return fold(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function idx(n) { return D.map.munis.map(function (m) { return m.n; }).indexOf(n); }
    function pop(n) { return (D.mayors.pop || {})[n]; }
    function hash() { return "#gobierno/municipios/" + slug(ELEC.muni) + (SEC[tab] ? "/" + SEC[tab] : ""); }
    function load() {
      if (asked) return; asked = true;
      fetch("data/fuentes/municipios-ogp.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { J = j; }, function () { fail = true; asked = false; }).then(function () { if (ELEC.muni) draw(); else elecSet(); });
    }
    // ----- Cifras: cada una abre su tabla de la OGP en la página y el renglón donde está -----
    function of(n) { return J && J.munis[n]; }
    function yl(y) { return (y - 1) + "–" + String(y).slice(2); }
    function docOf(k) {
      var m = J.docs[k], b = window.BateySupabase && BateySupabase.config && BateySupabase.config.docs, t = /^\d/.test(k) ? tt("muD", { y: yl(k) }) : tt("muD_" + k);
      return { url: b ? b + "/" + m.ruta.split("/").map(encodeURIComponent).join("/") : m.url, original: m.url, title_es: t, title_en: t, date: "", file: m.archivo, bytes: m.bytes, sha256: m.sha256 };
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
          '<div><b>' + (d.guion ? "—" : usd(d.v)) + I("deuda", d) + '</b><span>' + esc(tt(d.guion ? "muDebtNo" : "muDebt")) + '</span></div></div>' + notes(n, ["Guayanilla"]);
      }
      return '<div class="mu-g"><section>' + where(n) + '</section><section>' + s + '</section></div><section class="mu-rows">' + go("pre", tt("muGoBud"), tt("muGoBudS")) + go("rep", tt("muGoRep", { m: n }), tt("muGoRepS")) + go("aud", tt("muGoAud"), tt("muGoAudS")) + '</section>';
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
      return '<section><h2>' + esc(tt("muBudH")) + '</h2><p class="mu-big">' + usd(tot) + I("2026", x["2026"]) + '</p><p class="note">' + esc(tt("muBudN")) + '</p></section>' +
        '<section><h2>' + esc(tt("muSix")) + '</h2><p class="note">' + esc(tt("muSixN")) + '</p><div class="mu-yr">' + YRS.map(function (y) { return '<div>' + srcN((x[y].v / 1e6).toLocaleString(NL(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }), ref(y, x[y]), tt("muD", { y: yl(y) })) + '<i style="height:' + (x[y].v / mx * 140).toFixed(1) + 'px"></i><span>' + String(y - 1).slice(2) + "–" + y.slice(2) + '</span></div>'; }).join("") + '</div>' + notes(n) + '</section>' +
        '<div class="mu-g"><section><h2>' + esc(tt("muUse")) + '</h2>' + bars(U, tot) + '<p class="note">' + esc(tt("muPayN")) + '</p></section><section><h2>' + esc(tt("muSrc")) + '</h2><p class="note">' + esc(tt("muSrcN")) + '</p>' + bars(S, tot) + '</section></div>';
    }
    function html() {
      var n = ELEC.muni, p = pop(n), home = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10"/></svg>';
      return '<div class="mu-scr"><button type="button" class="btn sm" data-muback>&larr; ' + esc(tt("muBack")) + '</button><div class="mu-hd"><div><h1 id="muH" tabindex="-1">' + esc(n) + '</h1>' + (p ? '<p>' + esc(tt("muPop", { n: fmtN(p) })) + '</p>' : '') + '</div><select id="muSel" aria-label="' + esc(tt("muPick")) + '">' + names().map(function (m) { return '<option' + (m === n ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join("") + '</select></div>' +
        '<nav class="gtabs mu-tabs" role="tablist" aria-label="' + esc(tt("muSecs")) + '">' + Object.keys(SEC).map(function (k) { return '<button type="button" role="tab" data-mugo="' + k + '" aria-selected="' + (k === tab) + '"' + (k === "res" ? ' class="gt-home" aria-label="' + esc(tt("mu_res")) + '" title="' + esc(tt("mu_res")) + '">' + home : '>' + esc(tt("mu_" + k))) + '</button>'; }).join("") + '</nav>' +
        '<div id="muPane">' + (tab === "pre" ? pre(n) : tab === "rep" ? '<div class="mcard mu-rep">' + muniSecs(idx(n)) + '</div>' : tab === "aud" ? AUD.slot("e:MUNICIPIO DE " + n.toLocaleUpperCase("es"), tt("afNoAud")) : res(n)) + '</div></div>';
    }
    function draw(focus) { var b = document.querySelector("#elec .mu-scr"); if (!b) { renderElec(); return; } b.outerHTML = html(); if (focus) { var f = document.querySelector(focus); if (f) f.focus({ preventScroll: true }); } }
    function put(push) { try { history[push ? "pushState" : "replaceState"](push ? { mu: 1 } : history.state, "", hash()); } catch (x) {} }
    function open(n, how) {
      if (!rows()[n]) return false;
      if (!ELEC.muni) {
        var s = document.querySelector("#elec .emap"); saved = { y: window.scrollY, st: {}, free: s && s.__free, moved: s && s.__moved, vb: s && s.__vb };
        ["term", "gtab", "mode", "sd", "sd2", "hd", "pin"].forEach(function (k) { saved.st[k] = ELEC[k]; });
      }
      ELEC.muni = n; ELEC.gtab = "alc"; ELEC.term = "2025"; ELEC.hover = -1; tab = how && how.tab || "res";
      if (!how || !how.fromHash) put(true);
      setTab("gov", false); renderElec(); window.scrollTo(0, 0);
      var h = document.getElementById("muH"); if (h) h.focus({ preventScroll: true });
      return true;
    }
    // Al salir, el mapa vuelve como estaba: lo escogido, el acercamiento y el punto de la página
    function leave(g) {
      var s = saved, n = ELEC.muni; ELEC.muni = null; saved = null;
      if (!s || s.st.gtab !== g) { govTab(g, true); return; }
      Object.keys(s.st).forEach(function (k) { ELEC[k] = s.st[k]; }); renderElec();
      var m = document.querySelector("#elec .emap");
      if (m && s.vb && (s.free || s.moved)) { m.__free = s.free; m.__moved = s.moved; m.__zt = null; if (m.__raf) { cancelAnimationFrame(m.__raf); m.__raf = 0; } zoomApply(m, s.vb); m.classList.toggle("zoomed", s.vb[2] < D.map.w / 1.001); var z = document.querySelector("#elec .ezout"); if (z) z.disabled = false; }
      function back() { window.scrollTo(0, s.y); } back(); requestAnimationFrame(back);
      var l = document.querySelector('#elec [data-mun="' + n + '"]'); if (l && l.offsetParent) l.focus({ preventScroll: true });
    }
    function fromHash() {
      var m = /^#gobierno\/municipios\/([^/]+)(?:\/([a-z]+))?$/.exec(location.hash), g;
      if (m) {
        var s = decodeURIComponent(m[1]), n = names().filter(function (x) { return slug(x) === slug(s); })[0], t = Object.keys(SEC).filter(function (k) { return k !== "res" && SEC[k] === m[2]; })[0] || "res";
        if (!n) return false;
        if (n !== ELEC.muni) open(n, { fromHash: true, tab: t }); else if (t !== tab) { tab = t; draw(); }
        return true;
      }
      if (ELEC.muni && (g = gtFromHash())) leave(g);
      return false;
    }
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", function (e) {
      if (!e.target.closest || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var a = e.target.closest("[data-mun]"); if (a) { if (open(a.dataset.mun)) e.preventDefault(); return; }
      var v = e.target.closest("[data-muview]"); if (v) { ELEC.mview = v.dataset.muview; Array.prototype.forEach.call(document.querySelectorAll("[data-muview]"), function (b) { b.setAttribute("aria-pressed", String(b === v)); }); document.querySelector(".gt-alc").setAttribute("data-mview", ELEC.mview); return; }
      var g = e.target.closest("[data-mugo]"); if (g) { tab = g.dataset.mugo; put(false); draw('.mu-tabs [data-mugo="' + tab + '"]'); if (!g.closest(".mu-tabs")) window.scrollTo(0, 0); return; }
      if (e.target.closest("[data-muback]")) { if (history.state && history.state.mu) history.back(); else { leave("alc"); try { history.replaceState(null, "", govHash()); } catch (x) {} } }
    });
    document.addEventListener("change", function (e) { if (e.target.id === "muSel") { ELEC.muni = e.target.value; put(false); draw("#muSel"); } });
    document.addEventListener("input", function (e) { if (e.target.id === "muQ") { q = e.target.value; find(); } });
    return { html: html, top: top, below: below, find: find, link: link, brief: brief, load: load, hash: hash, fromHash: fromHash };
  })();
