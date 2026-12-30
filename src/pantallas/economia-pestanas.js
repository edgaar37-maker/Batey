    // Pestañas Federales, Presupuesto e Impuestos de Economía (maqueta aprobada por el dueño, 30 dic. 2026), dentro de ECON:
    // usa DES (los desgloses de la base: fp_ y fg_, tablas 21 y 22 del Apéndice Estadístico; uso_ y origen_, OGP; imp_ y
    // tramo_, Hacienda), docX() para el ⓘ de cada cifra y buds() para las entidades. Lo que se calcula lleva su fórmula.
    var PES = (function () {
      Object.assign(UI.es, { epPer: "A personas", epGob: "Al gobierno", epPerT: "Lo que llega a personas", epGobT: "Lo que llega al gobierno y sus agencias", epY: "año fiscal {y}", epYp: "año fiscal {y}, preliminar", epTen: "{n}, {a} a {b}", epAllR: "Total", epTap: "Toque un renglón para ver sus diez años.", epTot: "Ver el total", epIn: "incluido en «Otras»",
        epTwo: "Lo que llega a personas y lo que llega al gobierno son dos cuentas distintas de la Junta de Planificación: no se suman.", epOtr: "Otras agencias y empresas públicas", epOtrC: "Total − los demás renglones de esta lista. Es un cálculo.", ep21: "Los renglones no siempre suman el total que publica la Junta de Planificación. La diferencia mayor es la del AF2021: suman $922 millones más, casi lo mismo que «Rehabilitación de vivienda» ese año.", epDes: "«Otras transferencias» reúne estímulos económicos, recuperación de desastres y pandemia, entre otros.", ep22: "Las emergencias y COVID «sin especificar» son dinero que la tabla no le asigna a una agencia.",
        epBud: "Presupuesto del gobierno", epAg: "Agencias", epUso: "En qué se usa", epOri: "De dónde sale", epMz: "El tamaño de cada recuadro es su presupuesto. Toque uno para ver de dónde sale y en qué se gasta.", epRest: "Otras {n} entidades", epRestP: "Las más pequeñas, juntas. En la lista completa sale cada una.", epPart: "Otras partidas", epPartP: "Parte del total que no corresponde a una entidad del organigrama de la app.", epPartC: "Presupuesto total − la suma de las entidades del organigrama. Es un cálculo.", epSum: "Suma de las entidades", epFicha: "Ver su ficha",
        epCon: "Ver los {n} conceptos", epEng: "«Asignaciones englobadas» es dinero aprobado en un solo renglón, sin desglosar.", epOwn: "Ingresos propios y otros",
        epTax: "Contribución sobre ingresos", epTaxY: "Individuos, año contributivo {y}", epCalc: "Con {i} de ingreso sujeto a contribución, la contribución regular es {c}, el {p} de ese ingreso.", epIng: "Ingreso neto sujeto a contribución", epThI: "Ingreso", epThT: "Tasa", epThP: "Paga", epUp: "Hasta {a}", epFrom: "{a} a {b}", epOver: "Más de {a}", epTn: "Cada tasa se paga solo por la parte del ingreso que cae en su tramo. De ese resultado se paga el {m}% si el ingreso bruto no pasa de {t}, o el {x}% si pasa; luego se restan los créditos.",
        epTx: "No incluye el ajuste gradual (ingresos de más de $500,000), la contribución básica alterna ni las tasas preferenciales.", epBills: "Proyectos que enmendarían la sección de estos tramos:", epB_radicada: "radicado", epB_comision: "en comisión", epB_aprobada_camara: "aprobado en la Cámara", epB_aprobada_senado: "aprobado en el Senado", epB_aprobada_ambos: "aprobado por ambos cuerpos", epB_gobernador: "aprobado por ambos cuerpos", epB_firmada: "ya es ley", epB_ley: "ya es ley",
        epRec: "De qué impuestos sale el Fondo General", epRecY: "AF{y}, preliminar", epElse: "Todo lo demás", epElseN: "«Todo lo demás» reúne otros arbitrios, licencias, loterías, propiedad y rentas misceláneas.", epElseC: "Ingreso neto total − los demás renglones de esta lista. Es un cálculo.",
        epPers: "Personas", epComp: "Compañías", epCompY: "Corporaciones, año contributivo {y}", epHow: "Cómo se calcula", epDocP: "Ver el documento oficial (página {p})", epCor: "Con {i} de ingreso neto, una compañía paga {c}, el {p} de ese ingreso.", epCorD: "Con {i} de ingreso neto y un decreto, una compañía paga {c}, el {p}. Son {d} menos.", epDec: "Con decreto de incentivos", epSin: "Sin decreto", epCon2: "Con decreto", epAhorro: "Diferencia",
        epNorm: "Normal, de todo el ingreso", epAdU: "Adicional, hasta {a}", epAdF: "{a} a {b}", epAdO: "Más de {a}", epIngC: "Ingreso neto de la compañía",
        epCn: "Una corporación paga dos contribuciones a la vez: la normal, {n}% de todo su ingreso neto, y la adicional, que sube por tramos y se calcula después de restar {d}.", epCx: "No incluye la contribución alternativa mínima, las tasas especiales, los créditos ni la contribución opcional de algunas compañías de servicios. Las corporaciones de un mismo grupo se reparten la deducción de {d}.",
        epDn: "El Código de Incentivos (Ley 60-2019) fija una contribución de {t}% en lugar de las demás contribuciones sobre ingresos.", epDx: "Solo cuenta el ingreso de la actividad que cubre el decreto. No toda compañía cualifica: aplica, por ejemplo, a manufactura, exportación de servicios, comercio de exportación, turismo y energía verde, con un decreto aprobado y sus requisitos. El resto de su ingreso paga las tasas regulares.", epDw: "Qué es un decreto",
        epCmp: "La tasa de ley, comparada", epCmpM: "Puerto Rico, la más alta", epCmpD: "Puerto Rico, con decreto", epCmpO: "Países de la OCDE, promedio", epCmpW: "Promedio mundial", epCmpC: "Contribución normal + el tramo más alto de la adicional. Es un cálculo.", epCmpI: "Promedio de las jurisdicciones que cubre la OCDE en {y}. Son tasas de ley, no lo que las compañías terminan pagando.",
        epIvu: "A dónde va el IVU", epIvuY: "De una compra de $100, {t} son IVU", epIvG: "Fondo General", epIvC: "Bonos de COFINA y Fondo General", epIvM: "Municipios", epIvF: "Fondo de Administración Municipal", epIvGu: "Va a la cuenta de donde sale buena parte del presupuesto de las agencias.", epIvCu: "Cada año, los primeros {c} pagan los bonos de COFINA, la deuda garantizada con el IVU. Lo demás pasa al Fondo General.",
        epIvMu: "Primero cubre la deuda municipal refinanciada por la COFIM, la corporación que lo recibe. El resto va al fondo general de cada municipio.", epIvFu: "También es de los municipios y se divide en tres: {a}% para el Fondo de Desarrollo Municipal, {b}% para el de Redención, que paga su deuda, y {c}% para el de Mejoras.", epIvR: "Recaudado en 2025-26", epIvMn: "Hacienda solo informa {v}, la parte que pasa por ella. No es el total del 1%.", epIvS: "Ciertos servicios pagan un IVU aparte de 4%: {v} en 2025-26, preliminar.", epIvT: "Tasa: COFINA, estados financieros de 2025.", epIvT2: "Recaudos: Departamento de Hacienda, año fiscal 2025-26, preliminar.", epIvL: "Código Municipal, artículos 7.299 y 7.303", epIvX: "Ver la explicación" });
      Object.assign(UI.en, { epPer: "To people", epGob: "To the government", epPerT: "What reaches people", epGobT: "What reaches the government and its agencies", epY: "fiscal year {y}", epYp: "fiscal year {y}, preliminary", epTen: "{n}, {a} to {b}", epAllR: "Total", epTap: "Tap a line to see its ten years.", epTot: "View the total", epIn: "included in “Other”",
        epTwo: "What reaches people and what reaches the government are two separate accounts of the Planning Board: they are not added together.", epOtr: "Other agencies and public enterprises", epOtrC: "Total − the other lines on this list. It is a calculation.", ep21: "The lines do not always add up to the total the Planning Board publishes. The largest gap is FY2021: they add up to $922 million more, almost the same as “Housing rehabilitation” that year.", epDes: "“Other transfers” covers economic stimulus, disaster recovery and the pandemic, among others.", ep22: "“Unspecified” emergency and COVID funds are money the table does not assign to an agency.",
        epBud: "Government budget", epAg: "Agencies", epUso: "What it is used for", epOri: "Where it comes from", epMz: "The size of each box is its budget. Tap one to see where it comes from and what it is spent on.", epRest: "{n} other entities", epRestP: "The smallest ones, together. The full list shows each one.", epPart: "Other items", epPartP: "Part of the total that does not belong to an entity in the app's chart.", epPartC: "Total budget − the sum of the entities in the chart. It is a calculation.", epSum: "Sum of the entities", epFicha: "View its page",
        epCon: "View all {n} categories", epEng: "“Lump-sum allocations” is money approved in a single line, without a breakdown.", epOwn: "Own revenue and other",
        epTax: "Income tax", epTaxY: "Individuals, tax year {y}", epCalc: "With {i} of taxable income, the regular tax is {c}, {p} of that income.", epIng: "Net taxable income", epThI: "Income", epThT: "Rate", epThP: "Pays", epUp: "Up to {a}", epFrom: "{a} to {b}", epOver: "Over {a}", epTn: "Each rate applies only to the part of income that falls in its bracket. Of that result, {m}% is paid if gross income is not over {t}, or {x}% if it is; credits are then subtracted.",
        epTx: "It does not include the gradual adjustment (income over $500,000), the alternate basic tax or preferential rates.", epBills: "Bills that would amend the section of these brackets:", epB_radicada: "filed", epB_comision: "in committee", epB_aprobada_camara: "passed by the House", epB_aprobada_senado: "passed by the Senate", epB_aprobada_ambos: "passed by both chambers", epB_gobernador: "passed by both chambers", epB_firmada: "already law", epB_ley: "already law",
        epRec: "Which taxes fund the General Fund", epRecY: "FY{y}, preliminary", epElse: "Everything else", epElseN: "“Everything else” covers other excise taxes, licenses, lotteries, property and miscellaneous revenue.", epElseC: "Total net revenue − the other lines on this list. It is a calculation.",
        epPers: "People", epComp: "Companies", epCompY: "Corporations, tax year {y}", epHow: "How it is calculated", epDocP: "View the official document (page {p})", epCor: "With {i} of net income, a company pays {c}, {p} of that income.", epCorD: "With {i} of net income and a decree, a company pays {c}, {p}. That is {d} less.", epDec: "With an incentives decree", epSin: "Without a decree", epCon2: "With a decree", epAhorro: "Difference",
        epNorm: "Normal, on all income", epAdU: "Surtax, up to {a}", epAdF: "{a} to {b}", epAdO: "Over {a}", epIngC: "Company net income",
        epCn: "A corporation pays two taxes at once: the normal tax, {n}% of all its net income, and the surtax, which rises by bracket and is computed after subtracting {d}.", epCx: "It does not include the alternative minimum tax, special rates, credits or the optional tax for some service companies. Corporations in the same group share the {d} deduction.",
        epDn: "The Incentives Code (Act 60-2019) sets a {t}% tax in place of other income taxes.", epDx: "Only income from the activity covered by the decree counts. Not every company qualifies: it applies, for example, to manufacturing, export services, export trade, tourism and green energy, with an approved decree and its requirements. The rest of its income pays the regular rates.", epDw: "What a decree is",
        epCmp: "The statutory rate, compared", epCmpM: "Puerto Rico, highest", epCmpD: "Puerto Rico, with a decree", epCmpO: "OECD countries, average", epCmpW: "World average", epCmpC: "Normal tax + the highest surtax bracket. It is a calculation.", epCmpI: "Average of the jurisdictions covered by the OECD in {y}. These are statutory rates, not what companies end up paying.",
        epIvu: "Where the sales tax goes", epIvuY: "On a $100 purchase, {t} is sales tax (IVU)", epIvG: "General Fund", epIvC: "COFINA bonds and General Fund", epIvM: "Municipalities", epIvF: "Municipal Administration Fund", epIvGu: "It goes to the account that pays for a good part of agency budgets.", epIvCu: "Each year, the first {c} pay the COFINA bonds, the debt backed by the sales tax. The rest goes to the General Fund.",
        epIvMu: "It first covers municipal debt refinanced by COFIM, the corporation that receives it. The rest goes to each municipality's general fund.", epIvFu: "It also belongs to the municipalities and is split in three: {a}% for the Municipal Development Fund, {b}% for the Redemption Fund, which pays their debt, and {c}% for the Improvements Fund.", epIvR: "Collected in 2025-26", epIvMn: "The Treasury only reports {v}, the part that passes through it. It is not the full 1%.", epIvS: "Certain services pay a separate 4% sales tax: {v} in 2025-26, preliminary.", epIvT: "Rate: COFINA, 2025 financial statements.", epIvT2: "Collections: Department of the Treasury, fiscal year 2025-26, preliminary.", epIvL: "Municipal Code, articles 7.299 and 7.303", epIvX: "View the explanation" });
      // Nombre de cada renglón: [español, inglés]
      var N = {
        fp_seguro_social: ["Seguro Social", "Social Security"], fp_medicare: ["Medicare", "Medicare"], fp_nutricion: ["Asistencia Nutricional", "Nutritional Assistance"], fp_veteranos: ["Veteranos", "Veterans"], fp_desastre: ["Familias en áreas de desastre", "Families in disaster areas"], fp_vivienda: ["Ayuda para la vivienda", "Housing assistance"], fp_rehabilitacion: ["Rehabilitación de vivienda", "Housing rehabilitation"], fp_becas: ["Becas", "Scholarships"], fp_industrias: ["Subsidios a industrias", "Subsidies to industries"], fp_retiro: ["Retiro del sistema federal", "Federal retirement pensions"], fp_prestamos: ["Cancelación de préstamos", "Cancellation of loans"], fp_sin_fines: ["Instituciones sin fines de lucro", "Nonprofit institutions"], fp_otros: ["Otras transferencias", "Other transfers"],
        fg_salud: ["Departamento de Salud", "Department of Health"], fg_vivienda: ["Departamento de la Vivienda", "Department of Housing"], fg_educacion: ["Departamento de Educación", "Department of Education"], fg_municipios: ["Municipios", "Municipalities"], fg_carreteras: ["Autoridad de Carreteras", "Highway Authority"], fg_puertos: ["Autoridad de los Puertos", "Ports Authority"], fg_acueductos: ["Acueductos y Alcantarillados", "Water and Sewer Authority"], fg_upr: ["Universidad de Puerto Rico", "University of Puerto Rico"], fg_familia: ["Departamento de la Familia", "Department of the Family"], fg_desempleo: ["Seguro por Desempleo", "Unemployment insurance"], fg_ddec: ["Desarrollo Económico y Comercio", "Economic Development and Commerce"], fg_energia: ["Autoridad de Energía Eléctrica", "Electric Power Authority"], fg_emergencias: ["Emergencias y desastres, sin especificar", "Emergencies and disasters, unspecified"], fg_covid: ["COVID, sin especificar", "COVID, unspecified"],
        uso_incentivos: ["Incentivos y subsidios al bienestar social", "Social welfare incentives and subsidies"], uso_nomina: ["Nómina y costos relacionados", "Payroll and related costs"], uso_englobadas: ["Asignaciones englobadas", "Lump-sum allocations"], uso_pensiones: ["Plan de pensiones (PayGo)", "Pension plan (PayGo)"], uso_aportaciones: ["Aportaciones a entidades no gubernamentales", "Contributions to non-governmental entities"], uso_profesionales: ["Servicios profesionales", "Professional services"], uso_comprados: ["Servicios comprados", "Purchased services"], uso_deuda: ["Amortización de la deuda", "Debt service"], uso_mejoras: ["Mejoras permanentes", "Capital improvements"], uso_donativos: ["Donativos, subsidios y otras distribuciones", "Grants, subsidies and other distributions"], uso_materiales: ["Materiales y suministros", "Materials and supplies"], uso_otros: ["Otros gastos", "Other expenses"], uso_facilidades: ["Facilidades y servicios públicos", "Facilities and utilities"], uso_upr: ["Universidad de Puerto Rico", "University of Puerto Rico"], uso_pareo: ["Pareo de fondos federales", "Federal fund matching"], uso_equipo: ["Compra de equipo", "Equipment purchases"], uso_transportacion: ["Transportación y subsistencia", "Transportation and per diem"], uso_anuncios: ["Anuncios y pautas en medios", "Advertising and media"], uso_atrasadas: ["Deudas de años anteriores", "Debts from prior years"], uso_reserva: ["Reserva presupuestaria", "Budget reserve"],
        origen_general: ["Fondo General", "General Fund"], origen_federal: ["Fondos federales", "Federal funds"], origen_especial: ["Ingresos propios y otros fondos especiales", "Own revenue and other special funds"],
        imp_corporaciones: ["Contribución sobre ingresos: corporaciones", "Income tax: corporations"], imp_ivu: ["Impuesto sobre Ventas y Uso (IVU)", "Sales and Use Tax (IVU)"], imp_individuos: ["Contribución sobre ingresos: individuos", "Income tax: individuals"], imp_no_residentes: ["Retenida a no residentes", "Withheld from nonresidents"], imp_vehiculos: ["Arbitrio de vehículos de motor", "Motor vehicle excise tax"], imp_petroleo: ["Productos del petróleo", "Petroleum products"], imp_sociedades: ["Contribución sobre ingresos: sociedades", "Income tax: partnerships"], imp_alcohol: ["Bebidas alcohólicas", "Alcoholic beverages"]
      };
      var fd = "per", fi = null, ag = "ag", pa = null, todo = false, ing = 35000, quien = "per", ingC = 500000, dec = false, TOPE = 150000, C = null, ancho = null;
      function nm(id) { return N[id][lang === "es" ? 0 : 1]; }
      function ult(id) { var L = DES[id]; return L[L.length - 1]; }
      function de(id, y) { return (DES[id] || []).filter(function (p) { return p.yr === y; })[0]; }
      function ids(pre) { return Object.keys(N).filter(function (k) { return k.indexOf(pre) === 0 && DES[k]; }); }
      function iDe(id, p, t) { return docX(p, (t || nm(id)) + ", " + p.yr, String(p.yr)); }
      function calcI(txt, rows) { return srcI({ pop: '<p>' + esc(txt) + '</p>' + (rows || "") }, tt("calcTip")); }
      function segs(at, L, on) { return '<div class="ec-sw" role="group">' + L.map(function (x) { return '<button type="button" data-' + at + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + esc(tt(x[1])) + '</button>'; }).join("") + '</div>'; }
      function barra(v, mx, c) { return '<i style="width:' + Math.max(.6, v / mx * 100).toFixed(2) + '%' + (c ? ';background:var(--' + c + ')' : '') + '"></i>'; }
      function falta() { return '<section class="ec-card ec-wait"><p class="note" role="status">' + esc(tt("ecFail")) + '</p></section>'; }

      // ----- Federales: en qué llega el dinero; al tocar un renglón, sus diez años -----
      function filasF() {
        var P = fd === "per", y = P ? ult("fp_medicare").yr : ult("fg_total").yr, T = P ? SER.fed : DES.fg_total, tot = T.filter(function (p) { return p.yr > y - 10 && p.yr <= y; });
        var L = ids(P ? "fp_" : "fg_").map(function (k) { return { id: k, n: nm(k), p: tot.map(function (t) { return de(k, t.yr) || { yr: t.yr, v: null }; }) }; });
        if (!P) L.push({ id: "otras", n: tt("epOtr"), p: tot.map(function (t, i) { return { yr: t.yr, e: t.e, v: Math.round((t.v - L.reduce(function (a, x) { return a + (x.p[i].v || 0); }, 0)) * 10) / 10 }; }) });
        var fin = { fp_otros: 1, fg_emergencias: 1, fg_covid: 2, otras: 3 }, u = tot.length - 1;
        L.sort(function (a, b) { return (fin[a.id] || 0) - (fin[b.id] || 0) || b.p[u].v - a.p[u].v; });
        return { tot: tot, L: L, y: y };
      }
      function fed() {
        if (!DES.fp_medicare || !DES.fg_total || !SER.fed) return falta();
        var P = fd === "per", F = filasF(), u = F.tot.length - 1, mx = Math.max.apply(null, F.L.map(function (x) { return x.p[u].v; })), t = F.tot[u], S = F.L.filter(function (x) { return x.id === fi; })[0];
        C = { p: S ? S.p : F.tot };
        return '<section class="ec-card">' + segs("epfd", [["per", "epPer"], ["gob", "epGob"]], fd) + '<div class="ec-cap"><h3>' + esc(tt(P ? "epPerT" : "epGobT")) + '</h3><div class="ec-now"><b>' + big$(K.fed.f(t.v)) + (P ? docI("fed", t) : iDe("fg_total", t, tt("epGobT"))) + '</b><small>' + esc(tt(t.e === "p" ? "epYp" : "epY", { y: t.yr })) + '</small></div></div>' +
          '<div class="ep-f"><ul class="ec-bars ep-l">' + F.L.map(function (x) {
            var p = x.p[u];
            return '<li' + (x.id === fi ? ' class="on"' : '') + '><button type="button" class="nm" data-epfi="' + x.id + '" aria-pressed="' + (x.id === fi) + '">' + esc(x.n) + '</button><b>' + esc(K.fed.f(p.v)) + (p.s ? iDe(x.id, p) : calcI(tt("epOtrC"), popRow(tt("epAllR"), esc(K.fed.f(t.v)) + iDe("fg_total", t, tt("epGobT"))))) + '</b>' + barra(p.v, mx, "ec3") + '</li>'; }).join("") + '</ul>' +
          '<div class="ep-g"><h4 class="ec-sub">' + esc(tt("epTen", { n: S ? S.n : tt("epAllR"), a: F.tot[0].yr, b: F.y })) + '</h4><div class="ec-plot" id="epPlot"></div>' + (S ? '<button type="button" class="ec-lnk" data-epfi="">' + esc(tt("epTot")) + '</button>' : '<p class="ep-n">' + esc(tt("epTap")) + '</p>') + '</div></div>' +
          '<p class="ec-nt">' + esc(tt("epTwo")) + ' ' + esc(tt(P ? "epDes" : "ep22")) + (P ? ' ' + esc(tt("ep21")) : '') + '</p></section>';
      }
      function big$(t) { return esc(t).replace(/ (millones|million)$/, ' <span>$1</span>'); }
      // Diez columnas en una sola escala; un año sin cifra propia queda vacío y lo dice al tocarlo
      function cols() {
        var box = document.getElementById("epPlot"); if (!box || !C) return;
        var P = C.p, W = Math.max(270, box.clientWidth), H = innerWidth < 761 ? 200 : 300, V = P.map(function (p) { return p.v || 0; }), hi = Math.max.apply(null, V), lo = Math.min.apply(null, V.concat(0)), mx = niceMax(hi), st = mx / 4, ln = lo < 0 ? Math.ceil(-lo / st) : 0;
        var fm = function (v) { return K.fed.a(v).replace("$-", "-$"); }, L = Math.max(42, Math.ceil(Math.max(fm(mx).length, fm(st).length) * 6.7) + 12), T = 26, B = 24, R = 4, w = (W - L - R) / P.length, bw = Math.min(44, w * .76), Y = function (v) { return H - B - (v + ln * st) / (mx + ln * st) * (H - T - B); };
        var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">', i, cada = Math.ceil(36 / w), n = P.length - 1;
        for (i = -ln; i <= 4; i++) s += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(i * st) + '" y2="' + Y(i * st) + '"/><text x="' + (L - 7) + '" y="' + (Y(i * st) + 4) + '" text-anchor="end">' + esc(fm(i * st || 0)) + '</text>';
        P.forEach(function (p, j) {
          var x = L + w * j + (w - bw) / 2, v = p.v || 0, y0 = Y(0), y1 = Y(v), r = Math.min(3, Math.abs(y1 - y0)), d = v < 0 ? -1 : 1;
          s += '<g class="cg" data-x="' + (L + w * (j + .5)) + '" data-tip="' + esc(af(p.yr) + ": " + (p.v == null ? tt("epIn") : fm(p.v))) + '"><rect x="' + (L + w * j) + '" y="' + T + '" width="' + w + '" height="' + (H - T - B) + '" fill="transparent"/>' +
            (v ? '<path style="fill:var(--' + (v < 0 ? "ec4" : "ec3") + ')" d="M' + x + ',' + y0 + 'V' + (y1 + d * r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + bw - r) + 'Q' + (x + bw) + ',' + y1 + ' ' + (x + bw) + ',' + (y1 + d * r) + 'V' + y0 + 'Z"/>' : '') + '</g>';
          if ((n - j) % cada === 0) s += '<text x="' + (L + w * (j + .5)) + '" y="' + (H - 6) + '" text-anchor="middle">' + p.yr + '</text>';
        });
        if (P[n].v != null) { var tx = fm(P[n].v), e = tx.length * 3.7 > w / 2 + R; s += '<text class="v" x="' + (e ? W - R : L + w * (n + .5)) + '" y="' + (Y(Math.max.apply(null, V.slice(-Math.ceil(tx.length * 7.4 / w)).concat(0))) - 7) + '" text-anchor="' + (e ? "end" : "middle") + '">' + esc(tx) + '</text>'; }
        box.innerHTML = s + '</svg><div class="ec-tip" hidden></div>';
      }
      function hover(e) {
        var box = document.getElementById("epPlot") || document.getElementById("edPlot"), g = e && e.target.closest("#epPlot .cg, #edPlot .cg"), t = box && box.querySelector(".ec-tip"); if (!t) return;
        Array.prototype.forEach.call(box.querySelectorAll(".cg.on"), function (x) { x.classList.remove("on"); });
        t.hidden = !g; if (!g) return;
        g.classList.add("on"); t.textContent = g.dataset.tip; t.style.left = Math.max(0, Math.min(box.clientWidth - t.offsetWidth, +g.dataset.x - t.offsetWidth / 2)) + "px";
      }

      // ----- Presupuesto: mosaico de agencias, en qué se usa y de dónde sale (AF2027, OGP) -----
      function nombre(n) { return n.bud.shared ? tt(n.bud.shared === "legis" ? "orgSharedLegS" : "orgSharedCrtS") : oname(n); }
      // Nombre que cabe en su recuadro; el completo sale al tocarlo
      function corto(n) {
        var t = nombre(n); if (lang !== "es") return n.id === "adsef" ? "ADSEF (Family)" : t.replace(/^Department of (the )?/, "").replace(/^Puerto Rico /, "").replace(/ of Puerto Rico$/, "");
        return ({ ases: "Seguros de Salud (ASES)", adsef: "ADSEF (Familia)", upr: "Universidad (UPR)", cfse: "Fondo del Seguro", corr: "Corrección", puertos: "Puertos", juegos: "Comisión de Juegos", cofim: "COFIM" })[n.id] || t.replace(/^(Departamento|Administración) de(l| la| los)? /, "").replace(/ de Puerto Rico$/, "").replace(" del Gobierno", "");
      }
      // Mosaico «squarified»: recuadros lo más cuadrados posible, con el área igual a la cifra
      function mosaico(L, W, H) {
        var out = [], tot = L.reduce(function (a, x) { return a + x.v; }, 0), k = W * H / tot, x = 0, y = 0, w = W, h = H, i = 0;
        function peor(r, l) { var q = r.reduce(function (a, b) { return a + b.v * k; }, 0), M = r[0].v * k, m = r[r.length - 1].v * k; return Math.max(l * l * M / (q * q), q * q / (l * l * m)); }
        while (i < L.length) {
          var l = Math.min(w, h), r = [L[i]]; while (i + r.length < L.length && peor(r.concat(L[i + r.length]), l) <= peor(r, l)) r.push(L[i + r.length]);
          var g = r.reduce(function (a, b) { return a + b.v * k; }, 0) / l, p = 0;
          r.forEach(function (c) { var z = c.v * k / g; out.push(w >= h ? { c: c, x: x, y: y + p, w: g, h: z } : { c: c, x: x + p, y: y, w: z, h: g }); p += z; });
          if (w >= h) { x += g; w -= g; } else { y += g; h -= g; } i += r.length;
        }
        return out;
      }
      function partes() {
        var L = buds(), n = innerWidth < 761 ? 8 : 14, suma = L.reduce(function (a, x) { return a + x.bud.c[2]; }, 0);
        return { L: L, n: n, suma: suma, top: L.slice(0, n), resto: L.slice(n).reduce(function (a, x) { return a + x.bud.c[2]; }, 0), otras: D.org.total[2] - suma };
      }
      function mapa() {
        var box = document.getElementById("epMz"); if (!box) return;
        var Q = partes(), W = box.clientWidth, H = innerWidth < 761 ? 430 : 440, T = D.org.total[2], h2 = H * (Q.resto + Q.otras) / T, xw = W * Q.resto / (Q.resto + Q.otras), sel = pa || Q.top[0].id;
        box.style.height = H + "px";
        box.innerHTML = mosaico(Q.top.map(function (n) { return { id: n.id, v: n.bud.c[2], t: corto(n), f: nombre(n) }; }), W, H - h2).concat([
          { c: { id: "_resto", v: Q.resto, t: tt("epRest", { n: Q.L.length - Q.n }) }, x: 0, y: H - h2, w: xw, h: h2 }, { c: { id: "_otras", v: Q.otras, t: tt("epPart") }, x: xw, y: H - h2, w: W - xw, h: h2 }]).map(function (q) {
          var c = q.c, g = q.w > 96 && q.h > 62;
          return '<button type="button" class="mz' + (c.id.charAt(0) === "_" ? " ot" : "") + '" data-eppa="' + c.id + '" aria-pressed="' + (c.id === sel) + '" aria-label="' + esc((c.f || c.t) + ", " + money(c.v)) + '" title="' + esc(c.f || c.t) + '" style="left:' + q.x.toFixed(1) + 'px;top:' + q.y.toFixed(1) + 'px;width:' + (q.w - 2).toFixed(1) + 'px;height:' + (q.h - 2).toFixed(1) + 'px"><span' + (g ? '' : ' class="ch"') + '>' + (q.w > 54 && q.h > 30 ? esc(c.t) : '') + '</span>' + (g ? '<b>' + esc(usdM(c.v / 1000)) + '</b>' : '') + '</button>';
        }).join("");
        // Lo que no cabe entero no se corta: letra menor, luego sin cifra y, si aún no cabe, sin nombre
        Array.prototype.forEach.call(box.children, function (b) { var s = b.firstChild, no = function () { return b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1; }; if (no()) s.className = "ch"; if (no() && b.children[1]) b.children[1].remove(); if (no()) s.textContent = ""; });
      }
      function detalle() {
        var Q = partes(), id = pa || Q.top[0].id, n = Q.L.filter(function (x) { return x.id === id; })[0];
        if (!n) {
          var r = id === "_resto", i = popRow(tt("orgFy27"), totN(2)) + popRow(tt("epSum"), money(Q.suma));
          return '<h4>' + esc(r ? tt("epRest", { n: Q.L.length - Q.n }) : tt("epPart")) + '</h4><p class="ep-t"><b>' + money(r ? Q.resto : Q.otras) + '</b>' + (r ? '' : calcI(tt("epPartC"), i)) + '</p><p class="ep-n">' + esc(tt(r ? "epRestP" : "epPartP")) + '</p>' + (r ? '' : GASTO.otras());
        }
        var b = n.bud, o = Math.max(0, b.c[2] - b.g[2] - b.f[2]);
        var S = [["orgBudGF", b.g[2], "s1", budN(money(b.g[2]), n.id, "g", 2)], ["orgBudFed", b.f[2], "s3", budN(money(b.f[2]), n.id, "f", 2)], ["epOwn", o, "s5", srcN(money(o), { pop: othPop(n, 2, "orgFy27") }, tt("calcTip"))]].filter(function (x) { return x[1] > 0; });
        return '<h4>' + esc(nombre(n)) + '</h4><p class="ep-t"><b>' + budN(money(b.c[2]), n.id, "c", 2) + '</b> ' + (b.c[1] ? srcN(esc(tt("ecBudCh", { p: pctTxt(b.c[2], b.c[1]) })), { pop: chgPop(n) }, tt("calcTip")) : '') + '</p><div class="ec-seg" aria-hidden="true">' + S.map(function (x) { return '<i class="' + x[2] + '" style="flex-grow:' + x[1] + '"></i>'; }).join("") + '</div><ul class="ec-leg">' + S.map(function (x) { return '<li><i class="' + x[2] + '"></i>' + esc(tt(x[0])) + ' <b>' + x[3] + '</b></li>'; }).join("") + '</ul><button type="button" class="ec-lnk" data-ecorg="' + n.id + '">' + esc(tt("epFicha")) + ' &rsaquo;</button>' + GASTO.slot(n.id);
      }
      function mas(t) { return '<button type="button" class="ec-lnk" data-eptodo aria-expanded="' + todo + '">' + (todo ? esc(tt("ecLess")) : esc(t) + ' &rsaquo;') + '</button>'; }
      function pre() {
        var t = D.org.total, h = '<section class="ec-card ec-ag"><h3>' + esc(tt("epBud")) + '</h3><p class="ep-t"><b>' + money(t[2]) + '</b> ' + esc(tt("ecBudY")) + ' · ' + srcN(esc(tt("ecBudCh", { p: pctTxt(t[2], t[1]) })), { pop: '<p>' + esc(tt("calcChg")) + '</p>' + popRow(tt("orgFy27"), totN(2)) + popRow(tt("orgFy26"), totN(1)) }, tt("calcTip")) + srcI({ doc: ogpDoc("c"), at: ogpAt(OGP.d && OGP.d.total && OGP.d.total[2]) }, tt("ogpDoc")) + '</p>' + segs("epag", [["ag", "epAg"], ["uso", "epUso"], ["ori", "epOri"]], ag);
        if (ag !== "ag" && !DES.uso_nomina) return h + '<p class="note" role="status">' + esc(tt("ecFail")) + '</p></section>';
        if (ag === "uso") {
          var U = ids("uso_").map(function (k) { return [k, ult(k)]; }).sort(function (a, b) { return b[1].v - a[1].v; }), n = U.length, mu = U[0][1].v; if (!todo) U = U.slice(0, 10);
          return h + '<ul class="ec-bars dos">' + U.map(function (x) { return '<li><span>' + esc(nm(x[0])) + '</span><b>' + money(x[1].v) + iDe(x[0], x[1]) + '</b>' + barra(x[1].v, mu) + '</li>'; }).join("") + '</ul>' + mas(tt("epCon", { n: n })) + '<p class="ec-nt">' + esc(tt("epEng")) + '</p></section>';
        }
        if (ag === "ori") {
          var O = [["origen_federal", "s3"], ["origen_general", "s1"], ["origen_especial", "s5"]].map(function (x) { return [x[0], x[1], ult(x[0])]; });
          return h + '<div class="ec-seg ep-gr" aria-hidden="true">' + O.map(function (x) { return '<i class="' + x[1] + '" style="flex-grow:' + x[2].v + '"></i>'; }).join("") + '</div><ul class="ep-o">' + O.map(function (x) { return '<li><i class="' + x[1] + '"></i><span>' + esc(nm(x[0])) + '</span><b>' + (x[2].v / t[2] * 100).toFixed(1) + '%</b><small>' + money(x[2].v) + iDe(x[0], x[2]) + '</small></li>'; }).join("") + '</ul></section>';
        }
        var L = buds(), mx = L[0].bud.c[2];
        return h + '<div class="ep-mz" id="epMz"></div><p class="ep-n">' + esc(tt("epMz")) + '</p><div class="ep-d" id="epDet" aria-live="polite">' + detalle() + '</div>' + (todo ? '<ul class="ec-bars dos">' + L.map(function (n) { return '<li><button type="button" class="nm" data-ecorg="' + n.id + '">' + esc(nombre(n)) + '</button><b>' + budN(money(n.bud.c[2]), n.id, "c", 2) + '</b>' + barra(n.bud.c[2], mx) + '</li>'; }).join("") + '</ul>' : '') + mas(tt("ecAll", { n: L.length })) + '</section>';
      }

      // ----- Impuestos: tramos vigentes y de qué impuestos sale el Fondo General -----
      var ORD = ["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete"];
      function TR() { return ORD.filter(function (o) { return DES["tramo_" + o + "_tasa"]; }).map(function (o, i, A) { var s = A[i + 1] && DES["tramo_" + A[i + 1] + "_desde"]; return { a: ult("tramo_" + o + "_desde").v, b: s ? s[s.length - 1].v : null, t: ult("tramo_" + o + "_tasa").v }; }); }
      function enT(q) { return Math.max(0, Math.min(ing, q.b == null ? Infinity : q.b) - q.a) * q.t / 100; }
      function calc() { var c = TR().reduce(function (a, q) { return a + enT(q); }, 0), B = function (x) { return '<b>' + esc(x) + '</b>'; }; return '<p>' + esc(tt("epCalc", { i: "\u0001", c: "\u0002", p: (ing ? c / ing * 100 : 0).toFixed(1) + "%" })).replace("\u0001", B(usd(ing))).replace("\u0002", B(usd(Math.round(c)))) + '</p>'; }
      function filasT() {
        var T = TR(), mx = T[T.length - 1].t;
        return T.map(function (q) { var on = ing > q.a, p = on ? Math.min(1, (ing - q.a) / ((q.b == null ? TOPE : q.b) - q.a)) : 0;
          return '<li' + (on ? ' class="on"' : '') + '><span>' + esc(q.b == null ? tt("epOver", { a: usd(q.a) }) : q.a ? tt("epFrom", { a: usd(q.a), b: usd(q.b) }) : tt("epUp", { a: usd(q.b) })) + '</span><span class="tk" aria-hidden="true"><i style="width:' + q.t / mx * 100 + '%"></i><em style="width:' + q.t / mx * 100 * p + '%"></em></span><b>' + q.t + '%</b><small>' + (on ? usd(Math.round(enT(q))) : "—") + '</small></li>'; }).join("");
      }
      function imp() {
        if (!DES.tramo_dos_tasa || !DES.imp_total) return falta();
        var L = ids("imp_").map(function (k) { return [k, ult(k)]; }).sort(function (a, b) { return b[1].v - a[1].v; }), t = ult("imp_total"), o = t.v - L.reduce(function (a, x) { return a + x[1].v; }, 0), mx = Math.max(L[0][1].v, o), y = ult("tramo_dos_tasa"), aj = ult("tramo_ajuste_menor");
        var C1 = DES.corp_normal && DES.decreto_general && DES.ocde_mundo, co = quien === "com" && C1;
        var E = NV && NV.enmiendas ? NV.enmiendas.filter(function (m) { return UI.es["epB_" + m.e]; }) : [];
        var pop = '<p><b>' + esc(tt("epHow")) + '</b></p><p>' + esc(tt("epTn", { m: aj.v, x: ult("tramo_ajuste_mayor").v, t: usd(ult("tramo_ajuste_tope").v) })) + '</p><p>' + esc(tt("epTx")) + '</p>' + (E.length ? '<p>' + esc(tt("epBills")) + ' ' + E.map(function (m) { return fuA(m.u, esc(m.m)) + ' (' + esc(tt("epB_" + m.e)) + ')'; }).join(", ") + '.</p>' : '') + verD(y, tt("epTax"));
        return '<div class="ec-cols"><section class="ec-card"><h3>' + esc(tt("epTax")) + '</h3>' + (C1 ? '<div class="ep-q">' + segs("epquien", [["per", "epPers"], ["com", "epComp"]], quien) + '</div>' : '') + (co ? compa() :
          '<p class="ep-t">' + esc(tt("epTaxY", { y: y.yr })) + srcI({ pop: pop }, tt("epHow")) + '</p><div class="ep-c" id="epCalc" aria-live="polite">' + calc() + '</div><input id="epIng" type="range" min="0" max="' + TOPE + '" step="500" value="' + ing + '" aria-label="' + esc(tt("epIng")) + '" aria-valuetext="' + usd(ing) + '">' + cabT() + '<ul class="ep-tr" id="epTr">' + filasT() + '</ul>') + '</section>' +
          '<section class="ec-card"><h3>' + esc(tt("epRec")) + '</h3><p class="ep-t"><b>' + money(t.v) + '</b> ' + esc(tt("epRecY", { y: t.yr })) + iDe(null, t, tt("epRec")) + '</p><ul class="ec-bars">' + L.map(function (x) { return '<li><span>' + esc(nm(x[0])) + '</span><b>' + money(x[1].v) + iDe(x[0], x[1]) + '</b>' + barra(x[1].v, mx) + '</li>'; }).join("") +
          '<li><span>' + esc(tt("epElse")) + '</span><b>' + money(o) + calcI(tt("epElseC"), popRow(tt("epAllR"), money(t.v) + iDe(null, t, tt("epRec")))) + '</b>' + barra(o, mx, "ec5") + '</li></ul><p class="ec-nt">' + esc(tt("epElseN")) + '</p></section></div>' + ivu();
      }
      function cabT() { return '<div class="ep-th" aria-hidden="true"><span>' + esc(tt("epThI")) + '</span><span></span><b>' + esc(tt("epThT")) + '</b><small>' + esc(tt("epThP")) + '</small></div>'; }
      // Enlace al documento dentro de un recuadro de explicación
      function verD(p, t) { return '<p>' + iDe(null, p, t).replace('class="srci"', 'class="srcn"').replace("></button>", ">" + esc(tt("epDocP", { p: p.s.page })) + "</button>") + '</p>'; }

      // ----- Compañías: contribución normal + adicional, y lo mismo con un decreto de incentivos -----
      function CT() { var K = ["uno", "dos", "tres", "cuatro", "cinco", "seis"]; return K.map(function (o, i) { return { a: ult("corp_" + o + "_desde").v, b: K[i + 1] ? ult("corp_" + K[i + 1] + "_desde").v : null, t: ult("corp_" + o + "_tasa").v }; }); }
      function regC() { var n = ult("corp_normal").v, d = ult("corp_deduccion").v, x = Math.max(0, ingC - d), L = CT().map(function (q) { return Object.assign({ v: Math.max(0, Math.min(x, q.b == null ? Infinity : q.b) - q.a) * q.t / 100 }, q); }); return { n: ingC * n / 100, L: L, t: ingC * n / 100 + L.reduce(function (a, q) { return a + q.v; }, 0) }; }
      function calcC() {
        var R = regC(), v = dec ? ingC * ult("decreto_general").v / 100 : R.t, m = { i: usd(ingC), c: usd(Math.round(v)), d: usd(Math.round(R.t) - Math.round(v)) }, x = { i: "\u0001", c: "\u0002", d: "\u0003", p: (ingC ? v / ingC * 100 : 0).toFixed(1) + "%" };
        return '<p>' + esc(tt(dec ? "epCorD" : "epCor", x)).replace("\u0001", '<b>' + m.i + '</b>').replace("\u0002", '<b>' + m.c + '</b>').replace("\u0003", '<b>' + m.d + '</b>') + '</p>';
      }
      function filasC() {
        var R = regC(), n = ult("corp_normal").v;
        if (dec) { var v = ingC * ult("decreto_general").v / 100, f = function (k, x, c) { return '<li class="on"><span>' + esc(tt(k)) + '</span><b>' + usd(Math.round(x)) + '</b>' + barra(x, Math.max(1, R.t), c) + '</li>'; }; return '<ul class="ec-bars ep-dv">' + f("epSin", R.t, "ec1") + f("epCon2", v, "ec2") + f("epAhorro", R.t - v, "ec5") + '</ul>'; }
        var li = function (t, q, v) { return '<li' + (v ? ' class="on"' : '') + '><span>' + esc(t) + '</span><span class="tk" aria-hidden="true"><i style="width:' + q / 19 * 100 + '%"></i>' + (v ? '<em style="width:' + q / 19 * 100 + '%"></em>' : '') + '</span><b>' + q + '%</b><small>' + (v ? usd(Math.round(v)) : "—") + '</small></li>'; };
        return cabT() + '<ul class="ep-tr">' + li(tt("epNorm"), n, R.n) + R.L.map(function (q) { return li(q.b == null ? tt("epAdO", { a: usd(q.a) }) : q.a ? tt("epAdF", { a: usd(q.a), b: usd(q.b) }) : tt("epAdU", { a: usd(q.b) }), q.t, q.v); }).join("") + '</ul>';
      }
      function compa() {
        var y = ult("corp_normal"), g = ult("decreto_general"), d = usd(ult("corp_deduccion").v), al = y.v + ult("corp_seis_tasa").v, W = ult("ocde_mundo"), M = ult("ocde_miembros");
        var pop = '<p><b>' + esc(tt("epHow")) + '</b></p><p>' + esc(tt("epCn", { n: y.v, d: d })) + '</p><p>' + esc(tt("epCx", { d: d })) + '</p>' + verD(ult("corp_uno_tasa"), tt("epTax"));
        var pd = '<p><b>' + esc(tt("epDw")) + '</b></p><p>' + esc(tt("epDn", { t: g.v })) + '</p><p>' + esc(tt("epDx")) + '</p>' + verD(g, tt("epDw")), po = function (p) { return '<p>' + esc(tt("epCmpI", { y: p.yr })) + '</p>' + verD(p, tt("epCmp")); };
        return '<p class="ep-t">' + esc(tt("epCompY", { y: y.yr })) + srcI({ pop: pop }, tt("epHow")) + '</p><div class="ep-c" id="epCalcC" aria-live="polite">' + calcC() + '</div><input id="epIngC" type="range" min="0" max="2000000" step="10000" value="' + ingC + '" aria-label="' + esc(tt("epIngC")) + '" aria-valuetext="' + usd(ingC) + '">' +
          '<p class="ep-dc"><button type="button" role="switch" data-epdec aria-checked="' + dec + '"><i aria-hidden="true"></i>' + esc(tt("epDec")) + '</button>' + srcI({ pop: pd }, tt("epDw")) + '</p><div id="epTrC">' + filasC() + '</div>' +
          '<h4 class="ec-sub">' + esc(tt("epCmp")) + '</h4><ul class="ec-bars ep-cm">' + [["epCmpM", al, "ec1", '<p>' + esc(tt("epCmpC")) + '</p><p>' + y.v + '% + ' + (al - y.v) + '% = ' + al + '%</p>' + verD(ult("corp_seis_tasa"), tt("epTax"))], ["epCmpO", M.v, "ec5", po(M)], ["epCmpW", W.v, "ec5", po(W)], ["epCmpD", g.v, "ec2", pd]].map(function (x) { return '<li><span>' + esc(tt(x[0])) + '</span><b>' + x[1] + '%' + srcI({ pop: x[3] }, tt("epIvX")) + '</b>' + barra(x[1], al, x[2]) + '</li>'; }).join("") + '</ul>';
      }

      // ----- IVU: cada porción del 11.5%, para qué se usa y cuánto se recaudó -----
      function ivu() {
        if (!DES.ivu_total || !DES.ivurec_fam || !DES.fam_mejoras) return "";
        var t = ult("ivu_total"), c = function (n) { return "$" + n.toFixed(2); }, F = ["desarrollo", "redencion", "mejoras"].map(function (k) { return ult("fam_" + k).v; }), rec = function (k) { return ult("ivurec_" + k); };
        var L = [["estado", "s1", "epIvC", tt("epIvCu", { c: money(rec("cofina").v) })], ["sobretasa", "s2", "epIvG", tt("epIvGu")], ["municipal", "s3", "epIvM", tt("epIvMu")], ["fam", "s4", "epIvF", tt("epIvFu", { a: F[0], b: F[1], c: F[2] })]];
        var ley = '<p>' + srcIaL() + '</p>';
        var pop = '<p>' + esc(tt("epIvT")) + '</p>' + verD(t, tt("epIvu")) + '<p>' + esc(tt("epIvT2")) + ' ' + esc(tt("epIvS", { v: money(rec("servicios").v) })) + '</p>' + verD(rec("total"), tt("epIvu")) + ley;
        return '<section class="ec-card ep-iv"><h3>' + esc(tt("epIvu")) + '</h3><p class="ep-t">' + esc(tt("epIvuY", { t: c(t.v) })) + srcI({ pop: pop }, tt("epIvX")) + '</p><div class="ep-ib" role="img" aria-label="' + esc(L.map(function (x) { return tt(x[2]) + " " + ult("ivu_" + x[0]).v + "%"; }).join(", ")) + '">' + L.map(function (x) { var v = ult("ivu_" + x[0]).v; return '<i class="' + x[1] + '" style="flex-grow:' + v * 10 + '"><span>' + v + '%</span></i>'; }).join("") + '</div>' +
          '<ul class="ep-il">' + L.map(function (x) {
            var p = ult("ivu_" + x[0]), r = rec(x[0]), m = x[0] === "municipal";
            return '<li><i class="' + x[1] + '" aria-hidden="true"></i><div><h4>' + esc(tt(x[2])) + '</h4><p>' + esc(x[3]) + (m || x[0] === "fam" ? srcI({ pop: ley }, tt("epIvL")) : x[0] === "estado" ? iDe(null, rec("cofina"), tt("epIvu")) : '') + '</p>' + (m ? '' : '<small>' + esc(tt("epIvR")) + ': <b>' + money(r.v) + '</b>' + iDe(null, r, tt("epIvu")) + '</small>') + (m ? '<small>' + esc(tt("epIvMn", { v: money(r.v) })) + iDe(null, r, tt("epIvu")) + '</small>' : '') + '</div><b>' + p.v + '%</b></li>'; }).join("") + '</ul></section>';
      }
      function srcIaL() { var p = ult("fam_desarrollo").s; return '<button type="button" class="srcn" data-fuo="' + esc(p.product_id) + '" data-fut="' + esc(tt("epIvL")) + '" data-fuu="' + esc(p.original_url) + '">' + esc(tt("epIvL")) + '</button>'; }

      //@incluir pantallas/economia-deuda.js
      function foco(s) { var b = root.querySelector(s); if (b) b.focus({ preventScroll: true }); }
      function tap(e) {
        var q = function (a) { return e.target.closest("[data-" + a + "]"); }, b;
        if ((b = q("epfd"))) { fd = b.dataset.epfd; fi = null; render(); foco('[data-epfd="' + fd + '"]'); return true; }
        if ((b = q("epfi"))) { var v = b.dataset.epfi; fi = v && v !== fi ? v : null; render(); foco('[data-epfi="' + v + '"]'); return true; }
        if ((b = q("epag"))) { ag = b.dataset.epag; todo = false; render(); foco('[data-epag="' + ag + '"]'); return true; }
        if ((b = q("eppa"))) { pa = b.dataset.eppa; Array.prototype.forEach.call(root.querySelectorAll("[data-eppa]"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); document.getElementById("epDet").innerHTML = detalle(); return true; }
        if ((b = q("epquien"))) { quien = b.dataset.epquien; render(); foco('[data-epquien="' + quien + '"]'); return true; }
        if ((b = q("epdec"))) { dec = !dec; b.setAttribute("aria-checked", String(dec)); pintaC(); return true; }
        if (q("eptodo")) { todo = !todo; render(); foco("[data-eptodo]"); return true; }
        return false;
      }
      function pintaC() { document.getElementById("epCalcC").innerHTML = calcC(); document.getElementById("epTrC").innerHTML = filasC(); }
      function input(e) { if (e.target.id === "epIngC") { ingC = +e.target.value; e.target.setAttribute("aria-valuetext", usd(ingC)); pintaC(); return; } if (e.target.id !== "epIng") return; ing = +e.target.value; e.target.setAttribute("aria-valuetext", usd(ing)); document.getElementById("epCalc").innerHTML = calc(); document.getElementById("epTr").innerHTML = filasT(); }
      function draw() { ancho = innerWidth; cols(); mapa(); pagos(); }
      function resize() { if (innerWidth === ancho) return; var d = document.getElementById("epDet"); draw(); if (d) d.innerHTML = detalle(); }
      return { fed: fed, pre: pre, imp: imp, deu: deu, tap: tap, input: input, hover: hover, draw: draw, resize: resize };
    })();
