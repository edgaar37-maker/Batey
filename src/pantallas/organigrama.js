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
    var lg = [["gob", "orgLgGov"], ["leg", "orgL"], ["jud", "orgJ"], ["dep", "orgLgDep"], ["agy", "orgLgAgy"], ["corp", "orgLgCorp"]];
    var h = '<div class="ecard orgcard" id="orgchart"><div class="ig-head"><div><p class="eyebrow">' + esc(tt("orgEyebrow")) + '</p><h3 class="ig-title">' + esc(tt("orgTitle2")) + '</h3></div><button type="button" class="btn sm" data-fubox="" title="' + esc(tt("fuEntSub")) + '">' + esc(tt("fuEntBtn")) + '</button></div>';
    h += '<div class="ostats"><div class="ost"><span class="l">' + esc(tt("orgStatBud")) + '</span><b>' + money(O.total[2]) + '</b><small>' + esc(tt("orgStatBudSub", { p: money(O.total[1]), c: pctTxt(O.total[2], O.total[1]) })) + '</small></div>' +
      '<div class="ost"><span class="l">' + esc(tt("orgStatEmp")) + '</span><b>' + fmtN(sec.total) + '</b><small>' + esc(tt("orgStatEmpSub", { a: fmtN(sec.depts), b: fmtN(sec.corps), c: fmtN(sec.munis), d: fmtN(sec.judicial), e: fmtN(sec.legislative) })) + '. ' + esc(tt("orgStatEmpNote")) + '</small></div></div>';
    h += '<div class="olg" aria-hidden="true">' + lg.map(function (x) { return '<span><i class="c-' + x[0] + '"></i>' + esc(tt(x[1])) + '</span>'; }).join("") + '</div>';
    if (ORG.bud || ORG.debt) h += '<p class="ohow">' + (ORG.bud ? esc(tt("orgBarNote")) : '') + (ORG.debt ? ' ' + esc(tt("orgDebOn")) : '') + '</p>';
    if (!ORG.view) ORG.view = "list";
    h += '<div class="seg oviews" role="group" aria-label="' + esc(tt("hxViewAria")) + '"><button class="tab" type="button" data-oview="list" aria-pressed="' + (ORG.view === "list") + '">' + esc(tt("orgVList")) + '</button><button class="tab" type="button" data-oview="chart" aria-pressed="' + (ORG.view === "chart") + '">' + esc(tt("orgVChart")) + '</button></div>';
    h += ORG.view === "list" ? orgList() : orgCanvas();
    h += '<p class="note">' + esc(tt("orgRepl")) + '</p>';
    h += '<details class="orgnotes"><summary>' + esc(tt("orgNotesH")) + '</summary><ol>' + Object.keys(O.notes).sort(function (a, b) { return a - b; }).map(function (k) { return '<li value="' + k + '">' + esc(O.notes[k][lang === "es" ? "es" : "en"]) + '</li>'; }).join("") + '</ol></details>';
    h += '<p class="orgsrc"><button type="button" class="btn sm" data-fubox="" data-fucita="estructura">' + esc(tt("orgSrcAll")) + '</button></p></div>';
    return h;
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
      if (J) { var r0 = '<li class="olr c-' + n.cat + '" data-ol="' + n.id + '" data-s="' + esc(fold(n.es + " " + n.en + " " + J.map(function (j) { return j.n; }).join(" "))) + '"><div class="olrow"><button type="button" class="olb" data-olo="' + n.id + '"><i class="olsw c-' + n.cat + '"></i><span class="olt"><b>' + esc(oname(n)) + '</b><small>' + esc(tt("jusSub", { n: J.length })) + '</small></span><span class="olgo" aria-hidden="true">&rsaquo;</span></button><button type="button" class="oltg" data-oltg="' + n.id + '" aria-expanded="' + !!ORG.open[n.id] + '" aria-label="' + esc(tt("jusH", { n: J.length })) + '"><span>' + J.length + '</span><i></i></button></div><ul class="olkids"' + (ORG.open[n.id] ? '' : ' hidden') + '>' + J.map(jusRow).join("") + '</ul></li>'; return r0; }
      var r = '<li class="olr c-' + n.cat + '" data-ol="' + n.id + '" data-s="' + esc(fold(n.es + " " + n.en + " " + (h ? h.name : ""))) + '"><div class="olrow"><button type="button" class="olb" data-olo="' + n.id + '"><i class="olsw c-' + n.cat + (n.ro ? ' ro' : '') + '"></i><span class="olt"><b>' + esc(oname(n)) + (h ? '' : confTag(n)) + '</b>' + (h ? '<small>' + esc(h.name) + ' · ' + esc(es ? h.role_es : h.role_en) + (h.chg ? ' <i class="onew">' + esc(tt("ocvNew")) + '</i>' : '') + confTag(n) + '</small>' : '') + (meta ? '<span class="olms">' + meta + '</span>' : '') + '</span><span class="olgo" aria-hidden="true">&rsaquo;</span></button>' + (ks.length ? '<button type="button" class="oltg" data-oltg="' + n.id + '" aria-expanded="' + !!ORG.open[n.id] + '" aria-label="' + esc(tt("ocvKids") + " (" + ks.length + ")") + '"><span>' + ks.length + '</span><i></i></button>' : '') + '</div>';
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
    var s = '<div class="olist" id="olist">';
    s += '<h4 class="olbr">' + esc(tt("orgLBrE")) + '</h4>';
    s += grp("gob", tt("orgLGov"), top(function (n) { return n.sec === "gob"; }), false);
    s += grp("dep", tt("orgLDep"), top(function (n) { return n.sec === "dep"; }), false);
    s += grp("ind", tt("orgLInd"), top(function (n) { return n.sec === "ind"; }), false);
    s += grp("corp", tt("orgLCorp"), top(function (n) { return n.sec === "corp"; }), false);
    s += '<h4 class="olbr">' + esc(tt("orgLBrL")) + '</h4>' + grp("leg", tt("orgLLeg"), top(function (n) { return n.sec === "leg"; }), false);
    s += '<h4 class="olbr">' + esc(tt("orgLBrJ")) + '</h4>' + grp("jud", tt("orgLJud"), top(function (n) { return n.sec === "jud"; }), false);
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
    Array.prototype.forEach.call(L.querySelectorAll(".olbr"), function (h) { var n = h.nextElementSibling, vis = false; while (n && n.tagName === "SECTION") { if (!n.hidden) vis = true; n = n.nextElementSibling; } h.hidden = !vis; });
    var none = L.querySelector(".olnone"); if (none) none.hidden = !(q && !hits.length);
    return hits;
  }
  function olToggle(btn, key) {
    var exp = btn.getAttribute("aria-expanded") !== "true"; btn.setAttribute("aria-expanded", String(exp));
    var u = btn.dataset.olgt ? btn.parentNode.querySelector(".oll") : btn.closest(".olr").querySelector(":scope > .olkids");
    if (u) u.hidden = !exp; ORG.open[key] = exp;
  }
  function oxInner(id, where) {
    var n = orgNodes()[id], op = orgPanel(id), L = orgLayout(), es = lang === "es", b = n.bud, O = D.org;
    var big = '<div class="oxbig">';
    if (b) big += '<div><span>' + esc(tt("ocvBud27")) + '</span><b>' + (b.shared ? esc(tt("orgShared")) : money(b.c[2]) + budI(n.id, "c", 2)) + '</b>' + (b.shared ? '' : '<small>' + srcN(pctTxt(b.c[2], b.c[1]) + ' ' + esc(tt("ocvChg")), { pop: chgPop(n) }, tt("calcTip")) + '</small>') + '</div>';
    if (b && !b.shared) big += '<div><span>' + esc(tt("ocvShare")) + '</span><b>' + (b.c[2] / O.total[2] * 100).toLocaleString(NL(), { maximumFractionDigits: 2 }) + '%' + srcI({ pop: sharePop(n) }, tt("calcTip")) + '</b></div>';
    big += EMP.big(n);
    if (n.debt) n.debt.forEach(function (d) { if (d.m != null) big += '<div><span>' + esc(es ? d.sh_es : d.sh_en) + '</span><b>' + money(d.m * 1000) + debtI(d) + '</b></div>'; });
    big += '</div>';
    var rel = "", par = n.par ? orgNodes()[n.par] : null, ks = L.kids[id] || [];
    if (par) rel += '<h3>' + esc(tt("ocvParent")) + '</h3><div class="oxrel"><button type="button" class="c-' + par.cat + '" data-oxo="' + par.id + '">' + esc(oname(par)) + '</button></div>';
    if (ks.length) rel += '<h3>' + esc(tt("ocvKids")) + ' (' + ks.length + ')</h3><div class="oxrel">' + ks.map(function (k) { return '<button type="button" class="c-' + k.cat + '" data-oxo="' + k.id + '">' + esc(oname(k)) + '</button>'; }).join("") + '</div>';
    var crumb = '<div class="crumb"><span>' + esc(tt("ocvRoot")) + '</span>' + (par ? ' › <button type="button" data-oxo="' + par.id + '">' + esc(oname(par)) + '</button>' : '') + ' › <b>' + esc(oname(n)) + '</b></div>';
    var acts = where === "sheet" ? (L.pos[id] ? '<button class="btn" type="button" data-osh="chart">' + esc(tt("ocvCenter")) + '</button>' : '') + '<button class="btn" type="button" data-osh="close">' + esc(tt("ocvClose")) + ' &times;</button>' : '<button class="btn" type="button" data-ocv="center">' + esc(tt("ocvCenter")) + '</button><button class="btn" type="button" data-ocv="close">' + esc(tt("ocvClose")) + ' &times;</button>';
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
          var sid = OSH; closeSheet(true); ORG.view = "chart"; renderElec();
          var oc = document.getElementById("ocv"); if (oc) oc.scrollIntoView({ block: "center" });
          setTimeout(function () { var e1 = ovEls(), p1 = orgLayout().pos[sid], kk = Math.min(1.8, e1.vp.clientWidth * .6 / p1.w); if (e1.vp.clientWidth < 620) { OV.sel = sid; ovMark(); } else ovSelect(sid); ovCenterOn(sid, Math.max(ovKmin(), kk)); }, 40);
        }
      });
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") { ev.preventDefault(); closeSheet(); return; }
        if (ev.key === "Tab") { var f = Array.prototype.filter.call(el.querySelectorAll("button, a[href]"), function (x) { return x.offsetParent !== null; }); if (!f.length) return; var i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); } }
      });
      el.getBoundingClientRect();
      requestAnimationFrame(function () { el.classList.add("open"); });
      document.documentElement.classList.add("hx-lock");
    }
    OSH = id; el.setAttribute("aria-label", oname(n));
    var box = el.querySelector(".osbox"); box.className = "oxp osbox c-" + n.cat; box.innerHTML = oxInner(id, "sheet");
    var x = box.querySelector('[data-osh="close"]'); if (x) x.focus({ preventScroll: true });
  }
  function closeSheet(now) {
    var el = document.getElementById("osheet"); if (!el) return; var id = OSH; OSH = null;
    document.documentElement.classList.remove("hx-lock");
    if (now) el.remove(); else { el.classList.remove("open"); setTimeout(function () { el.remove(); }, 260); }
    var r = document.querySelector('#olist [data-olo="' + id + '"]'); if (r) r.focus({ preventScroll: true });
  }
  function applyOrgFilter() {
    var q = fold(ORG.q.trim()), hits = [];
    if (ORG.view === "list") { hits = orgListFilter(q); OV.hits = hits; var el0 = document.getElementById("orgmatch"); if (el0) el0.textContent = q ? (hits.length ? tt("ocvHitsL", { n: hits.length }) : tt("orgNoMatch")) : ""; return; }
    Array.prototype.forEach.call(document.querySelectorAll("#ocv .onode"), function (b) { var m = !q || b.dataset.s.indexOf(q) >= 0; b.classList.toggle("dim", !m); if (m && q) hits.push(b.dataset.on); });
    OV.hits = hits;
    var el = document.getElementById("orgmatch"); if (el) el.textContent = q ? (hits.length ? tt("ocvHits", { n: hits.length }) : tt("orgNoMatch")) : "";
  }
  // ---------- zoomable org canvas (drag / zoom / click / double-click) ----------
  (function () {
    var add = {
      en: { ocvHow: "Drag to move. Scroll, pinch or use + and − to zoom: the closer you get, the more each box shows. Click a box for a summary; double-click it to open everything about it.",
        ocvL0: "Overview", ocvL1: "As in the document", ocvL2: "Heads", ocvL3: "Budget and staff", ocvL4: "All details", ocvDetail: "Detail",
        ocvZin: "Zoom in", ocvZout: "Zoom out", ocvFit: "Fit", ocvRoot: "Government of Puerto Rico", ocvSeeAll: "See all details", ocvPanel: "Side panel",
        ocvCenter: "Show in chart", ocvClose: "Close", ocvParent: "Part of", ocvKids: "Attached entities", ocvBud27: "Budget FY2027", ocvChg: "vs FY2026",
        ocvDbl: "Double-click: all details", ocvNew: "update", ocvHits: "{n} matches. Press Enter to go to the first one.", ocvAria: "Interactive structure chart. Arrow keys move, plus and minus zoom, 0 fits, Enter opens a box.",
        ocvMini: "Map of the chart: click to jump", orgConfS: "Senate confirms the head", orgConfSC: "Senate and House confirm the head", orgConfNote: "Departments under Art. IV §5 of the Constitution; other agencies under their organic laws. Entities without a mark do not require confirmation or have not been verified yet.", jusH: "Justices ({n})", jusSub: "Chief Justice and 8 associate justices", jusChief: "Chief Justice", jusChiefF: "Chief Justice", jusAssoc: "Associate Justice", jusAssocF: "Associate Justice", jusSince: "In office since {d} ({t})", jusSinceF: "In office since {d} ({t})", jusNom: "Nominated by {g} ({p}) {d}", jusNomF: "Nominated by {g} ({p}) {d}", jusAssocBefore: "as Chief; associate justice since {d} (nominated {d0}).", jusRet: "Mandatory retirement at 70: {d}", jusTen: "{y} {ys} and {m} {ms}", jusY1: "year", jusYn: "years", jusM1: "month", jusMn: "months", jusNote: "Justices are nominated by the governor and confirmed by the Senate; they serve until age 70. Sources:", elecNest: "5 House districts per senatorial district.", seatsBtnS: "How seats are allocated", munisBtnS: "How municipalities work", vtH: "Recorded votes ({n})", vtIntro: "How each senator voted on major measures of the term. Pick one to color the chamber by vote; click a senator to see all of their votes.", vtSrc: "Votes from the Senate session records. Sources:", vt_y: "Yes", vt_n: "No", vt_a: "Abstained", vt_x: "Did not vote", vtOff: "Back to the summary", vtEyebrow: "Senate final vote", vtDate: "Date", vtStatus: "Status", vtActa: "Session record (official)", vtHist: "Votes on major measures", hbH: "Notable House measures ({n})", hbIntro: "Who filed each measure and how it ended. The House does not publish each member's vote: only votes the press attributed by name are marked. Pick a measure to see its authors and those votes on the chamber; click a member to see their record.", hbAu: "Filed by", hbAdm: "Administration bill (governor)", hbSen: "Senate bill", hbRes: "Result in the House", hbNoCount: "Tally not reported", hbNoN: "no votes not reported", hbNamed: "Votes attributed by name in the press", hbHist: "Notable measures", hbEyebrow: "Notable House measure", hbDate: "House vote", hbc_au: "Author", hbc_y: "Yes (press)", hbc_n: "No (press)", hbc_ab: "Absent", hbc_u: "No individual record", hbSrcNote: "Sources: news reports and official law texts cited in each measure. Authorship of administration bills is shown as the governor's.", roleSen: "The upper chamber of the Legislative Assembly. It passes laws together with the House, gives advice and consent on the governor's appointments (cabinet secretaries, judges and other officials) and tries impeachments brought by the House.", roleHou: "The lower chamber of the Legislative Assembly. It passes laws together with the Senate; revenue-raising bills must start here. It brings impeachment charges, and its consent is also needed for the secretary of state and the comptroller.", roleMy: "Each of the 78 municipalities elects a mayor every four years. The mayor heads the municipal executive branch: runs local services (waste collection, roads, municipal police, emergency management) and proposes the municipal budget, which the Municipal Legislature approves.", sfD: "{n} by district", sfA: "{n} at large", sfX: "{n} added", sfHint: "Show them on the chamber", hxDLegS: "Senatorial districts ({n})", hxDLegH: "Representative districts ({n})", hxDLegNote: "Color of the party that won each district (two colors when the seats were split). Click one to see it on the map.", hxDLegS1: "Senatorial district · two senators", hxDLegH1: "Representative district", hxDLong: "District {d}", hxDMunis: "Municipalities ({n})", ecoEyebrow: "History and economy", ecoTitle: "Puerto Rico's economic and political timeline", ecoSub: "Population, income, debt, governors, disasters, laws and federal aid since 1947, on one interactive chart.", ecoOpen: "Open charts and analysis", ecoClose: "Close ×", orgVList: "List", orgVChart: "Chart", orgLBrE: "Executive Branch", orgLBrL: "Legislative Branch", orgLBrJ: "Judicial Branch", orgLGov: "Governor and offices", orgLDep: "Departments and attached entities", orgLInd: "Independent agencies and offices", orgLCorp: "Public corporations", orgLLeg: "Legislative Assembly", orgLJud: "Courts", ocvHitsL: "{n} matches", ocvFull: "Full screen", ocvFullX: "Exit full screen", igRC: "Resident Commissioner", igRCs: "Resident Commissioners", igRCD: "Democratic caucus", igRCR: "Republican caucus", elecKeySenS: "Senate district line", elecKeyHouseS: "House district line", elecKeyDotsS: "Dots: several House districts", elecKeySplitS: "Striped: split between two districts", hxMapTapSen: "Tap a district to see its two senators. Striped districts elected one senator from each party. Pinch or scroll to zoom.", hxMapTapHou: "Tap a municipality to see its district and representative. Striped municipalities are split between districts of different parties. Pinch or scroll to zoom.", "hxZoomHint": "Scroll or pinch to zoom, drag to move. Zoom in to see both municipality and mayor names.", hxDShort: "D{d}", hxOnMap: "See on the map", hxSplitNote: "This municipality is split between more than one House district; it is drawn striped when their representatives belong to different parties.", hxViewAria: "View", hxVHemi: "Chamber", hxVMap: "Map", hxNoMap: "Districts of this term cannot be drawn on today's map.", hxClickHintMy: "Click a circle to see the municipality, its mayor and its legislature.", hxMapHintSen: "Each senatorial district elects two senators. Click a municipality to see its district and senators.", hxMapHintHou: "Each municipality is colored by the party of its representative; zoom in to see names. Click to see its district.", hxAlH: "Elected island-wide ({n})", hxAlNote: "These seats have no district, so they are not drawn on the map.", hxAddedS: "minority", hxHowH: "How this chamber is elected", hxOther: "{c}", myOpen: "Mayors, map and detail", "hxCompo": "Composition", "hxBack": "Back to summary", "hxRole": "Role", "hxSeat": "Seat", "hxPlaces": "Municipalities", "hxMate": "District colleague", "hxNote": "Note", "hxProfile": "Official profile", "hxPop": "2020 Census population", "hxSenD": "Senate district", "hxHouseD": "House district", "hxHits": "{n} matches", "hxFind": "Find a member", "hxFindMu": "Find a municipality or mayor", "hxLabMuni": "Municipality names", "hxLabMayor": "Mayor names", "hxMapHint": "Click a municipality to see its mayor, legislature and legislators. Gold outline: mayor changed since the election.", "hxClickHint": "Click a circle to see the member's details.", "hxFull": "Open the full explanation", "hxLegPanel": "Members map and full roster", "hxEyebrowMy": "Mayors of the 78 municipalities", "hxOpen": "Show names", "hxClose": "Close", "hxEyebrow": "Who holds each seat", "hxHint": "Hover over a circle to see the district and role.", "hxNoNames": "The members of this term are not loaded yet; the circles show the party split only.", "hxAl": "At-large", "hxAdded": "Added minority seat", "hxMyNote": "Hover over a circle to see the municipality.", munisBtn: "How municipalities work", munisTitle: "How municipal government works: mayors and municipal legislatures", mlLbl: "Municipal legislature:", mlN: "{n} members", mlPop: "2020 Census: {p} residents", mlHow: "how it works", mu1h: "Two powers in every municipality", mu1p: "Each of the 78 municipalities has an executive branch, led by the mayor, and a legislative branch, the municipal legislature. Both are elected every four years in the general election, on the municipal ballot, and both are governed by Law 107-2020, the Municipal Code of Puerto Rico, which in 2020 replaced the 1991 Autonomous Municipalities Act.", mu2h: "Size depends on population", mu2p: "The municipal legislature has 16 members if the municipality has 40,000 residents or more, 14 if it has more than 20,000 but fewer than 40,000, and 12 if it has fewer than 20,000. After each decennial census the Secretary of State reviews the size of each legislature.", mu3h: "A seat floor for the opposition", mu3p: "No party can win every seat: parties may nominate only 13, 11 and 9 candidates for legislatures of 16, 14 and 12 members. The remaining three seats go to the two main parties other than the majority. Members are elected by direct vote; the State Elections Commission certifies the winners, and a tie for the last seat is settled by ballot order.", mu4h: "What the legislature approves", mu4p: "It passes ordinances and resolutions (the municipality's local laws), including administrative fines for breaking them; it confirms the officials and board members whose appointments require it and approves the municipality's trust positions; and it oversees the mayor's administration.", mu5h: "The municipal budget", mu5p: "The mayor files the proposed budget resolution with the legislature, which evaluates and approves it with a majority of its total members. If no budget is approved, the previous fiscal year's budget stays in force. The Office of Municipal Management (OGP) reviews budgets.", mu6h: "When a mayor's seat becomes vacant", mu6p: "If a mayor dies, resigns or leaves office, the party that won the seat fills it through a special election among its own members, or certifies a sole candidate if only one files. That happened in Gurabo (2025), Dorado (2025) and Cataño (2026).", muSizeH: "Size of the 78 municipal legislatures", muSizeRow: "{s} members ({r})", muRange16: "40,000+ residents", muRange14: "20,001–39,999", muRange12: "under 20,000", muSizeNote: "About {t} municipal legislators in total. Sizes are computed from the 2020 Census with the thresholds in the law; the Secretary of State's official determination may differ in edge cases.", muNowH: "Mayors by party today", muNote: "Summary for general reference, not legal advice; check the current text of the Municipal Code.", myH: "Mayors", myWord: "municipalities", myOnlyNow: "Mayors are loaded only for the current term (2025–2029).", myHow: "{n} municipalities · elected in Nov. 2024 · changed since: {c}", myChg: "Changes since the election", myAll: "All mayors ({n})", seatsBtn: "How seats are allocated", seatsTitle: "How Senate and House seats are allocated", ocvT: "GOVERNMENT OF PUERTO RICO STRUCTURE", ocvRev: "Revision: JUNE/2021", ocvNotas: "NOTES:", ocvSrc: "Drawn after the Office of Management and Budget chart “Estructura del Gobierno de Puerto Rico” (revision June 2021). Heads, budgets and staff come from other sources.", ocvDebt: "Debt", ocvShare: "Share of total budget", ocvNoBud: "No budget line", ocvEmpS: "see group" },
      es: { ocvHow: "Arrastre para moverse. Use la rueda, pellizque o use + y − para acercarse: mientras más cerca, más muestra cada recuadro. Un clic abre un resumen; doble clic expande el recuadro con todos los detalles.",
        ocvL0: "Vista general", ocvL1: "Como el documento", ocvL2: "Titulares", ocvL3: "Presupuesto y empleados", ocvL4: "Todos los detalles", ocvDetail: "Detalle",
        ocvZin: "Acercar", ocvZout: "Alejar", ocvFit: "Ajustar", ocvRoot: "Gobierno de Puerto Rico", ocvSeeAll: "Ver todos los detalles", ocvPanel: "Panel lateral",
        ocvCenter: "Ver en el diagrama", ocvClose: "Cerrar", ocvParent: "Adscrita a", ocvKids: "Entidades adscritas", ocvBud27: "Presupuesto AF2027", ocvChg: "vs AF2026",
        ocvDbl: "Doble clic: todos los detalles", ocvNew: "novedad", ocvHits: "{n} coincidencias. Pulse Enter para ir a la primera.", ocvAria: "Organigrama interactivo. Las flechas mueven, más y menos acercan o alejan, 0 ajusta, Enter abre un recuadro.",
        ocvMini: "Mapa del diagrama: haga clic para saltar", orgConfS: "El Senado confirma al titular", orgConfSC: "Senado y Cámara confirman al titular", orgConfNote: "Departamentos según el Art. IV, Sec. 5 de la Constitución; otras agencias según su ley orgánica. Las entidades sin marca no requieren confirmación o aún no se han verificado.", jusH: "Jueces ({n})", jusSub: "Jueza presidenta y 8 jueces asociados", jusChief: "Juez Presidente", jusChiefF: "Jueza Presidenta", jusAssoc: "Juez Asociado", jusAssocF: "Jueza Asociada", jusSince: "En el cargo desde el {d} ({t})", jusSinceF: "En el cargo desde el {d} ({t})", jusNom: "Nominado por {g} ({p}) {d}", jusNomF: "Nominada por {g} ({p}) {d}", jusAssocBefore: "a la presidencia; antes, jueza asociada desde el {d} (nominada el {d0}).", jusRet: "Retiro obligatorio a los 70: {d}", jusTen: "{y} {ys} y {m} {ms}", jusY1: "año", jusYn: "años", jusM1: "mes", jusMn: "meses", jusNote: "El gobernador o la gobernadora nomina y el Senado confirma; ocupan el cargo hasta los 70 años. Fuentes:", elecNest: "5 distritos representativos por cada senatorial.", seatsBtnS: "Reparto de escaños", munisBtnS: "Gobierno municipal", vtH: "Votaciones registradas ({n})", vtIntro: "Cómo votó cada senador en las medidas principales del cuatrienio. Elija una para colorear el hemiciclo según el voto; haga clic en un senador para ver todos sus votos.", vtSrc: "Votos tomados de las actas de las sesiones del Senado. Fuentes:", vt_y: "A favor", vt_n: "En contra", vt_a: "Abstenido", vt_x: "No votó", vtOff: "Volver al resumen", vtEyebrow: "Votación final en el Senado", vtDate: "Fecha", vtStatus: "Estado", vtActa: "Acta de la sesión (oficial)", vtHist: "Votos en medidas principales", hbH: "Medidas destacadas de la Cámara ({n})", hbIntro: "Quién presentó cada medida y cómo terminó. La Cámara no publica el voto de cada representante: solo se marcan los votos que la prensa atribuyó por nombre. Elija una medida para ver en el hemiciclo a sus autores y esos votos; haga clic en un representante para ver su historial.", hbAu: "Autoría", hbAdm: "Medida de administración (gobernadora)", hbSen: "Proyecto del Senado", hbRes: "Resultado en la Cámara", hbNoCount: "Conteo no informado", hbNoN: "votos en contra no informados", hbNamed: "Votos atribuidos por nombre en la prensa", hbHist: "Medidas destacadas", hbEyebrow: "Medida destacada de la Cámara", hbDate: "Votación en la Cámara", hbc_au: "Autor/a", hbc_y: "A favor (prensa)", hbc_n: "En contra (prensa)", hbc_ab: "Ausente", hbc_u: "Sin registro individual", hbSrcNote: "Fuentes: noticias y textos oficiales de ley citados en cada medida. Las medidas de administración se atribuyen a la gobernadora.", roleSen: "Cámara alta de la Asamblea Legislativa. Aprueba las leyes junto a la Cámara, da su consejo y consentimiento a los nombramientos del gobernador (secretarios, jueces y otros funcionarios) y juzga los residenciamientos que presenta la Cámara.", roleHou: "Cámara baja de la Asamblea Legislativa. Aprueba las leyes junto al Senado; los proyectos para obtener rentas deben originarse aquí. Inicia los residenciamientos, y su consentimiento también es necesario para nombrar al secretario de Estado y al contralor.", roleMy: "Cada uno de los 78 municipios elige un alcalde cada cuatro años. El alcalde dirige la rama ejecutiva municipal: administra los servicios locales (recogido de basura, vías, policía municipal, manejo de emergencias) y propone el presupuesto municipal, que aprueba la Legislatura Municipal.", sfD: "{n} por distrito", sfA: "{n} por acumulación", sfX: "{n} por minoría", sfHint: "Mostrarlos en el hemiciclo", hxDLegS: "Distritos senatoriales ({n})", hxDLegH: "Distritos representativos ({n})", hxDLegNote: "Color del partido que ganó cada distrito (dos colores cuando los escaños se dividieron). Haga clic en uno para verlo en el mapa.", hxDLegS1: "Distrito senatorial · dos senadores", hxDLegH1: "Distrito representativo", hxDLong: "Distrito {d}", hxDMunis: "Municipios ({n})", ecoEyebrow: "Historia y economía", ecoTitle: "Cronología económica y política de Puerto Rico", ecoSub: "Población, ingresos, deuda, gobernadores, desastres, leyes y ayuda federal desde 1947, en una gráfica interactiva.", ecoOpen: "Abrir gráficas y análisis", ecoClose: "Cerrar ×", orgVList: "Lista", orgVChart: "Diagrama", orgLBrE: "Rama Ejecutiva", orgLBrL: "Rama Legislativa", orgLBrJ: "Rama Judicial", orgLGov: "Gobernador y oficinas", orgLDep: "Departamentos y entidades adscritas", orgLInd: "Agencias y oficinas independientes", orgLCorp: "Corporaciones públicas", orgLLeg: "Asamblea Legislativa", orgLJud: "Tribunales", ocvHitsL: "{n} coincidencias", ocvFull: "Pantalla completa", ocvFullX: "Salir de pantalla completa", igRC: "Comisionado residente", igRCs: "Comisionados residentes", igRCD: "caucus demócrata", igRCR: "caucus republicano", elecKeySenS: "Límite senatorial", elecKeyHouseS: "Límite representativo", elecKeyDotsS: "Puntos: varios distritos", elecKeySplitS: "Rayado: municipio en dos distritos", hxMapTapSen: "Toque un distrito para ver sus dos senadores. Los distritos a rayas eligieron un senador de cada partido. Pellizque o use la rueda para acercar.", hxMapTapHou: "Toque un municipio para ver su distrito y su representante. Los municipios a rayas están divididos entre distritos de partidos distintos. Pellizque o use la rueda para acercar.", "hxZoomHint": "Use la rueda o pellizque para acercar y arrastre para moverse. Al acercarse se ven el municipio y el alcalde.", hxDShort: "D{d}", hxOnMap: "Ver en el mapa", hxSplitNote: "Este municipio está dividido entre más de un distrito representativo; aparece a rayas cuando sus representantes son de partidos distintos.", hxViewAria: "Vista", hxVHemi: "Hemiciclo", hxVMap: "Mapa", hxNoMap: "Los distritos de este cuatrienio no se pueden dibujar sobre el mapa actual.", hxClickHintMy: "Haga clic en un círculo para ver el municipio, su alcalde y su legislatura.", hxMapHintSen: "Cada distrito senatorial elige dos senadores. Haga clic en un municipio para ver su distrito y sus senadores.", hxMapHintHou: "Cada municipio tiene el color del partido de su representante; acérquese para ver los nombres. Haga clic para ver su distrito.", hxAlH: "Electos por acumulación ({n})", hxAlNote: "Estos escaños no tienen distrito, por eso no aparecen en el mapa.", hxAddedS: "minoría", hxHowH: "Cómo se elige este cuerpo", hxOther: "{c}", myOpen: "Alcaldes, mapa y detalle", "hxCompo": "Composición", "hxBack": "Volver al resumen", "hxRole": "Cargo", "hxSeat": "Escaño", "hxPlaces": "Municipios", "hxMate": "Compañero de distrito", "hxNote": "Nota", "hxProfile": "Perfil oficial", "hxPop": "Población (Censo 2020)", "hxSenD": "Distrito senatorial", "hxHouseD": "Distrito representativo", "hxHits": "{n} coincidencias", "hxFind": "Buscar integrante", "hxFindMu": "Buscar municipio o alcalde", "hxLabMuni": "Nombres de municipios", "hxLabMayor": "Nombres de alcaldes", "hxMapHint": "Haga clic en un municipio para ver su alcalde, su legislatura y sus legisladores. Borde dorado: cambió de alcalde desde la elección.", "hxClickHint": "Haga clic en un círculo para ver los datos del integrante.", "hxFull": "Abrir la explicación completa", "hxLegPanel": "Mapa de integrantes y lista completa", "hxEyebrowMy": "Alcaldes de los 78 municipios", "hxOpen": "Ver nombres", "hxClose": "Cerrar", "hxEyebrow": "Quién ocupa cada escaño", "hxHint": "Pase el cursor por un círculo para ver el distrito y el cargo.", "hxNoNames": "Los integrantes de este cuatrienio aún no están cargados; los círculos muestran solo el reparto por partido.", "hxAl": "Por acumulación", "hxAdded": "Escaño añadido por minoría", "hxMyNote": "Pase el cursor por un círculo para ver el municipio.", munisBtn: "Cómo funcionan los municipios", munisTitle: "Cómo funciona el gobierno municipal: alcaldes y legislaturas municipales", mlLbl: "Legislatura municipal:", mlN: "{n} miembros", mlPop: "Censo 2020: {p} habitantes", mlHow: "cómo funciona", mu1h: "Dos poderes en cada municipio", mu1p: "Cada uno de los 78 municipios tiene un poder ejecutivo, que dirige el alcalde, y un poder legislativo, la legislatura municipal. Ambos se eligen cada cuatro años en las elecciones generales, en la papeleta municipal, y se rigen por la Ley 107-2020, el Código Municipal de Puerto Rico, que en 2020 sustituyó la Ley de Municipios Autónomos de 1991.", mu2h: "El tamaño depende de la población", mu2p: "La legislatura municipal tiene 16 miembros si el municipio tiene 40,000 habitantes o más; 14 si tiene más de 20,000 pero menos de 40,000; y 12 si tiene menos de 20,000. Después de cada censo decenal el Secretario de Estado revisa el tamaño de cada legislatura.", mu3h: "Un mínimo de escaños para la oposición", mu3p: "Ningún partido puede ganar todos los escaños: los partidos solo pueden nominar 13, 11 y 9 candidatos para legislaturas de 16, 14 y 12 miembros. Los tres escaños restantes van a los dos partidos principales distintos al de mayoría. Se eligen por voto directo; la Comisión Estatal de Elecciones certifica a los ganadores, y un empate en el último escaño se resuelve por el orden en la papeleta.", mu4h: "Qué aprueba la legislatura", mu4p: "Aprueba ordenanzas y resoluciones (las leyes locales del municipio), incluidas multas administrativas por violarlas; confirma a los funcionarios y miembros de juntas cuyos nombramientos lo requieren y aprueba los puestos de confianza del municipio; y fiscaliza la administración del alcalde.", mu5h: "El presupuesto municipal", mu5p: "El alcalde radica el proyecto de resolución del presupuesto en la legislatura, que lo evalúa y lo aprueba con la mayoría del total de sus miembros. Si no se aprueba un presupuesto, rige el del año fiscal anterior. La Oficina de Gerencia Municipal (OGP) revisa los presupuestos.", mu6h: "Cuando queda vacante una alcaldía", mu6p: "Si un alcalde muere, renuncia o deja el cargo, el partido que ganó el puesto lo llena mediante una elección especial entre sus afiliados, o certifica a un candidato único si solo uno se presenta. Así ocurrió en Gurabo (2025), Dorado (2025) y Cataño (2026).", muSizeH: "Tamaño de las 78 legislaturas municipales", muSizeRow: "{s} miembros ({r})", muRange16: "40,000 habitantes o más", muRange14: "20,001 a 39,999", muRange12: "menos de 20,000", muSizeNote: "Unos {t} legisladores municipales en total. Los tamaños se calculan con el Censo 2020 y los umbrales de la ley; la determinación oficial del Secretario de Estado puede diferir en casos límite.", muNowH: "Alcaldes por partido hoy", muNote: "Resumen de referencia general, no asesoría legal; consulte el texto vigente del Código Municipal.", myH: "Alcaldías", myWord: "municipios", myOnlyNow: "Los alcaldes solo están cargados para el cuatrienio actual (2025–2029).", myHow: "{n} municipios · electos en nov. 2024 · cambios desde entonces: {c}", myChg: "Cambios desde la elección", myAll: "Todos los alcaldes ({n})", seatsBtn: "Cómo se reparten los escaños", seatsTitle: "Cómo se reparten los escaños del Senado y la Cámara", ocvT: "ESTRUCTURA DEL GOBIERNO DE PUERTO RICO", ocvRev: "Revisión: JUNIO/2021", ocvNotas: "NOTAS:", ocvSrc: "Dibujado a partir del organigrama «Estructura del Gobierno de Puerto Rico» de la Oficina de Gerencia y Presupuesto (revisión de junio de 2021). Titulares, presupuestos y empleados provienen de otras fuentes.", ocvDebt: "Deuda", ocvShare: "Parte del presupuesto total", ocvNoBud: "Sin partida de presupuesto", ocvEmpS: "ver grupo" }
    };
    Object.keys(add.en).forEach(function (k) { UI.en[k] = add.en[k]; UI.es[k] = add.es[k]; });
    UI.en.orgHow = add.en.ocvHow; UI.es.orgHow = add.es.ocvHow;
  })();
  var OV = { k: 0, x: 0, y: 0, init: false, sel: null, exp: null, lv: -1, hits: [] };
  var OCW = 220, OCH = 132, OGX = 18, OGY = 18, OPAD = 26, OHEAD = 50, ORGL = null;
  var OLV = [0, 0.9, 1.6, 2.6], OKMAX = 8;
  var OS = 4;
  function orgLayout() {
    if (ORGL) return ORGL;
    var G = D.org.geo, pos = {}, kids = {};
    D.org.nodes.forEach(function (n) { if (n.par) (kids[n.par] = kids[n.par] || []).push(n); });
    Object.keys(G.pos).forEach(function (id) { var a = G.pos[id]; pos[id] = { x: a[0] * OS, y: a[1] * OS, w: a[2] * OS, h: a[3] * OS, thick: a[4] >= .9, ro: !!a[5], fs: a[6] * OS, b: !!a[7] }; });
    ORGL = { pos: pos, W: G.W * OS, H: G.H * OS, x0: 0, kids: kids, links: [] };
    return ORGL;
  }
  function olevel(k) { var i = 0; while (i < OLV.length && k >= OLV[i]) i++; return i; }
  function onodeHTML(n, p, mx) {
    var h = n.head, b = n.bud, es = lang === "es", s;
    s = '<div class="onode c-' + n.cat + (p.ro ? ' ro' : '') + (p.thick ? ' thick' : '') + (p.b ? ' b' : '') + '" role="button" tabindex="-1" data-on="' + n.id + '" data-s="' + esc(fold(n.es + " " + n.en + " " + (h ? h.name : ""))) + '" style="left:' + p.x + 'px;top:' + p.y + 'px;width:' + p.w + 'px;height:' + p.h + 'px;--fs:' + p.fs.toFixed(1) + 'px" aria-label="' + esc(oname(n) + (h ? ", " + h.name : "")) + '">';
    if (n.notes.length) s += '<span class="fn">' + n.notes.join(",") + '</span>';
    s += '<div class="on">' + esc(oname(n)) + '</div>';
    if (h) s += '<div class="oh">' + esc(h.name) + (h.chg ? '<i class="onew">' + esc(tt("ocvNew")) + '</i>' : '') + '</div><div class="orl d3">' + esc(es ? h.role_es : h.role_en) + (h.since_en ? ' · ' + esc(es ? h.since_es : h.since_en) : '') + '</div>';
    if (ORG.bud) {
      if (b && !b.shared) s += '<div class="tb">' + money(b.c[2]) + '<i><b style="width:' + Math.max(2, Math.round(Math.sqrt(b.c[2] / mx) * 100)) + '%"></b></i></div>';
      else s += '<div class="tb">' + esc(b ? tt("orgShared") : tt("orgNoBud")) + '</div>';
    }
    if (ORG.debt && n.debt) n.debt.forEach(function (d) { if (d.m != null) s += '<div class="td">' + esc(es ? d.sh_es : d.sh_en) + ' ' + money(d.m * 1000) + '</div>'; });
    if (b) s += '<div class="okv d3"><span>' + esc(tt("ocvBud27")) + '</span><b>' + (b.shared ? esc(tt("orgShared")) : money(b.c[2]) + ' <em class="' + (b.c[2] >= b.c[1] ? 'up' : 'dn') + '">' + pctTxt(b.c[2], b.c[1]) + '</em>') + '</b></div>';
    if (n.emp) s += '<div class="okv d3"><span>' + esc(tt("orgEmpH")) + '</span><b>' + fmtN(n.emp.n) + '</b></div>';
    if (b && !b.shared && b.c[2] > 0) {
      var g = b.g[2], f = b.f[2], o = Math.max(0, b.c[2] - g - f), t = Math.max(1, g + f + o);
      s += '<div class="osb d4"><i class="g" style="flex:' + g / t + '"></i><i class="f" style="flex:' + f / t + '"></i><i class="o" style="flex:' + o / t + '"></i></div>';
      s += '<div class="osl d4"><span><i class="g"></i>' + esc(tt("orgBudGF")) + ' ' + money(g) + '</span><span><i class="f"></i>' + esc(tt("orgBudFed")) + ' ' + money(f) + '</span></div>';
    }
    if (!ORG.debt && n.debt) n.debt.forEach(function (d) { if (d.m != null) s += '<div class="okv d4 dt"><span>' + esc(es ? d.sh_es : d.sh_en) + '</span><b>' + money(d.m * 1000) + '</b></div>'; });
    if (h && h.note_en) s += '<div class="onote d4">' + esc(es ? h.note_es : h.note_en) + '</div>';
    return s + '<div class="ohint d4">' + esc(tt("ocvDbl")) + '</div></div>';
  }
  function orgCanvas() {
    var L = orgLayout(), G = D.org.geo, N = D.org.nodes, mx = 1, s = "", O = D.org;
    N.forEach(function (n) { if (n.bud && !n.bud.shared && n.bud.c[2] > mx) mx = n.bud.c[2]; });
    s += '<div class="ocv" id="ocv" tabindex="0" role="application" aria-label="' + esc(tt("ocvAria")) + '"><div class="ocw" id="ocw" style="width:' + L.W + 'px;height:' + L.H + 'px">';
    s += '<div class="opage" style="width:' + L.W + 'px;height:' + L.H + 'px"></div>';
    s += '<svg class="olinks" width="' + L.W + '" height="' + L.H + '" viewBox="0 0 ' + G.W + ' ' + G.H + '" aria-hidden="true">' + G.segs.map(function (g) {
      var pts = []; for (var i = 2; i < g.length; i += 2) pts.push(g[i] + "," + g[i + 1]);
      return '<' + (g[1] ? 'polygon' : 'polyline') + ' points="' + pts.join(" ") + '"' + (g[0] >= 1 ? ' class="th"' : '') + '/>';
    }).join("") + '</svg>';
    s += '<p class="osrc" style="left:' + 18 * OS + 'px;top:' + 20 * OS + 'px;width:' + 330 * OS + 'px;font-size:' + 5.6 * OS + 'px">' + esc(tt("ocvSrc")) + '</p>';
    G.heads.forEach(function (hd) { var t = lang === "es" && hd.k !== "ocvRev" ? hd.t : tt(hd.k); if (hd.k !== "ocvRev" && hd.k !== "ocvT") t = t.toUpperCase(); if (hd.k === "ocvT") t = tt("ocvT"); s += '<div class="ohd" style="left:' + hd.cx * OS + 'px;top:' + hd.y * OS + 'px;font-size:' + hd.s * OS + 'px">' + esc(t) + '</div>'; });
    if (G.banner) { var bn = G.banner; s += '<div class="obanner" style="left:' + bn[0] * OS + 'px;top:' + bn[1] * OS + 'px;width:' + bn[2] * OS + 'px;height:' + bn[3] * OS + 'px;font-size:' + bn[4] * OS + 'px">' + esc(tt("orgCorp").toUpperCase()) + '</div>'; }
    var nt = G.notes;
    s += '<div class="onotes" style="left:' + nt[0] * OS + 'px;top:' + nt[1] * OS + 'px;width:' + nt[2] * OS + 'px;font-size:' + 5.3 * OS + 'px"><b>' + esc(tt("ocvNotas")) + '</b><ol>' + Object.keys(O.notes).sort(function (a, b) { return a - b; }).map(function (k) { return '<li value="' + k + '">' + esc(O.notes[k][lang === "es" ? "es" : "en"]) + '</li>'; }).join("") + '</ol></div>';
    s += N.filter(function (n) { return L.pos[n.id]; }).map(function (n) { return onodeHTML(n, L.pos[n.id], mx); }).join("");
    s += '</div>';
    s += '<div class="octl"><button class="btn" type="button" data-oz="-1" title="' + esc(tt("ocvZout")) + '" aria-label="' + esc(tt("ocvZout")) + '">&minus;</button><div class="olvl" aria-live="polite"><span>' + esc(tt("ocvDetail")) + '</span><div class="dots"><i></i><i></i><i></i><i></i></div><b id="olvlname"></b></div><button class="btn" type="button" data-oz="1" title="' + esc(tt("ocvZin")) + '" aria-label="' + esc(tt("ocvZin")) + '">+</button><button class="btn txt" type="button" data-ofit>' + esc(tt("ocvFit")) + '</button><button class="btn txt ofullb" type="button" data-ofull aria-pressed="' + !!OV.full + '">' + esc(tt(OV.full ? "ocvFullX" : "ocvFull")) + '</button></div>';
    s += '<p class="ohint2' + (OV.used ? ' gone' : '') + '">' + esc(tt("ocvHow")) + '</p>';
    var mw = 150, ms = mw / L.W, mh = Math.round(L.H * ms);
    s += '<div class="omini" id="omini" style="width:' + mw + 'px;height:' + mh + 'px" title="' + esc(tt("ocvMini")) + '">' + N.filter(function (n) { return L.pos[n.id]; }).map(function (n) { var p = L.pos[n.id]; return '<i class="c-' + n.cat + '" style="left:' + (p.x * ms).toFixed(1) + 'px;top:' + (p.y * ms).toFixed(1) + 'px;width:' + Math.max(1.5, p.w * ms).toFixed(1) + 'px;height:' + Math.max(1.5, p.h * ms).toFixed(1) + 'px"></i>'; }).join("") + '<b id="ominiv"></b></div>';
    return s + '</div>';
  }
  function ovEls() { return { vp: document.getElementById("ocv"), w: document.getElementById("ocw") }; }
  function ovKmin() { var e = ovEls(), L = orgLayout(); if (!e.vp) return .1; return Math.min(e.vp.clientWidth / (L.W + 40), e.vp.clientHeight / (L.H + 40)) * .98; }
  function ovClamp() {
    var e = ovEls(), L = orgLayout(), vw = e.vp.clientWidth, vh = e.vp.clientHeight, k = OV.k;
    OV.x = Math.min(vw * .6 - L.x0 * k, Math.max(vw * .4 - L.W * k, OV.x));
    OV.y = Math.min(vh * .6, Math.max(vh * .4 - L.H * k, OV.y));
  }
  function ovApply() {
    var e = ovEls(); if (!e.vp) return;
    ovClamp();
    e.w.style.transform = "translate(" + OV.x.toFixed(2) + "px," + OV.y.toFixed(2) + "px) scale(" + OV.k.toFixed(4) + ")";
    e.w.style.setProperty("--hair", Math.max(.96, 1 / OV.k).toFixed(3) + "px"); e.w.style.setProperty("--thick", Math.max(4.8, 2 / OV.k).toFixed(3) + "px"); e.w.style.setProperty("--sw", Math.max(.24, 1 / (OS * OV.k)).toFixed(3)); e.w.style.setProperty("--sw2", Math.max(1.5, 2 / (OS * OV.k)).toFixed(3));
    var lv = olevel(OV.k);
    if (lv !== OV.lv || !e.w.classList.contains("lv" + lv)) {
      OV.lv = lv; e.w.className = "ocw lv" + lv;
      Array.prototype.forEach.call(e.vp.querySelectorAll(".olvl .dots i"), function (d, i) { d.classList.toggle("on", i < lv); });
      var nm = document.getElementById("olvlname"); if (nm) nm.textContent = tt("ocvL" + lv);
    }
    var L = orgLayout(), mv = document.getElementById("ominiv");
    if (mv) { var ms = 150 / (L.W - L.x0); mv.style.left = ((-OV.x / OV.k - L.x0) * ms).toFixed(1) + "px"; mv.style.top = (-OV.y / OV.k * ms).toFixed(1) + "px"; mv.style.width = (e.vp.clientWidth / OV.k * ms).toFixed(1) + "px"; mv.style.height = (e.vp.clientHeight / OV.k * ms).toFixed(1) + "px"; }
    ovPopPos();
  }
  function ovZoomAt(f, cx, cy) { var k2 = Math.max(ovKmin(), Math.min(OKMAX, OV.k * f)), r = k2 / OV.k; OV.x = cx - (cx - OV.x) * r; OV.y = cy - (cy - OV.y) * r; OV.k = k2; ovApply(); }
  var ovAnim = 0;
  function ovFly(x, y, k, ms) {
    var a = { x: OV.x, y: OV.y, k: OV.k }, t0 = performance.now(), d = ms == null ? 420 : ms, id = ++ovAnim;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) d = 0;
    (function step(t) {
      if (id !== ovAnim) return;
      var u = d ? Math.min(1, (t - t0) / d) : 1, e = 1 - Math.pow(1 - u, 3), lk = Math.log(a.k) + (Math.log(k) - Math.log(a.k)) * e;
      OV.k = Math.exp(lk); OV.x = a.x + (x - a.x) * e; OV.y = a.y + (y - a.y) * e; ovApply();
      if (u < 1) requestAnimationFrame(step);
    })(t0);
  }
  function ovFit(anim) {
    var e = ovEls(), L = orgLayout(), vw = e.vp.clientWidth, vh = e.vp.clientHeight, k = ovKmin();
    var x = (vw - (L.W - L.x0) * k) / 2 - L.x0 * k, y = (vh - L.H * k) / 2;
    if (anim) ovFly(x, y, k); else { OV.k = k; OV.x = x; OV.y = y; ovApply(); }
  }
  function ovHome() {
    var e = ovEls(), L = orgLayout(), k = ovKmin();
    if (k < .3) { var g = L.pos.gob, vw = e.vp.clientWidth; k = Math.max(k, vw < 620 ? .42 : Math.min(.6, vw / 2600)); OV.k = k; OV.x = vw / 2 - (g.x + g.w / 2) * k; OV.y = 70 - g.y * k; ovApply(); return; }
    ovFit(false);
  }
  function ovCenterOn(id, k) {
    var e = ovEls(), p = orgLayout().pos[id]; if (!p) return;
    var kk = k || Math.max(OV.k, 1.5);
    ovFly(e.vp.clientWidth / 2 - (p.x + p.w / 2) * kk, e.vp.clientHeight / 2 - (p.y + p.h / 2) * kk, kk);
  }
  function ovRect(id) { var p = orgLayout().pos[id]; return { x: p.x * OV.k + OV.x, y: p.y * OV.k + OV.y, w: p.w * OV.k, h: p.h * OV.k }; }
  function ovPopPos() {
    var pop = document.getElementById("opop"), e = ovEls(); if (!pop || !OV.sel || !e.vp) return;
    var r = ovRect(OV.sel), vw = e.vp.clientWidth, vh = e.vp.clientHeight, pw = pop.offsetWidth, ph = pop.offsetHeight, x, y;
    if (r.x + r.w + 14 + pw < vw - 8) x = r.x + r.w + 14; else if (r.x - 14 - pw > 8) x = r.x - 14 - pw; else x = Math.min(vw - pw - 12, Math.max(12, r.x + r.w / 2 - pw / 2));
    y = Math.min(vh - ph - 12, Math.max(12, r.y + r.h / 2 - ph / 2));
    if (x > r.x - pw && x < r.x + r.w && y < r.y + r.h && y + ph > r.y) y = r.y + r.h + 12 + ph < vh ? r.y + r.h + 12 : Math.max(12, r.y - ph - 12);
    pop.style.left = Math.round(x) + "px"; pop.style.top = Math.round(y) + "px";
  }
  function ovRelIds(id) { var n = orgNodes()[id], out = []; if (n && n.par) out.push(n.par); (orgLayout().kids[id] || []).forEach(function (k) { out.push(k.id); }); return out; }
  function ovMark() {
    var e = ovEls(); if (!e.vp) return;
    var rel = OV.sel ? ovRelIds(OV.sel) : [];
    Array.prototype.forEach.call(e.vp.querySelectorAll(".onode"), function (b) { b.classList.toggle("sel", b.dataset.on === OV.sel); b.classList.toggle("rel", rel.indexOf(b.dataset.on) >= 0); });
    var L = orgLayout();
    Array.prototype.forEach.call(e.vp.querySelectorAll(".olinks path"), function (p) { var l = L.links[+p.dataset.li]; p.classList.toggle("hl", !!(OV.sel && l.a && (l.a === OV.sel || l.b === OV.sel))); });
  }
  function ovSelect(id) {
    OV.sel = id; ovMark();
    var e = ovEls(), old = document.getElementById("opop"); if (old) old.remove();
    if (!id) return;
    var n = orgNodes()[id], h = n.head, b = n.bud, es = lang === "es", s = '<div class="opop" id="opop" role="dialog" aria-label="' + esc(oname(n)) + '"><button class="opx" type="button" data-ocv="unsel" aria-label="' + esc(tt("ocvClose")) + '">&times;</button>';
    s += '<p class="eyebrow">' + esc(tt("orgType_" + n.blk)) + '</p><h4>' + esc(oname(n)) + '</h4>';
    if (h) s += '<div class="ophd"><b>' + esc(h.name) + '</b><small>' + esc(es ? h.role_es : h.role_en) + (h.since_en ? ' · ' + esc(es ? h.since_es : h.since_en) : '') + '</small></div>';
    var dl = "";
    if (b) dl += '<dt>' + esc(tt("ocvBud27")) + '</dt><dd>' + (b.shared ? esc(tt("orgShared")) : money(b.c[2])) + '</dd>' + (b.shared ? '' : '<dt>' + esc(tt("ocvChg")) + '</dt><dd>' + pctTxt(b.c[2], b.c[1]) + '</dd>');
    if (n.emp) dl += '<dt>' + esc(tt("orgEmpH")) + '</dt><dd>' + fmtN(n.emp.n) + '</dd>';
    if (n.debt) n.debt.forEach(function (d) { if (d.m != null) dl += '<dt>' + esc(es ? d.sh_es : d.sh_en) + '</dt><dd>' + money(d.m * 1000) + '</dd>'; });
    var ks = orgLayout().kids[id] || []; if (ks.length) dl += '<dt>' + esc(tt("ocvKids")) + '</dt><dd>' + ks.length + '</dd>';
    if (dl) s += '<dl>' + dl + '</dl>';
    s += '<div class="opb"><button class="btn pri" type="button" data-ocv="expand">' + esc(tt("ocvSeeAll")) + ' &#10530;</button><button class="btn" type="button" data-ocv="panel">' + esc(tt("ocvPanel")) + '</button></div></div>';
    e.vp.insertAdjacentHTML("beforeend", s); ovPopPos();
  }
  function ovExpand(id, noAnim) {
    var e = ovEls(); if (!e.vp) return;
    var old = document.getElementById("oxp"); if (old) old.remove();
    OV.exp = id; if (!id) { e.vp.focus({ preventScroll: true }); return; }
    if (OV.sel !== id) ovSelect(id);
    var pop = document.getElementById("opop"); if (pop) pop.remove();
    var n = orgNodes()[id];
    var s = '<div class="oxp c-' + n.cat + ' pre" id="oxp" role="dialog" aria-modal="false" aria-label="' + esc(oname(n)) + '">' + oxInner(id, "chart") + '</div>';
    e.vp.insertAdjacentHTML("beforeend", s);
    var ox = document.getElementById("oxp");
    if (noAnim) { ox.classList.remove("pre"); }
    else {
      var r = ovRect(id), fw = ox.offsetWidth, fh = ox.offsetHeight;
      ox.style.transform = "translate(" + (r.x - 10) + "px," + (r.y - 10) + "px) scale(" + Math.max(.02, r.w / fw) + "," + Math.max(.02, r.h / fh) + ")";
      ox.getBoundingClientRect();
      ox.classList.add("anim"); ox.style.transform = "none";
      requestAnimationFrame(function () { ox.classList.remove("pre"); });
    }
    var cl = ox.querySelector('[data-ocv="close"]'); if (cl) cl.focus({ preventScroll: true });
  }
  function ovTap(id) {
    var now = Date.now();
    if (id && OV.lastTap && OV.lastTap.id === id && now - OV.lastTap.t < 360) { OV.lastTap = null; ovExpand(id); return; }
    OV.lastTap = { id: id, t: now };
    var e0 = ovEls(); if (id && e0.vp && e0.vp.clientWidth < 620) { ovExpand(id); return; }
    ovSelect(id);
  }
  function orgMount() {
    var e = ovEls(); if (!e.vp) return;
    var vp = e.vp, ptrs = {}, st = null, L = orgLayout();
    if (!OV.init) { ovHome(); OV.init = true; } else ovApply();
    if (OV.full) { vp.classList.add("full"); document.documentElement.classList.add("hx-lock"); }
    OV.lv = -1; ovApply();
    if (OV.sel && orgNodes()[OV.sel]) ovSelect(OV.sel); else OV.sel = null;
    if (OV.exp && orgNodes()[OV.exp]) ovExpand(OV.exp, true);
    function inUI(t) { return t.closest(".octl,.opop,.oxp,.omini"); }
    vp.addEventListener("pointerdown", function (ev) {
      if (inUI(ev.target) || (ev.pointerType === "mouse" && ev.button !== 0)) return;
      ovAnim++; ovUsed();
      ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      try { vp.setPointerCapture(ev.pointerId); } catch (x) {}
      var ids = Object.keys(ptrs);
      if (ids.length === 1) { var nd = ev.target.closest(".onode"); st = { x: ev.clientX, y: ev.clientY, ox: OV.x, oy: OV.y, moved: false, node: nd ? nd.dataset.on : null }; }
      else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; st = { pinch: true, d: Math.hypot(a.x - b.x, a.y - b.y), k: OV.k, moved: true }; }
    });
    vp.addEventListener("pointermove", function (ev) {
      if (!ptrs[ev.pointerId] || !st) return;
      ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(ptrs), rc = vp.getBoundingClientRect();
      if (st.pinch && ids.length >= 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        ovZoomAt((st.k * d / st.d) / OV.k, (a.x + b.x) / 2 - rc.left, (a.y + b.y) / 2 - rc.top); return;
      }
      if (st.pinch) return;
      var dx = ev.clientX - st.x, dy = ev.clientY - st.y;
      if (!st.moved && Math.abs(dx) + Math.abs(dy) > 5) { st.moved = true; vp.classList.add("drag"); }
      if (st.moved) { OV.x = st.ox + dx; OV.y = st.oy + dy; ovApply(); }
    });
    function up(ev) {
      if (!ptrs[ev.pointerId]) return;
      delete ptrs[ev.pointerId];
      vp.classList.remove("drag");
      if (st && !st.moved && !st.pinch && ev.type === "pointerup") ovTap(st.node);
      if (!Object.keys(ptrs).length) st = null;
      else if (st && st.pinch) { var r = ptrs[Object.keys(ptrs)[0]]; st = { x: r.x, y: r.y, ox: OV.x, oy: OV.y, moved: true }; }
    }
    vp.addEventListener("pointerup", up); vp.addEventListener("pointercancel", up);
    vp.addEventListener("wheel", function (ev) {
      if (inUI(ev.target) && ev.target.closest(".oxp,.opop")) return;
      ev.preventDefault(); ovAnim++; ovUsed();
      var rc = vp.getBoundingClientRect(), dy = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1);
      ovZoomAt(Math.exp(-dy * (ev.ctrlKey ? .01 : .0016)), ev.clientX - rc.left, ev.clientY - rc.top);
    }, { passive: false });
    vp.addEventListener("click", function (ev) {
      var z = ev.target.closest("[data-oz]"); if (z) { ovAnim++; var f = +z.dataset.oz > 0 ? 1.6 : 1 / 1.6, kk = Math.max(ovKmin(), Math.min(OKMAX, OV.k * f)), cx = vp.clientWidth / 2, cy = vp.clientHeight / 2, r = kk / OV.k; ovFly(cx - (cx - OV.x) * r, cy - (cy - OV.y) * r, kk, 260); return; }
      if (ev.target.closest("[data-ofit]")) { ovFit(true); return; }
      if (ev.target.closest("[data-ofull]")) { ovFull(!OV.full); return; }
      var o = ev.target.closest("[data-oxo]"); if (o) { ovExpand(o.dataset.oxo, true); return; }
      var c = ev.target.closest("[data-ocv]"); if (!c) return;
      var act = c.dataset.ocv;
      if (act === "unsel") { ovSelect(null); vp.focus({ preventScroll: true }); }
      else if (act === "expand") ovExpand(OV.sel);
      else if (act === "panel") select("org", OV.sel);
      else if (act === "close") ovExpand(null);
      else if (act === "center") { var id = OV.exp; ovExpand(null); ovSelect(id); ovCenterOn(id, Math.max(OV.k, 2.4)); }
    });
    var mini = document.getElementById("omini");
    if (mini) {
      var mdrag = false;
      function jump(ev) { var rc = mini.getBoundingClientRect(), ms = 150 / (L.W - L.x0), wx = (ev.clientX - rc.left) / ms + L.x0, wy = (ev.clientY - rc.top) / ms; OV.x = vp.clientWidth / 2 - wx * OV.k; OV.y = vp.clientHeight / 2 - wy * OV.k; ovApply(); }
      mini.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); mdrag = true; ovAnim++; try { mini.setPointerCapture(ev.pointerId); } catch (x) {} jump(ev); });
      mini.addEventListener("pointermove", function (ev) { if (mdrag) jump(ev); });
      mini.addEventListener("pointerup", function () { mdrag = false; });
    }
    vp.addEventListener("keydown", function (ev) {
      if (ev.target.closest(".oxp,.opop") && ev.key !== "Escape") return;
      var nd = ev.target.closest && ev.target.closest(".onode"), cx = vp.clientWidth / 2, cy = vp.clientHeight / 2, k = ev.key;
      if (k === "Escape" && OV.full && !OV.exp && !OV.sel) { ev.preventDefault(); ovFull(false); return; }
      if (k === "Escape") { if (OV.exp) { var id = OV.exp; ovExpand(null); var b = vp.querySelector('[data-on="' + id + '"]'); if (b) b.focus({ preventScroll: true }); } else if (OV.sel) ovSelect(null); else return; ev.preventDefault(); return; }
      if (nd && (k === "Enter" || k === " ")) { ev.preventDefault(); if (OV.sel === nd.dataset.on) ovExpand(nd.dataset.on); else ovSelect(nd.dataset.on); return; }
      if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") { if (nd) return; ev.preventDefault(); ovAnim++; OV.x += k === "ArrowLeft" ? 70 : k === "ArrowRight" ? -70 : 0; OV.y += k === "ArrowUp" ? 70 : k === "ArrowDown" ? -70 : 0; ovApply(); return; }
      if (k === "+" || k === "=") { ev.preventDefault(); ovZoomAt(1.4, cx, cy); return; }
      if (k === "-" || k === "_") { ev.preventDefault(); ovZoomAt(1 / 1.4, cx, cy); return; }
      if (k === "0") { ev.preventDefault(); ovFit(true); return; }
      if (k === "Tab" && !nd && !ev.shiftKey && ev.target === vp) { var first = vp.querySelector(".onode:not(.dim)"); if (first) { ev.preventDefault(); first.focus({ preventScroll: true }); ovKeep(first.dataset.on); } }
    });
    // keyboard focus moves across boxes in reading order; keep the focused box in view
    Array.prototype.forEach.call(vp.querySelectorAll(".onode"), function (b) { b.tabIndex = 0; });
    vp.addEventListener("focusin", function (ev) { var nd = ev.target.closest && ev.target.closest(".onode"); if (nd && !st && nd.matches(":focus-visible")) ovKeep(nd.dataset.on); });
    var q = document.getElementById("orgq");
    if (q) q.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && OV.hits.length) { ev.preventDefault(); ovSelect(OV.hits[0]); ovCenterOn(OV.hits[0], Math.max(OV.k, 1.6)); } });
    if (!vp.dataset.ro && window.ResizeObserver) { vp.dataset.ro = 1; new ResizeObserver(function () { ovApply(); }).observe(vp); }
  }
  function ovFull(on) {
    var e = ovEls(); if (!e.vp) return;
    var c = { x: (e.vp.clientWidth / 2 - OV.x) / OV.k, y: (e.vp.clientHeight / 2 - OV.y) / OV.k };
    OV.full = on; e.vp.classList.toggle("full", on); document.documentElement.classList.toggle("hx-lock", on);
    var b = e.vp.querySelector("[data-ofull]"); if (b) { b.setAttribute("aria-pressed", String(on)); b.textContent = tt(on ? "ocvFullX" : "ocvFull"); }
    OV.x = e.vp.clientWidth / 2 - c.x * OV.k; OV.y = e.vp.clientHeight / 2 - c.y * OV.k; ovApply();
    e.vp.focus({ preventScroll: true });
    if (!on) e.vp.scrollIntoView({ block: "nearest" });
  }
  function ovUsed() { if (OV.used) return; OV.used = true; var t = document.querySelector("#ocv .ohint2"); if (t) setTimeout(function () { t.classList.add("gone"); }, 2500); }
  function ovKeep(id) {
    var e = ovEls(), r = ovRect(id), vw = e.vp.clientWidth, vh = e.vp.clientHeight;
    if (r.x < 10 || r.y < 10 || r.x + r.w > vw - 10 || r.y + r.h > vh - 10) ovCenterOn(id, OV.k);
  }
  // Cifras de presupuesto: cada una abre el PDF oficial de la OGP (copia exacta en R2) en su página, con
  // la fila y el número marcados. Ubicación: scripts/ogp_ubicaciones.py → data/fuentes/ogp-ubicaciones.json.
  // Si una cifra no está ubicada se abre el documento sin página (nunca se adivina). Los cálculos
  // (parte del total, cambio, otros fondos) abren una nota con la fórmula y el enlace de cada parte.
  Object.assign(UI.es, { ogpPg: "Ver en el PDF oficial de la OGP (página {p})", ogpDoc: "Ver el PDF oficial de la OGP", ogpNo: "Esta entidad no tiene fila en este informe de la OGP (cifra cero). Ver el PDF oficial",
    ogpT_c: "OGP: presupuesto aprobado AF2027, consolidado por agencia", ogpT_g: "OGP: presupuesto aprobado AF2027, Fondo General por agencia", ogpT_f: "OGP: presupuesto aprobado AF2027, fondos federales por agencia",
    calcTip: "Cómo se calcula", calcShare: "Parte del presupuesto total = presupuesto de la entidad ÷ presupuesto total del gobierno (AF2027).", calcChg: "Cambio = AF2027 ÷ AF2026 − 1.", calcOth: "Otros fondos = presupuesto total − Fondo General − fondos federales ({y}). Es un cálculo: la OGP no lo publica aparte.",
    calcEnt: "Esta entidad", calcTot: "Todo el gobierno (agencias del plan fiscal)", calcAll: "Total", debtSrcT: "Ver el documento en el repertorio de fuentes" });
  Object.assign(UI.en, { ogpPg: "View in the official OGP PDF (page {p})", ogpDoc: "View the official OGP PDF", ogpNo: "This entity has no row in this OGP report (zero). View the official PDF",
    ogpT_c: "OGP: approved budget FY2027, consolidated by agency", ogpT_g: "OGP: approved budget FY2027, General Fund by agency", ogpT_f: "OGP: approved budget FY2027, federal funds by agency",
    calcTip: "How it is calculated", calcShare: "Share of total budget = the entity's budget ÷ the government's total budget (FY2027).", calcChg: "Change = FY2027 ÷ FY2026 − 1.", calcOth: "Other funds = total budget − General Fund − federal funds ({y}). It is a calculation: OGP does not publish it separately.",
    calcEnt: "This entity", calcTot: "Whole government (fiscal plan agencies)", calcAll: "Total", debtSrcT: "View the document in the source directory" });
  var OGP = { d: null, k: { c: 0, g: 1, f: 2 } };
  fetch("data/fuentes/ogp-ubicaciones.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j) return; OGP.d = j;
    var bx = OSH && document.querySelector("#osheet .osbox"); if (bx) { var st = bx.scrollTop; bx.innerHTML = oxInner(OSH, "sheet"); bx.scrollTop = st; }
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
      return '<div class="byr"><div class="byh"><span>' + esc(tt(key)) + '</span><b>' + budN(money(c), n.id, "c", i) + '</b></div>' +
        (c > 0 ? '<span class="sbw" style="width:' + Math.max(3, Math.round(c / mxc * 100)) + '%"><span class="sb2"><i class="g" style="flex:' + g / seg + '"></i><i class="f" style="flex:' + f / seg + '"></i><i class="o" style="flex:' + o / seg + '"></i></span></span>' : '') +
        '<div class="bl"><span><i class="g"></i>' + esc(tt("orgBudGF")) + ' ' + budN(money(g), n.id, "g", i) + '</span><span><i class="f"></i>' + esc(tt("orgBudFed")) + ' ' + budN(money(f), n.id, "f", i) + '</span><span><i class="o"></i>' + esc(tt("orgBudOth")) + ' ' + srcN(money(o), { pop: othPop(n, i, key) }, tt("calcTip")) + '</span></div></div>';
    }
    h += yr(2, "orgFy27") + yr(1, "orgFy26") + yr(0, "orgFy25");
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
  function orgPanel(id) {
    var n = orgNodes()[id], O = D.org, hd = n.head, left, right = "";
    left = '<div class="meta"><span class="tag">' + esc(tt("orgEyebrow")) + '</span><span>' + esc(tt("orgType_" + n.blk)) + '</span></div><h2>' + esc(oname(n)) + '</h2>';
    if (n.desc_es) left += '<p class="odesc">' + esc(lang === "es" ? n.desc_es : n.desc_en) + '</p>';
    if (n.id === "ts" && O.justices) left += '<h3>' + esc(tt("jusH", { n: O.justices.list.length })) + '</h3><ul class="oljl">' + O.justices.list.map(jusRow).join("") + '</ul><p class="note">' + esc(tt("jusNote").replace(/\s*(Fuentes|Sources):$/, "")) + '</p><p class="orgsrc">' + fuBtn(fuIds(O.justices.src, "u"), O.justices.src.length) + '</p>';
    left += '<h3>' + esc(tt("orgHead")) + '</h3>';
    if (n.conf) left += '<p class="oxconf">' + confTag(n) + '</p>';
    if (hd) {
      var ck = hd.chk === "checked" ? "orgChkOk" : hd.chk === "cab" ? "orgChkCab" : "orgChkJan";
      left += '<div class="ohead"><b>' + esc(hd.name) + '</b><span>' + esc(lang === "es" ? hd.role_es : hd.role_en) + (hd.since_en ? ' · ' + esc(lang === "es" ? hd.since_es : hd.since_en) : '') + '</span>' + (hd.note_en ? '<small>' + esc(lang === "es" ? hd.note_es : hd.note_en) + '</small>' : '') + '<small>' + esc(tt(ck)) + '</small></div>';
    } else left += '<p class="note">' + esc(tt("orgNoHead")) + '</p>';
    if (n.notes.length) left += '<h3>' + esc(tt("orgNotesH")) + '</h3>' + n.notes.map(function (k) { return '<p class="fnote"><b>' + esc(tt("orgNoteLbl", { n: k })) + '.</b> ' + esc(O.notes[k][lang === "es" ? "es" : "en"]) + '</p>'; }).join("");
    if (FUE) left += FUE.slot(n.id);
    if (REGL) left += REGL.slot(n.id);
    if (AUD) left += AUD.slot(n.id);
    right = '<h3>' + esc(tt("orgBudH")) + '</h3>' + (n.bud ? budBlock(n) : '<p class="note">' + esc(tt("orgNoBudTxt")) + '</p>');
    right += '<h3>' + esc(tt("orgDebH")) + '</h3>' + debtBlock(n);
    right += fuSrcBlock(fuIds(O.sources), O.sources.length);
    return { left: left, right: right };
  }
