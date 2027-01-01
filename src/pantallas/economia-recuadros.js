    // Lo que lleva dentro cada recuadro del mapa de Economía (maqueta aprobada por el dueño, 31 dic. 2026), dentro de ECON:
    // usa DES (los desgloses de la base: fp_ y fg_, tablas 21 y 22 del Apéndice Estadístico; uso_ y origen_, OGP; imp_ y
    // tramo_, Hacienda), docX() para el ⓘ de cada cifra y buds() para las entidades. Lo que se calcula lleva su fórmula.
    // Cada sección es un mosaico (filas()) y cada pedazo se abre igual (pieza()). Las cantidades de aquí van en miles.
    var REC = (function () {
      Object.assign(UI.es, { epGobT: "Lo que llega al gobierno y sus agencias", epTen: "{n}, {a} a {b}", epAllR: "Total", epTap: "Toque un renglón para ver sus diez años.", epTot: "Ver el total", epIn: "incluido en «Otras»",
        epOtr: "Otras agencias y empresas públicas", epOtrC: "Total − los demás renglones de esta lista. Es un cálculo.", ep21: "Los renglones no siempre suman el total que publica la Junta de Planificación. La diferencia mayor es la del AF2021: suman $922 millones más, casi lo mismo que «Rehabilitación de vivienda» ese año.", epDes: "«Otras transferencias» reúne estímulos económicos, recuperación de desastres y pandemia, entre otros.", ep22: "Las emergencias y COVID «sin especificar» son dinero que la tabla no le asigna a una agencia.",
        epAg: "Agencias", epUso: "En qué se usa", epOri: "De dónde viene", epMz: "El tamaño de cada recuadro es su presupuesto. Toque uno para ver de dónde sale y en qué se gasta.", epPart: "Otras partidas", epPartP: "Parte del total que no corresponde a una entidad del organigrama de la app.", epPartC: "Total − la suma de las entidades del organigrama. Es un cálculo.", epSum: "Suma de las entidades", epFicha: "Ver su ficha",
        epEng: "«Asignaciones englobadas» es dinero aprobado en un solo renglón, sin desglosar.", epOwn: "Ingresos propios y otros",
        epTax: "Contribución sobre ingresos", epTaxY: "Individuos, año contributivo {y}", epCalc: "Con {i} de ingreso sujeto a contribución, la contribución regular es {c}, el {p} de ese ingreso.", epIng: "Ingreso neto sujeto a contribución", epThI: "Ingreso", epThT: "Tasa", epThP: "Paga", epUp: "Hasta {a}", epFrom: "{a} a {b}", epOver: "Más de {a}", epTn: "Cada tasa se paga solo por la parte del ingreso que cae en su tramo. De ese resultado se paga el {m}% si el ingreso bruto no pasa de {t}, o el {x}% si pasa; luego se restan los créditos.",
        epTx: "No incluye el ajuste gradual (ingresos de más de $500,000), la contribución básica alterna ni las tasas preferenciales.", epBills: "Proyectos que enmendarían la sección de estos tramos:", epB_radicada: "radicado", epB_comision: "en comisión", epB_aprobada_camara: "aprobado en la Cámara", epB_aprobada_senado: "aprobado en el Senado", epB_aprobada_ambos: "aprobado por ambos cuerpos", epB_gobernador: "aprobado por ambos cuerpos", epB_firmada: "ya es ley", epB_ley: "ya es ley",
        epRec: "De qué impuestos sale el Fondo General", epElse: "Todo lo demás", epElseN: "«Todo lo demás» reúne otros arbitrios, licencias, loterías, propiedad y rentas misceláneas.", epElseC: "Ingreso neto total − los demás renglones de esta lista. Es un cálculo.",
        epComp: "Compañías", epCompY: "Corporaciones, año contributivo {y}", epHow: "Cómo se calcula", epDocP: "Ver el documento oficial (página {p})", epCor: "Con {i} de ingreso neto, una compañía paga {c}, el {p} de ese ingreso.", epCorD: "Con {i} de ingreso neto y un decreto, una compañía paga {c}, el {p}. Son {d} menos.", epDec: "Con decreto de incentivos", epSin: "Sin decreto", epCon2: "Con decreto", epAhorro: "Diferencia",
        epNorm: "Normal, de todo el ingreso", epAdU: "Adicional, hasta {a}", epAdF: "{a} a {b}", epAdO: "Más de {a}", epIngC: "Ingreso neto de la compañía",
        epCn: "Una corporación paga dos contribuciones a la vez: la normal, {n}% de todo su ingreso neto, y la adicional, que sube por tramos y se calcula después de restar {d}.", epCx: "No incluye la contribución alternativa mínima, las tasas especiales, los créditos ni la contribución opcional de algunas compañías de servicios. Las corporaciones de un mismo grupo se reparten la deducción de {d}.",
        epDn: "El Código de Incentivos (Ley 60-2019) fija una contribución de {t}% en lugar de las demás contribuciones sobre ingresos.", epDx: "Solo cuenta el ingreso de la actividad que cubre el decreto. No toda compañía cualifica: aplica, por ejemplo, a manufactura, exportación de servicios, comercio de exportación, turismo y energía verde, con un decreto aprobado y sus requisitos. El resto de su ingreso paga las tasas regulares.", epDw: "Qué es un decreto",
        epCmp: "La tasa de ley, comparada", epCmpM: "Puerto Rico, la más alta", epCmpD: "Puerto Rico, con decreto", epCmpO: "Países de la OCDE, promedio", epCmpW: "Promedio mundial", epCmpC: "Contribución normal + el tramo más alto de la adicional. Es un cálculo.", epCmpI: "Promedio de las jurisdicciones que cubre la OCDE en {y}. Son tasas de ley, no lo que las compañías terminan pagando.",
        epIvu: "A dónde va el IVU", epIvuY: "De una compra de $100, {t} son IVU", epIvG: "Fondo General", epIvC: "Bonos de COFINA y Fondo General", epIvM: "Municipios", epIvF: "Fondo de Administración Municipal", epIvGu: "Va a la cuenta de donde sale buena parte del presupuesto de las agencias.", epIvCu: "Cada año, los primeros {c} pagan los bonos de COFINA, la deuda garantizada con el IVU. Lo demás pasa al Fondo General.",
        epIvMu: "Primero cubre la deuda municipal refinanciada por la COFIM, la corporación que lo recibe. El resto va al fondo general de cada municipio.", epIvFu: "También es de los municipios y se divide en tres: {a}% para el Fondo de Desarrollo Municipal, {b}% para el de Redención, que paga su deuda, y {c}% para el de Mejoras.", epIvR: "Recaudado en 2025-26", epIvMn: "Hacienda solo informa {v}, la parte que pasa por ella. No es el total del 1%.", epIvS: "Ciertos servicios pagan un IVU aparte de 4%: {v} en 2025-26, preliminar.", epIvT: "Tasa: COFINA, estados financieros de 2025.", epIvT2: "Recaudos: Departamento de Hacienda, año fiscal 2025-26, preliminar.", epIvL: "Código Municipal, artículos 7.299 y 7.303", epIvX: "Ver la explicación" });
      Object.assign(UI.en, { epGobT: "What reaches the government and its agencies", epTen: "{n}, {a} to {b}", epAllR: "Total", epTap: "Tap a line to see its ten years.", epTot: "View the total", epIn: "included in “Other”",
        epOtr: "Other agencies and public enterprises", epOtrC: "Total − the other lines on this list. It is a calculation.", ep21: "The lines do not always add up to the total the Planning Board publishes. The largest gap is FY2021: they add up to $922 million more, almost the same as “Housing rehabilitation” that year.", epDes: "“Other transfers” covers economic stimulus, disaster recovery and the pandemic, among others.", ep22: "“Unspecified” emergency and COVID funds are money the table does not assign to an agency.",
        epAg: "Agencies", epUso: "What it is used for", epOri: "Where it comes from", epMz: "The size of each box is its budget. Tap one to see where it comes from and what it is spent on.", epPart: "Other items", epPartP: "Part of the total that does not belong to an entity in the app's chart.", epPartC: "Total − the sum of the entities in the chart. It is a calculation.", epSum: "Sum of the entities", epFicha: "View its page",
        epEng: "“Lump-sum allocations” is money approved in a single line, without a breakdown.", epOwn: "Own revenue and other",
        epTax: "Income tax", epTaxY: "Individuals, tax year {y}", epCalc: "With {i} of taxable income, the regular tax is {c}, {p} of that income.", epIng: "Net taxable income", epThI: "Income", epThT: "Rate", epThP: "Pays", epUp: "Up to {a}", epFrom: "{a} to {b}", epOver: "Over {a}", epTn: "Each rate applies only to the part of income that falls in its bracket. Of that result, {m}% is paid if gross income is not over {t}, or {x}% if it is; credits are then subtracted.",
        epTx: "It does not include the gradual adjustment (income over $500,000), the alternate basic tax or preferential rates.", epBills: "Bills that would amend the section of these brackets:", epB_radicada: "filed", epB_comision: "in committee", epB_aprobada_camara: "passed by the House", epB_aprobada_senado: "passed by the Senate", epB_aprobada_ambos: "passed by both chambers", epB_gobernador: "passed by both chambers", epB_firmada: "already law", epB_ley: "already law",
        epRec: "Which taxes fund the General Fund", epElse: "Everything else", epElseN: "“Everything else” covers other excise taxes, licenses, lotteries, property and miscellaneous revenue.", epElseC: "Total net revenue − the other lines on this list. It is a calculation.",
        epComp: "Companies", epCompY: "Corporations, tax year {y}", epHow: "How it is calculated", epDocP: "View the official document (page {p})", epCor: "With {i} of net income, a company pays {c}, {p} of that income.", epCorD: "With {i} of net income and a decree, a company pays {c}, {p}. That is {d} less.", epDec: "With an incentives decree", epSin: "Without a decree", epCon2: "With a decree", epAhorro: "Difference",
        epNorm: "Normal, on all income", epAdU: "Surtax, up to {a}", epAdF: "{a} to {b}", epAdO: "Over {a}", epIngC: "Company net income",
        epCn: "A corporation pays two taxes at once: the normal tax, {n}% of all its net income, and the surtax, which rises by bracket and is computed after subtracting {d}.", epCx: "It does not include the alternative minimum tax, special rates, credits or the optional tax for some service companies. Corporations in the same group share the {d} deduction.",
        epDn: "The Incentives Code (Act 60-2019) sets a {t}% tax in place of other income taxes.", epDx: "Only income from the activity covered by the decree counts. Not every company qualifies: it applies, for example, to manufacturing, export services, export trade, tourism and green energy, with an approved decree and its requirements. The rest of its income pays the regular rates.", epDw: "What a decree is",
        epCmp: "The statutory rate, compared", epCmpM: "Puerto Rico, highest", epCmpD: "Puerto Rico, with a decree", epCmpO: "OECD countries, average", epCmpW: "World average", epCmpC: "Normal tax + the highest surtax bracket. It is a calculation.", epCmpI: "Average of the jurisdictions covered by the OECD in {y}. These are statutory rates, not what companies end up paying.",
        epIvu: "Where the sales tax goes", epIvuY: "On a $100 purchase, {t} is sales tax (IVU)", epIvG: "General Fund", epIvC: "COFINA bonds and General Fund", epIvM: "Municipalities", epIvF: "Municipal Administration Fund", epIvGu: "It goes to the account that pays for a good part of agency budgets.", epIvCu: "Each year, the first {c} pay the COFINA bonds, the debt backed by the sales tax. The rest goes to the General Fund.",
        epIvMu: "It first covers municipal debt refinanced by COFIM, the corporation that receives it. The rest goes to each municipality's general fund.", epIvFu: "It also belongs to the municipalities and is split in three: {a}% for the Municipal Development Fund, {b}% for the Redemption Fund, which pays their debt, and {c}% for the Improvements Fund.", epIvR: "Collected in 2025-26", epIvMn: "The Treasury only reports {v}, the part that passes through it. It is not the full 1%.", epIvS: "Certain services pay a separate 4% sales tax: {v} in 2025-26, preliminary.", epIvT: "Rate: COFINA, 2025 financial statements.", epIvT2: "Collections: Department of the Treasury, fiscal year 2025-26, preliminary.", epIvL: "Municipal Code, articles 7.299 and 7.303", epIvX: "View the explanation" });
      Object.assign(UI.es, { emIn: "Entra", emOut: "Sale", emOwe: "Debe", emFed: "Dinero federal", emPer: "Al ciudadano", emGob: "Al gobierno", emImp: "Impuestos y otros", emPro: "Propios", emPre: "Presupuesto", emPreG: "Presupuesto del gobierno", emDeu: "Deuda pública", emGra: "La isla en gráficas", emGraS: "Desempleo, inflación, PIB y nueve más",
        emNoteT: "Sobre estas cifras", emNote1: "Todos los recuadros usan la misma escala: el doble de alto es el doble de dinero.", emNote2: "El presupuesto y lo que lo paga son del año fiscal {p}. El dinero al ciudadano y la deuda acumulada son de {f}.", emNote3: "La Asistencia Nutricional (PAN) está en «Al ciudadano», porque llega directo a las personas. Pasa por el presupuesto, y por eso es la única parte de ese recuadro que se une a él. No se cuenta en «Al gobierno».", emNav: "Dónde se está", emPerT: "Dinero federal al ciudadano", emGobT: "Dinero federal al gobierno", emProT: "Ingresos propios y especiales",
        emY: "en {y}", emYp: "en {y}, preliminar", emYb: "del presupuesto {y}", emYa: "aprobado para {y}", emYf: "de fondos federales, {y}", emYo: "de ingresos propios y otros, {y}", emYr: "las más pequeñas, juntas",
        emPerN: "Es lo que la Junta de Planificación llama «transferencias a individuos»: beneficios para personas, aunque algunos, como Medicare, se le paguen a quien da el servicio.", emPanN: "La Asistencia Nutricional (PAN) se cuenta aquí, porque llega directo a las personas, aunque pase por el presupuesto: la reparte la ADSEF. Por eso se resta de «Al gobierno».", emPanV: "Ver el PAN", emPanA: "Sin la Asistencia Nutricional (PAN), que está en «Al ciudadano». Las cifras por año, abajo, sí la incluyen.", emGobC: "Fondos federales del presupuesto {p} − PAN recibido en {f}, que va en «Al ciudadano». Es un cálculo aproximado, porque son años distintos.", emPerC: "Total de transferencias federales − lo que no va a personas (subsidios a industrias). Es un cálculo.", emPerR: "Los documentos no permiten separar cantidades menores que podrían repetirse, como los vales de vivienda que administra el gobierno.", emGobN: "A qué agencias va, según el presupuesto. La Asistencia Nutricional (PAN) no se cuenta aquí: está en «Al ciudadano».", emImpN: "Es el Fondo General. El reparto por impuesto es el de lo recaudado en {y}, preliminar: {v}", emProN: "Lo que cobran las propias agencias y otros fondos especiales. Qué agencias los usan.", emDeuN: "También cuenta la de los municipios y las corporaciones públicas. Lo de la quiebra, abajo, se mide de otra forma.",
        emTo: "Ver la lista completa ({n})", emMas: "Otras {n}", emOne: "Una por una", emTen: "Sus diez años", emYrs: "Por año", emRec: "Lo recaudado", emYrF: "Fondos federales por año", emYrO: "Ingresos propios y otros por año", emYrB: "Presupuesto por año", emSrc: "De dónde sale todo su presupuesto", emCit: "Al ciudadano", emCalI: "Calcular lo que paga una persona", emCalC: "Calcular lo que paga una compañía",
        emJP: "Lo recibido en {y}, por agencia", emJPn: "Es la cuenta de la Junta de Planificación: lo que llegó en el año, no lo presupuestado. Por eso el total es otro." });
      Object.assign(UI.en, { emIn: "In", emOut: "Out", emOwe: "Owed", emFed: "Federal money", emPer: "To people", emGob: "To the government", emImp: "Taxes and other", emPro: "Own", emPre: "Budget", emPreG: "Government budget", emDeu: "Public debt", emGra: "The island in charts", emGraS: "Unemployment, inflation, GDP and nine more",
        emNoteT: "About these figures", emNote1: "All boxes use the same scale: twice as tall is twice the money.", emNote2: "The budget and what pays for it are for fiscal year {p}. Money to people and accumulated debt are from {f}.", emNote3: "Nutritional Assistance (PAN) is in “To people”, because it goes directly to them. It passes through the budget, so it is the only part of that box that joins it. It is not counted in “To the government”.", emNav: "Where you are", emPerT: "Federal money to people", emGobT: "Federal money to the government", emProT: "Own and special revenue",
        emY: "in {y}", emYp: "in {y}, preliminary", emYb: "of the {y} budget", emYa: "approved for {y}", emYf: "in federal funds, {y}", emYo: "in own revenue and other, {y}", emYr: "the smallest ones, together",
        emPerN: "This is what the Planning Board calls “transfers to individuals”: benefits for people, although some, such as Medicare, are paid to whoever provides the service.", emPanN: "Nutritional Assistance (PAN) is counted here, because it goes directly to people, even though it passes through the budget: ADSEF distributes it. That is why it is subtracted from “To the government”.", emPanV: "View PAN", emPanA: "Without Nutritional Assistance (PAN), which is in “To people”. The yearly figures below do include it.", emGobC: "Federal funds in the {p} budget − PAN received in {f}, which is in “To people”. It is an approximate calculation, because the years differ.", emPerC: "Total federal transfers − what does not go to people (subsidies to industries). It is a calculation.", emPerR: "The documents do not allow separating smaller amounts that could repeat, such as housing vouchers run by the government.", emGobN: "Which agencies it goes to, according to the budget. Nutritional Assistance (PAN) is not counted here: it is in “To people”.", emImpN: "This is the General Fund. The split by tax is what was collected in {y}, preliminary: {v}", emProN: "What agencies themselves charge, and other special funds. Which agencies use them.", emDeuN: "It also counts the debt of municipalities and public corporations. The bankruptcy figures below are measured differently.",
        emTo: "View the full list ({n})", emMas: "{n} others", emOne: "One by one", emTen: "Its ten years", emYrs: "By year", emRec: "Collected", emYrF: "Federal funds by year", emYrO: "Own revenue and other by year", emYrB: "Budget by year", emSrc: "Where its whole budget comes from", emCit: "To people", emCalI: "Calculate what a person pays", emCalC: "Calculate what a company pays",
        emJP: "Received in {y}, by agency", emJPn: "This is the Planning Board's account: what arrived during the year, not what was budgeted. That is why the total differs." });
      // Nombre de cada renglón: [español, inglés]
      var N = {
        fp_seguro_social: ["Seguro Social", "Social Security"], fp_medicare: ["Medicare", "Medicare"], fp_nutricion: ["Asistencia Nutricional", "Nutritional Assistance"], fp_veteranos: ["Veteranos", "Veterans"], fp_desastre: ["Familias en áreas de desastre", "Families in disaster areas"], fp_vivienda: ["Ayuda para la vivienda", "Housing assistance"], fp_rehabilitacion: ["Rehabilitación de vivienda", "Housing rehabilitation"], fp_becas: ["Becas", "Scholarships"], fp_industrias: ["Subsidios a industrias", "Subsidies to industries"], fp_retiro: ["Retiro del sistema federal", "Federal retirement pensions"], fp_prestamos: ["Cancelación de préstamos", "Cancellation of loans"], fp_sin_fines: ["Instituciones sin fines de lucro", "Nonprofit institutions"], fp_otros: ["Otras transferencias", "Other transfers"],
        fg_salud: ["Departamento de Salud", "Department of Health"], fg_vivienda: ["Departamento de la Vivienda", "Department of Housing"], fg_educacion: ["Departamento de Educación", "Department of Education"], fg_municipios: ["Municipios", "Municipalities"], fg_carreteras: ["Autoridad de Carreteras", "Highway Authority"], fg_puertos: ["Autoridad de los Puertos", "Ports Authority"], fg_acueductos: ["Acueductos y Alcantarillados", "Water and Sewer Authority"], fg_upr: ["Universidad de Puerto Rico", "University of Puerto Rico"], fg_familia: ["Departamento de la Familia", "Department of the Family"], fg_desempleo: ["Seguro por Desempleo", "Unemployment insurance"], fg_ddec: ["Desarrollo Económico y Comercio", "Economic Development and Commerce"], fg_energia: ["Autoridad de Energía Eléctrica", "Electric Power Authority"], fg_emergencias: ["Emergencias y desastres, sin especificar", "Emergencies and disasters, unspecified"], fg_covid: ["COVID, sin especificar", "COVID, unspecified"],
        uso_incentivos: ["Incentivos y subsidios al bienestar social", "Social welfare incentives and subsidies"], uso_nomina: ["Nómina y costos relacionados", "Payroll and related costs"], uso_englobadas: ["Asignaciones englobadas", "Lump-sum allocations"], uso_pensiones: ["Plan de pensiones (PayGo)", "Pension plan (PayGo)"], uso_aportaciones: ["Aportaciones a entidades no gubernamentales", "Contributions to non-governmental entities"], uso_profesionales: ["Servicios profesionales", "Professional services"], uso_comprados: ["Servicios comprados", "Purchased services"], uso_deuda: ["Amortización de la deuda", "Debt service"], uso_mejoras: ["Mejoras permanentes", "Capital improvements"], uso_donativos: ["Donativos, subsidios y otras distribuciones", "Grants, subsidies and other distributions"], uso_materiales: ["Materiales y suministros", "Materials and supplies"], uso_otros: ["Otros gastos", "Other expenses"], uso_facilidades: ["Facilidades y servicios públicos", "Facilities and utilities"], uso_upr: ["Universidad de Puerto Rico", "University of Puerto Rico"], uso_pareo: ["Pareo de fondos federales", "Federal fund matching"], uso_equipo: ["Compra de equipo", "Equipment purchases"], uso_transportacion: ["Transportación y subsistencia", "Transportation and per diem"], uso_anuncios: ["Anuncios y pautas en medios", "Advertising and media"], uso_atrasadas: ["Deudas de años anteriores", "Debts from prior years"], uso_reserva: ["Reserva presupuestaria", "Budget reserve"],
        origen_general: ["Fondo General", "General Fund"], origen_federal: ["Fondos federales", "Federal funds"], origen_especial: ["Ingresos propios y otros fondos especiales", "Own revenue and other special funds"],
        imp_corporaciones: ["Contribución sobre ingresos: corporaciones", "Income tax: corporations"], imp_ivu: ["Impuesto sobre Ventas y Uso (IVU)", "Sales and Use Tax (IVU)"], imp_individuos: ["Contribución sobre ingresos: individuos", "Income tax: individuals"], imp_no_residentes: ["Retenida a no residentes", "Withheld from nonresidents"], imp_vehiculos: ["Arbitrio de vehículos de motor", "Motor vehicle excise tax"], imp_petroleo: ["Productos del petróleo", "Petroleum products"], imp_sociedades: ["Contribución sobre ingresos: sociedades", "Income tax: partnerships"], imp_alcohol: ["Bebidas alcohólicas", "Alcoholic beverages"]
      };
      // Nombre corto, para el recuadro; sin uno, va el completo
      var CO = { fp_prestamos: ["Préstamos cancelados", "Cancelled loans"], fp_retiro: ["Retiro federal", "Federal retirement"], fp_sin_fines: ["Sin fines de lucro", "Nonprofits"], fp_desastre: ["Áreas de desastre", "Disaster areas"], imp_corporaciones: ["Corporaciones", "Corporations"], imp_ivu: ["IVU", "Sales tax (IVU)"], imp_individuos: ["Individuos", "Individuals"], imp_no_residentes: ["No residentes", "Nonresidents"], imp_vehiculos: ["Vehículos de motor", "Motor vehicles"], imp_sociedades: ["Sociedades", "Partnerships"], uso_incentivos: ["Bienestar social", "Social welfare"], uso_nomina: ["Nómina", "Payroll"], uso_pensiones: ["Pensiones", "Pensions"], uso_aportaciones: ["Entidades no gubernamentales", "Non-governmental entities"], uso_donativos: ["Donativos y subsidios", "Grants and subsidies"] };
      var fi = null, modo = "ag", todo = false, ing = 35000, ingC = 500000, dec = false, TOPE = 150000, C = null, ancho = null;
      function nm(id) { return N[id][lang === "es" ? 0 : 1]; }
      function cn(id) { return CO[id] ? CO[id][lang === "es" ? 0 : 1] : nm(id); }
      function ult(id) { var L = DES[id]; return L[L.length - 1]; }
      function de(id, y) { return (DES[id] || []).filter(function (p) { return p.yr === y; })[0]; }
      function ids(pre) { return Object.keys(N).filter(function (k) { return k.indexOf(pre) === 0 && DES[k]; }); }
      function iDe(id, p, t) { return docX(p, (t || nm(id)) + ", " + p.yr, String(p.yr)); }
      function calcI(txt, rows) { return srcI({ pop: '<p>' + esc(txt) + '</p>' + (rows || "") }, tt("calcTip")); }
      function segs(at, L, on) { return '<div class="ec-sw" role="group">' + L.map(function (x) { return '<button type="button" data-' + at + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + esc(tt(x[1])) + '</button>'; }).join("") + '</div>'; }
      function barra(v, mx, c) { return '<i style="width:' + Math.max(.6, v / mx * 100).toFixed(2) + '%' + (c ? ';background:var(--' + c + ')' : '') + '"></i>'; }
      function falta() { return '<section class="ec-card ec-wait"><p class="note" role="status">' + esc(tt("ecFail")) + '</p></section>'; }

      // ----- Dinero federal, según la Junta de Planificación: lo recibido por agencia (tabla 22); al tocar un renglón, sus diez años -----
      function filasF(k) {
        var P = k === "per", y = P ? ult("fp_medicare").yr : ult("fg_total").yr, T = P ? SER.fed : DES.fg_total, tot = T.filter(function (p) { return p.yr > y - 10 && p.yr <= y; });
        var L = ids(P ? "fp_" : "fg_").map(function (k) { return { id: k, n: nm(k), p: tot.map(function (t) { return de(k, t.yr) || { yr: t.yr, v: null }; }) }; });
        if (!P) L.push({ id: "otras", n: tt("epOtr"), p: tot.map(function (t, i) { return { yr: t.yr, e: t.e, v: Math.round((t.v - L.reduce(function (a, x) { return a + (x.p[i].v || 0); }, 0)) * 10) / 10 }; }) });
        var fin = { fp_otros: 1, fg_emergencias: 1, fg_covid: 2, otras: 3 }, u = tot.length - 1;
        L.sort(function (a, b) { return (fin[a.id] || 0) - (fin[b.id] || 0) || b.p[u].v - a.p[u].v; });
        return { tot: tot, L: L, y: y };
      }
      // Sin contar doble (dueño, 31 dic. 2026): el PAN va en «Al ciudadano», porque llega directo a las personas, y se resta de «Al gobierno» (pasa por la ADSEF). Los subsidios a industrias no van a personas
      function pan() { return de("fp_nutricion", last("fed").yr); }
      function citv() { var t = last("fed"); return t.v - de("fp_industrias", t.yr).v; }
      function gobv() { return ult(ORI.gob).v - pan().v * 1000; }
      function panR() { return popRow("− " + nm("fp_nutricion"), esc(K.fed.f(pan().v)) + iDe("fp_nutricion", pan())); }
      function citI() { var t = last("fed"), p = de("fp_industrias", t.yr); return calcI(tt("emPerC"), popRow(tt("ecL_fed"), esc(K.fed.f(t.v)) + docI("fed", t)) + popRow("− " + nm("fp_industrias"), esc(K.fed.f(p.v)) + iDe("fp_industrias", p)) + '<p>' + esc(tt("emPerR")) + '</p>'); }
      // La resta, con el documento de cada parte: t = lo del presupuesto (nombre y cifra hecha)
      function gobI(n, h) { return calcI(tt("emGobC", { p: afl(2027), f: pan().yr }), popRow(n, h) + panR()); }
      function fed() {
        if (!DES.fg_total) return "";
        var F = filasF("gob"), u = F.tot.length - 1, mx = Math.max.apply(null, F.L.map(function (x) { return x.p[u].v; })), t = F.tot[u], S = F.L.filter(function (x) { return x.id === fi; })[0];
        C = { p: S ? S.p : F.tot, c: "ecin" };
        return '<section class="ec-card"><h3>' + esc(tt("emJP", { y: t.yr })) + '</h3><p class="ep-t"><b>' + big$(K.fed.f(t.v)) + iDe("fg_total", t, tt("epGobT")) + '</b></p><p class="ep-n">' + esc(tt("emJPn")) + '</p>' +
          '<div class="ep-f"><ul class="ec-bars ep-l">' + F.L.map(function (x) {
            var p = x.p[u];
            return '<li' + (x.id === fi ? ' class="on"' : '') + '><button type="button" class="nm" data-epfi="' + x.id + '" aria-pressed="' + (x.id === fi) + '">' + esc(x.n) + '</button><b>' + esc(K.fed.f(p.v)) + (p.s ? iDe(x.id, p) : calcI(tt("epOtrC"), popRow(tt("epAllR"), esc(K.fed.f(t.v)) + iDe("fg_total", t, tt("epGobT"))))) + '</b>' + barra(p.v, mx, "ec3") + '</li>'; }).join("") + '</ul>' +
          '<div class="ep-g"><h4 class="ec-sub">' + esc(tt("epTen", { n: S ? S.n : tt("epAllR"), a: F.tot[0].yr, b: F.y })) + '</h4><div class="ec-plot" id="epPlot"></div>' + (S ? '<button type="button" class="ec-lnk" data-epfi="">' + esc(tt("epTot")) + '</button>' : '<p class="ep-n">' + esc(tt("epTap")) + '</p>') + '</div></div>' +
          '<p class="ec-nt">' + esc(tt("ep22")) + '</p></section>';
      }
      // Cifra grande que ya lleva su documento (HTML hecho): la unidad, más pequeña
      function big(h) { return h.replace(/ (millones|million)/, ' <span>$1</span>'); }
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
            (v ? '<path style="fill:var(--' + (v < 0 ? "ec4" : C.c) + ')" d="M' + x + ',' + y0 + 'V' + (y1 + d * r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + bw - r) + 'Q' + (x + bw) + ',' + y1 + ' ' + (x + bw) + ',' + (y1 + d * r) + 'V' + y0 + 'Z"/>' : '') + '</g>';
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

      // ----- Mosaicos: lo que hay detrás del número de cada recuadro -----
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
      function afl(y) { return (y - 1) + "-" + String(y).slice(2); }
      function prop(n, i) { return Math.max(0, n.bud.c[i] - n.bud.g[i] - n.bud.f[i]); }
      function propN(n, i) { return srcN(money(prop(n, i)), { pop: othPop(n, i, "orgFy" + (25 + i)) }, tt("calcTip")); }
      // Las entidades del presupuesto, según qué parte de su dinero se mira; lo que falta para el total oficial va en «Otras partidas»
      function porAg(k) {
        var f = k === "gob" ? function (n) { return n.bud.f[2]; } : k === "pro" ? function (n) { return prop(n, 2); } : function (n) { return n.bud.c[2]; };
        var L = buds().map(function (n) { return { id: n.id, n: nombre(n), s: corto(n), v: f(n), h: k === "pro" ? propN(n, 2) : budN(money(f(n)), n.id, k === "gob" ? "f" : "c", 2) }; }).filter(function (x) { return x.v > 0; });
        var T = k === "pre" ? D.org.total[2] : ult(ORI[k]).v, s = suma(L);
        if (T > s) L.push({ id: "partidas", n: tt("epPart"), s: tt("epPart"), v: T - s, fin: 1, h: money(T - s) + calcI(tt("epPartC"), popRow(tt("epAllR"), k === "pre" ? totN(2) : money(T) + iDe(ORI[k], ult(ORI[k]))) + popRow(tt("epSum"), money(s))) });
        return L;
      }
      var ORI = { gob: "origen_federal", imp: "origen_general", pro: "origen_especial" };
      function suma(L) { return L.reduce(function (a, x) { return a + x.v; }, 0); }
      // Todos los renglones de una sección, de mayor a menor: id (el de la dirección), nombre, nombre corto, cifra en miles y la cifra con su documento
      function filas(k) {
        var L;
        if (k === "per") { var F = filasF("per"), u = F.tot.length - 1; L = F.L.filter(function (x) { return x.id !== "fp_industrias"; }).map(function (x) { var p = x.p[u]; return { id: x.id.slice(3), n: x.n, s: cn(x.id), v: (p.v || 0) * 1000, h: p.s ? esc(K.fed.f(p.v)) + iDe(x.id, p) : "—" }; }); }
        else if (k === "imp") {
          L = ids("imp_").map(function (i) { var p = ult(i); return { id: i.slice(4), n: nm(i), s: cn(i), v: p.v, h: money(p.v) + iDe(i, p) }; });
          var t = ult("imp_total"), o = t.v - suma(L); L.push({ id: "demas", n: tt("epElse"), s: tt("epElse"), v: o, fin: 1, h: money(o) + calcI(tt("epElseC"), popRow(tt("epAllR"), money(t.v) + iDe(null, t, tt("epRec")))) });
        }
        else if (k === "pre" && modo === "uso") L = ids("uso_").map(function (i) { var p = ult(i); return { id: i, n: nm(i), s: cn(i), v: p.v, h: money(p.v) + iDe(i, p) }; });
        else { L = porAg(k); if (k === "gob") L.forEach(function (x) { if (x.id === "adsef") { x.h = money(x.v - pan().v * 1000) + gobI(x.n, x.h); x.v -= pan().v * 1000; } }); }
        return L.sort(function (a, b) { return b.v - a.v; });
      }
      // Lo que se dibuja: los mayores, y los demás juntos en «Otras n»
      function trozos(k) {
        var A = filas(k).filter(function (x) { return x.v > 0; }), L = A.filter(function (x) { return !x.fin; }), n = innerWidth < 761 ? 8 : 14, re = L.length > n + 1 ? L.slice(n) : [], V = L.slice(0, L.length - re.length);
        if (re.length) V.push({ id: k === "pre" && modo === "uso" ? "uso_otras" : "otras", n: tt("emMas", { n: re.length }), s: tt("emMas", { n: re.length }), v: suma(re), ot: 1 });
        A.forEach(function (x) { if (x.fin) V.push(Object.assign({ ot: 1 }, x)); });
        return { V: V.sort(function (a, b) { return b.v - a.v; }), re: re };
      }
      function mapa() {
        var box = document.getElementById("epMz"); if (!box) return;
        var k = box.dataset.k, V = trozos(k).V, W = box.clientWidth, H = innerWidth < 761 ? 380 : 360, A = V.filter(function (x) { return !x.ot; }), B = V.filter(function (x) { return x.ot; }), sb = suma(B), hb = H * sb / suma(V), Q, x0 = 0;
        // Lo gris («Otras n» y «Otras partidas») va en una franja abajo si le toca una altura que se pueda leer
        if (hb > 46) Q = mosaico(A, W, H - hb).concat(B.map(function (c) { var w = W * c.v / sb, q = { c: c, x: x0, y: H - hb, w: w, h: hb }; x0 += w; return q; })); else Q = mosaico(V, W, H);
        box.style.height = H + "px";
        box.innerHTML = Q.map(function (q) {
          var c = q.c;
          return '<button type="button" class="mz' + (c.ot ? " ot" : "") + '" data-ecr="' + k + '/' + c.id + '" aria-label="' + esc(c.n + ", " + money(c.v)) + '" title="' + esc(c.n) + '" style="left:' + q.x.toFixed(1) + 'px;top:' + q.y.toFixed(1) + 'px;width:' + Math.max(1, q.w - 3).toFixed(1) + 'px;height:' + Math.max(1, q.h - 3).toFixed(1) + 'px"><span>' + esc(c.s) + '</span><b>' + esc(usdM(c.v / 1000)) + '</b></button>';
        }).join("");
        // Lo que no cabe entero no se corta: letra menor, luego sin cifra y, si aún no cabe, sin nombre
        Array.prototype.forEach.call(box.children, function (b) {
          var no = function () { var t = b.firstElementChild; return (t && t.scrollWidth > t.clientWidth) || (b.children[1] && b.children[1].offsetWidth > b.clientWidth - 13) || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1; };
          if (no()) b.classList.add("ch"); if (no()) b.children[1].remove(); if (no()) b.textContent = "";
        });
      }
      function lista(k, L, c) { var mx = L[0].v; return '<ul class="ec-bars dos">' + L.map(function (x) { return '<li><button type="button" class="nm" data-ecr="' + k + '/' + x.id + '">' + esc(x.n) + '</button><b>' + x.h + '</b>' + barra(x.v, mx, c) + '</li>'; }).join("") + '</ul>'; }
      // Pocos años: columnas con su cifra y su documento a la vista. L = [[año, cifra, cifra con su documento]]
      function anios3(L) { var mx = Math.max.apply(null, L.map(function (x) { return x[1]; })) || 1; return '<div class="ec-yrs">' + L.map(function (x) { return '<div><b>' + x[2] + '</b><i style="height:' + (Math.max(0, x[1] / mx) * 110).toFixed(1) + 'px"></i><span>' + x[0] + '</span></div>'; }).join("") + '</div>'; }
      // Una cantidad pequeña lleva un decimal: sin él, tres años distintos se verían iguales
      function m3(v) { return esc(v > 0 && v < 1e5 ? "$" + (v / 1000).toFixed(1) + "\u00a0M" : usdM(v / 1000)); }
      function serie3(id) { return anios3(DES[id].slice(-3).map(function (p) { return [afl(p.yr), p.v, m3(p.v) + iDe(id, p)]; })); }
      function card(h, b, c) { return '<section class="ec-card' + (c ? " " + c : "") + '">' + (h ? '<h3>' + esc(h) + '</h3>' : '') + b + '</section>'; }

      // Una sección abierta: nombre, camino, color, cifra con su documento, año, nota y contenido
      var SEC = {
        per: function () { var t = last("fed"); return { n: tt("emPerT"), g: "emIn", c: "ecin", b: big$(K.fed.f(citv())) + citI(), y: tt(t.e === "p" ? "emYp" : "emY", { y: t.yr }), t: esc(tt("emPerN")), h: lados("per") + mos("per", "ecin") + '<p class="ec-nt">' + esc(tt("emPanN")) + ' <button type="button" class="srcn" data-ecr="per/nutricion">' + esc(tt("emPanV")) + '</button></p>' + '<p class="ec-nt">' + esc(tt("epDes")) + ' ' + esc(tt("ep21")) + '</p>' }; },
        gob: function () { return { n: tt("emGobT"), g: "emIn", c: "ecin", b: big$(money(gobv())) + gobI(nm(ORI.gob), money(ult(ORI.gob).v) + iDe(ORI.gob, ult(ORI.gob))), y: oriY("gob"), t: esc(tt("emGobN")), h: lados("gob") + mos("gob", "ecin") + fed() }; },
        imp: function () { var t = ult("imp_total"); return { n: tt("emImp"), g: "emIn", c: "ecin", b: oriB("imp"), y: oriY("imp"), t: esc(tt("emImpN", { y: afl(t.yr), v: "\u0001" })).replace("\u0001", '<span class="nw">' + money(t.v) + iDe(null, t, tt("epRec")) + '</span>'),
          h: mos("imp", "ecin") + '<p class="ec-at">' + [["individuos", "emCalI"], ["corporaciones", "emCalC"], ["ivu", "epIvu"]].map(function (x) { return '<button type="button" class="ec-lnk" data-ecr="imp/' + x[0] + '">' + esc(tt(x[1])) + ' &rsaquo;</button>'; }).join("") + '</p>' }; },
        pro: function () { return { n: tt("emProT"), g: "emIn", c: "ecin", b: oriB("pro"), y: oriY("pro"), t: esc(tt("emProN")), h: mos("pro", "ecin") }; },
        pre: function () {
          var t = D.org.total; return { n: tt("emPre"), g: "emOut", c: "ecout", b: big$(money(t[2])) + srcI({ doc: ogpDoc("c"), at: ogpAt(OGP.d && OGP.d.total && OGP.d.total[2]) }, tt("ogpDoc")), y: tt("emYa", { y: afl(2027) }), x: cambio(t[2], t[1], '<p>' + esc(tt("calcChg")) + '</p>' + popRow(tt("orgFy27"), totN(2)) + popRow(tt("orgFy26"), totN(1))),
            h: segs("epag", [["ag", "epAg"], ["uso", "epUso"]], modo) + (modo === "uso" && !DES.uso_nomina ? falta() : mos("pre", "ecout") + (modo === "uso" ? '<p class="ec-nt">' + esc(tt("epEng")) + '</p>' : "")) + origen() };
        },
        deu: function () { var h = last("debt"); return { n: tt("emDeu"), g: "emOwe", c: "ecowe", b: big$(mil(h.v)) + docI("debt", h), y: tt("emY", { y: h.yr }), t: esc(tt("emDeuN")), h: deu() }; },
        gra: function () { return { n: tt("emGra"), c: "ec1", h: graficas() }; }
      };
      function hay(k) { return k === "gra" || k === "pre" || (k === "per" ? DES.fp_nutricion && DES.fp_industrias && SER.fed : k === "deu" ? SER.debt : k === "imp" ? DES.imp_total && DES.origen_general : DES[ORI[k]]); }
      function oriB(k) { var p = ult(ORI[k]); return big$(money(p.v)) + iDe(ORI[k], p); }
      function oriY(k) { return tt("emYb", { y: afl(ult(ORI[k]).yr) }); }
      function cambio(a, b, pop) { return b ? srcN(esc(tt("ecBudCh", { p: pctTxt(a, b) })), { pop: pop }, tt("calcTip")) : ""; }
      function lados(k) { return '<div class="ec-sw" role="group">' + [["per", "emCit"], ["gob", "emGob"]].map(function (x) { return '<button type="button" data-ecr="' + x[0] + '" data-ecrep aria-pressed="' + (x[0] === k) + '">' + esc(tt(x[1])) + '</button>'; }).join("") + '</div>'; }
      function mos(k, c) { var L = filas(k); return '<div class="ep-mz" id="epMz" data-k="' + k + '"></div><button type="button" class="ec-lnk" data-eptodo aria-expanded="' + todo + '">' + (todo ? esc(tt("ecLess")) : esc(tt("emTo", { n: L.length })) + ' &rsaquo;') + '</button>' + (todo ? card("", lista(k, L, c)) : ""); }
      // De dónde sale el presupuesto: cada parte lleva a su recuadro
      function origen() {
        if (!DES.origen_federal) return "";
        var t = D.org.total[2], O = [["gob", "s3"], ["imp", "s1"], ["pro", "s5"]].map(function (x) { return [ORI[x[0]], x[1], ult(ORI[x[0]]), x[0]]; });
        return card(tt("epOri"), '<div class="ec-seg ep-gr" aria-hidden="true">' + O.map(function (x) { return '<i class="' + x[1] + '" style="flex-grow:' + x[2].v + '"></i>'; }).join("") + '</div><ul class="ep-o">' + O.map(function (x) { return '<li><i class="' + x[1] + '"></i><button type="button" class="nm" data-ecr="' + x[3] + '">' + esc(nm(x[0])) + '</button><b>' + (x[2].v / t * 100).toFixed(1) + '%</b><small>' + money(x[2].v) + iDe(x[0], x[2]) + '</small></li>'; }).join("") + '</ul>');
      }

      // Un pedazo abierto; null si no existe (dirección vieja o mal escrita)
      function pieza(k, id) {
        if (id === "otras" || id === "uso_otras") { var re = trozos(k).re; return re.length ? { n: tt("emMas", { n: re.length }), b: big$(money(suma(re))) + calcI(tt("epSum")), y: tt("emYr"), h: card(tt("emOne"), lista(k, re, SEC[k]().c)) } : null; }
        var x = filas(k).filter(function (q) { return q.id === id; })[0]; if (!x) return null;
        var R = { n: x.n, b: k === "pre" && id !== "partidas" && modo === "ag" ? x.h : big(x.h) };
        if (id === "partidas") { R.y = afl(2027); R.t = esc(tt("epPartP")); R.h = k === "pre" ? card("", GASTO.otras()) : ""; return R; }
        if (k === "per") {
          var F = filasF("per"), r = F.L.filter(function (q) { return q.id === "fp_" + id; })[0], u = r.p[r.p.length - 1]; C = { p: r.p, c: "ecin" };
          R.y = tt(u.e === "p" ? "emYp" : "emY", { y: u.yr });
          R.h = card(tt("emTen"), '<div class="ec-plot" id="epPlot"></div><details class="ed-tab"><summary>' + esc(tt("ecAllV")) + '</summary><table><tbody>' + r.p.slice().reverse().map(function (p) { return '<tr><th>' + esc(af(p.yr)) + '</th><td>' + (p.s ? esc(K.fed.f(p.v)) + iDe(r.id, p) : esc(tt("epIn"))) + '</td></tr>'; }).join("") + '</tbody></table></details>');
          return R;
        }
        if (k === "imp") {
          R.y = tt("emYp", { y: afl(ult("imp_total").yr) });
          if (id === "demas") { R.t = esc(tt("epElseN")); R.h = ""; return R; }
          var a = card(tt("emRec"), serie3("imp_" + id));
          R.h = id === "individuos" && DES.tramo_dos_tasa ? '<div class="ec-cols">' + persona() + a + '</div>' : id === "corporaciones" && DES.corp_normal && DES.decreto_general && DES.ocde_mundo ? '<div class="ec-cols">' + card(tt("epComp"), compa()) + a + '</div>' : id === "ivu" ? ivu() + a : a;
          return R;
        }
        if (/^uso_/.test(id)) { R.y = tt("emYa", { y: afl(ult(id).yr) }); R.h = card(tt("emYrs"), serie3(id)); return R; }
        var n = buds().filter(function (q) { return q.id === id; })[0], b = n.bud, KY = { gob: "f", pre: "c" }[k];
        if (k === "gob" && id === "adsef") R.t = esc(tt("emPanA")); R.y = tt(k === "gob" ? "emYf" : k === "pro" ? "emYo" : "emYa", { y: afl(2027) }); if (k === "pre") R.x = cambio(b.c[2], b.c[1], chgPop(n));
        var S = [["orgBudGF", b.g[2], "s1", budN(money(b.g[2]), n.id, "g", 2)], ["orgBudFed", b.f[2], "s3", budN(money(b.f[2]), n.id, "f", 2)], ["epOwn", prop(n, 2), "s5", propN(n, 2)]].filter(function (q) { return q[1] > 0; });
        R.h = '<div class="ec-cols">' + card(tt(k === "gob" ? "emYrF" : k === "pro" ? "emYrO" : "emYrB"), anios3([0, 1, 2].map(function (i) { var v = KY ? b[KY][i] : prop(n, i), m = m3(v); return [afl(2025 + i), v, KY ? budN(m, n.id, KY, i) : srcN(m, { pop: othPop(n, i, "orgFy" + (25 + i)) }, tt("calcTip"))]; })) +
          '<h4 class="ec-sub">' + esc(tt("emSrc")) + '</h4><div class="ec-seg" aria-hidden="true">' + S.map(function (q) { return '<i class="' + q[2] + '" style="flex-grow:' + q[1] + '"></i>'; }).join("") + '</div><ul class="ec-leg">' + S.map(function (q) { return '<li><i class="' + q[2] + '"></i>' + esc(tt(q[0])) + ' <b>' + q[3] + '</b></li>'; }).join("") + '</ul><button type="button" class="ec-lnk" data-ecorg="' + n.id + '">' + esc(tt("epFicha")) + ' &rsaquo;</button>') + card("", GASTO.slot(n.id), "ec-ga") + '</div>';
        return R;
      }

      // ----- Impuestos: tramos vigentes de individuos -----
      var ORD = ["uno", "dos", "tres", "cuatro", "cinco", "seis", "siete"];
      function TR() { return ORD.filter(function (o) { return DES["tramo_" + o + "_tasa"]; }).map(function (o, i, A) { var s = A[i + 1] && DES["tramo_" + A[i + 1] + "_desde"]; return { a: ult("tramo_" + o + "_desde").v, b: s ? s[s.length - 1].v : null, t: ult("tramo_" + o + "_tasa").v }; }); }
      function enT(q) { return Math.max(0, Math.min(ing, q.b == null ? Infinity : q.b) - q.a) * q.t / 100; }
      function calc() { var c = TR().reduce(function (a, q) { return a + enT(q); }, 0), B = function (x) { return '<b>' + esc(x) + '</b>'; }; return '<p>' + esc(tt("epCalc", { i: "\u0001", c: "\u0002", p: (ing ? c / ing * 100 : 0).toFixed(1) + "%" })).replace("\u0001", B(usd(ing))).replace("\u0002", B(usd(Math.round(c)))) + '</p>'; }
      function filasT() {
        var T = TR(), mx = T[T.length - 1].t;
        return T.map(function (q) { var on = ing > q.a, p = on ? Math.min(1, (ing - q.a) / ((q.b == null ? TOPE : q.b) - q.a)) : 0;
          return '<li' + (on ? ' class="on"' : '') + '><span>' + esc(q.b == null ? tt("epOver", { a: usd(q.a) }) : q.a ? tt("epFrom", { a: usd(q.a), b: usd(q.b) }) : tt("epUp", { a: usd(q.b) })) + '</span><span class="tk" aria-hidden="true"><i style="width:' + q.t / mx * 100 + '%"></i><em style="width:' + q.t / mx * 100 * p + '%"></em></span><b>' + q.t + '%</b><small>' + (on ? usd(Math.round(enT(q))) : "—") + '</small></li>'; }).join("");
      }
      function persona() {
        var y = ult("tramo_dos_tasa"), aj = ult("tramo_ajuste_menor");
        var E = NV && NV.enmiendas ? NV.enmiendas.filter(function (m) { return UI.es["epB_" + m.e]; }) : [];
        var pop = '<p><b>' + esc(tt("epHow")) + '</b></p><p>' + esc(tt("epTn", { m: aj.v, x: ult("tramo_ajuste_mayor").v, t: usd(ult("tramo_ajuste_tope").v) })) + '</p><p>' + esc(tt("epTx")) + '</p>' + (E.length ? '<p>' + esc(tt("epBills")) + ' ' + E.map(function (m) { return fuA(m.u, esc(m.m)) + ' (' + esc(tt("epB_" + m.e)) + ')'; }).join(", ") + '.</p>' : '') + verD(y, tt("epTax"));
        return card(tt("epTax"), '<p class="ep-t">' + esc(tt("epTaxY", { y: y.yr })) + srcI({ pop: pop }, tt("epHow")) + '</p><div class="ep-c" id="epCalc" aria-live="polite">' + calc() + '</div><input id="epIng" type="range" min="0" max="' + TOPE + '" step="500" value="' + ing + '" aria-label="' + esc(tt("epIng")) + '" aria-valuetext="' + usd(ing) + '">' + cabT() + '<ul class="ep-tr" id="epTr">' + filasT() + '</ul>');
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
        if ((b = q("epfi"))) { var v = b.dataset.epfi; fi = v && v !== fi ? v : null; render(); foco('[data-epfi="' + v + '"]'); return true; }
        if ((b = q("epag"))) { modo = b.dataset.epag; todo = false; render(); foco('[data-epag="' + modo + '"]'); return true; }
        if ((b = q("epdec"))) { dec = !dec; b.setAttribute("aria-checked", String(dec)); pintaC(); return true; }
        if (q("eptodo")) { todo = !todo; render(); foco("[data-eptodo]"); return true; }
        return false;
      }
      function pintaC() { document.getElementById("epCalcC").innerHTML = calcC(); document.getElementById("epTrC").innerHTML = filasC(); }
      function input(e) { if (e.target.id === "epIngC") { ingC = +e.target.value; e.target.setAttribute("aria-valuetext", usd(ingC)); pintaC(); return; } if (e.target.id !== "epIng") return; ing = +e.target.value; e.target.setAttribute("aria-valuetext", usd(ing)); document.getElementById("epCalc").innerHTML = calc(); document.getElementById("epTr").innerHTML = filasT(); }
      function draw() { ancho = innerWidth; cols(); mapa(); pagos(); }
      function resize() { if (innerWidth !== ancho) draw(); }
      // Al cambiar de sección se cierra la lista; una dirección de «En qué se usa» lo escoge
      function entra(k, id) { if (!id) { todo = false; fi = null; } else if (k === "pre" && id !== "otras" && id !== "partidas") modo = /^uso_/.test(id) ? "uso" : "ag"; }
      return { SEC: SEC, citv: citv, gobv: gobv, pan: pan, hay: hay, pieza: pieza, entra: entra, falta: falta, ori: function (k) { return ult(ORI[k]); }, afl: afl, tap: tap, input: input, hover: hover, draw: draw, resize: resize };
    })();
