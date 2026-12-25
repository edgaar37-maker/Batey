  // Pantalla propia de cada comisionado residente (#gobierno/comisionado/<año de inicio>/<nombre>): ficha con
  // la foto oficial (Clerk de la Cámara federal para quien ocupa el cargo; Oficina del Historiador de la
  // Cámara o Congress.gov para los anteriores), partido, caucus, periodo, comisiones y oficinas (solo quien
  // ocupa el cargo hoy), y las medidas que presentó o copatrocinó según Congress.gov, con su último trámite.
  // Mismo diseño que la ficha de cada legislador (clases .sen-*). Datos: scripts/comisionados_perfiles.py.
  var RCF = (function () {
    Object.assign(UI.es, { rcEyebrow: "Comisionado residente · {t}", rcFunc: "Representa a Puerto Rico en la Cámara de Representantes de Estados Unidos y es el único miembro del Congreso elegido por cuatro años. Presenta proyectos y enmiendas, participa en los debates del pleno y vota en las comisiones, pero no vota en la aprobación final de las leyes en el pleno.", rcFuncSrc: "Fuente: 48 U.S.C. § 891 y la oficina del comisionado residente", rcEyebrowF: "Comisionada residente · {t}", rcRoleM: "Comisionado residente en Washington", rcRoleF: "Comisionada residente en Washington",
      rcCaucus: "En la Cámara federal", rcCaucusD: "Caucus demócrata", rcCaucusR: "Caucus republicano",
      rcVoteH: "No vota en el pleno", rcVote: "Es miembro de la Cámara de Representantes federal con voz, pero sin voto en la aprobación final de las medidas en el pleno. Puede presentar medidas, hablar en el pleno y votar en las comisiones a las que pertenece.", rcVoteSrc: "Fuente: Servicio de Investigación del Congreso (CRS)",
      rcCom: "Comisiones", rcComSrc: "Fuente: Secretaría de la Cámara federal (clerk.house.gov), consultado el {d}", rcComNone: "Las comisiones de periodos anteriores aún no están cargadas; se añadirán con su fuente oficial.",
      rcDC: "Oficina en Washington", rcPR: "Oficina en Puerto Rico", rcCtSrcDC: "Fuente: Secretaría de la Cámara federal (clerk.house.gov)", rcCtSrcPR: "Fuente: sitio oficial de la oficina", rcCtDate: "consultado el {d}",
      rcPhotoC: "Foto: Secretaría de la Cámara federal (clerk.house.gov), dominio público", rcPhotoH: "Foto: Oficina del Historiador de la Cámara federal (history.house.gov), dominio público", rcPhotoG: "Foto: Congress.gov (Biblioteca del Congreso)",
      rcProf: "Perfil en Congress.gov", rcProfB: "Directorio biográfico del Congreso", rcWeb: "Sitio oficial",
      rcFlH: "Medidas presentadas", rcFlSum: "Figura en <b>{n}</b> medidas del Congreso: autor de <b>{a}</b> y coautor de <b>{c}</b>, según Congress.gov.", rcFlSumF: "Figura en <b>{n}</b> medidas del Congreso: autora de <b>{a}</b> y coautora de <b>{c}</b>, según Congress.gov.",
      rcFlLoading: "Cargando las medidas…", rcFlFail: "No se pudieron cargar las medidas. Intente más tarde.", rcFlNotYet: "Las medidas de este periodo aún no están cargadas. Se añadirán con su fuente (Congress.gov), nunca sin ella.",
      rcFlOld: "Congress.gov no tiene las medidas de este periodo (anterior a 1973).", rcFlNone: "Congress.gov no lo lista como autor ni coautor de ninguna medida.",
      rcAuA: "Autor", rcAuAF: "Autora", rcAuC: "Coautor", rcAuCF: "Coautora", rcAllR: "Autor y coautor ({n})", rcAllRF: "Autora y coautora ({n})", rcAllC: "Todos los Congresos ({n})", rcCongress: "{n}.º Congreso ({a}–{b})",
      rcFlQ: "Buscar en sus medidas", rcFiled: "Presentada el {d}", rcLast: "Último trámite: {e} ({d})", rcLaw: "Ley pública", rcSee: "Congress.gov",
      rcFlNote: "Fuente: Congress.gov (Biblioteca del Congreso). El último trámite se muestra tal como lo publica Congress.gov (en inglés). No incluye enmiendas.", rcFlAsOf: "Datos consultados el {d}." });
    Object.assign(UI.en, { rcEyebrow: "Resident Commissioner · {t}", rcFunc: "Represents Puerto Rico in the U.S. House of Representatives and is the only member of Congress elected to a four-year term. Introduces bills and amendments, takes part in floor debate and votes in committees, but does not vote on final passage of legislation on the floor.", rcFuncSrc: "Source: 48 U.S.C. § 891 and the Resident Commissioner’s office", rcEyebrowF: "Resident Commissioner · {t}", rcRoleM: "Resident Commissioner in Washington", rcRoleF: "Resident Commissioner in Washington",
      rcCaucus: "In the U.S. House", rcCaucusD: "Democratic caucus", rcCaucusR: "Republican caucus",
      rcVoteH: "No floor vote", rcVote: "A member of the U.S. House of Representatives with a voice but no vote on final passage of measures on the floor. The Resident Commissioner can introduce measures, speak on the floor and vote in the committees they serve on.", rcVoteSrc: "Source: Congressional Research Service (CRS)",
      rcCom: "Committees", rcComSrc: "Source: Office of the Clerk of the U.S. House (clerk.house.gov), checked {d}", rcComNone: "Committees for earlier terms are not loaded yet; they will be added with their official source.",
      rcDC: "Washington office", rcPR: "Puerto Rico office", rcCtSrcDC: "Source: Office of the Clerk of the U.S. House (clerk.house.gov)", rcCtSrcPR: "Source: the office's official website", rcCtDate: "checked {d}",
      rcPhotoC: "Photo: Office of the Clerk of the U.S. House (clerk.house.gov), public domain", rcPhotoH: "Photo: Office of the Historian of the U.S. House (history.house.gov), public domain", rcPhotoG: "Photo: Congress.gov (Library of Congress)",
      rcProf: "Profile at Congress.gov", rcProfB: "Biographical Directory of Congress", rcWeb: "Official website",
      rcFlH: "Measures filed", rcFlSum: "Listed on <b>{n}</b> measures in Congress: sponsor of <b>{a}</b> and cosponsor of <b>{c}</b>, according to Congress.gov.", rcFlSumF: "Listed on <b>{n}</b> measures in Congress: sponsor of <b>{a}</b> and cosponsor of <b>{c}</b>, according to Congress.gov.",
      rcFlLoading: "Loading the measures…", rcFlFail: "The measures could not be loaded. Please try again later.", rcFlNotYet: "Measures for this term are not loaded yet. They will be added with their source (Congress.gov), never without it.",
      rcFlOld: "Congress.gov does not have the measures for this term (before 1973).", rcFlNone: "Congress.gov does not list them as sponsor or cosponsor of any measure.",
      rcAuA: "Sponsor", rcAuAF: "Sponsor", rcAuC: "Cosponsor", rcAuCF: "Cosponsor", rcAllR: "Sponsor and cosponsor ({n})", rcAllRF: "Sponsor and cosponsor ({n})", rcAllC: "All Congresses ({n})", rcCongress: "{n}th Congress ({a}–{b})",
      rcFlQ: "Search their measures", rcFiled: "Introduced {d}", rcLast: "Latest action: {e} ({d})", rcLaw: "Public law", rcSee: "Congress.gov",
      rcFlNote: "Source: Congress.gov (Library of Congress). The latest action is shown as Congress.gov publishes it. Amendments are not included.", rcFlAsOf: "Data checked {d}." });
    // Comisionadas (así las titula su perfil oficial); el resto, «Comisionado»
    var FEM = { "gonzalez-colon": true };
    // Sin medidas en Congress.gov (su registro de autores empieza en 1973); los dos primeros, tampoco con perfil
    var OLD = { F000087: true, P000405: true, C000775: true };
    var CRS = "https://crsreports.congress.gov/product/pdf/R/R40555";
    var PAGE = 25, el = null, S = null, lb = null, fileP = null;
    // ov = la ficha encima de la página; IN = la misma ficha dentro de la pestaña Comisionado residente (pedido del dueño,
    // 25 dic. 2026: todo a la vista sin entrar a la ficha). Mientras la de encima está abierta, la de la pestaña espera en IN.
    var ov = null, IN = null;
    function inl() { return !!IN && el === IN.el; }
    function fresh(r) { return { id: r.id, fl: null, err: false, asOf: null, q: "", r: "all", c: "all", n: PAGE }; }
    function N(n) { return n.toLocaleString("es-PR"); }
    function list() { return D.commissioners || []; }
    function byId(id) { return list().filter(function (r) { return r.id === id; })[0] || null; }
    function slug(n) { return fold(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function hashOf(r) { return "#gobierno/comisionado/" + r.start.slice(0, 4) + "/" + slug(r.name); }
    function find(year, name) { var s = slug(name); return list().filter(function (r) { return r.start.slice(0, 4) === String(year) && slug(r.name) === s; })[0] || null; }
    function period(r) { return fmtDate(r.start) + tt("rangeTo") + (r.end ? fmtDate(r.end) : tt("present")); }
    function termLbl(r) { return r.start.slice(0, 4) + "–" + (r.end ? r.end.slice(0, 4) : tt("present")); }
    function F(k) { return S && FEM[S.id] && UI[lang] && UI[lang][k + "F"] ? k + "F" : k; }
    function ini(r) { return '<span class="ini" style="background:' + pcol(r.party) + '">' + esc(r.name.split(/\s+/).filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join("")) + '</span>'; }
    function photoSrc(r) { var u = (r.foto && r.foto.u) || ""; return tt(/clerk\.house\.gov/.test(u) ? "rcPhotoC" : /history/.test(u) ? "rcPhotoH" : "rcPhotoG"); }
    function photo(r) {
      var f = r.foto;
      if (!f) return '<figure class="sen-ph"><div class="ph">' + ini(r) + '</div></figure>';
      var r2 = BateySupabase.config.docs + "/" + f.r.split("/").map(encodeURIComponent).join("/");
      return '<figure class="sen-ph"><div class="ph"><button type="button" class="sen-phb" data-rcph aria-label="' + esc(tt("senPhZoom") + ": " + r.name) + '"><img src="' + esc(r2) + '" data-alt="' + esc(f.u) + '" alt="' + esc(r.name) + '" title="' + esc(photoSrc(r)) + '" loading="lazy" decoding="async"></button></div></figure>';
    }
    function tel(n) { return n ? '<a href="tel:+1' + n.replace(/\D/g, "") + '">' + esc(n) + '</a>' : ''; }
    function office(k, o, d) {
      if (!o) return '';
      return '<dt>' + esc(tt(k === "dc" ? "rcDC" : "rcPR")) + '</dt><dd class="sen-ct">' + (o.dir ? esc(o.dir) + '<br>' : '') + tel(o.tel) +
        '<br><small>' + fuA(o.u, esc(tt(k === "dc" ? "rcCtSrcDC" : "rcCtSrcPR")) + (d ? ', ' + esc(tt("rcCtDate", { d: fmtDate(d) })) : '')) + '</small></dd>';
    }
    function card(r) {
      var s = '<section class="sen-card">' + photo(r) + '<div><h2 id="rcT">' + esc(r.name) + '</h2><p class="sen-pty"><i class="sw" style="background:' + pcol(r.party) + '"></i>' + esc(pname(r.party)) + '</p></div><dl class="hxdl">';
      s += '<dt>' + esc(tt("gfRole")) + '</dt><dd>' + esc(tt(FEM[r.id] ? "rcRoleF" : "rcRoleM")) + (r.end ? '' : ' <small>(' + esc(tt("gfNow")) + ')</small>') + '</dd>';
      s += '<dt>' + esc(tt("gfPeriod")) + '</dt><dd>' + esc(period(r)) + '</dd>';
      s += '<dt>' + esc(tt("rcCaucus")) + '</dt><dd>' + esc(tt(r.caucus === "R" ? "rcCaucusR" : "rcCaucusD")) + '</dd>';
      var ct = r.contacto;
      if (ct && !r.end) s += office("dc", ct.dc, ct.d) + office("pr", ct.pr, ct.d);
      s += '</dl>';
      s += '<div class="rc-vote"><b>' + esc(tt("rcVoteH")) + '.</b> ' + esc(tt("rcVote")) + ' <a href="' + CRS + '" target="_blank" rel="noopener">' + esc(tt("rcVoteSrc")) + ' &#8599;</a></div>';
      s += '<p class="hxact"><a class="btn sm" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(tt(/bioguide/.test(r.url) ? "rcProfB" : "rcProf")) + ' &#8599;</a>' + (r.web && !r.end ? '<a class="btn sm" href="' + esc(r.web) + '" target="_blank" rel="noopener">' + esc(tt("rcWeb")) + ' &#8599;</a>' : '') + '</p>';
      return s + '</section>';
    }
    function comHtml(r) {
      if (!r.comisiones || !r.comisiones.length) return '<p class="note">' + esc(tt("rcComNone")) + '</p>';
      return '<ul class="rc-com">' + r.comisiones.map(function (c) { return '<li><b>' + esc(c.n) + '</b>' + (c.s && c.s.length ? '<ul>' + c.s.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' : '') + '</li>'; }).join("") +
        '</ul><p class="note">' + fuA(r.comisionesU, esc(tt("rcComSrc", { d: fmtDate((r.contacto && r.contacto.d) || "") }))) + '</p>';
    }
    // --- Medidas (data/fuentes/medidas-comisionados.json; se baja una vez al abrir la primera ficha) ---
    function loadFile() {
      fileP = fileP || fetch("data/fuentes/medidas-comisionados.json").then(function (x) { if (!x.ok) throw new Error("medidas " + x.status); return x.json(); }).catch(function (e) { fileP = null; throw e; });
      return fileP;
    }
    function years(c) { var a = 1789 + 2 * (c - 1); return { a: a, b: a + 2 }; }
    function filtered() {
      var q = fold(S.q.trim());
      return S.fl.filter(function (x) {
        if (S.r !== "all" && x.rol !== S.r) return false;
        if (S.c !== "all" && String(x.congreso) !== S.c) return false;
        if (q && fold([x.codigo, x.titulo, x.ultimo && x.ultimo.texto].join(" ")).indexOf(q) < 0) return false;
        return true;
      });
    }
    function isLaw(x) { return x.ultimo && /^Became Public Law/i.test(x.ultimo.texto || ""); }
    function row(x) {
      var la = x.ultimo || {};
      return '<li' + (isLaw(x) ? ' class="fl-ley"' : '') + '><span class="m">' + esc(x.codigo) + ' <small>' + esc(tt("rcCongress", { n: x.congreso, a: years(x.congreso).a, b: years(x.congreso).b }).replace(/ \(.*\)$/, "")) + '</small>' + (isLaw(x) ? ' <span class="sen-st">' + esc(tt("rcLaw")) + '</span>' : '') + '</span>' +
        '<span class="v">' + esc(tt(x.rol === "autor" ? F("rcAuA") : F("rcAuC"))) + '</span>' + (x.titulo ? '<p class="t" title="' + esc(x.titulo) + '">' + esc(x.titulo) + '</p>' : '') +
        '<p class="e">' + (x.presentada ? esc(tt("rcFiled", { d: fmtDate(x.presentada) })) : '') + (x.url ? ' · <a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(tt("rcSee")) + ' &#8599;</a>' : '') +
        (la.texto ? '<br>' + esc(tt("rcLast", { e: la.texto, d: fmtDate(la.fecha) })) : '') + '</p></li>';
    }
    function listHtml() {
      var L = filtered(), shown = L.slice(0, S.n);
      var s = '<p class="note" aria-live="polite">' + esc(tt("senShown", { s: N(shown.length), n: N(L.length) })) + '</p>';
      s += shown.length ? '<ul class="sen-l sen-au sen-fl">' + shown.map(row).join("") + '</ul>' : '<p class="note">' + esc(tt("senFlNoMatch")) + '</p>';
      if (L.length > S.n) s += '<button type="button" class="btn sen-more" data-rcmore>' + esc(tt("senMore", { n: Math.min(PAGE, L.length - S.n) })) + '</button>';
      return s;
    }
    function flHtml() {
      var r = byId(S.id);
      if (OLD[r.bioguide]) return '<p class="note">' + esc(tt("rcFlOld")) + '</p>';
      if (S.err) return '<p class="note">' + esc(tt("rcFlFail")) + '</p>';
      if (S.fl === undefined) return '<p class="note">' + esc(tt("rcFlNotYet")) + '</p>';
      if (!S.fl) return '<p class="note">' + esc(tt("rcFlLoading")) + '</p>';
      if (!S.fl.length) return '<p class="note">' + esc(tt("rcFlNone")) + '</p>';
      var a = S.fl.filter(function (x) { return x.rol === "autor"; }).length, cs = {};
      S.fl.forEach(function (x) { cs[x.congreso] = (cs[x.congreso] || 0) + 1; });
      var opt = function (v, lbl, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(lbl) + '</option>'; };
      var s = '<p class="sen-ausum">' + tt(F("rcFlSum"), { n: N(S.fl.length), a: N(a), c: N(S.fl.length - a) }) + '</p>';
      s += '<div class="sen-f"><input class="search" type="search" id="rcQ" placeholder="' + esc(tt("rcFlQ")) + '" aria-label="' + esc(tt("rcFlQ")) + '" value="' + esc(S.q) + '">';
      s += '<select id="rcR" aria-label="' + esc(tt("rcAuA")) + '">' + opt("all", tt(F("rcAllR"), { n: N(S.fl.length) }), S.r) + opt("autor", tt(F("rcAuA")) + " (" + N(a) + ")", S.r) + opt("coautor", tt(F("rcAuC")) + " (" + N(S.fl.length - a) + ")", S.r) + '</select>';
      s += '<select id="rcC" aria-label="Congreso">' + opt("all", tt("rcAllC", { n: N(S.fl.length) }), S.c) +
        Object.keys(cs).sort(function (x, y) { return y - x; }).map(function (c) { var y = years(+c); return opt(c, tt("rcCongress", { n: c, a: y.a, b: y.b }) + " · " + N(cs[c]), S.c); }).join("") + '</select></div>';
      return s + '<div id="rcL" class="sen-sec">' + listHtml() + '</div><p class="note">' + esc(tt("rcFlNote")) + (S.asOf ? ' ' + esc(tt("rcFlAsOf", { d: fmtDate(S.asOf) })) : '') + '</p>';
    }
    function render() {
      if (!el || !S) return;
      var r = byId(S.id);
      var com = '<section class="sen-sec" id="rcComSec"><h3>' + esc(tt("rcCom")) + '</h3>' + comHtml(r) + '</section>',
        fl = '<section class="sen-sec" id="rcFlSec"><h3>' + esc(tt("rcFlH")) + '</h3><div id="rcFl">' + flHtml() + '</div></section>';
      if (inl()) { el.innerHTML = fl + com; return; }
      el.innerHTML = '<header class="sen-h"><button type="button" class="btn sm" data-rcx>&larr; ' + esc(tt("senBack")) + '</button><p class="eyebrow">' + esc(tt(FEM[r.id] ? "rcEyebrowF" : "rcEyebrow", { t: termLbl(r) })) + '</p>' + roleP(tt("rcFunc"), (D.rulesSources || {}).rc, tt("rcFuncSrc")) + '</header>' +
        '<div class="sen-b"><div class="sen-in">' + card(r) +
        com + fl + '</div></div>';
      if (lb) el.appendChild(lb);
      el.querySelectorAll(".sen-ph img").forEach(function (img) {
        img.addEventListener("error", function () { var alt = img.getAttribute("data-alt"); if (alt) { img.removeAttribute("data-alt"); img.src = alt; } else { img.closest(".ph").innerHTML = ini(r); } });
      });
    }
    function part(id, html) { var b = el && el.querySelector("#" + id); if (b) b.innerHTML = html; }
    function load() {
      var my = S, r = byId(S.id);
      if (OLD[r.bioguide]) return;
      loadFile().then(function (M) {
        if (S !== my) return;
        var m = M.comisionados && M.comisionados[r.bioguide];
        my.fl = m ? m.medidas : undefined; my.asOf = m && m.consultado; part("rcFl", flHtml());
      }, function () { if (S !== my) return; my.err = true; part("rcFl", flHtml()); });
    }
    // Visor de la foto (como en la ficha del legislador): «atrás» lo cierra sin salir de la ficha
    function lbOpen(btn) {
      var img = btn.querySelector("img"), r = S && byId(S.id); if (!img || !r || lb) return;
      lb = document.createElement("div"); lb.className = "sen-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", r.name);
      lb.innerHTML = '<button type="button" class="btn sm sen-lbx" data-rclbx>' + esc(tt("senPhClose")) + ' &times;</button><img src="' + esc(img.currentSrc || img.src) + '" alt="' + esc(r.name) + '">' +
        '<p><b>' + esc(r.name) + '</b>' + fuPh("fotos-comisionados", r.foto.u, esc(photoSrc(r))) + '</p>';
      lb.addEventListener("click", function (e) { if (e.target.closest("img, p") && !e.target.closest("[data-rclbx]")) return; lbClose(true); });
      el.appendChild(lb); lb.querySelector("[data-rclbx]").focus({ preventScroll: true });
      try { history.pushState({ rc: 1, rcph: 1 }, "", location.href); } catch (x) {}
    }
    function lbClose(user) {
      if (!lb) return;
      lb.remove(); lb = null;
      var b = el && el.querySelector("[data-rcph]"); if (b) b.focus({ preventScroll: true });
      if (user && history.state && history.state.rcph) history.back();
    }
    window.addEventListener("popstate", function () { if (lb && !(history.state && history.state.rcph)) lbClose(false); });
    function ensureEl() {
      if (ov) return;
      ov = document.createElement("div"); ov.className = "sen rcf"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "rcT"); ov.hidden = true;
      document.body.appendChild(ov);
      bind(ov);
      ov.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (lb) { e.preventDefault(); lbClose(true); return; }
        e.preventDefault(); close(true);
      });
    }
    // Lo que se toca dentro de la ficha (encima o en la pestaña); cada escucha trabaja con la ficha a la que pertenece
    function bind(node) {
      if (node._rcb) return; node._rcb = 1;
      function mine() { if (node === ov || !IN || node !== IN.el) return true; return el === node; }
      node.addEventListener("click", function (e) {
        if (!mine()) return;
        var t = e.target.closest ? e.target : null; if (!t || t.closest(".sen-lb")) return;
        if (t.closest("[data-rcx]")) { close(true); return; }
        var pb = t.closest("[data-rcph]"); if (pb) { lbOpen(pb); return; }
        if (t.closest("[data-rcmore]")) { S.n += PAGE; part("rcL", listHtml()); return; }
        var ti = t.closest(".sen-l .t"); if (ti) ti.classList.toggle("open");
      });
      node.addEventListener("input", function (e) { if (!mine()) return; if (e.target.id === "rcQ") { S.q = e.target.value; S.n = PAGE; part("rcL", listHtml()); } });
      node.addEventListener("change", function (e) {
        if (!mine()) return;
        if (e.target.id === "rcR") { S.r = e.target.value; S.n = PAGE; part("rcL", listHtml()); }
        if (e.target.id === "rcC") { S.c = e.target.value; S.n = PAGE; part("rcL", listHtml()); }
      });
    }
    // Abre la ficha; fromHash = viene de la dirección (no se vuelve a escribir en el historial)
    function open(id, fromHash) {
      var r = byId(id); if (!r) return false;
      ensureEl();
      var wasOpen = !ov.hidden;
      if (!wasOpen && inl()) IN.S = S;
      el = ov; S = fresh(r);
      if (!fromHash) { var h = hashOf(r); try { if (wasOpen) history.replaceState({ rc: 1 }, "", h); else history.pushState({ rc: 1 }, "", h); } catch (x) {} }
      el.hidden = false; document.documentElement.classList.add("sen-lock");
      render(); load();
      var sb = el.querySelector(".sen-b"); if (sb) sb.scrollTop = 0;
      var bk = el.querySelector("[data-rcx]"); if (bk) bk.focus({ preventScroll: true });
      if (!wasOpen) FX.open(el);
      return true;
    }
    function close(user) {
      if (!ov || ov.hidden) return;
      if (lb) { lb.remove(); lb = null; }
      FX.close(ov);
      ov.hidden = true; ov.innerHTML = ""; S = null; el = null;
      if (IN && IN.el.isConnected) { el = IN.el; S = IN.S; render(); if (!S.fl && !S.err) load(); }
      if (!document.querySelector(".sen:not(.rcf):not([hidden])")) document.documentElement.classList.remove("sen-lock");
      if (!user || !/^#gobierno\/comisionado\//.test(location.hash)) return;
      if (history.state && history.state.rc) { history.back(); return; }
      // Sin pantalla anterior en la app (enlace directo o la página se recargó): vuelve a Gobierno
      try { history.replaceState(null, "", govHash()); } catch (x) {}
    }
    function fromHash() {
      var mm = /^#gobierno\/comisionado\/(\d{4})\/([^/]+)$/.exec(location.hash);
      if (mm) { var r = find(mm[1], decodeURIComponent(mm[2])); if (r && (!ov || ov.hidden || !S || S.id !== r.id)) open(r.id, true); return !!r; }
      if (ov && !ov.hidden) close(false);
      return false;
    }
    // La ficha dentro de la pestaña: solo medidas y comisiones (la tarjeta y las oficinas las pone la pestaña).
    // rol = «autor» o «coautor» para filtrar las medidas al llegar desde una cifra de la tarjeta.
    function mount(box, id, rol) {
      var r = byId(id); if (!box || !r) return false;
      var over = ov && !ov.hidden, st = IN && IN.S && IN.S.id === r.id ? IN.S : fresh(r);
      if (rol !== undefined && st.r !== rol) { st.r = rol; st.n = PAGE; }
      IN = { el: box, S: st }; bind(box);
      if (over) return true;
      el = box; S = st; render();
      if (!S.fl && !S.err) load();
      return true;
    }
    // Cambia el filtro de autor/coautor de la ficha de la pestaña sin volver a dibujarla entera
    function role(rol) {
      if (!IN) return; IN.S.r = rol; IN.S.n = PAGE;
      if (el !== IN.el) return;
      var sel = el.querySelector("#rcR"); if (sel) sel.value = rol;
      part("rcL", listHtml());
    }
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(render, 0); });
    window.addEventListener("hashchange", fromHash);
    // Botón o nombre del comisionado en el resumen del cuatrienio: abre esta ficha
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-rc]"); if (!b || b.closest(".rcf")) return;
      if (open(b.dataset.rc)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    return { open: open, close: close, fromHash: fromHash, mount: mount, role: role };
  })();
