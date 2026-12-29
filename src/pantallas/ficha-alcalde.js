  // Pantalla propia de cada alcalde (#gobierno/alcaldias/<municipio>): ficha con el mismo formato que la de
  // los legisladores y gobernantes (clases .sen-*): foto oficial ampliable (del sitio oficial de su municipio,
  // aprobado por el dueño el 10 dic. 2026; sin foto oficial, iniciales), partido, cargo, contacto del
  // municipio (Directorio de Municipios de PR.gov), funciones del cargo, resultado oficial de la elección
  // de 2024 en su municipio (escrutinio general de la CEE) y las auditorías del Contralor sobre el municipio.
  // Datos: scripts/alcaldes_datos.py (D.mayors). Nada de rankings ni comparaciones entre alcaldes.
  var ALCF = (function () {
    Object.assign(UI.es, { afEyebrow: "Alcaldías · 2025–2029", afRole: "Alcaldía de {m}", afTerm: "Cuatrienio", afMuni: "Municipio",
      afAddr: "Dirección postal", afFax: "Fax", afCtWho: "Casa alcaldía", afCtSrc: "Fuente: Directorio de Municipios de PR.gov (página actualizada el {d})", afCtNone: "El Directorio de Municipios de PR.gov no publica este dato.",
      afWeb: "Sitio oficial del municipio", afPhoto: "Foto: sitio oficial del Municipio de {m}",
      afJump: "Ir a otra sección", afFunH: "Funciones del cargo", myRole: "Cada cuatro años, cada municipio elige a su alcalde, que administra los servicios locales, y a su Legislatura Municipal, de hasta 16 miembros (17 en San Juan), que aprueba el presupuesto y las ordenanzas.", myRoleSrc: "Fuente: Código Municipal de Puerto Rico (Ley 107-2020), arts. 1.020 y 1.022, como los enmendó la Ley 97-2026", afLeg: "Legislatura municipal: {n} miembros (Censo 2020: {p} habitantes).", afMunis: "Cómo funciona el gobierno municipal",
      afElH: "Elección de 2024", afElSum: "Resultado oficial de la candidatura a la alcaldía de {m} en las elecciones generales del 5 de noviembre de 2024.", afElWin: "Ganó", afElCand: "Candidatura", afElVotes: "Votos", afElPct: "%", afElTot: "Total de votos a candidatos",
      afElSrc: "Fuente: Comisión Estatal de Elecciones, escrutinio general (datos del {d}). El porciento es sobre el total de votos a candidatos, como lo calcula la CEE.", afElNow: "Hoy ocupa el cargo:",
      afAudH: "Auditorías del Contralor", afNoAud: "La Oficina del Contralor no tiene informes publicados sobre este municipio." });
    Object.assign(UI.en, { afEyebrow: "Mayors · 2025–2029", afRole: "Mayor of {m}", afTerm: "Term", afMuni: "Municipality",
      afAddr: "Mailing address", afFax: "Fax", afCtWho: "City hall", afCtSrc: "Source: PR.gov Municipal Directory (page updated {d})", afCtNone: "The PR.gov Municipal Directory does not publish this.",
      afWeb: "Municipality's official website", afPhoto: "Photo: official website of the Municipality of {m}",
      afJump: "Go to another section", afFunH: "What the office does", myRole: "Every four years, each municipality elects its mayor, who runs local services, and its Municipal Legislature, of up to 16 members (17 in San Juan), which approves the budget and ordinances.", myRoleSrc: "Source: Municipal Code of Puerto Rico (Law 107-2020), arts. 1.020 and 1.022, as amended by Law 97-2026", afLeg: "Municipal legislature: {n} members (2020 Census: {p} residents).", afMunis: "How municipal government works",
      afElH: "2024 election", afElSum: "Official result of the race for mayor of {m} in the general election of November 5, 2024.", afElWin: "Won", afElCand: "Candidate", afElVotes: "Votes", afElPct: "%", afElTot: "Total votes for candidates",
      afElSrc: "Source: State Elections Commission, general canvass (data as of {d}). Percentages are of all votes for candidates, as the CEE computes them.", afElNow: "Currently in office:",
      afAudH: "Comptroller audits", afNoAud: "The Office of the Comptroller has no published reports on this municipality." });
    var el = null, S = null, lb = null;
    function N(n) { return n.toLocaleString("es-PR"); }
    function rows() { return (D.mayors && D.mayors.rows) || {}; }
    function slug(n) { return fold(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function find(s) { var k = slug(s); return Object.keys(rows()).filter(function (m) { return slug(m) === k; })[0] || null; }
    function hashOf(m) { return "#gobierno/alcaldias/" + slug(m); }
    function legSz(p) { return p >= 40000 ? 16 : p > 20000 ? 14 : 12; }
    function ini(r) { return '<span class="ini" style="background:' + pcol(r.p) + '">' + esc(r.m.replace(/\(.*?\)/g, " ").split(/\s+/).filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join("")) + '</span>'; }
    function photo(m, r) {
      var f = r.foto;
      if (!f) return '<figure class="sen-ph"><div class="ph">' + ini(r) + '</div></figure>';
      var r2 = BateySupabase.config.docs + "/" + f.r.split("/").map(encodeURIComponent).join("/");
      return '<figure class="sen-ph"><div class="ph"><button type="button" class="sen-phb" data-afph aria-label="' + esc(tt("senPhZoom") + ": " + r.m) + '"><img src="' + esc(r2) + '" data-alt="' + esc(f.u) + '" alt="' + esc(r.m) + '" title="' + esc(tt("afPhoto", { m: m })) + '" loading="lazy" decoding="async"></button></div></figure>';
    }
    function tels(s) { return s.split(/\s*[;,]\s*|\s+\/\s+/).map(function (t) { var d = t.replace(/\D/g, ""); return d.length >= 10 ? '<a href="tel:+1' + d.slice(-10) + '">' + esc(t) + '</a>' : esc(t); }).join(", "); }
    function card(m, r) {
      var s = '<section class="sen-card">' + photo(m, r) + '<div><h2 id="afT">' + esc(r.m) + '</h2><p class="sen-pty"><i class="sw" style="background:' + pcol(r.p) + '"></i>' + esc(pname(r.p)) + '</p></div><dl class="hxdl">';
      s += '<dt>' + esc(tt("gfRole")) + '</dt><dd>' + esc(tt("afRole", { m: m })) + ' <small>(' + esc(tt("gfNow")) + ')</small></dd>';
      s += '<dt>' + esc(tt("afTerm")) + '</dt><dd>2025–2029</dd>';
      if (r.note) s += '<dt></dt><dd><small>' + esc(r.note[lang] || r.note.en) + '</small></dd>';
      // Contacto del municipio, tal como lo publica el Directorio de Municipios de PR.gov (con la fecha de la página)
      var c = r.ct;
      if (c) {
        if (c.tel) s += '<dt>' + esc(tt("senTel")) + '</dt><dd class="sen-ct">' + tels(c.tel) + ' <small>' + esc(tt("afCtWho")) + '</small></dd>';
        if (c.fax) s += '<dt>' + esc(tt("afFax")) + '</dt><dd>' + esc(c.fax) + '</dd>';
        if (c.dir) s += '<dt>' + esc(tt("afAddr")) + '</dt><dd>' + esc(c.dir) + '</dd>';
        s += '<dt></dt><dd><small>' + fuA(c.u, esc(tt("afCtSrc", { d: fmtDate(c.act) }))) + '</small></dd>';
      }
      s += '</dl>';
      if (r.web) s += '<p class="hxact"><a class="btn sm" href="' + esc(r.web) + '" target="_blank" rel="noopener">' + esc(tt("afWeb")) + ' &#8599;</a></p>';
      var b = function (id, k, n) { return '<button type="button" data-afjump="' + id + '"><span>' + esc(tt(k)) + '</span>' + (n != null ? '<b>' + N(n) + '</b>' : '') + '</button>'; };
      s += '<nav class="sen-jump af-jump" aria-label="' + esc(tt("afJump")) + '">' + b("afFunSec", "afFunH") + (r.e ? b("afElSec", "afElH") : '') + b("afAudSec", "afAudH") + '</nav>';
      return s + '</section>';
    }
    function funHtml(m) {
      var pp = D.mayors.pop && D.mayors.pop[m], src = (D.rulesSources && D.rulesSources.munis) || [];
      return '<p>' + myRole() + '</p>' + (pp ? '<p class="note">' + esc(tt("afLeg", { n: legSz(pp), p: fmtN(pp) })) + '</p>' : '') +
        (src.length ? '<p class="orgsrc">' + fuBtn(fuIds(src, "u"), src.length) + '</p>' : '');
    }
    function elHtml(m, r) {
      var c = r.e, CEE = D.mayors.cee, tot = c.reduce(function (a, x) { return a + x[2]; }, 0);
      var s = '<p class="note">' + esc(tt("afElSum", { m: m })) + '</p><table class="af-el"><thead><tr><th scope="col">' + esc(tt("afElCand")) + '</th><th scope="col">' + esc(tt("afElVotes")) + '</th><th scope="col">' + esc(tt("afElPct")) + '</th></tr></thead><tbody>';
      c.forEach(function (x, i) {
        s += '<tr' + (i === 0 ? ' class="af-win"' : '') + '><th scope="row"><i class="sw" style="background:' + pcol(x[1]) + '"></i>' + esc(x[0]) + ' <small>' + esc(x[1]) + '</small>' + (i === 0 ? ' <span class="sen-st">' + esc(tt("afElWin")) + '</span>' : '') + '</th><td>' + N(x[2]) + '</td><td>' + (tot ? (x[2] / tot * 100).toLocaleString("es-PR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—") + '</td></tr>';
      });
      s += '</tbody><tfoot><tr><th scope="row">' + esc(tt("afElTot")) + '</th><td>' + N(tot) + '</td><td></td></tr></tfoot></table>';
      if (r.note) s += '<p class="note">' + esc(tt("afElNow")) + ' <b>' + esc(r.m) + '</b>. ' + esc(r.note[lang] || r.note.en) + '</p>';
      return s + '<p class="note">' + fuA(CEE.u, esc(tt("afElSrc", { d: fmtDate(CEE.d) })), esc(CEE.t)) + '</p>';
    }
    function render() {
      if (!el || !S) return;
      var m = S.m, r = rows()[m];
      el.innerHTML = '<header class="sen-h"><button type="button" class="btn sm" data-afx>&larr; ' + esc(tt("senBack")) + '</button><p class="eyebrow">' + esc(tt("afEyebrow")) + '</p></header>' +
        '<div class="sen-b"><div class="sen-in">' + card(m, r) +
        '<section class="sen-sec" id="afFunSec"><h3>' + esc(tt("afFunH")) + '</h3>' + funHtml(m) + '</section>' +
        (r.e ? '<section class="sen-sec" id="afElSec"><h3>' + esc(tt("afElH")) + '</h3>' + elHtml(m, r) + '</section>' : '') +
        '<section class="sen-sec" id="afAudSec"><h3>' + esc(tt("afAudH")) + '</h3>' + AUD.slot("e:MUNICIPIO DE " + m.toLocaleUpperCase("es"), tt("afNoAud")) + '</section></div></div>';
      if (lb) el.appendChild(lb);
      el.querySelectorAll(".sen-ph img").forEach(function (img) {
        img.addEventListener("error", function () { var alt = img.getAttribute("data-alt"); if (alt) { img.removeAttribute("data-alt"); img.src = alt; } else { img.closest(".ph").innerHTML = ini(r); } });
      });
    }
    // Visor de la foto (como en las demás fichas): «atrás» lo cierra sin salir de la ficha
    function lbOpen(btn) {
      var img = btn.querySelector("img"), r = S && rows()[S.m]; if (!img || !r || lb) return;
      lb = document.createElement("div"); lb.className = "sen-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", r.m);
      lb.innerHTML = '<button type="button" class="btn sm sen-lbx" data-aflbx>' + esc(tt("senPhClose")) + ' &times;</button><img src="' + esc(img.currentSrc || img.src) + '" alt="' + esc(r.m) + '">' +
        '<p><b>' + esc(r.m) + '</b><span>' + (r.perfil ? fuA(r.perfil.u, esc(tt("afPhoto", { m: S.m }))) : esc(tt("afPhoto", { m: S.m }))) + '</span></p>';
      lb.addEventListener("click", function (e) { if (e.target.closest("img, p") && !e.target.closest("[data-aflbx]")) return; lbClose(true); });
      el.appendChild(lb); lb.querySelector("[data-aflbx]").focus({ preventScroll: true });
      try { history.pushState({ af: 1, afph: 1 }, "", location.href); } catch (x) {}
    }
    function lbClose(user) {
      if (!lb) return;
      lb.remove(); lb = null;
      var b = el && el.querySelector("[data-afph]"); if (b) b.focus({ preventScroll: true });
      if (user && history.state && history.state.afph) history.back();
    }
    window.addEventListener("popstate", function () { if (lb && !(history.state && history.state.afph)) lbClose(false); });
    function ensureEl() {
      if (el) return;
      el = document.createElement("div"); el.className = "sen alcf"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "afT"); el.hidden = true;
      document.body.appendChild(el);
      el.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t || t.closest(".sen-lb")) return;
        if (t.closest("[data-afx]")) { close(true); return; }
        var pb = t.closest("[data-afph]"); if (pb) { lbOpen(pb); return; }
        var jp = t.closest("[data-afjump]"); if (jp) { var sec = el.querySelector("#" + jp.dataset.afjump); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      });
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (lb) { e.preventDefault(); lbClose(true); return; }
        e.preventDefault(); close(true);
      });
    }
    // Abre la ficha del alcalde de un municipio; fromHash = viene de la dirección (no se escribe en el historial)
    function open(muni, fromHash) {
      var m = find(muni || ""); if (!m) return false;
      ensureEl();
      var wasOpen = !!S;
      S = { m: m };
      if (!fromHash) { var h = hashOf(m); try { if (wasOpen) history.replaceState({ af: 1 }, "", h); else history.pushState({ af: 1 }, "", h); } catch (x) {} }
      el.hidden = false; document.documentElement.classList.add("sen-lock");
      render();
      var sb = el.querySelector(".sen-b"); if (sb) sb.scrollTop = 0;
      var bk = el.querySelector("[data-afx]"); if (bk) bk.focus({ preventScroll: true });
      if (!wasOpen) FX.open(el);
      return true;
    }
    function close(user) {
      if (!el || el.hidden) return;
      if (lb) { lb.remove(); lb = null; }
      FX.close(el);
      el.hidden = true; el.innerHTML = ""; S = null;
      if (!document.querySelector(".sen:not(.alcf):not([hidden])")) document.documentElement.classList.remove("sen-lock");
      if (!user || !/^#gobierno\/alcaldias\//.test(location.hash)) return;
      if (history.state && history.state.af) { history.back(); return; }
      // Sin pantalla anterior en la app (enlace directo o la página se recargó): vuelve a Gobierno
      try { history.replaceState(null, "", govHash()); } catch (x) {}
    }
    function fromHash() {
      var mm = /^#gobierno\/alcaldias\/([^/]+)$/.exec(location.hash);
      if (mm) { var m = find(decodeURIComponent(mm[1])); if (m && (!S || S.m !== m)) open(m, true); return !!m; }
      if (S) close(false);
      return false;
    }
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(render, 0); });
    window.addEventListener("hashchange", fromHash);
    // El nombre del alcalde en el panel de un municipio (mapa, hemiciclo de alcaldías): abre esta ficha
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-alc]"); if (!b || b.closest(".alcf")) return;
      if (open(b.dataset.alc)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    return { open: open, close: close, fromHash: fromHash, link: function (m, txt) { return '<button type="button" class="lnk af-lnk" data-alc="' + esc(m) + '">' + txt + '</button>'; } };
  })();
