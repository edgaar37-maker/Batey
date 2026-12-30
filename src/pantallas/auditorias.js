  // Informes de auditoría de la Oficina del Contralor: cada informe que publica la OCPR en su búsqueda oficial
  // (iapconsulta.ocpr.gov.pr), con número, título, tipo y entidad tal como los escribe la OCPR, fecha de publicación,
  // periodo auditado y su documento (copia exacta en R2 para los publicados desde 2025; los anteriores, enlace al PDF
  // oficial). Datos: scripts/contralor_informes.py → tabla audit_reports (o data/fuentes/contralor-informes.json si la
  // base no responde; BateySupabase.audits). En Gobierno, un buscador (#audentry); en la ficha de cada entidad del
  // organigrama, sus informes (solo si la entidad de la OCPR está atada: el mismo nombre o revisada a mano en
  // contralor-entidades.json).
  var AUD = (function () {
    Object.assign(UI.es, { audEyebrow: "Auditorías", audTitle: "Informes del Contralor", audSub: "Cada informe de auditoría o de investigación que publica la Oficina del Contralor, con la entidad auditada y su documento oficial. Busque por número, entidad o tema.",
      audQ: "Número, entidad o tema", audKL: "Tipo de informe", audKAll: "Todos los tipos",
      audCount: "{n} informes", audCountQ: "{m} de {n} informes", audN: "Informe {n}", audPub: "publicado el {d}", audPubT: "publicado: «{d}» (así en la OCPR)", audPer: "periodo auditado: {a} a {b}",
      audView: "Ver el informe", audOrig: "Ver en la OCPR", audMore: "Ver {n} más", audNone: "Ningún informe coincide con la búsqueda.",
      audLoading: "Cargando los informes…", audFail: "No se pudieron cargar los informes. Intente de nuevo más tarde.", audSrc: "Fuente: {a}. El título, el tipo y la entidad van tal como los escribe la OCPR. Los publicados desde 2025 tienen copia exacta en Borinquen; los anteriores abren el PDF de la OCPR.", audSrcA: "búsqueda de informes de la Oficina del Contralor", audCon: "Los contratos del gobierno no se copian en Borinquen: se consultan en el registro oficial de la Oficina del Contralor.", audConB: "Registro de contratos (OCPR)",
      audH: "Auditorías del Contralor", audSum: "{n} informes de la Oficina del Contralor sobre esta entidad; el más reciente, publicado el {d}.", audSum1: "1 informe de la Oficina del Contralor sobre esta entidad, publicado el {d}." });
    Object.assign(UI.en, { audEyebrow: "Audits", audTitle: "Comptroller reports", audSub: "Every audit or investigation report published by the Office of the Comptroller, with the audited entity and its official document. Search by number, entity or topic.",
      audQ: "Number, entity or topic", audKL: "Report type", audKAll: "All types",
      audCount: "{n} reports", audCountQ: "{m} of {n} reports", audN: "Report {n}", audPub: "published {d}", audPubT: "published: “{d}” (as written by the OCPR)", audPer: "audited period: {a} to {b}",
      audView: "View the report", audOrig: "View at the OCPR", audMore: "Show {n} more", audNone: "No reports match the search.",
      audLoading: "Loading the reports…", audFail: "The reports could not be loaded. Try again later.", audSrc: "Source: {a}. Titles, types and entities (in Spanish) are as written by the OCPR. Those published since 2025 have an exact copy in Borinquen; older ones open the OCPR's PDF.", audSrcA: "Office of the Comptroller report search", audCon: "Government contracts are not copied into Borinquen: they are looked up in the Office of the Comptroller's official registry.", audConB: "Contract registry (OCPR)",
      audH: "Comptroller audits", audSum: "{n} Office of the Comptroller reports on this entity; the latest published {d}.", audSum1: "1 Office of the Comptroller report on this entity, published {d}." });
    var PAGE = 20, SRC = ((D.rulesSources || {}).audits || [])[0] || null, CON = ((D.rulesSources || {}).audits || [])[1] || null, KINDS = ["all", "REGULAR", "INVESTIGACIONES", "ESPECIAL"];
    var box = document.getElementById("audentry");
    var G = { q: "", k: "all", shown: false, rows: [], total: null, all: null, err: false, seq: 0 };
    function api(o) { return window.BateySupabase && BateySupabase.audits ? BateySupabase.audits(o) : Promise.reject(new Error("sin datos")); }
    function kLbl(k) { return k === "all" ? tt("audKAll") : k.charAt(0) + k.slice(1).toLowerCase(); }
    function src() { return SRC ? '<p class="note">' + tt("audSrc", { a: fuA(SRC.u, esc(tt("audSrcA")), esc(SRC.t)) }) + '</p>' : ''; }
    // Registro de contratos: solo enlace al registro oficial (decidido por el dueño el 8 dic. 2026: es mucha data para copiarla)
    function con() { return CON ? '<p class="note">' + esc(tt("audCon")) + '</p><p class="docb"><a class="btn sm" href="' + esc(CON.u) + '" target="_blank" rel="noopener">' + esc(tt("audConB")) + ' &#8599;</a></p>' : ''; }
    function row(r, inSheet) {
      var k = r.doc ? DOCV.push(r.doc) - 1 : -1;
      var en = r.org && !inSheet ? '<button type="button" data-regorg="' + esc(r.org) + '">' + esc(r.entity) + '</button>' : esc(r.entity);
      var date = r.published ? tt("audPub", { d: fmtDate(r.published) }) : r.publishedText ? tt("audPubT", { d: r.publishedText }) : "";
      var per = r.from && r.to ? tt("audPer", { a: fmtDate(r.from), b: fmtDate(r.to) }) : "";
      var s = '<li><div class="rh"><b>' + esc(tt("audN", { n: r.number })) + '</b>' + (r.kind ? '<span class="rst">' + esc(kLbl(r.kind)) + '</span>' : '') + '</div>' +
        '<p class="rt" data-regt title="' + esc(r.title) + '">' + esc(r.title) + '</p><p class="re">' + en + (date ? ' · ' + esc(date) : '') + (per ? ' · ' + esc(per) : '') + '</p><p class="docb">';
      if (k >= 0) s += '<button type="button" class="btn sm" data-docv="' + k + '">' + esc(tt("audView")) + '</button>';
      else if (r.pdf) s += '<a class="btn sm" href="' + esc(r.pdf) + '" target="_blank" rel="noopener">' + esc(tt("audOrig")) + ' &#8599;</a>';
      return s + '</p></li>';
    }
    // ----- Gobierno: buscador de todos los informes -----
    function head() {
      if (!box) return;
      box.innerHTML = '<div><p class="eyebrow">' + esc(tt("audEyebrow")) + '</p><h3 id="audT">' + esc(tt("audTitle")) + '</h3><p class="note">' + esc(tt("audSub")) + '</p></div>' +
        '<form class="regf" id="audFind" role="search"><label class="sr" for="audQ">' + esc(tt("audQ")) + '</label><input id="audQ" class="search" type="search" autocomplete="off" placeholder="' + esc(tt("audQ")) + '" value="' + esc(G.q) + '">' +
        '<label class="sr" for="audK">' + esc(tt("audKL")) + '</label><select id="audK">' + KINDS.map(function (k) { return '<option value="' + k + '"' + (G.k === k ? ' selected' : '') + '>' + esc(kLbl(k)) + '</option>'; }).join("") + '</select>' +
        '<button class="btn primary" type="submit">' + esc(tt("lawsGo")) + '</button></form><div class="lawlist" id="audList" aria-live="polite"></div>' + con() + src();
      list();
    }
    function list() {
      var el = box && document.getElementById("audList"); if (!el) return;
      if (G.err) { el.innerHTML = '<p class="note">' + esc(tt("audFail")) + '</p>'; return; }
      if (G.total == null) { el.innerHTML = '<p class="note">' + esc(tt("audLoading")) + '</p>'; return; }
      var filt = G.q.trim() || G.k !== "all";
      var lbl = filt && G.all != null ? tt("audCountQ", { m: fmtN(G.total), n: fmtN(G.all) }) : tt("audCount", { n: fmtN(G.total) });
      var h = '<button type="button" class="lawtog" data-audtog aria-expanded="' + G.shown + '" aria-controls="audUl"><span>' + esc(lbl) + '</span><b>' + esc(tt(G.shown ? "lawsHide" : "lawsShow")) + '</b></button>';
      if (G.shown) {
        h += '<ul class="regl" id="audUl">' + G.rows.map(function (r) { return row(r, false); }).join("") + '</ul>';
        if (!G.total) h += '<p class="note">' + esc(tt("audNone")) + '</p>';
        else if (G.rows.length < G.total) h += '<button type="button" class="btn sm" data-audmore>' + esc(tt("audMore", { n: fmtN(Math.min(PAGE, G.total - G.rows.length)) })) + '</button>';
      }
      el.innerHTML = h;
    }
    function fetchG(more) {
      var my = ++G.seq;
      if (!more) G.rows = [];
      api({ q: G.q, kind: G.k, limit: PAGE, offset: G.rows.length }).then(function (r) {
        if (my !== G.seq) return;
        G.err = false; G.total = r.total; G.rows = G.rows.concat(r.rows); if (G.all == null && !G.q.trim() && G.k === "all") G.all = r.total; list();
      }, function () { if (my !== G.seq) return; G.err = true; list(); });
    }
    // Se pide al abrir esta base en «Fuentes», no al abrir la app
    var started = false;
    function start() { if (started || !box) return; started = true; fetchG(false); }
    if (box) {
      head();
      var tq = null;
      box.addEventListener("input", function (e) {
        if (e.target.id !== "audQ") return;
        G.q = e.target.value; if (G.q.trim()) G.shown = true;
        clearTimeout(tq); tq = setTimeout(function () { fetchG(false); }, 300);
      });
      box.addEventListener("change", function (e) { if (e.target.id === "audK") { G.k = e.target.value; G.shown = true; fetchG(false); } });
      box.addEventListener("submit", function (e) { if (e.target.id !== "audFind") return; e.preventDefault(); var q = document.getElementById("audQ"); q.blur(); G.q = q.value; G.shown = true; clearTimeout(tq); fetchG(false); });
      box.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        if (t.closest("[data-audtog]")) { G.shown = !G.shown; list(); return; }
        if (t.closest("[data-audmore]")) { fetchG(true); return; }
      });
    }
    // ----- Ficha de cada entidad del organigrama -----
    var S = {};
    // id: entidad del organigrama, o «e:<ENTIDAD>» con el nombre exacto de la OCPR (ficha de cada alcalde: «e:MUNICIPIO DE PONCE»).
    // empty: texto si no hay informes (sin él, la sección queda vacía).
    function slot(id, empty) { return '<div class="oreg oaud" data-aud="' + esc(id) + '"' + (empty ? ' data-audempty="' + esc(empty) + '"' : '') + '></div>'; }
    function q(id, o) { if (id.slice(0, 2) === "e:") o.entity = id.slice(2); else o.org = id; return o; }
    function sheetHtml(id) {
      var x = S[id];
      if (!x || !x.total) { var em = x && document.querySelector('.oaud[data-aud="' + id + '"][data-audempty]'); return em ? '<p class="note">' + esc(em.dataset.audempty) + '</p>' : ''; }
      var d = x.rows[0] && x.rows[0].published ? fmtDate(x.rows[0].published) : "—";
      var s = '<h3>' + esc(tt("audH")) + '</h3><p class="regsum">' + esc(tt(x.total === 1 ? "audSum1" : "audSum", { n: fmtN(x.total), d: d })) + '</p>' +
        '<ul class="regl">' + x.rows.map(function (r) { return row(r, true); }).join("") + '</ul>';
      if (x.rows.length < x.total) s += '<button type="button" class="btn sm" data-audsmore="' + esc(id) + '">' + esc(tt("audMore", { n: fmtN(Math.min(10, x.total - x.rows.length)) })) + '</button>';
      return s + src();
    }
    function paint(id) { Array.prototype.forEach.call(document.querySelectorAll('.oaud[data-aud="' + id + '"]'), function (e) { e.innerHTML = sheetHtml(id); }); }
    function fill() {
      var els = document.querySelectorAll(".oaud[data-aud]:not([data-done])"); if (!els.length) return;
      Array.prototype.forEach.call(els, function (e) {
        e.setAttribute("data-done", ""); var id = e.dataset.aud;
        if (S[id]) { e.innerHTML = sheetHtml(id); return; }
        api(q(id, { limit: 5 })).then(function (r) { S[id] = { rows: r.rows, total: r.total }; paint(id); }, function () {});
      });
    }
    document.addEventListener("click", function (e) {
      var m = e.target.closest && e.target.closest("[data-audsmore]"); if (!m) return;
      var id = m.dataset.audsmore, x = S[id]; if (!x) return;
      m.disabled = true;
      api(q(id, { limit: 10, offset: x.rows.length })).then(function (r) { x.rows = x.rows.concat(r.rows); paint(id); }, function () { m.disabled = false; });
    });
    new MutationObserver(function () { if (document.querySelector(".oaud[data-aud]:not([data-done])")) fill(); }).observe(document.body, { childList: true, subtree: true });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { head(); Object.keys(S).forEach(paint); }, 0); });
    // Un solo registro por su número, para «Lo más reciente»
    function one(n) {
      return api({ q: n, limit: 20 }).then(function (r) {
        var x = r.rows.filter(function (x) { return String(x.number) === String(n); })[0]; if (!x) throw new Error(n + " no está en la base");
        return { html: '<ul class="regl">' + row(x, false) + '</ul>' };
      });
    }
    return { slot: slot, one: one, start: start };
  })();
