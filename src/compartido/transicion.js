  // Fichas dentro de la página (pedido del dueño, 31 dic. 2026: como ventana aparte «hace desaparecer el tope de las
  // páginas» y desorienta). Todas (legisladores, gobernante, comisionado, alcaldes, entidades y la Junta) pasan por aquí:
  // se dibujan en #ficha, en el cuerpo de la app, con el encabezado, las pestañas y la barra de abajo en su sitio. Lo que
  // había queda escondido tal cual (html.fi-on) y vuelve igual, en el mismo punto, al salir.
  //   el.fi = { tab: "sen"|"cam"|"eje"|"alc"|"eco", term: "2025" }: dónde está la ficha (lo pone cada módulo al dibujarla)
  //   FX.open(el, luego) muestra la ficha; FX.close(el) va antes de vaciarla; FX.same(el) si cambia a otra en el mismo sitio
  // Movimiento: lo que se tocó se convierte en la ficha. El círculo del hemiciclo (o la foto) viaja hasta ser la foto, el
  // nombre hasta ser el título, y un recuadro se abre desde su lugar y se aclara mientras aparece el contenido; al volver,
  // el mismo camino al revés. El encabezado y la barra no se mueven (View Transitions API; sin ella, un fundido breve;
  // nada con «reducir movimiento»).
  var FX = (function () {
    var stack = [], host = null, last = null, muted = false, vt = null, ROOT = document.documentElement, clean = [];
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest('button, a, [role="button"], [tabindex]');
      if (t) last = { el: t, at: Date.now() };
    }, true);
    // Con «atrás» el navegador mueve la página al punto de antes mientras la ficha aún se ve: se recuerda dónde estaba
    var at = 0, pop = null;
    window.addEventListener("scroll", function () { if (!pop) at = window.scrollY; }, { passive: true });
    window.addEventListener("popstate", function () { var p = pop = { y: at }; setTimeout(function () { if (pop === p) pop = null; at = window.scrollY; }, 200); }, true);
    // Lo tocado, aunque su pantalla se haya vuelto a dibujar entretanto
    function again(o) {
      if (!o || o.isConnected) return o;
      var q = [].filter.call(o.attributes, function (a) { return /^data-/.test(a.name); }).map(function (a) { return "[" + a.name + '="' + CSS.escape(a.value) + '"]'; }).join("");
      return q ? [].filter.call(document.querySelectorAll("#elec " + o.tagName + q), rect)[0] || null : null;
    }
    function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    function top() { return stack[stack.length - 1] || null; }
    function origin() { var o = last && Date.now() - last.at < 1000 ? last.el : null; last = null; return o && o.isConnected && !o.closest("#ficha .fi-path") ? o : null; }
    function rect(o) { if (!o || !o.isConnected) return null; var r = o.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.top < innerHeight ? r : null; }
    function solid(o) { var c = getComputedStyle(o).backgroundColor; return /rgba\(.*,\s*0\)$|transparent/.test(c) ? "" : c; }
    // ---- Las piezas que viajan
    function name(n, k) { if (!n) return; n.style.viewTransitionName = "fi-" + k; clean.push(function () { n.style.viewTransitionName = ""; }); }
    function wipe() { clean.forEach(function (f) { f(); }); clean = []; }
    function seed(r, css) { var d = document.createElement("div"); d.className = "fi-seed"; d.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;" + css; document.body.appendChild(d); clean.push(function () { d.remove(); }); return d; }
    function title(el) { return el.querySelector("#senT, #gfT, #rcT, #afT, .oxb h2"); }
    // En la página: el recuadro, el círculo o la foto y el nombre de donde sale (o adonde vuelve) la ficha
    function mark(o, txt) {
      if (!rect(o)) return false;
      var box = o.closest(".odent, .odbr, .odgrp, .odfed, .olrow, .ec-fic"), sc = box || o, nm = null;
      if (box && rect(box) && solid(box)) { name(box, "box"); ROOT.style.setProperty("--fi-c", solid(box)); }
      [sc].concat([].slice.call(sc.querySelectorAll("b, span, h4"))).some(function (x) { if (x.textContent.trim() === txt && rect(x)) { nm = x; return !x.querySelector("b, span"); } return false; });
      if (nm && nm !== box) name(nm, "name");
      var c = o.closest(".hxperson") && document.querySelector("#elec .hxd.sel circle"), im = o.querySelector(".ej-ph, img") , r = rect(c);
      if (r) name(seed(r, "border-radius:50%;background:" + (c.getAttribute("fill") || getComputedStyle(c).fill)), "ph");
      else if (rect(im)) name(im, "ph");
      return true;
    }
    // En la ficha: su foto, su título y el espacio que ocupa
    function markIn(el) {
      var h = title(el), p = el.querySelector(".sen-ph .ph");
      if (rect(h)) { h.style.width = "fit-content"; clean.push(function () { h.style.width = ""; }); name(h, "name"); }
      if (rect(p)) name(p, "ph");
      name(el, "body");
      var r = el.getBoundingClientRect(), t = Math.max(0, r.top); if (t < innerHeight) name(seed({ left: r.left, top: t, width: r.width, height: innerHeight - t }, "border-radius:12px"), "box");
    }
    var inside = false; // mientras cambia la página de un movimiento, lo que se cierre no lo corta
    function halt() { if (inside) return; if (vt) { vt.skipTransition(); vt = null; } wipe(); ROOT.classList.remove("fi-in", "fi-out", "fi-mv"); ROOT.style.removeProperty("--fi-c"); }
    // Cambia la página de una vez (paint) y, si se puede, con el movimiento. dir: "in" al abrir, "out" al volver
    function run(dir, before, after, then) {
      halt();
      function end() { if (then) then(); }
      if (muted || reduced() || document.hidden) { paint(); end(); return; }
      if (!document.startViewTransition) { paint(); end(); var x = top(); x = x ? x.el : document.getElementById("elec"); if (x && x.animate) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); return; }
      before(); ROOT.classList.add("fi-" + dir);
      var my = vt = document.startViewTransition(function () { if (vt === my) wipe(); inside = true; try { paint(); end(); } finally { inside = false; } if (vt === my) after(); });
      function done() { if (vt !== my) return; halt(); }
      my.ready.catch(function () {}); my.finished.then(done, done);
    }
    // Lo mismo para algo que no es una ficha pero vive en una pestaña (la pantalla de un municipio, MUN): change cambia la
    // página; before y after marcan (tag, seed) las piezas que viajan, en la página de antes y en la nueva
    function move(dir, before, change, after) {
      if (pop && !muted && Math.abs(window.scrollY - pop.y) > 2) window.scrollTo(0, pop.y);
      // el encabezado, los símbolos de la esquina y las pestañas, solo si están a la vista
      function top() { [[".wrap .masthead", "top"], [".wrap .acctc", "acct"], ["#elec .gtabs", "tabs"]].forEach(function (x) { var n = document.querySelector(x[0]); if (rect(n)) name(n, x[1]); }); }
      run(dir, function () { ROOT.classList.add("fi-mv"); top(); before(); }, function () { top(); after(); }, change);
    }
    // ¿Hay un movimiento a medias? Entonces fn corre al terminar: volver a dibujar una pieza que viaja lo cortaría
    function wait(fn) { if (!vt) return false; vt.finished.then(fn, fn); return true; }
    // ---- La página según lo que esté abierto (se puede llamar cuantas veces haga falta)
    var want = null; // punto de la página adonde ir al pintar
    function paint() {
      var t = top();
      if (!host) { host = document.createElement("section"); host.id = "ficha"; host.innerHTML = '<div class="fi-tabs"></div>'; document.querySelector(".wrap .masthead").after(host); }
      [].slice.call(host.querySelectorAll(".fx-ghost")).forEach(function (g) { g.remove(); });
      stack.forEach(function (s) {
        if (s.el.parentNode !== host) host.appendChild(s.el);
        s.el.setAttribute("role", "region"); s.el.removeAttribute("aria-modal"); s.el.classList.toggle("fi-under", s !== t);
      });
      ROOT.classList.toggle("fi-on", !!t); marks();
      if (want != null) { var y = want; want = null; window.scrollTo(0, y); }
    }
    // Encabezado, pestañas y barra dicen dónde está la ficha, aunque se haya abierto desde otra pantalla
    function marks() {
      var t = top(), eco = !!t && t.el.fi.tab === "eco";
      ROOT.classList.toggle("fi-gov", !!t && !eco); ROOT.classList.toggle("fi-eco", eco);
      if (host) { host.hidden = !t; host.firstChild.innerHTML = t && !eco ? govTabs(t.el.fi.tab) : ""; }
      var g = document.getElementById("gterm"); if (g && D.map) g.innerHTML = termBar();
      if (document.documentElement.classList.contains("fu-on")) return;
      var k = tab() || document.body.getAttribute("data-tab");
      [].forEach.call(document.querySelectorAll(".tabbar [data-tab]"), function (b) { if (b.dataset.tab === k) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    }
    function tab() { var t = top(); return t ? t.el.fi.tab === "eco" ? "eco" : "gov" : null; }
    function open(el, then) {
      var o = origin(), h = title(el), txt = h ? h.textContent.trim() : "";
      stack = stack.filter(function (s) { return s.el !== el; }); stack.push({ el: el, o: o, txt: txt, y: window.scrollY }); want = 0;
      run("in", function () { mark(o, txt); }, function () { markIn(el); }, function () {
        var b = el.querySelector(".fi-bk"); if (b && top() && top().el === el) b.focus({ preventScroll: true });
        if (then) then();
      });
    }
    // Llamar antes de vaciar la ficha: queda una copia quieta hasta que la página de antes esté lista
    function close(el) {
      var s = stack.filter(function (x) { return x.el === el; })[0]; if (!s) return;
      var was = top() === s, k = null; stack = stack.filter(function (x) { return x !== s; });
      if (!was) return;
      want = s.y;
      if (pop && !muted && Math.abs(window.scrollY - pop.y) > 2) window.scrollTo(0, pop.y);
      halt(); // antes de copiarla: si aún se estaba abriendo, lleva las marcas de ese movimiento
      if (!muted && !reduced() && el.parentNode === host && rect(el)) {
        k = el.cloneNode(true); k.classList.add("fx-ghost"); k.setAttribute("aria-hidden", "true"); el.replaceWith(k); // la ficha vuelve a #ficha al abrirse otra vez (paint)
      }
      run("out", function () { if (k) markIn(k); [].forEach.call(k ? k.querySelectorAll("[id]") : [], function (x) { x.removeAttribute("id"); }); if (k) k.removeAttribute("id"); }, function () { var o = again(s.o); if (o) mark(o, s.txt); }, function () {
        // el navegador también recuerda el punto de cada paso del historial: que gane el de la página
        var y = s.y; if (!muted) setTimeout(function () { if (!top() && !ROOT.classList.contains("fu-on") && Math.abs(window.scrollY - y) > 2 && !s.gone) window.scrollTo(0, y); }, 60);
        var o = again(s.o); if (o && o.focus) o.focus({ preventScroll: true });
      });
      cur = s;
    }
    var cur = null;
    // Otra ficha en el mismo sitio (de una persona o entidad a otra)
    function same(el, then) {
      var s = stack.filter(function (x) { return x.el === el; })[0];
      if (s && s !== top()) { stack = stack.filter(function (x) { return x !== s; }); stack.push(s); }
      want = 0; paint(); if (then) then();
      if (el.animate && !reduced()) el.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    }
    // Sale de todas las fichas para ir a otro sitio; go = lo que se hace después (escoger una pestaña, abrir un nivel…)
    function quit(go) {
      if (stack.length) still(function () {
        try { history.replaceState(null, "", "#"); } catch (x) {}
        [SEN, GOVF, RCF, ALCF, JFIC].forEach(function (f) { f.fromHash(); }); closeSheet(true);
      });
      if (go) go();
    }
    // Sin movimiento, y lo que se cierre no devuelve la página a su punto de antes: la persona va a otro sitio
    function still(fn) { if (cur) cur.gone = true; var m = muted; muted = true; try { fn(); } finally { muted = m; } }
    // El camino de arriba: volver a donde se estaba, y la pestaña donde vive la ficha. x = atributo del botón que cierra
    function path(x, k, nm, y) {
      return '<nav class="fi-path"><button type="button" class="fi-bk" ' + x + ' aria-label="' + esc(tt("senBack")) + '" title="' + esc(tt("senBack")) + '"></button><button type="button" class="fi-sec" data-figo="' + k + '">' + esc(tt("gt_" + k)) + '</button>' + (y ? '<small>' + esc(y) + '</small>' : '') + '<span aria-hidden="true">/</span><b>' + esc(nm) + '</b></nav>';
    }
    function back() { var b = top().el.querySelector(".fi-bk"); if (b) b.click(); }
    // ¿Lo que está debajo es justo esa pestaña? Entonces se vuelve a ella como estaba
    function under(k) { return stack.length === 1 && history.state && document.body.getAttribute("data-tab") === "gov" && ELEC.gtab === k && !ELEC.muni; }
    function toTab(k, y) {
      if (y == null && under(k)) { back(); return; }
      quit(function () { if (y) ELEC.term = y; setTab("gov"); govTab(k); window.scrollTo(0, 0); });
    }
    document.addEventListener("click", function (e) {
      if (!top() || !e.target.closest || ROOT.classList.contains("fu-on")) return;
      var g = e.target.closest("#ficha [data-gtab], #ficha [data-figo]"), t;
      if (g) { toTab(g.dataset.gtab || g.dataset.figo); return; }
      if ((t = e.target.closest("#gterm [data-term]"))) { e.stopPropagation(); e.preventDefault(); toTab(top().el.fi.tab, t.dataset.term); return; }
      if ((t = e.target.closest("#ficha .fi-path [data-odgo]"))) {
        var p = t.dataset.odgo.split("/").filter(Boolean);
        if (stack.length === 1 && history.state && document.body.getAttribute("data-tab") === "eco" && ORG.view === "chart" && OD.path.join("/") === p.join("/")) back();
        else quit(function () { setTab("eco"); odPlace(p); });
        return;
      }
      if (e.target.closest(".tabbar [data-tab]")) quit();
    }, true);
    return { move: move, wait: wait, tag: name, seed: seed, hide: function (n) { n.style.visibility = "hidden"; clean.push(function () { n.style.visibility = ""; }); }, rect: rect, open: open, close: close, same: same, quit: quit, still: still, path: path, marks: marks, tab: tab, on: function () { return !!top(); }, term: function () { var t = top(); return t && t.el.fi.term || null; } };
  })();
