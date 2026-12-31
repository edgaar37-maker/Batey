  // ---------- electoral map and rules ----------
  var ELEC = { mode: "sen", sd: -1, sd2: -1, hd: -1, hover: -1, pin: -1, term: "2025" }, SENCOL = ["#A9CFE0", "#EAD7A0", "#B5D6AE", "#E5BDB0", "#C6C5E4", "#9DD5CB", "#E9C7A2", "#CDD39C"], ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  function sdIdx(n) { return D.map.order.indexOf(n); }
  function isOld() { return ELEC.term !== "2025"; }
  function termMem(ch) { return D.members[ch + "-" + ELEC.term]; }
  // Distritos de cada cuatrienio: los de 2025 en adelante (mu.h, mu.s) son los de la redistribución de 2022. Los de
  // 2005–2013 y 2013–2025 (mu.hp) son los oficiales que publica el Censo (scripts/distritos_censo.py). Antes de 2005 no
  // hay una fuente oficial cargada: se dibujan los de 2005, los más antiguos, y el mapa lo dice (planNote).
  // El mapa se ve y responde igual en todos los cuatrienios (pedido del dueño, 29 dic. 2026).
  function planOf(yr) { yr = +(yr || ELEC.term); return yr >= 2025 ? "" : yr >= 2013 ? "2013" : "2005"; }
  function housesOf(mu, yr) { var p = planOf(yr); return p ? mu.hp[p].map(function (d) { return [d, 1]; }) : mu.h; }
  // cinco distritos representativos por cada senatorial
  function areasOf(mu, yr) { if (!planOf(yr)) return mu.s; var o = []; housesOf(mu, yr).forEach(function (x) { var a = D.map.order[Math.floor((x[0] - 1) / 5)]; if (o.indexOf(a) < 0) o.push(a); }); return o; }
  function planNote() { return +ELEC.term < 2005 ? tt("elecPlanOld") : ""; }
  // Límites entre distritos (los bordes de municipio que separan dos distritos distintos); los de 2022 vienen ya hechos
  function meshOf(kind) {
    var G = D.map, p = planOf(); if (!p) return G.mesh[kind];
    var C = G.__mesh = G.__mesh || {}, id = kind + p; if (C[id]) return C[id];
    if (!G.__edges) {
      var E = {}; G.munis.forEach(function (mu, i) { mu.d.split("M").forEach(function (r) { var q = r.replace("Z", "").split("L"); for (var j = 0; j + 1 < q.length; j++) { var k = q[j] < q[j + 1] ? q[j] + "L" + q[j + 1] : q[j + 1] + "L" + q[j]; (E[k] = E[k] || []).push(i); } }); });
      G.__edges = E;
    }
    function key(i) { var mu = G.munis[i]; return (kind === "sen" ? areasOf(mu) : housesOf(mu).map(function (x) { return x[0]; })).join(); }
    return (C[id] = Object.keys(G.__edges).filter(function (k) { var e = G.__edges[k]; return e.length === 2 && key(e[0]) !== key(e[1]); }).map(function (k) { return "M" + k; }).join(""));
  }
  function senatorsOf(sd) { var M = termMem("senate"); return M ? M.members.filter(function (m) { return m.seat === "d" && m.area === sd; }) : []; }
  function repOf(d) { var M = termMem("house"); return M ? M.members.filter(function (m) { return m.seat === "d" && m.district === d; })[0] : undefined; }
  function personLi(m, tag) { return '<li><i class="sw" style="background:' + pcol(m.party) + '"></i>' + nameLink(m) + ' <small>' + esc(m.party + (tag ? " · " + tag : "")) + '</small></li>'; }
  function sdInfo(i) {
    var G = D.map, sd = G.order[i], sen = ELEC.mode === "sen", ms = G.munis.filter(function (mu) { return areasOf(mu).indexOf(sd) >= 0; }).map(function (mu) { return mu.n + (areasOf(mu).length > 1 ? "*" : ""); }), h = '<b>' + esc(tt("elecSdTitle", { r: ROM[i], n: sd })) + '</b>';
    if (!termMem(sen ? "senate" : "house")) h += '<p class="sub"><small>' + esc(tt("igNoRoster")) + '</small></p>';
    else if (sen) h += '<ul>' + senatorsOf(sd).map(function (m) { return personLi(m); }).join("") + '</ul>';
    else { var l = []; for (var d = i * 5 + 1; d <= i * 5 + 5; d++) { var r = repOf(d); if (r) l.push(personLi(r, tt("distHouse", { d: d }))); } h += '<ul>' + l.join("") + '</ul>'; }
    return h + '<p class="sub"><small>' + esc(tt("elecMunis")) + ': ' + esc(ms.join(", ")) + (ms.some(function (x) { return x.slice(-1) === "*"; }) ? ' · ' + esc(tt("elecStar")) : '') + '</small></p>';
  }
  // Distrito representativo: su representante y sus municipios (* = el municipio tiene más de un distrito)
  function hdInfo(d) {
    var r = repOf(d), ms = D.map.munis.filter(function (mu) { return housesOf(mu).some(function (x) { return x[0] === d; }); }).map(function (mu) { return mu.n + (housesOf(mu).length > 1 ? "*" : ""); });
    return '<b>' + esc(tt("elecHdTitle", { d: d })) + '</b>' + (r ? '<ul>' + personLi(r) + '</ul>' : termMem("house") ? '' : '<p class="sub"><small>' + esc(tt("igNoRoster")) + '</small></p>') + '<p class="sub"><small>' + esc(tt("elecMunis")) + ': ' + esc(ms.join(", ")) + (ms.some(function (x) { return x.slice(-1) === "*"; }) ? ' · ' + esc(tt("elecStar")) : '') + '</small></p>';
  }
  function hdMunis(d) { var set = {}; D.map.munis.forEach(function (o, k) { if (housesOf(o).some(function (x) { return x[0] === d; })) set[k] = 1; }); return set; }
  // Círculo de cada distrito representativo: en el centro de los municipios que son solo suyos; si no tiene
  // ninguno, dentro del municipio que comparte con menos distritos (el más grande si empatan), en fila con los
  // demás círculos que caigan en ese municipio. Solo indica en qué municipios está, no su lugar exacto.
  function hdSpots() {
    var G = D.map, p = "p" + planOf(); G.__hd = G.__hd || {}; if (G.__hd[p]) return G.__hd[p];
    var out = {}, inMu = {};
    for (var d = 1; d <= 40; d++) {
      var own = G.munis.filter(function (mu) { return housesOf(mu).length === 1 && housesOf(mu)[0][0] === d; });
      if (own.length) { var bx = [1e9, 1e9, -1e9, -1e9], best = null, ba = -1; own.forEach(function (mu) { var b = muBox(mu), a = (b[2] - b[0]) * (b[3] - b[1]); if (a > ba) { ba = a; best = b; } }); out[d] = [(best[0] + best[2]) / 2, (best[1] + best[3]) / 2]; continue; }
      var cand = G.munis.filter(function (mu) { return housesOf(mu).some(function (x) { return x[0] === d; }); });
      cand.sort(function (a, b) { var A = muBox(a), B = muBox(b); return housesOf(a).length - housesOf(b).length || (B[2] - B[0]) * (B[3] - B[1]) - (A[2] - A[0]) * (A[3] - A[1]); });
      if (cand[0]) (inMu[cand[0].n] = inMu[cand[0].n] || { mu: cand[0], ds: [] }).ds.push(d);
    }
    Object.keys(inMu).forEach(function (n) {
      var b = muBox(inMu[n].mu), ds = inMu[n].ds, cols = ds.length > 2 ? 2 : ds.length, rows = Math.ceil(ds.length / cols), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, step = 12;
      ds.forEach(function (d, k) { out[d] = [cx + ((k % cols) - (cols - 1) / 2) * step, cy + (Math.floor(k / cols) - (rows - 1) / 2) * step]; });
    });
    return (G.__hd[p] = out);
  }
  // Máximo de miembros de la Legislatura Municipal (art. 1.020 del Código Municipal, como lo enmendó la Ley 97-2026)
  function legSize(p, n) { return n === "San Juan" ? 17 : n === "Culebra" ? 5 : p >= 40000 ? 16 : p >= 20000 ? 14 : 12; }
  function mayorLine(name, withName) {
    var MY = D.mayors, r = MY && MY.rows[name], h = "";
    if (withName) h += '<p class="mname"><b>' + esc(name) + '</b></p>';
    if (!r) return h;
    h += '<p class="mayor"><i class="sw" style="background:' + pcol(r.p) + '"></i><span class="ml">' + esc(tt("mayorLbl")) + '</span> <b>' + esc(r.m) + '</b> <small>' + esc(r.p) + '</small> ' + fuA(MY.src[0].u, "&#8599;", esc(tt("mayorSrc"))) + '' + (r.note ? '<small class="mnote">' + esc(r.note[lang] || r.note.en) + '</small>' : '') + '</p>';
    var pp = MY.pop && MY.pop[name];
    if (pp) h += '<p class="mleg"><span class="ml">' + esc(tt("mlLbl")) + '</span> <b>' + esc(tt("mlN", { n: legSize(pp, name) })) + '</b> <small>' + esc(tt("mlPop", { p: fmtN(pp) })) + '</small> <button type="button" class="lnk" data-munis>' + esc(tt("mlHow")) + ' &rarr;</button></p>';
    return h;
  }
  // Ficha de un municipio: alcalde, senadores y representantes, cada grupo con su rótulo
  function muniInfo(i) {
    var mu = D.map.munis[i], MY = D.mayors, r = !isOld() && MY && MY.rows[mu.n], pp = MY && MY.pop && MY.pop[mu.n], h = '<div class="mcard">';
    // el nombre, subrayado como enlace, abre la pantalla del municipio; tocar el mapa solo lo escoge (dueño, 30 dic. 2026)
    h += '<h4 class="mc-name">' + (isOld() ? esc(mu.n) : MUN.link(mu.n)) + '</h4>';
    if (pp) h += '<p class="mc-sub">' + esc(tt("mlPop", { p: fmtN(pp) })) + (isOld() ? '' : '<br>' + esc(tt("mlLbl")) + ' ' + esc(tt("mlN", { n: legSize(pp, mu.n) }))) + '</p>';
    return h + (ELEC.mode === "mun" ? MUN.brief(mu.n) : "") + muniSecs(i) + '</div>';
  }
  function muniSecs(i) {
    var mu = D.map.munis[i], MY = D.mayors, r = !isOld() && MY && MY.rows[mu.n], h = "";
    function sec(title, items, note) { return items.length ? '<div class="mc-sec"><h5>' + esc(title) + '</h5><ul>' + items.join("") + '</ul>' + (note ? '<p class="mc-note">' + esc(note) + '</p>' : '') + '</div>' : ''; }
    if (r) h += sec(tt("mcMayor"), ['<li><i class="sw" style="background:' + pcol(r.p) + '"></i><span>' + ALCF.link(mu.n, esc(r.m)) + '</span> <small>' + esc(r.p) + '</small> ' + fuA(MY.src[0].u, "&#8599;", esc(tt("mayorSrc"))) + '</li>'], r.note ? (r.note[lang] || r.note.en) : "");
    // otro cuatrienio lleva los mismos grupos; lo que aún no está cargado lo dice, en vez de faltar
    else if (isOld()) h += sec(tt("mcMayor"), ['<li><small>' + esc(tt("mcNone")) + '</small></li>']);
    var areas = areasOf(mu), hs = housesOf(mu), none = '<li><small>' + esc(tt("mcNone")) + '</small></li>';
    areas.forEach(function (sd) { h += sec(tt("mcSen") + " · " + tt("elecSdTitle", { r: ROM[sdIdx(sd)], n: sd }), termMem("senate") ? senatorsOf(sd).map(function (m) { return personLi(m); }) : [none]); });
    if (termMem("house")) {
      var reps = hs.map(function (x) { var rp = repOf(x[0]); return rp ? personLi(rp, tt("distHouse", { d: x[0] })) : ""; }).filter(Boolean);
      h += sec(tt(reps.length > 1 ? "mcReps" : "mcRep"), reps, hs.length > 1 ? tt("elecSharedH", { n: hs.length }) : "");
    } else h += sec(tt(hs.length > 1 ? "mcReps" : "mcRep") + " · " + tt(hs.length > 1 ? "mcDists" : "distHouse", { d: hs.map(function (x) { return x[0]; }).join(", ") }), [none]);
    if (planNote()) h += '<p class="mc-note">' + esc(planNote()) + '</p>';
    return h;
  }
  window.addEventListener("resize", function () { var s = document.querySelector("#elec .emap"); if (s) { s.__cw = 0; s.__mh = 0; if (ELEC.mode === "mun" && s.__vb && s.clientWidth) muLabels(s); } });
  function elecSet() {
    var G = D.map, svg = document.querySelector("#elec .emap"), box = document.getElementById("einfo"); if (!svg || !box) return;
    var i = ELEC.pin >= 0 ? ELEC.pin : ELEC.hover >= 0 ? ELEC.hover : -1, sdSel = i >= 0 ? -1 : ELEC.sd, ps = svg.querySelectorAll("path.m"), set = null, html = "", region = ELEC.mode === "sen";
    if (i >= 0) {
      var mu = G.munis[i], ma = areasOf(mu);
      if (ELEC.mode !== "mun") set = {}; if (set) G.munis.forEach(function (o, k) { if (region) { if (areasOf(o).some(function (a) { return ma.indexOf(a) >= 0; })) set[k] = 1; } else if (housesOf(o).some(function (a) { return housesOf(mu).some(function (b) { return b[0] === a[0]; }); })) set[k] = 1; });
      html = muniInfo(i);
    } else if (ELEC.hd > 0) {
      set = hdMunis(ELEC.hd); html = hdInfo(ELEC.hd);
    } else if (sdSel >= 0) {
      set = sdMunis(); html = sdInfo(sdSel) + (ELEC.sd2 >= 0 && ELEC.sd2 !== sdSel ? '<hr class="sdsep">' + sdInfo(ELEC.sd2) : '');
    }
    svg.classList.toggle("has-hl", !!set);
    Array.prototype.forEach.call(ps, function (p) { p.classList.toggle("dim", !!set && !set[+p.dataset.i]); p.classList.toggle("pin", +p.dataset.i === ELEC.pin); });
    var idle = !html;
    // En el escritorio, sin nada escogido el mapa ocupa todo el ancho (.ewide) y el cambio de ancho acompaña al acercamiento
    // (transición en el CSS). Lo que muestra el puntero sin escoger va flotando sobre el mapa (.ehov), sin mover nada.
    var card = svg.closest(".emapcard"), sel = ELEC.pin >= 0 || ELEC.hd > 0 || ELEC.sd >= 0, wide = !sel && !(idle && elecIdle());
    // El ancho y el alto disponibles para el acercamiento se miden una vez, al escoger: medirlos en cada «pasar el cursor»
    // leía el ancho a medio camino de la transición y el acercamiento cambiaba de destino y volvía a empezar (se veía raro)
    if (card) { if (!wide && (card.classList.contains("ewide") || !svg.__cw)) { svg.__cw = mapWidth(svg, false); svg.__mh = mapRoom(svg); } card.classList.toggle("ewide", wide); card.classList.toggle("ehov", wide && !idle); }
    if (box.__out) { box.__out.cancel(); box.__out = null; }
    if (idle && !box.classList.contains("idle") && box.firstChild && svg.classList.contains("zoomed") && !calmNow() && box.animate) {
      // al volver a toda la isla, el recuadro de lo escogido se desvanece al mismo paso que el mapa se aleja; en el teléfono
      // (recuadro debajo del mapa) también se cierra su espacio, para que lo de abajo suba sin saltos
      var out = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ZDUR, easing: ZEASE, fill: "forwards" }), scA = null, gapA = null;
      if (narrowMap()) { var sc = box.parentNode, rg = parseFloat(getComputedStyle(sc.parentNode).rowGap) || 0; sc.style.overflow = "hidden"; scA = sc.animate([{ height: sc.offsetHeight + "px" }, { height: "0px" }], { duration: ZDUR, easing: ZEASE, fill: "forwards" }); gapA = gapAnim(sc, rg, true); }
      box.__out = out;
      out.oncancel = function () { if (scA) { scA.cancel(); gapA && gapA.cancel(); box.parentNode.style.overflow = ""; } };
      out.onfinish = function () { box.__out = null; out.cancel(); if (scA) { scA.cancel(); gapA && gapA.cancel(); box.parentNode.style.overflow = ""; } box.className = "einfo idle"; var ni = elecIdle(); box.innerHTML = ni; box.__h = ni; box.__f = box.firstChild; };
    } else if (!idle && sel && box.classList.contains("idle") && (!svg.classList.contains("zoomed") || svg.__free) && svg.__vb && !calmNow() && box.animate) {
      // al escoger desde toda la isla, el recuadro aparece poco a poco mientras el mapa se acerca (y en el teléfono se abre su espacio)
      box.className = "einfo"; box.innerHTML = html; box.__h = html; box.__f = box.firstChild;
      box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ZDUR, easing: ZEASE });
      if (narrowMap()) { var sc2 = box.parentNode, rg2 = parseFloat(getComputedStyle(sc2.parentNode).rowGap) || 0, h2 = sc2.offsetHeight; sc2.style.overflow = "hidden"; var inA = sc2.animate([{ height: "0px" }, { height: h2 + "px" }], { duration: ZDUR, easing: ZEASE }); gapAnim(sc2, rg2, false); inA.onfinish = inA.oncancel = function () { sc2.style.overflow = ""; }; }
    } else if (idle && box.classList.contains("idle") && box.firstChild) { /* keep idle content as is */ } else { box.className = "einfo" + (idle ? " idle" : ""); var nh = html || elecIdle(); /* no rehacer el recuadro si no cambió: perdería el clic en sus enlaces */ if (box.__h !== nh || box.__f !== box.firstChild) { box.innerHTML = nh; box.__h = nh; box.__f = box.firstChild; } }
    Array.prototype.forEach.call(document.querySelectorAll("#elec .elegend button, #elec .emap [data-sd]"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.sd === ELEC.sd || +b.dataset.sd === ELEC.sd2)); });
    // distritos representativos escogidos: el del círculo tocado, o todos los del municipio tocado
    var hds = ELEC.hd > 0 ? [ELEC.hd] : ELEC.pin >= 0 && ELEC.mode === "house" ? housesOf(G.munis[ELEC.pin]).map(function (x) { return x[0]; }) : [];
    Array.prototype.forEach.call(svg.querySelectorAll("[data-hd]"), function (b) { b.setAttribute("aria-pressed", String(hds.indexOf(+b.dataset.hd) >= 0)); });
    Array.prototype.forEach.call(svg.querySelectorAll(".mlab text"), function (t) { t.classList.toggle("dim", !!set && !set[+t.dataset.i]); });
    // borde del municipio escogido, encima de todo (sus vecinos, dibujados después, tapaban parte del borde)
    var po = svg.querySelector(".mpin"); if (po) { if (ELEC.pin >= 0) po.setAttribute("d", G.munis[ELEC.pin].d); else po.removeAttribute("d"); }
    elecZoom(svg, zoomSet());
  }
  // ---------- acercamiento al distrito escogido ----------
  // Senatoriales: el distrito escogido en la leyenda, en su círculo o al tocar un municipio.
  // Representativos: el distrito del municipio tocado; si no hay, el senatorial escogido en la leyenda.
  function zoomSet() {
    var G = D.map, set = null, region = ELEC.mode === "sen";
    if (ELEC.mode === "mun") { if (ELEC.pin >= 0) { set = {}; set[ELEC.pin] = 1; } }
    else if (!region && ELEC.pin >= 0) { var mu = G.munis[ELEC.pin]; set = {}; G.munis.forEach(function (o, k) { if (housesOf(o).some(function (a) { return housesOf(mu).some(function (b) { return b[0] === a[0]; }); })) set[k] = 1; }); }
    else if (!region && ELEC.hd > 0) set = hdMunis(ELEC.hd);
    else if (ELEC.sd >= 0) set = sdMunis();
    return set;
  }
  // Municipios del distrito escogido (y del segundo, si se tocó un municipio que está en dos)
  function sdMunis() {
    var G = D.map, sds = [G.order[ELEC.sd]].concat(ELEC.sd2 >= 0 ? [G.order[ELEC.sd2]] : []), set = {};
    G.munis.forEach(function (o, k) { if (areasOf(o).some(function (a) { return sds.indexOf(a) >= 0; })) set[k] = 1; });
    return set;
  }
  function muBox(mu) {
    if (!mu.__b) { var b = [1e9, 1e9, -1e9, -1e9], n = mu.d.match(/-?\d+(\.\d+)?/g) || []; for (var j = 0; j + 1 < n.length; j += 2) { var x = +n[j], y = +n[j + 1]; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } mu.__b = b; }
    return mu.__b;
  }
  // el acercamiento y el alejamiento duran lo mismo y con la misma curva (aceleración y frenado) que todo lo que los acompaña
  var ZDUR = 1100, ZEASE = "cubic-bezier(.65, 0, .35, 1)";
  // el espacio entre filas no se puede encoger con un margen negativo en una fila vacía: se sube lo que va debajo
  function gapAnim(sc, rg, closing) {
    var nx = sc.nextElementSibling; if (!nx || !rg || !nx.animate) return null;
    var m = parseFloat(getComputedStyle(nx).marginTop) || 0, a = [{ marginTop: m + "px" }, { marginTop: (m - rg) + "px" }];
    return nx.animate(closing ? a : a.reverse(), { duration: ZDUR, easing: ZEASE, fill: closing ? "forwards" : "none" });
  }
  function narrowMap() { return !!(window.matchMedia && matchMedia("(max-width: 900px)").matches); }
  function calmNow() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  // ancho que tendrá el mapa con o sin el recuadro al lado (en el escritorio, sin nada escogido el mapa ocupa todo el ancho)
  function mapWidth(svg, wide) {
    var c = svg.closest(".emapcard"); if (!c || c.classList.contains("ewide") === wide) return svg.clientWidth;
    c.style.transition = "none"; c.classList.toggle("ewide", wide); var w = svg.clientWidth; c.classList.toggle("ewide", !wide); void c.offsetWidth; c.style.transition = "";
    return w;
  }
  // Alto máximo del mapa acercado en el escritorio: 7/10 de la pantalla, sin pasar del borde de abajo de la ventana
  function mapRoom(svg) { var vh = window.innerHeight || 800, top = Math.max(0, svg.getBoundingClientRect().top); return Math.max(220, Math.min(vh * .7, vh - top - 16)); }
  function zoomBox(set, svg) {
    var G = D.map, full = [0, 0, G.w, G.h]; if (!set) return full;
    var b = [1e9, 1e9, -1e9, -1e9]; Object.keys(set).forEach(function (k) { var m = muBox(G.munis[+k]); b[0] = Math.min(b[0], m[0]); b[1] = Math.min(b[1], m[1]); b[2] = Math.max(b[2], m[2]); b[3] = Math.max(b[3], m[3]); });
    if (b[0] > b[2]) return full;
    // El distrito entero llena el ancho del mapa, con un margen y nunca más de 4 aumentos. Para que uno alto
    // (Mayagüez, de costa a costa) se acerque tanto como uno ancho, el mapa se hace más alto mientras está
    // acercado, hasta 7/10 del alto de la pantalla. El distrito queda centrado (aunque se vea mar a un lado).
    // En el teléfono (mapa arriba y recuadro debajo) el mapa deja ver el comienzo del recuadro de lo escogido.
    var cw = (svg && (svg.__cw || svg.clientWidth)) || 800, vh = window.innerHeight || 800, narrow = window.matchMedia && matchMedia("(max-width: 900px)").matches, maxH = narrow ? Math.max(200, vh - 330) : (svg && svg.__mh) || vh * .7, w = (b[2] - b[0]) * 1.2 + 12, h = (b[3] - b[1]) * 1.2 + 12;
    w = Math.max(w, G.w / 4);
    if (ELEC.mode === "mun") h = Math.max(h, w * .62); // un solo municipio: que se vea también lo que tiene arriba y abajo
    var ar = Math.min(G.w / G.h, Math.max(w / h, cw / maxH));
    w = Math.max(w, h * ar); h = w / ar;
    if (w >= G.w) return full;
    var x = (b[0] + b[2]) / 2 - w / 2, y = (b[1] + b[3]) / 2 - h / 2;
    return [x, y, w, h];
  }
  function zoomApply(svg, v) {
    var G = D.map, z = G.w / v[2], s = 1 / z, sb = 1 / Math.sqrt(z);
    svg.setAttribute("viewBox", v.map(function (n) { return n.toFixed(2); }).join(" "));
    svg.style.setProperty("--z", z.toFixed(4));
    // las rayas y los puntos guardan su tamaño en pantalla; los círculos de cada distrito crecen un poco
    Array.prototype.forEach.call(svg.querySelectorAll("pattern"), function (p) { p.setAttribute("patternTransform", (p.id === "edots" ? "" : "rotate(45) ") + "scale(" + s.toFixed(4) + ")"); });
    Array.prototype.forEach.call(svg.querySelectorAll(".bd [data-x]"), function (g) { g.setAttribute("transform", "translate(" + g.dataset.x + " " + g.dataset.y + ") scale(" + sb.toFixed(4) + ")"); });
    svg.__vb = v;
    // los nombres se vuelven a acomodar solo cuando el aumento cambió lo suficiente; entre medio crecen con el mapa
    if (z < labZ(svg) ? svg.__lz : !svg.__lz || Math.abs(z / svg.__lz - 1) > .1) muLabels(svg);
  }
  // ---------- nombres de los municipios ----------
  // Aparecen al acercar el mapa: cada nombre sale cuando cabe entero dentro de su municipio (en una o dos líneas) sin
  // tapar el círculo de un distrito, así que con toda la isla a la vista el mapa queda limpio.
  // En la pestaña Municipios, en pantallas anchas, salen desde el principio donde quepan (en el teléfono solo cabía uno).
  var LABZ = 1.25;
  function labZ(svg) { return ELEC.mode === "mun" && svg.clientWidth > 600 ? 0 : LABZ; }
  function muPts(mu) { if (!mu.__p) { var n = mu.d.match(/-?\d+(\.\d+)?/g).map(Number); mu.__p = []; for (var j = 0; j + 1 < n.length; j += 2) mu.__p.push([n[j], n[j + 1]]); } return mu.__p; }
  // tramo más ancho del municipio a la altura y
  function muChord(mu, y) {
    var P = muPts(mu), xs = [], best = null;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort(function (a, b) { return a - b; });
    for (var k = 0; k + 1 < xs.length; k += 2) if (!best || xs[k + 1] - xs[k] > best[1] - best[0]) best = [xs[k], xs[k + 1]];
    return best;
  }
  // lugar para un texto de tw × th dentro del municipio, lo más cerca posible de su centro y sin tocar los círculos
  function muSpot(mu, tw, th, circ) {
    var b = muBox(mu), mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, best = null, bd = 1e9, N = 16;
    for (var q = 0; q <= N; q++) {
      var y = b[1] + th / 2 + (b[3] - b[1] - th) * q / N, lo = -1e9, hi = 1e9;
      for (var t = -1; t <= 1; t++) { var c = muChord(mu, y + t * th * .45); if (!c) { hi = -1e9; break; } lo = Math.max(lo, c[0]); hi = Math.min(hi, c[1]); }
      if (hi - lo < tw) continue;
      [Math.max(lo + tw / 2, Math.min(hi - tw / 2, mx)), (lo + hi) / 2, lo + tw / 2, hi - tw / 2].forEach(function (x) {
        var d = Math.hypot(x - mx, y - my); if (d >= bd) return;
        if (circ.some(function (c) { return Math.hypot(Math.max(0, Math.abs(c[0] - x) - tw / 2), Math.max(0, Math.abs(c[1] - y) - th / 2)) < c[2]; })) return;
        bd = d; best = [x, y];
      });
    }
    return best;
  }
  function muLabels(svg) {
    var g = svg.querySelector(".mlab"), G = D.map, v = svg.__vb; if (!g || !v) return;
    var z = G.w / v[2], out = "";
    if (z < labZ(svg)) { g.innerHTML = ""; svg.__lz = 0; return; }
    svg.__lz = z;
    var px = v[2] / (svg.clientWidth || 800), cx = muLabels.c || (muLabels.c = document.createElement("canvas").getContext("2d")), fam = getComputedStyle(g).fontFamily, sb = 1 / Math.sqrt(z);
    var circ = Array.prototype.map.call(svg.querySelectorAll(".bd [data-x]"), function (b) { return [+b.dataset.x, +b.dataset.y, +b.querySelector("circle").getAttribute("r") * sb + 2 * px]; });
    var ps = svg.querySelectorAll("path.m");
    cx.font = "600 100px " + fam;
    G.munis.forEach(function (mu, i) {
      var opts = [[mu.n]], cut = -1, mid = mu.n.length / 2;
      for (var k = 0; k < mu.n.length; k++) if (mu.n.charAt(k) === " " && (cut < 0 || Math.abs(k - mid) < Math.abs(cut - mid))) cut = k;
      if (cut > 0) opts.push([mu.n.slice(0, cut), mu.n.slice(cut + 1)]);
      [13, 11.5, 10].some(function (f) {
        return opts.some(function (l) {
          var fs = f * px, tw = Math.max.apply(null, l.map(function (t) { return cx.measureText(t).width; })) / 100 * fs + 3 * px, s = muSpot(mu, tw, l.length * fs * 1.12, circ);
          if (!s) return false;
          var y0 = s[1] - (l.length - 1) * fs * .56 + fs * .36;
          out += '<text data-i="' + i + '"' + (ps[i].classList.contains("dim") ? ' class="dim"' : '') + ' font-size="' + fs.toFixed(3) + '" stroke-width="' + (2.4 * px).toFixed(3) + '">' + l.map(function (t, q) { return '<tspan x="' + s[0].toFixed(2) + '" y="' + (y0 + q * fs * 1.12).toFixed(2) + '">' + esc(t) + '</tspan>'; }).join("") + '</text>';
          return true;
        });
      });
    });
    g.innerHTML = out;
  }
  // ---------- acercamiento libre: dos dedos (o Ctrl + rueda / pellizco del panel táctil en el escritorio) ----------
  // Sirve desde el principio, sin escoger nada. Desde entonces la vista es de la persona (svg.__free): escoger un
  // municipio no la mueve, salvo que su distrito se vea mejor más de cerca. «Ver toda la isla» la devuelve.
  function mapMaxZ(svg) { return Math.max(5, Math.min(10, 6.5 * D.map.w / (svg.clientWidth || 800))); }
  // alto del marco en pantalla: crece para que haya dónde moverse, pero solo hasta donde llega la isla por debajo
  // (y = borde de arriba de la vista). Así el punto señalado no se corre y no queda un hueco debajo del mapa
  function freeH(svg, w, z, y) {
    var h0 = w * D.map.h / D.map.w, vh = window.innerHeight || 800, H = narrowMap() ? Math.min(Math.max(200, vh - 330), w) : (svg.__mh || (svg.__mh = mapRoom(svg)));
    return Math.min(Math.max(h0, H), Math.max(h0, (D.map.h - Math.max(0, y)) * z * w / D.map.w));
  }
  // estado al empezar: qué punto del mapa está bajo (x, y) de la pantalla, con cuánto aumento y qué alto
  function freeStart(svg, x, y) {
    if (svg.__raf) { cancelAnimationFrame(svg.__raf); svg.__raf = 0; }
    var r = svg.getBoundingClientRect(), v = svg.__vb, z = D.map.w / v[2];
    return { w: r.width, z: z, dh: r.height - freeH(svg, r.width, z, v[1]), px: v[0] + (x - r.left) / r.width * v[2], py: v[1] + (y - r.top) / r.width * v[2] };
  }
  // deja ese punto bajo (x, y) con el aumento z
  function freeTo(svg, s, x, y, z) {
    var G = D.map; z = Math.max(1, Math.min(Math.max(mapMaxZ(svg), s.z), z));
    var r = svg.getBoundingClientRect(), w = G.w / z, near = Math.max(0, 1 - Math.abs(Math.log(z / s.z)) / Math.log(1.6)), ay = s.py - (y - r.top) / s.w * w;
    function high(a) { return w * (freeH(svg, s.w, z, a) + (z > 1 ? s.dh * near : 0)) / s.w; }
    // cuánto mar se puede ver más allá de la isla: nada con toda la isla a la vista, y hasta media vista desde el
    // doble. Igual a lo ancho y a lo alto: al acercar, el punto señalado se queda en su sitio desde el primer paso
    // (si ya lo había arrastrado, lo mismo que deja el arrastre, para que no salte)
    var m = svg.__moved ? .66 : .5 * Math.min(1, z - 1);
    function lim(a, size, full, m) { var lo = -size * m, hi = full - size * (1 - m); return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, a)); }
    ay = lim(ay, high(ay), G.h, m);
    svg.__free = true; svg.__zt = null;
    zoomApply(svg, [lim(s.px - (x - r.left) / s.w * w, w, G.w, m), ay, w, high(ay)]);
    svg.classList.toggle("zoomed", z > 1.001);
    var rb = document.querySelector("#elec .ezout"); if (rb) rb.disabled = z <= 1.001 && !zoomSet() && !svg.__moved;
  }
  function freeEnd(svg) {
    if (svg.__vb[2] > D.map.w / 1.04 && !zoomSet()) { svg.__free = svg.__moved = false; svg.__zt = null; elecZoom(svg, null); }
    muLabels(svg);
  }
  function elecPinch(svg) {
    if (!svg) return;
    // toda la tarjeta sirve, no solo el dibujo: en un teléfono el mapa es bajito y, si un dedo caía fuera, se ampliaba
    // la página entera en vez del mapa
    var s = null, wt = 0, box = svg.closest(".mapcol") || svg;
    function two(T) { return { x: (T[0].clientX + T[1].clientX) / 2, y: (T[0].clientY + T[1].clientY) / 2, d: Math.max(10, Math.hypot(T[0].clientX - T[1].clientX, T[0].clientY - T[1].clientY)) }; }
    // los dedos que empezaron sobre la tarjeta del mapa (cada uno puede estar en un municipio distinto: targetTouches no sirve)
    function on(e) { return Array.prototype.filter.call(e.touches, function (t) { return box.contains(t.target); }); }
    function start(T) { var q = T.length > 1 ? two(T) : { x: T[0].clientX, y: T[0].clientY, d: 0 }; s = freeStart(svg, q.x, q.y); s.d = q.d; }
    box.addEventListener("touchstart", function (e) {
      var T = on(e); if (T.length < 2) return; // un dedo: desplaza la página o, acercado, mueve el mapa (elecPan)
      e.preventDefault(); EDRAG = null; ELEC.pinch = true; svg.classList.remove("panning"); start(T);
    }, { passive: false });
    box.addEventListener("touchmove", function (e) {
      if (!s) { if (EDRAG && EDRAG.moved && e.cancelable) e.preventDefault(); return; } // el dedo ya mueve el mapa: la página no se desplaza
      e.preventDefault();
      var T = on(e);
      if (T.length > 1 && s.d) { var q = two(T); freeTo(svg, s, q.x, q.y, s.z * q.d / s.d); }
      else if (T.length === 1 && !s.d) freeTo(svg, s, T[0].clientX, T[0].clientY, s.z);
    }, { passive: false });
    function end(e) {
      if (!s) return;
      var T = on(e); if (T.length) { start(T); return; } // al levantar un dedo, el otro sigue moviendo el mapa
      s = null; ELEC.pinch = false; ELEC.noclick = Date.now() + 350; freeEnd(svg);
    }
    box.addEventListener("touchend", end); box.addEventListener("touchcancel", end);
    // la rueda sirve en toda la tarjeta: el mapa acercado llega hasta sus bordes
    box.addEventListener("wheel", function (e) {
      if (!e.ctrlKey) return; e.preventDefault();
      var w = freeStart(svg, e.clientX, e.clientY); freeTo(svg, w, e.clientX, e.clientY, w.z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .01));
      clearTimeout(wt); wt = setTimeout(function () { freeEnd(svg); }, 180);
    }, { passive: false });
  }
  // Mover el mapa con el dedo o el ratón, siempre: también con toda la isla a la vista (pedido del dueño, 28 dic. 2026).
  // Un arrastre no cuenta como toque. En el teléfono, sin acercar, el dedo mueve el mapa solo si empieza hacia los
  // lados; hacia arriba o abajo desplaza la página, para que nadie se quede atrapado en el mapa al bajar.
  var EDRAG = null;
  function elecPan(root) {
    root.addEventListener("pointerdown", function (e) {
      // con el ratón, también desde el mar que queda entre el marco del mapa y el borde de la tarjeta
      var svg = e.target.closest && e.target.closest(".emap") || (e.pointerType === "mouse" && e.target.matches && e.target.matches(".mapcol, .emapwrap") ? root.querySelector(".emap") : null); if (!svg || !svg.__vb || ELEC.pinch || (e.pointerType === "mouse" && e.button !== 0)) return;
      EDRAG = { svg: svg, x: e.clientX, y: e.clientY, vb: svg.__vb.slice(), k: svg.__vb[2] / svg.getBoundingClientRect().width, id: e.pointerId, moved: false };
    });
    root.addEventListener("pointermove", function (e) {
      if (!EDRAG || e.pointerId !== EDRAG.id) return;
      var dx = e.clientX - EDRAG.x, dy = e.clientY - EDRAG.y;
      if (!EDRAG.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      if (!EDRAG.moved && e.pointerType === "touch" && !EDRAG.svg.classList.contains("zoomed") && Math.abs(dy) > Math.abs(dx)) { EDRAG = null; return; }
      if (!EDRAG.moved) {
        // sin nada escogido, la vista pasa a ser de la persona: se queda donde la dejó hasta «Ver toda la isla»
        EDRAG.svg.__moved = true; if (!zoomSet()) { EDRAG.svg.__free = true; EDRAG.svg.__zt = null; }
        var rb = document.querySelector("#elec .ezout"); if (rb) rb.disabled = false;
        EDRAG.moved = true; try { EDRAG.svg.setPointerCapture(e.pointerId); } catch (x) {} EDRAG.svg.classList.add("panning"); if (EDRAG.svg.__raf) { cancelAnimationFrame(EDRAG.svg.__raf); EDRAG.svg.__raf = 0; } }
      var G = D.map, v = EDRAG.vb, x = v[0] - dx * EDRAG.k, y = v[1] - dy * EDRAG.k;
      // sin salirse de la isla: al menos un tercio del recuadro sigue sobre el mapa
      x = Math.min(Math.max(x, -v[2] * .66), G.w - v[2] * .34); y = Math.min(Math.max(y, -v[3] * .66), G.h - v[3] * .34);
      zoomApply(EDRAG.svg, [x, y, v[2], v[3]]);
    });
    function end(e) {
      if (!EDRAG || (e && e.pointerId !== EDRAG.id)) return;
      if (EDRAG.moved) { ELEC.noclick = Date.now() + 400; EDRAG.svg.classList.remove("panning"); }
      EDRAG = null;
    }
    root.addEventListener("pointerup", end); root.addEventListener("pointercancel", end);
    // el toque que cierra un arrastre no escoge el municipio que quedó debajo
    root.addEventListener("click", function (e) { if (Date.now() < (ELEC.noclick || 0) && e.target.closest && e.target.closest(".emap")) { e.stopPropagation(); e.preventDefault(); ELEC.noclick = 0; } }, true);
  }
  function elecZoom(svg, set) {
    var free = svg.__free && svg.__vb, from = svg.__vb, to = free ? from : zoomBox(set, svg), near = to[2] < D.map.w - .01, rb = document.querySelector("#elec .ezout"), calm = calmNow();
    var wr = svg.closest(".emapwrap"), was = !!(wr && wr.__sel), zoomed = !!set && (near || !!free);
    if (wr) wr.__sel = zoomed;
    if (!free && !(svg.__zt && svg.__zt.join() === to.join())) svg.__moved = false;
    if (rb) rb.disabled = !near && !zoomed && !svg.__moved;
    svg.classList.toggle("zoomed", near);
    // con algo escogido, la leyenda se quita: debajo del mapa queda el recuadro de lo escogido. Al volver a toda la isla,
    // la leyenda se abre poco a poco mientras el mapa se aleja, sin empujar de golpe lo de abajo
    var mf = wr && wr.querySelector(".mapfoot");
    if (mf && mf.__in) { mf.__in.cancel(); mf.__in = null; }
    if (mf && !was && zoomed && from && !calm && mf.animate) {
      // al acercar, la leyenda se cierra poco a poco y se quita al final
      var mh0 = mf.offsetHeight; mf.style.overflow = "hidden";
      var ca = mf.animate([{ height: mh0 + "px", opacity: 1, marginTop: "2px" }, { height: "0px", opacity: 0, marginTop: "-10px" }], { duration: ZDUR, easing: ZEASE, fill: "forwards" });
      mf.__in = ca;
      ca.onfinish = function () { mf.__in = null; wr.classList.add("zoomed"); ca.cancel(); mf.style.overflow = ""; };
      ca.oncancel = function () { mf.style.overflow = ""; };
    } else if (wr) wr.classList.toggle("zoomed", zoomed);
    if (mf && was && !zoomed && from && !calm && mf.animate) {
      var mh = mf.offsetHeight; mf.style.overflow = "hidden";
      var fa = mf.animate([{ height: "0px", opacity: 0, marginTop: "-10px" }, { height: mh + "px", opacity: 1, marginTop: "2px" }], { duration: ZDUR, easing: ZEASE });
      fa.onfinish = fa.oncancel = function () { mf.style.overflow = ""; };
    }
    if (free) return; // la vista la puso la persona con los dedos: se queda donde está
    if (svg.__zt && svg.__zt.join() === to.join()) return;
    svg.__zt = to; if (svg.__raf) cancelAnimationFrame(svg.__raf);
    if (!from || calm) { zoomApply(svg, to); return; }
    // lento y suave (1.1 s, aceleración y frenado), para que el ojo siga el movimiento, al acercar y al alejar
    var t0 = 0;
    function step(t) {
      if (!t0) t0 = t; var k = Math.min(1, (t - t0) / ZDUR), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      zoomApply(svg, from.map(function (a, j) { return a + (to[j] - a) * e; }));
      if (k < 1) svg.__raf = requestAnimationFrame(step); else { svg.__raf = 0; setTimeout(function () { if (svg.isConnected && !svg.__raf) muLabels(svg); }, 60); }
    }
    svg.__raf = requestAnimationFrame(step);
  }
  function elecIdle() {
    // Sin selección no hay recuadro, en ningún cuatrienio (las reglas y el reparto están en la ventana de cada cuerpo)
    return "";
  }
  function seatBars(yr) {
    function one(ch, name, base, dist) {
      var lt = yr && legById[ch + "-" + yr], tot = (lt && lt.seats_total) || base, al = tot - dist;
      return '<div class="sbar"><b>' + esc(name) + ' · ' + tot + '</b><div><span class="s-d" style="flex:' + dist + '">' + esc(tt("elecBarD", { n: dist })) + '</span><span class="s-al" style="flex:' + al + '">' + esc(tt("elecBarAl", { n: al })) + '</span></div></div>';
    }
    return '<div class="seatbars">' + one("senate", tt("elecSenate"), 27, 16) + one("house", tt("elecHouse"), 51, 40) + '</div>';
  }
  function munisPanel() {
    var MY = D.mayors, pop = MY.pop || {}, names = Object.keys(pop), cnt = { 17: [], 16: [], 14: [], 12: [], 5: [] }, tot = 0, rules = "";
    names.forEach(function (n) { var s = legSize(pop[n], n); cnt[s].push(n); tot += s; });
    [1, 2, 3, 4, 5, 6].forEach(function (k) { rules += '<div class="rule"><span class="n">' + k + '</span><div><h4>' + esc(tt("mu" + k + "h")) + '</h4><p>' + esc(tt("mu" + k + "p")) + '</p></div></div>'; });
    var pc = {}; Object.keys(MY.rows).forEach(function (m) { pc[MY.rows[m].p] = (pc[MY.rows[m].p] || 0) + 1; });
    var right = '<h3>' + esc(tt("muSizeH")) + '</h3><div class="msize">' + [17, 16, 14, 12, 5].map(function (s) {
      return '<div><div class="byh"><span>' + esc(s === 17 || s === 5 ? tt("mlN", { n: s }) : tt("muSizeRow", { s: s, r: tt("muRange" + s) })) + '</span><b>' + cnt[s].length + '</b></div><span class="mbar"><i style="width:' + (cnt[s].length / names.length * 100).toFixed(1) + '%"></i></span><small>' + esc(cnt[s].sort(function (a, b) { return a.localeCompare(b, "es"); }).join(", ")) + '</small></div>';
    }).join("") + '</div><p class="note">' + esc(tt("muSizeNote", { t: fmtN(tot) })) + '</p>';
    right += '<h3>' + esc(tt("muNowH")) + '</h3><p class="igseats">' + Object.keys(pc).sort(function (a, b) { return pc[b] - pc[a]; }).map(function (p) { return '<span><i class="sw" style="background:' + pcol(p) + '"></i>' + esc(p) + ' <b>' + pc[p] + '</b></span>'; }).join("") + '</p>';
    var src = D.rulesSources.munis.concat(MY.popsrc ? [MY.popsrc] : []);
    right += fuSrcBlock(fuIds(src, "u"), src.length) + '<p class="note">' + esc(tt("muNote")) + '</p>';
    return { left: '<div class="meta"><span class="tag">' + esc(tt("elecEyebrow")) + '</span></div><h2>' + esc(tt("munisTitle")) + '</h2><div class="rules">' + rules + '</div>', right: right };
  }
  function rulesPanel(seats) {
    var k, rules = "", src = D.rulesSources.seats;
    var nn = 0;
    (seats ? [4, 5, 6] : [1, 2, 3, 7, 8, "Map"]).forEach(function (k) { nn++; rules += '<div class="rule"><span class="n">' + nn + '</span><div><h4>' + esc(tt("rl" + k + "h")) + '</h4><p>' + esc(tt(k === "Map" ? "elecMapNote" : "rl" + k + "p")) + '</p></div></div>'; });
    var bars = seatBars();
    return { left: '<div class="meta"><span class="tag">' + esc(tt("elecEyebrow")) + '</span></div><h2>' + esc(tt(seats ? "seatsTitle" : "rulesTitle")) + '</h2><div class="rules">' + rules + '</div>',
      right: '<h3>' + esc(tt("rulesSeats")) + '</h3>' + bars + fuSrcBlock(fuIds(src, "u"), src.length) + '<p class="note">' + esc(tt("rulesNote")) + '</p>' };
  }
  // ---------- term selector and government infographic ----------
  function allGovs() { return D.governors.concat((D.cabinet && D.cabinet.extra_govs) || []); }
  function govOfTerm(yr) { var s = yr + "-01-02"; return allGovs().filter(function (g) { return g.start <= s && (!g.end || g.end > s); })[0]; }
  function termYears() { return D.legislature.filter(function (t) { return t.chamber === "senate"; }).map(function (t) { return t.start.slice(0, 4); }).sort().reverse(); }
  // Cuatrienio de un cargo que va de a a b: el escogido, si cae adentro; si no, en el que empezó
  function termIn(a, b) {
    var s = ELEC.term + "-01-02", ys = termYears(); if (a <= s && (!b || b > s)) return ELEC.term;
    return ys.filter(function (y) { return y <= a.slice(0, 4); })[0] || ys[ys.length - 1];
  }
  function termBar() {
    var ys = termYears(), y0 = FX.term() || ELEC.term, g0 = govOfTerm(y0);
    function sw(g) { return g ? '<i class="sw" style="background:' + pcol(g.party) + '"></i>' : ''; }
    var h = '<div class="tdd"><button type="button" class="tddb" data-tdd aria-expanded="false" aria-controls="tddm"><small>' + esc(tt("igTermLbl")) + '</small>' + sw(g0) + y0 + '\u2013' + (+y0 + 4) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="tddm" id="tddm" role="group" aria-label="' + esc(tt("igTermAria")) + '" hidden>';
    ys.forEach(function (y, i) {
      h += '<button type="button" class="tchip" data-term="' + y + '" aria-pressed="' + (y === y0) + '">' + sw(govOfTerm(y)) + y + '\u2013' + (+y + 4) + (i === 0 ? '<em>' + esc(tt("igCurrent")) + '</em>' : '') + '</button>';
    });
    return h + '<p>' + esc(tt("igTermColor")) + '</p></div></div>';
  }
  function leadersOf(M) {
    if (!M) return [];
    var out = [], L = M.members.filter(function (m) { return m.role_en; });
    function pick(re, n) { L.filter(function (m) { return re.test(m.role_en); }).slice(0, n).forEach(function (m) { if (out.indexOf(m) < 0) out.push(m); }); }
    pick(/^(President of|Speaker of)/, 1); pick(/^Majority (Leader|spokesperson)/, 1); pick(/^Minority Leader|^[A-Z]+ spokesperson$/, 3);
    return out;
  }
  function seatCounts(ch, yr) {
    var M = D.members[ch + "-" + yr], lt = legById[ch + "-" + yr], c = {}, arr = [];
    if (M) M.members.forEach(function (m) { c[m.party] = (c[m.party] || 0) + 1; });
    else if (lt && lt.seats) lt.seats.forEach(function (q) { c[q.party] = q.n; });
    else return null;
    Object.keys(c).forEach(function (k) { arr.push({ party: k, n: c[k] }); });
    arr.sort(function (a, b) { return b.n - a.n; }); return arr;
  }
