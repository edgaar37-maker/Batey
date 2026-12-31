  // ----- Repertorio de fuentes (Estructura): de dónde sale cada dato, por la entidad que lo PRODUCE -----
  // En la ficha de cada entidad del organigrama: sus productos actuales (en el calendario oficial del
  // Instituto o con una frecuencia fija y datos de 2016 en adelante) con un color de estado y la fecha
  // del próximo informe; los atrasados, plegados. Lo demás va a la pantalla «Fuentes» (#estructura/fuentes),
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
      fuTitle: "Caja de fuentes", fuBoxIntro: "Todas las fuentes de Borinquen en un solo lugar: el inventario del Instituto de Estadísticas y cada documento, página o noticia que cita la app, agrupados por la entidad que los produce. Lo actual también aparece en la ficha de su entidad en Estructura.", fuCited: "Citadas en la app", fuIntl: "Organismos internacionales y academia", fuMedia: "Medios de comunicación", fuOther: "Otras fuentes", fuCitedFilter: "Fuentes de {l}", fuStepDoc: "Fuente", fuLinkNews: "Solo enlace: es una noticia y no se copia, por derechos de autor. Se guarda la dirección y el título.", fuLinkWeb: "Solo enlace: es una página web que puede cambiar. Se guarda la dirección y el título.", fuCopyPend: "La copia de este documento se guardará en la próxima revisión.", "cit_estructura/organigrama": "Organigrama", "cit_estructura/gabinete": "Gabinete", "cit_estructura/cronologia": "Economía", cit_estructura: "Estructura", "cit_gobierno/leyes": "Leyes", "cit_gobierno/votaciones": "Votaciones", "cit_gobierno/ordenes": "Órdenes ejecutivas", "cit_gobierno/legisladores": "Legisladores", "cit_gobierno/gobernantes": "Gobernantes", "cit_gobierno/comisionados": "Comisionados residentes", "cit_gobierno/alcaldias": "Alcaldías", "cit_gobierno/reglamentos": "Reglamentos", "cit_gobierno/auditorias": "Auditorías del Contralor", "cit_estructura/jsf": "Junta de Supervisión Fiscal", cit_gobierno: "Gobierno",
      fuQ: "Buscar informe o entidad", fuAll: "Todo", fuNow: "En Estructura", fuArch: "Archivo", fuNoAg: "Sin entidad identificada", fuNoAgNote: "El sitio del Instituto no dice quién produjo estos documentos (casi todos son de su biblioteca virtual). Una propuesta solo se aplica cuando el dueño de Borinquen la revisa.",
      fuProp: "Propuesta por revisar: {a}", fuFed: "Agencias federales", fuMun: "Municipios y entidades municipales", fuPriv: "Entidades privadas", fuPR: "Gobierno de Puerto Rico", fuNoHits: "Nada coincide con la búsqueda.", fuMore: "Ver {n} más",
      fuBack: "Volver", fuEyebrow: "Repertorio de fuentes", fuStepAg: "Entidad", fuStepPr: "Informe", fuStepFi: "Archivos", fuStepCal: "Calendario oficial 2026", fuStepCite: "Lo que usa esta gráfica",
     fuRel_adscrita: "Es parte de {n}.", fuRel_sucesora: "Ya no existe; sus funciones pasaron a {n}.", fuFreq: "Frecuencia", fuFreqCal: "{f} (según el calendario oficial; el sitio no la indica)",
      fuCat: "Tema", fuLastL: "Último periodo con datos", fuUpl: "Último archivo subido al sitio", fuFiles: "Archivos en el sitio del Instituto", fuCopy: "Copia en Borinquen",
      fuCopyNone: "Pendiente: la copia exacta de cada archivo (con su huella digital) se guarda en la próxima fase, para no depender del sitio del gobierno.", fuOrig: "Ver original", fuExt: "Enlaces externos del producto",
      fuCalPast: "ya pasó", fuCalNone: "Este producto no está en el calendario oficial de 2026.", fuLaw: "Ley que lo exige", fuLawNone: "No hay una ley confirmada que exija este informe.",
      fuSrc: "Fuente de este registro", fuPeriod: "Periodo", fuHist: "Fecha en el historial", fuPage: "Página", fuTable: "Tabla o gráfica", fuDate: "Fecha del dato", fuNotFound: "Ese informe no está en el repertorio.", fuCopied: "Copia guardada el {d} · huella {h}…", fuDl: "Descargar", fuQtr: "trimestre {q} de {y}", fuAllAg: "Ver todas las entidades", fuFilesMore: "Y {n} archivos anteriores, también copiados.", fuCalPastN: "Fechas ya pasadas ({n})", fuWeek: "semana {w} de {y}" });
    Object.assign(UI.en, { fuH: "Reports", fuIntro: "Reports and data this entity produces, according to the Statistics Institute inventory (which publishes them). Tap one to see where it comes from.", fuLoading: "Loading sources…", fuFilesLoading: "Loading copied files…", orgSrcAll: "Sources for this page", fuEntSub: "Reports from each agency, with an exact copy of every file and the date of the next report.", fuEntBtn: "Data sources", fuFilesFail: "The copied files could not be loaded.", fuFail: "The sources could not be loaded.",
      fuNone: "The Statistics Institute inventory lists no current reports from this entity.", fuLate: "Behind schedule ({n})", fuBoxBtn: "Sources", fuBoxAll: "Sources", fuSee: "See the sources", fuSee1: "See the source", fuSeeN: "See the {n} sources", fuThisData: "Sources for this item", fuView: "View", fuFilesShow: "Show {n} more", fuListDot: "Recurring reports: {n}. Status: {s}", fuSrcB: "Source", fuSrcT: "Earlier versions and provenance in the source directory", fuViewT: "View the latest report",
      fuNext: "Next report: {d}", fuNextP: "Next report: {d} (covers {p})", fuLast: "Latest data: {p}", fuEvery: "expected {f}", fuNoData: "No data on the Institute's site", fuNoCal: "The 2027 calendar is not published yet",
      fuBy: "Produced by {a}", fuPubInst: "published by the Statistics Institute",
      f_Diario: "daily", f_Semanal: "weekly", f_Quincenal: "every two weeks", f_Mensual: "monthly", f_Trimestre: "quarterly", f_Anual: "yearly", "f_Cada 5 Años": "every five years", f_Decenal: "every ten years",
      fu_verde: "Up to date", fu_amarillo: "Behind schedule", fu_rojo: "Behind schedule and required by law", fu_gris: "Discontinued according to the Institute", fu_null: "Not assessed",
      fuWhy_calendario: "The official calendar promised {p} for {d}, and the latest data on the site is from {u}.", fuWhy_frecuencia: "The latest data is from {u} and it is published {f}.", "fuWhy_al-dia": "The latest data ({u}) arrived within its frequency.",
      fuWhy_descontinuado: "The Institute marks it as discontinued.", "fuWhy_sin-dato": "The Institute's site has no data period for this product.", "fuWhy_sin-frecuencia": "The site gives no fixed frequency.",
      fuRule: "How the color is decided", fuRuleTxt: "Green: the latest data arrived within its frequency plus a margin (monthly: 4 months; quarterly: 9½ months; yearly: 3 years), and nothing the official calendar promised is missing. Yellow: behind schedule by that rule or by a past date in the official calendar. Red: behind schedule and a law requires it (only with the law confirmed in its text). Gray: the Institute marks it as discontinued. We never call something discontinued on our own.",
      fuTitle: "Source box", fuBoxIntro: "Every Borinquen source in one place: the Statistics Institute inventory and every document, page or news story the app cites, grouped by the entity that produces it. Current items also appear on their entity's page in Structure.", fuCited: "Cited in the app", fuIntl: "International organizations and academia", fuMedia: "News media", fuOther: "Other sources", fuCitedFilter: "Sources for {l}", fuStepDoc: "Source", fuLinkNews: "Link only: it is a news story and is not copied, for copyright reasons. The address and title are kept.", fuLinkWeb: "Link only: it is a web page that may change. The address and title are kept.", fuCopyPend: "A copy of this document will be saved on the next review.", "cit_estructura/organigrama": "Organization chart", "cit_estructura/gabinete": "Cabinet", "cit_estructura/cronologia": "Economy", cit_estructura: "Structure", "cit_gobierno/leyes": "Laws", "cit_gobierno/votaciones": "Votes", "cit_gobierno/ordenes": "Executive orders", "cit_gobierno/legisladores": "Legislators", "cit_gobierno/gobernantes": "Governors", "cit_gobierno/comisionados": "Resident commissioners", "cit_gobierno/alcaldias": "Mayors", "cit_gobierno/reglamentos": "Regulations", "cit_gobierno/auditorias": "Comptroller audits", "cit_estructura/jsf": "Financial Oversight Board", cit_gobierno: "Government",
      fuQ: "Search report or entity", fuAll: "All", fuNow: "In Structure", fuArch: "Archive", fuNoAg: "No entity identified", fuNoAgNote: "The Institute's site does not say who produced these documents (most are from its virtual library). A proposal only applies after Borinquen's owner reviews it.",
      fuProp: "Proposal to review: {a}", fuFed: "Federal agencies", fuMun: "Municipalities and municipal entities", fuPriv: "Private entities", fuPR: "Government of Puerto Rico", fuNoHits: "Nothing matches the search.", fuMore: "Show {n} more",
      fuBack: "Back", fuEyebrow: "Source directory", fuStepAg: "Entity", fuStepPr: "Report", fuStepFi: "Files", fuStepCal: "Official 2026 calendar", fuStepCite: "What this chart uses",
     fuRel_adscrita: "It is part of {n}.", fuRel_sucesora: "It no longer exists; its functions moved to {n}.", fuFreq: "Frequency", fuFreqCal: "{f} (per the official calendar; the site does not say)",
      fuCat: "Topic", fuLastL: "Latest period with data", fuUpl: "Latest file uploaded to the site", fuFiles: "Files on the Institute's site", fuCopy: "Copy in Borinquen",
      fuCopyNone: "Pending: an exact copy of each file (with its digital fingerprint) is saved in the next phase, so we do not depend on the government site.", fuOrig: "View original", fuExt: "External links for this product",
      fuCalPast: "past", fuCalNone: "This product is not in the official 2026 calendar.", fuLaw: "Law that requires it", fuLawNone: "No confirmed law requires this report.",
      fuSrc: "Source of this record", fuPeriod: "Period", fuHist: "Date in the site history", fuPage: "Page", fuTable: "Table or chart", fuDate: "Data date", fuNotFound: "That report is not in the directory.", fuCopied: "Copy saved {d} · fingerprint {h}…", fuDl: "Download", fuQtr: "Q{q} {y}", fuAllAg: "Show all entities", fuFilesMore: "And {n} earlier files, also copied.", fuCalPastN: "Past dates ({n})", fuWeek: "week {w} of {y}" });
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
    Object.assign(UI.es, { fuHome: "Fuentes", fuAllSrc: "Ver todas las fuentes", fuQA: "Buscar en todas las fuentes", fuPick: "Escoja una entidad para ver lo que produce.", fuPickQ: "Escoja un resultado para verlo aquí.", fuEnt1: "1 entidad", fuEnt: "{n} entidades", fuAlpha: "Ver las {n} entidades",
      fuG_leg: "Rama Legislativa", fuG_exe: "Rama Ejecutiva", fuG_jud: "Rama Judicial", fuG_jsf: "Junta de Supervisión Fiscal", fuG_fed: "Gobierno federal", fuG_mun: "Municipios", fuG_otras: "Prensa y otras", fuG_sin: "Sin entidad identificada",
      fuTl: "Tema", fuT_all: "Todos los temas", fuTg_gob: "Gobierno", fuTg_inf: "Informes y datos", fuOl: "Orden", fuO_n: "Más fuentes", fuO_az: "Alfabético", fuT_leyes: "Leyes", fuT_votos: "Votos", fuT_ordenes: "Órdenes y nombramientos", fuT_reglas: "Reglamentos y auditorías", fuT_func: "Funcionarios y elecciones", fuT_crono: "Cronología",
      "fuT_Economía y Finanzas": "Economía", fuT_Salud: "Salud",
      fuS_ok: "Al día", fuS_late: "Atrasados", fuS_arch: "Archivo", fuS_col: "Documentos", fuS_med: "Medidas: su página en SUTRA", fuS_cit: "Citadas en la app",
      fuU_src: "{n} fuentes", fuU_src1: "1 fuente", fuU_doc: "{n} documentos", fuU_doc1: "1 documento", fuU_leyes: "{n} leyes", fuU_med: "{n} medidas", fuU_votos: "{n} votaciones finales", fuU_ord: "{n} órdenes ejecutivas", fuU_nom: "{n} documentos de nombramientos", fuU_veto: "{n} vetos", fuU_reg: "{n} reglamentos", fuU_aud: "{n} informes de auditoría",
      fuDocs: "Documentos", fuNewest: "Más reciente", fuAdded: "Último archivo añadido", fuAbout: "Sobre este informe", fuSrchEnt: "Entidades", fuSrchLoad: "Buscando en leyes, órdenes, reglamentos e informes…", fuSrchFail: "Algunas listas no respondieron; los resultados pueden estar incompletos.", fuSrch50: "Se muestran 50 de {n}. Añada otra palabra para acercarse.", fuLaw1: "Ley {n}", fuRegN: "Reglamento {n}", fuNoDoc: "Este documento no tiene copia en Borinquen; se abre en su página oficial.", fuFold: "Colapsar {n}", fuWhere: "Dónde está", fuExit: "Volver" });
    Object.assign(UI.en, { fuHome: "Sources", fuAllSrc: "See all sources", fuQA: "Search all sources", fuPick: "Pick an entity to see what it produces.", fuPickQ: "Pick a result to see it here.", fuEnt1: "1 entity", fuEnt: "{n} entities", fuAlpha: "Show all {n} entities",
      fuG_leg: "Legislative Branch", fuG_exe: "Executive Branch", fuG_jud: "Judicial Branch", fuG_jsf: "Financial Oversight Board", fuG_fed: "Federal government", fuG_mun: "Municipalities", fuG_otras: "Press and others", fuG_sin: "No entity identified",
      fuTl: "Topic", fuT_all: "All topics", fuTg_gob: "Government", fuTg_inf: "Reports and data", fuOl: "Order", fuO_n: "Most sources", fuO_az: "Alphabetical", fuT_leyes: "Laws", fuT_votos: "Votes", fuT_ordenes: "Orders and appointments", fuT_reglas: "Regulations and audits", fuT_func: "Officials and elections", fuT_crono: "Timeline",
      "fuT_Economía y Finanzas": "Economy", fuT_Salud: "Health", "fuT_Violencia y Justicia": "Violence and Justice", "fuT_Demografía y Población": "Demographics", "fuT_Educación": "Education", "fuT_Ambiente y Energía": "Environment and Energy", fuT_Trabajo: "Labor", fuT_Otros: "Other", "fuT_Transportación": "Transportation", "fuT_Protección Social": "Social Protection", "fuT_Turismo y Cultura": "Tourism and Culture", "fuT_Tecnología y Telecomunicaciones": "Technology and Telecom", fuT_Agricultura: "Agriculture", "fuT_Vivienda y Construcción": "Housing and Construction", "fuT_Geografía": "Geography",
      fuS_ok: "Up to date", fuS_late: "Behind schedule", fuS_arch: "Archive", fuS_col: "Documents", fuS_med: "Bills: their page in SUTRA", fuS_cit: "Cited in the app",
      fuU_src: "{n} sources", fuU_src1: "1 source", fuU_doc: "{n} documents", fuU_doc1: "1 document", fuU_leyes: "{n} laws", fuU_med: "{n} bills", fuU_votos: "{n} final votes", fuU_ord: "{n} executive orders", fuU_nom: "{n} appointment documents", fuU_veto: "{n} vetoes", fuU_reg: "{n} regulations", fuU_aud: "{n} audit reports",
      fuDocs: "Documents", fuNewest: "Most recent", fuAdded: "Latest file added", fuAbout: "About this report", fuSrchEnt: "Entities", fuSrchLoad: "Searching laws, orders, regulations and reports…", fuSrchFail: "Some lists did not respond; results may be incomplete.", fuSrch50: "Showing 50 of {n}. Add another word to narrow it down.", fuLaw1: "Law {n}", fuRegN: "Regulation {n}", fuNoDoc: "This document has no copy in Borinquen; it opens on its official page.", fuFold: "Collapse {n}", fuWhere: "Where you are", fuExit: "Back" });
    var DBS = ["reglamentos", "auditorias", "jsf-biblioteca", "jsf-presupuesto", "jsf-contratos", "jsf-leyes"], DBN = { reglamentos: "regentry", auditorias: "audentry" }, JDB = {};
    function dbAg(k) { return tt("fuDbA_" + (/^jsf-/.test(k) ? "jsf" : k)); }
    // Cada base va dentro de la entidad que la produce (pantalla «Fuentes», 29 dic. 2026)
    var DBE = { reglamentos: "estado", auditorias: "contr" }, DBU = { reglamentos: "fuU_reg", auditorias: "fuU_aud" };
    function dbEnt(k) { return DBE[k] || "jsf"; }
    // Las secciones de REGL y AUD (y el buscador de cada lista de la Junta) se crean una vez y se mueven: así no pierden lo buscado
    function dbNode(k) {
      if (DBN[k]) { (k === "reglamentos" ? REGL : AUD).start(); return document.getElementById(DBN[k]); }
      if (!JDB[k] && typeof JSF !== "undefined") { var d = document.createElement("div"); d.className = "lawentry fudb"; JDB[k] = { el: d, api: JSF.mount(d, k.slice(4)) }; }
      return JDB[k] && JDB[k].el;
    }
    function dbPark(root) {
      var h = document.getElementById("fuDbHold"); if (!h || !root) return;
      Array.prototype.forEach.call(root.querySelectorAll(".fu-dbm > *"), function (n) { h.appendChild(n); });
    }
    function dbMount() {
      Array.prototype.forEach.call(el.querySelectorAll(".fu-dbm:empty"), function (m) { var n = dbNode(m.dataset.db); if (n) m.appendChild(n); });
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
      var link = function (p) { p.rel = []; p.files = []; p.filesOk = !!D0.files; p.ag = p.agency_id ? A[p.agency_id] : null; p.prop = p.proposed_agency_id ? A[p.proposed_agency_id] : null; P[p.id] = p; };
      D0.products.forEach(link);
      D0.releases.forEach(function (r) { if (P[r.product_id]) P[r.product_id].rel.push(r); });
      (D0.files || []).forEach(function (f) { if (P[f.product_id]) P[f.product_id].files.push(f); });
      D0.products.forEach(function (p) {
        p.rel.sort(function (a, b) { return a.scheduled_on < b.scheduled_on ? -1 : 1; });
        p.st = estado(p); if (p.filesOk) p.files = ordFiles(p.files);
        var n = p.ag && p.ag.org_node; if (!n) return;
        if (p.placement === "structure") (byNode[n] = byNode[n] || []).push(p); else (boxByNode[n] = boxByNode[n] || []).push(p);
      });
      return { A: A, P: P, list: D0.products, byNode: byNode, boxByNode: boxByNode, from: D0.from, medN: D0.medN || 0,
        // Las medidas de SUTRA llegan después (med): no llevan calendario ni estatus
        add: function (L) { this.medN = 0; this.list = this.list.concat(L.filter(function (p) { return !P[p.id]; }).map(function (p) { link(p); p.st = estado(p); var n = p.ag && p.ag.org_node; if (n) (boxByNode[n] = boxByNode[n] || []).push(p); return p; })); } };
    }
    function load() {
      if (!RP) RP = (window.BateySupabase && BateySupabase.repertorio ? BateySupabase.repertorio() : Promise.reject(new Error("sin datos"))).then(function (D0) { R = index(D0); return R; }, function (e) { RP = null; throw e; });
      return RP;
    }
    // Las páginas de medidas en SUTRA (R.medN, la mayoría de las fuentes) no se bajan hasta que hacen falta (29 dic. 2026):
    // al abrir su sección, buscar, llegar a una fuente que no está entre las demás o filtrar por una sección que puede citarlas
    var MP = null;
    function med() {
      if (!R.medN) return Promise.resolve(R);
      if (!MP) MP = BateySupabase.repMedidas().then(function (L) { R.add(L); return R; }).catch(function (e) { MP = null; throw e; });
      return MP;
    }
    function medWait() {
      if (!R || !R.medN || !S || S.db) return false;
      if (S.id) return !R.P[S.id];
      if (S.ag) return false;
      if (S.node) return !!R.A.osl && R.A.osl.org_node === S.node;
      return citaToks().some(function (c) { return !R.P[c]; });
    }
    // Cuántas medidas faltan por bajar en la lista que se ve (todas son del tema «Leyes»)
    function medLeft(id) { return id === "osl" && !filtered() && (H.tema === "all" || H.tema === "leyes") ? R.medN : 0; }
    function freqTxt(f) { return UI[lang]["f_" + f] ? tt("f_" + f) : ""; }
    function next(p) { var t = today(); for (var i = 0; i < p.rel.length; i++) if (p.rel[i].scheduled_on >= t) return p.rel[i]; return null; }
    function dot(c) { return '<i class="fu-dot fu-' + (c || "na") + '" title="' + esc(tt("fu_" + c)) + '"></i>'; }
    // ?cita= admite varias secciones o ids de fuentes separados por coma
    function citaToks() { return String(S.cita || "").split(",").filter(Boolean); }
    function citaHit(p) { return citaToks().some(function (c) { return c === p.id || (p.cited_in || []).some(function (x) { return x === c || x.indexOf(c + "/") === 0; }); }); }
    function citaTitle() { var T = citaToks(); if (T.some(function (c) { return R && R.P[c]; })) return tt("fuThisData"); return tt("fuCitedFilter", { l: T.map(citTxt).join(lang === "es" ? " y " : " and ") }); }
    function citTxt(c) { return UI[lang]["cit_" + c] ? tt("cit_" + c) : c; }
    function lineTxt(p) {
      if (p.origin === "citada") return "";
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
    // Un archivo sin fecha que llegó después que el fechado más reciente va primero (si no, quedaría al final y
    // se llamaría «más reciente» a uno anterior): se rotula por lo que consta, «Último archivo añadido»
    function ordFiles(fs) {
      var d = fs.filter(function (f) { return f.period_end; })[0]; if (!d || !d.copied_at) return fs;
      var up = fs.filter(function (f) { return !f.period_end && f.copied_at && f.copied_at.slice(0, 10) > d.copied_at.slice(0, 10); });
      if (!up.length) return fs;
      up.sort(function (a, b) { return b.copied_at.slice(0, 10).localeCompare(a.copied_at.slice(0, 10)) || (b.file_name || "").localeCompare(a.file_name || "", "es", { numeric: true }); });
      return up.concat(fs.filter(function (f) { return up.indexOf(f) < 0; }));
    }
    function filesOf(p) {
      if (p.filesOk) return Promise.resolve(p.files);
      if (!p.filesP) p.filesP = BateySupabase.repFiles(p.id).then(function (f) { p.files = ordFiles(f); p.filesOk = true; return p.files; }, function (e) { p.filesP = null; throw e; });
      return p.filesP;
    }
    function view(id, btn) {
      var p = R && R.P[id]; if (!p) { open(id, null, false); return; }
      if (btn) btn.setAttribute("aria-busy", "true");
      filesOf(p).then(function (fs) {
        if (btn) btn.removeAttribute("aria-busy");
        var top = fs.filter(function (f) { return f.storage_path; }), fd = top.filter(function (x) { return x.period_end; })[0], per = fd ? fd.period_end : null;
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

    // ---------- La página «Fuentes» y la ficha de cada producto ----------
    function N(n) { return n.toLocaleString("es-PR"); }
    // ---------- Pantalla «Fuentes» (escogida por el dueño el 29 dic. 2026): quién produjo la fuente → informe → documento ----------
    // Las entidades van por rama, como la Lista de Estructura; arriba, un buscador de todo y filtros por tema.
    // Todo se abre en la misma página, debajo de su fila (pedido del dueño, 29 dic. 2026): rama → entidad → informe o base de
    // datos → documento. Lo abierto se queda abierto; el hilo de la izquierda (.fu-th) colapsa esa rama y la barra de arriba
    // (.fu-loc) dice dónde se está. H.on = lo abierto, por la ruta de cada fila: «e/salud>p/<informe>».
    function newH() { return { q: "", tema: "all", ord: "n", on: { "g/leg": 1 }, all: {}, more: {}, det: {} }; }
    var H = newH(), HB = null, HS = {}, BASES = {}, BNP = null, QS = { q: "", L: {}, err: false, busy: 0 }, QT = null, HITS = [], FEW = 8, SECN = 6, FILEN = 6;
    var GR = ["leg", "exe", "jud", "jsf", "fed", "mun", "otras", "sin"], TGOB = ["leyes", "votos", "ordenes", "reglas", "func", "crono"];
    var esMed = function (p) { return p.agency_id === "osl" && /sutra\.oslpr\.org\/medidas\/\d+/.test(p.url || ""); };
    var esCol = function (p) { return p.category === "Documento de la app"; };
    function branch(a) {
      if (!a) return "sin";
      if (a.id === "jsf") return "jsf";
      if (a.kind === "pr") { if (a.org_node === "sup") return "jud"; var O = orgNodes(), n = O[a.org_node]; if (n && n.par) n = O[n.par] || n; return n && (n.sec === "leg" || n.sec === "jud") ? n.sec : "exe"; }
      return a.kind === "federal" ? "fed" : a.kind === "municipal" ? "mun" : "otras";
    }
    // Temas de una fuente: el del inventario del Instituto o, si la cita la app, el de las pantallas donde se cita
    function temas(p) {
      if (p.temas) return p.temas;
      var c = (p.cited_in || []).join(" "), T = [];
      if (p.origin !== "citada") T.push(p.category || "Otros");
      else if (esMed(p) || /gobierno\/leyes/.test(c) || /^(leyes-|vetos-|medidas-)/.test(p.id)) T.push("leyes");
      else {
        if (/^nombramientos-|^ordenes-/.test(p.id) || /gobierno\/ordenes/.test(c)) T.push("ordenes");
        if (/gobierno\/(votaciones|eventos)/.test(c)) T.push("votos");
        if (/gobierno\/(reglamentos|auditorias)/.test(c)) T.push("reglas");
        if (/estructura\/jsf/.test(c)) T.push("Economía y Finanzas");
        if (/estructura\/cronologia/.test(c)) T.push("crono");
        if (!T.length) T.push("func");
      }
      return (p.temas = T);
    }
    function dbTema(k) { return k === "reglamentos" || k === "auditorias" ? "reglas" : k === "jsf-leyes" ? "leyes" : "Economía y Finanzas"; }
    function temaTxt(t) { return UI[lang]["fuT_" + t] ? tt("fuT_" + t) : t; }
    // Lo que pide un ⓘ (?cita=) o una entidad del organigrama (?entidad=) se ve en la misma lista, filtrada (pedido del dueño, 29 dic. 2026)
    function filtered() { return !!(S && (S.cita || S.node)); }
    function inTema(p) { return (H.tema === "all" || temas(p).indexOf(H.tema) >= 0) && (!filtered() || (S.node ? !!p.ag && p.ag.org_node === S.node : citaHit(p))); }
    function agName(id) { return id === "sin" ? tt("fuG_sin") : id === "jsf" ? tt("fuG_jsf") : R && R.A[id] ? R.A[id].name : tt("fuBack"); }
    function n1(k, n) { return tt(n === 1 && UI[lang][k + "1"] ? k + "1" : k, { n: N(n) }); }
    function agList(id) { return R.list.filter(function (p) { return (p.agency_id || "sin") === id && inTema(p); }); }
    function agDbs(id) { return DBS.filter(function (k) { return dbEnt(k) === id && (H.tema === "all" || dbTema(k) === H.tema); }); }
    // Lo que tiene una entidad, en pocas palabras, y su peso (para poner primero las que más tienen)
    function resumen(e) {
      var U = [], w = 0, rest = 0, C = {}, known = 0;
      e.db.forEach(function (k) { if (BASES[k] == null) return; known++; if (DBU[k]) U.push(n1(DBU[k], BASES[k])); else C.fuU_doc = (C.fuU_doc || 0) + BASES[k]; w += BASES[k]; });
      e.l.forEach(function (p) {
        var k = esMed(p) ? "fuU_med" : !esCol(p) ? null : /^leyes-/.test(p.id) ? "fuU_leyes" : /^votaciones-/.test(p.id) ? "fuU_votos" : /^ordenes-/.test(p.id) ? "fuU_ord" : /^nombramientos-/.test(p.id) ? "fuU_nom" : /^vetos-/.test(p.id) ? "fuU_veto" : null;
        if (k) C[k] = (C[k] || 0) + (k === "fuU_med" ? 1 : p.files_on_site || 0); else rest++;
      });
      if (medLeft(e.id)) C.fuU_med = (C.fuU_med || 0) + medLeft(e.id);
      ["fuU_leyes", "fuU_ord", "fuU_votos", "fuU_med", "fuU_nom", "fuU_veto", "fuU_doc"].forEach(function (k) { if (C[k]) { U.push(n1(k, C[k])); w += C[k]; } });
      if (rest) U.push(n1("fuU_src", rest));
      if (e.db.length && !known && !U.length) U.push(e.db.map(function (k) { return tt("fuDb_" + k); }).join(" · "));
      return { t: U.slice(0, 3).join(" · "), w: w + rest + (e.db.length && !known ? 1e3 : 0) };
    }
    function tree() {
      var E = {}, G = {};
      function ent(id) { return E[id] = E[id] || { id: id, a: R.A[id] || null, l: [], db: [] }; }
      R.list.forEach(function (p) { if (inTema(p)) ent(p.agency_id || "sin").l.push(p); });
      if (medLeft("osl")) ent("osl");
      if (!filtered()) DBS.forEach(function (k) { if (H.tema === "all" || dbTema(k) === H.tema) ent(dbEnt(k)).db.push(k); });
      Object.keys(E).forEach(function (id) { var e = E[id], g = id === "jsf" ? "jsf" : branch(e.a); e.r = resumen(e); (G[g] = G[g] || []).push(e); });
      return G;
    }
    // Cada rama lleva el color que tiene en Estructura (pedido del dueño, 29 dic. 2026); lo demás no es una rama y va sin color
    var GC = { leg: "c-leg", exe: "c-gob", jud: "c-jud" };
    // Lo que está abierto debajo de una fila, con su hilo: tocarlo la colapsa
    function on(k) { return H.on[k] == null ? filtered() && /^e\/[^>]*$/.test(k) : !!H.on[k]; }
    function inHtml(k, name, body) { return '<div class="fu-in" data-k="' + esc(k) + '"><button type="button" class="fu-th" data-futh aria-label="' + esc(tt("fuFold", { n: name })) + '" title="' + esc(tt("fuFold", { n: name })) + '"></button><div class="fu-inb">' + body + '</div></div>'; }
    function entHtml(e, k) {
      if (!filtered()) return agHtml(e.id, k);
      // Las fuentes pedidas por su nombre (las que se resaltan) van primero
      var ids = citaToks().concat(S.hl && S.hl.ids || S.ids || []), hot = function (p) { return ids.indexOf(p.id) >= 0 ? 0 : 1; }, l = agList(e.id).sort(function (a, b) { return hot(a) - hot(b) || sortP(a, b); }), nh = l.filter(function (p) { return !hot(p); }).length;
      return listHtml(k + ">c", l, Math.max(SECN, nh), k);
    }
    // En computadora, dos columnas (pedido del dueño, 29 dic. 2026): las ramas y sus entidades se quedan a la izquierda y lo
    // escogido (H.sel) sigue a la derecha. Una fila «de entrada» es la que en el teléfono abre debajo y aquí abre a la derecha.
    var MQ = window.matchMedia("(min-width: 960px)");
    MQ.addEventListener("change", function () { if (S && el) render(); });
    function rootOf(k) { return k.charAt(0) === "h" ? k : /^(?:q>|q\/a\/[^>]+>)?[^>]+/.exec(k)[0]; }
    function side(k) { return MQ.matches && rootOf(k) === k; }
    function isUp(k) { return side(k) ? H.sel === k : on(k); }
    // Lo que va a la derecha: lo escogido o, en una lista filtrada, todas sus entidades
    function paneHtml() {
      var K = [];
      if (filtered()) { var G = tree(); GR.forEach(function (g) { (G[g] || []).slice().sort(byW).forEach(function (e) { K.push("e/" + e.id); }); }); }
      else { if (!H.sel) Object.keys(H.on).forEach(function (k) { if (H.on[k] && /^e\/[^>]*$/.test(k)) H.sel = k; }); if (H.sel) K = [H.sel]; }
      return K.map(function (k) {
        var b = bodyOf(k), t = k.split(">").pop(), id = t.slice(2), g = t.charAt(0) === "e" && R.A[id] ? branch(R.A[id]) : null, p = t.charAt(0) === "p" && R.P[id];
        if (!b) return '';
        return '<section class="fu-in fu-rp ' + (GC[g] || "fu-bn") + '" data-k="' + esc(k) + '"><header class="fu-rh">' + (GC[g] ? '<span class="fu-rb">' + esc(tt("fuG_" + g)) + '</span>' : p ? '<small>' + esc(agName(p.agency_id || "sin")) + '</small>' : '') + '<h3>' + esc(nameOf(k)) + '</h3></header><div class="fu-inb">' + b + '</div></section>';
      }).join("") || '<p class="note fu-pick">' + esc(tt(searching() ? "fuPickQ" : "fuPick")) + '</p>';
    }
    // Escoger en la columna izquierda: solo cambia la derecha
    function pick(k) {
      if (!filtered()) { H.sel = k; H.on[k] = 1; }
      Array.prototype.forEach.call(el.querySelectorAll("#fuL2 [data-rk]"), function (b) { b.setAttribute("aria-current", b.dataset.rk === k); });
      cur(k); if (!filtered()) paintR();
      seek(k);
    }
    // Llevar la vista a una fila o, si va a la derecha, al comienzo de esa columna
    function seek(k, now) {
      if (!side(k)) { var b = rowOf(k); if (b) glide(b, now); return; }
      var n = [].filter.call(el.querySelectorAll("#fuRb > .fu-in"), function (x) { return x.dataset.k === k; })[0], l = el.querySelector("#fuL2"), c = rowOf(k);
      if (n && (n.getBoundingClientRect().top < 0 || filtered())) window.scrollTo(0, Math.max(0, n.getBoundingClientRect().top + window.scrollY - 14));
      if (l && c) { var x = c.getBoundingClientRect(), y = l.getBoundingClientRect(); if (x.top < y.top || x.bottom > y.bottom) l.scrollTop += x.top - y.top - y.height / 3; }
    }
    // Cuerpo de lo que abre una fila, por su ruta
    function bodyOf(k) {
      var t = k.split(">").pop(), id = t.slice(2);
      if (t.charAt(0) === "e") return entHtml({ id: id }, k);
      if (t.charAt(0) === "d") return '<div class="fu-dbm" data-db="' + esc(id) + '"></div>';
      if (t.charAt(0) === "h") { var x = HITS.filter(function (y) { return hitK(y) === k; })[0]; return x && !(x.id && R.P[x.id]) ? '<p class="note">' + esc(tt("fuNoDoc")) + '</p>' + (x.u ? '<p class="docb"><a class="btn sm" href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></p>' : '') : x ? fichaHtml(R.P[x.id], k) : ''; }
      return R.P[id] ? fichaHtml(R.P[id], k) : '';
    }
    function nameOf(k) { var t = k.split(">").pop(), id = t.slice(2); return t.charAt(0) === "g" ? tt("fuG_" + id) : t.charAt(0) === "e" ? agName(id) : t.charAt(0) === "d" ? tt("fuDb_" + id) : t.charAt(0) === "h" ? id.split("|")[0] : R.P[id] ? R.P[id].title : id; }
    function opened(k) { return on(k) && !side(k) ? inHtml(k, nameOf(k), bodyOf(k)) : ''; }
    function rk(k) { return ' data-rk="' + esc(k) + (side(k) ? '" aria-current="' + (H.sel === k) + '"' : '" aria-expanded="' + on(k) + '"'); }
    function byAz(a, b) { return agName(a.id).localeCompare(agName(b.id), "es"); }
    function byW(a, b) { return H.ord === "az" ? byAz(a, b) : b.r.w - a.r.w || byAz(a, b); }
    function treeHtml() {
      var G = tree(), K = GR.filter(function (g) { return G[g]; });
      if (!K.length) return '<p class="note">' + esc(tt("fuNoHits")) + '</p>';
      return '<div class="fu-tree">' + K.map(function (g) {
        var L = G[g], name = tt("fuG_" + g), gk = "g/" + g, bx = function (h) { return '<div class="fu-bx ' + (GC[g] || "fu-bn") + '">' + h + '</div>'; };
        // La Junta y lo que no tiene entidad abren su lista directamente
        if (g === "jsf" || g === "sin") return bx('<button type="button" class="fu-gr" data-fuag="' + g + '"' + rk("e/" + g) + '><i aria-hidden="true">&rsaquo;</i><b>' + esc(name) + '</b><small>' + esc(L[0].r.t.split(" · ")[0]) + '</small></button>' + opened("e/" + g));
        var up = H.on[gk] == null ? filtered() || K.length === 1 : !!H.on[gk], s = '<button type="button" class="fu-gr" data-fugr="' + g + '" aria-expanded="' + up + '"><i aria-hidden="true">&rsaquo;</i><b>' + esc(name) + '</b><small>' + esc(filtered() ? n1("fuU_src", L.reduce(function (n, e) { return n + e.l.length; }, 0)) : n1("fuEnt", L.length)) + '</small></button>';
        if (!up) return bx(s);
        var all = H.all[g] || filtered(), V = L.slice().sort(byW);
        if (!all && V.length > FEW + 1) { var W = V.slice(FEW).filter(function (e) { return H.on["e/" + e.id]; }); V = V.slice(0, FEW).concat(W); }
        return bx(s + '<div class="fu-gb"><button type="button" class="fu-th" data-futh="' + g + '" tabindex="-1" aria-label="' + esc(tt("fuFold", { n: name })) + '" title="' + esc(tt("fuFold", { n: name })) + '"></button><ul class="fu-es">' + V.map(function (e) {
          return '<li><button type="button" class="fu-en" data-fuag="' + esc(e.id) + '"' + rk("e/" + e.id) + '><b>' + esc(agName(e.id)) + '</b><small>' + esc(e.r.t) + '</small><i aria-hidden="true">&rsaquo;</i></button>' + opened("e/" + e.id) + '</li>';
        }).join("") + '</ul>' + (!all && L.length > V.length ? '<button type="button" class="fu-mb" data-fuall="' + g + '">' + esc(tt("fuAlpha", { n: N(L.length) })) + '</button>' : '') + '</div>');
      }).join("") + '</div>';
    }
    // Una lista de informes con sus primeras filas; lo que está abierto sale aunque quede más abajo
    function listHtml(key, L, few, ctx) {
      var m = H.more[key] || few; if (L.length === m + 1) m++; // una sola fila más no merece un botón
      var V = L.slice(0, m), X = L.length > m ? L.slice(m).filter(function (p) { return H.on[ctx + ">p/" + p.id]; }) : [];
      return '<div class="fu-ls" data-ls="' + esc(key) + '"><ul class="fu-l">' + V.concat(X).map(function (p) { return prow(p, ctx); }).join("") + '</ul>' + moreHtml(key, L.length, Math.min(m, L.length), PAGE) + '</div>';
    }
    function prow(p, ctx) {
      var n = esCol(p) || p.origin !== "citada" ? p.files_on_site : 0, col = esCol(p), sub = [col ? "" : lineTxt(p), n ? n1("fuU_doc", n) : ""].filter(Boolean).join(" · ");
      return '<li><button type="button" class="fu-row' + (p.st.c && !col ? '' : ' nd') + '" data-fuo="' + esc(p.id) + '"' + rk(ctx + ">p/" + p.id) + '>' + (p.st.c && !col ? dot(p.st.c) : '') + '<span class="fu-t">' + esc(p.title) + '</span>' + (sub ? '<small>' + esc(sub) + '</small>' : '') +
        (p.prop ? '<small class="fu-by">' + esc(tt("fuProp", { a: p.prop.name })) + '</small>' : '') + '<i aria-hidden="true">&rsaquo;</i></button>' + opened(ctx + ">p/" + p.id) + '</li>';
    }
    function moreHtml(k, total, shown, step) { return total > shown ? '<button type="button" class="fu-mb" data-fumr="' + esc(k) + '" data-n="' + (shown + step) + '">' + esc(tt("fuMore", { n: N(Math.min(step, total - shown)) })) + '</button>' : ''; }
    // Una sección de la entidad: abierta con sus primeras filas, o plegada (archivo, medidas)
    function sec(ctx, k, L, fold0, few) {
      if (!L.length) return "";
      var key = ctx + "/" + k, h = esc(tt("fuS_" + k)) + ' · ' + N(L.length), body = listHtml(key, L, few || SECN, ctx);
      var up = H.det[key] == null ? L.some(function (p) { return H.on[ctx + ">p/" + p.id]; }) : H.det[key];
      return fold0 ? '<details class="fu-fold" data-dt="' + esc(key) + '"' + (up ? ' open' : '') + '><summary>' + h + '</summary>' + body + '</details>' : '<section class="fu-sc"><h4>' + h + '</h4>' + body + '</section>';
    }
    // Orden dentro de una entidad. Colecciones: leyes, votaciones, órdenes… y las fotos al final, la más reciente primero;
    // archivo: el dato más reciente primero; citadas: por título. Con «Alfabético», todo por título
    var COLS = ["leyes-", "votaciones-", "ordenes-", "reglamentos-", "contralor-", "medidas-", "informes-", "nombramientos-", "vetos-", "sesiones-", "fotos-"];
    function colN(p) { for (var i = 0; i < COLS.length; i++) if (p.id.indexOf(COLS[i]) === 0) return i; return COLS.length - 1; }
    function byT(a, b) { return a.title.localeCompare(b.title, "es", { numeric: true }); }
    function byCol(a, b) { return H.ord === "az" ? byT(a, b) : colN(a) - colN(b) || (a.id < b.id ? 1 : -1); }
    function byLast(a, b) { return H.ord === "az" ? byT(a, b) : (b.last_period || "").localeCompare(a.last_period || "") || byT(a, b); }
    // Lo que abre una entidad debajo de su fila
    function agHtml(id, k) {
      var a = R.A[id], L = agList(id), D1 = agDbs(id), left = medLeft(id), by = function (f, o) { return L.filter(f).sort(o || (H.ord === "az" ? byT : sortP)); }, all = H.tema === "all";
      if (id !== "sin" && !a) return '<p class="note">' + esc(tt("fuNotFound")) + '</p>';
      var s = '';
      if (id === "sin") s += '<p class="note">' + esc(tt("fuNoAgNote")) + '</p>';
      if (a && a.note) s += '<p class="note">' + esc(a.note) + '</p>';
      if (D1.length) s += '<section class="fu-sc"><h4>' + esc(tt("fuDbH")) + '</h4><ul class="fu-l">' + D1.map(function (d) { return '<li><button type="button" class="fu-row nd" data-fudb="' + d + '"' + rk(k + ">d/" + d) + '><span class="fu-t">' + esc(tt("fuDb_" + d)) + '</span>' + (BASES[d] != null ? '<small>' + esc(n1(DBU[d] || "fuU_doc", BASES[d])) + '</small>' : '') + '<i aria-hidden="true">&rsaquo;</i></button>' + opened(k + ">d/" + d) + '</li>'; }).join("") + '</ul></section>';
      var inst = function (p) { return p.origin !== "citada"; }, cur = function (p) { return inst(p) && p.placement === "structure"; };
      var ok = by(function (p) { return cur(p) && p.st.c === "verde"; }), late = by(function (p) { return cur(p) && (p.st.c === "amarillo" || p.st.c === "rojo"); }), arch = by(function (p) { return inst(p) && ok.indexOf(p) < 0 && late.indexOf(p) < 0; }, byLast), cit = by(function (p) { return !inst(p) && !esCol(p) && !esMed(p); }, byT);
      var col = L.filter(esCol).sort(byCol), meds = L.filter(esMed).sort(byT), alone = !ok.length && !late.length && !D1.length && !col.length;
      s += sec(k, "col", col, false, 12) + sec(k, "ok", ok) + sec(k, "late", late) + sec(k, "arch", arch, all && !alone, 20) + (left ? '<details class="fu-fold" data-fumed data-dt="' + esc(k + "/med") + '"' + (H.det[k + "/med"] ? ' open' : '') + '><summary>' + esc(tt("fuS_med")) + ' · ' + N(left) + '</summary><p class="note" role="status">' + esc(tt("fuLoading")) + '</p></details>' : sec(k, "med", meds, true, 20)) + sec(k, "cit", cit, all && (!alone || !!arch.length), 20);
      if (ok.length || late.length) s += '<details class="fu-rule"><summary>' + esc(tt("fuRule")) + '</summary><p class="note">' + esc(tt("fuRuleTxt")) + '</p></details>';
      if (!L.length && !D1.length && !left) s += '<p class="note">' + esc(tt("fuNoHits")) + '</p>';
      return s;
    }
    // ----- Buscador: entidades e informes en la página; leyes, medidas, órdenes, reglamentos, auditorías y Junta en la base -----
    var Q = {
      leyes: { ag: "osl", u: "fuU_leyes", t: "leyes" }, orden: { ag: "fortaleza", u: "fuU_ord", t: "ordenes" }, medida: { ag: "osl", u: "fuU_med", t: "leyes" }, reg: { ag: "estado", u: "fuU_reg", t: "reglas" }, aud: { ag: "contr", u: "fuU_aud", t: "reglas" }, jsf: { ag: "jsf", u: "fuU_doc", t: "Economía y Finanzas" }
    };
    function soft(s) { return typeof NOV !== "undefined" && NOV.suave ? NOV.suave(s || "") : s || ""; }
    function lawRow(l) { var x = window.LEYN && LEYN.name(l); return { b: tt("fuLaw1", { n: l.law }), t: x ? [x.name, x.what].filter(Boolean).join(". ") : soft(l.title), d: l.signed, doc: l.pdf, u: l.word && l.word.url || l.ficha }; }
    // Cada lista pide k filas; las que no responden se avisan y no detienen a las demás
    function ask(k, q, lim) {
      var B = window.BateySupabase, o = { q: q, limit: lim, soloBase: true };
      if (k === "leyes") {
        var w = fold(q).split(/[\s-]+/).filter(Boolean);
        return Promise.all([B.gov(), B.pastLaws(o)]).then(function (r) {
          var L = r[0].laws.filter(function (l) { var x = fold("ley " + l.law + " " + (l.code || "") + " " + l.title); return w.every(function (y) { return x.indexOf(y) >= 0; }); });
          return { n: L.length + r[1].total, rows: L.concat(r[1].rows).slice(0, lim).map(lawRow) };
        });
      }
      if (k === "bd") return B.buscar(q, 50).then(function (r) {
        var f = function (kd, row) { var x = r.filter(function (y) { return y.kind === kd; }); return { n: x.length ? +x[0].total : 0, max: 50, rows: x.map(row) }; };
        return { orden: f("order", function (x) { return { b: x.code, t: soft(x.title), d: x.on_date, oe: x.code, u: x.source_url }; }), medida: f("measure", function (x) { return { b: x.code, t: soft(x.title), d: x.on_date, id: x.source_url && citaId(x.source_url), u: x.source_url }; }) };
      });
      if (k === "reg") return B.regulations(o).then(function (r) { return { n: r.total, rows: r.rows.map(function (x) { return { b: tt("fuRegN", { n: x.number }), t: soft(x.title), s: x.agency, d: x.filed, doc: x.doc, u: x.pdf }; }) }; });
      if (k === "aud") return B.audits(o).then(function (r) { return { n: r.total, rows: r.rows.map(function (x) { return { b: x.number, t: soft(x.title), d: x.published, doc: x.doc, u: x.pdf }; }) }; });
      return B.jsf(o).then(function (r) { return { n: r.total, rows: r.rows.map(function (x) { var f = x.files[0] || {}, t = (lang === "es" ? x.title_es || x.title_en : x.title_en || x.title_es) || [tt("fuDb_jsf-" + x.list), x.entity].filter(Boolean).join(" · "); return { b: t, t: "", d: x.date, doc: f.url && /\.pdf$/i.test(f.path) ? { url: f.url, original: f.original, title_es: t, title_en: t, date: x.date, file: f.name, bytes: f.bytes } : null, u: f.url || f.original }; }) }; });
    }
    function run(q) {
      QS = { q: q, L: {}, err: false, busy: 0, lim: {} };
      if (!window.BateySupabase || q.replace(/\s/g, "").length < 3) return;
      ["leyes", "bd", "reg", "aud", "jsf"].forEach(function (k) { fetchL(k, 3); });
    }
    function fetchL(k, lim) {
      var my = QS; my.busy++;
      Promise.resolve().then(function () { return ask(k, my.q, lim); }).then(function (r) { if (k === "bd") { my.L.orden = r.orden; my.L.medida = r.medida; } else my.L[k] = r; }, function () { my.err = true; }).then(function () { my.busy--; if (S && QS === my) paintL(); });
    }
    function medSearch() { if (R && R.medN && H.q.trim()) med().then(function () { if (S && searching()) paintL(); }, function () {}); }
    function typed(v) {
      H.q = v; clearTimeout(QT);
      if (S.cita || S.node) { S.cita = S.node = null; H.on = { "g/leg": 1 }; H.sel = null; paintF(); }
      S.id = S.db = S.ag = null; url();
      var q = v.trim(); if (q !== QS.q) { QS = { q: null, L: {}, err: false, busy: q.replace(/\s/g, "").length >= 3 ? 1 : 0 }; QT = setTimeout(function () { run(q); if (S) paintL(); }, 350); }
      medSearch(); paintL();
    }
    function markQ(t) {
      var w = fold(H.q).split(" ").filter(function (x) { return x.length > 2; }), f = fold(t), out = "", i = 0;
      if (f.length !== t.length || !w.length) return esc(t);
      while (i < t.length) { var m = w.filter(function (x) { return f.substr(i, x.length) === x; })[0]; if (m) { out += '<mark>' + esc(t.substr(i, m.length)) + '</mark>'; i += m.length; } else out += esc(t.charAt(i++)); }
      return out;
    }
    function hitK(x) { return "h/" + x.b + "|" + (x.d || "") + "|" + (x.id || x.oe || ""); }
    function hitRow(x) {
      var k = HITS.push(x) - 1, key = hitK(x);
      return '<li><button type="button" class="fu-row nd" data-fuhit="' + k + '"' + rk(key) + '><span class="fu-t">' + markQ(x.b) + '</span><small>' + [x.t ? markQ(x.t) : "", x.s ? esc(x.s) : "", x.d ? esc(fmtDate(x.d)) : ""].filter(Boolean).join(" · ") + '</small><i aria-hidden="true">&rsaquo;</i></button>' + opened(key) + '</li>';
    }
    function searchHtml() {
      var w = fold(H.q).split(" ").filter(Boolean), hit = function (t) { t = fold(t); return w.every(function (x) { return t.indexOf(x) >= 0; }); }, s = "", G = tree();
      HITS = [];
      var E = []; GR.forEach(function (g) { (G[g] || []).forEach(function (e) { if (hit(agName(e.id))) E.push(e); }); });
      E.sort(function (a, b) { return b.r.w - a.r.w; });
      if (E.length) { var em = H.more["q/ent"] || 4; s += '<section class="fu-sc"><h4>' + esc(tt("fuSrchEnt")) + ' · ' + N(E.length) + '</h4><ul class="fu-l">' + E.slice(0, em).map(function (e) { return '<li><button type="button" class="fu-row nd" data-fuag="' + esc(e.id) + '"' + rk("q>e/" + e.id) + '><span class="fu-t">' + markQ(agName(e.id)) + '</span><small>' + esc(e.r.t) + '</small><i aria-hidden="true">&rsaquo;</i></button>' + opened("q>e/" + e.id) + '</li>'; }).join("") + '</ul>' + moreHtml("q/ent", E.length, Math.min(em, E.length), 50) + '</section>'; }
      Object.keys(Q).forEach(function (k) {
        var r = QS.L[k]; if (!r || !r.n || !r.rows.length || (H.tema !== "all" && H.tema !== Q[k].t)) return;
        var m = Math.min(H.more["q/" + k] || 3, r.rows.length), tot = r.max ? Math.min(r.max, r.n) : r.n;
        s += '<section class="fu-sc"><h4>' + esc(agName(Q[k].ag)) + ' · ' + esc(n1(Q[k].u, r.n)) + '</h4><ul class="fu-l">' + r.rows.slice(0, m).map(hitRow).join("") + '</ul>' + (tot > m ? moreHtml("q/" + k, tot, m, 50) : r.max && r.n > r.max ? '<p class="note">' + esc(tt("fuSrch50", { n: N(r.n) })) + '</p>' : '') + '</section>';
      });
      // Informes, colecciones y fuentes citadas, por entidad
      var P = {}, O = []; R.list.forEach(function (p) { if (!inTema(p) || !hit(p.title)) return; var id = p.agency_id || "sin"; if (!P[id]) { P[id] = []; O.push(id); } P[id].push(p); });
      O.sort(function (a, b) { return P[b].length - P[a].length || agName(a).localeCompare(agName(b), "es"); });
      var gm = H.more["q/gr"] || 12;
      O.slice(0, gm).forEach(function (id) { var L = P[id].sort(sortP), key = "q/a/" + id; s += '<section class="fu-sc"><h4>' + esc(agName(id)) + ' · ' + esc(n1("fuU_src", L.length)) + '</h4>' + listHtml(key, L, 3, key) + '</section>'; });
      s += moreHtml("q/gr", O.length, Math.min(gm, O.length), 50);
      if (QS.busy || (R.medN && MP)) s += '<p class="note" role="status">' + esc(tt("fuSrchLoad")) + '</p>';
      else if (QS.err) s += '<p class="note" role="status">' + esc(tt("fuSrchFail")) + '</p>';
      return s || '<p class="note">' + esc(tt("fuNoHits")) + '</p>';
    }
    function searching() { return !filtered() && !!H.q.trim(); }
    // Tema y orden. Solo salen los temas que tienen algo en lo que se está viendo
    function chipsHtml() {
      var T = {}, opt = function (v, t, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>'; };
      R.list.forEach(function (p) { if (!filtered() || (S.node ? !!p.ag && p.ag.org_node === S.node : citaHit(p))) temas(p).forEach(function (t) { T[t] = 1; }); });
      if (!filtered()) DBS.forEach(function (k) { T[dbTema(k)] = 1; });
      var K = Object.keys(T), gob = TGOB.filter(function (t) { return T[t]; }), inf = K.filter(function (t) { return TGOB.indexOf(t) < 0; }).sort(function (a, b) { return (a === "Otros") - (b === "Otros") || temaTxt(a).localeCompare(temaTxt(b), lang); });
      var gr = function (n, L) { return L.length ? '<optgroup label="' + esc(tt(n)) + '">' + L.map(function (t) { return opt(t, temaTxt(t), t === H.tema); }).join("") + '</optgroup>' : ''; };
      return (K.length > 1 ? '<select id="fuTs" class="chip" aria-label="' + esc(tt("fuTl")) + '"' + (H.tema !== "all" ? ' data-on' : '') + '>' + opt("all", temaTxt("all"), H.tema === "all") + gr("fuTg_gob", gob) + gr("fuTg_inf", inf) + '</select>' : '') +
        '<select id="fuOs" class="chip" aria-label="' + esc(tt("fuOl")) + '">' + ["n", "az"].map(function (o) { return opt(o, tt("fuO_" + o), o === H.ord); }).join("") + '</select>';
    }
    function paintC() { var c = el.querySelector("#fuTc"); if (c) c.innerHTML = chipsHtml(); }
    function homeHtml() {
      if (!BNP && window.BateySupabase && BateySupabase.basesN) BNP = BateySupabase.basesN().then(function (r) { BASES = r; if (Object.keys(r).length < DBS.length) BNP = null; if (S && el && R && !filtered() && Object.keys(r).length) paintL(); }, function () { BNP = null; });
      if (!QS.q && H.q.trim() && !QS.busy) run(H.q.trim());
      return '<div class="fu-duo"><div class="fu-topb"><input class="search" type="search" id="fuQh" autocomplete="off" placeholder="' + esc(tt("fuQA")) + '" aria-label="' + esc(tt("fuQA")) + '" value="' + esc(filtered() ? "" : H.q) + '">' +
        '<div class="fu-chips" id="fuTc" role="group" aria-label="' + esc(tt("fuTl")) + '">' + chipsHtml() + '</div><div id="fuCf">' + cflHtml() + '</div></div>' +
        '<div class="fu-left" id="fuL2">' + listAll() + '</div>' + (MQ.matches ? '<div class="fu-right">' + locHtml() + '<div id="fuRb">' + paneHtml() + '</div></div>' : '') + '</div>';
    }
    function locHtml() { return '<nav class="fu-loc" aria-label="' + esc(tt("fuWhere")) + '"><div hidden></div></nav>'; }
    function cflHtml() { return filtered() ? '<p class="fu-cfl"><span>' + esc(S.node ? oname(orgNodes()[S.node] || {}) : citaTitle()) + '</span><button type="button" class="btn sm" data-funode>' + esc(tt("fuAllSrc")) + '</button></p>' : ''; }
    function listAll() { return searching() ? searchHtml() : (S.tid && !R.P[S.tid] ? '<p class="note">' + esc(tt("fuNotFound")) + '</p>' + (S.url ? '<p class="docb"><a class="btn sm" href="' + esc(S.url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></p>' : '') : '') + treeHtml(); }
    function paintF() { var c = el.querySelector("#fuCf"); if (c) c.innerHTML = cflHtml(); paintC(); }
    // Vuelve a dibujar una parte sin perder los buscadores de las bases de datos que ya están abiertos en ella
    function swap(box, html) {
      var f = document.activeElement; dbPark(box); box.innerHTML = html;
      dbMount(); if (f && f !== document.activeElement && f.isConnected && el.contains(f)) f.focus({ preventScroll: true });
      where();
    }
    function paintT() { var l = el.querySelector("#fuL2"); if (l && R) swap(l, listAll()); }
    function paintR() { var r = el.querySelector("#fuRb"); if (r && R) swap(r, paneHtml()); }
    function paintL() { paintT(); paintR(); }
    function paintP(p) { if (!S || !el) return; Array.prototype.forEach.call(el.querySelectorAll('.fu-ficha[data-fp]'), function (b) { if (b.dataset.fp === p.id) swap(b, fichaIn(p, b.dataset.fk)); }); if (S.hl) hlRun(); }
    function getFiles(p) { if (!p.filesOk && !p.filesErr) filesOf(p).then(function () { paintP(p); }, function () { p.filesErr = true; paintP(p); setTimeout(function () { p.filesErr = false; }, 4000); }); }
    function setTema(t) { H.tema = t || "all"; GR.forEach(function (g) { delete H.on["g/" + g]; if (H.tema !== "all") H.on["g/" + g] = 1; }); if (H.tema === "all") { H.on["g/leg"] = 1; Object.keys(H.on).forEach(function (k) { var m = /^e\/([^>]+)$/.exec(k); if (m && H.on[k] && R.A[m[1]]) H.on["g/" + branch(R.A[m[1]])] = 1; }); } H.all = {}; var c = el.querySelector("#fuTs"); if (c) c.toggleAttribute("data-on", H.tema !== "all"); var k0 = H.sel; reSel(); paintL(); if (H.sel && H.sel !== k0) seek(H.sel); }
    // En computadora, si lo que está a la derecha no tiene nada de este tema, pasa a la primera entidad que sí
    function reSel() {
      if (!MQ.matches || filtered() || searching() || !H.sel) return;
      var G = tree(), a = /(?:^|>)e\/([^>]+)/.exec(H.sel), E = GR.reduce(function (L, g) { return L.concat((G[g] || []).slice().sort(byW)); }, []);
      if (!E.length || a && E.some(function (e) { return e.id === a[1]; })) return;
      H.sel = "e/" + E[0].id; H.on[H.sel] = 1; cur(H.sel);
    }
    // Abrir o colapsar una fila en su sitio: nada de lo demás se vuelve a dibujar ni se mueve
    function toggle(b) {
      var k = b.dataset.rk, up = !on(k), li = b.parentElement;
      if (side(k)) { pick(k); return; }
      H.on[k] = up ? 1 : 0; b.setAttribute("aria-expanded", up);
      var x = [].filter.call(li.children, function (n) { return n.classList.contains("fu-in"); })[0];
      if (x) { dbPark(x); x.remove(); }
      if (up) { b.insertAdjacentHTML("afterend", opened(k)); dbMount(); }
      cur(up ? k : k.indexOf(">") > 0 ? k.slice(0, k.lastIndexOf(">")) : "");
      // Si la fila quedó muy abajo, sube para que se vea lo que abrió
      if (up) { var r = b.getBoundingClientRect(); if (r.top > window.innerHeight * .55) glide(b); }
      where();
    }
    function rowOf(k) { return [].filter.call(el.querySelectorAll("[data-rk]"), function (b) { return b.dataset.rk === k; })[0]; }
    function gap() { return 74; }
    function glide(n, now) { window.scrollTo({ top: Math.max(0, n.getBoundingClientRect().top + window.scrollY - gap()), behavior: now || hlReduced() ? "auto" : "smooth" }); }
    // El hilo de la izquierda: colapsa esa rama y deja su fila a la vista
    function foldIn(t) {
      var g = t.dataset.futh, b = g ? t.closest(".fu-bx").querySelector("[data-fugr]") : rowOf(t.closest(".fu-in").dataset.k); if (!b) return;
      if (g && MQ.matches) b.scrollIntoView({ block: "nearest" }); else if (b.getBoundingClientRect().top < gap()) glide(b, true);
      if (g) b.click(); else toggle(b);
      b.focus({ preventScroll: true });
    }
    // Un resultado del buscador: su documento a pantalla completa o, si no hay copia, su ficha
    function hitOpen(x, b) {
      var alt = function () { if (b.isConnected && !isUp(b.dataset.rk)) toggle(b); };
      if (x.oe) { BateySupabase.order(x.oe).then(function (o) { if (o && o.doc) docOpen(o.doc); else alt(); }, alt); return; }
      if (x.id && R.medN) { med().then(alt, alt); return; }
      if (x.doc && typeof docOpen === "function" && !isUp(b.dataset.rk)) docOpen(x.doc); else toggle(b);
    }
    function homeClick(t) {
      var b;
      if ((b = t.closest("[data-futh]"))) { foldIn(b); return true; }
      if ((b = t.closest("[data-fuw]"))) { if (b.dataset.fuw) { var w = b.dataset.fuw.charAt(0) === "g" ? el.querySelector('[data-fugr="' + b.dataset.fuw.slice(2) + '"]') : rowOf(b.dataset.fuw); if (w) { if (b.dataset.fuw.charAt(0) === "g" && MQ.matches) w.scrollIntoView({ block: "nearest" }); else seek(b.dataset.fuw); w.focus({ preventScroll: true }); } } else window.scrollTo({ top: 0, behavior: hlReduced() ? "auto" : "smooth" }); return true; }
      if ((b = t.closest("[data-fugr]"))) { var gk = "g/" + b.dataset.fugr; H.on[gk] = b.getAttribute("aria-expanded") === "true" ? 0 : 1; paintT(); var n = el.querySelector('[data-fugr="' + b.dataset.fugr + '"]'); if (n) n.focus({ preventScroll: true }); return true; }
      if ((b = t.closest("[data-fuall]"))) { H.all[b.dataset.fuall] = 1; paintT(); return true; }
      if ((b = t.closest("[data-fumr]"))) {
        var key = b.dataset.fumr, m = +b.dataset.n, q = key.slice(2); H.more[key] = m;
        paintL(); if (searching() && Q[q] && q !== "orden" && q !== "medida" && QS.L[q] && QS.L[q].rows.length < Math.min(m, QS.L[q].n)) fetchL(q, m);
        return true;
      }
      if ((b = t.closest("[data-fuhit]"))) { hitOpen(HITS[+b.dataset.fuhit], b); return true; }
      if ((b = t.closest("[data-rk]"))) { toggle(b); return true; }
      return false;
    }
    function srcLine(s) { return s ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + ' &#8599;</a>' + (s.accessed_on ? ' <small>(' + esc(fmtDate(s.accessed_on)) + ')</small>' : '') : ''; }
    // Descargar y original son símbolos, con su nombre al pasar el ratón; el documento se abre tocándolo (escogido por el dueño, 29 dic. 2026)
    var ICO = { fuDl: "M12 4v11M7 10.5l5 5 5-5M5 20h14", fuOrig: "M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9" };
    function icA(u, k, name, dl) { return '<a href="' + esc(u) + '"' + (dl ? ' download="' + esc(dl) + '"' : '') + ' target="_blank" rel="noopener" title="' + esc(tt(k)) + '" aria-label="' + esc(tt(k) + ": " + name) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICO[k] + '"/></svg></a>'; }
    function filesHtml(p) {
      getFiles(p);
      if (!p.filesOk) return '<p class="note">' + esc(tt(p.filesErr ? "fuFilesFail" : "fuFilesLoading")) + '</p>';
      if (!p.files.length) return '';
      var lim = p.fshow || FILEN;
      // ZIP: su contenido sale del índice data/fuentes/zip/<producto>.json (se pide una vez)
      if (p.zidx === undefined && p.files.some(function (f) { return /\.zip$/i.test(f.storage_path || ""); })) {
        p.zidx = null;
        ZIPV.idx(p.id).then(function (j) { p.zidx = j || false; if (j) paintP(p); });
      }
      return '<ul class="fu-files">' + p.files.slice(0, lim).map(function (f, i) {
        var u = fileUrl(f), pdf = u && /\.pdf$/i.test(f.storage_path);
        var fn = f.file_name || f.original_url.split("/").pop(), first = i === 0 && p.files.length > 1 && (f.period_end || f.copied_at && p.files.some(function (x) { return x.copied_at && x.copied_at.slice(0, 10) < f.copied_at.slice(0, 10); }));
        var tag = pdf ? ['button type="button" data-fudv="' + i + '" title="' + esc(tt("fuView")) + '"', "button"] : ['a ' + (u ? 'href="' + esc(u) + '" download="' + esc(fn) + '" title="' + esc(tt("fuDl")) + '"' : 'href="' + esc(f.original_url) + '" title="' + esc(tt("fuOrig")) + '"') + ' target="_blank" rel="noopener"', "a"];
        return '<li data-fui="' + i + '"' + (first ? ' class="fu-new"' : '') + '><' + tag[0].replace(" ", ' class="fu-open" ') + '>' + (first ? '<em>' + esc(tt(f.period_end ? "fuNewest" : "fuAdded")) + '</em>' : '') + (f.period_end ? '<b>' + esc(fmtDate(f.period_start || f.period_end)) + (f.period_start && f.period_end && f.period_start !== f.period_end ? tt("rangeTo") + esc(fmtDate(f.period_end)) : '') + '</b><small>' + esc(fn) + '</small>' : '<b>' + esc(fn) + '</b>') +
          (f.copied_at ? '<small>' + esc(tt("fuCopied", { d: fmtDate(f.copied_at.slice(0, 10)), h: f.sha256.slice(0, 12) })) + '</small>' : '') + '</' + tag[1] + '>' +
          '<span class="fu-ic">' + (u ? icA(u, "fuDl", fn, fn) : '') + icA(f.original_url, "fuOrig", fn) + '</span>' +
          (f.note && /^Inconsistencia/.test(f.note) ? '<small class="fu-warn">' + esc(f.note) + '</small>' : '') +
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
      var s = '<div class="fu-stf">';
      if (p.product_type === "Documento" || p.product_type === "Foto oficial") s += filesHtml(p) || '<p class="note">' + esc(tt("fuCopyPend")) + '</p>';
      else s += '<p class="note">' + esc(tt(p.product_type === "Noticia" ? "fuLinkNews" : "fuLinkWeb")) + '</p>';
      s += '</div>' + (p.url && !(p.filesOk && p.files.length) ? '<p class="docb fu-orig"><a class="btn sm" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></p>' : '');
      if (p.sources) s += '<p class="note">' + esc(tt("fuSrc")) + ': ' + srcLine(p.sources) + '</p>';
      return s;
    }
    // Ficha de una fuente, debajo de su fila (el título ya está en la fila)
    function fichaHtml(p, k) { return '<div class="fu-ficha" data-fp="' + esc(p.id) + '" data-fk="' + esc(k) + '">' + fichaIn(p, k) + '</div>'; }
    function fichaIn(p, k) {
      if (p.origin === "citada") return citadaHtml(p);
      var a = p.ag, st = p.st, node = a && a.org_node && orgNodes()[a.org_node], t = today(), s = '';
      s += '<p class="fu-st">' + dot(st.c) + '<b>' + esc(tt("fu_" + st.c)) + '</b></p>';
      var why = st.m === "calendario" ? tt("fuWhy_calendario", { p: periodTxt(st.r.period_label), d: fmtDate(st.r.scheduled_on), u: fmtDate(st.u) }) :
        st.m === "frecuencia" ? tt("fuWhy_frecuencia", { u: perTxt(p, st.u), f: freqTxt(p.frequency) }) : st.m === "al-dia" ? tt("fuWhy_al-dia", { u: perTxt(p, st.u) }) : tt("fuWhy_" + st.m);
      s += '<p class="note">' + esc(why) + '</p>';
      if (S.cite && S.tid === p.id) s += '<ol class="fu-chain fu-cite"><li><span>' + esc(tt("fuStepCite")) + '</span><dl class="hxdl">' + (S.cite.p ? '<dt>' + esc(tt("fuPage")) + '</dt><dd>' + esc(S.cite.p) + '</dd>' : '') + (S.cite.t ? '<dt>' + esc(tt("fuTable")) + '</dt><dd>' + esc(S.cite.t) + '</dd>' : '') + (S.cite.f ? '<dt>' + esc(tt("fuDate")) + '</dt><dd>' + esc(/^\d{4}-\d{2}/.test(S.cite.f) ? fmtDate(S.cite.f) : S.cite.f) + '</dd>' : '') + '</dl></li></ol>';
      // Primero los documentos (el más reciente arriba); la procedencia va plegada debajo
      var fh = filesHtml(p);
      s += '<div class="fu-stf"><h3>' + esc(tt("fuDocs")) + (p.files_on_site ? ' · ' + N(p.files_on_site) : '') + '</h3>' + (!p.filesOk || fh ? fh : '<p class="note">' + esc(tt("fuCopyNone")) + '</p>') +
        (p.url ? '<p class="docb"><a class="btn sm" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(tt("fuOrig")) + ' &#8599;</a></p>' : '') + '</div>';
      s += '<details class="fu-about" data-dt="' + esc(k + "/about") + '"' + (H.det[k + "/about"] || (p.filesOk && !fh) ? ' open' : '') + '><summary>' + esc(tt("fuAbout")) + '</summary><ol class="fu-chain">';
      // 1. Entidad
      s += '<li><span>' + esc(tt("fuStepAg")) + '</span>';
      if (a) {
        s += '<b>' + esc(a.name) + '</b>';
        if (a.note) s += '<p class="note">' + esc(a.note) + '</p>';
        else if (node && a.relation !== "propia") s += '<p class="note">' + esc(tt("fuRel_" + a.relation, { n: oname(node) })) + '</p>';
        if (p.agency_note) s += '<p class="note">' + esc(p.agency_note) + '</p>';
        if (pubInst(p)) s += '<p class="note">' + esc(tt("fuPubInst")).replace(/^./, function (c) { return c.toUpperCase(); }) + '.</p>';
      } else {
        s += '<b>' + esc(tt("fuNoAg")) + '</b><p class="note">' + esc(tt("fuNoAgNote")) + '</p>' + (p.prop ? '<p class="note">' + esc(tt("fuProp", { a: p.prop.name })) + '</p>' : '');
      }
      s += '</li>';
      // 2. Informe
      s += '<li><span>' + esc(tt("fuStepPr")) + '</span><dl class="hxdl">' + (p.category ? '<dt>' + esc(tt("fuCat")) + '</dt><dd>' + esc(p.category) + '</dd>' : '') + 
        (FD[p.frequency] ? '<dt>' + esc(tt("fuFreq")) + '</dt><dd>' + esc(p.frequency_from_calendar ? tt("fuFreqCal", { f: freqTxt(p.frequency) }) : freqTxt(p.frequency)) + '</dd>' : p.frequency ? '<dt>' + esc(tt("fuFreq")) + '</dt><dd>' + esc(p.frequency) + '</dd>' : '') +
        '<dt>' + esc(tt("fuLastL")) + '</dt><dd>' + esc(p.last_period ? perTxt(p, p.last_period) : "—") + '</dd>' +
        (p.last_upload ? '<dt>' + esc(tt("fuUpl")) + '</dt><dd>' + esc(fmtDate(p.last_upload)) + '</dd>' : '') +
        '<dt>' + esc(tt("fuLaw")) + '</dt><dd>' + (p.law_citation ? (p.law_url ? '<a href="' + esc(p.law_url) + '" target="_blank" rel="noopener">' + esc(p.law_citation) + (p.law_locator ? ', ' + esc(p.law_locator) : '') + ' &#8599;</a>' : esc(p.law_citation)) : '<span class="note">' + esc(tt("fuLawNone")) + '</span>') + '</dd></dl></li>';
      // 3. Archivos
      s += '<li><span>' + esc(tt("fuStepFi")) + '</span><dl class="hxdl"><dt>' + esc(tt("fuFiles")) + '</dt><dd>' + N(p.files_on_site || 0) + (p.formats ? ' <small>(' + esc(p.formats) + ')</small>' : '') + '</dd></dl>';
      if (p.external_urls && p.external_urls.length) s += '<p class="note">' + esc(tt("fuExt")) + ': ' + p.external_urls.filter(function (u, i, a) { return a.indexOf(u) === i; }).map(function (u, i, a) { var h = function (x) { return x.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]; }, k = a.filter(function (x) { return h(x) === h(u); }); return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(h(u) + (k.length > 1 ? " (" + (k.indexOf(u) + 1) + ")" : "")) + ' &#8599;</a>'; }).join(" · ") + '</p>';
      s += '</li>';
      // 4. Calendario oficial
      s += '<li><span>' + esc(tt("fuStepCal")) + '</span>';
      var calLi = function (r) { return '<li><b>' + esc(fmtDate(r.scheduled_on)) + '</b><span>' + esc(periodTxt(r.period_label)) + (p.rel.some(function (x) { return x.series !== r.series; }) ? ' · ' + esc(r.series) : '') + '</span></li>'; };
      var fut = p.rel.filter(function (r) { return r.scheduled_on >= t; }), pas = p.rel.filter(function (r) { return r.scheduled_on < t; });
      if (p.rel.length) s += (fut.length ? '<ul class="fu-cal">' + fut.map(calLi).join("") + '</ul>' : '') + (pas.length ? '<details class="fu-late"><summary>' + esc(tt("fuCalPastN", { n: pas.length })) + '</summary><ul class="fu-cal past">' + pas.map(calLi).join("") + '</ul></details>' : '') + (p.rel[p.rel.length - 1].scheduled_on < t ? '<p class="note">' + esc(tt("fuNoCal")) + '</p>' : '') + (p.rel[0].sources ? '<p class="note">' + esc(tt("fuSrc")) + ': ' + srcLine(p.rel[0].sources) + '</p>' : '');
      else s += '<p class="note">' + esc(tt("fuCalNone")) + '</p>';
      s += '</li></ol></details>';
      if (p.sources) s += '<p class="note">' + esc(tt("fuSrc")) + ': ' + srcLine(p.sources) + '</p>';
      return s;
    }
    function render() {
      if (!el || !S) return;
      var ok = R && !medWait(); if (ok && !S.set) settle();
      dbPark(el);
      el.innerHTML = '<header class="fu-h">' + LOGO() + '<button type="button" class="btn sm" data-fux>&larr; <span>' + esc(tt("fuBack")) + '</span></button><h2 id="fuT">' + esc(tt("fuHome")) + '</h2></header><div class="sen-in fu-wide">' + (ok && !MQ.matches ? locHtml() : '') + (ok ? homeHtml() : '<p class="note">' + esc(S.err ? tt("fuFail") : tt("fuLoading")) + '</p>') + '</div>';
      dbMount(); where();
      if (S.hl) { var my = S; setTimeout(function () { if (S === my) hlRun(); }, 30); }
    }
    // Al llegar a una fuente, una base o una entidad por su dirección (o por un ⓘ), se abre el camino hasta ella
    function settle() {
      S.set = 1;
      if (S.id) { var p = R.P[S.id]; if (!p) return; S.ag = p.agency_id || "sin"; }
      if (S.db) S.ag = dbEnt(S.db);
      if (!S.ag) return;
      if (S.ag !== "sin" && !R.A[S.ag]) { S.ag = null; return; }
      if (!S.keep) H.on = {};
      H.on["g/" + (S.ag === "sin" ? "sin" : branch(R.A[S.ag]))] = 1; H.on["e/" + S.ag] = 1;
      H.sel = "e/" + S.ag; S.go = "e/" + S.ag + (S.db ? ">d/" + S.db : S.id ? ">p/" + S.id : ""); H.on[S.go] = 1;
    }
    // ---------- Dónde está: la barra de arriba, con la rama, la entidad y la fuente que se están leyendo ----------
    var WT = 0, WK = null;
    function where() {
      WT = 0; if (!S || !el) return;
      var bar = el.querySelector(".fu-loc > div"); if (!bar) return;
      var y = 70, at = null;
      Array.prototype.forEach.call(el.querySelectorAll(".fu-in[data-k]"), function (n) { var r = n.getBoundingClientRect(); var h = n.classList.contains("fu-rp") ? n.firstElementChild.getBoundingClientRect().bottom + 12 : r.top - 34; if (h <= y && r.bottom > y && r.height) at = n; });
      var k = at ? at.dataset.k : ""; if (k === WK && bar.innerHTML) return; WK = k;
      if (!at) { bar.hidden = true; bar.innerHTML = ""; return; }
      var g = at.closest(".fu-bx"), e0 = /^(?:q>)?e\/([^>]+)/.exec(k), P = [], c = "";
      if (!g && e0 && R.A[e0[1]]) g = { querySelector: function () { return el.querySelector('#fuL2 [data-fugr="' + branch(R.A[e0[1]]) + '"]'); } };
      var gr = g && g.querySelector("[data-fugr]");
      k.split(">").forEach(function (t, i, a) { c = a.slice(0, i + 1).join(">"); if (c.length >= rootOf(k).length && (side(c) || rowOf(c))) P.push(c); });
      var it = function (key, name, cls) { return '<button type="button" data-fuw="' + esc(key) + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(name) + '</button>'; }, sp = '<i aria-hidden="true">&rsaquo;</i>';
      bar.innerHTML = '<p>' + it("", tt("fuHome")) + (gr ? sp + it("g/" + gr.dataset.fugr, tt("fuG_" + gr.dataset.fugr), "fu-rb " + (GC[gr.dataset.fugr] || "fu-bn")) : '') + '</p><p>' + P.map(function (x, i) { return (i ? sp : '') + it(x, nameOf(x)); }).join("") + '</p>';
      bar.hidden = false;
    }
    // ---------- Resaltado: el ⓘ (o un enlace de fuente) abre el repertorio y señala unos segundos lo citado ----------
    // Caja: la fila de cada fuente pedida (data-fuhl o los ids de ?cita=). Ficha: el archivo citado (por su URL
    // oficial o por la fecha del dato) y «Lo que usa esta gráfica»; si no hay nada más exacto, el paso de la copia.
    var HL_MS = 2600;
    function hlReduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    function hlTargets() {
      if (!R || medWait()) return null;
      if (!S.tid) {
        var ids = (S.hl.ids || []).concat(citaToks().filter(function (c) { return R.P[c]; }));
        return ids.length ? [].filter.call(el.querySelectorAll(".fu-row[data-fuo]"), function (b) { return ids.indexOf(b.dataset.fuo) >= 0; }) : [];
      }
      var p = R.P[S.tid], box = p && el.querySelector('.fu-ficha[data-fp="' + p.id + '"]'); if (!box) return [];
      if (!p.filesOk && !p.filesErr) return null;
      var u = S.hl.url, f = S.cite && S.cite.f, k = -1;
      if (p.filesOk) for (var i = 0; i < p.files.length && k < 0; i++) {
        var x = p.files[i];
        if (u ? x.original_url === u || (p.files.length === 1 && u === p.url) : f && /^\d{4}-\d{2}/.test(f) && ((x.period_end || "").indexOf(f) === 0 || (x.period_start || "").indexOf(f) === 0)) k = i;
      }
      // Sin un archivo exacto, el más reciente (el que abre «Ver» en la ficha de la entidad)
      if (k < 0 && p.filesOk && p.files.length && !(S.cite && S.cite.f)) k = 0;
      if (k >= (p.fshow || FILEN)) { p.fshow = k + 1; paintP(p); return null; }
      var T = [].slice.call(box.querySelectorAll(".fu-cite"));
      var li = k >= 0 && box.querySelector('.fu-files > li[data-fui="' + k + '"]');
      if (li) T.push(li);
      if (!T.length) [].push.apply(T, box.querySelectorAll(".fu-stf, .fu-orig"));
      return T;
    }
    function hlRun() {
      if (!S || !S.hl || !el || el.hidden) return;
      var left = S.hlUntil ? S.hlUntil - Date.now() : HL_MS;
      if (left <= 0) return;
      var T = hlTargets(); if (!T || !T.length) { if (T) S.hl = null; return; }
      T.forEach(function (t) { for (var d = t.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true; t.classList.add("fu-hl"); });
      if (!S.hlUntil) { S.hlUntil = Date.now() + HL_MS; T[0].scrollIntoView({ block: "center", behavior: hlReduced() || Math.abs(T[0].getBoundingClientRect().top) > window.innerHeight * 1.5 ? "auto" : "smooth" }); }
      var my = S;
      setTimeout(function () { T.forEach(function (t) { t.classList.remove("fu-hl"); }); if (S === my && Date.now() >= my.hlUntil) my.hl = null; }, left);
    }
    // La dirección dice lo último que se abrió (para compartir o recargar). Abrir y colapsar no llena el historial:
    // «atrás» sale de Fuentes.
    function st() { return { fu: S.n, dir: S.dir }; }
    function url() { try { history.replaceState(st(), "", hashOf()); } catch (x) {} }
    function cur(k) {
      var t = k.split(">").pop(), id = t.slice(2), a = /(?:^|>)e\/([^>]+)/.exec(k); S.id = S.db = null; S.ag = a ? a[1] : null;
      if (t.charAt(0) === "p") S.id = id; else if (t.charAt(0) === "d") S.db = id;
      url();
    }
    function hashOf() {
      var q = S.node ? "?entidad=" + encodeURIComponent(S.node) : S.cita ? "?cita=" + encodeURIComponent(S.cita) : "";
      if (q) return "#estructura/fuentes" + q;
      return "#estructura/fuentes" + (S.db ? "/bd/" + S.db : S.id ? "/" + encodeURIComponent(S.id) : S.ag ? "/entidad/" + S.ag : "");
    }
    function ensureEl() {
      if (el) return;
      el = document.getElementById("fuentes");
      // Antes que nadie (el visor también oye en la captura): una entidad de una lista se abre aquí mismo
      window.addEventListener("click", function (e) {
        var t = S && e.target.closest && el.contains(e.target) ? e.target : null; if (!t) return;
        var o = t.closest("[data-regorg]");
        if (o) { e.preventDefault(); e.stopPropagation(); var a = R && R.list.filter(function (p) { return p.ag && p.ag.org_node === o.dataset.regorg; })[0]; if (a) toEnt(a.agency_id); else toOrg(o.dataset.regorg); }
      }, true);
      el.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        if (t.closest("[data-fux]")) { close(true); return; }
        var fb = t.closest(".fu-ficha"), fp = fb && R && R.P[fb.dataset.fp], dv = t.closest("[data-fudv]");
        if (dv && fp && fp.files) { viewFile(fp, fp.files[+dv.dataset.fudv]); return; }
        var zo = t.closest("[data-zvo]");
        if (zo && fp && fp.files && fp.zidx) {
          var zk = zo.dataset.zvo.split("|"), zf = fp.files[+zk[0]], zm = zf && fp.zidx.zips[zf.storage_path] && fp.zidx.zips[zf.storage_path].miembros[+zk[1]];
          if (zm) ZIPV.open({ url: fileUrl(zf), sha: zf.sha256, name: zm.n, h: zm.h, z: zm, title: fp.title, original: zf.original_url, zipFile: zf.file_name || zf.storage_path.split("/").pop() });
          return;
        }
        if (t.closest("[data-fufm]") && fp) { fp.fshow = (fp.fshow || FILEN) + 50; paintP(fp); return; }
        if (t.closest("[data-funode]")) { S.node = S.cita = S.hl = S.tid = null; S.id = S.db = S.ag = null; H = newH(); url(); render(); window.scrollTo(0, 0); return; }
        homeClick(t);
      });
      el.addEventListener("input", function (e) { if (e.target.id === "fuQh") { typed(e.target.value); return; } });
      el.addEventListener("change", function (e) { if (e.target.id === "fuTs") setTema(e.target.value); if (e.target.id === "fuOs") { H.ord = e.target.value; paintL(); } });
      el.addEventListener("toggle", function (e) { var d = e.target; if (d.dataset && d.dataset.dt) H.det[d.dataset.dt] = d.open;
        // Abrir «Medidas: su página en SUTRA» es lo que las baja
        if (d.matches && d.matches("details[data-fumed]") && d.open) med().then(function () { if (S && d.isConnected) paintL(); }, function () { var n = d.querySelector(".note"); if (n) n.textContent = tt("fuFail"); });
      }, true);
    }
    function toOrg(id) { quit(); setTab("eco"); try { history.replaceState(null, "", "#estructura"); } catch (x) {} if (typeof openSheet === "function") openSheet(id); }
    // La entidad de un reglamento, una auditoría o un contrato: se abre en su rama, y lo demás queda como estaba
    function toEnt(id) {
      var k = "e/" + id;
      if (filtered() || searching()) { S.cita = S.node = null; H.q = ""; var q = el.querySelector("#fuQh"); if (q) q.value = ""; paintF(); }
      H.on[k] = 1; H.sel = k; H.on["g/" + branch(R.A[id])] = 1; cur(k); paintL();
      seek(k); var b = rowOf(k); if (b) b.focus({ preventScroll: true });
    }
    // Fuentes es una página, no una ventana (pedido del dueño, 29 dic. 2026): va en el cuerpo de la app, con la barra de abajo.
    // Lo que estaba abierto (pestaña, ficha, hoja de una entidad) queda escondido (html.fu-on en repertorio.css) y vuelve igual al salir.
    var PY = 0;
    function markTab() { Array.prototype.forEach.call(document.querySelectorAll(".tabbar [data-tab]"), function (b) { if (!S && b.dataset.tab === (FX.tab() || document.body.getAttribute("data-tab"))) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); var k = document.getElementById("fuTop"); if (S) k.setAttribute("aria-current", "page"); else k.removeAttribute("aria-current"); }
    function enter() { PY = window.scrollY; el.hidden = false; document.documentElement.classList.add("fu-on"); markTab(); setTimeout(where, 0); }
    function leave() { el.hidden = true; document.documentElement.classList.remove("fu-on"); markTab(); var y = PY; window.scrollTo(0, y); setTimeout(function () { if (!S) window.scrollTo(0, y); }, 0); }
    // Escoger una pestaña de abajo o la cuenta desde Fuentes: se cierra y también lo que quedó escondido debajo
    function quit(keep) {
      if (!S) return;
      var h = location.hash; PY = 0; close(false);
      if (typeof closeSheet === "function") closeSheet(true);
      try { history.replaceState(null, "", "#"); } catch (x) {}
      SEN.fromHash(); GOVF.fromHash(); RCF.fromHash(); ALCF.fromHash(); JFIC.fromHash();
      // «Volver» en Cuenta regresa a Fuentes
      if (keep) { try { history.replaceState(null, "", h); } catch (x) {} }
    }
    document.addEventListener("click", function (e) { if (S && e.target.closest && e.target.closest(".tabbar [data-tab], #acctBtn, [data-home]")) quit(!!e.target.closest("#acctBtn, [data-home]")); }, true);
    // id = producto (o null para la página completa); node = filtra la lista por entidad; cite = {p, t, f} desde una gráfica
    // hl = {ids: [...]} o {url}: lo que se resalta al llegar (ver hlRun)
    function open(id, node, hist, cite, cita, hl, db, ag) {
      ensureEl();
      var prev = S, h0 = history.state, back = hist && h0 && h0.fu != null, plain = !id && !node && !cita && !db && !ag;
      var n = back ? h0.fu : prev ? prev.n + 1 : hist ? 0 : 1, dir = back ? h0.dir : prev ? prev.dir : hist ? 1 : 0;
      if (prev) HS[prev.n] = { H: H, y: window.scrollY };
      // «Atrás» a una vista de Fuentes la devuelve como estaba; el librito, también, con lo que se dejó abierto
      var old = back && HS[n] || plain && !prev && HB || null;
      H = old ? old.H : newH();
      S = { n: n, dir: dir, ag: ag || null, db: db || null, id: id || null, tid: id || null, node: node || null, cita: cita || null, cite: cite || null, err: false, keep: !!old, ids: hl && hl.ids || null, hl: old ? null : hl || (cite || (cita && !id) ? {} : null), url: hl && hl.url || null };
      WK = null;
      try { if (hist) history.replaceState(st(), "", location.hash); else history.pushState(st(), "", hashOf()); } catch (x) {}
      if (!prev) enter();
      render(); window.scrollTo(0, old ? old.y : 0);
      var my = S;
      load().then(function () { return S === my && medWait() ? med() : R; }).then(function () { if (S === my) { if (!my.set) render(); if (old) window.scrollTo(0, old.y); else if (my.go && !my.hl) { if (MQ.matches) seek(rootOf(my.go)); seek(my.go, true); } } }, function () { if (S === my) { my.err = true; render(); } });
      var bk = el.querySelector("[data-fux]"); if (bk && !prev) bk.focus({ preventScroll: true });
      return true;
    }
    function close(user) {
      if (!el || el.hidden) return;
      // Sale de Fuentes de una vez, al lugar desde donde se entró
      if (user && S && !S.dir && history.state && history.state.fu > 0) { history.go(-history.state.fu); return; }
      HB = S && !filtered() ? { H: H, y: window.scrollY } : HB; HS = {}; H = newH();
      dbPark(el); el.innerHTML = ""; S = null; leave();
      if (user && /^#estructura\/fuentes/.test(location.hash)) { try { history.replaceState(null, "", "#estructura"); } catch (x) {} }
    }
    function fromHash() {
      var mm = /^#estructura\/fuentes(?:\/([^?]+))?(?:\?(.*))?$/.exec(location.hash);
      if (!mm) { if (S) close(false); return false; }
      if (S && history.state && history.state.fu === S.n && location.hash === hashOf()) return true;
      var Q = {}; (mm[2] || "").split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) Q[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); });
      var id = mm[1] ? decodeURIComponent(mm[1]) : null, db = id && /^bd\//.test(id) ? id.slice(3) : null, ag = id && /^entidad\//.test(id) ? id.slice(8) : null;
      if (ag) return open(null, null, true, null, null, null, null, ag);
      if (db) return open(null, null, true, null, null, null, DBS.indexOf(db) < 0 ? null : db);
      return open(id, Q.entidad || null, true, Q.p || Q.t || Q.f ? { p: Q.p, t: Q.t, f: Q.f } : null, Q.cita || null);
    }
    window.addEventListener("hashchange", function () { fromHash(); setTimeout(function () { if (S) markTab(); }, 0); });
    window.addEventListener("scroll", function () { if (S && !WT) WT = requestAnimationFrame(where); }, { passive: true });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { Object.keys(JDB).forEach(function (k) { JDB[k].api.relabel(); }); render(); topBtn(); document.querySelectorAll(".ofu[data-done]").forEach(function (e) { if (R) e.innerHTML = panelHtml(e.dataset.fu); }); }, 0); });
    // Desde la ficha de una entidad (o cualquier enlace «Fuente» de una gráfica: data-fuo="<producto>")
    document.addEventListener("click", function (e) {
      if (!e.target.closest || (el && el.contains(e.target))) return;
      var v = e.target.closest("[data-fuv]"); if (v) { e.preventDefault(); e.stopPropagation(); view(v.dataset.fuv, v); return; }
      var o = e.target.closest("[data-fuo]"), b = e.target.closest("[data-fubox]");
      if (b && b.id === "fuTop" && S && !filtered()) { e.preventDefault(); e.stopPropagation(); window.scrollTo(0, 0); return; }
      if (o) { e.preventDefault(); e.stopPropagation(); open(o.dataset.fuo, null, false, o.dataset.fup || o.dataset.fut || o.dataset.fuf ? { p: o.dataset.fup, t: o.dataset.fut, f: o.dataset.fuf } : null, null, { url: o.dataset.fuu || null }); }
      else if (b) { e.preventDefault(); e.stopPropagation(); open(null, b.dataset.fubox || null, false, null, b.dataset.fucita || null, b.dataset.fucita ? { ids: (b.dataset.fuhl || "").split(",").filter(Boolean) } : null); }
    }, true);
    // Símbolo de la esquina de arriba, junto al de la cuenta (escogido por el dueño, 29 dic. 2026)
    function topBtn() { var b = document.getElementById("fuTop"); if (b) { b.setAttribute("aria-label", tt("fuHome")); b.title = tt("fuHome"); } }
    topBtn();
    // Todos los informes del repertorio (para la búsqueda del encabezado)
    function lista() { return load().then(function (r) { return r.list; }); }
    function openDb(k) { return open(null, null, false, null, null, null, k); }
    return { openDb: openDb, slot: slot, fill: fill, open: open, close: close, fromHash: fromHash, estado: estado, lista: lista };
  })();
