  // En qué gasta cada agencia (pedido del dueño, 30 dic. 2026): el presupuesto de la OGP sumado por concepto y por
  // programa (tabla agency_spending; scripts/gasto_agencias.py). Se ve al tocar una agencia en Economía › Presupuesto
  // y en su ficha de Estructura. Se pide solo al abrir una agencia. Los programas van con el nombre literal de la OGP.
  var GASTO = (function () {
    Object.assign(UI.es, { gaH: "En qué gasta", gaC: "Conceptos", gaP: "Programas", gaAll: "Ver los {n}", gaLess: "Ver menos", gaWait: "Buscando en qué gasta…", gaFail: "No se pudo leer en qué gasta. Pruebe otra vez en un momento.", gaTip: "Ver los tres años y la fuente",
      ga2025: "2024-25, gastado", ga2026: "2025-26, aprobado", ga2027: "2026-27, aprobado", gaSum: "Suma de {n} renglones del Excel del presupuesto que publica la OGP.", gaSum1: "Un renglón del Excel del presupuesto que publica la OGP.", gaDoc: "Ver el documento", gaEng: "Dinero aprobado en un solo renglón: la OGP no detalla en qué se usa.", gaBoth: "La OGP lo publica junto: esta cifra es de todas las entidades de ese renglón.",
      gaYr: "Presupuesto aprobado 2026-27, todos los fondos" });
    Object.assign(UI.en, { gaH: "What it spends on", gaC: "Categories", gaP: "Programs", gaAll: "View all {n}", gaLess: "View less", gaWait: "Looking up what it spends on…", gaFail: "What it spends on could not be read. Try again in a moment.", gaTip: "View the three years and the source",
      ga2025: "2024-25, spent", ga2026: "2025-26, approved", ga2027: "2026-27, approved", gaSum: "Sum of {n} lines in the budget spreadsheet published by the OGP.", gaSum1: "One line in the budget spreadsheet published by the OGP.", gaDoc: "View the document", gaEng: "Money approved in a single line: the OGP does not detail what it is used for.", gaBoth: "The OGP publishes it together: this figure covers all the entities on that line.",
      gaYr: "Approved budget 2026-27, all funds" });
    var CON = { A001: ["Nómina y costos relacionados", "Payroll and related costs"], A002: ["Facilidades y servicios públicos", "Facilities and utilities"], A003: ["Servicios comprados", "Purchased services"], A004: ["Donativos, subsidios y otras distribuciones", "Grants, subsidies and other distributions"], A005: ["Transportación y subsistencia", "Transportation and per diem"], A006: ["Servicios profesionales", "Professional services"], A007: ["Otros gastos", "Other expenses"], A008: ["Mejoras permanentes", "Capital improvements"], A009: ["Amortización de la deuda", "Debt service"], A010: ["Materiales y suministros", "Materials and supplies"], A011: ["Compra de equipo", "Equipment purchases"], A012: ["Anuncios y pautas en medios", "Advertising and media"], A013: ["Incentivos y subsidios al bienestar social", "Social welfare incentives and subsidies"], A014: ["Aportaciones a entidades no gubernamentales", "Contributions to non-governmental entities"], A030: ["Plan de pensiones (PayGo)", "Pension plan (PayGo)"], A081: ["Asignaciones englobadas", "Lump-sum allocations"], A082: ["Pareo de fondos federales", "Federal fund matching"], A089: ["Deudas de años anteriores", "Debts from prior years"], A098: ["Reserva presupuestaria", "Budget reserve"] };
    var C = {}, kind = "concepto", todo = {}, TOP = 6;
    function nm(r) { return r.kind === "concepto" && CON[r.code] ? CON[r.code][lang === "es" ? 0 : 1] : r.name.replace(/\u00a0/g, " "); }
    function filas(id, k) {
      var by = {}; C[id].forEach(function (r) { if (r.kind === k) (by[r.code] = by[r.code] || { r: r, v: {} }).v[r.year] = r; });
      return Object.keys(by).map(function (c) { var x = by[c]; x.n = x.v[2027] ? x.v[2027].amount_k : 0; return x; }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; });
    }
    function info(x) {
      var r = x.v[2027] || x.r, h = '<p><b>' + esc(nm(r)) + '</b></p>' + [2025, 2026, 2027].map(function (y) { return x.v[y] ? '<p><small>' + esc(tt("ga" + y)) + '</small>' + money(x.v[y].amount_k) + '</p>' : ""; }).join("");
      if (r.code === "A081") h += '<p>' + esc(tt("gaEng")) + '</p>';
      if ((r.org_nodes || []).length > 1) h += '<p>' + esc(tt("gaBoth")) + '</p>';
      return h + '<p><small>' + esc(r.lines === 1 ? tt("gaSum1") : tt("gaSum", { n: fmtN(r.lines) })) + '</small>' + srcIaT(r) + '</p>';
    }
    function srcIaT(r) { return '<button type="button" class="srcn" data-fuo="' + esc(r.product_id) + '" data-fut="' + esc(r.locator) + '" data-fuu="' + esc(r.original_url) + '">' + esc(tt("gaDoc")) + '</button>'; }
    function body(id) {
      if (C[id] === "fail") return '<p class="note" role="status">' + esc(tt("gaFail")) + '</p>';
      if (!C[id] || C[id].then) return '<p class="note" role="status">' + esc(tt("gaWait")) + '</p>';
      var L = filas(id, kind), n = L.length; if (!n) return "";
      var mx = L[0].n, V = todo[id] || n <= TOP + 1 ? L : L.slice(0, TOP);
      return '<div class="ga-h"><h4>' + esc(tt("gaH")) + '</h4><div class="ga-sw" role="group">' + [["concepto", "gaC"], ["programa", "gaP"]].map(function (k) { return '<button type="button" data-gak="' + k[0] + '" aria-pressed="' + (k[0] === kind) + '">' + esc(tt(k[1])) + '</button>'; }).join("") + '</div></div><p class="ga-y">' + esc(tt("gaYr")) + '</p>' +
        '<ul class="ga-l"' + (kind === "programa" && lang !== "es" ? ' lang="es"' : '') + '>' + V.map(function (x) { return '<li><span>' + esc(nm(x.r)) + '</span><b>' + money(x.n) + srcI({ pop: info(x) }, tt("gaTip")) + '</b><i style="width:' + Math.max(.6, x.n / mx * 100).toFixed(2) + '%"></i></li>'; }).join("") + '</ul>' +
        (n > TOP + 1 ? '<button type="button" class="ga-m" data-gat aria-expanded="' + !!todo[id] + '">' + (todo[id] ? esc(tt("gaLess")) : esc(tt("gaAll", { n: n })) + ' &rsaquo;') + '</button>' : '');
    }
    function paint(id) { Array.prototype.forEach.call(document.querySelectorAll('[data-ga="' + id + '"]'), function (el) { el.innerHTML = body(id); }); }
    // Espacio que se llena solo cuando llega la respuesta
    function slot(id) {
      if (!C[id] || C[id] === "fail") C[id] = BateySupabase.gasto(id).then(function (L) { C[id] = L; }, function () { C[id] = "fail"; }).then(function () { paint(id); });
      return '<div class="ga" data-ga="' + esc(id) + '">' + body(id) + '</div>';
    }
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-gak], [data-gat]"), w = b && b.closest("[data-ga]"); if (!w) return;
      var id = w.dataset.ga, k = b.dataset.gak; if (k) { kind = k; todo[id] = false; } else todo[id] = !todo[id];
      w.innerHTML = body(id); var f = w.querySelector(k ? '[data-gak="' + k + '"]' : "[data-gat]"); if (f) f.focus({ preventScroll: true });
    });
    // Partidas del presupuesto que no tienen entidad propia en el organigrama; al tocar una se ve en qué gasta
    var OTR = { "017": ["Fondos bajo la custodia de la OGP", "Funds held by the OGP"], "025": ["Fondos bajo la custodia de Hacienda", "Funds held by the Treasury"], "040": ["Policía de Puerto Rico", "Puerto Rico Police"], 143: ["Protección y Defensa de las Personas con Impedimentos", "Protection and Advocacy for Persons with Disabilities"], 180: ["Compañía de Turismo", "Tourism Company"], 186: ["Conservación y Desarrollo de Culebra", "Culebra Conservation and Development"], 208: ["Aportaciones a los municipios", "Contributions to municipalities"], 220: ["Programa de Salud Correccional", "Correctional Health Program"], 236: ["Fondo de Innovación para el Desarrollo Agrícola", "Agricultural Development Innovation Fund"], 238: ["Puerto de las Américas (Ponce)", "Port of the Americas (Ponce)"], 266: ["Oficina para Asuntos de Seguridad Pública", "Office of Public Safety Affairs"], 297: ["Junta de Supervisión Fiscal", "Oversight Board"] };
    var otr = null, sel = null;
    function otrasH() {
      if (otr === "fail") return '<p class="note" role="status">' + esc(tt("gaFail")) + '</p>';
      if (!otr) return '<p class="note" role="status">' + esc(tt("gaWait")) + '</p>';
      var L = otr.filter(function (r) { return r.kind === "total" && r.year === 2027 && r.amount_k > 0; }).sort(function (a, b) { return b.amount_k - a.amount_k; });
      return '<ul class="ga-l ga-o">' + L.map(function (r) {
        var c = r.agency_code, on = sel === c, by = { r: r, v: {} }; otr.forEach(function (x) { if (x.agency_code === c && x.kind === "total") by.v[x.year] = x; });
        var t = '<p><b>' + esc((OTR[c] || [r.agency_name, r.agency_name])[lang === "es" ? 0 : 1]) + '</b></p>' + [2025, 2026, 2027].map(function (y) { return by.v[y] ? '<p><small>' + esc(tt("ga" + y)) + '</small>' + money(by.v[y].amount_k) + '</p>' : ""; }).join("") + '<p>' + srcIaT(r) + '</p>';
        return '<li><button type="button" data-gao="' + c + '" aria-expanded="' + on + '">' + esc((OTR[c] || [r.agency_name, r.agency_name])[lang === "es" ? 0 : 1]) + '</button><b>' + money(r.amount_k) + srcI({ pop: t }, tt("gaTip")) + '</b><i style="width:' + Math.max(.6, r.amount_k / L[0].amount_k * 100).toFixed(2) + '%"></i>' + (on ? '<div class="ga-in">' + slot("x" + c) + '</div>' : '') + '</li>'; }).join("") + '</ul>';
    }
    function otras() {
      if (!otr || otr === "fail") { otr = null; BateySupabase.gasto("").then(function (L) { otr = L; }, function () { otr = "fail"; }).then(function () { var el = document.querySelector("[data-gaot]"); if (el) el.innerHTML = otrasH(); }); }
      return '<div class="ga" data-gaot>' + otrasH() + '</div>';
    }
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-gao]"); if (!b) return;
      var c = b.dataset.gao, w = b.closest("[data-gaot]"); sel = sel === c ? null : c; w.innerHTML = otrasH(); w.querySelector('[data-gao="' + c + '"]').focus({ preventScroll: true });
    });
    return { slot: slot, otras: otras };
  })();
