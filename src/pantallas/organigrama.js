  // ---------- interactive structure chart ----------
  var ORG = { q: "", bud: false, debt: false, view: null, open: {} }, orgIdx = null;
  function orgNodes() { if (!orgIdx) { orgIdx = {}; D.org.nodes.forEach(function (n) { orgIdx[n.id] = n; }); } return orgIdx; }
  function oname(n) { return lang === "es" ? n.es : n.en; }
  //@incluir compartido/formato.js
  function obox(n, mx, big) {
    var b = n.bud, h = n.head, sel = state.sel.kind === "org" && state.sel.id === n.id;
    var s = '<button type="button" class="ob c-' + n.cat + (n.ro ? ' ro' : '') + (n.top ? ' top' : '') + (big ? ' big' : '') + (sel ? ' sel' : '') + '" data-org="' + n.id + '" data-s="' + esc(fold(n.es + " " + n.en + " " + (h ? h.name : ""))) + '"><span class="on">' + esc(oname(n)) + (n.notes.length ? '<sup>' + n.notes.join(",") + '</sup>' : '') + '</span>';
    if (h) s += '<span class="oh">' + esc(h.name) + '</span>';
    if (ORG.debt && n.debt) n.debt.forEach(function (d) { if (d.m != null) s += '<span class="oa dt">' + esc(lang === "es" ? d.sh_es : d.sh_en) + ' ' + money(d.m * 1000) + '</span>'; });
    if (ORG.bud) {
      if (b && b.shared) s += '<span class="oa">' + esc(tt("orgShared")) + '</span>';
      else if (b) s += '<span class="oa">' + money(b.c[2]) + '</span><i class="obar"><b style="width:' + Math.max(2, Math.round(Math.sqrt(b.c[2] / mx) * 100)) + '%"></b></i>';
      else s += '<span class="oa na">' + esc(tt("orgNoBud")) + '</span>';
    }
    return s + '</button>';
  }
  //@incluir compartido/fuentes-y-cifras.js
  function orgChart() {
    var O = D.org, N = O.nodes, mx = 1, by = orgNodes(), sec = O.sector;
    N.forEach(function (n) { if (n.bud && !n.bud.shared && n.bud.c[2] > mx) mx = n.bud.c[2]; });
    function grp(k) { return N.filter(function (n) { return n.blk === k; }).map(function (n) { return obox(n, mx); }).join(""); }
    function cnt(k) { return N.filter(function (n) { return n.blk === k; }).length; }
    function bx(n, big) { return obox(n, mx, big); }
    function inSec(s) { return N.filter(function (n) { return n.sec === s && !n.par; }); }
    function kidsOf(id) { return N.filter(function (n) { return n.par === id; }); }
    function col(n) { var k = kidsOf(n.id); return '<div class="dcol">' + bx(n) + (k.length ? '<div class="kids">' + k.map(function (x) { return bx(x); }).join("") + '</div>' : '') + '</div>'; }
    function list(s) { return inSec(s).map(function (n) { return bx(n); }).join(""); }
    // Sin título visible (pedido del dueño, 30 dic. 2026): el nombre queda solo para lectores de pantalla
    var h = '<div class="ecard orgcard" id="orgchart"><h3 class="orgsr">' + esc(tt("orgEyebrow")) + '</h3>';
    if (ORG.bud || ORG.debt) h += '<p class="ohow">' + (ORG.bud ? esc(tt("orgBarNote")) : '') + (ORG.debt ? ' ' + esc(tt("orgDebOn")) : '') + '</p>';
    if (!ORG.view) { var hp = odFromHash(); ORG.view = "chart"; if (hp) OD.path = hp; }
    var ico = { list: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="5" r="1.6"/><circle cx="4" cy="10" r="1.6"/><circle cx="4" cy="15" r="1.6"/><path d="M8 5h9M8 10h9M8 15h9"/></svg>',
      chart: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7" y="2" width="6" height="4.5" rx="1"/><rect x="1.5" y="13.5" width="6" height="4.5" rx="1"/><rect x="12.5" y="13.5" width="6" height="4.5" rx="1"/><path d="M10 6.5v3.5M4.5 13.5V10h11v3.5"/></svg>' };
    function vb(v, k) { return '<button class="tab oicon" type="button" data-oview="' + v + '" aria-pressed="' + (ORG.view === v) + '" aria-label="' + esc(tt(k)) + '" title="' + esc(tt(k)) + '">' + ico[v] + '</button>'; }
    h += '<div class="oviewrow"><div class="seg oviews" role="group" aria-label="' + esc(tt("hxViewAria")) + '">' + vb("chart", "orgVChart") + vb("list", "orgVList") + '</div>' + (ORG.view === "list" ? '<button type="button" class="olall" data-olall>' + esc(tt("orgExpAll")) + '</button>' : '') + '</div>';
    h += ORG.view === "list" ? orgList() : '<div class="odrill" id="odrill">' + odStage(OD.path) + '</div>';
    h += '<p class="orgsrc">' + srcIa('data-fubox="" data-fucita="estructura" data-fuhl="' + orgHl() + '"', tt("orgSrcAll")) + '</p></div>';
    return h;
  }
  // Lo que el ⓘ del organigrama resalta en el repertorio: el organigrama oficial de la OGP y, si se ven, los
  // presupuestos (barras) y las fuentes de la deuda
  function orgHl() {
    var O = D.org, u = [O.pdf];
    if (ORG.bud) O.sources.forEach(function (x) { if (/Reportes-Presupuesto/.test(x.url)) u.push(x.url); });
    if (ORG.debt) O.nodes.forEach(function (n) { (n.debt || []).forEach(function (d) { var x = O.sources[d.src]; if (x) u.push(x.url); }); });
    return u.filter(function (x, i) { return u.indexOf(x) === i; }).map(citaId).join(",");
  }
  var JF = { "Maite D. Oronoz Rodríguez": 1, "Mildred G. Pabón Charneco": 1, "Camille L. Rivera Pérez": 1 };
  function tenure(iso) {
    var a = iso.split("-").map(Number), now = new Date(), m = (now.getFullYear() - a[0]) * 12 + (now.getMonth() + 1 - a[1]) - (now.getDate() < (a[2] || 1) ? 1 : 0), y = Math.floor(m / 12); m = m % 12;
    return tt("jusTen", { y: y, ys: y === 1 ? tt("jusY1") : tt("jusYn"), m: m, ms: m === 1 ? tt("jusM1") : tt("jusMn") }).replace(/^0 [^ ]+ (y|and) /, "");
  }
  function jusRow(j) {
    var f = JF[j.n], role = j.r === "chief" ? tt(f ? "jusChiefF" : "jusChief") : tt(f ? "jusAssocF" : "jusAssoc");
    var line2 = tt(f ? "jusSinceF" : "jusSince", { d: fmtDate(j.start), t: tenure(j.start) });
    var nd = j.nom.split("-").length === 3 ? (lang === "es" ? "el " : "on ") + fmtDate(j.nom) : (lang === "es" ? "en " : "in ") + fmtDate(j.nom), line3 = tt(f ? "jusNomF" : "jusNom", { g: j.g, p: j.gp, d: nd });
    if (j.as) line3 += ' ' + tt("jusAssocBefore", { d: fmtDate(j.as), d0: fmtDate(j.asnom) });
    return '<li class="olr olj"><div class="olrow"><div class="olb olnb"><i class="olsw jsw c-jud"></i><span class="olt"><b>' + esc(j.n) + ' <span class="jrole">' + esc(role) + '</span></b><small>' + esc(line2) + '</small><small>' + esc(line3) + '</small>' + (j.ret ? '<small>' + esc(tt("jusRet", { d: fmtDate(j.ret) })) + '</small>' : '') + '</span></div></div></li>';
  }
  function confTag(n) {
    if (!n.conf) return "";
    return '<span class="olcf"><i class="cfs"></i>' + (n.conf === "sc" ? '<i class="cfc"></i>' : '') + esc(tt(n.conf === "sc" ? "orgConfSC" : "orgConfS")) + '</span>';
  }
  function orgList() {
    var N = D.org.nodes, es = lang === "es";
    var kids = {}; N.forEach(function (n) { if (n.par) (kids[n.par] = kids[n.par] || []).push(n); });
    kids.gob = (kids.gob || []).concat(N.filter(function (n) { return !n.par && (n.sec === "gofc" || n.sec === "gof2"); }));
    function row(n) {
      var h = n.head, b = n.bud, ks = kids[n.id] || [], meta = "";
      if (ORG.bud) meta += '<span class="olm">' + (b ? (b.shared ? esc(tt("orgShared")) : money(b.c[2])) : esc(tt("orgNoBud"))) + '</span>';
      if (ORG.debt && n.debt) n.debt.forEach(function (d) { if (d.m != null) meta += '<span class="olm dt">' + esc(es ? d.sh_es : d.sh_en) + ' ' + money(d.m * 1000) + '</span>'; });
      var J = n.id === "ts" && D.org.justices ? D.org.justices.list : null;
      if (J) { var r0 = '<li class="olr c-' + n.cat + '" data-ol="' + n.id + '" data-s="' + esc(fold(n.es + " " + n.en + " " + J.map(function (j) { return j.n; }).join(" "))) + '"><div class="olrow"><button type="button" class="olb" data-olo="' + n.id + '"><i class="olsw c-' + n.cat + '"></i><span class="olt"><b>' + esc(oname(n)) + '</b><small>' + esc(tt("jusSub", { n: J.length })) + '</small></span><span class="olgo" aria-hidden="true">&rsaquo;</span></button><button type="button" class="oltg" data-oltg="' + n.id + '" aria-expanded="' + !!ORG.open[n.id] + '" aria-label="' + esc(tt("jusH", { n: J.length })) + '"><span>' + (J.length + ks.length) + '</span><i></i></button></div><ul class="olkids"' + (ORG.open[n.id] ? '' : ' hidden') + '>' + J.map(jusRow).join("") +
        (ks.length ? '<li class="olsub">' + esc(tt(orgRel(n.id) ? "ocvKidsDep" : "ocvKids")) + (orgRel(n.id) ? relI(n.id) : '') + '</li>' + ks.map(row).join("") : '') + '</ul></li>'; return r0; }
      var r = '<li class="olr c-' + n.cat + '" data-ol="' + n.id + '" data-s="' + esc(fold(n.es + " " + n.en + " " + (h ? h.name : ""))) + '"><div class="olrow"><button type="button" class="olb" data-olo="' + n.id + '"><i class="olsw c-' + n.cat + (n.ro ? ' ro' : '') + '"></i><span class="olt"><b>' + esc(oname(n)) + '</b>' + (h ? '<small>' + esc(h.name) + ' · ' + esc(es ? h.role_es : h.role_en) + (h.chg ? ' <i class="onew">' + esc(tt("ocvNew")) + '</i>' : '') + '</small>' : '') + (meta ? '<span class="olms">' + meta + '</span>' : '') + '</span><span class="olgo" aria-hidden="true">&rsaquo;</span></button>' + (ks.length ? '<button type="button" class="oltg" data-oltg="' + n.id + '" aria-expanded="' + !!ORG.open[n.id] + '" aria-label="' + esc(tt("ocvKids") + " (" + ks.length + ")") + '"><span>' + ks.length + '</span><i></i></button>' : '') + '</div>';
      if (ks.length) r += '<ul class="olkids"' + (ORG.open[n.id] ? '' : ' hidden') + '>' + ks.map(row).join("") + '</ul>';
      return r + '</li>';
    }
    function grp(key, title, list, open) {
      if (!list.length) return "";
      var o = ORG.open["g_" + key] != null ? ORG.open["g_" + key] : open;
      var cnt = 0; (function c(l) { l.forEach(function (n) { cnt++; c(kids[n.id] || []); }); })(list);
      return '<section class="olg2" data-olg="' + key + '"><button type="button" class="olgh" data-olgt="' + key + '" aria-expanded="' + !!o + '"><span>' + esc(title) + '</span><small>' + cnt + '</small><i></i></button><ul class="oll"' + (o ? '' : ' hidden') + '>' + list.map(row).join("") + '</ul></section>';
    }
    function top(f) { return N.filter(function (n) { return !n.par && f(n); }); }
    // Cada rama es un recuadro con una franja de su color y su nombre; sus grupos van adentro (pedido del dueño, 28 dic. 2026).
    // La Lista abre con las tres ramas cerradas, como el diagrama; tocar la franja abre la rama (pedido del dueño, 28 dic. 2026).
    function br(k, cls, name, body) {
      var o = !!ORG.open["b_" + k];
      return '<div class="olbx ' + cls + '" data-olb="' + k + '"><button type="button" class="olbr" data-olbt="' + k + '" aria-expanded="' + o + '"><span>' + esc(name) + '</span><i></i></button><div class="olbb"' + (o ? '' : ' hidden') + '>' + body + '</div></div>';
    }
    var s = '<div class="olist" id="olist">';
    s += br("exe", "c-gob", tt("orgLBrE"), grp("gob", tt("orgLGov"), top(function (n) { return n.sec === "gob"; }), false) +
      grp("dep", tt("orgLDep"), top(function (n) { return n.sec === "dep"; }), false) +
      grp("ind", tt("orgLInd"), top(function (n) { return n.sec === "ind"; }), false) +
      grp("corp", tt("orgLCorp"), top(function (n) { return n.sec === "corp"; }), false));
    s += br("leg", "c-leg", tt("orgLBrL"), grp("leg", tt("orgLLeg"), top(function (n) { return n.sec === "leg"; }), false));
    s += br("jud", "c-jud", tt("orgLBrJ"), grp("jud", tt("orgLJud"), top(function (n) { return n.sec === "jud"; }), false));
    // La Junta de Supervisión Fiscal también en la Lista, aparte de las ramas como en el diagrama, con sus puestos (pedido del dueño, 30 dic. 2026)
    if (typeof JFIC !== "undefined") s += br("junta", "c-jf", tt("jsfH"), '<div class="oljf">' + JFIC.seats() + '</div>');
    return s + '<p class="olnone note" hidden>' + esc(tt("orgNoMatch")) + '</p></div>';
  }
  function orgListFilter(q) {
    var L = document.getElementById("olist"); if (!L) return [];
    var hits = [], rows = L.querySelectorAll(".olr");
    Array.prototype.forEach.call(rows, function (li) { li.classList.remove("hit"); li.hidden = false; });
    if (q) {
      Array.prototype.forEach.call(rows, function (li) { if (li.dataset.s.indexOf(q) >= 0) { li.classList.add("hit"); hits.push(li.dataset.ol); } });
      Array.prototype.forEach.call(rows, function (li) {
        var inner = li.querySelector(".olr.hit"), keep = li.classList.contains("hit") || inner; li.hidden = !keep;
        var u = li.querySelector(":scope > .olkids"), t = li.querySelector(":scope > .olrow .oltg");
        if (u) { u.hidden = !inner; t.setAttribute("aria-expanded", String(!!inner)); }
      });
      Array.prototype.forEach.call(L.querySelectorAll(".olg2"), function (g) { var any = g.querySelector(".olr.hit"); g.hidden = !any; if (any) { g.querySelector(".oll").hidden = false; g.querySelector(".olgh").setAttribute("aria-expanded", "true"); } });
    } else {
      Array.prototype.forEach.call(L.querySelectorAll(".olg2"), function (g) { g.hidden = false; var k = g.dataset.olg, o = ORG.open["g_" + k] != null ? ORG.open["g_" + k] : false; g.querySelector(".oll").hidden = !o; g.querySelector(".olgh").setAttribute("aria-expanded", String(o)); });
      Array.prototype.forEach.call(rows, function (li) { var u = li.querySelector(":scope > .olkids"), t = li.querySelector(":scope > .olrow .oltg"); if (u) { var o = !!ORG.open[li.dataset.ol]; u.hidden = !o; t.setAttribute("aria-expanded", String(o)); } });
    }
    Array.prototype.forEach.call(L.querySelectorAll(".olbx"), function (bx) {
      var gs = bx.querySelectorAll(".olg2"), vis = gs.length ? Array.prototype.some.call(gs, function (g) { return !g.hidden; }) : !q || fold(bx.textContent).indexOf(q) >= 0, o = q ? vis : !!ORG.open["b_" + bx.dataset.olb];
      bx.hidden = !vis; bx.querySelector(".olbb").hidden = !o; bx.querySelector(".olbr").setAttribute("aria-expanded", String(o));
    });
    olAllLabel();
    var none = L.querySelector(".olnone"); if (none) none.hidden = !(q && !hits.length);
    return hits;
  }
  function olToggle(btn, key) {
    var exp = btn.getAttribute("aria-expanded") !== "true"; btn.setAttribute("aria-expanded", String(exp));
    var u = btn.dataset.olbt ? btn.parentNode.querySelector(".olbb") : btn.dataset.olgt ? btn.parentNode.querySelector(".oll") : btn.closest(".olr").querySelector(":scope > .olkids");
    if (u) u.hidden = !exp; ORG.open[key] = exp; olAllLabel();
  }
  // «Expandir todo» abre las ramas, sus grupos y las entidades con adscritas; si ya está todo abierto, «Colapsar todo» lo cierra
  function olKeys() {
    var L = document.getElementById("olist"); if (!L) return [];
    var k = []; Array.prototype.forEach.call(L.querySelectorAll("[data-olbt]"), function (b) { k.push("b_" + b.dataset.olbt); });
    Array.prototype.forEach.call(L.querySelectorAll("[data-olgt]"), function (b) { k.push("g_" + b.dataset.olgt); });
    Array.prototype.forEach.call(L.querySelectorAll("[data-oltg]"), function (b) { k.push(b.dataset.oltg); });
    return k;
  }
  function olAllOpen() { var k = olKeys(); return k.length && k.every(function (x) { return !!ORG.open[x]; }); }
  function olAllLabel() { var b = document.querySelector("[data-olall]"); if (b) b.textContent = tt(olAllOpen() ? "orgColAll" : "orgExpAll"); }
  function olAll() {
    var L = document.getElementById("olist"); if (!L) return;
    var o = !olAllOpen(); olKeys().forEach(function (x) { ORG.open[x] = o; });
    L.outerHTML = orgList(); applyOrgFilter(); olAllLabel();
  }
  function oxInner(id) {
    var n = orgNodes()[id], op = orgPanel(id), es = lang === "es", b = n.bud, O = D.org;
    var big = '<div class="oxbig">';
    if (b) big += '<div><span>' + esc(tt("ocvBud27")) + '</span><b>' + money(b.c[2]) + budI(n.id, "c", 2) + '</b>' + (b.shared ? '<small>' + esc(tt(b.shared === "legis" ? "orgSharedLegS" : "orgSharedCrtS")) + '</small>' : '<small>' + srcN(pctTxt(b.c[2], b.c[1]) + ' ' + esc(tt("ocvChg")), { pop: chgPop(n) }, tt("calcTip")) + '</small>') + '</div>';
    if (b && !b.shared) big += '<div><span>' + esc(tt("ocvShare")) + '</span><b>' + (b.c[2] / O.total[2] * 100).toLocaleString(NL(), { maximumFractionDigits: 2 }) + '%' + srcI({ pop: sharePop(n) }, tt("calcTip")) + '</b></div>';
    big += EMP.big(n);
    if (n.debt) n.debt.forEach(function (d) { if (d.m != null) big += '<div><span>' + esc(es ? d.sh_es : d.sh_en) + '</span><b>' + money(d.m * 1000) + debtI(d) + '</b></div>'; });
    big += '</div>';
    var rel = "", par = n.par ? orgNodes()[n.par] : null, ks = orgKids()[id] || [];
    var rp = par && orgRel(par.id), rk = orgRel(id);
    if (par) rel += '<h3>' + esc(tt(rp ? "ocvParentDep" : "ocvParent")) + (rp ? relI(par.id) : '') + '</h3><div class="oxrel"><button type="button" class="c-' + par.cat + '" data-oxo="' + par.id + '">' + esc(oname(par)) + '</button></div>';
    if (ks.length) rel += '<h3>' + esc(tt(rk ? "ocvKidsDep" : "ocvKids")) + ' (' + ks.length + ')' + (rk ? relI(id) : '') + '</h3><div class="oxrel">' + ks.map(function (k) { return '<button type="button" class="c-' + k.cat + '" data-oxo="' + k.id + '">' + esc(oname(k)) + '</button>'; }).join("") + '</div>';
    var crumb = '<div class="crumb"><span>' + esc(tt("ocvRoot")) + '</span>' + (par ? ' › <button type="button" data-oxo="' + par.id + '">' + esc(oname(par)) + '</button>' : '') + ' › <b>' + esc(oname(n)) + '</b></div>';
    var acts = '<button class="btn" type="button" data-osh="chart">' + esc(tt("ocvCenter")) + '</button><button class="btn" type="button" data-osh="close">' + esc(tt("ocvClose")) + ' &times;</button>';
    return '<div class="oxin"><div class="oxh">' + crumb + '<div class="oxa">' + acts + '</div></div><div class="oxb"><div class="oxc">' + op.left + rel + '</div><div class="oxc">' + big + op.right + '</div></div></div>';
  }
  var OSH = null;
  function openSheet(id) {
    var n = orgNodes()[id]; if (!n) return;
    var el = document.getElementById("osheet");
    if (!el) {
      el = document.createElement("div"); el.id = "osheet"; el.className = "osheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
      el.innerHTML = '<div class="osbg" data-osh="close"></div><div class="oxp osbox"></div>';
      document.body.appendChild(el);
      el.addEventListener("click", function (ev) {
        var o = ev.target.closest("[data-oxo]"); if (o) { openSheet(o.dataset.oxo); return; }
        var a = ev.target.closest("[data-osh]"); if (!a) return;
        if (a.dataset.osh === "close") closeSheet();
        else if (a.dataset.osh === "chart") {
          var sid = OSH; closeSheet(true); odReveal(sid);
        }
      });
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { ev.preventDefault(); closeSheet(); return; }
        if (ev.key === "Tab") { var f = Array.prototype.filter.call(el.querySelectorAll("button, a[href]"), function (x) { return x.offsetParent !== null; }); if (!f.length) return; var i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); } }
      });
      el.classList.add("open"); var fresh = true;
      document.documentElement.classList.add("hx-lock");
    }
    OSH = id; el.setAttribute("aria-label", oname(n));
    var box = el.querySelector(".osbox"); box.className = "oxp osbox c-" + n.cat; box.innerHTML = oxInner(id);
    var x = box.querySelector('[data-osh="close"]'); if (x) x.focus({ preventScroll: true });
    if (fresh) FX.open(el);
  }
  function closeSheet(now) {
    var el = document.getElementById("osheet"); if (!el) return; var id = OSH; OSH = null;
    document.documentElement.classList.remove("hx-lock");
    if (!now) FX.close(el);
    el.remove();
    var r = document.querySelector('#olist [data-olo="' + id + '"], #odrill [data-olo="' + id + '"]'); if (r) r.focus({ preventScroll: true });
  }
  function applyOrgFilter() {
    if (ORG.view !== "list") return;
    var q = fold(ORG.q.trim()), hits = orgListFilter(q), el0 = document.getElementById("orgmatch");
    if (el0) el0.textContent = q ? (hits.length ? tt("ocvHitsL", { n: hits.length }) : tt("orgNoMatch")) : "";
  }

  // ---------- zoomable org canvas (drag / zoom / click / double-click) ----------
  (function () {
    var add = {
      en: { ocvHow: "Drag to move. Scroll, pinch or use + and − to zoom: the closer you get, the more each box shows. Click a box for a summary; double-click it to open everything about it.",
        ocvL0: "Overview", ocvL1: "As in the document", ocvL2: "Heads", ocvL3: "Budget and staff", ocvL4: "All details", ocvDetail: "Detail",
        ocvZin: "Zoom in", ocvZout: "Zoom out", ocvFit: "Fit", ocvRoot: "Government of Puerto Rico", ocvSeeAll: "See all details", ocvPanel: "Side panel",
        ocvCenter: "Show in chart", ocvClose: "Close", ocvParent: "Part of", ocvKids: "Attached entities", ocvParentDep: "Under", ocvKidsDep: "Under this court", odRelT: "Why it is under it: official source", ocvBud27: "Budget FY2027", ocvChg: "vs FY2026",
        ocvDbl: "Double-click: all details", ocvNew: "update", ocvHits: "{n} matches. Press Enter to go to the first one.", ocvAria: "Interactive structure chart. Arrow keys move, plus and minus zoom, 0 fits, Enter opens a box.",
        ocvMini: "Map of the chart: click to jump", orgExpAll: "Expand all", orgColAll: "Collapse all", orgConfS: "Senate confirms the head", orgConfSC: "Senate and House confirm the head", orgConfNote: "Departments under Art. IV §5 of the Constitution; other agencies under their organic laws. Entities without a mark do not require confirmation or have not been verified yet.", jusH: "Justices ({n})", jusSub: "Chief Justice and 8 associate justices", jusChief: "Chief Justice", jusChiefF: "Chief Justice", jusAssoc: "Associate Justice", jusAssocF: "Associate Justice", jusSince: "In office since {d} ({t})", jusSinceF: "In office since {d} ({t})", jusNom: "Nominated by {g} ({p}) {d}", jusNomF: "Nominated by {g} ({p}) {d}", jusAssocBefore: "as Chief; associate justice since {d} (nominated {d0}).", jusRet: "Mandatory retirement at 70: {d}", jusTen: "{y} {ys} and {m} {ms}", jusY1: "year", jusYn: "years", jusM1: "month", jusMn: "months", jusNote: "Justices are nominated by the governor and confirmed by the Senate; they serve until age 70. Sources:", elecNest: "5 House districts per senatorial district.", seatsBtnS: "How seats are allocated", munisBtnS: "How municipalities work", vtH: "Recorded votes ({n})", vtIntro: "How each senator voted on major measures of the term. Pick one to color the chamber by vote; click a senator to see all of their votes.", vtSrc: "Votes from the Senate session records. Sources:", vt_y: "Yes", vt_n: "No", vt_a: "Abstained", vt_x: "Did not vote", vtOff: "Back to the summary", vtEyebrow: "Senate final vote", vtDate: "Date", vtStatus: "Status", vtActa: "Session record (official)", vtHist: "Votes on major measures", hbH: "Notable House measures ({n})", hbIntro: "Who filed each measure and how it ended. Each member's vote comes from the official PDF of the final vote (SUTRA). Pick a measure to see its authors and the votes on the chamber; click a member to see their record.", hbAu: "Filed by", hbAdm: "Administration bill (governor)", hbSen: "Senate bill", hbRes: "Result in the House", hbNoCount: "Tally not reported", hbNoN: "no votes not reported", hbNamed: "How each member voted", hbHist: "Notable measures", hbEyebrow: "Notable House measure", hbDate: "House vote", hbc_au: "Author", hbc_y: "Yes", hbc_n: "No", hbc_a: "Abstained", hbc_ab: "Absent", hbc_u: "No individual record", mvWho: "How {name} voted on each measure", mv_y: "Voted yes", mv_n: "Voted no", mv_a: "Abstained", mv_x: "Did not vote", mv_ab: "Absent", mv_u: "No individual record", mvAu: "Author", hbSrcNote: "Sources: official vote PDF and SUTRA record of each measure, and the official law texts. Authorship of administration bills is shown as the governor's.", roleSen: "The upper chamber of the Legislative Assembly. It passes laws together with the House, gives advice and consent on the governor's appointments (cabinet secretaries, judges and other officials) and tries impeachments brought by the House.", roleHou: "The lower chamber of the Legislative Assembly. It passes laws together with the Senate; revenue-raising bills must start here. It brings impeachment charges, and its consent is also needed for the secretary of state and the comptroller.", sfD: "{n} by district", sfA: "{n} at large", sfX: "{n} added", sfHint: "Show them on the chamber", hxDLegS: "Senatorial districts ({n})", hxDLegH: "Representative districts ({n})", hxDLegNote: "Color of the party that won each district (two colors when the seats were split). Click one to see it on the map.", hxDLegS1: "Senatorial district · two senators", hxDLegH1: "Representative district", hxDLong: "District {d}", hxDMunis: "Municipalities ({n})", ecoEyebrow: "History and economy", ecoTitle: "Puerto Rico's economic and political timeline", ecoSub: "Population, income, debt, governors, disasters, laws and federal aid since 1947, on one interactive chart.", ecoOpen: "Open charts and analysis", ecoClose: "Close ×", orgVList: "List", orgVChart: "Chart", orgLBrE: "Executive Branch", orgLBrL: "Legislative Branch", orgLBrJ: "Judicial Branch", orgLGov: "Governor and offices", orgLDep: "Departments and attached entities", orgLInd: "Independent agencies and offices", orgLCorp: "Public corporations", orgLLeg: "Legislative Assembly", orgLJud: "Courts", ocvHitsL: "{n} matches", ocvFull: "Full screen", ocvFullX: "Exit full screen", igRC: "Resident Commissioner", igRCs: "Resident Commissioners", igRCD: "Democratic caucus", igRCR: "Republican caucus", elecKeySenS: "Senate district line", elecKeyHouseS: "House district line", elecKeyDotsS: "Dots: several House districts", elecKeySplitS: "Striped: split between two districts", hxMapTapSen: "Tap a district to see its two senators. Striped districts elected one senator from each party. Pinch or scroll to zoom.", hxMapTapHou: "Tap a municipality to see its district and representative. Striped municipalities are split between districts of different parties. Pinch or scroll to zoom.", "hxZoomHint": "Scroll or pinch to zoom, drag to move. Zoom in to see both municipality and mayor names.", hxDShort: "D{d}", hxOnMap: "See on the map", hxSplitNote: "This municipality is split between more than one House district; it is drawn striped when their representatives belong to different parties.", hxViewAria: "View", hxVHemi: "Chamber", hxVMap: "Map", hxVList: "List", hxNoMap: "Districts of this term cannot be drawn on today's map.", hxClickHintMy: "Click a circle to see the municipality, its mayor and its legislature.", hxMapHintSen: "Each senatorial district elects two senators. Click a municipality to see its district and senators.", hxMapHintHou: "Each municipality is colored by the party of its representative; zoom in to see names. Click to see its district.", hxAlH: "Elected island-wide ({n})", hxAlNote: "These seats have no district, so they are not drawn on the map.", hxAddedS: "minority", hxHowH: "How this chamber is elected", hxOther: "{c}", myOpen: "Mayors, map and detail", "hxCompo": "Composition", "hxBack": "Back to summary", "hxRole": "Role", "hxSeat": "Seat", "hxPlaces": "Municipalities", "hxMate": "District colleague", "hxNote": "Note", "hxProfile": "Official profile", "hxPop": "2020 Census population", "hxSenD": "Senate district", "hxHouseD": "House district", "hxHits": "{n} matches", "hxFind": "Find a member", "hxFindMu": "Find a municipality or mayor", "hxLabMuni": "Municipality names", "hxLabMayor": "Mayor names", "hxMapHint": "Click a municipality to see its mayor, legislature and legislators. Gold outline: mayor changed since the election.", "hxClickHint": "Click a circle to see the member's details.", "hxFull": "Open the full explanation", "hxLegPanel": "Members map and full roster", "hxEyebrowMy": "Mayors of the 78 municipalities", "hxOpen": "Show names", "hxClose": "Close", "hxEyebrow": "Who holds each seat", "hxHint": "Hover over a circle to see the district and role.", "hxNoNames": "The members of this term are not loaded yet; the circles show the party split only.", "hxAl": "At-large", "hxAdded": "Added minority seat", "hxMyNote": "Hover over a circle to see the municipality.", munisBtn: "How municipalities work", munisTitle: "How municipal government works: mayors and municipal legislatures", mlLbl: "Municipal legislature:", mlN: "up to {n} members", mlPop: "2020 Census: {p} residents", mlHow: "how it works", mu1h: "Two powers in every municipality", mu1p: "Each of the 78 municipalities has an executive branch, led by the mayor, and a legislative branch, the municipal legislature. Both are elected every four years in the general election, on the municipal ballot, and both are governed by Law 107-2020, the Municipal Code of Puerto Rico, which in 2020 replaced the 1991 Autonomous Municipalities Act.", mu2h: "Size depends on population", mu2p: "The municipal legislature has up to 16 members if the municipality has 40,000 residents or more, up to 14 if it has at least 20,000 but fewer than 40,000, and up to 12 if it has fewer than 20,000. San Juan has up to 17 and Culebra up to 5. Since Law 97-2026 these numbers are maximums. After each decennial census the Secretary of State reviews the maximum for each legislature.", mu3h: "A seat floor for the opposition", mu3p: "No party can win every seat: parties may nominate at most 13, 11 and 9 candidates for legislatures of up to 16, 14 and 12 members (14 in San Juan and 4 in Culebra). If all of one party's candidates win, up to three members (one in Culebra) are added from the two main parties other than the majority. Members are elected by direct vote; the State Elections Commission certifies the winners, and a tie for the last seat is settled by ballot order.", mu4h: "What the legislature approves", mu4p: "It passes ordinances and resolutions (the municipality's local laws), including administrative fines for breaking them; it confirms the officials and board members whose appointments require it and approves the municipality's trust positions; and it oversees the mayor's administration.", mu5h: "The municipal budget", mu5p: "The mayor files the proposed budget resolution with the legislature, which evaluates and approves it with a majority of its total members. If no budget is approved, the previous fiscal year's budget stays in force. The Office of Municipal Management (OGP) reviews budgets.", mu6h: "When a mayor's seat becomes vacant", mu6p: "If a mayor dies, resigns or leaves office, the party that won the seat fills it through a special election among its own members, or certifies a sole candidate if only one files. That happened in Gurabo (2025), Dorado (2025) and Cataño (2026).", muSizeH: "Maximum size of the 78 municipal legislatures", muSizeRow: "up to {s} members ({r})", muRange16: "40,000+ residents", muRange14: "20,000–39,999", muRange12: "under 20,000", muSizeNote: "Up to {t} municipal legislators in total. Maximums are computed from the 2020 Census with the thresholds in the law; the Secretary of State's official determination may differ in edge cases.", muNowH: "Mayors by party today", muNote: "Summary for general reference, not legal advice; check the current text of the Municipal Code.", myH: "Mayors", myWord: "municipalities", myOnlyNow: "Mayors are loaded only for the current term (2025–2029).", myHow: "{n} municipalities · elected in Nov. 2024 · changed since: {c}", myChg: "Changes since the election", myAll: "All mayors ({n})", seatsBtn: "How seats are allocated", seatsTitle: "How Senate and House seats are allocated", ocvT: "GOVERNMENT OF PUERTO RICO STRUCTURE", ocvRev: "Revision: JUNE/2021", ocvNotas: "NOTES:", ocvSrc: "Drawn after the Office of Management and Budget chart “Estructura del Gobierno de Puerto Rico” (revision June 2021). Heads, budgets and staff come from other sources.", ocvDebt: "Debt", ocvShare: "Share of total budget", ocvNoBud: "No budget line", ocvEmpS: "see group" },
      es: { ocvHow: "Arrastre para moverse. Use la rueda, pellizque o use + y − para acercarse: mientras más cerca, más muestra cada recuadro. Un clic abre un resumen; doble clic expande el recuadro con todos los detalles.",
        ocvL0: "Vista general", ocvL1: "Como el documento", ocvL2: "Titulares", ocvL3: "Presupuesto y empleados", ocvL4: "Todos los detalles", ocvDetail: "Detalle",
        ocvZin: "Acercar", ocvZout: "Alejar", ocvFit: "Ajustar", ocvRoot: "Gobierno de Puerto Rico", ocvSeeAll: "Ver todos los detalles", ocvPanel: "Panel lateral",
        ocvCenter: "Ver en el diagrama", ocvClose: "Cerrar", ocvParent: "Adscrita a", ocvKids: "Entidades adscritas", ocvParentDep: "Depende de", ocvKidsDep: "Dependen de este tribunal", odRelT: "Por qué depende: fuente oficial", ocvBud27: "Presupuesto AF2027", ocvChg: "vs AF2026",
        ocvDbl: "Doble clic: todos los detalles", ocvNew: "novedad", ocvHits: "{n} coincidencias. Pulse Enter para ir a la primera.", ocvAria: "Organigrama interactivo. Las flechas mueven, más y menos acercan o alejan, 0 ajusta, Enter abre un recuadro.",
        ocvMini: "Mapa del diagrama: haga clic para saltar", orgExpAll: "Expandir todo", orgColAll: "Colapsar todo", orgConfS: "El Senado confirma al titular", orgConfSC: "Senado y Cámara confirman al titular", orgConfNote: "Departamentos según el Art. IV, Sec. 5 de la Constitución; otras agencias según su ley orgánica. Las entidades sin marca no requieren confirmación o aún no se han verificado.", jusH: "Jueces ({n})", jusSub: "Jueza presidenta y 8 jueces asociados", jusChief: "Juez Presidente", jusChiefF: "Jueza Presidenta", jusAssoc: "Juez Asociado", jusAssocF: "Jueza Asociada", jusSince: "En el cargo desde el {d} ({t})", jusSinceF: "En el cargo desde el {d} ({t})", jusNom: "Nominado por {g} ({p}) {d}", jusNomF: "Nominada por {g} ({p}) {d}", jusAssocBefore: "a la presidencia; antes, jueza asociada desde el {d} (nominada el {d0}).", jusRet: "Retiro obligatorio a los 70: {d}", jusTen: "{y} {ys} y {m} {ms}", jusY1: "año", jusYn: "años", jusM1: "mes", jusMn: "meses", jusNote: "El gobernador o la gobernadora nomina y el Senado confirma; ocupan el cargo hasta los 70 años. Fuentes:", elecNest: "5 distritos representativos por cada senatorial.", seatsBtnS: "Reparto de escaños", munisBtnS: "Gobierno municipal", vtH: "Votaciones registradas ({n})", vtIntro: "Cómo votó cada senador en las medidas principales del cuatrienio. Elija una para colorear el hemiciclo según el voto; haga clic en un senador para ver todos sus votos.", vtSrc: "Votos tomados de las actas de las sesiones del Senado. Fuentes:", vt_y: "A favor", vt_n: "En contra", vt_a: "Abstenido", vt_x: "No votó", vtOff: "Volver al resumen", vtEyebrow: "Votación final en el Senado", vtDate: "Fecha", vtStatus: "Estado", vtActa: "Acta de la sesión (oficial)", vtHist: "Votos en medidas principales", hbH: "Medidas destacadas de la Cámara ({n})", hbIntro: "Quién presentó cada medida y cómo terminó. El voto de cada representante sale del PDF oficial de la votación final (SUTRA). Elija una medida para ver en el hemiciclo a sus autores y los votos; haga clic en un representante para ver su historial.", hbAu: "Autoría", hbAdm: "Medida de administración (gobernadora)", hbSen: "Proyecto del Senado", hbRes: "Resultado en la Cámara", hbNoCount: "Conteo no informado", hbNoN: "votos en contra no informados", hbNamed: "Voto de cada representante", hbHist: "Medidas destacadas", hbEyebrow: "Medida destacada de la Cámara", hbDate: "Votación en la Cámara", hbc_au: "Autor/a", hbc_y: "A favor", hbc_n: "En contra", hbc_a: "Abstenido", hbc_ab: "Ausente", hbc_u: "Sin registro individual", mvWho: "Cómo votó {name} en cada medida", mv_y: "Votó a favor", mv_n: "Votó en contra", mv_a: "Se abstuvo", mv_x: "No votó", mv_ab: "Ausente", mv_u: "Sin registro individual", mvAu: "Autor/a", hbSrcNote: "Fuentes: PDF oficial de cada votación, ficha de la medida en SUTRA y textos oficiales de ley. Las medidas de administración se atribuyen a la gobernadora.", roleSen: "Cámara alta de la Asamblea Legislativa. Aprueba las leyes junto a la Cámara, da su consejo y consentimiento a los nombramientos del gobernador (secretarios, jueces y otros funcionarios) y juzga los residenciamientos que presenta la Cámara.", roleHou: "Cámara baja de la Asamblea Legislativa. Aprueba las leyes junto al Senado; los proyectos para obtener rentas deben originarse aquí. Inicia los residenciamientos, y su consentimiento también es necesario para nombrar al secretario de Estado y al contralor.", sfD: "{n} por distrito", sfA: "{n} por acumulación", sfX: "{n} por minoría", sfHint: "Mostrarlos en el hemiciclo", hxDLegS: "Distritos senatoriales ({n})", hxDLegH: "Distritos representativos ({n})", hxDLegNote: "Color del partido que ganó cada distrito (dos colores cuando los escaños se dividieron). Haga clic en uno para verlo en el mapa.", hxDLegS1: "Distrito senatorial · dos senadores", hxDLegH1: "Distrito representativo", hxDLong: "Distrito {d}", hxDMunis: "Municipios ({n})", ecoEyebrow: "Historia y economía", ecoTitle: "Cronología económica y política de Puerto Rico", ecoSub: "Población, ingresos, deuda, gobernadores, desastres, leyes y ayuda federal desde 1947, en una gráfica interactiva.", ecoOpen: "Abrir gráficas y análisis", ecoClose: "Cerrar ×", orgVList: "Lista", orgVChart: "Diagrama", orgLBrE: "Rama Ejecutiva", orgLBrL: "Rama Legislativa", orgLBrJ: "Rama Judicial", orgLGov: "Gobernador y oficinas", orgLDep: "Departamentos y entidades adscritas", orgLInd: "Agencias y oficinas independientes", orgLCorp: "Corporaciones públicas", orgLLeg: "Asamblea Legislativa", orgLJud: "Tribunales", ocvHitsL: "{n} coincidencias", ocvFull: "Pantalla completa", ocvFullX: "Salir de pantalla completa", igRC: "Comisionado residente", igRCs: "Comisionados residentes", igRCD: "caucus demócrata", igRCR: "caucus republicano", elecKeySenS: "Límite senatorial", elecKeyHouseS: "Límite representativo", elecKeyDotsS: "Puntos: varios distritos", elecKeySplitS: "Rayado: municipio en dos distritos", hxMapTapSen: "Toque un distrito para ver sus dos senadores. Los distritos a rayas eligieron un senador de cada partido. Pellizque o use la rueda para acercar.", hxMapTapHou: "Toque un municipio para ver su distrito y su representante. Los municipios a rayas están divididos entre distritos de partidos distintos. Pellizque o use la rueda para acercar.", "hxZoomHint": "Use la rueda o pellizque para acercar y arrastre para moverse. Al acercarse se ven el municipio y el alcalde.", hxDShort: "D{d}", hxOnMap: "Ver en el mapa", hxSplitNote: "Este municipio está dividido entre más de un distrito representativo; aparece a rayas cuando sus representantes son de partidos distintos.", hxViewAria: "Vista", hxVHemi: "Hemiciclo", hxVMap: "Mapa", hxVList: "Lista", hxNoMap: "Los distritos de este cuatrienio no se pueden dibujar sobre el mapa actual.", hxClickHintMy: "Haga clic en un círculo para ver el municipio, su alcalde y su legislatura.", hxMapHintSen: "Cada distrito senatorial elige dos senadores. Haga clic en un municipio para ver su distrito y sus senadores.", hxMapHintHou: "Cada municipio tiene el color del partido de su representante; acérquese para ver los nombres. Haga clic para ver su distrito.", hxAlH: "Electos por acumulación ({n})", hxAlNote: "Estos escaños no tienen distrito, por eso no aparecen en el mapa.", hxAddedS: "minoría", hxHowH: "Cómo se elige este cuerpo", hxOther: "{c}", myOpen: "Alcaldes, mapa y detalle", "hxCompo": "Composición", "hxBack": "Volver al resumen", "hxRole": "Cargo", "hxSeat": "Escaño", "hxPlaces": "Municipios", "hxMate": "Compañero de distrito", "hxNote": "Nota", "hxProfile": "Perfil oficial", "hxPop": "Población (Censo 2020)", "hxSenD": "Distrito senatorial", "hxHouseD": "Distrito representativo", "hxHits": "{n} coincidencias", "hxFind": "Buscar integrante", "hxFindMu": "Buscar municipio o alcalde", "hxLabMuni": "Nombres de municipios", "hxLabMayor": "Nombres de alcaldes", "hxMapHint": "Haga clic en un municipio para ver su alcalde, su legislatura y sus legisladores. Borde dorado: cambió de alcalde desde la elección.", "hxClickHint": "Haga clic en un círculo para ver los datos del integrante.", "hxFull": "Abrir la explicación completa", "hxLegPanel": "Mapa de integrantes y lista completa", "hxEyebrowMy": "Alcaldes de los 78 municipios", "hxOpen": "Ver nombres", "hxClose": "Cerrar", "hxEyebrow": "Quién ocupa cada escaño", "hxHint": "Pase el cursor por un círculo para ver el distrito y el cargo.", "hxNoNames": "Los integrantes de este cuatrienio aún no están cargados; los círculos muestran solo el reparto por partido.", "hxAl": "Por acumulación", "hxAdded": "Escaño añadido por minoría", "hxMyNote": "Pase el cursor por un círculo para ver el municipio.", munisBtn: "Cómo funcionan los municipios", munisTitle: "Cómo funciona el gobierno municipal: alcaldes y legislaturas municipales", mlLbl: "Legislatura municipal:", mlN: "hasta {n} miembros", mlPop: "Censo 2020: {p} habitantes", mlHow: "cómo funciona", mu1h: "Dos poderes en cada municipio", mu1p: "Cada uno de los 78 municipios tiene un poder ejecutivo, que dirige el alcalde, y un poder legislativo, la legislatura municipal. Ambos se eligen cada cuatro años en las elecciones generales, en la papeleta municipal, y se rigen por la Ley 107-2020, el Código Municipal de Puerto Rico, que en 2020 sustituyó la Ley de Municipios Autónomos de 1991.", mu2h: "El tamaño depende de la población", mu2p: "La legislatura municipal tiene hasta 16 miembros si el municipio tiene 40,000 habitantes o más; hasta 14 si tiene 20,000 o más pero menos de 40,000; y hasta 12 si tiene menos de 20,000. San Juan tiene hasta 17 y Culebra hasta 5. Desde la Ley 97-2026 estas cantidades son máximos. Después de cada censo decenal el Secretario de Estado revisa el máximo de cada legislatura.", mu3h: "Un mínimo de escaños para la oposición", mu3p: "Ningún partido puede ganar todos los escaños: los partidos solo pueden nominar hasta 13, 11 y 9 candidatos para legislaturas de hasta 16, 14 y 12 miembros (14 en San Juan y 4 en Culebra). Si ganan todos los de un partido, se añaden hasta tres miembros (uno en Culebra) de los dos partidos principales distintos al de mayoría. Se eligen por voto directo; la Comisión Estatal de Elecciones certifica a los ganadores, y un empate en el último escaño se resuelve por el orden en la papeleta.", mu4h: "Qué aprueba la legislatura", mu4p: "Aprueba ordenanzas y resoluciones (las leyes locales del municipio), incluidas multas administrativas por violarlas; confirma a los funcionarios y miembros de juntas cuyos nombramientos lo requieren y aprueba los puestos de confianza del municipio; y fiscaliza la administración del alcalde.", mu5h: "El presupuesto municipal", mu5p: "El alcalde radica el proyecto de resolución del presupuesto en la legislatura, que lo evalúa y lo aprueba con la mayoría del total de sus miembros. Si no se aprueba un presupuesto, rige el del año fiscal anterior. La Oficina de Gerencia Municipal (OGP) revisa los presupuestos.", mu6h: "Cuando queda vacante una alcaldía", mu6p: "Si un alcalde muere, renuncia o deja el cargo, el partido que ganó el puesto lo llena mediante una elección especial entre sus afiliados, o certifica a un candidato único si solo uno se presenta. Así ocurrió en Gurabo (2025), Dorado (2025) y Cataño (2026).", muSizeH: "Tamaño máximo de las 78 legislaturas municipales", muSizeRow: "hasta {s} miembros ({r})", muRange16: "40,000 habitantes o más", muRange14: "20,000 a 39,999", muRange12: "menos de 20,000", muSizeNote: "Hasta {t} legisladores municipales en total. Los máximos se calculan con el Censo 2020 y los umbrales de la ley; la determinación oficial del Secretario de Estado puede diferir en casos límite.", muNowH: "Alcaldes por partido hoy", muNote: "Resumen de referencia general, no asesoría legal; consulte el texto vigente del Código Municipal.", myH: "Alcaldías", myWord: "municipios", myOnlyNow: "Los alcaldes solo están cargados para el cuatrienio actual (2025–2029).", myHow: "{n} municipios · electos en nov. 2024 · cambios desde entonces: {c}", myChg: "Cambios desde la elección", myAll: "Todos los alcaldes ({n})", seatsBtn: "Cómo se reparten los escaños", seatsTitle: "Cómo se reparten los escaños del Senado y la Cámara", ocvT: "ESTRUCTURA DEL GOBIERNO DE PUERTO RICO", ocvRev: "Revisión: JUNIO/2021", ocvNotas: "NOTAS:", ocvSrc: "Dibujado a partir del organigrama «Estructura del Gobierno de Puerto Rico» de la Oficina de Gerencia y Presupuesto (revisión de junio de 2021). Titulares, presupuestos y empleados provienen de otras fuentes.", ocvDebt: "Deuda", ocvShare: "Parte del presupuesto total", ocvNoBud: "Sin partida de presupuesto", ocvEmpS: "ver grupo" }
    };
    Object.keys(add.en).forEach(function (k) { UI.en[k] = add.en[k]; UI.es[k] = add.es[k]; });
    UI.en.orgHow = add.en.ocvHow; UI.es.orgHow = add.es.ocvHow;
  })();
  // ---------- Diagrama por ramas: tres ramas → grupos → entidades (cada nivel se abre en un recuadro) ----------
  // Ruta en la dirección: #estructura/diagrama[/<rama>[/<grupo>[/<entidad con adscritas>]]]; el botón de atrás vuelve un nivel.
  Object.assign(UI.es, { odRoot: "Gobierno de Puerto Rico", odBr_leg: "Rama Legislativa", odBr_exe: "Rama Ejecutiva", odBr_jud: "Rama Judicial",
    odG_gofc: "Oficinas de la Gobernación", odG_dep: "Departamentos", odG_ind: "Agencias", odG_corp: "Corporaciones públicas",
    odN: "{n} entidades", odN1: "1 entidad", odKids: "{n} adscritas", odKids1: "1 adscrita", odNav: "Ruta en el diagrama", odRootS: "Gobierno", odHint: "Toque un recuadro para ver lo que contiene. Una entidad sin adscritas abre su ficha." });
  Object.assign(UI.en, { odRoot: "Government of Puerto Rico", odBr_leg: "Legislative Branch", odBr_exe: "Executive Branch", odBr_jud: "Judicial Branch",
    odG_gofc: "Governor's offices", odG_dep: "Departments", odG_ind: "Agencies", odG_corp: "Public corporations",
    odN: "{n} entities", odN1: "1 entity", odKids: "{n} attached", odKids1: "1 attached", odNav: "Path in the chart", odRootS: "Government", odHint: "Tap a box to see what it holds. An entity with nothing attached opens its profile." });
  var OD = { path: [], stack: null }, orgKidsIdx = null;
  var OD_BR = ["leg", "exe", "jud"], OD_G = ["gofc", "dep", "ind", "corp"], OD_CAT = { leg: "leg", exe: "gob", jud: "jud", gofc: "gob", dep: "dep", ind: "agy", corp: "corp" };
  function orgKids() { if (!orgKidsIdx) { orgKidsIdx = {}; D.org.nodes.forEach(function (n) { if (n.par) (orgKidsIdx[n.par] = orgKidsIdx[n.par] || []).push(n); }); } return orgKidsIdx; }
  function odGrpOf(n) { var s = n.sec; return s === "gofc" || s === "gof2" ? "gofc" : s; }
  function odTop(f) { return D.org.nodes.filter(function (n) { return !n.par && f(n); }); }
  function odList(br, g) {
    if (br === "leg" || br === "jud") return odTop(function (n) { return n.sec === br; });
    return odTop(function (n) { return n.sec !== "gob" && n.sec !== "leg" && n.sec !== "jud" && odGrpOf(n) === g; });
  }
  function odCount(list) { var c = 0; (function f(l) { l.forEach(function (n) { c++; f(orgKids()[n.id] || []); }); })(list); return c; }
  function odBrCount(br) { return br === "exe" ? 1 + OD_G.reduce(function (a, g) { return a + odCount(odList("exe", g)); }, 0) : odCount(odList(br)); }
  function odN(n) { return n === 1 ? tt("odN1") : tt("odN", { n: fmtN(n) }); }
  function odValid(p) {
    if (!p.length) return [];
    if (p[0] === "junta") return ["junta"];
    if (OD_BR.indexOf(p[0]) < 0) return [];
    if (p[0] !== "exe") return [p[0]];
    if (p.length < 2 || OD_G.indexOf(p[1]) < 0) return ["exe"];
    var n = p[2] && orgNodes()[p[2]];
    return n && !n.par && (orgKids()[n.id] || []).length && odGrpOf(n) === p[1] ? p.slice(0, 3) : p.slice(0, 2);
  }
  function odFromHash() { var m = /^#estructura\/diagrama(?:\/(.*))?$/.exec(location.hash); return m ? odValid((m[1] || "").split("/").filter(Boolean).map(decodeURIComponent)) : null; }
  function odHash(p) { return "#estructura/diagrama" + (p.length ? "/" + p.join("/") : ""); }
  function odTitle(k) { return k === "junta" ? tt("jsfH") : orgNodes()[k] ? oname(orgNodes()[k]) : tt(OD_BR.indexOf(k) >= 0 ? "odBr_" + k : "odG_" + k); }
  // Una entidad: tocarla abre su ficha (data-olo, la misma hoja de la lista). Si tiene adscritas, tocarla expande
  // el recuadro hasta mostrarlas (data-odgo, que se atiende antes que data-olo); su ficha se abre desde ese nivel.
  function odEnt(n, path, big) {
    var h = n.head, ks = big ? [] : orgKids()[n.id] || [], go = path.concat(n.id).join("/");
    return '<div class="odent c-' + n.cat + (n.ro ? ' ro' : '') + (big ? ' big' : '') + (ks.length ? ' odhas" data-odk="' + n.id : '') + '" data-odid="' + n.id + '"><button type="button" class="odmain" data-olo="' + n.id + '"' + (ks.length ? ' data-odgo="' + esc(go) + '"' : '') + '><span class="olt"><b>' + esc(oname(n)) + '</b>' +
      (h ? '<small>' + esc(h.name) + '</small>' : '') + '</span>' +
      (ks.length ? '<span class="odgn">' + esc(tt(ks.length === 1 ? "odKids1" : "odKids", { n: ks.length })) + '</span>' : '') + '</button></div>';
  }
  // Por qué una entidad depende de otra (D.org.rels): texto y fuentes oficiales, en la nota del ⓘ
  function orgRel(id) { return D.org.rels && D.org.rels[id]; }
  function relI(id) {
    var r = orgRel(id), es = lang === "es";
    return srcI({ pop: '<p>' + esc(es ? r.es : r.en) + '</p>' + r.src.map(function (x) { return '<small>' + fuA(x.u, esc(es ? x.es : x.en)) + '</small>'; }).join("") }, tt("odRelT"));
  }
  function odGroupCard(key, cnt, path) {
    return '<button type="button" class="odgrp c-' + OD_CAT[key] + '" data-odgo="' + esc(path) + '" data-odk="' + key + '"><span class="odgt">' + esc(odTitle(key)) + '</span>' +
      '<span class="odgn">' + esc(odN(cnt)) + '</span></button>';
  }
  // Barra de título del recuadro: la ruta desde la rama; cada parte anterior vuelve a su nivel.
  function odTrail(p) {
    var c = ['<button type="button" data-odgo="">' + esc(tt("odRootS")) + '</button>'].concat(p.map(function (k, i) {
      return i === p.length - 1 ? '<h4 aria-current="location">' + esc(odTitle(k)) + '</h4>' : '<button type="button" class="c-' + (orgNodes()[k] ? orgNodes()[k].cat : OD_CAT[k]) + '" data-odgo="' + esc(p.slice(0, i + 1).join("/")) + '">' + esc(odTitle(k)) + '</button>';
    }));
    return '<nav class="odcr" aria-label="' + esc(tt("odNav")) + '">' + c.join('<span class="odsep" aria-hidden="true">›</span>') + '</nav>';
  }
  function odStage(p) {
    var s = '';
    if (!p.length) {
      s += '<div class="odtree"><div class="odrootn">' + esc(tt("odRoot")) + '</div><div class="odbrs">';
      OD_BR.forEach(function (br) {
        s += '<button type="button" class="odbr c-' + OD_CAT[br] + '" data-odgo="' + br + '" data-odk="' + br + '"><span class="odbt">' + esc(tt("odBr_" + br)) + '</span></button>';
      });
      // La Junta de Supervisión Fiscal no es de ninguna rama (la creó el Congreso con PROMESA): va aparte, debajo,
      // en su propio color y solo con su nombre (pedido del dueño, 28 dic. 2026). Se expande como una rama y muestra
      // sus puestos (pedido del dueño, 29 dic. 2026; JFIC.seats en ficha-junta.js); su ficha se abre desde ahí
      s += '</div><button type="button" class="odfed" data-odgo="junta" data-odk="junta"><span>' + esc(tt("jsfH")) + '</span><i aria-hidden="true">&rsaquo;</i></button>';
      return s + '</div>';
    }
    var key = p[p.length - 1], cat = key === "junta" ? "jf" : orgNodes()[key] ? orgNodes()[key].cat : OD_CAT[key], body = "";
    if (key === "junta") body = JFIC.seats();
    else if (p.length === 1 && p[0] === "exe") {
      body += '<div class="odhead">' + odEnt(orgNodes().gob, p, true) + '</div><div class="odgrid odgs4 odlink">';
      OD_G.forEach(function (g) {
        var l = odList("exe", g), c = odCount(l);
        body += odGroupCard(g, c, "exe/" + g);
      });
      body += '</div>';
    } else if (p.length === 3) {
      var par = orgNodes()[key], ks = orgKids()[key] || [];
      body += '<div class="odhead">' + odEnt(par, p.slice(0, 2), true) + '</div><div class="odgrid odlink">' + ks.map(function (n) { return odEnt(n, p); }).join("") + '</div>';
    } else if (p.length === 1) {
      // Legislativa y Judicial: una entidad de la que dependen otras va arriba y lo suyo cuelga de ella
      var tl = odList(key), hd = tl.filter(function (n) { return (orgKids()[n.id] || []).length; }), rest = tl.filter(function (n) { return hd.indexOf(n) < 0; });
      hd.forEach(function (h) {
        body += '<div class="odhead">' + odEnt(h, p, true) + (orgRel(h.id) ? '<span class="odrel">' + relI(h.id) + '</span>' : '') + '</div><div class="odgrid odlink">' + orgKids()[h.id].map(function (n) { return odEnt(n, p); }).join("") + '</div>';
      });
      if (rest.length) body += '<div class="odgrid' + (hd.length ? ' odrest' : '') + '">' + rest.map(function (n) { return odEnt(n, p); }).join("") + '</div>';
    } else {
      var l = odList("exe", key);
      body += '<div class="odgrid">' + l.map(function (n) { return odEnt(n, p); }).join("") + '</div>';
    }
    return s + '<section class="odpanel c-' + cat + '" aria-label="' + esc(odTitle(key)) + '"><header class="odph">' + odTrail(p) + '</header><div class="odpb">' + body + '</div></section>';
  }
  function odReduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  // Pinta el nivel nuevo. Al bajar, el recuadro tocado se expande hasta ser la vista de su contenido; al subir,
  // el recuadro se encoge de vuelta a su caja. Con la View Transitions API (Chrome, Safari) y, si no está, con FLIP.
  function odShow(p) {
    var el = document.getElementById("odrill"), old = OD.path, down = p.length > old.length; OD.path = p;
    if (!el) return;
    var key = down ? p[p.length - 1] : old[p.length], sel = key ? '[data-odk="' + key + '"]' : null;
    function render() {
      el.innerHTML = odStage(p);
      var top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * .6) el.scrollIntoView({ block: "start" });
      var f = el.querySelector(".odph h4, .odrootn"); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
    }
    function pick(big) { return big ? el.querySelector(".odpanel") : sel && el.querySelector(sel); }
    if (odReduced() || !sel) { render(); return; }
    var a = pick(!down);
    if (document.startViewTransition && a) {
      // El recuadro que crece es un fondo sólido del color de la caja pequeña; el contenido no se estira:
      // el de antes se desvanece al empezar y el nuevo aparece cuando ya casi ocupa su lugar
      var de = document.documentElement;
      function paint(x) { var cs = getComputedStyle(x); de.style.setProperty("--odx-bg", cs.backgroundColor); de.style.setProperty("--odx-bd", cs.borderTopColor); }
      a.style.viewTransitionName = "odx"; if (down) paint(a);
      de.classList.add(down ? "odvt-in" : "odvt-out");
      var t = document.startViewTransition(function () { render(); var b = pick(down); if (b) { b.style.viewTransitionName = "odx"; if (!down) paint(b); } });
      t.finished.finally(function () { de.classList.remove("odvt-in", "odvt-out"); de.style.removeProperty("--odx-bg"); de.style.removeProperty("--odx-bd"); var b = el.querySelector('[style*="view-transition-name"]'); if (b) b.style.viewTransitionName = ""; });
      return;
    }
    var r0 = a ? a.getBoundingClientRect() : null;
    render();
    var b = pick(down); if (!r0 || !b) return;
    var r1 = b.getBoundingClientRect();
    b.style.transformOrigin = "0 0";
    b.style.transform = "translate(" + (r0.left - r1.left) + "px," + (r0.top - r1.top) + "px) scale(" + r0.width / r1.width + "," + r0.height / r1.height + ")";
    b.classList.add("odgrow"); b.getBoundingClientRect();
    requestAnimationFrame(function () { b.classList.add("on"); b.style.transform = ""; });
    setTimeout(function () { b.classList.remove("odgrow", "on"); b.style.transformOrigin = ""; }, 700);
  }
  function odGo(ps) {
    var p = odValid(String(ps).split("/").filter(Boolean)), h = odHash(p);
    if (!OD.stack) OD.stack = [location.hash];
    if (OD.stack.length > 1 && OD.stack[OD.stack.length - 2] === h) { history.back(); return; }
    try { history.pushState({ od: 1 }, "", h); } catch (x) {}
    OD.stack.push(h); odShow(p);
  }
  // Atrás y adelante del navegador (y enlaces directos) mueven el diagrama un nivel
  window.addEventListener("hashchange", function () {
    var p = odFromHash(); if (!OD.stack) OD.stack = [];
    var h = location.hash, st = OD.stack;
    if (st.length > 1 && st[st.length - 2] === h) st.pop(); else if (st[st.length - 1] !== h) st.push(h);
    if (!p) { if (ORG.view === "chart" && /^#estructura$/.test(h) && OD.path.length) odShow([]); return; }
    if (ORG.view !== "chart") { ORG.view = "chart"; OD.path = p; renderElec(); return; }
    odShow(p);
  });
  // «Ver en el diagrama» desde la ficha: abre el nivel donde vive la entidad y la marca
  function odReveal(id) {
    var n = orgNodes()[id]; if (!n) return;
    var top = n.par ? orgNodes()[n.par] : n, br = top.sec === "leg" || top.sec === "jud" ? top.sec : "exe";
    var p = br !== "exe" ? [br] : n.id === "gob" ? ["exe"] : n.par ? ["exe", odGrpOf(top), top.id] : ["exe", odGrpOf(n)];
    if (ORG.view !== "chart") { ORG.view = "chart"; OD.path = p; renderElec(); try { history.pushState({ od: 1 }, "", odHash(p)); } catch (x) {} OD.stack = (OD.stack || []).concat(odHash(p)); }
    else odGo(p.join("/"));
    var c = document.querySelector('#odrill [data-odid="' + id + '"]');
    if (c) { c.scrollIntoView({ block: "center" }); c.classList.add("odsel"); var b = c.querySelector(".odmain"); if (b) b.focus({ preventScroll: true }); setTimeout(function () { c.classList.remove("odsel"); }, 2400); }
  }
  // Cifras de presupuesto: cada una abre el PDF oficial de la OGP (copia exacta en R2) en su página, con
  // la fila y el número marcados. Ubicación: scripts/ogp_ubicaciones.py → data/fuentes/ogp-ubicaciones.json.
  // Si una cifra no está ubicada se abre el documento sin página (nunca se adivina). Los cálculos
  // (parte del total, cambio, otros fondos) abren una nota con la fórmula y el enlace de cada parte.
  Object.assign(UI.es, { ogpPg: "Ver en el PDF oficial de la OGP (página {p})", ogpDoc: "Ver el PDF oficial de la OGP", ogpNo: "Esta entidad no tiene fila en este informe de la OGP (cifra cero). Ver el PDF oficial",
    ogpT_c: "OGP: presupuesto aprobado AF2027, consolidado por agencia", ogpT_g: "OGP: presupuesto aprobado AF2027, Fondo General por agencia", ogpT_f: "OGP: presupuesto aprobado AF2027, fondos federales por agencia",
    calcTip: "Cómo se calcula", calcShare: "Parte del presupuesto total = presupuesto de la entidad ÷ presupuesto total del gobierno (AF2027).", calcChg: "Cambio = AF2027 ÷ AF2026 − 1.", calcOth: "Otros fondos = presupuesto total − Fondo General − fondos federales ({y}). Es un cálculo: la OGP no lo publica aparte.",
    calcEnt: "Esta entidad", calcTot: "Todo el gobierno (agencias del plan fiscal)", calcAll: "Total", debtSrcT: "Ver el documento en el repertorio de fuentes",
    orgBudPrev: "Ver años anteriores (AF2026 y AF2025)", orgBudPrevX: "Ocultar años anteriores", orgSharedLegS: "Toda la Asamblea Legislativa", orgSharedCrtS: "Todo el Tribunal General de Justicia" });
  Object.assign(UI.en, { ogpPg: "View in the official OGP PDF (page {p})", ogpDoc: "View the official OGP PDF", ogpNo: "This entity has no row in this OGP report (zero). View the official PDF",
    ogpT_c: "OGP: approved budget FY2027, consolidated by agency", ogpT_g: "OGP: approved budget FY2027, General Fund by agency", ogpT_f: "OGP: approved budget FY2027, federal funds by agency",
    calcTip: "How it is calculated", calcShare: "Share of total budget = the entity's budget ÷ the government's total budget (FY2027).", calcChg: "Change = FY2027 ÷ FY2026 − 1.", calcOth: "Other funds = total budget − General Fund − federal funds ({y}). It is a calculation: OGP does not publish it separately.",
    calcEnt: "This entity", calcTot: "Whole government (fiscal plan agencies)", calcAll: "Total", debtSrcT: "View the document in the source directory",
    orgBudPrev: "Show previous years (FY2026 and FY2025)", orgBudPrevX: "Hide previous years", orgSharedLegS: "Whole Legislative Assembly", orgSharedCrtS: "Whole General Court of Justice" });
  var OGP = { d: null, k: { c: 0, g: 1, f: 2 } };
  fetch("data/fuentes/ogp-ubicaciones.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j) return; OGP.d = j; ECON.refresh();
    var bx = OSH && document.querySelector("#osheet .osbox"); if (bx) { var st = bx.scrollTop; bx.innerHTML = oxInner(OSH); bx.scrollTop = st; }
  }).catch(function () {});
  function ogpDoc(k) {
    var src = D.org.sources[OGP.k[k]], m = OGP.d && OGP.d.docs[k], base = window.BateySupabase && BateySupabase.config && BateySupabase.config.docs;
    return { url: m && m.ruta && base ? base + "/" + m.ruta.split("/").map(encodeURIComponent).join("/") : src.url, original: src.url, title_es: tt("ogpT_" + k), title_en: tt("ogpT_" + k),
      date: "", file: (m && m.archivo) || src.url.split("/").pop(), bytes: m && m.bytes, sha256: m && m.sha256 };
  }
  function ogpAt(l) { return l && l.p ? { page: l.p, box: l.fila ? null : l.box, row: l.fila ? l.box : l.row } : null; }
  function budLoc(id, k, i) { var x = OGP.d && OGP.d.nodos[id], u = x && x[k]; return u === "no_aparece" ? "no" : (u && u[i]) || null; }
  function budTip(l) { return l === "no" ? tt("ogpNo") : l && l.p ? tt("ogpPg", { p: l.p }) : tt("ogpDoc"); }
  function budO(id, k, i) { var l = budLoc(id, k, i); return { doc: ogpDoc(k), at: l === "no" ? null : ogpAt(l) }; }
  function budN(h, id, k, i) { return srcN(h, budO(id, k, i), budTip(budLoc(id, k, i))); }
  function budI(id, k, i) { return srcI(budO(id, k, i), budTip(budLoc(id, k, i))); }
  function totN(i) { var l = OGP.d && OGP.d.total && OGP.d.total[i]; return srcN(money(D.org.total[i]), { doc: ogpDoc("c"), at: ogpAt(l) }, budTip(l)); }
  function popRow(lbl, h) { return '<p><small>' + esc(lbl) + '</small>' + h + '</p>'; }
  function sharePop(n) { return '<p>' + esc(tt("calcShare")) + '</p>' + popRow(tt("calcEnt"), budN(money(n.bud.c[2]), n.id, "c", 2)) + popRow(tt("calcTot"), totN(2)); }
  function chgPop(n) { return '<p>' + esc(tt("calcChg")) + '</p>' + popRow(tt("orgFy27"), budN(money(n.bud.c[2]), n.id, "c", 2)) + popRow(tt("orgFy26"), budN(money(n.bud.c[1]), n.id, "c", 1)); }
  function othPop(n, i, key) {
    var b = n.bud;
    return '<p>' + esc(tt("calcOth", { y: tt(key) })) + '</p>' + popRow(tt("calcAll"), budN(money(b.c[i]), n.id, "c", i)) + popRow(tt("orgBudGF"), budN(money(b.g[i]), n.id, "g", i)) + popRow(tt("orgBudFed"), budN(money(b.f[i]), n.id, "f", i));
  }
  function debtI(d) { var sr = D.org.sources[d.src]; return sr ? srcIa('data-fuo="' + citaId(sr.url) + '" data-fuu="' + esc(sr.url) + '"', tt("debtSrcT")) : ''; }
  function budBlock(n) {
    var b = n.bud, h = "";
    function yr(i, key) {
      var c = b.c[i], g = b.g[i], f = b.f[i], o = Math.max(0, c - g - f), mxc = Math.max(b.c[0], b.c[1], b.c[2], 1), seg = Math.max(1, g + f + o);
      return '<div class="byr"><div class="byh"><span>' + esc(tt(key)) + '</span><b>' + money(c) + budI(n.id, "c", i) + '</b></div>' +
        (c > 0 ? '<span class="sbw" style="width:' + Math.max(3, Math.round(c / mxc * 100)) + '%"><span class="sb2"><i class="g" style="flex:' + g / seg + '"></i><i class="f" style="flex:' + f / seg + '"></i><i class="o" style="flex:' + o / seg + '"></i></span></span>' : '') +
        '<div class="bl"><span><i class="g"></i>' + esc(tt("orgBudGF")) + ' ' + budN(money(g), n.id, "g", i) + '</span><span><i class="f"></i>' + esc(tt("orgBudFed")) + ' ' + budN(money(f), n.id, "f", i) + '</span><span><i class="o"></i>' + esc(tt("orgBudOth")) + ' ' + srcN(money(o), { pop: othPop(n, i, key) }, tt("calcTip")) + '</span></div></div>';
    }
    // Lo actual a la vista; los años anteriores, a un toque (se expanden debajo)
    h += yr(2, "orgFy27") + '<button type="button" class="byx" data-byx aria-expanded="false">' + esc(tt("orgBudPrev")) + '</button><div class="byprev" hidden>' + yr(1, "orgFy26") + yr(0, "orgFy25") + '</div>';
    if (b.shared) h += '<p class="note">' + esc(tt(b.shared === "legis" ? "orgSharedLeg" : "orgSharedCrt")) + '</p>';
    if (b.rel) h += '<h3>' + esc(tt("orgRelH")) + '</h3><ul>' + b.rel.map(function (r, k) {
      var x = OGP.d && OGP.d.nodos[n.id], l = x && x.rel && x.rel[k];
      return '<li>' + esc(lang === "es" ? r.es : r.en) + ': <b>' + srcN(money(r.c[2]), { doc: ogpDoc("c"), at: ogpAt(l) }, budTip(l)) + '</b> (' + esc(tt("orgFy27")) + ')</li>'; }).join("") + '</ul>';
    return h;
  }
  function debtBlock(n) {
    var O = D.org, es = lang === "es", s = "";
    if (!n.debt) return '<p class="note">' + esc(tt("orgDebNone")) + '</p>';
    n.debt.forEach(function (d) {
      var sr = O.sources[d.src], we = es ? d.we_es : d.we_en;
      s += '<div class="debt"><div class="byh"><span>' + esc(es ? d.es : d.en) + '</span>' + (d.m != null ? '<b>' + money(d.m * 1000) + debtI(d) + '</b>' : '') + '</div>' +
        (we ? '<small>' + esc(tt("orgDebAs", { d: we })) + '</small>' : '') + '<p class="note">' + esc(es ? d.n_es : d.n_en) + '</p><small>' + fuA(sr.url, esc(tt("orgDebSrc")) + ': ' + esc(sr.title)) + '</small></div>';
    });
    return s + '<p class="note">' + esc(tt("orgDebNote")) + '</p>';
  }
  // Fuente de quien dirige: un enlace al repertorio por fuente (nombramiento en SUTRA, documento oficial o noticia)
  function headSrc(src) {
    if (!src || !src.length) return "";
    if (src.length > 1) return '<small class="oheadsrc">' + fuBtn(fuIds(src, "u"), src.length) + '</small>';
    var f = src[0], lbl = tt("orgHeadSrc") + ': ' + (f.k === "prensa" ? tt("orgHeadNews") + ', ' : '') + f.o + (f.f && /^\d{4}-\d{2}-\d{2}$/.test(f.f) ? ', ' + fmtDate(f.f) : '');
    return '<small class="oheadsrc">' + fuA(f.u, esc(lbl), esc(f.c || "")) + '</small>';
  }
  // Nombre del titular: enlace a su ficha cuando la app la tiene (gobernante, senador o representante del
  // cuatrienio actual, por nombre exacto sin acentos; o la ficha de jefe de agencia, cuando exista JEFE.has(id)).
  // Si no hay ficha, solo el nombre.
  function headFicha(n, hd) {
    if (typeof JEFE !== "undefined" && JEFE && JEFE.has && JEFE.has(n.id)) return { k: "jefe", id: n.id };
    var f = fold(hd.name), g = (D.governors || []).filter(function (x) { return fold(x.name) === f; }).pop();
    if (g) return { k: "gov", id: g.id };
    var r = null;
    [["senate", "senate-2025"], ["house", "house-2025"]].some(function (c) {
      var M = D.members && D.members[c[1]], m = M && M.members.filter(function (x) { return fold(x.name) === f; })[0];
      if (m) r = { k: c[0], id: m.name }; return !!m;
    });
    return r;
  }
  function headName(n, hd) {
    var h = headFicha(n, hd);
    return h ? '<button type="button" class="ohlink" data-ohf="' + esc(h.k) + '" data-ohid="' + esc(h.id) + '">' + esc(hd.name) + '</button>' : '<b>' + esc(hd.name) + '</b>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ohf]"); if (!b) return;
    e.preventDefault();
    var k = b.dataset.ohf, id = b.dataset.ohid;
    if (k === "jefe") JEFE.open(id); else if (k === "gov") GOVF.open(id); else SEN.open("2025", id, false, k);
  });
  // Presupuesto: «Ver años anteriores» expande AF2026 y AF2025 debajo de AF2027
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-byx]"); if (!b) return;
    var p = b.nextElementSibling, o = b.getAttribute("aria-expanded") !== "true";
    b.setAttribute("aria-expanded", String(o)); b.textContent = tt(o ? "orgBudPrevX" : "orgBudPrev"); if (p) p.hidden = !o;
  });
  function orgPanel(id) {
    var n = orgNodes()[id], O = D.org, hd = n.head, left, right = "";
    left = '<h2>' + esc(oname(n)) + '</h2>';
    if (n.desc_es) left += '<p class="odesc">' + esc(lang === "es" ? n.desc_es : n.desc_en) + '</p>';
    if (n.id === "ts" && O.justices) left += '<h3>' + esc(tt("jusH", { n: O.justices.list.length })) + '</h3><ul class="oljl">' + O.justices.list.map(jusRow).join("") + '</ul><p class="note">' + esc(tt("jusNote").replace(/\s*(Fuentes|Sources):$/, "")) + '</p><p class="orgsrc">' + fuBtn(fuIds(O.justices.src, "u"), O.justices.src.length) + '</p>';
    left += '<h3>' + esc(tt("orgHead")) + '</h3>';
    if (n.conf) left += '<p class="oxconf">' + confTag(n) + '</p>';
    if (hd) {
      var ck = { pend: "orgChkPend", disc: "orgChkDisc" }[hd.chk];
      left += '<div class="ohead">' + headName(n, hd) + '<span>' + esc(lang === "es" ? hd.role_es : hd.role_en) + (hd.since_en ? ' · ' + esc(lang === "es" ? hd.since_es : hd.since_en) : '') + '</span>' + (hd.note_en ? '<small>' + esc(lang === "es" ? hd.note_es : hd.note_en) + '</small>' : '') + (ck ? '<small>' + esc(tt(ck)) + '</small>' : '') + headSrc(hd.src) + '</div>';
    } else left += '<p class="note">' + esc(n.head_nf ? tt("orgHeadNF", { d: fmtDate(n.head_nf.f) }) : tt("orgNoHead")) + '</p>';
    if (NOMB) left += NOMB.slot(n.id); // nombramientos de SUTRA: nominado en trámite y titular confirmado después (nombramientos.js)
    if (n.notes.length) left += '<h3>' + esc(tt("orgNotesH")) + '</h3>' + n.notes.map(function (k) { return '<p class="fnote"><b>' + esc(tt("orgNoteLbl", { n: k })) + '.</b> ' + esc(O.notes[k][lang === "es" ? "es" : "en"]) + '</p>'; }).join("");
    if (FUE) left += FUE.slot(n.id);
    if (REGL) left += REGL.slot(n.id);
    if (AUD) left += AUD.slot(n.id);
    if (JSF) left += JSF.slot(n.id);
    right = '<h3>' + esc(tt("orgBudH")) + '</h3>' + (n.bud ? budBlock(n) + (GASTO && n.bud.c[2] ? GASTO.slot(n.id) : "") : '<p class="note">' + esc(tt("orgNoBudTxt")) + '</p>');
    if (n.debt) right += '<h3>' + esc(tt("orgDebH")) + '</h3>' + debtBlock(n);
    return { left: left, right: right };
  }
