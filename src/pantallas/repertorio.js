  // ----- Repertorio de fuentes (Estructura): de dónde sale cada dato, por la entidad que lo PRODUCE -----
  // En la ficha de cada entidad del organigrama: sus productos actuales (en el calendario oficial del
  // Instituto o con una frecuencia fija y datos de 2016 en adelante) con un color de estado y la fecha
  // del próximo informe; los atrasados, plegados. Lo demás va a la «caja de fuentes» (#estructura/fuentes),
  // ligado a la entidad que lo creó. Cada producto tiene su ficha visual (#estructura/fuentes/<id>):
  // entidad → producto → archivos → fechas, y el original solo con «Ver original».
  //@incluir pantallas/empleados.js
  // Datos: scripts/repertorio_fuentes.py → migración (tablas source_*) y data/fuentes/repertorio-fuentes.json.
  var FUE = (function () {
    Object.assign(UI.es, { fuH: "Informes", fuIntro: "Informes y datos que produce esta entidad, según el inventario del Instituto de Estadísticas (que los publica). Toque uno para ver de dónde sale.", fuLoading: "Cargando las fuentes…", fuFilesLoading: "Cargando los archivos copiados…", orgSrcAll: "Fuentes de esta página", fuEntSub: "Informes de cada agencia, con copia exacta de cada archivo y la fecha del próximo informe.", fuEntBtn: "Fuentes de datos", fuFilesFail: "No se pudieron cargar los archivos copiados.", fuFail: "No se pudieron cargar las fuentes.",
      fuNone: "No hay informes actuales de esta entidad en el inventario del Instituto de Estadísticas.", fuLate: "Atrasados ({n})", fuBoxBtn: "Fuentes", fuBoxAll: "Fuentes", fuSee: "Ver las fuentes", fuSee1: "Ver la fuente", fuSeeN: "Ver las {n} fuentes", fuThisData: "Fuentes de este dato", fuView: "Ver", fuFilesShow: "Mostrar {n} más", fuListDot: "Informes recurrentes: {n}. Estatus: {s}", fuSrcB: "Fuente", fuSrcT: "Versiones anteriores y procedencia en el repertorio de fuentes", fuViewT: "Ver el informe más reciente",
      fuNext: "Próximo informe: {d}", fuNextP: "Próximo informe: {d} (cubre {p})", fuLast: "Último dato: {p}", fuEvery: "se esperaba {f}", fuNoData: "Sin datos en el sitio del Instituto", fuNoCal: "El calendario de 2027 aún no se publica",
      fuBy: "Producido por {a}", fuPubInst: "publicado por el Instituto de Estadísticas",
      f_Diario: "cada día", f_Semanal: "cada semana", f_Quincenal: "cada quince días", f_Mensual: "cada mes", f_Trimestre: "cada trimestre", f_Anual: "cada año", "f_Cada 5 Años": "cada cinco años", f_Decenal: "cada diez años",
      fu_verde: "Al día", fu_amarillo: "Atrasado", fu_rojo: "Atrasado y exigido por ley", fu_gris: "Descontinuado según el Instituto", fu_null: "Sin evaluar",
      fuWhy_calendario: "El calendario oficial prometía {p} para el {d} y el último dato en el sitio es de {u}.", fuWhy_frecuencia: "El último dato es de {u} y se publica {f}.", "fuWhy_al-dia": "El último dato ({u}) llegó dentro de su frecuencia.",
      fuWhy_descontinuado: "El Instituto lo marca como descontinuado.", "fuWhy_sin-dato": "El sitio del Instituto no tiene un periodo de datos para este producto.", "fuWhy_sin-frecuencia": "El sitio no indica una frecuencia fija.",
      fuRule: "Cómo se decide el color", fuRuleTxt: "Verde: el último dato llegó dentro de su frecuencia más un margen (mensual: 4 meses; trimestral: 9½ meses; anual: 3 años), y no falta nada que el calendario oficial prometiera. Amarillo: está atrasado según esa regla o según una fecha ya pasada del calendario oficial. Rojo: atrasado y una ley exige publicarlo (solo con la ley confirmada en su texto). Gris: el Instituto lo marca como descontinuado. Nunca se dice «descontinuado» por cuenta propia.",
      fuTitle: "Caja de fuentes", fuBoxIntro: "Todas las fuentes de Borinquen en un solo lugar: el inventario del Instituto de Estadísticas y cada documento, página o noticia que cita la app, agrupados por la entidad que los produce. Lo actual también aparece en la ficha de su entidad en Estructura.", fuCited: "Citadas en la app", fuIntl: "Organismos internacionales y academia", fuMedia: "Medios de comunicación", fuOther: "Otras fuentes", fuCitedIn: "Se cita en", fuCitedFilter: "Fuentes de {l}", fuDocType: "Tipo", fuStepDoc: "Fuente", fuLinkNews: "Solo enlace: es una noticia y no se copia, por derechos de autor. Se guarda la dirección y el título.", fuLinkWeb: "Solo enlace: es una página web que puede cambiar. Se guarda la dirección y el título.", fuCopyPend: "La copia de este documento se guardará en la próxima revisión.", "cit_estructura/organigrama": "Organigrama", "cit_estructura/gabinete": "Gabinete", "cit_estructura/cronologia": "Cronología económica", cit_estructura: "Estructura", "cit_gobierno/leyes": "Leyes", "cit_gobierno/votaciones": "Votaciones", "cit_gobierno/ordenes": "Órdenes ejecutivas", "cit_gobierno/legisladores": "Legisladores", "cit_gobierno/gobernantes": "Gobernantes", "cit_gobierno/comisionados": "Comisionados residentes", "cit_gobierno/alcaldias": "Alcaldías", "cit_gobierno/reglamentos": "Reglamentos", "cit_gobierno/auditorias": "Auditorías del Contralor", "cit_estructura/jsf": "Junta de Supervisión Fiscal", cit_gobierno: "Gobierno",
      fuQ: "Buscar informe o entidad", fuAll: "Todo", fuNow: "En Estructura", fuArch: "Archivo", fuNoAg: "Sin entidad identificada", fuNoAgNote: "El sitio del Instituto no dice quién produjo estos documentos (casi todos son de su biblioteca virtual). Una propuesta solo se aplica cuando el dueño de Borinquen la revisa.",
      fuProp: "Propuesta por revisar: {a}", fuFed: "Agencias federales", fuMun: "Municipios y entidades municipales", fuPriv: "Entidades privadas", fuPR: "Gobierno de Puerto Rico", fuNoHits: "Nada coincide con la búsqueda.", fuMore: "Ver {n} más",
      fuBack: "Volver", fuEyebrow: "Repertorio de fuentes", fuStepAg: "Entidad", fuStepPr: "Informe", fuStepFi: "Archivos", fuStepCal: "Calendario oficial 2026", fuStepCite: "Lo que usa esta gráfica",
      fuOpenAg: "Ver la entidad en Estructura", fuRel_adscrita: "Es parte de {n}.", fuRel_sucesora: "Ya no existe; sus funciones pasaron a {n}.", fuFreq: "Frecuencia", fuFreqCal: "{f} (según el calendario oficial; el sitio no la indica)",
      fuCat: "Tema", fuType: "Tipo", fuLastL: "Último periodo con datos", fuUpl: "Último archivo subido al sitio", fuFiles: "Archivos en el sitio del Instituto", fuCopy: "Copia en Borinquen",
      fuCopyNone: "Pendiente: la copia exacta de cada archivo (con su huella digital) se guarda en la próxima fase, para no depender del sitio del gobierno.", fuOrig: "Ver original", fuExt: "Enlaces externos del producto",
      fuCalPast: "ya pasó", fuCalNone: "Este producto no está en el calendario oficial de 2026.", fuLaw: "Ley que lo exige", fuLawNone: "No hay una ley confirmada que exija este informe.",
      fuSrc: "Fuente de este registro", fuPeriod: "Periodo", fuHist: "Fecha en el historial", fuPage: "Página", fuTable: "Tabla o gráfica", fuDate: "Fecha del dato", fuNotFound: "Ese informe no está en el repertorio.", fuCopied: "Copia guardada el {d} · huella {h}…", fuDl: "Descargar copia", fuQtr: "trimestre {q} de {y}", fuAllAg: "Ver todas las entidades", fuFilesMore: "Y {n} archivos anteriores, también copiados.", fuCalPastN: "Fechas ya pasadas ({n})", fuWeek: "semana {w} de {y}" });
    Object.assign(UI.en, { fuH: "Reports", fuIntro: "Reports and data this entity produces, according to the Statistics Institute inventory (which publishes them). Tap one to see where it comes from.", fuLoading: "Loading sources…", fuFilesLoading: "Loading copied files…", orgSrcAll: "Sources for this page", fuEntSub: "Reports from each agency, with an exact copy of every file and the date of the next report.", fuEntBtn: "Data sources", fuFilesFail: "The copied files could not be loaded.", fuFail: "The sources could not be loaded.",
      fuNone: "The Statistics Institute inventory lists no current reports from this entity.", fuLate: "Behind schedule ({n})", fuBoxBtn: "Sources", fuBoxAll: "Sources", fuSee: "See the sources", fuSee1: "See the source", fuSeeN: "See the {n} sources", fuThisData: "Sources for this item", fuView: "View", fuFilesShow: "Show {n} more", fuListDot: "Recurring reports: {n}. Status: {s}", fuSrcB: "Source", fuSrcT: "Earlier versions and provenance in the source directory", fuViewT: "View the latest report",
      fuNext: "Next report: {d}", fuNextP: "Next report: {d} (covers {p})", fuLast: "Latest data: {p}", fuEvery: "expected {f}", fuNoData: "No data on the Institute's site", fuNoCal: "The 2027 calendar is not published yet",
      fuBy: "Produced by {a}", fuPubInst: "published by the Statistics Institute",
      f_Diario: "daily", f_Semanal: "weekly", f_Quincenal: "every two weeks", f_Mensual: "monthly", f_Trimestre: "quarterly", f_Anual: "yearly", "f_Cada 5 Años": "every five years", f_Decenal: "every ten years",
      fu_verde: "Up to date", fu_amarillo: "Behind schedule", fu_rojo: "Behind schedule and required by law", fu_gris: "Discontinued according to the Institute", fu_null: "Not assessed",
      fuWhy_calendario: "The official calendar promised {p} for {d}, and the latest data on the site is from {u}.", fuWhy_frecuencia: "The latest data is from {u} and it is published {f}.", "fuWhy_al-dia": "The latest data ({u}) arrived within its frequency.",
      fuWhy_descontinuado: "The Institute marks it as discontinued.", "fuWhy_sin-dato": "The Institute's site has no data period for this product.", "fuWhy_sin-frecuencia": "The site gives no fixed frequency.",
      fuRule: "How the color is decided", fuRuleTxt: "Green: the latest data arrived within its frequency plus a margin (monthly: 4 months; quarterly: 9½ months; yearly: 3 years), and nothing the official calendar promised is missing. Yellow: behind schedule by that rule or by a past date in the official calendar. Red: behind schedule and a law requires it (only with the law confirmed in its text). Gray: the Institute marks it as discontinued. We never call something discontinued on our own.",
      fuTitle: "Source box", fuBoxIntro: "Every Borinquen source in one place: the Statistics Institute inventory and every document, page or news story the app cites, grouped by the entity that produces it. Current items also appear on their entity's page in Structure.", fuCited: "Cited in the app", fuIntl: "International organizations and academia", fuMedia: "News media", fuOther: "Other sources", fuCitedIn: "Cited in", fuCitedFilter: "Sources for {l}", fuDocType: "Type", fuStepDoc: "Source", fuLinkNews: "Link only: it is a news story and is not copied, for copyright reasons. The address and title are kept.", fuLinkWeb: "Link only: it is a web page that may change. The address and title are kept.", fuCopyPend: "A copy of this document will be saved on the next review.", "cit_estructura/organigrama": "Organization chart", "cit_estructura/gabinete": "Cabinet", "cit_estructura/cronologia": "Economic timeline", cit_estructura: "Structure", "cit_gobierno/leyes": "Laws", "cit_gobierno/votaciones": "Votes", "cit_gobierno/ordenes": "Executive orders", "cit_gobierno/legisladores": "Legislators", "cit_gobierno/gobernantes": "Governors", "cit_gobierno/comisionados": "Resident commissioners", "cit_gobierno/alcaldias": "Mayors", "cit_gobierno/reglamentos": "Regulations", "cit_gobierno/auditorias": "Comptroller audits", "cit_estructura/jsf": "Financial Oversight Board", cit_gobierno: "Government",
      fuQ: "Search report or entity", fuAll: "All", fuNow: "In Structure", fuArch: "Archive", fuNoAg: "No entity identified", fuNoAgNote: "The Institute's site does not say who produced these documents (most are from its virtual library). A proposal only applies after Borinquen's owner reviews it.",
      fuProp: "Proposal to review: {a}", fuFed: "Federal agencies", fuMun: "Municipalities and municipal entities", fuPriv: "Private entities", fuPR: "Government of Puerto Rico", fuNoHits: "Nothing matches the search.", fuMore: "Show {n} more",
      fuBack: "Back", fuEyebrow: "Source directory", fuStepAg: "Entity", fuStepPr: "Report", fuStepFi: "Files", fuStepCal: "Official 2026 calendar", fuStepCite: "What this chart uses",
      fuOpenAg: "See the entity in Structure", fuRel_adscrita: "It is part of {n}.", fuRel_sucesora: "It no longer exists; its functions moved to {n}.", fuFreq: "Frequency", fuFreqCal: "{f} (per the official calendar; the site does not say)",
      fuCat: "Topic", fuType: "Type", fuLastL: "Latest period with data", fuUpl: "Latest file uploaded to the site", fuFiles: "Files on the Institute's site", fuCopy: "Copy in Borinquen",
      fuCopyNone: "Pending: an exact copy of each file (with its digital fingerprint) is saved in the next phase, so we do not depend on the government site.", fuOrig: "View original", fuExt: "External links for this product",
      fuCalPast: "past", fuCalNone: "This product is not in the official 2026 calendar.", fuLaw: "Law that requires it", fuLawNone: "No confirmed law requires this report.",
      fuSrc: "Source of this record", fuPeriod: "Period", fuHist: "Date in the site history", fuPage: "Page", fuTable: "Table or chart", fuDate: "Data date", fuNotFound: "That report is not in the directory.", fuCopied: "Copy saved {d} · fingerprint {h}…", fuDl: "Download copy", fuQtr: "Q{q} {y}", fuAllAg: "Show all entities", fuFilesMore: "And {n} earlier files, also copied.", fuCalPastN: "Past dates ({n})", fuWeek: "week {w} of {y}" });
    // La misma regla que scripts/repertorio_fuentes.py (estado)
    var FD = { Diario: 1, Semanal: 7, Quincenal: 15, Mensual: 31, Trimestre: 92, Anual: 366, "Cada 5 Años": 1827, Decenal: 3653 };
    var MG = { Diario: 60, Semanal: 60, Quincenal: 60, Mensual: 120, Trimestre: 200, Anual: 730, "Cada 5 Años": 730, Decenal: 1095 };
    var MON = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
    var R = null, RP = null, el = null, S = null, PAGE = 60;
    // Bases de datos (decidido por el dueño el 10 dic. 2026): las listas completas con buscador (reglamentos, auditorías,
    // documentos de la Junta) viven aquí, no en Gobierno. #estructura/fuentes/bd/<base>
    Object.assign(UI.es, { fuDbH: "Bases de datos", fuDbIntro: "Listas completas que Borinquen copia de su fuente oficial, con buscador.", fuDbAll: "Todas las fuentes",
      fuDb_reglamentos: "Reglamentos de las agencias", fuDbA_reglamentos: "Departamento de Estado",
      fuDb_auditorias: "Informes del Contralor", fuDbA_auditorias: "Oficina del Contralor",
      "fuDb_jsf-biblioteca": "Biblioteca de documentos", "fuDb_jsf-presupuesto": "Cambios de presupuesto", "fuDb_jsf-contratos": "Contratos revisados", "fuDb_jsf-leyes": "Revisión de leyes nuevas",
      fuDbA_jsf: "Junta de Supervisión Fiscal" });
    Object.assign(UI.en, { fuDbH: "Databases", fuDbIntro: "Complete lists Borinquen copies from their official source, with search.", fuDbAll: "All sources",
      fuDb_reglamentos: "Agency regulations", fuDbA_reglamentos: "Department of State",
      fuDb_auditorias: "Comptroller reports", fuDbA_auditorias: "Office of the Comptroller",
      "fuDb_jsf-biblioteca": "Document library", "fuDb_jsf-presupuesto": "Budget changes", "fuDb_jsf-contratos": "Reviewed contracts", "fuDb_jsf-leyes": "New law reviews",
      fuDbA_jsf: "Financial Oversight Board" });
    var DBS = ["reglamentos", "auditorias", "jsf-biblioteca", "jsf-presupuesto", "jsf-contratos", "jsf-leyes"], DBN = { reglamentos: "regentry", auditorias: "audentry" }, JDB = {};
    function dbAg(k) { return tt("fuDbA_" + (/^jsf-/.test(k) ? "jsf" : k)); }
    function dbsHtml() {
      return '<section class="fu-dbs"><h3>' + esc(tt("fuDbH")) + '</h3><p class="note">' + esc(tt("fuDbIntro")) + '</p><ul class="fu-dbl">' + DBS.map(function (k) {
        return '<li><button type="button" class="fu-dbb" data-fudb="' + k + '"><b>' + esc(tt("fuDb_" + k)) + '</b><small>' + esc(dbAg(k)) + '</small><span aria-hidden="true">&rsaquo;</span></button></li>';
      }).join("") + '</ul></section>';
    }
    function dbHtml(k) {
      return '<section class="sen-sec"><p class="docb"><button type="button" class="btn sm" data-fudb="">&larr; ' + esc(tt("fuDbAll")) + '</button></p>' +
        '<p class="eyebrow">' + esc(dbAg(k)) + '</p><h2 id="fuT">' + esc(tt("fuDb_" + k)) + '</h2><div id="fuDbM"></div></section>';
    }
    // Las secciones de REGL y AUD (y el buscador de cada lista de la Junta) se crean una vez y se mueven: así no pierden lo buscado
    function dbNode(k) {
      if (DBN[k]) return document.getElementById(DBN[k]);
      if (!JDB[k] && typeof JSF !== "undefined") { var d = document.createElement("div"); d.className = "lawentry fudb"; JDB[k] = { el: d, api: JSF.mount(d, k.slice(4)) }; }
      return JDB[k] && JDB[k].el;
    }
    function dbPark() {
      var h = document.getElementById("fuDbHold"); if (!h || !el) return;
      Array.prototype.forEach.call(el.querySelectorAll("#fuDbM > *"), function (n) { h.appendChild(n); });
    }
    function dbMount() {
      var m = el.querySelector("#fuDbM"), n = m && dbNode(S.db); if (n) m.appendChild(n);
    }
    function today() { return window.BateySupabase && BateySupabase.hoyPR ? BateySupabase.hoyPR(0) : new Date().toISOString().slice(0, 10); }
    function calCovers(p) {
      var m = /^([A-Z][a-z]{2})-(\d\d)$/.exec(p); if (m) return "20" + m[2] + "-" + ("0" + MON[m[1]]).slice(-2);
      m = /^(\d{4}) T([1-4])$/.exec(p); if (m) return m[1] + "-" + ("0" + m[2] * 3).slice(-2);
      m = /^Semana (\d+) (\d{4})$/.exec(p); if (m) { var j4 = new Date(Date.UTC(+m[2], 0, 4)), d = new Date(j4.getTime() + ((+m[1] - 1) * 7 + (7 - (j4.getUTCDay() || 7))) * 864e5); return d.toISOString().slice(0, 7); }
      return null;
    }
    function periodTxt(l) {
      var m = /^([A-Z][a-z]{2})-(\d\d)$/.exec(l); if (m) return fmtDate(calCovers(l));
      m = /^(\d{4}) T([1-4])$/.exec(l); if (m) return tt("fuQtr", { q: m[2], y: m[1] });
      m = /^Semana (\d+) (\d{4})$/.exec(l); if (m) return tt("fuWeek", { w: m[1], y: m[2] });
      m = /^1-Jul-(\d\d)$/.exec(l); if (m) return fmtDate("20" + m[1] + "-07-01");
      return l;
    }
    function monthEnd(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7); return Date.UTC(y + (m === 12 ? 1 : 0), m % 12, 1); }
    function estado(p) {
      var f = p.frequency, t = today(), ult = p.last_period;
      if (f === "Descontinuado") return { c: "gris", m: "descontinuado" };
      if (!FD[f]) return { c: null, m: "sin-frecuencia" };
      if (ult && ult > t.slice(0, 7)) ult = null;
      if (!ult) return { c: null, m: "sin-dato" };
      for (var i = 0; i < p.rel.length; i++) {
        var r = p.rel[i], cv = calCovers(r.period_label);
        if (r.scheduled_on <= t && cv && cv > ult) return { c: p.law_citation ? "rojo" : "amarillo", m: "calendario", r: r, u: ult };
      }
      var age = (Date.parse(t + "T12:00:00Z") - monthEnd(ult)) / 864e5;
      if (age <= FD[f] + MG[f]) return { c: "verde", m: "al-dia", u: ult };
      return { c: p.law_citation ? "rojo" : "amarillo", m: "frecuencia", u: ult };
    }
    function index(D0) {
      var A = {}, P = {}, byNode = {}, boxByNode = {};
      D0.agencies.forEach(function (a) { A[a.id] = a; });
      D0.products.forEach(function (p) { p.rel = []; p.files = []; p.filesOk = !!D0.files; p.ag = p.agency_id ? A[p.agency_id] : null; p.prop = p.proposed_agency_id ? A[p.proposed_agency_id] : null; P[p.id] = p; });
      D0.releases.forEach(function (r) { if (P[r.product_id]) P[r.product_id].rel.push(r); });
      (D0.files || []).forEach(function (f) { if (P[f.product_id]) P[f.product_id].files.push(f); });
      D0.products.forEach(function (p) {
        p.rel.sort(function (a, b) { return a.scheduled_on < b.scheduled_on ? -1 : 1; });
        p.st = estado(p);
        var n = p.ag && p.ag.org_node; if (!n) return;
        if (p.placement === "structure") (byNode[n] = byNode[n] || []).push(p); else (boxByNode[n] = boxByNode[n] || []).push(p);
      });
      return { A: A, P: P, list: D0.products, byNode: byNode, boxByNode: boxByNode, from: D0.from };
    }
    function load() {
      if (!RP) RP = (window.BateySupabase && BateySupabase.repertorio ? BateySupabase.repertorio() : Promise.reject(new Error("sin datos"))).then(function (D0) { R = index(D0); return R; }, function (e) { RP = null; throw e; });
      return RP;
    }
    function freqTxt(f) { return UI[lang]["f_" + f] ? tt("f_" + f) : ""; }
    function next(p) { var t = today(); for (var i = 0; i < p.rel.length; i++) if (p.rel[i].scheduled_on >= t) return p.rel[i]; return null; }
    function dot(c) { return '<i class="fu-dot fu-' + (c || "na") + '" title="' + esc(tt("fu_" + c)) + '"></i>'; }
    // ?cita= admite varias secciones o ids de fuentes separados por coma
    function citaToks() { return String(S.cita || "").split(",").filter(Boolean); }
    function citaHit(p) { return citaToks().some(function (c) { return c === p.id || (p.cited_in || []).some(function (x) { return x === c || x.indexOf(c + "/") === 0; }); }); }
    function citaTitle() { var T = citaToks(); if (T.some(function (c) { return R && R.P[c]; })) return tt("fuThisData"); return tt("fuCitedFilter", { l: T.map(citTxt).join(lang === "es" ? " y " : " and ") }); }
    function citTxt(c) { return UI[lang]["cit_" + c] ? tt("cit_" + c) : c; }
    function lineTxt(p) {
      if (p.origin === "citada") return (p.product_type || "") + " · " + tt("fuCitedIn") + ": " + (p.cited_in || []).map(citTxt).join(", ");
      var nx = next(p);
      if (nx) return tt(calCovers(nx.period_label) ? "fuNextP" : "fuNext", { d: fmtDate(nx.scheduled_on), p: periodTxt(nx.period_label) });
      if (p.last_period) return tt("fuLast", { p: perTxt(p, p.last_period) }) + (p.st.c === "amarillo" || p.st.c === "rojo" ? " · " + tt("fuEvery", { f: freqTxt(p.frequency) }) : "");
      return tt("fuNoData");
    }
    // Un periodo «AAAA-12» de un producto anual (o sin frecuencia mensual) es el año: se muestra solo el año
    function perTxt(p, ym) { return /-12$/.test(ym) && !/^(Diario|Semanal|Quincenal|Mensual|Trimestre)$/.test(p.frequency) ? ym.slice(0, 4) : fmtDate(ym); }
    function pubInst(p) { return p.url && /estadisticas\.pr\.gov/.test(p.url) && p.agency_id !== "inst"; }
    function row(p, node) {
      var by = p.ag && node && p.ag.org_node === node && p.ag.relation !== "propia" ? '<small class="fu-by">' + esc(tt("fuBy", { a: p.ag.name })) + '</small>' : "";
      return '<li class="fu-li"><button type="button" class="fu-row" data-fuv="' + esc(p.id) + '" title="' + esc(tt("fuViewT")) + '">' + dot(p.st.c) + '<span class="fu-t">' + esc(p.title) + '</span><small>' + esc(lineTxt(p)) + '</small>' + by + '</button>' + srcIa('data-fuo="' + esc(p.id) + '"', tt("fuSrcT")) + '</li>';
    }
    // Ver el informe: el archivo más reciente copiado en R2 (PDF en el visor); si no hay PDF, su ficha
    function filesOf(p) {
      if (p.filesOk) return Promise.resolve(p.files);
      if (!p.filesP) p.filesP = BateySupabase.repFiles(p.id).then(function (f) { p.files = f; p.filesOk = true; return f; }, function (e) { p.filesP = null; throw e; });
      return p.filesP;
    }
    function view(id, btn) {
      var p = R && R.P[id]; if (!p) { open(id, null, false); return; }
      if (btn) btn.setAttribute("aria-busy", "true");
      filesOf(p).then(function (fs) {
        if (btn) btn.removeAttribute("aria-busy");
        var top = fs.filter(function (f) { return f.storage_path; }), per = top.length ? top[0].period_end : null;
        var f = top.filter(function (x) { return x.period_end === per && /\.pdf$/i.test(x.storage_path); })[0];
        if (!f || typeof docOpen !== "function") { open(id, null, false); return; }
        docOpen({ url: BateySupabase.config.docs + "/" + f.storage_path.split("/").map(encodeURIComponent).join("/"), original: f.original_url, title_es: p.title, title_en: p.title,
          date: f.period_end || (f.copied_at || "").slice(0, 10), file: f.file_name || f.storage_path.split("/").pop(), bytes: f.bytes, sha256: f.sha256 });
      }, function () { if (btn) btn.removeAttribute("aria-busy"); open(id, null, false); });
    }
    var ORD = { verde: 0, rojo: 1, amarillo: 2, gris: 3, "null": 4 };
    function sortP(a, b) { var x = ORD[a.st.c] - ORD[b.st.c]; if (x) return x; var na = next(a), nb = next(b); if (na && nb) return na.scheduled_on < nb.scheduled_on ? -1 : 1; if (na || nb) return na ? -1 : 1; return a.title.localeCompare(b.title, "es"); }
    function panelHtml(node) {
      var L = (R.byNode[node] || []).slice().sort(sortP);
      var ok = L.filter(function (p) { return p.st.c === "verde" || p.st.c == null; }), late = L.filter(function (p) { return p.st.c !== "verde" && p.st.c != null; });
      var s = '<h3>' + esc(tt("fuH")) + '</h3>';
      if (!L.length) s += '<p class="note">' + esc(tt("fuNone")) + '</p>';
      else {
        if (ok.length) s += '<ul class="fu-l">' + ok.map(function (p) { return row(p, node); }).join("") + '</ul>';
        if (late.length) s += '<details class="fu-late"' + (ok.length ? '' : ' open') + '><summary>' + esc(tt("fuLate", { n: late.length })) + '</summary><ul class="fu-l">' + late.map(function (p) { return row(p, node); }).join("") + '</ul></details>';
        s += '<details class="fu-rule"><summary>' + esc(tt("fuRule")) + '</summary><p class="note">' + esc(tt("fuRuleTxt")) + '</p></details>';
      }
      // Sin botón «Fuentes» bajo los informes (pedido del dueño, 10 dic. 2026): cada ⓘ ya abre su fuente
      return s;
    }
    function slot(node) { return '<div class="ofu" data-fu="' + esc(node) + '"><h3>' + esc(tt("fuH")) + '</h3><p class="note">' + esc(tt("fuLoading")) + '</p></div>'; }
    function fill(root) {
      var els = (root || document).querySelectorAll(".ofu[data-fu]:not([data-done])"); if (!els.length) return;
      Array.prototype.forEach.call(els, function (e) { e.setAttribute("data-done", ""); });
      load().then(function () { Array.prototype.forEach.call(els, function (e) { e.innerHTML = panelHtml(e.dataset.fu); }); },
        function () { Array.prototype.forEach.call(els, function (e) { e.innerHTML = '<h3>' + esc(tt("fuH")) + '</h3><p class="note">' + esc(tt("fuFail")) + '</p>'; }); });
    }
    // Lista del organigrama: un círculo con el estatus de los informes recurrentes de cada entidad (el peor de ellos)
    var RANK = { gris: 0, verde: 1, amarillo: 2, rojo: 3 };
    function worst(node) {
      var w = null, n = 0;
      (R && R.byNode[node] || []).forEach(function (p) { var c = p.st.c; if (c == null || RANK[c] == null) return; n++; if (w == null || RANK[c] > RANK[w]) w = c; });
      return w ? { c: w, n: n } : null;
    }
    function listDots() {
      var bs = document.querySelectorAll(".olb[data-olo]:not([data-fud]), .odmain[data-olo]:not([data-fud])"); if (!bs.length) return;
      load().then(function () {
        Array.prototype.forEach.call(bs, function (b) {
          if (b.hasAttribute("data-fud")) return; b.setAttribute("data-fud", "");
          var w = worst(b.dataset.olo), t = b.querySelector(".olt b"); if (!w || !t) return;
          var dot = '<i class="fu-dot fu-' + w.c + ' oldot" role="img" aria-label="' + esc(tt("fuListDot", { n: w.n, s: tt("fu_" + w.c) })) + '" title="' + esc(tt("fuListDot", { n: w.n, s: tt("fu_" + w.c) })) + '"></i>';
          // El punto va pegado a la última palabra del nombre: nunca queda solo en una línea
          var tn = t.lastChild, m = tn && tn.nodeType === 3 && /^([\s\S]*?)(\S+)\s*$/.exec(tn.nodeValue);
          if (m) { tn.nodeValue = m[1]; t.insertAdjacentHTML("beforeend", '<span class="oldotw">' + esc(m[2]) + ' ' + dot + '</span>'); }
          else t.insertAdjacentHTML("beforeend", ' ' + dot);
        });
      }, function () {});
    }
    // Las fichas del organigrama se dibujan en varios lugares (lista, diagrama por ramas, hoja de cada entidad)
    new MutationObserver(function () { if (document.querySelector(".ofu[data-fu]:not([data-done])")) fill(); if (document.querySelector(".olb[data-olo]:not([data-fud]), .odmain[data-olo]:not([data-fud])")) listDots(); }).observe(document.body, { childList: true, subtree: true });

    // ---------- Caja de fuentes y ficha de cada producto (pantalla propia) ----------
    function groupOf(p) {
      if (!p.ag) return { k: "~sin", t: tt("fuNoAg"), z: 9 };
      var a = p.ag, z = a.kind === "pr" ? (a.org_node ? 0 : 1) : a.kind === "privado" ? 2 : a.kind === "municipal" ? 3 : a.kind === "federal" ? 4 :
        a.kind === "internacional" || a.kind === "academico" ? 5 : a.kind === "medio" ? 6 : 7;
      return { k: a.id, t: a.name, z: z };
    }
    function boxList() {
      var q = fold(S.q || ""), L = R.list.filter(function (p) {
        if (S.node && !(p.ag && p.ag.org_node === S.node)) return false;
        if (S.f === "now" && p.placement !== "structure") return false;
        if (S.f === "arch" && p.placement !== "archive") return false;
        if (S.f === "cita" && p.origin !== "citada") return false;
        if (S.cita && !citaHit(p)) return false;
        return !q || fold(p.title + " " + (p.ag ? p.ag.name : "") + " " + (p.agency_listed || "") + " " + (p.category || "")).indexOf(q) >= 0;
      });
      if (!L.length) return '<p class="note">' + esc(tt("fuNoHits")) + '</p>';
      var G = {}, order = [];
      L.forEach(function (p) { var g = groupOf(p); if (!G[g.k]) { G[g.k] = { g: g, l: [] }; order.push(g.k); } G[g.k].l.push(p); });
      order.sort(function (a, b) { var x = G[a].g.z - G[b].g.z; return x || G[a].g.t.localeCompare(G[b].g.t, "es"); });
      var head = { 0: "fuPR", 1: "fuPR", 2: "fuPriv", 3: "fuMun", 4: "fuFed", 5: "fuIntl", 6: "fuMedia", 7: "fuOther" }, last = null, open = !!q || !!S.node || order.length <= 3;
      return order.map(function (k) {
        var g = G[k], s = "", z = g.g.z;
        if (z !== 9 && head[z] !== last) { last = head[z]; s += '<h4 class="fu-gh">' + esc(tt(last)) + '</h4>'; }
        g.l.sort(sortP);
        var shown = g.l.slice(0, S.more[k] || PAGE);
        s += '<details class="fu-g"' + (open ? ' open' : '') + '><summary><b>' + esc(g.g.t) + '</b> <span>' + N(g.l.length) + '</span></summary>' + (k === "~sin" ? '<p class="note">' + esc(tt("fuNoAgNote")) + '</p>' : '') +
          '<ul class="fu-l">' + shown.map(function (p) {
            return '<li><button type="button" class="fu-row" data-fuo="' + esc(p.id) + '">' + dot(p.st.c) + '<span class="fu-t">' + esc(p.title) + '</span><small>' + esc(lineTxt(p)) + (p.category ? ' · ' + esc(p.category) : '') + '</small>' +
              (p.prop ? '<small class="fu-by">' + esc(tt("fuProp", { a: p.prop.name })) + '</small>' : '') + '</button></li>';
          }).join("") + '</ul>' + (g.l.length > shown.length ? '<button type="button" class="btn sm" data-fumore="' + esc(k) + '">' + esc(tt("fuMore", { n: N(g.l.length - shown.length) })) + '</button>' : '') + '</details>';
        return s;
      }).join("");
    }
    function N(n) { return n.toLocaleString("es-PR"); }
    function boxHtml() {
      var nd = S.node && orgNodes()[S.node];
      return '<section class="sen-sec"><h2 id="fuT">' + esc(S.cita ? citaTitle() : tt("fuTitle")) + (nd ? ' · ' + esc(oname(nd)) : '') + '</h2><p class="note">' + esc(tt("fuBoxIntro")) + '</p>' +
        (nd || S.cita ? '' : dbsHtml()) +
        '<div class="sen-f"><input class="search" type="search" id="fuQ" placeholder="' + esc(tt("fuQ")) + '" aria-label="' + esc(tt("fuQ")) + '" value="' + esc(S.q || "") + '"></div>' +
        '<div class="fu-chips" role="group">' + [["all", "fuAll"], ["now", "fuNow"], ["arch", "fuArch"], ["cita", "fuCited"]].map(function (c) { return '<button type="button" class="chip" data-fuf="' + c[0] + '" aria-pressed="' + (S.f === c[0]) + '">' + esc(tt(c[1])) + '</button>'; }).join("") +
        (nd || S.cita ? '<button type="button" class="chip" data-funode="" aria-pressed="false">' + esc(tt("fuAllAg")) + '</button>' : '') + '</div>' +
        '<details class="fu-rule"><summary>' + esc(tt("fuRule")) + '</summary><p class="note">' + esc(tt("fuRuleTxt")) + '</p></details>' +
        '<div id="fuL">' + boxList() + '</div></section>';
    }
    function srcLine(s) { return s ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + ' &#8599;</a>' + (s.accessed_on ? ' <small>(' + esc(fmtDate(s.accessed_on)) + ')</small>' : '') : ''; }
    function filesHtml(p) {
      if (!p.filesOk) return '<p class="note">' + esc(tt(p.filesErr ? "fuFilesFail" : "fuFilesLoading")) + '</p>';
      if (!p.files.length) return '';
      var lim = p.fshow || 50;
      // ZIP: su contenido sale del índice data/fuentes/zip/<producto>.json (se pide una vez)
      if (p.zidx === undefined && p.files.some(function (f) { return /\.zip$/i.test(f.storage_path || ""); })) {
        p.zidx = null;
        ZIPV.idx(p.id).then(function (j) { p.zidx = j || false; if (!j || !S || S.id !== p.id) return; var sb0 = el.querySelector(".sen-b"), y = sb0 ? sb0.scrollTop : 0; render(); var sb1 = el.querySelector(".sen-b"); if (sb1) sb1.scrollTop = y; });
      }
      return '<ul class="fu-files">' + p.files.slice(0, lim).map(function (f, i) {
        var u = fileUrl(f), pdf = u && /\.pdf$/i.test(f.storage_path);
        return '<li data-fui="' + i + '"><b>' + esc(f.file_name || f.original_url.split("/").pop()) + '</b>' + (f.period_end ? ' <small>' + esc(tt("fuHist")) + ': ' + esc(fmtDate(f.period_start || f.period_end)) + (f.period_start && f.period_end && f.period_start !== f.period_end ? tt("rangeTo") + esc(fmtDate(f.period_end)) : '') + '</small>' : '') +
          (f.note && /^Inconsistencia/.test(f.note) ? '<small class="fu-warn">' + esc(f.note) + '</small>' : '') +
          (f.copied_at ? '<small>' + esc(tt("fuCopied", { d: fmtDate(f.copied_at.slice(0, 10)), h: f.sha256.slice(0, 12) })) + '</small>' : '') +
          '<span class="docb">' + (pdf ? '<button type="button" class="btn sm pri" data-fudv="' + i + '">' + esc(tt("fuView")) + '</button>' : '') + (u ? '<a class="btn sm" href="' + esc(u) + '" download="' + esc(f.file_name || f.storage_path.split("/").pop()) + '" target="_blank" rel="noopener">' + esc(tt("fuDl")) + '</a>' : '') + '<a class="btn sm" href="' + esc(f.original_url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></span>' +
          (p.zidx && p.zidx.zips && p.zidx.zips[f.storage_path] ? ZIPV.listHtml(p.zidx.zips[f.storage_path].miembros, i) : '') + '</li>';
      }).join("") + '</ul>' + (p.files.length > lim ? '<p class="note">' + esc(tt("fuFilesMore", { n: N(p.files.length - lim) })) + ' <button type="button" class="btn sm" data-fufm>' + esc(tt("fuFilesShow", { n: N(Math.min(50, p.files.length - lim)) })) + '</button></p>' : '');
    }
    function fileUrl(f) { return f.storage_path ? BateySupabase.config.docs + "/" + f.storage_path.split("/").map(encodeURIComponent).join("/") : null; }
    // Ver la copia guardada (PDF) en el visor de la app
    function viewFile(p, f) {
      if (typeof docOpen !== "function") { window.open(fileUrl(f), "_blank", "noopener"); return; }
      docOpen({ url: fileUrl(f), original: f.original_url, title_es: p.title, title_en: p.title, date: f.period_end || (f.copied_at || "").slice(0, 10),
        file: f.file_name || f.storage_path.split("/").pop(), bytes: f.bytes, sha256: f.sha256 });
    }
    function citadaHtml(p) {
      var a = p.ag, node = a && a.org_node && orgNodes()[a.org_node], s = '<h2 id="fuT">' + esc(p.title) + '</h2>';
      s += '<ol class="fu-chain"><li><span>' + esc(tt("fuStepAg")) + '</span><b>' + esc(a ? a.name : tt("fuNoAg")) + '</b>' + (node ? '<p><button type="button" class="btn sm" data-fuorg="' + esc(node.id) + '">' + esc(tt("fuOpenAg")) + '</button></p>' : '') + '</li>';
      s += '<li><span>' + esc(tt("fuStepDoc")) + '</span><dl class="hxdl"><dt>' + esc(tt("fuDocType")) + '</dt><dd>' + esc(p.product_type || "") + '</dd><dt>' + esc(tt("fuCitedIn")) + '</dt><dd>' +
        (p.cited_in || []).map(function (c) { return '<button type="button" class="btn sm" data-fubox="" data-fucita="' + esc(c) + '">' + esc(citTxt(c)) + '</button>'; }).join(" ") + '</dd></dl></li>';
      s += '<li class="fu-stf"><span>' + esc(tt("fuCopy")) + '</span>';
      if (p.product_type === "Documento" || p.product_type === "Foto oficial") s += filesHtml(p) || '<p class="note">' + esc(tt("fuCopyPend")) + '</p>';
      else s += '<p class="note">' + esc(tt(p.product_type === "Noticia" ? "fuLinkNews" : "fuLinkWeb")) + '</p>';
      s += '</li></ol>' + (p.url && !(p.filesOk && p.files.length) ? '<p class="docb fu-orig"><a class="btn sm" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></p>' : '');
      if (p.sources) s += '<p class="note">' + esc(tt("fuSrc")) + ': ' + srcLine(p.sources) + '</p>';
      return '<section class="sen-sec fu-ficha">' + s + '</section>';
    }
    function fichaHtml(p) {
      if (p.origin === "citada") return citadaHtml(p);
      var a = p.ag, st = p.st, node = a && a.org_node && orgNodes()[a.org_node], t = today(), s = '';
      s += '<h2 id="fuT">' + esc(p.title) + '</h2><p class="fu-st">' + dot(st.c) + '<b>' + esc(tt("fu_" + st.c)) + '</b></p><p>' + esc(lineTxt(p)) + '</p>';
      var why = st.m === "calendario" ? tt("fuWhy_calendario", { p: periodTxt(st.r.period_label), d: fmtDate(st.r.scheduled_on), u: fmtDate(st.u) }) :
        st.m === "frecuencia" ? tt("fuWhy_frecuencia", { u: perTxt(p, st.u), f: freqTxt(p.frequency) }) : st.m === "al-dia" ? tt("fuWhy_al-dia", { u: perTxt(p, st.u) }) : tt("fuWhy_" + st.m);
      s += '<p class="note">' + esc(why) + '</p>';
      if (S.cite) s += '<ol class="fu-chain fu-cite"><li><span>' + esc(tt("fuStepCite")) + '</span><dl class="hxdl">' + (S.cite.p ? '<dt>' + esc(tt("fuPage")) + '</dt><dd>' + esc(S.cite.p) + '</dd>' : '') + (S.cite.t ? '<dt>' + esc(tt("fuTable")) + '</dt><dd>' + esc(S.cite.t) + '</dd>' : '') + (S.cite.f ? '<dt>' + esc(tt("fuDate")) + '</dt><dd>' + esc(/^\d{4}-\d{2}/.test(S.cite.f) ? fmtDate(S.cite.f) : S.cite.f) + '</dd>' : '') + '</dl></li></ol>';
      s += '<ol class="fu-chain">';
      // 1. Entidad
      s += '<li><span>' + esc(tt("fuStepAg")) + '</span>';
      if (a) {
        s += '<b>' + esc(a.name) + '</b>';
        if (a.note) s += '<p class="note">' + esc(a.note) + '</p>';
        else if (node && a.relation !== "propia") s += '<p class="note">' + esc(tt("fuRel_" + a.relation, { n: oname(node) })) + '</p>';
        if (p.agency_note) s += '<p class="note">' + esc(p.agency_note) + '</p>';
        if (pubInst(p)) s += '<p class="note">' + esc(tt("fuPubInst")).replace(/^./, function (c) { return c.toUpperCase(); }) + '.</p>';
        if (node) s += '<p><button type="button" class="btn sm" data-fuorg="' + esc(node.id) + '">' + esc(tt("fuOpenAg")) + '</button></p>';
      } else {
        s += '<b>' + esc(tt("fuNoAg")) + '</b><p class="note">' + esc(tt("fuNoAgNote")) + '</p>' + (p.prop ? '<p class="note">' + esc(tt("fuProp", { a: p.prop.name })) + '</p>' : '');
      }
      s += '</li>';
      // 2. Informe
      s += '<li><span>' + esc(tt("fuStepPr")) + '</span><dl class="hxdl">' + (p.category ? '<dt>' + esc(tt("fuCat")) + '</dt><dd>' + esc(p.category) + '</dd>' : '') + (p.product_type ? '<dt>' + esc(tt("fuType")) + '</dt><dd>' + esc(p.product_type) + '</dd>' : '') +
        (FD[p.frequency] ? '<dt>' + esc(tt("fuFreq")) + '</dt><dd>' + esc(p.frequency_from_calendar ? tt("fuFreqCal", { f: freqTxt(p.frequency) }) : freqTxt(p.frequency)) + '</dd>' : p.frequency ? '<dt>' + esc(tt("fuFreq")) + '</dt><dd>' + esc(p.frequency) + '</dd>' : '') +
        '<dt>' + esc(tt("fuLastL")) + '</dt><dd>' + esc(p.last_period ? perTxt(p, p.last_period) : "—") + '</dd>' +
        (p.last_upload ? '<dt>' + esc(tt("fuUpl")) + '</dt><dd>' + esc(fmtDate(p.last_upload)) + '</dd>' : '') +
        '<dt>' + esc(tt("fuLaw")) + '</dt><dd>' + (p.law_citation ? (p.law_url ? '<a href="' + esc(p.law_url) + '" target="_blank" rel="noopener">' + esc(p.law_citation) + (p.law_locator ? ', ' + esc(p.law_locator) : '') + ' &#8599;</a>' : esc(p.law_citation)) : '<span class="note">' + esc(tt("fuLawNone")) + '</span>') + '</dd></dl></li>';
      // 3. Archivos
      s += '<li class="fu-stf"><span>' + esc(tt("fuStepFi")) + '</span><dl class="hxdl"><dt>' + esc(tt("fuFiles")) + '</dt><dd>' + N(p.files_on_site || 0) + (p.formats ? ' <small>(' + esc(p.formats) + ')</small>' : '') + '</dd></dl>';
      var fh = filesHtml(p);
      if (!p.filesOk || fh) s += fh;
      else s += '<p class="note"><b>' + esc(tt("fuCopy")) + ':</b> ' + esc(tt("fuCopyNone")) + '</p>';
      s += '<p class="docb">' + (p.url ? '<a class="btn sm" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a>' : '') + '</p>';
      if (p.external_urls && p.external_urls.length) s += '<p class="note">' + esc(tt("fuExt")) + ': ' + p.external_urls.filter(function (u, i, a) { return a.indexOf(u) === i; }).map(function (u, i, a) { var h = function (x) { return x.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]; }, k = a.filter(function (x) { return h(x) === h(u); }); return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(h(u) + (k.length > 1 ? " (" + (k.indexOf(u) + 1) + ")" : "")) + ' &#8599;</a>'; }).join(" · ") + '</p>';
      s += '</li>';
      // 4. Calendario oficial
      s += '<li><span>' + esc(tt("fuStepCal")) + '</span>';
      var calLi = function (r) { return '<li><b>' + esc(fmtDate(r.scheduled_on)) + '</b><span>' + esc(periodTxt(r.period_label)) + (p.rel.some(function (x) { return x.series !== r.series; }) ? ' · ' + esc(r.series) : '') + '</span></li>'; };
      var fut = p.rel.filter(function (r) { return r.scheduled_on >= t; }), pas = p.rel.filter(function (r) { return r.scheduled_on < t; });
      if (p.rel.length) s += (fut.length ? '<ul class="fu-cal">' + fut.map(calLi).join("") + '</ul>' : '') + (pas.length ? '<details class="fu-late"><summary>' + esc(tt("fuCalPastN", { n: pas.length })) + '</summary><ul class="fu-cal past">' + pas.map(calLi).join("") + '</ul></details>' : '') + (p.rel[p.rel.length - 1].scheduled_on < t ? '<p class="note">' + esc(tt("fuNoCal")) + '</p>' : '') + (p.rel[0].sources ? '<p class="note">' + esc(tt("fuSrc")) + ': ' + srcLine(p.rel[0].sources) + '</p>' : '');
      else s += '<p class="note">' + esc(tt("fuCalNone")) + '</p>';
      s += '</li></ol>';
      if (p.sources) s += '<p class="note">' + esc(tt("fuSrc")) + ': ' + srcLine(p.sources) + '</p>';
      return '<section class="sen-sec fu-ficha">' + s + '</section>';
    }
    function render() {
      if (!el || !S) return;
      var fp = R && S.id && R.P[S.id];
      if (fp && !fp.filesOk && !fp.filesP) fp.filesP = BateySupabase.repFiles(fp.id).then(function (f) { fp.files = f; fp.filesOk = true; if (S && S.id === fp.id) render(); }, function () { fp.filesP = null; fp.filesErr = true; if (S && S.id === fp.id) render(); });
      dbPark();
      var body = S.db ? dbHtml(S.db) : !R ? '<p class="note">' + esc(S.err ? tt("fuFail") : tt("fuLoading")) + '</p>' : S.id ? (R.P[S.id] ? fichaHtml(R.P[S.id]) : '<p class="note">' + esc(tt("fuNotFound")) + '</p>' + (S.url ? '<p class="docb"><a class="btn sm" href="' + esc(S.url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></p>' : '')) : boxHtml();
      el.innerHTML = '<header class="sen-h"><button type="button" class="btn sm" data-fux>&larr; ' + esc(tt("fuBack")) + '</button><p class="eyebrow">' + esc(tt("fuEyebrow")) + '</p></header><div class="sen-b"><div class="sen-in">' + body + '</div></div>';
      if (S.db) dbMount();
      if (S.hl) { var my = S; setTimeout(function () { if (S === my) hlRun(); }, 30); }
    }
    // ---------- Resaltado: el ⓘ (o un enlace de fuente) abre el repertorio y señala unos segundos lo citado ----------
    // Caja: la fila de cada fuente pedida (data-fuhl o los ids de ?cita=). Ficha: el archivo citado (por su URL
    // oficial o por la fecha del dato) y «Lo que usa esta gráfica»; si no hay nada más exacto, el paso de la copia.
    var HL_MS = 2600;
    function hlReduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    function hlTargets() {
      if (!R) return null;
      if (!S.id) {
        var ids = (S.hl.ids || []).concat(citaToks().filter(function (c) { return R.P[c]; }));
        return ids.length ? [].filter.call(el.querySelectorAll("#fuL .fu-row[data-fuo]"), function (b) { return ids.indexOf(b.dataset.fuo) >= 0; }) : [];
      }
      var p = R.P[S.id]; if (!p) return [];
      if (!p.filesOk && !p.filesErr) return null;
      var u = S.hl.url, f = S.cite && S.cite.f, k = -1;
      if (p.filesOk) for (var i = 0; i < p.files.length && k < 0; i++) {
        var x = p.files[i];
        if (u ? x.original_url === u || (p.files.length === 1 && u === p.url) : f && /^\d{4}-\d{2}/.test(f) && ((x.period_end || "").indexOf(f) === 0 || (x.period_start || "").indexOf(f) === 0)) k = i;
      }
      // Sin un archivo exacto, el más reciente (el que abre «Ver» en la ficha de la entidad)
      if (k < 0 && p.filesOk && p.files.length && !(S.cite && S.cite.f)) k = 0;
      if (k >= (p.fshow || 50)) { p.fshow = k + 1; render(); return null; }
      var T = [].slice.call(el.querySelectorAll(".fu-cite"));
      var li = k >= 0 && el.querySelector('.fu-files > li[data-fui="' + k + '"]');
      if (li) T.push(li);
      if (!T.length) [].push.apply(T, el.querySelectorAll(".fu-stf, .fu-orig"));
      return T;
    }
    function hlRun() {
      if (!S || !S.hl || !el || el.hidden) return;
      var left = S.hlUntil ? S.hlUntil - Date.now() : HL_MS;
      if (left <= 0) return;
      var T = hlTargets(); if (!T || !T.length) { if (T) S.hl = null; return; }
      T.forEach(function (t) { for (var d = t.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; t.classList.add("fu-hl"); });
      if (!S.hlUntil) { S.hlUntil = Date.now() + HL_MS; T[0].scrollIntoView({ block: "center", behavior: hlReduced() ? "auto" : "smooth" }); }
      var my = S;
      setTimeout(function () { T.forEach(function (t) { t.classList.remove("fu-hl"); }); if (S === my && Date.now() >= my.hlUntil) my.hl = null; }, left);
    }
    function hashOf() { if (S.db) return "#estructura/fuentes/bd/" + S.db; return "#estructura/fuentes" + (S.id ? "/" + encodeURIComponent(S.id) : "") + (!S.id && S.node ? "?entidad=" + encodeURIComponent(S.node) : !S.id && S.cita ? "?cita=" + encodeURIComponent(S.cita) : ""); }
    function ensureEl() {
      if (el) return;
      el = document.createElement("div"); el.className = "sen fu"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "fuT"); el.hidden = true;
      document.body.appendChild(el);
      el.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        if (t.closest("[data-fux]")) { close(true); return; }
        // Una entidad en una base de datos (data-regorg) abre su ficha en Estructura (REGL la abre; aquí se cierra el repertorio)
        if (t.closest("[data-regorg]")) { close(false); setTab("eco"); try { history.replaceState(null, "", "#estructura"); } catch (x) {} return; }
        var db = t.closest("[data-fudb]");
        if (db) { S.db = DBS.indexOf(db.dataset.fudb) >= 0 ? db.dataset.fudb : null; S.hl = null; try { history.pushState({ fu: 1 }, "", hashOf()); } catch (x) {} render(); var sbd = el.querySelector(".sen-b"); if (sbd) sbd.scrollTop = 0; return; }
        var dv = t.closest("[data-fudv]"), fp = S && S.id && R && R.P[S.id];
        if (dv && fp && fp.files) { viewFile(fp, fp.files[+dv.dataset.fudv]); return; }
        var zo = t.closest("[data-zvo]");
        if (zo && fp && fp.files && fp.zidx) {
          var zk = zo.dataset.zvo.split("|"), zf = fp.files[+zk[0]], zm = zf && fp.zidx.zips[zf.storage_path] && fp.zidx.zips[zf.storage_path].miembros[+zk[1]];
          if (zm) ZIPV.open({ url: fileUrl(zf), sha: zf.sha256, name: zm.n, h: zm.h, z: zm, title: fp.title, original: zf.original_url, zipFile: zf.file_name || zf.storage_path.split("/").pop() });
          return;
        }
        if (t.closest("[data-fufm]") && fp) { var sb0 = el.querySelector(".sen-b"), y = sb0 ? sb0.scrollTop : 0; fp.fshow = (fp.fshow || 50) + 50; render(); var sb1 = el.querySelector(".sen-b"); if (sb1) sb1.scrollTop = y; return; }
        var o = t.closest("[data-fuo]"); if (o) { open(o.dataset.fuo, null, false); return; }
        var f = t.closest("[data-fuf]"); if (f) { S.f = f.dataset.fuf; S.more = {}; el.querySelectorAll("[data-fuf]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.fuf === S.f)); }); var l = el.querySelector("#fuL"); if (l) l.innerHTML = boxList(); return; }
        if (t.closest("[data-funode]")) { S.node = null; S.cita = null; try { history.replaceState(history.state, "", hashOf()); } catch (x) {} render(); return; }
        var m = t.closest("[data-fumore]"); if (m) { S.more[m.dataset.fumore] = (S.more[m.dataset.fumore] || PAGE) + PAGE; var l2 = el.querySelector("#fuL"); if (l2) l2.innerHTML = boxList(); return; }
        var g = t.closest("[data-fuorg]"); if (g) { var id = g.dataset.fuorg; close(false); setTab("eco"); try { history.replaceState(null, "", "#estructura"); } catch (x) {} if (typeof openSheet === "function") openSheet(id); }
      });
      el.addEventListener("input", function (e) { if (e.target.id === "fuQ") { S.q = e.target.value; S.more = {}; var l = el.querySelector("#fuL"); if (l) l.innerHTML = boxList(); } });
      el.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); close(true); } });
    }
    // id = producto (o null para la caja); node = filtra la caja por entidad; cite = {p, t, f} desde una gráfica
    // hl = {ids: [...]} o {url}: lo que se resalta al llegar (ver hlRun)
    function open(id, node, fromHash, cite, cita, hl, db) {
      ensureEl();
      var prev = S;
      S = { db: db || null, id: id || null, node: node || null, cita: cita || null, f: node ? "arch" : "all", q: "", more: {}, cite: cite || null, err: false, hl: hl || (cite || (cita && !id) ? {} : null), url: hl && hl.url || null };
      if (!fromHash) { try { history.pushState({ fu: 1 }, "", hashOf()); } catch (x) {} }
      el.hidden = false; document.documentElement.classList.add("sen-lock");
      render();
      var my = S;
      load().then(function () { if (S === my) render(); }, function () { if (S === my) { my.err = true; render(); } });
      var sb = el.querySelector(".sen-b"); if (sb) sb.scrollTop = 0;
      var bk = el.querySelector("[data-fux]"); if (bk && !prev) bk.focus({ preventScroll: true });
      if (!prev) FX.open(el);
      return true;
    }
    function close(user) {
      if (!el || el.hidden) return;
      FX.close(el);
      dbPark(); el.hidden = true; el.innerHTML = ""; S = null;
      if (!document.querySelector(".sen:not(.fu):not([hidden])")) document.documentElement.classList.remove("sen-lock");
      if (!user || !/^#estructura\/fuentes/.test(location.hash)) return;
      if (history.state && history.state.fu) { history.back(); return; }
      try { history.replaceState(null, "", "#estructura"); } catch (x) {}
    }
    function fromHash() {
      var mm = /^#estructura\/fuentes(?:\/([^?]+))?(?:\?(.*))?$/.exec(location.hash);
      if (!mm) { if (S) close(false); return false; }
      var Q = {}; (mm[2] || "").split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) Q[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); });
      var id = mm[1] ? decodeURIComponent(mm[1]) : null, db = id && /^bd\//.test(id) ? id.slice(3) : null;
      if (db) { if (DBS.indexOf(db) < 0) db = null; id = null; if (!S || S.db !== db) { if (S) { S.db = db; S.id = null; render(); } else open(null, null, true, null, null, null, db); } return true; }
      var cite = Q.p || Q.t || Q.f ? { p: Q.p, t: Q.t, f: Q.f } : null;
      if (!S || S.db || S.id !== id || S.node !== (Q.entidad || null) || S.cita !== (Q.cita || null)) open(id, Q.entidad || null, true, cite, Q.cita || null);
      return true;
    }
    window.addEventListener("hashchange", fromHash);
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { Object.keys(JDB).forEach(function (k) { JDB[k].api.relabel(); }); render(); document.querySelectorAll(".ofu[data-done]").forEach(function (e) { if (R) e.innerHTML = panelHtml(e.dataset.fu); }); }, 0); });
    // Desde la ficha de una entidad (o cualquier enlace «Fuente» de una gráfica: data-fuo="<producto>")
    document.addEventListener("click", function (e) {
      if (!e.target.closest || (el && el.contains(e.target))) return;
      var v = e.target.closest("[data-fuv]"); if (v) { e.preventDefault(); e.stopPropagation(); view(v.dataset.fuv, v); return; }
      var o = e.target.closest("[data-fuo]"), b = e.target.closest("[data-fubox]");
      if (o) { e.preventDefault(); e.stopPropagation(); open(o.dataset.fuo, null, false, o.dataset.fup || o.dataset.fut || o.dataset.fuf ? { p: o.dataset.fup, t: o.dataset.fut, f: o.dataset.fuf } : null, null, { url: o.dataset.fuu || null }); }
      else if (b) { e.preventDefault(); e.stopPropagation(); open(null, b.dataset.fubox || null, false, null, b.dataset.fucita || null, { ids: (b.dataset.fuhl || "").split(",").filter(Boolean) }); }
    }, true);
    // Todos los informes del repertorio (para la búsqueda del encabezado)
    function lista() { return load().then(function (r) { return r.list; }); }
    function openDb(k) { return open(null, null, false, null, null, null, k); }
    return { openDb: openDb, slot: slot, fill: fill, open: open, close: close, fromHash: fromHash, estado: estado, lista: lista };
  })();
