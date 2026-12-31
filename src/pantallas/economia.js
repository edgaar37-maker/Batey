  // Pestaña Economía (#economia; mapa del dinero, maqueta aprobada por el dueño, 31 dic. 2026: sin pestañas ni ventanas).
  // Tres columnas en una sola escala: Entra, Sale y Debe. Al tocar un recuadro, crece en su
  // sitio y muestra lo que hay detrás de su número (economia-recuadros.js); cada pedazo se abre igual. Debajo, «La isla en
  // gráficas» (las doce cifras), «Informes recientes» y «Próximos informes». La cronología completa desde 1947
  // (graficas.js) se abre desde aquí; antes estaba al fondo de Estructura. Las series salen de la base de datos
  // (economic_series y economic_values, BateySupabase.econ; respaldo data/fuentes/economia-series.json): solo fuentes
  // oficiales, y cada cifra abre su documento en el lugar exacto. El presupuesto de cada entidad es el de D.org (OGP; también en la base) y lo
  // de la Junta, data/junta-resumen.json (ficha-junta.js).
  var ECON = (function () {
    Object.assign(UI.es, { ecChrono: "Cronología desde 1947", ecSrc: "Ver la fuente en el repertorio", ecMax: "{v} en {y}", ecPromesa: "2016: PROMESA y la Junta", ecTable: "Año", ecPick: "Escoja una cifra para ver su gráfica",
      ecS_gdp: "PIB", ecS_gnp: "PNB", ecS_act: "Actividad", ecS_unemp: "Desempleo", ecS_part: "Participación", ecS_cpi: "Inflación", ecS_medinc: "Ingreso", ecS_pov: "Pobreza", ecS_rev: "Recaudos", ecS_fed: "Federales", ecS_debt: "Deuda", ecS_pop: "Población",
      ecL_gnp: "Producto Nacional Bruto (PNB)", ecL_act: "Índice de Actividad Económica", ecL_part: "Tasa de participación laboral", ecL_cpi: "Inflación", ecL_pov: "Personas bajo el nivel de pobreza", ecL_rev: "Ingresos netos al Fondo General", ecL_fed: "Transferencias federales",
      ecC_gnp: "Valor de lo que producen los residentes de Puerto Rico en un año fiscal, sin ajustar por inflación.", ecC_act: "Combina empleo, venta de cemento, gasolina y energía eléctrica. Enero de 1980 es 100.", ecC_part: "Parte de la población de 16 años o más que trabaja o busca trabajo, promedio de cada año.", ecC_cpi: "Cuánto subieron los precios al consumidor en cada año fiscal.", ecC_pov: "Parte de la población con ingresos bajo el nivel de pobreza federal.", ecC_rev: "Lo que recauda Hacienda para el Fondo General en cada año fiscal.", ecC_fed: "Lo que el gobierno federal transfiere a personas en Puerto Rico, más una parte pequeña en subsidios a industrias, en cada año fiscal. No incluye lo que aporta al gobierno de Puerto Rico, que va en otra cuenta.",
      ecL_unemp: "Tasa de desempleo", ecL_medinc: "Ingreso mediano del hogar", ecL_pop: "Población", ecL_gdp: "Producto Interno Bruto (PIB)", ecL_debt: "Deuda pública y PNB",
      ecHh: "por hogar al año", ecAllV: "Cifras y documentos", ecVal: "Cifra", ecDoc: "Documento", ecDocI: "{y}. Abrir el documento oficial: {l}", ecSt_p: "preliminar", ecSt_r: "revisada", ecFail: "No se pudieron cargar las cifras. Intente de nuevo más tarde.",
      ecC_unemp: "Personas sin empleo, como parte de la fuerza laboral, promedio de cada año. No hay cifra anual de 2020.", ecC_medinc: "La mitad de los hogares recibe menos y la otra mitad, más. Cada cifra es el estimado de ese año, en dólares de ese año.",
      ecC_pop: "Personas que residen en Puerto Rico, estimado al 1 de julio. Desde 2020 se calcula a partir del Censo de ese año, por eso la línea se corta.", ecC_gdp: "Valor de lo que se produce en Puerto Rico en un año fiscal, sin ajustar por inflación.",
      ecC_debt: "PNB: valor de lo que producen los residentes de Puerto Rico en un año fiscal, sin ajustar por inflación; parte de su aumento es alza de precios. Deuda: gobierno central, corporaciones públicas y municipios, al 30 de junio. La línea se corta entre 2017 y 2018 porque las cifras salen de ediciones distintas que no son del todo comparables: la parte del gobierno central pasa de $13,881 millones a $30,656 millones en un año. Las de 2018 en adelante no están auditadas.",
      ecDbt: "Deuda", ecPerD: "Por cada dólar de PNB, el gobierno debe {c}", ecPerY: "En {y} debía {c}.", ecPerH: "Por dólar", ecPerT: "{c} por cada dólar de PNB", ecPerF: "Deuda pública entre PNB, al cierre del año fiscal {y}.", ecPerI: "Ver cómo se calcula y sus documentos",
      ecBkr: "Gobierno central en quiebra", ecBkrS: "En quiebra", ecHow: "Cómo pasó", ecNow: "¿Sigue en quiebra?",
      ecH1D: "Año fiscal 2007", ecH1: "Descontada la inflación, el PNB empieza a bajar; la deuda sigue subiendo.", ecH2D: "Agosto de 2015", ecH2: "El gobierno empieza a dejar de pagar su deuda.", ecH3D: "30 de junio de 2016", ecH3: "Se aprueba la ley federal PROMESA, que crea la Junta de Supervisión Fiscal.", ecH4D: "3 de mayo de 2017", ecH4: "El gobierno central entra en quiebra (Título III de PROMESA).", ecH5D: "15 de marzo de 2022", ecH5: "Empieza a regir el plan que reduce la deuda: el gobierno central sale de la quiebra.",
      ecCg: "Gobierno central: salió", ecCgT: "Su plan para reducir la deuda rige desde el 15 de marzo de 2022.", ecAee: "Energía Eléctrica (AEE): sigue en quiebra", ecAeeT: "Desde julio de 2017, sin acuerdo con todos sus acreedores (a octubre de 2026).",
      ecRec: "Informes recientes", ecRecAll: "Ver todos los informes recientes", ecRecLess: "Ver menos", ecNext: "Próximos informes", ecNext0: "No hay informes anunciados para los próximos días.", ecRecFail: "No se pudieron cargar los informes recientes. Intente de nuevo más tarde.", ecR_eco: "Economía", ecR_tra: "Trabajo", ecR_con: "Construcción", ecR_jsf: "Junta de Supervisión Fiscal", ecQ: "Trimestre {q} de {y}",
      ecBudCh: "{p} vs. AF2026", ecLess: "Ver menos",
      ecJT: "Lo que decide sobre el dinero público", ecPlan: "Plan fiscal certificado más reciente", ecChg: "Cambios de presupuesto, AF{y}", ecChgN: "solicitudes cerradas", ecCon: "Contratos revisados en {y}", ecConN: "contratos", ecWho: "Quiénes son y qué poder tienen",
      ecP_aprobado: "Aprobadas", ecP_observaciones: "Aprobadas con observaciones", ecP_parte: "Aprobadas en parte", ecP_condiciones: "Aprobadas con condiciones", ecP_denegado: "Denegadas", ecP_retirado: "Retiradas o cerradas sin respuesta", ecP_otros: "Otras",
      ecK_aprobado: "Aprobados", ecK_observaciones: "Aprobados con observaciones", ecK_parte: "Aprobados en parte", ecK_condiciones: "Aprobados con condiciones", ecK_denegado: "Rechazados", ecK_retirado: "Retirados o cerrados sin respuesta", ecK_otros: "Otros" });
    Object.assign(UI.en, { ecChrono: "Timeline since 1947", ecSrc: "View the source in the directory", ecMax: "{v} in {y}", ecPromesa: "2016: PROMESA and the Board", ecTable: "Year", ecPick: "Choose a figure to see its chart",
      ecS_gdp: "GDP", ecS_gnp: "GNP", ecS_act: "Activity", ecS_unemp: "Jobless", ecS_part: "Participation", ecS_cpi: "Inflation", ecS_medinc: "Income", ecS_pov: "Poverty", ecS_rev: "Revenue", ecS_fed: "Federal", ecS_debt: "Debt", ecS_pop: "Population",
      ecL_gnp: "Gross National Product (GNP)", ecL_act: "Economic Activity Index", ecL_part: "Labor force participation rate", ecL_cpi: "Inflation", ecL_pov: "People below the poverty level", ecL_rev: "Net General Fund revenue", ecL_fed: "Federal transfers",
      ecC_gnp: "Value of what residents of Puerto Rico produce in a fiscal year, not adjusted for inflation.", ecC_act: "Combines employment, cement sales, gasoline and electricity. January 1980 is 100.", ecC_part: "Share of the population aged 16 or older that works or looks for work, yearly average.", ecC_cpi: "How much consumer prices rose in each fiscal year.", ecC_pov: "Share of the population with income below the federal poverty level.", ecC_rev: "What the Treasury collects for the General Fund in each fiscal year.", ecC_fed: "What the federal government transfers to people in Puerto Rico, plus a small share in subsidies to industries, in each fiscal year. It does not include its grants to the government of Puerto Rico, which are counted separately.",
      ecL_unemp: "Unemployment rate", ecL_medinc: "Median household income", ecL_pop: "Population", ecL_gdp: "Gross Domestic Product (GDP)", ecL_debt: "Public debt and GNP",
      ecHh: "per household a year", ecAllV: "Figures and documents", ecVal: "Figure", ecDoc: "Document", ecDocI: "{y}. Open the official document: {l}", ecSt_p: "preliminary", ecSt_r: "revised", ecFail: "The figures could not be loaded. Please try again later.",
      ecC_unemp: "People without a job as a share of the labor force, yearly average. There is no annual figure for 2020.", ecC_medinc: "Half of households receive less and half receive more. Each figure is that year's estimate, in that year's dollars.",
      ecC_pop: "People living in Puerto Rico, estimated on July 1. From 2020 on it is based on that year's census, which is why the line breaks.", ecC_gdp: "Value of what is produced in Puerto Rico in a fiscal year, not adjusted for inflation.",
      ecC_debt: "GNP: value of what residents of Puerto Rico produce in a fiscal year, not adjusted for inflation; part of its increase is higher prices. Debt: central government, public corporations and municipalities, on June 30. The line breaks between 2017 and 2018 because the figures come from different editions that are not fully comparable: the central government's share goes from $13,881 million to $30,656 million in one year. Figures from 2018 on are unaudited.",
      ecDbt: "Debt", ecPerD: "For every dollar of GNP, the government owes {c}", ecPerY: "In {y} it owed {c}.", ecPerH: "Per dollar", ecPerT: "{c} per dollar of GNP", ecPerF: "Public debt divided by GNP, at the close of fiscal year {y}.", ecPerI: "See how it is calculated and its documents",
      ecBkr: "Central government in bankruptcy", ecBkrS: "In bankruptcy", ecHow: "How it happened", ecNow: "Is it still bankrupt?",
      ecH1D: "Fiscal year 2007", ecH1: "Adjusted for inflation, GNP starts to fall; debt keeps rising.", ecH2D: "August 2015", ecH2: "The government starts missing debt payments.", ecH3D: "June 30, 2016", ecH3: "The federal PROMESA law is enacted, creating the Oversight Board.", ecH4D: "May 3, 2017", ecH4: "The central government enters bankruptcy (PROMESA Title III).", ecH5D: "March 15, 2022", ecH5: "The plan that reduces the debt takes effect: the central government leaves bankruptcy.",
      ecCg: "Central government: out", ecCgT: "Its plan to reduce the debt has been in effect since March 15, 2022.", ecAee: "Electric Power Authority (PREPA): still bankrupt", ecAeeT: "Since July 2017, without an agreement with all its creditors (as of October 2026).",
      ecRec: "Recent reports", ecRecAll: "See all recent reports", ecRecLess: "Show less", ecNext: "Upcoming reports", ecNext0: "No reports have been announced for the coming days.", ecRecFail: "Recent reports could not be loaded. Please try again later.", ecR_eco: "Economy", ecR_tra: "Labor", ecR_con: "Construction", ecR_jsf: "Financial Oversight Board", ecQ: "Quarter {q} of {y}",
      ecBudCh: "{p} vs. FY2026", ecLess: "Show less",
      ecJT: "What it decides about public money", ecPlan: "Most recent certified fiscal plan", ecChg: "Budget changes, FY{y}", ecChgN: "closed requests", ecCon: "Contracts reviewed in {y}", ecConN: "contracts", ecWho: "Who they are and what powers they have",
      ecP_aprobado: "Approved", ecP_observaciones: "Approved with observations", ecP_parte: "Partially approved", ecP_condiciones: "Approved with conditions", ecP_denegado: "Denied", ecP_retirado: "Withdrawn or closed without answer", ecP_otros: "Other",
      ecK_aprobado: "Approved", ecK_observaciones: "Approved with observations", ecK_parte: "Partially approved", ecK_condiciones: "Approved with conditions", ecK_denegado: "Rejected", ecK_retirado: "Withdrawn or closed without answer", ecK_otros: "Other" });
    var sel = "unemp", wide = null, masR = false, NV = null;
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
    var SER = {}, DES = {}, state = "load"; // DES: los desgloses de las otras pestañas (fp_, fg_, uso_, origen_, imp_, tramo_)
    function keys() { return Object.keys(K).filter(function (k) { return SER[k]; }); }
    function pts(k) { return SER[k]; }
    // La línea no une años sin dato, ni el cambio de serie de la población (Censo 2020), ni el de la deuda (2018: otra edición, no del todo comparable)
    var CUT = { pop: 2020, debt: 2018 };
    function runs(k) { var o = []; splitRuns(pts(k)).forEach(function (r) { var c = CUT[k] ? r.filter(function (p) { return p.yr < CUT[k]; }).length : 0; if (c && c < r.length) o.push(r.slice(0, c), r.slice(c)); else o.push(r); }); return o; }
    function load() {
      return BateySupabase.econ().then(function (L) {
        var S = {}, DS = {}; L.forEach(function (v) { var o = K[v.series_id] ? S : DS; (o[v.series_id] = o[v.series_id] || []).push({ yr: v.year, v: v.value_num, e: v.status, s: v }); });
        [S, DS].forEach(function (o) { Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return a.yr - b.yr; }); }); });
        SER = S; DES = DS; state = keys().length ? "ok" : "fail"; if (!SER[sel]) sel = keys()[0] || sel;
      }).catch(function () { state = "fail"; }).then(refresh);
    }
    // ⓘ de una cifra: su celda en la hoja oficial, su página en el PDF guardado o, si la fuente no es un documento, su ficha en el repertorio
    function docI(k, p) { return docX(p, tt("ecL_" + k) + ", " + yl(k, p.yr), when(k, p)); }
    function docX(p, t, y) {
      var v = p.s, tip = tt("ecDocI", { y: y, l: v.locator }), m = /^(.+?\.(?:xlsx|pdf))(?:, hoja «(.+?)», columna (.+?), fila (.+))?/.exec(v.locator);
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
    // ----- Deuda contra PNB (pedido del dueño, 30 dic. 2026; escogió las dos líneas): una sola escala, en millones, con los momentos de la quiebra -----
    // at: la fecha en años fiscales (2016.0 = 30 de junio de 2016); ev: el acontecimiento de D.events de donde sale su fuente
    var HITOS = [{ at: 2007 }, { at: 2015.1, ev: "default-2015" }, { at: 2016, ev: "promesa" }, { at: 2016.84, ev: "title-iii-filed" }, { at: 2021.7, ev: "plan-confirmed" }];
    // Sin las cifras desde antes de la crisis (la base aún sin su migración) queda la gráfica de una sola línea
    function pair() { return !!(SER.debt && SER.debt[0].yr < 2007 && gnpAt(2007) && gnpAt(last("debt").yr)); }
    function gnpAt(y) { return (SER.gnp || []).filter(function (p) { return p.yr === y; })[0]; }
    function per(p) { var g = gnpAt(p.yr); return g ? Math.round(p.v / g.v * 100) + "¢" : "—"; }
    function evI(id) { return info(D.events.filter(function (e) { return e.id === id; })[0].sources); }
    function hitI(h) { return h.ev ? evI(h.ev) : docI("gnp", gnpAt(2007)); }
    function perI(p) { return srcI({ pop: '<p>' + esc(tt("ecPerF", { y: p.yr })) + '</p>' + popRow(tt("ecDbt"), esc(K.debt.f(p.v)) + docI("debt", p)) + popRow(tt("ecS_gnp"), esc(K.gnp.f(gnpAt(p.yr).v)) + docI("gnp", gnpAt(p.yr))) }, tt("ecPerI")); }
    function chart2() {
      var P = pts("debt"), Q = SER.gnp, box = document.getElementById("ecPlot"), W = Math.max(280, box ? box.clientWidth : 340), small = W < 600, H = small ? 270 : 340;
      var mx = niceMax(Math.max.apply(null, P.concat(Q).map(function (p) { return p.v; }))), L = Math.ceil(K.debt.a(mx).length * 6.7) + 10, R = 14, T = 46, B = 24, i;
      var a = Math.min(P[0].yr, Q[0].yr), b = Math.max(last("debt").yr, last("gnp").yr), X = function (y) { return L + (y - a) / (b - a) * (W - L - R); }, Y = function (v) { return H - B - v / mx * (H - T - B); };
      var x0 = X(HITOS[3].at), x1 = X(HITOS[4].at);
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true"><rect class="bk" x="' + x0 + '" y="' + T + '" width="' + (x1 - x0) + '" height="' + (H - B - T) + '"/>';
      for (i = 0; i <= 4; i++) s += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(mx / 4 * i) + '" y2="' + Y(mx / 4 * i) + '"/><text x="' + (L - 7) + '" y="' + (Y(mx / 4 * i) + 4) + '" text-anchor="end">' + esc(K.debt.a(mx / 4 * i)) + '</text>';
      s += '<text class="prt" x="' + (x0 + x1) / 2 + '" y="' + (H - B - 8) + '" text-anchor="middle">' + esc(tt(small ? "ecBkrS" : "ecBkr")) + '</text>';
      for (i = Math.ceil(a / 5) * 5; i <= b; i += 5) s += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + i + '</text>';
      var cy = function (j) { return j === 2 ? 12 : 32; }; // el tercero va más arriba: en el teléfono los tres de 2015 a 2017 no caben en fila
      HITOS.forEach(function (h, j) { s += '<line class="hl" x1="' + X(h.at) + '" x2="' + X(h.at) + '" y1="' + (cy(j) + 9) + '" y2="' + (H - B) + '"/>'; });
      [["gnp", ""], ["debt", " d"]].forEach(function (k) { runs(k[0]).forEach(function (r) { s += '<path class="ln' + k[1] + '" d="M' + r.map(function (p) { return X(p.yr).toFixed(1) + "," + Y(p.v).toFixed(1); }).join("L") + '"/>'; }); });
      [["gnp", "", "ecS_gnp"], ["debt", " d", "ecDbt"]].forEach(function (k) { var e = last(k[0]), up = e.v >= last(k[0] === "gnp" ? "debt" : "gnp").v;
        s += '<circle class="dt' + k[1] + '" cx="' + X(e.yr) + '" cy="' + Y(e.v) + '" r="4.5"/><text class="v" x="' + (X(e.yr) + 5) + '" y="' + (Y(e.v) + (up ? -12 : 22)) + '" text-anchor="end">' + esc(tt(k[2]) + " " + K[k[0]].a(e.v)) + '</text>'; });
      HITOS.forEach(function (h, j) { s += '<circle class="hc" cx="' + X(h.at) + '" cy="' + cy(j) + '" r="9"/><text class="hn" x="' + X(h.at) + '" y="' + (cy(j) + 3.8) + '" text-anchor="middle">' + (j + 1) + '</text>'; });
      s += '<g class="hv" hidden><line y1="' + T + '" y2="' + (H - B) + '"/><circle class="dt d" r="5"/></g></svg><div class="ec-tip" hidden></div>';
      return { html: s, X: X, Y: Y, W: W, side: true };
    }
    function legend() { return '<p class="ec-ky"><span><i class="s1"></i>' + esc(tt("ecS_gnp")) + '</span><span><i class="s4"></i>' + esc(tt("ecDbt")) + '</span></p>'; }
    // Debajo de la gráfica de la deuda: qué pasó en cada número y quién sigue en quiebra
    function story() {
      if (sel !== "debt" || !pair()) return "";
      return '<h4 class="ec-sub">' + esc(tt("ecHow")) + '</h4><ol class="ec-hi">' + HITOS.map(function (h, j) { return '<li><i aria-hidden="true">' + (j + 1) + '</i><span><b>' + esc(tt("ecH" + (j + 1) + "D")) + '.</b> ' + esc(tt("ecH" + (j + 1))) + hitI(h) + '</span></li>'; }).join("") + '</ol>' +
        '<h4 class="ec-sub">' + esc(tt("ecNow")) + '</h4><div class="ec-st"><p><b><span aria-hidden="true">✓ </span>' + esc(tt("ecCg")) + '</b>' + esc(tt("ecCgT")) + evI("plan-confirmed") + '</p><p class="q"><b><span aria-hidden="true">● </span>' + esc(tt("ecAee")) + '</b>' + esc(tt("ecAeeT")) + info(D.rulesSources.econ.filter(function (x) { return x.k === "aee"; })) + '</p></div><p class="ec-nt">' + esc(tt("ecC_debt")) + '</p>';
    }
    var C = null;
    function plot() {
      var box = document.getElementById("ecPlot"); if (!box) return;
      if (state !== "ok") return;
      C = sel === "debt" && pair() ? chart2() : chart(sel); wide = box.clientWidth; box.innerHTML = C.html;
    }
    function hover(e) {
      var box = document.getElementById("ecPlot"), g = box.querySelector(".hv"), t = box.querySelector(".ec-tip"); if (!g || !C) return;
      var x = e.clientX - box.getBoundingClientRect().left, p = pts(sel).reduce(function (u, q) { return Math.abs(C.X(q.yr) - x) < Math.abs(C.X(u.yr) - x) ? q : u; });
      var px = C.X(p.yr); g.removeAttribute("hidden");
      g.querySelector("line").setAttribute("x1", px); g.querySelector("line").setAttribute("x2", px);
      g.querySelector("circle").setAttribute("cx", px); g.querySelector("circle").setAttribute("cy", C.Y(p.v));
      var q = C.side && gnpAt(p.yr);
      t.hidden = false; t.innerHTML = q ? '<b>' + esc(yl(sel, p.yr)) + '</b><br>' + esc(tt("ecS_gnp")) + ' <b>' + esc(K.gnp.a(q.v)) + '</b><br>' + esc(tt("ecDbt")) + ' <b>' + esc(K.debt.a(p.v)) + '</b><br>' + esc(tt("ecPerT", { c: per(p) })) : '<b>' + esc(K[sel].f(p.v)) + '</b> ' + esc(when(sel, p));
      t.style.top = q ? "50px" : "";
      t.style.left = Math.max(0, Math.min(C.W - t.offsetWidth, q ? (px > C.W / 2 ? px - t.offsetWidth - 10 : px + 10) : px - t.offsetWidth / 2)) + "px";
    }
    function unhover() { var g = document.querySelector("#ecPlot .hv"), t = document.querySelector("#ecPlot .ec-tip"); if (g) { g.setAttribute("hidden", ""); t.hidden = true; } }

    // ----- Presupuesto por entidad (AF2027, OGP; lo dibuja economia-recuadros.js) -----
    // Las entidades que la OGP publica juntas (Asamblea Legislativa, Tribunal General de Justicia) van una sola vez, con ese nombre
    function buds() {
      var seen = {};
      return D.org.nodes.filter(function (n) {
        if (!n.bud || !n.bud.c[2]) return false;
        if (!n.bud.shared) return true;
        if (seen[n.bud.shared]) return false; return (seen[n.bud.shared] = true);
      }).sort(function (a, b) { return b.bud.c[2] - a.bud.c[2]; });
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

    function caption() {
      if (sel === "debt" && pair()) {
        var e = last("debt"), m = pts("debt").filter(function (p) { return p.yr < CUT.debt && gnpAt(p.yr); }).reduce(function (u, p) { return !u || p.v / gnpAt(p.yr).v > u.v / gnpAt(u.yr).v ? p : u; }, null);
        return '<h3>' + esc(tt("ecL_debt")) + '</h3><div class="ec-now ec-per"><span>' + esc(tt("ecPerD", { c: "\u0001" })).replace("\u0001", '<b>' + per(e) + '</b>') + perI(e) + '</span></div>' + (m ? '<p>' + esc(tt("ecPerY", { y: m.yr, c: per(m) })) + perI(m) + '</p>' : "") + legend();
      }
      return '<h3>' + esc(tt("ecL_" + sel)) + '</h3><div class="ec-now"><b>' + big(sel) + docI(sel, last(sel)) + '</b></div><p>' + esc(tt("ecC_" + sel)) + '</p>';
    }
    // Todas las cifras de la serie, cada una con su documento
    function table() {
      if (sel === "debt" && pair()) return '<table class="two"><tr><th>' + esc(tt("ecTable")) + '</th><th>' + esc(tt("ecS_gnp")) + '</th><th>' + esc(tt("ecDbt")) + '</th><th>' + esc(tt("ecPerH")) + '</th></tr>' + pts(sel).slice().reverse().map(function (p) { var g = gnpAt(p.yr); return '<tr><td>' + p.yr + '</td><td>' + (g ? esc(K.gnp.a(g.v)) + docI("gnp", g) : "—") + '</td><td>' + esc(K.debt.a(p.v)) + docI(sel, p) + '</td><td>' + per(p) + '</td></tr>'; }).join("") + '</table>';
      return '<table><tr><th>' + esc(tt("ecTable")) + '</th><th>' + esc(tt("ecVal")) + '</th><th>' + esc(tt("ecDoc")) + '</th></tr>' + pts(sel).slice().reverse().map(function (p) { return '<tr><td>' + esc(when(sel, p)) + '</td><td>' + esc(K[sel].f(p.v)) + '</td><td>' + docI(sel, p) + '</td></tr>'; }).join("") + '</table>';
    }
    // ----- Dónde se está: [] es el mapa; [sección] y [sección, pedazo], un recuadro abierto -----
    // Las direcciones de las pestañas que hubo antes siguen llegando a lo suyo; «junta», a Presupuesto
    var TH = { per: "federales", gob: "federales-gobierno", imp: "impuestos", pro: "propios", pre: "presupuesto", deu: "deuda", gra: "graficas" };
    var ruta = [], hecha = null, toque = null;
    function dir(r) { return "#economia" + (r[0] ? "/" + TH[r[0]] + (r[1] ? "/" + r[1] : "") : ""); }
    function hash() { return dir(ruta); }
    function fijar(k, id) { ruta = k ? id ? [k, id] : [k] : []; masR = false; REC.entra(k, id); }
    function fromHash() {
      var m = /^#economia(?:\/([a-z-]+)(?:\/([\w-]+))?)?$/.exec(location.hash); if (!m) return false;
      if (m[1] === "junta") m[1] = "presupuesto";
      var k = Object.keys(TH).filter(function (x) { return TH[x] === m[1]; })[0]; fijar(k, k && !/^(deu|gra)$/.test(k) ? m[2] : null); return true;
    }
    // Sin animación ni paso en el historial (enlaces de otras pantallas)
    function go(k) { fijar(TH.hasOwnProperty(k) ? k : ""); render(); try { history.replaceState(null, "", hash()); } catch (x) {} }
    // Al tocar un recuadro: suma un paso al historial, así «atrás» lo encoge
    function ir(n, cambia) { var r = n ? n.split("/") : []; if (r.join("/") === ruta.join("/")) return; fijar(r[0], r[1]); try { history[cambia ? "replaceState" : "pushState"](null, "", hash()); } catch (x) {} if (cambia) render(); else mover(); }
    // ----- Informes recientes y próximos (data/economia-novedades.json, scripts/economia-novedades.mjs) -----
    var ICO = { eco: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>', tra: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>', con: '<path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6"/>', jsf: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>' }, TC = { eco: "ley", tra: "oe", con: "rg", jsf: "jsf" };
    function loc() { return lang === "es" ? "es-PR" : "en-US"; }
    function hoy() { return new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10); }
    function dia(f) { var d = new Date(f + "T12:00:00"), o = function (k) { var r = {}; r[k] = "short"; return d.toLocaleDateString(loc(), r).replace(".", ""); }; return { n: d.getDate(), w: o("weekday"), m: o("month") }; }
    function perT(p) { var m = /^(\d{4})-T(\d)$/.exec(p || ""); return !p ? "" : m ? tt("ecQ", { q: m[2], y: m[1] }) : /^\d{4}-\d\d$/.test(p) ? fmtDate(p) : p; }
    // Un PDF se abre en el visor; lo demás (hojas y ZIP), en la ficha del informe en Fuentes
    function informe(x) {
      var base = window.BateySupabase && BateySupabase.config.docs, at;
      if (x.ruta && base) { if (x._k == null) x._k = DOCV.push({ type: x.t === "jsf" ? "jsf" : "informe", title_es: x.n, title_en: x.n, date: x.f, file: x.archivo, bytes: x.bytes, sha256: x.sha256, path: x.ruta, url: base + "/" + x.ruta.split("/").map(encodeURIComponent).join("/"), original: x.u }) - 1; at = 'data-docv="' + x._k + '"'; }
      else if (x.id) at = 'data-fuo="' + esc(x.id) + '" data-fuu="' + esc(x.u) + '"';
      else return "";
      var s = [perT(x.p), x.a].filter(Boolean).join(" · ");
      return '<div class="nov-e"><button type="button" class="nov-it" ' + at + ' style="--tc:var(--nov-' + TC[x.t] + ')"><span class="nov-tag"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[x.t] + '</svg>' + esc(tt("ecR_" + x.t)) + '</span><b>' + esc(x.n) + '</b>' + (s ? '<span class="nov-m">' + esc(s) + '</span>' : '') + '</button></div>';
    }
    function feed() {
      if (!NV) return '<div class="nov ec-nov"></div>';
      if (NV === "fail") return '<div class="nov ec-nov"><p class="note" role="status">' + esc(tt("ecRecFail")) + '</p></div>';
      var h = hoy(), L = masR ? NV.items : NV.items.slice(0, 6), days = [], P = NV.proximos.filter(function (x) { return x.f >= h; }).slice(0, 5);
      L.forEach(function (x) { var d = days[days.length - 1]; if (!d || d.f !== x.f) days.push(d = { f: x.f, it: [] }); d.it.push(x); });
      return '<div class="nov ec-nov"><div class="nov-main"><div class="nov-fh"><h3>' + esc(tt("ecRec")) + '</h3></div>' + days.map(function (d) { var o = dia(d.f); return '<div class="nov-row"><h4 class="nov-date"><span>' + esc(o.w + " " + o.n + " " + o.m) + '</span></h4><div class="nov-its">' + d.it.map(informe).join("") + '</div></div>'; }).join("") +
        (NV.items.length > 6 ? '<button type="button" class="nov-more" data-ecmas aria-expanded="' + masR + '">' + esc(tt(masR ? "ecRecLess" : "ecRecAll")) + '</button>' : '') + '</div><aside class="nov-up"><h3>' + esc(tt("ecNext")) + '</h3>' +
        (P.length ? P.map(function (x) { var o = dia(x.f), s = [x.a, perT(x.p)].filter(Boolean).join(" · "); return '<' + (x.id ? 'button type="button" data-fuo="' + esc(x.id) + '"' : 'div') + ' class="nov-ue uno"><span class="nov-cd"><b>' + o.n + '</b><small>' + esc(o.m) + '</small></span><span><span class="nov-ul"><b>' + esc(lang === "es" ? x.n : x.o) + '</b><span>' + esc(s) + '</span></span></span></' + (x.id ? "button" : "div") + '>'; }).join("") : '<p class="note">' + esc(tt("ecNext0")) + '</p>') + '</aside></div>';
    }
    fetch("data/economia-novedades.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { NV = j; }, function () { NV = "fail"; }).then(refresh);
    function graficas() {
      return '<section class="ec-card"><div class="ec-inds" role="group" aria-label="' + esc(tt("ecPick")) + '">' + keys().map(function (k) {
          return '<button type="button" data-ecind="' + k + '" aria-pressed="' + (k === sel) + '" title="' + esc(tt("ecL_" + k)) + '"><span>' + esc(tt("ecS_" + k)) + '</span><b>' + esc(K[k].a(last(k).v)).replace(/\u00a0M$/, '<small>\u00a0M</small>') + '</b></button>'; }).join("") +
        '</div><div class="ec-cap">' + caption() + '</div><div class="ec-plot" id="ecPlot"></div><div id="ecStory">' + story() + '</div><div class="ec-ft"><details class="ec-tab"><summary>' + esc(tt("ecAllV")) + '</summary><div></div></details>' + crono() + '</div></section>';
    }
    function crono() { return '<button type="button" class="ec-lnk" id="ecoOpen">' + esc(tt("ecChrono")) + ' &rsaquo;</button>'; }
    //@incluir pantallas/economia-recuadros.js
    // ----- El mapa del dinero: la altura de cada recuadro es su número, en una sola escala (--k en economia.css) -----
    function caja(k, t, v, cl) { return '<button type="button" class="ec-bx' + (cl ? " " + cl : "") + '" data-ecr="' + k + '" style="--v:' + (v / 1000).toFixed(3) + '"><span>' + esc(tt(t)) + '</span><b>' + esc(usdM(v)) + '</b></button>'; }
    // Entra (con lo que paga el presupuesto arriba, a la altura de este), Sale y Debe; cada una, su símbolo y un solo color
    var ICM = { in: '<path d="M2 12h13M10 6l6 6-6 6M21 4v16"/>', out: '<path d="M3 4v16M8 12h13M15 6l6 6-6 6"/>', owe: '<path d="M12 6v7l4 3"/><circle cx="12" cy="12" r="9.5"/>' };
    function plano() {
      if (!["per", "gob", "imp", "pro", "deu"].every(REC.hay)) return REC.falta();
      var o = function (k) { return REC.ori(k).v / 1000; }, f = last("fed"), d = last("debt"), y = f.yr === d.yr ? String(f.yr) : f.yr + ", " + d.yr;
      var col = function (c, t, h) { return '<div class="ec-' + c + '"><h3><svg viewBox="0 0 24 24" aria-hidden="true">' + ICM[c] + '</svg>' + esc(tt(t)) + '</h3>' + h + '</div>'; };
      // Las flechas: cada parte que paga el presupuesto, a su misma altura
      var P = ["pro", "imp", "gob"].map(o), T = P[0] + P[1] + P[2], a = 0, g = T * .008;
      var fl = P.map(function (v, i) { var y0 = a + g, y1 = a + v - g; a += v; return '<path d="M0 ' + y0 + 'H86L100 ' + (y0 + y1) / 2 + 'L86 ' + y1 + 'H0Z" opacity="' + [.3, .42, .55][i] + '"/>'; }).join("");
      return '<section class="ec-mp">' + col("in", "emIn", caja("pro", "emPro", P[0], "ch") + caja("imp", "emImp", P[1]) + '<div class="ec-fed">' + caja("gob", "emGob", P[2]) + '<span class="ec-fedt"><em>' + esc(tt("emFed")) + '</em></span>' + caja("per", "emPer", f.v) + '</div>') +
        '<svg class="ec-fl" style="--v:' + (T / 1000).toFixed(3) + '" viewBox="0 0 100 ' + T + '" preserveAspectRatio="none" aria-hidden="true">' + fl + '</svg>' +
        col("out", "emOut", caja("pre", "emPreG", D.org.total[2] / 1000, "gr")) + col("owe", "emOwe", caja("deu", "emDeu", d.v, "gr")) +
        srcI({ pop: '<p>' + esc(tt("emNote1")) + '</p><p>' + esc(tt("emNote2", { p: REC.afl(2027), f: y })) + '</p>' }, tt("emNoteT")) + '</section>';
    }
    function panel() {
      var k = ruta[0], ok = state === "ok" && REC.hay(k), S = ok ? REC.SEC[k]() : {}, P = ok && ruta[1] ? REC.pieza(k, ruta[1]) : null, X = P || S;
      if (ok && ruta[1] && !P) ruta = [k];
      return '<section class="ec-pz" style="--h:var(--' + (S.c || "ec5") + ')"><nav class="ec-cr' + (P ? " p" : "") + '" aria-label="' + esc(tt("emNav")) + '"><button type="button" data-ecr="">&lsaquo; ' + esc(tt("tabEcon")) + '</button>' + (S.g ? '<span class="g" aria-hidden="true">&rsaquo;</span><span class="g">' + esc(tt(S.g)) + '</span>' : '') + (P ? '<span aria-hidden="true">&rsaquo;</span><button type="button" data-ecr="' + k + '">' + esc(S.n) + '</button>' : '') + '</nav>' +
        (ok ? '<h2>' + esc(X.n) + '</h2>' + (X.b ? '<p class="ec-tt"><b>' + X.b + '</b> <small>' + esc(X.y) + (X.x ? ' · ' + X.x : '') + '</small></p>' : '') + (X.t ? '<p class="ec-pn">' + X.t + '</p>' : '') + X.h : REC.falta() + (k === "gra" ? crono() : "")) + (k === "pre" && !P ? board() : '') + '</section>'; // lo que decide la Junta sobre el presupuesto
    }
    function vista() {
      if (state === "load" || state === "wait") return '<section class="ec-card ec-wait"></section>';
      if (ruta.length) return panel();
      return (state === "ok" ? plano() : REC.falta()) + '<button type="button" class="ec-gr" data-ecr="gra"><svg viewBox="0 0 34 24" aria-hidden="true"><path d="M2 19l9-8 7 5L32 4"/></svg><span><b>' + esc(tt("emGra")) + '</b><small>' + esc(tt("emGraS")) + '</small></span><i aria-hidden="true">&rsaquo;</i></button>';
    }
    // Los informes salen solo con el mapa, no con un recuadro abierto (pedido del dueño, 31 dic. 2026)
    function pinta(nv) { nv.innerHTML = vista(); nv.nextElementSibling.style.display = ruta.length ? "none" : ""; hecha = state === "ok" ? ruta.join("/") : null; plot(); REC.draw(); }
    function render() {
      var el = document.getElementById("economia");
      if (state === "load") load(state = "wait");
      el.innerHTML = '<div class="ec-nv" id="ecNv"></div>' + feed();
      el.setAttribute("aria-label", tt("tabEcon"));
      pinta(document.getElementById("ecNv"));
    }
    // ----- El recuadro tocado crece hasta ser su contenido y, al volver, se encoge a su lugar (nada con «reducir movimiento») -----
    // Primero CRECE y lo de antes se desvanece debajo; cuando ya no queda nada de eso (CUBRE), ACLARA y deja ver el contenido.
    // Si las dos partes se pisan, la pantalla anterior reaparece un instante (el «brinco» que vio el dueño, 31 dic. 2026).
    var EASE = "cubic-bezier(.45,0,.2,1)", CRECE = 540, CUBRE = CRECE * .82, ACLARA = 340;
    // Con «atrás» el navegador mueve la página a su punto de antes mientras el recuadro aún se ve: se recuerda dónde estaba
    var en = 0, pop = null;
    window.addEventListener("scroll", function () { if (!pop) en = window.scrollY; }, { passive: true });
    window.addEventListener("popstate", function () { var p = pop = { y: en }; setTimeout(function () { if (pop === p) pop = null; en = window.scrollY; }, 200); }, true);
    function mover() {
      var nv = document.getElementById("ecNv"), v = hecha, n = ruta.join("/"); if (!nv || v == null || v === n) return render();
      var busca = function (r) { return Array.prototype.filter.call(nv.querySelectorAll('[data-ecr="' + r + '"]'), function (x) { return !x.closest(".ec-cr, .ec-gh") && x.offsetWidth; })[0]; };
      // Lo que se ve de un recuadro, en puntos de la pantalla: lo que queda fuera no se anima (un contenido largo pasaría volando)
      var ver = function (x) { var r = x.getBoundingClientRect(), t = Math.max(r.top, -20), h = Math.min(r.bottom, innerHeight + 20) - t; return { x: r.left, y: t, w: r.width, h: Math.max(h, 0), dy: r.top - t }; };
      var fondo = function (x) { var c; for (; x && x !== nv; x = x.parentElement) { c = getComputedStyle(x).backgroundColor; if (!/rgba\(.*,\s*0\)$|transparent/.test(c)) return c; } return "var(--paper)"; };
      Array.prototype.forEach.call(nv.querySelectorAll(".ec-vel, .ec-gh"), function (x) { x.remove(); });
      var abre = n.length > v.length && n.indexOf(v) === 0, p0 = nv.querySelector(".ec-pz"), b = abre ? (toque && nv.contains(toque) && toque.dataset.ecr === n ? toque : busca(n)) : p0, quieto = !nv.animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (pop && Math.abs(window.scrollY - pop.y) > 2) window.scrollTo(0, pop.y);
      var n0 = nv.getBoundingClientRect(), de = b && ver(b), col = b && fondo(b), gh = null, nov = nv.nextElementSibling; toque = null;
      if (b && !quieto) { gh = document.createElement("div"); gh.className = "ec-gh"; gh.setAttribute("aria-hidden", "true"); gh.inert = true; while (nv.firstChild) gh.appendChild(nv.firstChild); Array.prototype.forEach.call(gh.querySelectorAll("[id], [data-ecr]"), function (x) { x.removeAttribute("id"); x.removeAttribute("data-ecr"); }); }
      pinta(nv);
      var y = nv.getBoundingClientRect().top; if (y < 0) window.scrollBy(0, y - 12);
      var a = abre ? nv.querySelector(".ec-pz") : busca(v) || nv.querySelector(".ec-pz"), fo = abre || !a || !a.dataset.ecr ? nv.querySelector(".ec-cr button:last-of-type") : a; if (fo) fo.focus({ preventScroll: true });
      if (quieto || !gh || !a) return;
      var n1 = nv.getBoundingClientRect(), al = ver(a), fin = function (an, f) { an.onfinish = f; return an; }, T = { duration: CRECE, easing: EASE, fill: "both" };
      var caja = function (r, c) { return { left: r.x - n1.left + "px", top: r.y - n1.top + "px", width: r.w + "px", height: r.h + "px", backgroundColor: c }; };
      var ve = document.createElement("div"); ve.className = "ec-vel"; ve.style.background = col;
      // Al abrir, lo de antes se queda quieto debajo; al volver, viaja dentro del recuadro que se encoge y se desvanece
      gh.style.width = n0.width + "px";
      if (abre) { gh.style.top = n0.top - n1.top + "px"; nv.appendChild(gh); gh.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: CUBRE - 30, fill: "both" }); ve.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }); a.animate([{ opacity: 0 }, { opacity: 0 }], { duration: CUBRE }); }
      else { gh.style.top = n0.top - de.y + "px"; gh.style.left = n0.left - de.x + "px"; ve.appendChild(gh); gh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CRECE * .45, easing: "ease-in", fill: "both" }); }
      nv.appendChild(ve);
      var tope = innerHeight + 20 - n1.top;
      nv.style.overflow = "hidden"; fin(nv.animate([{ height: Math.min(n0.bottom - n1.top, tope) + "px" }, { height: Math.min(n1.height, tope) + "px" }], { duration: CRECE, easing: EASE }), function () { if (!nv.querySelector(".ec-vel")) nv.style.overflow = ""; });
      // Los informes se van y vuelven con el mismo paso, sin desaparecer de golpe
      if (!v || !n) { nov.style.display = ""; nov.animate([{ opacity: v ? 0 : 1 }, { opacity: v ? 1 : 0 }], { duration: CRECE * .6, delay: v ? CRECE * .4 : 0, easing: "ease-out", fill: "backwards" }); }
      fin(ve.animate([caja(de, col), caja(al, fondo(a))], T), function () { if (ve.isConnected) { nv.style.overflow = ""; nov.style.display = ruta.length ? "none" : ""; } });
      fin(ve.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ACLARA, delay: CUBRE, easing: "ease-out", fill: "forwards" }), function () { gh.remove(); ve.remove(); });
    }
    // La tabla se dibuja solo al abrirla (el desempleo trae medio siglo)
    function fillTab() { var t = document.querySelector(".ec-tab"); if (t && t.open) t.lastElementChild.innerHTML = table(); }
    function on() { return document.body.getAttribute("data-tab") === "econ"; }
    function refresh() { if (on()) render(); }
    var root = document.getElementById("economia");
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ecind]"), o = e.target.closest("[data-ecr]");
      if (o) { toque = o; ir(o.dataset.ecr, o.hasAttribute("data-ecrep")); if (o.hasAttribute("data-ecrep")) root.querySelector('[data-ecrep][aria-pressed="true"]').focus({ preventScroll: true }); return; }
      if (b) {
        sel = b.dataset.ecind;
        Array.prototype.forEach.call(root.querySelectorAll("[data-ecind]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        root.querySelector(".ec-cap").innerHTML = caption(); document.getElementById("ecStory").innerHTML = story(); plot(); fillTab(); return;
      }
      if (e.target.closest("[data-ecmas]")) { masR = !masR; var d = document.createElement("div"); d.innerHTML = feed(); root.querySelector(".ec-nov").replaceWith(d.firstChild); root.querySelector("[data-ecmas]").focus({ preventScroll: true }); return; }
      if (REC.tap(e)) return;
      o = e.target.closest("[data-ecorg]"); if (o) openSheet(o.dataset.ecorg);
    });
    // Escape encoge lo abierto, salvo que haya un recuadro de explicación encima (ese se cierra solo)
    root.addEventListener("keydown", function (e) { if (e.key === "Escape" && ruta.length && !document.querySelector(".srcpop")) ir(ruta.slice(0, -1).join("/")); });
    root.addEventListener("input", function (e) { REC.input(e); });
    root.addEventListener("toggle", fillTab, true);
    root.addEventListener("pointermove", function (e) { if (e.target.closest("#ecPlot")) hover(e); else unhover(); REC.hover(e); });
    root.addEventListener("pointerdown", function (e) { if (e.target.closest("#ecPlot")) hover(e); REC.hover(e); });
    root.addEventListener("pointerleave", function () { unhover(); REC.hover(null); });
    window.addEventListener("resize", function () { var p = document.getElementById("ecPlot"); if (on() && p && p.clientWidth !== wide) plot(); if (on()) REC.resize(); });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(refresh, 0); });
    JFIC.ready.then(refresh);
    return { show: function () { if (hecha != null && document.getElementById("ecNv") && hecha !== ruta.join("/")) mover(); else render(); }, refresh: refresh, hash: hash, fromHash: fromHash, go: go };
  })();
