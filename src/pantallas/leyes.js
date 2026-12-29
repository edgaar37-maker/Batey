  // Leyes del cuatrienio en la pestaña Gobierno: lista que se abre y se cierra con un toque (empieza abierta, pedido del dueño el 22 dic. 2026);
  // el buscador la filtra. Cada ley se abre con su PDF, sus documentos y las votaciones cargadas, como en las ventanas de cada cuerpo.
  var LEYES = (function () {
    // Textos de las leyes de 1993 a 2024 (tabla past_laws): sin autores ni voto de cada legislador cargados
    Object.assign(UI.es, { lpMore: "Ver {n} más", lpEv: "Votaciones", lpEvNone: "SUTRA no lista votaciones finales para esta ley.", lpEvDoc: "Documento", lpWord: "Descargar la ley (Word)", lpNoDoc: "SUTRA no tiene el documento de esta ley.",
      lpAs: "Cada ley aparece como se aprobó, sin las enmiendas posteriores." });
    Object.assign(UI.en, { lpMore: "Show {n} more", lpEv: "Votes", lpEvNone: "SUTRA lists no final votes for this law.", lpEvDoc: "Document", lpWord: "Download the law (Word)", lpNoDoc: "SUTRA does not have this law's document.",
      lpAs: "Each law appears as enacted, without later amendments." });
    var PAGE = 50, lim = PAGE; // leyes que se dibujan a la vez: con todas, un teléfono se queda pegado
    // Cuatrienios anteriores: se piden a la base por partes. P = lo pedido del cuatrienio que se ve.
    var PAST0 = 1993, P = null, pastN = null, pTimer = null;
    var box = document.getElementById("lawList"), q = document.getElementById("lawQ"), all = null, laws = null, term = null, failed = false, shown = true, view = [];
    // La lista sigue el cuatrienio escogido junto al título «Gobierno» (pedido del dueño, 28 dic. 2026): «all» son todas las
    // leyes de la base y «laws», las firmadas en ese cuatrienio (del 2 de enero de un año al 1 de enero de cuatro años después).
    function inTerm(l, y) { return l.signed >= y + "-01-02" && l.signed < (+y + 4) + "-01-02"; }
    function span(y) { return y + "\u2013" + (+y + 4); }
    function isPast(y) { return +y >= PAST0 && +y < 2025; }
    // Cuatrienio de una ley de 1993 a 2024 por el año de su número
    function pastTerm(n) { var y = +n.split("-")[1]; return String(y - (y - PAST0) % 4); }
    function setTerm() { lim = PAGE; term = ELEC.term; P = isPast(term) ? { rows: [], total: null, f: null, wait: true, fail: false, seq: 0 } : null; setLaws(); }
    function setLaws() { if (term == null) return setTerm(); laws = all && all.filter(function (l) { return inTerm(l, term); }); }
    // Cuatrienios que tienen leyes en la app, del más reciente al más antiguo
    function withLaws() { return termYears().filter(function (y) { return isPast(y) || (all || []).some(function (l) { return inTerm(l, y); }); }); }
    // Lo llama renderElec(): si cambió el cuatrienio, la lista empieza sin los filtros del anterior
    function sync() { if (term === ELEC.term) return; fNat = ""; fMat = ""; if (term && (isPast(term) || isPast(ELEC.term))) q.value = ""; setTerm(); renderCl(); render(); if (P) ask(); }
    // Pide a la base las leyes del cuatrienio con la búsqueda y los filtros puestos (more: las siguientes). «open» abre la primera.
    function ask(more, open) {
      var p = P, me = ++p.seq, from = term + "-01-02", to = (+term + 4) + "-01-02", num = /^\s*(?:ley\s+)?(\d{1,4}-\d{4})\s*$/i.exec(q.value);
      p.wait = true; p.fail = false; if (!more) { p.rows = []; p.total = null; }
      render();
      if (!p.f) BateySupabase.pastFacets(from, to).then(function (f) { p.f = f; if (P === p) { renderCl(); render(); } }, function () {});
      return BateySupabase.pastLaws({ from: num ? null : from, to: num ? null : to, q: num ? "" : q.value, law: num && num[1].replace(/^0+/, ""), nature: fNat, subject: fMat, limit: PAGE, offset: p.rows.length }).then(function (r) {
        if (P !== p || p.seq !== me) return;
        p.wait = false; p.rows = p.rows.concat(r.rows); p.total = r.total; render();
        var d = open && box.querySelector("details[data-li]");
        if (d) { d.open = true; d.scrollIntoView({ block: "start", behavior: "smooth" }); }
      }, function () { if (P === p && p.seq === me) { p.wait = false; p.fail = true; render(); } });
    }
    // Al escribir se espera un momento, para no preguntar por cada letra
    function askSoon() { clearTimeout(pTimer); pTimer = setTimeout(function () { if (P) ask(); }, 300); }
    // Abre una ley de otro cuatrienio en la lista: su cuatrienio arriba y la búsqueda con su número
    function openPast(n) {
      TRAM.off();
      var y = pastTerm(n);
      if (y !== ELEC.term) toYear(y);
      fNat = ""; fMat = ""; q.value = n; shown = true; renderCl(); return ask(false, true);
    }
    function toYear(y) { ELEC.term = y; ELEC.sd = -1; ELEC.sd2 = -1; ELEC.hd = -1; ELEC.hover = -1; ELEC.pin = -1; renderElec(); }
    // Pone arriba el cuatrienio de una ley, para abrirla en la lista; sin ley, el más reciente si el escogido no tiene leyes
    function toTerm(l) {
      TRAM.off(); // la ley se abre en «Leyes», no en «En trámite»
      if (!l && isPast(ELEC.term)) { toYear("2025"); return; } // «Ver todos» de la búsqueda del encabezado: el cuatrienio actual
      var y = l ? termYears().filter(function (t) { return inTerm(l, t); })[0] : all && !laws.length ? withLaws()[0] : null;
      if (y && y !== ELEC.term) toYear(y);
    }
    var es = function () { return lang === "es"; }, N = function (n) { return n.toLocaleString("es-PR"); };
    // Clasificación por naturaleza y materia (data/fuentes/clasificacion-leyes.json, de scripts/clasificar_leyes.py).
    // Solo se muestra lo que pasó las reglas o se revisó a mano; lo demás queda «Por revisar».
    var clReady = null, CL = null, LPRA = null, BASES = {}, NOMS = {}, fNat = "", fMat = "", NATS = ["enmienda", "nueva", "derogacion", "organica", "presupuesto", "contributiva", "conmemorativa"];
    function cl(l) { return l.cl || CL && CL[l.law] || null; }
    function natOk(c) { return c && c.pend.indexOf("naturaleza") < 0 ? c.n : []; }
    function matOf(c) { return c && c.m ? c.m : null; }
    function matName(n) { var t = LPRA && LPRA.titulos[n]; return t ? (es() ? t.es : t.en) : ""; }
    function clPass(l) {
      var c = cl(l);
      if (fNat === "pend") return !!(c && c.pend.indexOf("naturaleza") >= 0);
      if (fNat && natOk(c).indexOf(fNat) < 0) return false;
      if (fMat && String(matOf(c)) !== fMat) return false;
      return true;
    }
    function tagsHtml(l) {
      var c = cl(l); if (!c) return "";
      var h = natOk(c).map(function (k) { return '<i class="ltg">' + esc(tt("nat_" + k)) + '</i>'; }).join("");
      if (matOf(c)) h += '<i class="ltg ltm">' + esc(matName(c.m)) + '</i>';
      if (c.pend.indexOf("naturaleza") >= 0) h += '<i class="ltg ltp">' + esc(tt("clPend")) + '</i>';
      return h ? '<span class="ltags">' + h + '</span>' : "";
    }
    // Nombre de la ley en la lista: el primero que el título oficial pone entre comillas (el de la ley que enmienda,
    // o el suyo si es nueva o conmemorativa) y, debajo, lo que hace: el texto después de «a los fines de» o «con el
    // propósito de». Sin comillas, se muestra el título oficial como siempre. Nunca se inventa: todo es texto del título.
    function whatOf(t) {
      var w = t.match(/(?:a los fines de|a fin de|con el prop[oó]sito de|con el fin de)\s+([\s\S]+)$/i);
      return w ? "Para " + w[1].replace(/;?\s*y,? para otros fines(?: relacionados)?\.?\s*$/i, "").replace(/[;,.\s]+$/, "") + "." : "";
    }
    function lawName(l) {
      var t = String(l.title || ""), fix = NOMS[l.law], m;
      if (fix) {
        return { name: fix.nombre, what: whatOf(t), ref: null };
      }
      m = t.match(/["\u201C\u201D\u00AB]([^"\u201C\u201D\u00AB\u00BB]{4,200}?)(?:["\u201C\u201D\u00BB]|''|\u2019\u2019)/);
      if (!m) return null;
      var what = whatOf(t);
      // Número de la ley que lleva ese nombre, si el título lo dice justo antes («Ley 83-2025, según enmendada, conocida como …»)
      var before = t.slice(Math.max(0, m.index - 140), m.index), refs = before.match(/Ley(?:\s+N[uú]m\.?)?\s+\d+-\d{4}/gi), ref = null;
      if (refs) ref = refs[refs.length - 1].match(/(\d+-\d{4})/)[1];
      return { name: m[1].replace(/^[\s,.]+|[\s,.]+$/g, ""), what: what, ref: ref };
    }
    // La ficha de quien gobierna muestra sus leyes con el mismo nombre y las mismas etiquetas
    window.LEYN = { name: lawName, tags: tagsHtml };
    // Enlace a otra ley que está en la lista (solo las que están en la app)
    // De 1993 a 2024, solo si SUTRA la tiene (data/fuentes/leyes-1993-2024-numeros.json)
    function hasPast(n) { var p = n.split("-"), a = pastN && pastN[p[1]]; return !!a && +p[0] >= 1 && +p[0] <= a.max && a.faltan.indexOf(+p[0]) < 0; }
    function hasLaw(n) { return hasPast(n) || !!(all && all.some(function (x) { return x.law === n; })); }
    // Casi toda ley nombra otra anterior: con la ley cerrada ese texto no es enlace (.lgp), para que tocarla la abra
    function goA(n, html) { return '<a href="#gobierno/leyes" class="lgo' + (hasPast(n) ? ' lgp' : '') + '" data-lawgo="' + esc(n) + '">' + html + '</a>'; }
    function linkify(txt, self) {
      return esc(txt).replace(/Ley(?:\s+N[uú]m\.?)?\s+(\d+-\d{4})/gi, function (all, n) { return n !== self && hasLaw(n) ? goA(n, all) : all; });
    }
    // Filtros: naturaleza (botones) y materia (lista de títulos de las LPRA con leyes)
    var clBox = document.createElement("div"); clBox.className = "lcl"; clBox.id = "lawCl"; clBox.hidden = true;
    document.getElementById("lawFind").insertAdjacentElement("afterend", clBox);
    function renderCl() {
      if (!CL || (P ? !P.f : !laws || !laws.length)) { clBox.hidden = true; return; }
      var cn = {}, cm = {}, np = 0;
      if (P) { cn = P.f.nature; cm = P.f.subject; np = P.f.pending; }
      else laws.forEach(function (l) { var c = cl(l); if (!c) return; natOk(c).forEach(function (k) { cn[k] = (cn[k] || 0) + 1; }); if (matOf(c)) cm[c.m] = (cm[c.m] || 0) + 1; if (c.pend.indexOf("naturaleza") >= 0) np++; });
      // Naturaleza y materia: dos listas desplegables en una fila, las dos con «Todas» de entrada (pedido del dueño, 22 dic. 2026)
      var opt = function (v, lbl, n, sel) { return '<option value="' + v + '"' + (sel === v ? " selected" : "") + '>' + esc(lbl) + (n != null ? ' (' + N(n) + ')' : '') + '</option>'; };
      var h = '<div class="lclrow"><label class="lcf"><span class="lcll">' + esc(tt("clN")) + '</span><select class="lsel" id="lclN">' + opt("", tt("clAll"), null, fNat) +
        NATS.filter(function (k) { return cn[k]; }).map(function (k) { return opt(k, tt("nat_" + k), cn[k], fNat); }).join("") + (np ? opt("pend", tt("clPend"), np, fNat) : "") + '</select></label>' +
        '<label class="lcf"><span class="lcll">' + esc(tt("clM")) + '</span><select class="lsel" id="lclM">' + opt("", tt("clAll"), null, fMat) +
        Object.keys(cm).sort(function (a, b) { return a - b; }).map(function (k) { return opt(k, matName(k), cm[k], fMat); }).join("") + '</select></label>' +
        '<button type="button" class="lcli" data-lchow aria-expanded="false" aria-controls="lclHow">ⓘ <span>' + esc(tt("clHow")) + '</span></button></div>' + howHtml();
      clBox.innerHTML = h; clBox.hidden = false;
    }
    function howHtml() {
      var T = LPRA ? Object.keys(LPRA.titulos).map(function (k) { return k + '. ' + esc(matName(k)); }).join(" · ") : "";
      return '<div class="lchow" id="lclHow" hidden><p>' + esc(tt("clRules")) + '</p><ul>' + NATS.map(function (k) { return '<li>' + esc(tt("natR_" + k)) + '</li>'; }).join("") + '</ul><p>' + esc(tt("clRulesM")) + ' ' + T + '. ' + (LPRA ? fuA(LPRA.url_es, esc(LPRA.fuente)) : "") + '</p><p class="lcnote">' + esc(tt("clNote")) + '</p></div>';
    }
    function showHow() { var p = clBox.querySelector("#lclHow"), b = clBox.querySelector("button[data-lchow]"); if (!p) return; p.hidden = !p.hidden; b.setAttribute("aria-expanded", String(!p.hidden)); if (!p.hidden) p.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    clBox.addEventListener("click", function (e) {
      if (e.target.closest("[data-lchow]")) showHow();
    });
    clBox.addEventListener("change", function (e) { if (e.target.id === "lclM") fMat = e.target.value; else if (e.target.id === "lclN") fNat = e.target.value; else return; shown = true; lim = PAGE; if (P) ask(); else render(); });
    function loadCl() {
      var j = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }, nom, cla;
      // Nombres revisados a mano para las leyes cuyo título no trae uno entre comillas (o trae uno que no es el de una ley)
      nom = j("data/fuentes/nombres-leyes.json").then(function (r) { NOMS = r.leyes || {}; if (laws) render(); document.dispatchEvent(new Event("leyn")); }, function () {});
      cla = Promise.all([j("data/fuentes/clasificacion-leyes.json"), j("data/fuentes/lpra-titulos.json"), j("data/fuentes/leyes-base-lpra.json")]).then(function (r) {
        CL = r[0].leyes; LPRA = r[1]; BASES = r[2].bases || {}; renderCl(); render(); document.dispatchEvent(new Event("leyn"));
      }, function () { CL = null; renderCl(); });
      clReady = Promise.all([nom, cla]);
    }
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
        var MH = D.members["house-2025"], gh = { y: [], n: [], a: [], ab: [] };
        if (v.nv && MH) MH.members.forEach(function (m) { var k = v.nv[m.name]; if (k && gh[k]) gh[k].push(m); });
        s += hbBar(v);
        if (v.nv) s += '<div class="vgrps">' + ["y", "n", "a", "ab"].map(function (k) { return gh[k].length ? names(k, tt(k === "ab" ? "hbc_ab" : "hbc_" + k), gh[k], "house") : ""; }).join("") + '</div>';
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
      var s = '<div class="lvote"><p class="lvh"><b>' + esc(tt(r.chamber === "senate" ? "lawsVSen" : "lawsVHouse")) + '</b> · ' + esc(fmtDate(r.date)) + (r.outcome === "failed" ? ' · ' + esc(tt("lawsVFailed")) : '') + (r.doc ? srcIa('data-docv="' + (DOCV.push(r.doc) - 1) + '"', tt("lawsVPdf")) : '') + '</p>';
      if (r.count.y == null) s += '<p class="note">' + esc(tt("lawsVNoTot")) + '</p>'; else s += vtBar(r.count);
      if (r.n) s += '<div class="vgrps">' + ["y", "n", "a", "x"].map(function (k) { return g[k].length ? names(k, tt("vt_" + k), g[k], r.chamber) : ""; }).join("") + '</div>';
      else if (r.count.y != null) s += '<p class="note">' + esc(tt("lawsVNoInd")) + '</p>';
      var nota = es ? r.note_es : r.note_en; if (nota) s += '<p class="note">' + esc(nota) + '</p>';
      return s + '</div>';
    }
    function localVotes(l) {
      var V = lawVotes(l.code), s = V.length ? V.map(voteHtml).join("") : '<p class="note">' + esc(tt("lawsNoVotes")) + '</p>';
      var docs = []; V.forEach(function (o) { (o.v.docs || []).forEach(function (d) { if (docs.every(function (x) { return x.url !== d.url; })) docs.push(d); }); });
      if (docs.length) s += docsHtml({ docs: docs.filter(function (d) { return !l.pdf || d.url !== l.pdf.url; }) });
      return s;
    }
    // Llena la autoría y las votaciones de lo que esté abierto (en Leyes, en «Lo más reciente» y en la ficha de quien gobierna)
    var LV = {};
    function fill(root) {
      AUT.fill(root);
      root.querySelectorAll(".lvs[data-lv]:not([data-done])").forEach(function (el) {
        if (el.closest(".lvd").parentNode.closest("details:not([open])")) return; // se llena al abrir la ley
        var l = LV[el.dataset.lv]; el.setAttribute("data-done", "");
        if (!BateySupabase.votes) { el.innerHTML = localVotes(l); return; }
        BateySupabase.votes(l.code).then(function (rows) { el.innerHTML = rows.length ? rows.map(rcHtml).join("") : localVotes(l); votSum(el, rows); }, function () { el.innerHTML = localVotes(l); });
      });
    }
    // Resumen en la fila «Votaciones», sin abrirla: a favor y en contra en cada cuerpo
    function votSum(el, rows) {
      var o = el.parentNode.querySelector(".lvsum"); if (!o) return;
      o.innerHTML = ["senate", "house"].map(function (ch) {
        var r = rows.filter(function (x) { return x.chamber === ch && x.count.y != null; }).pop();
        return r ? '<span>' + esc(tt(ch === "senate" ? "lawsVSen" : "lawsVHouse")) + ' <b>' + r.count.y + '–' + (r.count.n || 0) + '</b></span>' : '';
      }).join("");
    }
    // Lo que se ve al abrir una ley, con la misma forma en toda la app (pedido del dueño, 26 dic. 2026): fecha y
    // botones, Autoría, y dos filas que se abren, Coautores y Votaciones, conectadas a la ley con una línea.
    function body(l) {
      if (l.past) return pastBody(l);
      LV[l.code] = l;
      var s = '<div class="ltop"><small>' + esc(tt("lawsSigned", { d: fmtDate(l.signed) })) + ' · ' + esc(l.code) + '</small><p class="docb">' + lawBtns(l) + '</p>';
      if (!l.pdf) s += '<p class="note">' + esc(tt("lawsNoPdf")) + '</p>';
      s += '</div>' + AUT.slot(l.code);
      s += '<div class="ltr"><details class="vgrp lvd"><summary>' + esc(tt("lawsVotes")) + '<span class="lvsum" title="' + esc(tt("lvSumT")) + '"></span></summary><div class="lvs" data-lv="' + esc(l.code) + '"><p class="note">' + esc(tt("lawsVLoading")) + '</p></div></details></div>';
      return s;
    }
    // Ley de 1993 a 2024: fecha y botones, y sus votaciones finales con el texto literal de SUTRA y su documento oficial
    function pastBody(l) {
      var s = '<div class="ltop"><small>' + esc([tt("lawsSigned", { d: fmtDate(l.signed) }), l.code].filter(Boolean).join(" · ")) + '</small><p class="docb">' +
        (l.word ? '<a class="btn sm" href="' + esc(l.word.url) + '" download="' + esc(l.word.file) + '">' + esc(tt("lpWord")) + '</a>' : '') +
        lawBtns(l) + '</p>';
      if (!l.pdf && !l.word) s += '<p class="note">' + esc(tt("lpNoDoc")) + '</p>';
      if (l.note) s += '<p class="note">' + esc(l.note) + '</p>';
      return s + '</div><div class="ltr"><details class="vgrp lvd"><summary>' + esc(tt("lpEv")) + '</summary><div class="lvs">' + (l.votes.length ? '<ul class="lpev">' + l.votes.map(function (v) {
        return '<li><b>' + esc(fmtDate(v.f)) + '</b> ' + esc(v.t) + (v.u ? ' <a href="' + esc(v.u) + '" target="_blank" rel="noopener">' + esc(tt("lpEvDoc")) + ' &#8599;</a>' : '') + '</li>';
      }).join("") + '</ul>' : '<p class="note">' + esc(tt("lpEvNone")) + '</p>') + '</div></details></div>';
    }
    function render() {
      document.getElementById("lawT").textContent = tt("lawsTitle", { t: span(ELEC.term) });
      document.getElementById("lawFind").hidden = !P && !!(laws && !laws.length && !failed);
      if (P ? P.fail : failed) { box.innerHTML = '<p class="note">' + esc(tt("govFail")) + ' <button type="button" class="btn sm" data-lawretry>' + esc(tt("lawsRetry")) + '</button></p>'; return; }
      if (P ? P.wait && !P.rows.length : !laws) { box.innerHTML = '<p class="note">' + esc(tt("lawsLoading")) + '</p>'; return; }
      // Cuatrienio sin leyes en la app: se dice, con un botón a los que sí tienen
      if (!P && !laws.length) {
        var W = withLaws();
        box.innerHTML = '<div class="lawnone"><p><b>' + esc(tt("lawsTermNone", { t: span(term) })) + '</b></p>' + (W.length ? '<p>' + esc(tt("lawsTermHave", { t: W.map(span).join(", ") })) + '</p><p>' +
          '<button type="button" class="btn sm" data-lawterm>' + esc(tt("lawsTermGo", { t: span(W[0]) })) + '</button></p>' : '') + '</div>';
        return;
      }
      var open = {}; box.querySelectorAll("details[data-li][open]").forEach(function (d) { var o = view[+d.dataset.li]; if (o) open[o.law] = 1; });
      var f = fold(q.value.trim());
      view = P ? P.rows : laws.filter(function (l) { return (!f || fold(l.law + " " + l.code + " " + l.title).indexOf(f) >= 0) && clPass(l); });
      var cnt = P ? P.total || 0 : view.length, tot = P ? P.f && P.f.total : laws.length, vis = P ? view : view.slice(0, lim);
      var lbl = (f || fNat || fMat) && tot != null ? tt("lawsCountQ", { m: N(cnt), n: N(tot), t: span(term) }) : tt("lawsCount", { n: N(cnt), t: span(term) });
      var h = '<button type="button" class="lawtog" data-lawtog aria-expanded="' + shown + '" aria-controls="lawUl"><span>' + esc(lbl) + '</span><b>' + esc(tt(shown ? "lawsHide" : "lawsShow")) + '</b></button>';
      if (shown) {
        if (P) h += '<p class="note">' + esc(tt("lpAs")) + '</p>';
        h += '<ul class="govl" id="lawUl">' + vis.map(function (l, i) {
          var nm = lawName(l);
          return '<li><details data-li="' + i + '"' + (open[l.law] ? ' open' : '') + '><summary><span class="lw"><span class="lwh"><b>' + esc(tt("govLaw", { n: l.law })) + '</b>' + tagsHtml(l) + '</span>' +
            (nm ? '<span class="lnm">' + (nm.ref && nm.ref !== l.law && hasLaw(nm.ref) ? goA(nm.ref, esc(nm.name)) : esc(nm.name)) + '</span>' + '<span class="lt">' + linkify(nm.what || l.title, l.law) + '</span>' : '<span class="lt">' + linkify(l.title, l.law) + '</span>') + '</span></summary><div class="lbody">' + (open[l.law] ? body(l) : '') + '</div></details></li>';
        }).join("") + '</ul>';
        if (cnt > vis.length) h += '<button type="button" class="btn sm lawmore" data-lawmore' + (P && P.wait ? ' disabled' : '') + '>' + esc(P && P.wait ? tt("lawsLoading") : tt("lpMore", { n: N(Math.min(PAGE, cnt - vis.length)) })) + '</button>';
        if (!view.length) h += '<p class="note">' + esc(tt("govNone")) + '</p>';
        else if (view.length > 8) h += '<button type="button" class="btn sm lawup" data-lawtog>' + esc(tt("lawsHide")) + ' &uarr;</button>';
      }
      box.innerHTML = h; fill(box);
    }
    // Abre otra ley de la lista: sin filtros ni búsqueda, desplegada y a la vista
    function goLaw(n) {
      if (hasPast(n)) return openPast(n);
      toTerm((all || []).filter(function (x) { return x.law === n; })[0]);
      fNat = ""; fMat = ""; q.value = ""; shown = true; renderCl(); render();
      var k = -1; view.forEach(function (x, i) { if (x.law === n) k = i; });
      if (k >= lim) { lim = k + 1; render(); }
      var d = k >= 0 && box.querySelector('details[data-li="' + k + '"]'); if (!d) return;
      d.open = true; d.scrollIntoView({ block: "start", behavior: "smooth" });
    }
    function load() {
      if (!window.BateySupabase) { failed = true; render(); return; }
      render();
      BateySupabase.gov().then(function (G) { all = G.laws; failed = false; setLaws(); renderCl(); render(); }, function () { failed = true; render(); });
      // los votos pueden llegar de Supabase después: se vuelve a dibujar lo abierto
      if (window.BATEY_READY && BATEY_READY.then) BATEY_READY.then(function () { if (laws && shown) render(); }, function () {});
    }
    q.addEventListener("input", function () { if (q.value.trim()) shown = true; lim = PAGE; if (P) askSoon(); else render(); });
    document.getElementById("lawFind").addEventListener("submit", function (e) { e.preventDefault(); q.blur(); if (q.value.trim()) shown = true; if (P) { clearTimeout(pTimer); ask(); } else render(); });
    box.addEventListener("toggle", function (e) {
      var d = e.target; if (!d.matches || !d.matches("details[data-li]") || !d.open) return;
      var b = d.querySelector(".lbody"); if (!b.innerHTML) { b.innerHTML = body(view[+d.dataset.li]); fill(box); }
    }, true);
    box.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target : null; if (!t) return;
      if (t.closest("[data-lawmore]")) { var n0 = view.length; if (P) ask(true); else { n0 = lim; lim += PAGE; render(); var nx = box.querySelector('details[data-li="' + n0 + '"] > summary'); if (nx) nx.focus({ preventScroll: true }); } return; }
      if (t.closest("[data-lawretry]")) { if (P) { ask(); return; } failed = false; load(); return; }
      if (t.closest("[data-lawterm]")) { toTerm(); var tb = document.querySelector("#gterm [data-tdd]"); if (tb) tb.focus({ preventScroll: true }); return; }
      if (tap(e)) return;
      var tg = t.closest("[data-lawtog]");
      if (tg) { var up = tg.classList.contains("lawup"); shown = !shown; render(); if (up) document.getElementById("lawentry").scrollIntoView({ block: "start", behavior: "smooth" }); return; }
      if (t.closest("[data-lchow]")) { var p = clBox.querySelector("#lclHow"); if (p && p.hidden) showHow(); else if (p) p.scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
    });
    // Lo que se puede tocar dentro de una ley abierta (en esta lista o en «Lo más reciente»): otra ley, un legislador, su conversación
    function tap(e) {
      var t = e.target, go = t.closest("[data-lawgo]"), lg = t.closest("[data-lawleg]"), bl = t.closest("[data-btlaw]");
      if (go) { e.preventDefault(); if (ELEC.gtab !== "ley") govTab("ley"); goLaw(go.dataset.lawgo); }
      else if (lg) { if (!SEN.open("2025", lg.dataset.name, false, lg.dataset.lawleg)) openLeg(lg.dataset.lawleg, lg.dataset.name, lg); }
      else if (bl) { setTab("batey"); window.BateyConversaciones.openLaw(+bl.dataset.btlaw); }
      else return false;
      return true;
    }
    // Una sola ley, con lo mismo que muestra la lista al abrirla, para «Lo más reciente» (que ya dice el número)
    function one(n) {
      return Promise.all([BateySupabase.gov(), clReady]).then(function (r) {
        var l = r[0].laws.filter(function (x) { return x.law === n; })[0]; if (!l) throw new Error("Ley " + n + " no está en la base");
        var nm = lawName(l);
        return { html: '<div class="lawlist"><div class="lw">' + tagsHtml(l) + (nm ? '<span class="lnm">' + esc(nm.name) + '</span>' : '') + '<span class="lt">' + linkify(nm && nm.what || l.title, l.law) + '</span></div><div class="lbody">' + body(l) + '</div></div>',
          fill: fill };
      });
    }
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { renderCl(); render(); }, 0); });
    load(); loadCl();
    fetch("data/fuentes/leyes-1993-2024-numeros.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) { pastN = j.anios; if (laws || P) render(); } }, function () {});
    return { sync: sync, toTerm: toTerm, openPast: openPast, one: one, tap: tap, body: body, fill: fill };
  })();
