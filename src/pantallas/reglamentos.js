  // Reglamentos de las agencias: cada reglamento radicado en el Departamento de Estado (Registro de Reglamentos,
  // Ley 38-2017), con el estatus y el título tal como los escribe el registro y su documento (copia exacta en R2
  // para los radicados desde 2025; los anteriores, enlace al PDF oficial). Datos: scripts/estado_reglamentos.py →
  // tabla regulations (o data/fuentes/reglamentos-estado.json si la base no responde; BateySupabase.regulations).
  // En Gobierno, un buscador (#regentry); en la ficha de cada entidad del organigrama, sus reglamentos (solo si la
  // agencia del registro está atada a la entidad: el mismo nombre o revisado a mano en reglamentos-agencias.json).
  var REGL = (function () {
    Object.assign(UI.es, { regEyebrow: "Reglamentos", regTitle: "Reglamentos de las agencias", regSub: "Cada reglamento radicado en el Departamento de Estado, con su estatus y su documento oficial. Busque por número, agencia o tema.",
      regQ: "Número, agencia o tema", regStL: "Estatus", regSt_active: "Activo", regSt_amended: "Enmendado", regSt_repealed: "Derogado", regStNone: "Sin estatus en el registro", regStActive: "Activos", regStAmended: "Enmendados", regStRepealed: "Derogados", regStAll: "Todos",
      regCount: "{n} reglamentos", regCountQ: "{m} de {n} reglamentos", regN: "Reglamento {n}", regFiled: "radicado el {d}", regFiledT: "radicado: «{d}» (así en el registro)",
      regView: "Ver el reglamento", regViewEn: "Versión en inglés", regOrig: "Ver en el registro oficial", regOrigEn: "Versión en inglés (registro oficial)", regMore: "Ver {n} más", regNone: "Ningún reglamento coincide con la búsqueda.",
      regLoading: "Cargando los reglamentos…", regFail: "No se pudieron cargar los reglamentos. Intente de nuevo más tarde.", regSrc: "Fuente: {a}. El título y el estatus van tal como los escribe el registro. Los radicados desde 2025 tienen copia exacta en Borinquen; los anteriores abren el PDF del registro.", regSrcA: "Registro de Reglamentos del Departamento de Estado",
      regH: "Reglamentos", regSum: "{n} reglamentos de esta entidad en el registro del Departamento de Estado; {a} activos.", regSum1: "1 reglamento de esta entidad en el registro del Departamento de Estado ({s})." });
    Object.assign(UI.en, { regEyebrow: "Regulations", regTitle: "Agency regulations", regSub: "Every regulation filed with the Department of State, with its status and official document. Search by number, agency or topic.",
      regQ: "Number, agency or topic", regStL: "Status", regSt_active: "Active", regSt_amended: "Amended", regSt_repealed: "Repealed", regStNone: "No status in the registry", regStActive: "Active", regStAmended: "Amended", regStRepealed: "Repealed", regStAll: "All",
      regCount: "{n} regulations", regCountQ: "{m} of {n} regulations", regN: "Regulation {n}", regFiled: "filed {d}", regFiledT: "filed: “{d}” (as written in the registry)",
      regView: "View the regulation", regViewEn: "English version", regOrig: "View in the official registry", regOrigEn: "English version (official registry)", regMore: "Show {n} more", regNone: "No regulations match the search.",
      regLoading: "Loading the regulations…", regFail: "The regulations could not be loaded. Try again later.", regSrc: "Source: {a}. Titles (in Spanish) and status are as written in the registry. Those filed since 2025 have an exact copy in Borinquen; older ones open the registry's PDF.", regSrcA: "Department of State Registry of Regulations",
      regH: "Regulations", regSum: "{n} regulations from this entity in the Department of State registry; {a} active.", regSum1: "1 regulation from this entity in the Department of State registry ({s})." });
    var PAGE = 20, SRC = ((D.rulesSources || {}).regs || [])[0] || null, ST = ["active", "amended", "repealed", "all"];
    var box = document.getElementById("regentry");
    var G = { q: "", st: "active", shown: false, rows: [], total: null, all: null, err: false, seq: 0, busy: false };
    function api(o) { return window.BateySupabase && BateySupabase.regulations ? BateySupabase.regulations(o) : Promise.reject(new Error("sin datos")); }
    function stLbl(r) { return r.status ? tt("regSt_" + r.status) : (r.statusEs || tt("regStNone")); }
    function src() { return SRC ? '<p class="note">' + tt("regSrc", { a: fuA(SRC.u, esc(tt("regSrcA")), esc(SRC.t)) }) + '</p>' : ''; }
    function row(r, inSheet) {
      var k = r.doc ? DOCV.push(r.doc) - 1 : -1, ke = r.docEn ? DOCV.push(r.docEn) - 1 : -1;
      var ag = r.org && !inSheet ? '<button type="button" data-regorg="' + esc(r.org) + '">' + esc(r.agency) + '</button>' : esc(r.agency);
      var date = r.filed ? tt("regFiled", { d: fmtDate(r.filed) }) : r.filedText ? tt("regFiledT", { d: r.filedText }) : "";
      var s = '<li><div class="rh"><b>' + esc(tt("regN", { n: r.number })) + '</b><span class="rst' + (r.status === "active" ? " active" : "") + '">' + esc(stLbl(r)) + '</span></div>' +
        '<p class="rt" data-regt title="' + esc(r.title) + '">' + esc(r.title) + '</p><p class="re">' + ag + (date ? ' · ' + esc(date) : '') + '</p><p class="docb">';
      if (k >= 0) s += '<button type="button" class="btn sm" data-docv="' + k + '">' + esc(tt("regView")) + '</button>';
      else if (r.pdf) s += '<a class="btn sm" href="' + esc(r.pdf) + '" target="_blank" rel="noopener">' + esc(tt("regOrig")) + ' &#8599;</a>';
      if (ke >= 0) s += '<button type="button" class="btn sm" data-docv="' + ke + '">' + esc(tt("regViewEn")) + '</button>';
      else if (r.pdfEn) s += '<a class="btn sm" href="' + esc(r.pdfEn) + '" target="_blank" rel="noopener">' + esc(tt("regOrigEn")) + ' &#8599;</a>';
      return s + '</p></li>';
    }
    // ----- Gobierno: buscador de todos los reglamentos -----
    function head() {
      if (!box) return;
      box.innerHTML = '<div><p class="eyebrow">' + esc(tt("regEyebrow")) + '</p><h3 id="regT">' + esc(tt("regTitle")) + '</h3><p class="note">' + esc(tt("regSub")) + '</p></div>' +
        '<form class="regf" id="regFind" role="search"><label class="sr" for="regQ">' + esc(tt("regQ")) + '</label><input id="regQ" class="search" type="search" autocomplete="off" placeholder="' + esc(tt("regQ")) + '" value="' + esc(G.q) + '">' +
        '<label class="sr" for="regSt">' + esc(tt("regStL")) + '</label><select id="regSt">' + ST.map(function (k) { return '<option value="' + k + '"' + (G.st === k ? ' selected' : '') + '>' + esc(tt({ active: "regStActive", amended: "regStAmended", repealed: "regStRepealed", all: "regStAll" }[k])) + '</option>'; }).join("") + '</select>' +
        '<button class="btn primary" type="submit">' + esc(tt("lawsGo")) + '</button></form><div class="lawlist" id="regList" aria-live="polite"></div>' + src();
      list();
    }
    function list() {
      var el = box && document.getElementById("regList"); if (!el) return;
      if (G.err) { el.innerHTML = '<p class="note">' + esc(tt("regFail")) + '</p>'; return; }
      if (G.total == null) { el.innerHTML = '<p class="note">' + esc(tt("regLoading")) + '</p>'; return; }
      var filt = G.q.trim() || G.st !== "all";
      var lbl = filt && G.all != null ? tt("regCountQ", { m: fmtN(G.total), n: fmtN(G.all) }) : tt("regCount", { n: fmtN(G.total) });
      var h = '<button type="button" class="lawtog" data-regtog aria-expanded="' + G.shown + '" aria-controls="regUl"><span>' + esc(lbl) + '</span><b>' + esc(tt(G.shown ? "lawsHide" : "lawsShow")) + '</b></button>';
      if (G.shown) {
        h += '<ul class="regl" id="regUl">' + G.rows.map(function (r) { return row(r, false); }).join("") + '</ul>';
        if (!G.total) h += '<p class="note">' + esc(tt("regNone")) + '</p>';
        else if (G.rows.length < G.total) h += '<button type="button" class="btn sm" data-regmore>' + esc(tt("regMore", { n: fmtN(Math.min(PAGE, G.total - G.rows.length)) })) + '</button>';
      }
      el.innerHTML = h;
    }
    function fetchG(more) {
      var my = ++G.seq;
      if (!more) { G.rows = []; }
      api({ q: G.q, status: G.st, limit: PAGE, offset: G.rows.length }).then(function (r) {
        if (my !== G.seq) return;
        G.err = false; G.total = r.total; G.rows = G.rows.concat(r.rows); list();
      }, function () { if (my !== G.seq) return; G.err = true; list(); });
    }
    // Se pide al abrir esta base en «Fuentes», no al abrir la app: es de las consultas más pesadas
    var started = false;
    function start() {
      if (started || !box) return; started = true;
      api({ status: "all", limit: 1 }).then(function (r) { G.all = r.total; list(); }, function () {});
      fetchG(false);
    }
    if (box) {
      head();
      var tq = null;
      box.addEventListener("input", function (e) {
        if (e.target.id !== "regQ") return;
        G.q = e.target.value; if (G.q.trim()) G.shown = true;
        clearTimeout(tq); tq = setTimeout(function () { fetchG(false); }, 300);
      });
      box.addEventListener("change", function (e) { if (e.target.id === "regSt") { G.st = e.target.value; G.shown = true; fetchG(false); } });
      box.addEventListener("submit", function (e) { if (e.target.id !== "regFind") return; e.preventDefault(); var q = document.getElementById("regQ"); q.blur(); G.q = q.value; G.shown = true; clearTimeout(tq); fetchG(false); });
      box.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        if (t.closest("[data-regtog]")) { G.shown = !G.shown; list(); return; }
        if (t.closest("[data-regmore]")) { fetchG(true); return; }
      });
    }
    // Título completo al tocarlo; la agencia abre su ficha en Estructura
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-regt]"); if (t) { t.classList.toggle("open"); return; }
      var o = e.target.closest && e.target.closest("[data-regorg]"); if (o) { e.preventDefault(); openSheet(o.dataset.regorg); }
    });
    // ----- Ficha de cada entidad del organigrama -----
    var S = {};
    function slot(id) { return '<div class="oreg" data-reg="' + esc(id) + '"></div>'; }
    function sheetHtml(id) {
      var x = S[id];
      if (!x || !x.total) return '';
      var s = '<h3>' + esc(tt("regH")) + '</h3><p class="regsum">' + esc(x.total === 1 ? tt("regSum1", { s: stLbl(x.rows[0]) }) : tt("regSum", { n: fmtN(x.total), a: fmtN(x.active) })) + '</p>' +
        '<ul class="regl">' + x.rows.map(function (r) { return row(r, true); }).join("") + '</ul>';
      if (x.rows.length < x.total) s += '<button type="button" class="btn sm" data-regsmore="' + esc(id) + '">' + esc(tt("regMore", { n: fmtN(Math.min(10, x.total - x.rows.length)) })) + '</button>';
      return s + src();
    }
    function paint(id) { Array.prototype.forEach.call(document.querySelectorAll('.oreg[data-reg="' + id + '"]'), function (e) { e.innerHTML = sheetHtml(id); }); }
    function fill() {
      var els = document.querySelectorAll(".oreg[data-reg]:not([data-done])"); if (!els.length) return;
      Array.prototype.forEach.call(els, function (e) {
        e.setAttribute("data-done", ""); var id = e.dataset.reg;
        if (S[id]) { e.innerHTML = sheetHtml(id); return; }
        Promise.all([api({ org: id, status: "all", limit: 5 }), api({ org: id, status: "active", limit: 1 })]).then(function (r) {
          S[id] = { rows: r[0].rows, total: r[0].total, active: r[1].total }; paint(id);
        }, function () {});
      });
    }
    document.addEventListener("click", function (e) {
      var m = e.target.closest && e.target.closest("[data-regsmore]"); if (!m) return;
      var id = m.dataset.regsmore, x = S[id]; if (!x) return;
      m.disabled = true;
      api({ org: id, status: "all", limit: 10, offset: x.rows.length }).then(function (r) { x.rows = x.rows.concat(r.rows); paint(id); }, function () { m.disabled = false; });
    });
    new MutationObserver(function () { if (document.querySelector(".oreg[data-reg]:not([data-done])")) fill(); }).observe(document.body, { childList: true, subtree: true });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { head(); Object.keys(S).forEach(paint); }, 0); });
    // Un solo registro por su número, para «Lo más reciente»
    function one(n) {
      return api({ q: n, status: "all", limit: 20 }).then(function (r) {
        var x = r.rows.filter(function (x) { return String(x.number) === String(n); })[0]; if (!x) throw new Error(n + " no está en la base");
        return { html: '<ul class="regl">' + row(x, false) + '</ul>' };
      });
    }
    return { slot: slot, one: one, start: start };
  })();
