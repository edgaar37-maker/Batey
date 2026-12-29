  // Proyectos de ley en trámite (aprobado por el dueño el 28 dic. 2026): «Leyes | En trámite» en la pestaña Leyes, ruta
  // #gobierno/leyes/tramite. Los del cuatrienio 2025–2029 que todavía no son ley y siguen vivos según SUTRA, los más
  // avanzados primero; se piden a la base de 50 en 50 (BateySupabase.tramite). Usa las clases de la lista de leyes.
  var TRAM = (function () {
    Object.assign(UI.es, { trSw: "Leyes o proyectos en trámite", trLaws: "Leyes", trBills: "En trámite", trTitle: "Proyectos de ley, {t}", trStep: "Filtrar por etapa", trB1: "Radicado", trB2: "En comisión", trB3: "Un cuerpo", trB4: "Ambos cuerpos", trB5: "La Fortaleza",
      trNone: "Ningún proyecto en trámite coincide.", trFail: "La base de datos no respondió.", trLoading: "Cargando los proyectos…", trAmend: "Enmienda",
      tr_fortaleza: "En La Fortaleza", tr_ambos: "Aprobado por ambos cuerpos", tr_conferencia: "Falta acuerdo entre cuerpos", tr_devuelto: "Devuelto o en reconsideración", tr_cuerpo: "Aprobado por un cuerpo", tr_comision: "Atendido en comisión", tr_sin_accion: "Sin acción en comisión", tr_negativo: "Informe negativo", trC_comision: "Atendidos", trC_sin_accion: "Sin acción", trC_negativo: "Informe negativo", trSub: "Qué hizo la comisión", tr_radicada: "Radicado",
      tr_aprobada_senado: "Aprobado por el Senado", tr_aprobada_camara: "Aprobado por la Cámara",
      trNot: "Propuesto, todavía no es ley.", trN: "El texto puede cambiar.", trN_fortaleza: "Falta la decisión de quien gobierna.", trN_conferencia: "Los dos cuerpos lo aprobaron, pero falta que acuerden un solo texto en un Comité de Conferencia.",
      trN_comision: "La comisión ya lo atendió: hubo vista pública, reunión, inspección o informe.", trN_sin_accion: "SUTRA no muestra vista pública, reunión ni informe de la comisión. Sigue pendiente; no es un rechazo.",
      trN_negativo: "La comisión no recomendó aprobarlo. No es una derrota en votación.",
      trN_devuelto: "Llegó a La Fortaleza y después se devolvió, se pidió de vuelta o se reconsideró.",
      trP0: "Radicado", trPs: "Aprobó Senado", trPh: "Aprobó Cámara", trPf: "La Fortaleza", trDone: "completado", trPend: "pendiente",
      trInf: "Informes de comisión", trInfNone: "Sin informes de comisión", trInfLoad: "Cargando los informes…", trInfFail: "No se pudieron cargar los informes; están en la ficha de SUTRA.", trInfEnt: "El entirillado es el texto del proyecto con las enmiendas marcadas.",
      trDup: "SUTRA le dio a esta medida un número que ya tenía otra; aquí se distingue por su ficha." });
    Object.assign(UI.en, { trSw: "Laws or pending bills", trLaws: "Laws", trBills: "Pending", trTitle: "Bills, {t}", trStep: "Filter by stage", trB1: "Filed", trB2: "In committee", trB3: "One chamber", trB4: "Both chambers", trB5: "Governor",
      trNone: "No pending bill matches.", trFail: "The database did not respond.", trLoading: "Loading the bills…", trAmend: "Amendment",
      tr_fortaleza: "With the governor", tr_ambos: "Passed by both chambers", tr_conferencia: "Chambers have not agreed", tr_devuelto: "Returned or reconsidered", tr_cuerpo: "Passed by one chamber", tr_comision: "Taken up in committee", tr_sin_accion: "No committee action", tr_negativo: "Negative report", trC_comision: "Taken up", trC_sin_accion: "No action", trC_negativo: "Negative report", trSub: "What the committee did", tr_radicada: "Filed",
      tr_aprobada_senado: "Passed by the Senate", tr_aprobada_camara: "Passed by the House",
      trNot: "Proposed, not yet law.", trN: "The text may change.", trN_fortaleza: "The governor's decision is pending.", trN_conferencia: "Both chambers passed it, but they still have to agree on a single text in a conference committee.",
      trN_comision: "The committee has taken it up: a hearing, meeting, inspection or report.", trN_sin_accion: "SUTRA shows no hearing, meeting or report by the committee. It is still pending; this is not a rejection.",
      trN_negativo: "The committee did not recommend passing it. This is not a defeat in a vote.",
      trN_devuelto: "It reached the governor and was then returned, requested back or reconsidered.",
      trP0: "Filed", trPs: "Passed Senate", trPh: "Passed House", trPf: "Governor", trDone: "done", trPend: "pending",
      trInf: "Committee reports", trInfNone: "No committee reports", trInfLoad: "Loading the reports…", trInfFail: "The reports could not be loaded; they are in the SUTRA record.", trInfEnt: "The entirillado is the bill's text with the amendments marked.",
      trDup: "SUTRA gave this measure a number another one already had; it is told apart here by its record." });
    // El filtro es una barra con los cinco pasos hasta ser ley (escogida por el dueño, 28 dic. 2026). El paso 3 no dice qué cuerpo
    // aprobó primero: eso lo dice la etiqueta de cada proyecto. Un paso puede reunir dos situaciones del mismo punto del camino.
    var STEPS = [["radicada"], ["comision", "sin_accion", "negativo"], ["cuerpo"], ["ambos", "conferencia"], ["fortaleza", "devuelto"]], TERM = "2025", PAGE = 50;
    var sec = document.getElementById("lawentry"), sw = document.getElementById("lawSw"), h3 = document.getElementById("tramT"), form = document.getElementById("tramFind"), q = document.getElementById("tramQ"),
      flt = document.getElementById("tramCl"), box = document.getElementById("tramList");
    var step = "", R = null, rows = [], seq = 0, wait = false, fail = false, timer = null, on = false;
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
    // Con el paso «En comisión» escogido salen tres botones: atendidos, sin acción e informe negativo (aprobado por el dueño, 28 dic. 2026)
    function inCom() { return step === STEPS[1].join(",") || STEPS[1].indexOf(step) >= 0; }
    function renderCl() {
      var f = document.activeElement, had = f && f.dataset.trstep;
      flt.innerHTML = '<div class="trbar" role="group" aria-label="' + esc(tt("trStep")) + '">' + STEPS.map(function (ks, i) {
        var v = ks.join(","), n = R ? N(ks.reduce(function (a, k) { return a + (R.steps[k] || 0); }, 0)) : "";
        return '<button type="button" data-trstep="' + v + '" aria-pressed="' + (ks.indexOf(step) >= 0 || v === step) + '"><i aria-hidden="true">' + (i + 1) + '</i><span>' + esc(tt("trB" + (i + 1))) + '</span><b>' + n + '</b></button>';
      }).join("") + '</div>' + (inCom() && R ? '<div class="trsub" role="group" aria-label="' + esc(tt("trSub")) + '">' + STEPS[1].map(function (k) {
        return '<button type="button" class="chip" data-trstep="' + k + '" aria-pressed="' + (k === step) + '">' + esc(tt("trC_" + k)) + ' <b>' + N(R.steps[k] || 0) + '</b></button>';
      }).join("") + '</div>' : '');
      if (had) flt.querySelector('[data-trstep="' + had + '"]').focus({ preventScroll: true });
    }
    function tag(b) { return tt("tr_" + (b.step === "cuerpo" ? b.stage : b.step)); }
    // Radicado → cuerpo de origen → el otro cuerpo → La Fortaleza
    function track(b) {
      var sen = /del S\./.test(b.code), k = { radicada: 1, comision: 1, sin_accion: 1, negativo: 1, cuerpo: 2, ambos: 3, conferencia: 3, devuelto: 3, fortaleza: 4 }[b.step];
      return '<ol class="trk">' + ["trP0", sen ? "trPs" : "trPh", sen ? "trPh" : "trPs", "trPf"].map(function (t, i) { return '<li' + (i < k ? ' class="d"' : '') + '>' + esc(tt(t)) + '<span class="sr">, ' + esc(tt(i < k ? "trDone" : "trPend")) + '</span></li>'; }).join("") + '</ol>';
    }
    function body(b) {
      var n = "trN_" + b.step;
      return '<div class="ltop"><p class="trnot">' + esc(tt("trNot")) + ' ' + esc(tt(UI.es[n] ? n : "trN")) + '</p>' + track(b) + '<p class="docb">' +
        (b.source ? '<a class="btn sm" href="' + esc(b.source) + '" target="_blank" rel="noopener">' + esc(tt("govFicha")) + ' &#8599;</a>' : '') + (b.id ? TALK.btn("law", b.id) : '') + '</p>' + (/\(ficha \d+\)$/.test(b.code) ? '<p class="note">' + esc(tt("trDup")) + '</p>' : '') + '</div>' + AUT.slot(b.code) + '<div class="ltr" data-trinf="' + esc(b.code) + '"><p class="vgrp0">' + esc(tt("trInfLoad")) + '</p></div>';
    }
    // Informes de comisión y entirillados (aprobado por el dueño, 28 dic. 2026): el PDF se abre en el visor y el Word se descarga.
    // Una fila más, igual que Coautores: gris si no hay. Se piden al abrir el proyecto.
    function reports(L) {
      if (!L.length) return '<p class="vgrp0">' + esc(tt("trInfNone")) + '</p>';
      return '<details class="vgrp"><summary>' + esc(tt("trInf")) + ' <b>' + L.length + '</b></summary><div class="trinf"><ul class="docl">' + L.map(function (d) {
        var w = !/\.pdf$/i.test(d.path), k = DOCV.push(d) - 1;
        // El nombre literal de SUTRA empieza por la comisión: lo que es va arriba y la comisión, debajo
        var n = /^(Comisi.*?) ((?:\d+\S* (?:Informe|Entirillado)|Entirillado|Informe|Comisi\S+ (?:no recomienda|concurre)).*)$/.exec(d.title_es) || [0, "", d.title_es];
        return '<li><div><b>' + esc(lang === "es" ? n[2] : d.title_en) + '</b><small>' + (n[1] ? esc(n[1]) + '<br>' : '') + esc(fmtDate(d.date)) + ' · ' + (w ? 'Word' : 'PDF') + ' · ' + esc(docSize(d.bytes).replace(" ", "\u00a0")) + '</small></div><button type="button" class="btn sm" ' + (w ? 'data-trword' : 'data-docv') + '="' + k + '">' + esc(tt(w ? "docDl" : "docView")) + '</button></li>';
      }).join("") + '</ul>' + (L.some(function (d) { return /entirillado/i.test(d.title_es); }) ? '<p class="note">' + esc(tt("trInfEnt")) + '</p>' : '') + '</div></details>';
    }
    function fillInf(root) {
      root.querySelectorAll("[data-trinf]:not([data-done])").forEach(function (el) {
        var r = rows.filter(function (x) { return x.code === el.dataset.trinf; })[0]; if (!r) return;
        el.setAttribute("data-done", "");
        BateySupabase.billReports(r).then(function (L) { el.innerHTML = reports(L); }, function () { el.innerHTML = '<p class="vgrp0">' + esc(tt("trInfFail")) + '</p>'; });
      });
    }
    function render() {
      if (fail) { box.innerHTML = '<p class="note">' + esc(tt("trFail")) + ' <button type="button" class="btn sm" data-trretry>' + esc(tt("lawsRetry")) + '</button></p>'; return; }
      if (!R || wait && !rows.length) { box.innerHTML = '<p class="note">' + esc(tt("trLoading")) + '</p>'; return; }
      var open = {}; box.querySelectorAll("details[data-tr][open]").forEach(function (d) { open[d.dataset.tr] = 1; });
      var h = '<ul class="govl" id="tramUl">' + rows.map(function (b) {
        var nm = LEYN.name({ title: b.title }), o = open[b.code];
        return '<li><details data-tr="' + esc(b.code) + '"' + (o ? ' open' : '') + '><summary><span class="lw"><span class="lwh"><b>' + esc(b.code) + '</b><span class="ltags">' + (/^\W*Para enmendar/i.test(b.title) ? '<i class="ltg">' + esc(tt("trAmend")) + '</i>' : '') + '<i class="ltg trst">' + esc(tag(b)) + '</i></span></span>' +
          (nm ? '<span class="lnm">' + esc(nm.name) + '</span>' : '') + '<span class="lt">' + esc(nm && nm.what || b.title) + '</span>' +
          (b.last ? '<span class="trev">' + esc(b.last) + (b.lastOn ? ' · ' + esc(fmtDate(b.lastOn)) : '') + '</span>' : '') + '</span></summary><div class="lbody">' + (o ? body(b) : '') + '</div></details></li>';
      }).join("") + '</ul>';
      if (!rows.length) h += '<p class="note">' + esc(tt("trNone")) + '</p>';
      else if (R.total > rows.length) h += '<button type="button" class="btn sm lawmore" data-trmore' + (wait ? ' disabled' : '') + '>' + esc(wait ? tt("trLoading") : tt("lpMore", { n: N(Math.min(PAGE, R.total - rows.length)) })) + '</button>';
      box.innerHTML = h; AUT.fill(box); fillInf(box);
    }
    sw.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lsub]"); if (!b || (b.dataset.lsub === "tram") === on) return;
      ELEC.lsub = b.dataset.lsub; sync(); try { history.replaceState(null, "", govHash()); } catch (x) {}
      sw.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    });
    // Tocar un paso filtra; tocarlo otra vez vuelve a mostrar todos
    flt.addEventListener("click", function (e) { var b = e.target.closest("[data-trstep]"); if (!b) return;
      var v = b.dataset.trstep, sub = b.closest(".trsub"); step = sub ? (v === step ? STEPS[1].join(",") : v) : b.getAttribute("aria-pressed") === "true" ? "" : v; renderCl(); ask(); });
    q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { ask(); }, 300); });
    form.addEventListener("submit", function (e) { e.preventDefault(); q.blur(); clearTimeout(timer); ask(); });
    box.addEventListener("toggle", function (e) {
      var d = e.target; if (!d.matches || !d.matches("details[data-tr]") || !d.open) return;
      var b = d.querySelector(".lbody"), r = rows.filter(function (x) { return x.code === d.dataset.tr; })[0];
      if (r && !b.innerHTML) { b.innerHTML = body(r); AUT.fill(b); fillInf(b); }
    }, true);
    box.addEventListener("click", function (e) {
      var t = e.target, bl = t.closest("[data-btlaw]"), wd = t.closest("[data-trword]");
      if (t.closest("[data-trretry]")) ask();
      else if (t.closest("[data-trmore]")) { var k = rows.length; ask(true).then(function () { var s = box.querySelectorAll("details[data-tr] > summary")[k]; if (s) s.focus({ preventScroll: true }); }); }
      else if (wd) { // Si la copia aún no está en R2, el original oficial
        var d = DOCV[+wd.dataset.trword];
        fetch(d.url, { method: "HEAD" }).then(function (r) { return r.ok; }, function () { return false; }).then(function (ok) { location.href = ok ? docDl(d) : d.original; });
      }
      else if (bl) { setTab("batey"); window.BateyConversaciones.openLaw(+bl.dataset.btlaw); }
    });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { heads(); renderCl(); if (R) render(); }, 0); });
    renderCl(); sync();
    return { sync: sync, off: off };
  })();
