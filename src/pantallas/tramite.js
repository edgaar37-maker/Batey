  // Proyectos de ley en trámite (aprobado por el dueño el 28 dic. 2026): «Leyes | En trámite» en la pestaña Leyes, ruta
  // #gobierno/leyes/tramite. Los del cuatrienio 2025–2029 que todavía no son ley y siguen vivos según SUTRA, los más
  // avanzados primero; se piden a la base de 50 en 50 (BateySupabase.tramite). Usa las clases de la lista de leyes.
  var TRAM = (function () {
    Object.assign(UI.es, { trSw: "Leyes o proyectos en trámite", trLaws: "Leyes", trBills: "En trámite", trTitle: "Proyectos de ley, {t}", trStep: "Etapa", trAll: "Todas", trCount: "{n} proyectos, los más avanzados primero", trCountQ: "{m} de {n} proyectos",
      trNone: "Ningún proyecto en trámite coincide.", trFail: "La base de datos no respondió.", trLoading: "Cargando los proyectos…", trAmend: "Enmienda",
      tr_fortaleza: "En La Fortaleza", tr_ambos: "Aprobado por ambos cuerpos", tr_conferencia: "Falta acuerdo entre cuerpos", tr_devuelto: "Devuelto o en reconsideración", tr_cuerpo: "Aprobado por un cuerpo", tr_comision: "En comisión", tr_radicada: "Radicado",
      tr_aprobada_senado: "Aprobado por el Senado", tr_aprobada_camara: "Aprobado por la Cámara",
      trNot: "Propuesto, todavía no es ley.", trN: "El texto puede cambiar.", trN_fortaleza: "Falta la decisión de quien gobierna.", trN_conferencia: "Los dos cuerpos lo aprobaron, pero falta que acuerden un solo texto en un Comité de Conferencia.",
      trN_devuelto: "Llegó a La Fortaleza y después se devolvió, se pidió de vuelta o se reconsideró.",
      trP0: "Radicado", trPs: "Aprobó Senado", trPh: "Aprobó Cámara", trPf: "La Fortaleza", trDone: "completado", trPend: "pendiente" });
    Object.assign(UI.en, { trSw: "Laws or pending bills", trLaws: "Laws", trBills: "Pending", trTitle: "Bills, {t}", trStep: "Stage", trAll: "All", trCount: "{n} bills, furthest along first", trCountQ: "{m} of {n} bills",
      trNone: "No pending bill matches.", trFail: "The database did not respond.", trLoading: "Loading the bills…", trAmend: "Amendment",
      tr_fortaleza: "With the governor", tr_ambos: "Passed by both chambers", tr_conferencia: "Chambers have not agreed", tr_devuelto: "Returned or reconsidered", tr_cuerpo: "Passed by one chamber", tr_comision: "In committee", tr_radicada: "Filed",
      tr_aprobada_senado: "Passed by the Senate", tr_aprobada_camara: "Passed by the House",
      trNot: "Proposed, not yet law.", trN: "The text may change.", trN_fortaleza: "The governor's decision is pending.", trN_conferencia: "Both chambers passed it, but they still have to agree on a single text in a conference committee.",
      trN_devuelto: "It reached the governor and was then returned, requested back or reconsidered.",
      trP0: "Filed", trPs: "Passed Senate", trPh: "Passed House", trPf: "Governor", trDone: "done", trPend: "pending" });
    var STEPS = ["fortaleza", "ambos", "conferencia", "devuelto", "cuerpo", "comision", "radicada"], TERM = "2025", PAGE = 50;
    var sec = document.getElementById("lawentry"), sw = document.getElementById("lawSw"), h3 = document.getElementById("tramT"), form = document.getElementById("tramFind"), q = document.getElementById("tramQ"),
      flt = document.getElementById("tramCl"), box = document.getElementById("tramList");
    var step = "", R = null, rows = [], seq = 0, wait = false, fail = false, shown = true, timer = null, on = false;
    var N = function (n) { return n.toLocaleString("es-PR"); };
    // Lo llama renderElec(): el selector solo sale en el cuatrienio que tiene proyectos en la app
    function sync() {
      var has = ELEC.term === TERM;
      if (!has) ELEC.lsub = "";
      on = has && ELEC.lsub === "tram"; sw.hidden = !has; sec.classList.toggle("tram", on);
      heads(); if (on && !R && !wait && !fail) ask();
    }
    // Vuelve a «Leyes»: al abrir una ley desde otra pantalla o desde la búsqueda
    function off() { if (ELEC.lsub) { ELEC.lsub = ""; sync(); } }
    function heads() {
      sw.setAttribute("aria-label", tt("trSw"));
      sw.innerHTML = [["", "trLaws"], ["tram", "trBills"]].map(function (x) { return '<button class="tab" type="button" data-lsub="' + x[0] + '" aria-pressed="' + ((x[0] === "tram") === on) + '">' + esc(tt(x[1])) + '</button>'; }).join("");
      h3.textContent = tt("trTitle", { t: "2025\u20132029" });
    }
    function ask(more) {
      var me = ++seq; wait = true; fail = false; if (!more) rows = []; render();
      return BateySupabase.tramite({ step: step, q: q.value, limit: PAGE, offset: rows.length }).then(function (r) {
        if (me !== seq) return; wait = false; R = r; rows = rows.concat(r.rows); renderCl(); render();
      }, function () { if (me === seq) { wait = false; fail = true; render(); } });
    }
    function renderCl() {
      var had = document.activeElement && document.activeElement.id === "tramS";
      flt.innerHTML = '<div class="lclrow"><label class="lcf"><span class="lcll">' + esc(tt("trStep")) + '</span><select class="lsel" id="tramS"><option value="">' + esc(tt("trAll")) + '</option>' +
        STEPS.filter(function (k) { return R && (R.steps[k] || k === step); }).map(function (k) { return '<option value="' + k + '"' + (k === step ? " selected" : "") + '>' + esc(tt("tr_" + k)) + ' (' + N(R.steps[k] || 0) + ')</option>'; }).join("") + '</select></label></div>';
      if (had) document.getElementById("tramS").focus({ preventScroll: true });
    }
    function tag(b) { return tt("tr_" + (b.step === "cuerpo" ? b.stage : b.step)); }
    // Radicado → cuerpo de origen → el otro cuerpo → La Fortaleza
    function track(b) {
      var sen = /del S\./.test(b.code), k = { radicada: 1, comision: 1, cuerpo: 2, ambos: 3, conferencia: 3, devuelto: 3, fortaleza: 4 }[b.step];
      return '<ol class="trk">' + ["trP0", sen ? "trPs" : "trPh", sen ? "trPh" : "trPs", "trPf"].map(function (t, i) { return '<li' + (i < k ? ' class="d"' : '') + '>' + esc(tt(t)) + '<span class="sr">, ' + esc(tt(i < k ? "trDone" : "trPend")) + '</span></li>'; }).join("") + '</ol>';
    }
    function body(b) {
      var n = "trN_" + b.step;
      return '<div class="ltop"><p class="trnot">' + esc(tt("trNot")) + ' ' + esc(tt(UI.es[n] ? n : "trN")) + '</p>' + track(b) + '<p class="docb">' +
        (b.source ? '<a class="btn sm" href="' + esc(b.source) + '" target="_blank" rel="noopener">' + esc(tt("govFicha")) + ' &#8599;</a>' : '') + (b.id ? TALK.btn("law", b.id) : '') + '</p></div>' + AUT.slot(b.code);
    }
    function render() {
      if (fail) { box.innerHTML = '<p class="note">' + esc(tt("trFail")) + ' <button type="button" class="btn sm" data-trretry>' + esc(tt("lawsRetry")) + '</button></p>'; return; }
      if (!R || wait && !rows.length) { box.innerHTML = '<p class="note">' + esc(tt("trLoading")) + '</p>'; return; }
      var open = {}; box.querySelectorAll("details[data-tr][open]").forEach(function (d) { open[d.dataset.tr] = 1; });
      var part = q.value.trim() || step, h = '<button type="button" class="lawtog" data-trtog aria-expanded="' + shown + '" aria-controls="tramUl"><span>' + esc(part ? tt("trCountQ", { m: N(R.total), n: N(R.all) }) : tt("trCount", { n: N(R.all) })) + '</span><b>' + esc(tt(shown ? "lawsHide" : "lawsShow")) + '</b></button>';
      if (shown) {
        h += '<ul class="govl" id="tramUl">' + rows.map(function (b) {
          var nm = LEYN.name({ title: b.title }), o = open[b.code];
          return '<li><details data-tr="' + esc(b.code) + '"' + (o ? ' open' : '') + '><summary><span class="lw"><span class="lwh"><b>' + esc(b.code) + '</b><span class="ltags"><i class="ltg trst">' + esc(tag(b)) + '</i>' + (/^\W*Para enmendar/i.test(b.title) ? '<i class="ltg">' + esc(tt("trAmend")) + '</i>' : '') + '</span></span>' +
            (nm ? '<span class="lnm">' + esc(nm.name) + '</span>' : '') + '<span class="lt">' + esc(nm && nm.what || b.title) + '</span>' +
            (b.last ? '<span class="trev">' + esc(b.last) + (b.lastOn ? ' · ' + esc(fmtDate(b.lastOn)) : '') + '</span>' : '') + '</span></summary><div class="lbody">' + (o ? body(b) : '') + '</div></details></li>';
        }).join("") + '</ul>';
        if (!rows.length) h += '<p class="note">' + esc(tt("trNone")) + '</p>';
        else if (R.total > rows.length) h += '<button type="button" class="btn sm lawmore" data-trmore' + (wait ? ' disabled' : '') + '>' + esc(wait ? tt("trLoading") : tt("lpMore", { n: N(Math.min(PAGE, R.total - rows.length)) })) + '</button>';
      }
      box.innerHTML = h; AUT.fill(box);
    }
    sw.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lsub]"); if (!b || (b.dataset.lsub === "tram") === on) return;
      ELEC.lsub = b.dataset.lsub; sync(); try { history.replaceState(null, "", govHash()); } catch (x) {}
      sw.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    });
    flt.addEventListener("change", function (e) { if (e.target.id === "tramS") { step = e.target.value; shown = true; ask(); } });
    q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { shown = true; ask(); }, 300); });
    form.addEventListener("submit", function (e) { e.preventDefault(); q.blur(); clearTimeout(timer); shown = true; ask(); });
    box.addEventListener("toggle", function (e) {
      var d = e.target; if (!d.matches || !d.matches("details[data-tr]") || !d.open) return;
      var b = d.querySelector(".lbody"), r = rows.filter(function (x) { return x.code === d.dataset.tr; })[0];
      if (r && !b.innerHTML) { b.innerHTML = body(r); AUT.fill(b); }
    }, true);
    box.addEventListener("click", function (e) {
      var t = e.target, bl = t.closest("[data-btlaw]");
      if (t.closest("[data-trretry]")) ask();
      else if (t.closest("[data-trmore]")) { var k = rows.length; ask(true).then(function () { var s = box.querySelectorAll("details[data-tr] > summary")[k]; if (s) s.focus({ preventScroll: true }); }); }
      else if (t.closest("[data-trtog]")) { shown = !shown; render(); }
      else if (bl) { setTab("batey"); window.BateyConversaciones.openLaw(+bl.dataset.btlaw); }
    });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { heads(); renderCl(); if (R) render(); }, 0); });
    renderCl(); sync();
    return { sync: sync, off: off };
  })();
