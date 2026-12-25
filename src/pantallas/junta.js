  // Documentos de la Junta de Supervisión Fiscal: su biblioteca oficial (documentlibrary.oversightboard.pr.gov), en
  // cuatro listas: biblioteca (en español y en inglés), solicitudes de cambio de presupuesto, contratos revisados y
  // revisión de leyes nuevas. Todo tal como lo publica la Junta; cada archivo con copia exacta en R2 (por tandas: uno
  // que aún no se copió abre el enlace de la Junta). Datos: scripts/jsf_documentos.py → tablas oversight_documents y
  // oversight_files (o data/fuentes/jsf-documentos.json si la base no responde; BateySupabase.jsf).
  // En el repertorio de fuentes, un buscador por lista (JSF.mount); en la ficha de cada entidad del organigrama, sus
  // solicitudes de presupuesto y sus contratos revisados (solo si la entidad de la Junta está atada: el mismo nombre o
  // revisada a mano en jsf-entidades.json).
  var JSF = (function () {
    Object.assign(UI.es, { jsfH: "Junta de Supervisión Fiscal", jsfQ: "Buscar por título, entidad o tema", jsfKL: "Tipo de documento", jsfKAll: "Todos los tipos",
      jsfL_biblioteca: "Biblioteca de documentos", jsfL_presupuesto: "Cambios de presupuesto", jsfL_contratos: "Contratos revisados", jsfL_leyes: "Revisión de leyes nuevas",
      jsfS_biblioteca: "Cartas, planes fiscales, presupuestos, resoluciones, minutas e informes de la Junta, en español y en inglés.",
      jsfS_presupuesto: "Cada solicitud de una entidad para mover o cambiar su presupuesto, con la respuesta de la Junta.",
      jsfS_contratos: "Cada contrato que la Junta revisó: entidad, contraparte, monto y resultado.",
      jsfS_leyes: "Las leyes nuevas que la Junta revisó contra el plan fiscal (sección 204 de PROMESA).",
      jsfCount: "{n} registros", jsfCountQ: "{m} de {n} registros", jsfMore: "Ver {n} más", jsfNone: "Ningún registro coincide con la búsqueda.",
      jsfLoading: "Cargando…", jsfFail: "No se pudieron cargar los documentos de la Junta. Intente de nuevo más tarde.",
      jsfEn: "en inglés", jsfView: "Ver", jsfDl: "Descargar", jsfOrig: "Ver en la Junta", jsfSol: "Solicitud", jsfResp: "Respuesta de la Junta", jsfDoc: "Documento",
      jsfFY: "año fiscal {y}", jsfAmt: "monto: {m}", jsfClosed: "cerrada el {d}", jsfDone: "revisado el {d}", jsfCounter: "con {c}",
      jsfLaw: "aprobada el {a}; certificada el {c}", jsfLawRev: "; revisada el {d}",
      jsfSrc: "Fuente: {a}. Títulos, entidades y estatus van tal como los publica la Junta (muchos solo en inglés). Cada archivo tiene copia exacta en Borinquen; mientras se copia, abre el de la Junta.",
      jsfSrcA: "biblioteca de documentos de la Junta de Supervisión Fiscal",
      jsfSheetSum: "{p} solicitudes de cambio de presupuesto y {c} contratos revisados por la Junta de Supervisión Fiscal.", jsfSheetP: "Cambios de presupuesto", jsfSheetC: "Contratos revisados",
      odFed: "Federal (Ley PROMESA): sus documentos, los cambios de presupuesto y los contratos que revisa" });
    Object.assign(UI.en, { jsfH: "Financial Oversight Board", jsfQ: "Search by title, entity or topic", jsfKL: "Document type", jsfKAll: "All types",
      jsfL_biblioteca: "Document library", jsfL_presupuesto: "Budget changes", jsfL_contratos: "Reviewed contracts", jsfL_leyes: "New law reviews",
      jsfS_biblioteca: "The Board's letters, fiscal plans, budgets, resolutions, minutes and reports, in Spanish and English.",
      jsfS_presupuesto: "Every request by an entity to move or change its budget, with the Board's response.",
      jsfS_contratos: "Every contract the Board reviewed: entity, counterparty, amount and outcome.",
      jsfS_leyes: "New laws the Board reviewed against the fiscal plan (PROMESA section 204).",
      jsfCount: "{n} records", jsfCountQ: "{m} of {n} records", jsfMore: "Show {n} more", jsfNone: "No records match the search.",
      jsfLoading: "Loading…", jsfFail: "The Board's documents could not be loaded. Try again later.",
      jsfEn: "Spanish only", jsfView: "View", jsfDl: "Download", jsfOrig: "View at the Board", jsfSol: "Request", jsfResp: "Board response", jsfDoc: "Document",
      jsfFY: "fiscal year {y}", jsfAmt: "amount: {m}", jsfClosed: "closed {d}", jsfDone: "reviewed {d}", jsfCounter: "with {c}",
      jsfLaw: "approved {a}; certified {c}", jsfLawRev: "; reviewed {d}",
      jsfSrc: "Source: {a}. Titles, entities and statuses are as published by the Board. Every file has an exact copy in Borinquen; while it is being copied, the Board's file opens.",
      jsfSrcA: "Financial Oversight and Management Board document library",
      jsfSheetSum: "{p} budget change requests and {c} contracts reviewed by the Financial Oversight Board.", jsfSheetP: "Budget changes", jsfSheetC: "Reviewed contracts",
      odFed: "Federal (PROMESA): its documents, budget changes and the contracts it reviews" });
    var PAGE = 20, SRC = ((D.rulesSources || {}).jsf || [])[0] || null;
    // Tipos de la biblioteca: [en español, en inglés], tal como los escribe la Junta en cada lista
    var TIPOS = [["Cartas", "Letters"], ["Planes Fiscales", "Fiscal Plans"], ["Presupuestos", "Budgets"], ["Resoluciones", "Board Resolutions"],
      ["Minutas, agendas y materiales relacionados de reuniones", "Meeting Minutes"], ["Comunicados Publicos", "General Releases"], ["JSAF Reportes", "FOMB Reports"],
      ["Contratos", "Contracts"], ["Divulgaciones Financieras", "Financial Disclosures"], ["Deuda", "Debt"], ["Comentarios Publicos", "Public Comments"],
      ["Solicitud de Propuestas", "RFPs"], ["Politicas", "Policies"], ["Recomendaciones 205", "205 Recommendations"], ["Otros", "Other"]];
    function api(o) { return window.BateySupabase && BateySupabase.jsf ? BateySupabase.jsf(o) : Promise.reject(new Error("sin datos")); }
    function src() { return SRC ? '<p class="note">' + tt("jsfSrc", { a: fuA(SRC.u, esc(tt("jsfSrcA")), esc(SRC.t)) }) + '</p>' : ''; }
    function amt(v) { return v == null ? "" : money(v / 1000); }
    function title(r) {
      var es = lang === "es", t = es ? r.title_es || r.title_en : r.title_en || r.title_es;
      var other = es ? !r.title_es : !r.title_en;
      return esc(t || "—") + (other && t ? ' <span class="rst">' + esc(tt("jsfEn")) + '</span>' : '');
    }
    function fileBtn(f, lbl, r) {
      var nm = f.name || (f.path || f.original || "").split("/").pop();
      if (f.path && /\.pdf$/i.test(f.path)) {
        var k = DOCV.push({ type: "jsf", title_es: (r.title_es || r.title_en || r.entity || "Junta de Supervisión Fiscal"), title_en: (r.title_en || r.title_es || r.entity || "Financial Oversight Board"),
          date: r.date, file: nm, bytes: f.bytes, path: f.path, url: f.url, original: f.original }) - 1;
        return '<button type="button" class="btn sm" data-docv="' + k + '">' + esc(lbl) + '</button>';
      }
      if (f.path) return '<a class="btn sm" href="' + esc(f.url) + '" download="' + esc(nm) + '">' + esc(lbl) + ' (' + esc(f.path.split(".").pop().toUpperCase()) + ')</a>';
      return '<a class="btn sm" href="' + esc(f.original) + '" target="_blank" rel="noopener">' + esc(lbl) + ' &#8599;</a>';
    }
    function row(r, inSheet) {
      var es = lang === "es", d = r.date ? fmtDate(r.date) : "", meta = [], head = "", body = "";
      var ent = r.entity && !inSheet ? (r.org ? '<button type="button" data-regorg="' + esc(r.org) + '">' + esc(r.entity) + '</button>' : esc(r.entity)) : "";
      if (r.list === "biblioteca") {
        head = '<b>' + esc(d) + '</b>' + ((es ? r.type_es || r.type_en : r.type_en || r.type_es) ? '<span class="rst">' + esc(es ? r.type_es || r.type_en : r.type_en || r.type_es) + '</span>' : '');
        body = '<p class="rt" data-regt>' + title(r) + '</p>';
      } else if (r.list === "presupuesto") {
        head = '<b>' + (r.fy ? esc(tt("jsfFY", { y: r.fy.replace(/^FY\s*/, "") })) : '') + '</b>' + (r.status ? '<span class="rst">' + esc(r.status) + '</span>' : '');
        meta = [ent, r.amount != null ? esc(tt("jsfAmt", { m: amt(r.amount) })) : "", d ? esc(tt("jsfClosed", { d: d })) : ""];
        body = r.cat_en ? '<p class="rt" data-regt>' + esc(r.cat_en.replace(/\n+/g, " · ")) + '</p>' : '';
      } else if (r.list === "contratos") {
        head = '<b>' + esc(r.counterpart || "—") + '</b>' + (r.status ? '<span class="rst">' + esc(r.status) + '</span>' : '');
        meta = [ent, r.amount != null ? esc(tt("jsfAmt", { m: amt(r.amount) })) : "", d ? esc(tt("jsfDone", { d: d })) : ""];
      } else {
        var x = r.detail || {};
        head = '<b>' + esc(r.law || "") + '</b>' + (r.status ? '<span class="rst">' + esc(r.status) + '</span>' : '');
        meta = [x.aprobada || x.certificada ? esc(tt("jsfLaw", { a: x.aprobada ? fmtDate(x.aprobada) : "—", c: x.certificada ? fmtDate(x.certificada) : "—" }) + (x.revisada ? tt("jsfLawRev", { d: fmtDate(x.revisada) }) : "")) : "",
          x.impacto ? esc(x.impacto) : "", x.evaluacion ? esc(x.evaluacion) : ""];
      }
      meta = meta.filter(Boolean);
      var b = r.files.map(function (f) { return fileBtn(f, tt(f.role === "solicitud" ? "jsfSol" : f.role === "respuesta" ? "jsfResp" : r.list === "biblioteca" ? "jsfView" : "jsfDoc"), r); }).join("");
      return '<li><div class="rh">' + head + '</div>' + body + (meta.length ? '<p class="re">' + meta.join(' · ') + '</p>' : '') + (b ? '<p class="docb">' + b + '</p>' : '') + '</li>';
    }
    // ----- Repertorio de fuentes: buscador de una lista -----
    function mount(box, list) {
      var G = { q: "", k: -1, rows: [], total: null, all: null, err: false, seq: 0 };
      function head() {
        box.innerHTML = '<p class="note">' + esc(tt("jsfS_" + list)) + '</p><form class="regf" data-jsff role="search"><input class="search" type="search" autocomplete="off" aria-label="' + esc(tt("jsfQ")) + '" placeholder="' + esc(tt("jsfQ")) + '" value="' + esc(G.q) + '">' +
          (list === "biblioteca" ? '<select aria-label="' + esc(tt("jsfKL")) + '"><option value="-1">' + esc(tt("jsfKAll")) + '</option>' + TIPOS.map(function (t, i) { return '<option value="' + i + '"' + (G.k === i ? ' selected' : '') + '>' + esc(lang === "es" ? t[0] : t[1]) + '</option>'; }).join("") + '</select>' : '') +
          '<button class="btn primary" type="submit">' + esc(tt("lawsGo")) + '</button></form><div class="lawlist" data-jsfl aria-live="polite"></div>' + src();
        paint();
      }
      function paint() {
        var el = box.querySelector("[data-jsfl]"); if (!el) return;
        if (G.err) { el.innerHTML = '<p class="note">' + esc(tt("jsfFail")) + '</p>'; return; }
        if (G.total == null) { el.innerHTML = '<p class="note">' + esc(tt("jsfLoading")) + '</p>'; return; }
        var filt = G.q.trim() || G.k >= 0;
        var h = '<p class="regsum">' + esc(filt && G.all != null ? tt("jsfCountQ", { m: fmtN(G.total), n: fmtN(G.all) }) : tt("jsfCount", { n: fmtN(G.total) })) + '</p>';
        h += '<ul class="regl">' + G.rows.map(function (r) { return row(r, false); }).join("") + '</ul>';
        if (!G.total) h += '<p class="note">' + esc(tt("jsfNone")) + '</p>';
        else if (G.rows.length < G.total) h += '<button type="button" class="btn sm" data-jsfmore>' + esc(tt("jsfMore", { n: fmtN(Math.min(PAGE, G.total - G.rows.length)) })) + '</button>';
        el.innerHTML = h;
      }
      function get(more) {
        var my = ++G.seq;
        if (!more) G.rows = [];
        api({ list: list, q: G.q, type: G.k >= 0 ? TIPOS[G.k] : null, limit: PAGE, offset: G.rows.length }).then(function (r) {
          if (my !== G.seq) return;
          G.err = false; G.total = r.total; G.rows = G.rows.concat(r.rows); if (G.all == null && !G.q.trim() && G.k < 0) G.all = r.total; paint();
        }, function () { if (my !== G.seq) return; G.err = true; paint(); });
      }
      var tq = null;
      box.addEventListener("input", function (e) { if (e.target.type !== "search") return; G.q = e.target.value; clearTimeout(tq); tq = setTimeout(function () { get(false); }, 300); });
      box.addEventListener("change", function (e) { if (e.target.tagName === "SELECT") { G.k = +e.target.value; get(false); } });
      box.addEventListener("submit", function (e) { e.preventDefault(); var q = box.querySelector("input[type=search]"); q.blur(); G.q = q.value; clearTimeout(tq); get(false); });
      box.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-jsfmore]")) get(true); });
      head(); get(false);
      return { relabel: head };
    }
    // ----- Ficha de cada entidad del organigrama -----
    var S = {};
    function slot(id) { return '<div class="oreg ojsf" data-jsf="' + esc(id) + '"></div>'; }
    function part(id, l) {
      var x = S[id][l]; if (!x || !x.total) return '';
      var s = '<h4>' + esc(tt(l === "presupuesto" ? "jsfSheetP" : "jsfSheetC")) + '</h4><ul class="regl">' + x.rows.map(function (r) { return row(r, true); }).join("") + '</ul>';
      if (x.rows.length < x.total) s += '<button type="button" class="btn sm" data-jsfsmore="' + esc(id) + '|' + l + '">' + esc(tt("jsfMore", { n: fmtN(Math.min(10, x.total - x.rows.length)) })) + '</button>';
      return s;
    }
    function sheetHtml(id) {
      var x = S[id]; if (!x || !x.presupuesto || !x.contratos) return '';
      var p = x.presupuesto.total, c = x.contratos.total;
      if (!p && !c) return '';
      return '<h3>' + esc(tt("jsfH")) + '</h3><p class="regsum">' + esc(tt("jsfSheetSum", { p: fmtN(p), c: fmtN(c) })) + '</p>' + part(id, "presupuesto") + part(id, "contratos") + src();
    }
    function paintS(id) { Array.prototype.forEach.call(document.querySelectorAll('.ojsf[data-jsf="' + id + '"]'), function (e) { e.innerHTML = sheetHtml(id); }); }
    function fill() {
      var els = document.querySelectorAll(".ojsf[data-jsf]:not([data-done])"); if (!els.length) return;
      Array.prototype.forEach.call(els, function (e) {
        e.setAttribute("data-done", ""); var id = e.dataset.jsf;
        if (S[id]) { e.innerHTML = sheetHtml(id); return; }
        S[id] = {};
        ["presupuesto", "contratos"].forEach(function (l) {
          api({ list: l, org: id, limit: 5 }).then(function (r) { S[id][l] = { rows: r.rows, total: r.total }; paintS(id); }, function () { S[id][l] = { rows: [], total: 0 }; paintS(id); });
        });
      });
    }
    document.addEventListener("click", function (e) {
      var o = e.target.closest && e.target.closest("[data-jsfo]"); if (o) { FUE.openDb(o.dataset.jsfo); return; }
      var m = e.target.closest && e.target.closest("[data-jsfsmore]"); if (!m) return;
      var k = m.dataset.jsfsmore.split("|"), id = k[0], l = k[1], x = S[id] && S[id][l]; if (!x) return;
      m.disabled = true;
      api({ list: l, org: id, limit: 10, offset: x.rows.length }).then(function (r) { x.rows = x.rows.concat(r.rows); paintS(id); }, function () { m.disabled = false; });
    });
    new MutationObserver(function () { if (document.querySelector(".ojsf[data-jsf]:not([data-done])")) fill(); }).observe(document.body, { childList: true, subtree: true });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { Object.keys(S).forEach(paintS); }, 0); });
    // Lo de un día en una lista, para «Lo más reciente»: un documento (u = su enlace en la Junta) o, sin u, todos los de ese día
    function day(list, date, u) {
      return api({ list: list, date: date, limit: 200 }).then(function (r) {
        var L = u ? r.rows.filter(function (x) { return x.files.some(function (f) { return f.original === u; }); }).slice(0, 1) : r.rows;
        if (!L.length) throw new Error("no está en la base");
        return { html: '<ul class="regl">' + L.map(function (x) { return row(x, false); }).join("") + '</ul>' };
      });
    }
    return { slot: slot, day: day, mount: mount, LISTAS: ["biblioteca", "presupuesto", "contratos", "leyes"] };
  })();
