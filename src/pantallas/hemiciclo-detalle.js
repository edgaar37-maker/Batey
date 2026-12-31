  function vtDetail(i) {
    var v = D.senVotes.list[i], es = lang === "es", c = vtCount(v), M = D.members["senate-" + ELEC.term], grp = { y: [], n: [], a: [], x: [] };
    M.members.forEach(function (m) { grp[v.v[m.name] || "x"].push(m); });
    var s = '<button type="button" class="lnk hxback" data-hxvoff>&larr; ' + esc(tt("vtOff")) + '</button><p class="eyebrow">' + esc(tt("vtEyebrow")) + '</p><h4 class="hxname">' + esc(v.m) + '</h4><p class="hxlead">' + esc(es ? v.es : v.en) + '</p><dl class="hxdl"><dt>' + esc(tt("vtDate")) + '</dt><dd>' + esc(fmtDate(v.d)) + '</dd>' + (v.st_es ? '<dt>' + esc(tt("vtStatus")) + '</dt><dd>' + esc(es ? v.st_es : v.st_en) + '</dd>' : '') + '</dl>' + vtBar(c, true);
    s += '<p class="note">' + esc(tt("vgHint")) + '</p><div class="vgrps">';
    ["y", "n", "a", "x"].forEach(function (k) { if (grp[k].length) s += vgList(k, tt("vt_" + k), grp[k]); });
    s += '</div>';
    if (v.note_es) s += '<p class="note">' + esc(es ? v.note_es : v.note_en) + '</p>';
    s += docsHtml(v) || '<p class="note">' + fuA(v.u, esc(tt("vtActa"))) + '</p>';
    return s;
  }
  function vtMemberHist(m) {
    if (HX.kind === "house") { var HB = VLIST(); if (!HB) return ""; return '<h4>' + esc(tt("hbHist")) + '</h4><ul class="hxlist vthist">' + HB.map(function (v, i) { var k = vcode(v, m.name); return '<li><button type="button" data-hxvote="' + i + '"><i class="vsw hb-' + k + '"></i><span>' + esc(v.m) + '</span><b>' + esc(tt("hbc_" + k)) + '</b></button></li>'; }).join("") + '</ul>'; }
    var SV = HX.kind === "senate" && D.senVotes && D.senVotes.term === ELEC.term ? D.senVotes : null; if (!SV) return "";
    return '<h4>' + esc(tt("vtHist")) + '</h4><ul class="hxlist vthist">' + SV.list.map(function (v, i) { var k = v.v[m.name] || "x"; return '<li><button type="button" data-hxvote="' + i + '"><i class="vsw vt-' + k + '"></i><span>' + esc(v.m) + '</span><b>' + esc(tt("vt_" + k)) + '</b></button></li>'; }).join("") + '</ul>';
  }
  // Al escoger a alguien en el teléfono, la página baja a su recuadro tras un momento: que un segundo toque caiga en la misma persona
  function hxShow(html) { var det = HX.el.querySelector("#hxdet"); if (HX.kind !== "mayors") { det.innerHTML = html || HX.dirHtml || ""; det.classList.toggle("on", !!html); if (window.innerWidth <= 900 && HX.sel && html && HX.view !== "map") { var sl = HX.sel; setTimeout(function () { if (HX && HX.sel === sl && det.isConnected && !FX.on()) det.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 450); } return; } det.innerHTML = html; var side = HX.el.querySelector(".hx-side"); if (side) side.scrollTop = 0; if (window.innerWidth <= 900 && HX.sel) det.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  function hxApplySel() {
    var H = HX, rel = hxRel(), vis = H.el.querySelector(".hx-vis");
    Array.prototype.forEach.call(vis.querySelectorAll(".hxd"), function (g) { g.classList.toggle("sel", !!rel && !!rel.ks[+g.dataset.k]); g.classList.toggle("mate", !!rel && !!rel.mates && !!rel.mates[+g.dataset.k]); });
    var VLs = VLIST(), sm = H.sel && H.sel.t === "m" && VLs ? H.data.items[H.sel.k].m : null;
    // Voto de la persona escogida en cada medida: fondo, franja y etiqueta con palabras (nunca solo el color)
    Array.prototype.forEach.call(H.el.querySelectorAll(".hxvl > li > [data-hxvote]"), function (b) {
      var v = sm ? VLs[+b.dataset.hxvote] : null, k = v ? mvote(v, sm.name) : null, old = b.querySelector(".mvl");
      if (old) old.remove();
      VK.forEach(function (q) { b.classList.toggle("mv" + q, k === q); });
      if (k) b.insertAdjacentHTML("afterbegin", '<span class="mvl"><b>' + (k === "y" ? "&#10003; " : k === "n" ? "&#10005; " : "") + esc(tt("mv_" + k)) + '</b>' + (v.au && v.au.indexOf(sm.name) >= 0 ? '<span>' + esc(tt("mvAu")) + '</span>' : '') + '</span>');
    });
    var vh = H.el.querySelector(".hxvotes"); if (vh) {
      vh.classList.toggle("for-m", !!sm);
      var who = vh.querySelector(".mvwho"); if (who) who.remove();
      if (sm) vh.querySelector("h4").insertAdjacentHTML("afterend", '<p class="mvwho">' + esc(tt("mvWho", { name: sm.name })) + '</p>');
    }
    Array.prototype.forEach.call(vis.querySelectorAll("path.hxm"), function (p) { p.classList.toggle("sel", !!rel && !!rel.munis[p.dataset.mu]); });
    var selKey = null; if (H.sel && H.sel.t === "d") selKey = String(H.sel.key); else if (H.sel && H.sel.t === "m") { var sm2 = H.data.items[H.sel.k].m; if (sm2 && sm2.seat === "d") selKey = String(H.kind === "senate" ? sm2.area : sm2.district); }
    Array.prototype.forEach.call(vis.querySelectorAll("[data-hxdk]"), function (b) { b.classList.toggle("sel", b.dataset.hxdk === selKey); });
    var dlg = vis.querySelector(".hxdlg"); if (dlg) dlg.classList.toggle("has-dsel", selKey != null);
    vis.classList.toggle("has-sel", !!rel);
    vis.classList.toggle("dsel", !!H.sel && H.sel.t === "d");
    hxMarkSel(); hxMapCard();
  }
  function hxSeatType(m) { return m.seat === "d" ? "d" : m.added ? "x" : "a"; }
  function hxSeatF(k) {
    var H = HX; H.sf = H.sf === k ? null : k; if (H.sf && H.view !== "hemi" && H.view !== "list") hxSetView("hemi");
    if (H.sf && H.vote != null) { H.vote = null; vtApply(); if (!H.sel) hxShow(""); }
    if (H.sf && H.sel) hxSelect(null);
    var vis = H.el.querySelector(".hx-vis");
    Array.prototype.forEach.call(vis.querySelectorAll("g.hxd"), function (g) { var it = H.data.items[+g.dataset.k]; g.classList.toggle("sfh", !!H.sf && !!it && !!it.m && hxSeatType(it.m) === H.sf); });
    vis.classList.toggle("has-sf", !!H.sf);
    Array.prototype.forEach.call(H.el.querySelectorAll(".hxv-list .hxall [data-hxk]"), function (b) { var it = H.data.items[+b.dataset.hxk]; b.parentNode.classList.toggle("sfout", !!H.sf && !(it && it.m && hxSeatType(it.m) === H.sf)); });
    Array.prototype.forEach.call(H.el.querySelectorAll("[data-hxsf]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.hxsf === H.sf)); });
  }
  function hxSelect(sel) {
    var H = HX; if (!H) return; H.sel = sel; hxApplySel();
    if (!sel) hxShow(H.vote != null && VLIST() ? vDetail(H.vote) : H.kind === "mayors" ? hxBodySummary() : "");
    else if (sel.t === "m") hxShow(hxMemberDetail(sel.k));
    else if (sel.t === "d") hxShow(hxDistDetail(sel.key));
    else hxShow(hxMuniDetail(sel.n));
  }
  function hxFilter(q) {
    var H = HX, f = fold(q.trim()), n = 0, vis = H.el.querySelector(".hx-vis");
    Array.prototype.forEach.call(vis.querySelectorAll(".hxd"), function (g) { var it = H.data.items[+g.dataset.k], hit = !!f && fold(it.name + " " + it.sub + " " + it.party).indexOf(f) >= 0; g.classList.toggle("hit", hit); if (hit && H.view === "hemi") n++; });
    Array.prototype.forEach.call(vis.querySelectorAll("path.hxm"), function (p) {
      var mu = D.map.munis.filter(function (x) { return x.n === p.dataset.mu; })[0], txt = p.dataset.mu;
      if (H.kind === "mayors") txt += " " + ((D.mayors.rows[p.dataset.mu] || {}).m || "");
      else hxDistKeys(H.kind, mu).forEach(function (k) { txt += " " + k + " " + hxMembersOfKey(H.kind, k).map(function (m) { return m.name; }).join(" "); });
      var hit = !!f && fold(txt).indexOf(f) >= 0; p.classList.toggle("hit", hit); if (hit && H.view === "map") n++;
    });
    vis.classList.toggle("has-q", !!f);
    var shown = 0; Array.prototype.forEach.call(H.el.querySelectorAll(".hxall li"), function (li) { var ok = !f || li.dataset.s.indexOf(f) >= 0; li.hidden = !ok; if (ok && f) shown++; });
    var c = H.el.querySelector(".hxcount"); if (c) c.textContent = f ? tt("hxHits", { n: shown }) : "";
  }
  function hxSetView(v) {
    var H = HX; if (v === "map" && (!hxMapOk(H.kind) || (H.inline && H.kind !== "mayors"))) return; if (v === "list" && !H.inline) return; H.view = v;
    H.el.querySelector(".hx-main").classList.toggle("v-list", v === "list");
    H.el.querySelector(".hx-main").classList.toggle("v-map", v === "map");
    H.el.querySelector(".hx-main").classList.toggle("v-cal", v === "cal");
    if (v === "cal") hxCalRender();
    Array.prototype.forEach.call(H.el.querySelectorAll("[data-hxview]"), function (b) { b.setAttribute("aria-pressed", String(b.dataset.hxview === v)); });
    if (v === "map") hxMapInit();
    var q = H.el.querySelector("#hxq"); if (q && q.value) hxFilter(q.value);
  }
  function hxCurVisual() { var H = HX; return H.el.querySelector(H.view === "map" ? ".hxmap" : ".hxsvg"); }
  function hxRulesLinks(kind) {
  var L = kind === "mayors" ? [["munis", "munisBtnS"]] : [["rules", "rulesBtn"], ["seats", "seatsBtnS"], ["munis", "munisBtnS"]];
  return '<p class="hxrules">' + L.map(function (x) { return '<button type="button" class="lnk" data-hxrules="' + x[0] + '">' + esc(tt(x[1])) + '</button>'; }).join('<span aria-hidden="true">·</span>') + '</p>';
}
// Conteo de alcaldes por partido: en la pestaña Alcaldías va arriba, donde el Senado y la Cámara llevan el círculo de sesión.
function myBar(d) { var c = {}; d.items.forEach(function (it) { c[it.party] = (c[it.party] || 0) + 1; }); return '<span class="mybar">' + Object.keys(c).map(function (p) { return '<span><i class="sw" style="background:' + pcol(p) + '"></i>' + esc(p) + ' <b>' + c[p] + '</b></span>'; }).join('') + '</span>'; }
// opts.inline: la ficha completa del cuerpo se dibuja dentro de ese contenedor (pestañas Senado, Cámara y Alcaldías de Gobierno),
// sin fondo, sin botón de cerrar y sin bloquear la página; si se abre otra ventana encima, al cerrarla vuelve a su lugar.
function openHx(kind, from, opts) {
    closeHx(true, true);
    var d = hxData(kind); if (!d.items.length) return;
    var es = lang === "es", mapOk = hxMapOk(kind), id = kind + "-" + ELEC.term, t = legById[id], M = D.members[id], inl = opts && opts.inline;
    HX = { kind: kind, from: from, data: d, sel: null, lab: "muni", view: kind === "mayors" ? "map" : "hemi", inline: inl || null };
    var views = '<div class="seg hxviews" role="group" aria-label="' + esc(tt("hxViewAria")) + '">' + (inl && kind === "mayors" ? '<button class="tab" type="button" data-hxview="map" aria-pressed="false">' + esc(tt("hxVMap")) + '</button>' : '<button class="tab" type="button" data-hxview="hemi" aria-pressed="false">' + esc(tt("hxVHemi")) + '</button>') + (inl ? '<button class="tab" type="button" data-hxview="list" aria-pressed="false">' + esc(tt("hxVList")) + '</button>' : '<button class="tab" type="button" data-hxview="map" aria-pressed="false"' + (mapOk ? '' : ' disabled title="' + esc(tt("hxNoMap")) + '"') + '>' + esc(tt("hxVMap")) + '</button>') + (kind !== "mayors" && ELEC.term === CAL_TERM ? '<button class="tab" type="button" data-hxview="cal" aria-pressed="false">' + esc(tt("calTab")) + '</button>' : '') + '</div>';
    var hemi = '<div class="hxv hxv-hemi"><div class="hx-sv hemiz">' + hxSvg(d) + '</div>' + (d.names ? '' : '<p class="note hxvn">' + esc(tt("hxNoNames")) + '</p>') + '</div>';
    var mapv = "", tools = "", dleg = "";
    if (mapOk) {
      tools = kind === "mayors" ? '<div class="seg" role="group"><button class="tab" type="button" data-hxlab="muni" aria-pressed="true">' + esc(tt("hxLabMuni")) + '</button><button class="tab" type="button" data-hxlab="mayor" aria-pressed="false">' + esc(tt("hxLabMayor")) + '</button></div>' : '';
      mapv = '<div class="hxv hxv-map"><div class="hx-sv hxmapw">' + hxMapSvg(kind) + (kind === "mayors" ? '<p class="hxzhint">' + esc(tt("hxZoomHint")) + '</p>' : '') + '</div>' + (kind === "mayors" ? '' : '<div class="hxmsel" aria-live="polite"></div>') + '</div>';
      // la lista de distritos va después de la composición (solo en la vista de mapa)
      if (kind !== "mayors" && M) dleg = '<div class="hxdlwrap">' + hxDistLegend(kind) + '</div>';
    }
    // extra information (nothing left behind)
    var more = "", srcNotes = [];
    if (kind === "mayors") {
      more = '<div class="hxhow"><h4>' + esc(tt("munisTitle")) + '</h4><div class="hxhowg">' + [1, 2, 3, 4, 5, 6].map(function (k) { return '<details class="hxmore"' + (k === 1 ? ' open' : '') + '><summary>' + esc(tt("mu" + k + "h")) + '</summary><p class="hxrule">' + esc(tt("mu" + k + "p")) + '</p></details>'; }).join("") + '</div><div class="hxmuni">' + munisPanel().right + '</div></div>';
    } else {
      var SV = kind === "senate" && D.senVotes && D.senVotes.term === ELEC.term ? D.senVotes : null;
      if (SV) more = '<div class="hxhow hxvotes"><h4>' + esc(tt("vtH", { n: SV.list.length })) + '</h4><ul class="hxvl">' + byDate(SV.list).map(function (o) { var v = o.v, i = o.i, c = vtCount(v); return '<li><button type="button" data-hxvote="' + i + '" aria-pressed="false"><span class="vtm"><b>' + esc(v.m) + '</b> · ' + esc(fmtDate(v.d)) + (v.st_es ? ' · <i>' + esc(es ? v.st_es : v.st_en) + '</i>' : '') + '</span><span class="vtt">' + esc(es ? v.es : v.en) + '</span>' + vtBar(c) + '</button></li>'; }).join("") + '</ul>'; 
      var HBL = kind === "house" && D.houseBills && D.houseBills.term === ELEC.term ? D.houseBills : null;
      if (HBL) { more = '<div class="hxhow hxvotes hbv"><h4>' + esc(tt("hbH", { n: HBL.list.length })) + '</h4><ul class="hxvl">' + byDate(HBL.list).map(function (o) { var v = o.v, i = o.i; return '<li><button type="button" data-hxvote="' + i + '" aria-pressed="false"><span class="vtm"><b>' + esc(v.m) + '</b> · ' + esc(fmtDate(v.d)) + ' · <i' + (v.neg ? ' class="neg"' : '') + '>' + esc(es ? v.st_es : v.st_en) + '</i></span><span class="vtt">' + esc(es ? v.es : v.en) + '</span><span class="hbau">' + esc(tt("hbAu")) + ': <b>' + esc(hbAuthors(v)) + '</b></span>' + hbBar(v) + '</button></li>'; }).join("") + '</ul>';  }
      else if (!SV) more = '<div class="hxhow"><h4>' + esc(tt("hxHowH")) + '</h4><div class="hxhowg"><details class="hxmore" open><summary>' + esc(tt(kind === "senate" ? "rl4h" : "rl5h")) + '</summary><p class="hxrule">' + esc(tt(kind === "senate" ? "rl4p" : "rl5p")) + '</p></details><details class="hxmore"><summary>' + esc(tt("rl6h")) + '</summary><p class="hxrule">' + esc(tt("rl6p")) + '</p></details></div>';
      var nt = t ? lnote(t) : ""; if (nt) srcNotes.push('<p class="note">' + esc(nt) + '</p>');
      if (M) srcNotes.push('<p class="note">' + esc(es ? M.note_es : M.note_en) + '</p>');
      if (M && ELEC.term === "2025" && D._source) srcNotes.push('<p class="note">' + esc(tt(D._source.source === "supabase" ? "srcDb" : "srcLocal")) + '</p>');
      more += '</div>';
    }
    var ord = d.items.map(function (it, k) { return k; }); if (kind === "mayors") ord.sort(function (a, b) { return d.items[a].muni.localeCompare(d.items[b].muni, "es"); });
    var all = ord.map(function (k) { var it = d.items[k]; return '<li data-s="' + esc(fold(it.name + " " + it.sub + " " + it.party)) + '"><button type="button" ' + (kind === "mayors" ? 'data-hxmu="' + esc(it.muni) + '"' : 'data-hxk="' + k + '"') + '><i class="sw" style="background:' + pcol(it.party) + '"></i><span>' + esc(kind === "mayors" ? it.muni : it.sub.split(" · ")[0]) + '</span><b>' + esc(it.name || pname(it.party)) + '</b></button></li>'; });
    var srcs = '<p class="orgsrc">' + fuBtn(kind === "mayors" ? "gobierno/alcaldias" : kind === "senate" ? "gobierno/legisladores,gobierno/votaciones" : "gobierno/legisladores,gobierno/leyes") + '</p>';
    var qH = '<label class="hxq"><span>' + esc(tt(kind === "mayors" ? "hxFindMu" : "hxFind")) + '</span><input type="search" class="search" id="hxq" autocomplete="off"></label><p class="hxcount note" aria-live="polite"></p>';
    var findH = (kind === "mayors" ? qH : '') + '<ul class="hxlist hxall">' + all.join("") + '</ul>', srcH = '<h4>' + esc(tt("sources")) + '</h4>' + srcs;
    var side, sum = "", tail = "";
    // En la pestaña (inline) la lista de integrantes es una vista más («Lista»), junto al hemiciclo o al mapa, no el final de la página
    var listv = inl ? '<div class="hxv hxv-list">' + findH + '</div>' : "";
    if (kind === "mayors") side = '<div class="hxbox" id="hxdet"></div>' + (inl ? '' : '<div class="hxbox">' + findH + '</div>') + '<div class="hxbox hxsrcbox">' + srcH + '</div>';
    else { side = ''; sum = '<div class="hxsum">' + hxBodySummary() + '</div>'; tail = (inl ? '' : '<div class="hxhow hxfind">' + findH + '</div>') + '<div class="hxhow hxsrcbox">' + srcH + srcNotes.join("") + '</div>'; }
    var el = document.createElement("div"); el.className = "hx" + (inl ? " hx-in" : ""); if (inl) { el.setAttribute("role", "region"); } else { el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); } el.setAttribute("aria-label", d.title);
    el.innerHTML = '<div class="hx-bg" data-hxclose></div><div class="hx-card"><div class="hx-h">' + (inl ? '<div class="hxses">' + (kind === "mayors" ? myBar(d) : ELEC.term === CAL_TERM ? sessDot(kind) : '') + '</div>' : '<div><p class="eyebrow">' + esc(tt(kind === "mayors" ? "hxEyebrowMy" : "hxEyebrow")) + '</p><h3>' + esc(d.title) + '</h3></div>') + '<p class="hxrole">' + (kind === "mayors" ? myRole() : esc(tt(kind === "senate" ? "roleSen" : "roleHou"))) + '</p><button type="button" class="btn hx-x" data-hxclose aria-label="' + esc(tt("hxClose")) + '">' + esc(tt("hxClose")) + ' &times;</button></div><div class="hx-main' + (kind === "mayors" ? '' : ' nodet') + '"><div class="hx-vis"><div class="hxtop">' + views + (tools ? '<span class="hxmaponly">' + tools + '</span>' : '') + '</div>' + (kind === "mayors" || inl ? '' : '<div class="hxqtop">' + qH + '</div>') + hemi + mapv + listv + '<div class="hxv hxv-cal"></div>' + sum + dleg + more + tail + '</div><aside class="hx-side">' + side + '</aside></div></div>';
    if (inl) { inl.innerHTML = ""; inl.appendChild(el); } else document.body.appendChild(el);
    HX.el = el;
    (function () {
      var role = el.querySelector(".hxrole"), hd = el.querySelector(".hx-h"), cd = el.querySelector(".hx-card"), R0 = 0, last = null;
      function measure() { role.style.maxHeight = ""; R0 = role.scrollHeight; cd.style.setProperty("--hxh", hd.offsetHeight + "px"); if (last) apply(last); }
      function apply(t) { var k = Math.min(Math.max(t.scrollTop, 0), R0); role.style.maxHeight = (R0 - k) + "px"; role.style.opacity = String(Math.max(0, 1 - k / (R0 * .7))); role.classList.toggle("gone", k >= R0); }
      if (kind === "mayors") role = null; // la descripción de los alcaldes es corta y no se recoge al bajar (pedido del dueño, 29 dic. 2026)
      if (role) { measure(); requestAnimationFrame(measure); }
      el.addEventListener("scroll", function (e) { var t = e.target; if (!role || !t.classList || !(t.classList.contains("hx-vis") || t.classList.contains("hx-main"))) return; if (!R0) measure(); last = t; apply(t); }, true);
      window.addEventListener("resize", function () { if (role && role.isConnected) measure(); });
    })();
    if (!inl) document.documentElement.classList.add("hx-lock");
    hxSetView(opts && opts.view ? opts.view : HX.view);
    hxSelect(null);
    var card = el.querySelector(".hx-card"), src = from && (from.closest(".igch") || from).querySelector(".hemi");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, tgt = hxCurVisual();
    if (src && tgt && !reduce && !(opts && opts.noAnim) && !inl) {
      var a = src.getBoundingClientRect(), b = tgt.getBoundingClientRect(), cr = card.getBoundingClientRect(), sc = a.width / b.width;
      card.style.transformOrigin = "0 0";
      card.style.transform = "translate(" + (a.left - cr.left - (b.left - cr.left) * sc) + "px," + (a.top - cr.top - (b.top - cr.top) * sc) + "px) scale(" + sc + ")";
      card.getBoundingClientRect();
      el.classList.add("anim");
      requestAnimationFrame(function () { el.classList.add("open"); card.style.transform = "none"; setTimeout(function () { el.classList.add("ready"); hxLabels(); }, 380); });
    } else { el.classList.add("open", "ready"); }
    hemiZoomInit(el);
    var x = el.querySelector(".hx-x"); if (x && !inl) x.focus({ preventScroll: true });
    el.addEventListener("click", function (e) {
      var tg = e.target, H = HX; if (!H) return;
      if (tg.closest("[data-hxclose]")) { closeHx(); return; }
      var rl = tg.closest("[data-hxrules]"); if (rl) { var rk = rl.dataset.hxrules; closeHx(); select(rk, rk); return; }
      if (tg.closest("[data-hxback]")) { hxSelect(null); return; }
      var vw = tg.closest("[data-hxview]"); if (vw) { hxSetView(vw.dataset.hxview); return; }
      var lb = tg.closest("[data-hxlab]"); if (lb) { H.lab = lb.dataset.hxlab; Array.prototype.forEach.call(el.querySelectorAll("[data-hxlab]"), function (b) { b.setAttribute("aria-pressed", String(b === lb)); }); hxLabels(); return; }
      var vo = tg.closest("[data-vgo]"); if (vo) { var dg = el.querySelector('details.vgrp[data-vg="' + vo.dataset.vgo + '"]'); if (dg) { dg.open = !dg.open; if (dg.open) dg.scrollIntoView({ block: "nearest", behavior: "smooth" }); } return; }
      var zb = tg.closest("[data-hxz]"); if (zb) { var z = +zb.dataset.hxz, v = H.vb; if (z === 0) hxVB(H.vb0, true); else hxZoomAt(z > 0 ? 1.8 : 1 / 1.8, v.x + v.w / 2, v.y + v.h / 2, true); return; }
      var go = tg.closest("[data-hxgo]"); if (go && H.inline && (go.dataset.hxgo === "senate" || go.dataset.hxgo === "house")) { var gv = H.view; govTab(go.dataset.hxgo === "senate" ? "sen" : "cam"); if (HX && gv !== "hemi") hxSetView(gv); return; }
      if (go) { var kd = go.dataset.hxgo, vv = H.view === "map" && hxMapOk(kd) ? "map" : null, fr = document.querySelector('.hxbtn[data-hx="' + kd + '"]'); openHx(kd, fr, { noAnim: true, view: vv }); return; }
      var gvb = tg.closest("[data-hxgov]"); if (gvb) { var gid = gvb.dataset.hxgov; closeHx(true); select("gov", gid); return; }
      var pn = tg.closest("[data-hxpanel]"); if (pn) { closeHx(true); select("munis", "munis"); return; }
      var dkb = tg.closest("[data-hxdk]"); if (dkb) { var dk = dkb.dataset.hxdk, key = H.kind === "senate" ? dk : +dk, same3 = H.sel && H.sel.t === "d" && String(H.sel.key) === dk; hxSelect(same3 ? null : { t: "d", key: key }); return; }
      function ficha(k) { var sm = H.data.items[k] && H.data.items[k].m; return !!sm && SEN.open(ELEC.term, sm.name, false, H.kind); }
      if (tg.closest("[data-hxsen]") && H.sel && H.sel.t === "m") { ficha(H.sel.k); return; }
      var sfb = tg.closest("[data-hxsf]"); if (sfb) { hxSeatF(sfb.dataset.hxsf); return; }
      var vb = tg.closest("[data-hxvote]"); if (vb) { var vi = +vb.dataset.hxvote; if (vb.closest(".hxvotes .hxvl")) vtOpen(H.vote === vi ? null : vi); else vtOpen(vi, true); return; }
      if (tg.closest("[data-hxvoff]")) { vtOpen(null); return; }
      var om = tg.closest("[data-hxonmap]"); if (om) { var rel = hxRel(); hxSetView("map"); hxApplySel(); if (rel) setTimeout(function () { hxFocusMunis(Object.keys(rel.munis)); }, 30); return; }
      var pm = tg.closest("path.hxm"); if (pm) { if (H.dragged) return; var pmu = D.map.munis.filter(function (x) { return x.n === pm.dataset.mu; })[0], pks = H.kind === "senate" && pmu ? areasOf(pmu) : [];
        if (pks.length === 1) { var sameD = H.sel && H.sel.t === "d" && String(H.sel.key) === pks[0]; hxSelect(sameD ? null : { t: "d", key: pks[0] }); return; }
        var same = H.sel && H.sel.t === "u" && H.sel.n === pm.dataset.mu; hxSelect(same ? null : { t: "u", n: pm.dataset.mu }); return; }
      var mu = tg.closest("[data-hxmu]"); if (mu) { hxSelect({ t: "u", n: mu.dataset.hxmu }); if (H.view === "map") hxFocusMunis([mu.dataset.hxmu]); return; }
      var g = tg.closest("[data-hxk]"); if (g && g.dataset.hxk !== "-1") {
        var k = +g.dataset.hxk;
        if (H.kind === "mayors") { var nm = H.data.items[k].muni; hxSelect({ t: "u", n: nm }); return; }
        // Tocar otra vez a quien ya está escogido abre su ficha, como tocar su nombre (pedido del dueño, 31 dic. 2026)
        var same2 = H.sel && H.sel.t === "m" && H.sel.k === k; if (same2 && ficha(k)) return;
        same2 = same2 && g.tagName === "g"; hxSelect(same2 ? null : { t: "m", k: k });
        if (!same2 && H.view === "map" && g.closest(".hx-side")) { var r2 = hxRel(); if (r2 && Object.keys(r2.munis).length) hxFocusMunis(Object.keys(r2.munis)); }
        return;
      }
    });
    el.addEventListener("input", function (e) { if (e.target.id === "hxq") hxFilter(e.target.value); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (HX && HX.inline) { if (HX.sel) { e.preventDefault(); hxSelect(null); } return; } e.preventDefault(); if (HX && HX.sel && !e.target.closest("#hxq")) hxSelect(null); else closeHx(); return; }
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("path.hxm, g.hxd")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
      if (e.key === "Tab" && !(HX && HX.inline)) { var f = Array.prototype.filter.call(el.querySelectorAll("button:not([disabled]), input, a[href], [tabindex='0']"), function (n) { return n.offsetParent !== null || n.closest("svg"); }); if (!f.length) return; var i0 = f.indexOf(document.activeElement); if (e.shiftKey && i0 <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i0 === f.length - 1) { e.preventDefault(); f[0].focus(); } }
    });
  }
  function closeHx(now, reopen) {
    if (!HX) return;
    var H = HX, el = H.el, card = el.querySelector(".hx-card"); HX = null;
    // la ficha de la pestaña no se cierra: solo se quita cuando otra ventana se abre encima (y vuelve al cerrarla)
    if (H.inline) { el.remove(); return; }
    if (!reopen) setTimeout(function () { if (!HX && typeof govInline === "function") govInline(); }, 0);
    document.documentElement.classList.remove("hx-lock");
    var back = H.from && document.contains(H.from) ? H.from : document.querySelector('[data-hx="' + H.kind + '"]');
    var src = back && (back.closest(".igch") || back).querySelector(".hemi"), reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sv = el.querySelector(H.view === "map" ? ".hxmap" : ".hxsvg");
    if (now || reduce || !src || !sv || H.view === "cal") { el.remove(); } else {
      var a = src.getBoundingClientRect(), b = sv.getBoundingClientRect(), cr = card.getBoundingClientRect(), sc = a.width / b.width;
      el.classList.remove("ready"); el.classList.remove("open");
      card.style.transform = "translate(" + (a.left - cr.left - (b.left - cr.left) * sc) + "px," + (a.top - cr.top - (b.top - cr.top) * sc) + "px) scale(" + sc + ")";
      setTimeout(function () { el.remove(); }, 380);
    }
    if (!now && back && back.focus) back.focus({ preventScroll: true });
  }
  function mayorCard(yr) {
    var MY = D.mayors, h = '<div class="igch igmay"><div class="igch-h"><h4>' + (MY && yr === "2025" ? '<button type="button" class="hxbtn" data-hx="mayors" aria-haspopup="dialog" title="' + esc(tt("hxOpen")) + '">' + esc(tt("myH")) + '<span aria-hidden="true">&#10530;</span></button>' : esc(tt("myH"))) + '</h4>';
    if (!MY || yr !== "2025") return h + '</div><p class="note">' + esc(tt("myOnlyNow")) + '</p></div>';
    var rows = MY.rows, names = Object.keys(rows).sort(function (a, b) { return a.localeCompare(b, "es"); }), cnt = {}, order = ["PNP", "PPD", "PIP", "MVC", "PD", "Ind."];
    names.forEach(function (m) { cnt[rows[m].p] = (cnt[rows[m].p] || 0) + 1; });
    var ps = Object.keys(cnt).sort(function (a, b) { var ia = order.indexOf(a), ib = order.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    var top = ps.slice().sort(function (a, b) { return cnt[b] - cnt[a]; })[0], tot = names.length;
    h += '<span class="igmaj"><i class="sw" style="background:' + pcol(top) + '"></i>' + esc(top + " " + tt(cnt[top] * 2 > tot ? "igMaj" : "igPlu")) + '</span></div>';
    var list = [];
    ps.forEach(function (p) { names.forEach(function (m) { if (rows[m].p === p) list.push({ party: p, name: rows[m].m + " · " + m }); }); });
    h += '<div class="hemiw" data-hx="mayors" role="button" tabindex="0" aria-label="' + esc(tt("hxOpen") + ": " + tt("myH")) + '">' + hemiSvg(list, null, tt("myWord")) + '</div><p class="igseats">' + ps.map(function (p) { return '<span><i class="sw" style="background:' + pcol(p) + '"></i>' + esc(p) + ' <b>' + cnt[p] + '</b></span>'; }).join("") + '</p>';
    var ch = names.filter(function (m) { return rows[m].note; });
    h += '<p class="igow">' + esc(tt("myHow", { n: tot, c: ch.length })) + '</p>';
    return h + '</div>';
  }
