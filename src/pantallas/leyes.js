  // Leyes del cuatrienio en la pestaña Gobierno: lista que se abre y se cierra con un toque (empieza cerrada);
  // el buscador la filtra. Cada ley se abre con su PDF, sus documentos y las votaciones cargadas, como en las ventanas de cada cuerpo.
  (function () {
    var box = document.getElementById("lawList"), q = document.getElementById("lawQ"), laws = null, failed = false, shown = false, view = [];
    var es = function () { return lang === "es"; }, N = function (n) { return n.toLocaleString("es-PR"); };
    // Votaciones registradas de la medida de una ley (Senado y Cámara, cuatrienio 2025)
    function lawVotes(code) {
      var out = [];
      if (D.senVotes && D.senVotes.term === "2025") D.senVotes.list.forEach(function (v) { if (v.m === code) out.push({ k: "senate", v: v }); });
      if (D.houseBills && D.houseBills.term === "2025") D.houseBills.list.forEach(function (v) { if (v.m === code) out.push({ k: "house", v: v }); });
      return out.sort(function (a, b) { return a.v.d < b.v.d ? -1 : 1; });
    }
    // Integrante del cuatrienio 2025 por nombre (sin distinguir acentos ni mayúsculas); null si no está en la lista
    function legOf(ch, name) { var M = D.members[ch + "-2025"], f = fold(name); return M ? M.members.filter(function (m) { return m.name === name; })[0] || M.members.filter(function (m) { return fold(m.name) === f; })[0] || null : null; }
    // Cada nombre abre la ventana de su cuerpo con los datos de ese legislador; si no se reconoce, queda como texto
    function names(k, lbl, list, ch) { return '<details class="vgrp"><summary><i class="vsw vt-' + (k === "ab" ? "x" : k) + '"></i>' + esc(lbl) + ' <b>' + list.length + '</b></summary><ul class="lvn">' + list.map(function (m) { var who = legOf(ch, m.name); return '<li><i class="sw" style="background:' + pcol(m.party) + '"></i><span>' + esc(m.party) + '</span>' + (who ? '<button type="button" class="lnk lvleg" data-lawleg="' + ch + '" data-name="' + esc(who.name) + '">' + esc(m.name) + '</button>' : '<b>' + esc(m.name) + '</b>') + '</li>'; }).join("") + '</ul></details>'; }
    function openLeg(ch, name, from) {
      if (ELEC.term !== "2025") { ELEC.term = "2025"; ELEC.sd = -1; ELEC.sd2 = -1; ELEC.hd = -1; ELEC.hover = -1; ELEC.pin = -1; renderElec(); }
      openHx(ch, from, { noAnim: true }); if (!HX) return;
      for (var i = 0; i < HX.data.items.length; i++) if (HX.data.items[i].m && HX.data.items[i].m.name === name) { hxSelect({ t: "m", k: i }); return; }
    }
    function voteHtml(o) {
      var v = o.v, s = '<div class="lvote"><p class="lvh"><b>' + esc(tt(o.k === "senate" ? "lawsVSen" : "lawsVHouse")) + '</b> · ' + esc(fmtDate(v.d)) + '</p>';
      if (o.k === "senate") {
        var M = D.members["senate-2025"], c = { y: 0, n: 0, a: 0, x: 0 }, g = { y: [], n: [], a: [], x: [] };
        (M ? M.members : []).forEach(function (m) { var k = v.v[m.name] || "x"; c[k]++; g[k].push(m); });
        s += vtBar(c) + '<div class="vgrps">' + ["y", "n", "a", "x"].map(function (k) { return g[k].length ? names(k, tt("vt_" + k), g[k], "senate") : ""; }).join("") + '</div>';
        s += '<p class="note">' + fuA(v.u, esc(tt("vtActa"))) + '</p>';
      } else {
        var MH = D.members["house-2025"], gh = { y: [], n: [], ab: [] };
        if (v.nv && MH) MH.members.forEach(function (m) { var k = v.nv[m.name]; if (k && gh[k]) gh[k].push(m); });
        s += hbBar(v);
        if (v.nv) s += '<div class="vgrps">' + ["y", "n", "ab"].map(function (k) { return gh[k].length ? names(k, tt(k === "ab" ? "hbc_ab" : "hbc_" + k), gh[k], "house") : ""; }).join("") + '</div>';
        if (v.src) s += '<p class="orgsrc">' + fuBtn(fuIds(v.src, "u"), v.src.length) + '</p>';
      }
      return s + '</div>';
    }
    // Votaciones de la base de datos (una por PDF oficial de votación final), con el voto de cada legislador
    // que se pudo leer del PDF y el enlace a ese PDF. Si la base no responde, lo que trae data.js.
    function rcHtml(r) {
      var es = lang === "es", M = D.members[r.chamber + "-2025"], party = {}, g = { y: [], n: [], a: [], x: [] };
      (M ? M.members : []).forEach(function (m) { party[m.name] = m.party; });
      Object.keys(r.votes).sort(function (a, b) { return a.localeCompare(b, "es"); }).forEach(function (name) { var who = party[name] ? null : legOf(r.chamber, name); g[r.votes[name]].push({ name: name, party: party[name] || (who && who.party) || "\u2014" }); });
      var s = '<div class="lvote"><p class="lvh"><b>' + esc(tt(r.chamber === "senate" ? "lawsVSen" : "lawsVHouse")) + '</b> · ' + esc(fmtDate(r.date)) + (r.outcome === "failed" ? ' · ' + esc(tt("lawsVFailed")) : '') + '</p>';
      if (r.count.y == null) s += '<p class="note">' + esc(tt("lawsVNoTot")) + '</p>'; else s += vtBar(r.count);
      if (r.n) s += '<div class="vgrps">' + ["y", "n", "a", "x"].map(function (k) { return g[k].length ? names(k, tt("vt_" + k), g[k], r.chamber) : ""; }).join("") + '</div>';
      else if (r.count.y != null) s += '<p class="note">' + esc(tt("lawsVNoInd")) + '</p>';
      var nota = es ? r.note_es : r.note_en; if (nota) s += '<p class="note">' + esc(nota) + '</p>';
      if (r.doc) { var k = DOCV.push(r.doc) - 1; s += '<p class="docb"><button type="button" class="btn sm" data-docv="' + k + '">' + esc(tt("lawsVPdf")) + '</button>' + (r.doc.original ? '<a class="btn sm" href="' + esc(r.doc.original) + '" target="_blank" rel="noopener">' + esc(tt("lawsVOrig")) + ' &#8599;</a>' : '') + '</p>'; }
      return s + '</div>';
    }
    function localVotes(l) {
      var V = lawVotes(l.code), s = V.length ? V.map(voteHtml).join("") : '<p class="note">' + esc(tt("lawsNoVotes")) + '</p>';
      var docs = []; V.forEach(function (o) { (o.v.docs || []).forEach(function (d) { if (docs.every(function (x) { return x.url !== d.url; })) docs.push(d); }); });
      if (docs.length) s += docsHtml({ docs: docs.filter(function (d) { return !l.pdf || d.url !== l.pdf.url; }) });
      return s;
    }
    function fillVotes() {
      AUT.fill(box);
      box.querySelectorAll(".lvs[data-li]:not([data-done])").forEach(function (el) {
        var l = view[+el.dataset.li]; el.setAttribute("data-done", "");
        if (!l || !BateySupabase.votes) { el.innerHTML = localVotes(l); return; }
        BateySupabase.votes(l.code).then(function (rows) { el.innerHTML = rows.length ? rows.map(rcHtml).join("") : localVotes(l); }, function () { el.innerHTML = localVotes(l); });
      });
    }
    function body(l, i) {
      var s = '<small>' + esc(tt("lawsSigned", { d: fmtDate(l.signed) })) + ' · ' + esc(l.code) + '</small><p class="docb">' + lawBtns(l) + '</p>';
      if (!l.pdf) s += '<p class="note">' + esc(tt("lawsNoPdf")) + '</p>';
      s += AUT.slot(l.code);
      s += '<h4>' + esc(tt("lawsVotes")) + '</h4><div class="lvs" data-li="' + i + '"><p class="note">' + esc(tt("lawsVLoading")) + '</p></div>';
      return s;
    }
    function render() {
      if (failed) { box.innerHTML = '<p class="note">' + esc(tt("govFail")) + '</p>'; return; }
      if (!laws) { box.innerHTML = '<p class="note">' + esc(tt("lawsLoading")) + '</p>'; return; }
      var open = {}; box.querySelectorAll("details[data-li][open]").forEach(function (d) { open[view[+d.dataset.li].law] = 1; });
      var f = fold(q.value.trim());
      view = laws.filter(function (l) { return !f || fold(l.law + " " + l.code + " " + l.title).indexOf(f) >= 0; });
      var lbl = f ? tt("lawsCountQ", { m: N(view.length), n: N(laws.length) }) : tt("lawsCount", { n: N(laws.length) });
      var h = '<button type="button" class="lawtog" data-lawtog aria-expanded="' + shown + '" aria-controls="lawUl"><span>' + esc(lbl) + '</span><b>' + esc(tt(shown ? "lawsHide" : "lawsShow")) + '</b></button>';
      if (shown) {
        h += '<ul class="govl" id="lawUl">' + view.map(function (l, i) {
          return '<li><details data-li="' + i + '"' + (open[l.law] ? ' open' : '') + '><summary><span class="lw"><b>' + esc(tt("govLaw", { n: l.law })) + '</b><span class="lt">' + esc(l.title) + '</span></span></summary><div class="lbody">' + (open[l.law] ? body(l, i) : '') + '</div></details></li>';
        }).join("") + '</ul>';
        if (!view.length) h += '<p class="note">' + esc(tt("govNone")) + '</p>';
        else if (view.length > 8) h += '<button type="button" class="btn sm lawup" data-lawtog>' + esc(tt("lawsHide")) + ' &uarr;</button>';
      }
      box.innerHTML = h; fillVotes();
    }
    function load() {
      if (!window.BateySupabase) { failed = true; render(); return; }
      render();
      BateySupabase.gov().then(function (G) { laws = G.laws; failed = false; render(); }, function () { failed = true; render(); });
      // los votos pueden llegar de Supabase después: se vuelve a dibujar lo abierto
      if (window.BATEY_READY && BATEY_READY.then) BATEY_READY.then(function () { if (laws && shown) render(); }, function () {});
    }
    q.addEventListener("input", function () { if (q.value.trim()) shown = true; render(); });
    document.getElementById("lawFind").addEventListener("submit", function (e) { e.preventDefault(); q.blur(); if (q.value.trim()) shown = true; render(); });
    box.addEventListener("toggle", function (e) {
      var d = e.target; if (!d.matches || !d.matches("details[data-li]") || !d.open) return;
      var b = d.querySelector(".lbody"); if (!b.innerHTML) { b.innerHTML = body(view[+d.dataset.li], +d.dataset.li); fillVotes(); }
    }, true);
    box.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target : null; if (!t) return;
      var tg = t.closest("[data-lawtog]");
      if (tg) { var up = tg.classList.contains("lawup"); shown = !shown; render(); if (up) document.getElementById("lawentry").scrollIntoView({ block: "start", behavior: "smooth" }); return; }
      var lg = t.closest("[data-lawleg]"); if (lg) { if (SEN.open("2025", lg.dataset.name, false, lg.dataset.lawleg)) return; openLeg(lg.dataset.lawleg, lg.dataset.name, lg); return; }
      var bl = t.closest("[data-btlaw]");
      if (bl) { setTab("batey"); window.BateyConversaciones.openLaw(+bl.dataset.btlaw); }
    });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(render, 0); });
    load();
  })();
