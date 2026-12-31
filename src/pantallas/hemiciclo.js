  function chamberCard(ch, yr) {
    var id = ch + "-" + yr, lt = legById[id], M = D.members[id], sc = seatCounts(ch, yr), name = ch === "senate" ? tt("elecSenate") : tt("elecHouse");
    var h = '<div class="igch"><div class="igch-h"><h4><button type="button" class="hxbtn" data-hx="' + ch + '" aria-haspopup="dialog" title="' + esc(tt("hxOpen")) + '">' + esc(name) + '<span aria-hidden="true">&#10530;</span></button></h4>' + (yr === CAL_TERM ? sessDot(ch) : '') + (lt ? '<span class="igmaj"><i class="sw" style="background:' + pcol(lt.party) + '"></i>' + esc(lt.party + " " + tt(lt.plurality ? "igPlu" : "igMaj")) + '</span>' : '') + '</div>';
    if (sc) {
      var list = []; sc.forEach(function (q) { for (var k = 0; k < q.n; k++) list.push({ party: q.party, name: pname(q.party) }); });
      h += '<div class="hemiw" data-hx="' + ch + '" role="button" tabindex="0" aria-label="' + esc(tt("hxOpen") + ": " + name) + '">' + hemiSvg(list, null) + '</div><p class="igseats">' + sc.map(function (q) { return '<span><i class="sw" style="background:' + pcol(q.party) + '"></i>' + esc(q.party) + ' <b>' + q.n + '</b></span>'; }).join("") + '</p>';
    } else h += '<p class="note">' + esc(tt("igNoSeats")) + '</p>';
    if (M) {
      var d = 0, a = 0, x = 0; M.members.forEach(function (m) { if (m.seat === "d") d++; else if (m.added) x++; else a++; });
      h += '<p class="igow">' + esc(tt("igHowTxt", { d: d, a: a }) + (x ? tt("igHowAdd", { x: x }) : "")) + '</p>';
    }
    return h + '</div>';
  }
  // ---------- expanded hemicycle with names ----------
  function hxData(kind) {
    var yr = ELEC.term, es = lang === "es", out = { items: [], title: "", word: tt("seatWord"), names: true };
    if (kind === "mayors") {
      var MY = D.mayors, rows = MY.rows, names = Object.keys(rows).sort(function (a, b) { return a.localeCompare(b, "es"); }), order = ["PNP", "PPD", "PIP", "MVC", "PD", "Ind."], cnt = {};
      names.forEach(function (m) { cnt[rows[m].p] = (cnt[rows[m].p] || 0) + 1; });
      Object.keys(cnt).sort(function (a, b) { var ia = order.indexOf(a), ib = order.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }).forEach(function (p) { names.forEach(function (m) { if (rows[m].p === p) out.items.push({ party: p, name: rows[m].m, sub: m, muni: m }); }); });
      out.title = tt("myH") + " · " + yr + "–" + (+yr + 4); out.word = tt("myWord"); out.note = tt("hxMyNote"); return out;
    }
    var id = kind + "-" + yr, M = D.members[id], sc = seatCounts(kind, yr);
    out.title = (kind === "senate" ? tt("elecSenate") : tt("elecHouse")) + " · " + yr + "–" + (+yr + 4);
    if (!sc) return out;
    if (M) {
      sc.forEach(function (q) {
        M.members.filter(function (m) { return m.party === q.party; }).sort(function (a, b) { return (a.seat === b.seat ? 0 : a.seat === "d" ? -1 : 1) || (a.district || 0) - (b.district || 0) || String(a.area || "").localeCompare(String(b.area || "")); }).forEach(function (m) {
          var sub = m.seat === "d" ? (kind === "senate" ? tt("distSen", { a: m.area }) : tt("distHouse", { d: m.district })) : tt(m.added ? "hxAdded" : "hxAl");
          if (m.role_es) sub += " · " + (es ? m.role_es : m.role_en);
          out.items.push({ party: m.party, name: m.name, sub: sub, m: m });
        });
      });
    } else { out.names = false; sc.forEach(function (q) { for (var k = 0; k < q.n; k++) out.items.push({ party: q.party, name: "", sub: pname(q.party) }); }); }
    return out;
  }
  function hxWrap(name, maxW, fs) {
    var words = String(name).replace(/"/g, "”").split(/\s+/), lines = [], cur = "", cw = fs * .56;
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (t.length * cw <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } });
    if (cur) lines.push(cur); return lines;
  }
  function hxSvg(d) {
    var N = d.items.length, W = 1200, cx = 600, rout, gap = 8, D, step, rs, caps, i, j;
    for (D = 140; D >= 24; D -= 2) {
      step = D + gap; rout = cx - D / 2 - 8; var rin = Math.max(rout * .3, D * 1.2); rs = []; for (var r = rout; r >= rin - .1; r -= step) rs.push(r);
      caps = rs.map(function (r) { return Math.floor(Math.PI * r / step) + 1; });
      if (caps.reduce(function (a, b) { return a + b; }, 0) >= N) break;
    }
    var tot = rs.reduce(function (a, b) { return a + b; }, 0), ns = rs.map(function (r, k) { return Math.min(caps[k], Math.round(N * r / tot)); }), diff = N - ns.reduce(function (a, b) { return a + b; }, 0);
    for (i = 0; diff !== 0 && i < 500; i++) { var k = i % rs.length; if (diff > 0 && ns[k] < caps[k]) { ns[k]++; diff--; } else if (diff < 0 && ns[k] > 2) { ns[k]--; diff++; } }
    var rad = D / 2, cy = rout + rad + 14, H = cy + rad + 18, dots = [];
    rs.forEach(function (r, k) { var n = ns[k]; for (j = 0; j < n; j++) { var th = n > 1 ? Math.PI - j * Math.PI / (n - 1) : Math.PI / 2; dots.push({ x: cx + r * Math.cos(th), y: cy - r * Math.sin(th), th: th, r: r }); } });
    dots.sort(function (a, b) { return b.th - a.th || a.r - b.r; });
    var s = '<svg class="hxsvg" viewBox="0 0 ' + W + ' ' + H.toFixed(0) + '" role="img" aria-label="' + esc(d.title) + '">';
    dots.forEach(function (p, k) {
      var m = d.items[k]; if (!m) return;
      s += '<g class="hxd" data-k="' + k + '"' + (m.name ? ' data-hxk="' + k + '" tabindex="0" role="button" aria-label="' + esc(m.name + ", " + m.party) + '"' : '') + ' style="--d:' + (k * 6) + 'ms"><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + rad.toFixed(1) + '" fill="' + pcol(m.party) + '"/><title>' + esc((m.name ? m.name + " · " : "") + m.party + " · " + m.sub) + '</title>';
      if (m.name) {
        var fs = Math.min(15, D * .17), lines;
        for (; fs > 6.5; fs -= .5) { lines = hxWrap(m.name, D * .8, fs); if (lines.length <= 3 && lines.every(function (l) { return l.length * fs * .56 <= D * .86; })) break; }
        lines = hxWrap(m.name, D * .8, fs); if (lines.length > 4) lines = lines.slice(0, 4);
        var lh = fs * 1.12, y0 = p.y - (lines.length - 1) * lh / 2 + fs * .35;
        s += '<text class="hxt" x="' + p.x.toFixed(1) + '" y="' + y0.toFixed(1) + '" font-size="' + fs.toFixed(1) + '">' + lines.map(function (l, q) { return '<tspan x="' + p.x.toFixed(1) + '" dy="' + (q ? lh.toFixed(1) : 0) + '">' + esc(l) + '</tspan>'; }).join("") + '</text>';
      }
      s += '</g>';
    });
    s += '<text x="' + cx + '" y="' + (cy - 40) + '" text-anchor="middle" font-size="64" font-family="EB Garamond,Georgia,serif" fill="#12262B">' + N + '</text><text x="' + cx + '" y="' + (cy - 10) + '" text-anchor="middle" font-size="15" letter-spacing="2" font-family="Inter,system-ui,sans-serif" fill="#3A4F54">' + esc(d.word.toUpperCase()) + '</text></svg>';
    return s;
  }
  var HX = null;
  function hxBar(cnt) { return '<div class="hxbar">' + Object.keys(cnt).map(function (p) { return '<i style="flex:' + cnt[p] + ';background:' + pcol(p) + '" title="' + esc(p + " " + cnt[p]) + '"></i>'; }).join("") + '</div><p class="igseats">' + Object.keys(cnt).map(function (p) { return '<span><i class="sw" style="background:' + pcol(p) + '"></i>' + esc(p) + ' <b>' + cnt[p] + '</b></span>'; }).join("") + '</p>'; }
  // ----- geography helpers per body -----
  function hxMapOk(kind) { if (kind === "mayors") return true; if (!D.members[kind + "-" + ELEC.term]) return false; return true; }
  function hxDistKeys(kind, mu) { return kind === "senate" ? areasOf(mu) : kind === "house" ? housesOf(mu).map(function (x) { return x[0]; }) : [mu.n]; }
  function hxMembersOfKey(kind, key) {
    var M = D.members[kind + "-" + ELEC.term]; if (!M) return [];
    return M.members.filter(function (m) { return m.seat === "d" && (kind === "senate" ? m.area === key : m.district === key); });
  }
  function hxMuniParties(kind, mu) {
    if (kind === "mayors") { var r = D.mayors.rows[mu.n]; return r ? [r.p] : []; }
    var ps = []; hxDistKeys(kind, mu).forEach(function (k) { hxMembersOfKey(kind, k).forEach(function (m) { if (ps.indexOf(m.party) < 0) ps.push(m.party); }); }); return ps;
  }
  function hxItemIndex(m) { for (var i = 0; i < HX.data.items.length; i++) if (HX.data.items[i].m === m) return i; return -1; }
  // ----- related sets for highlighting -----
  function hxRel() {
    var H = HX, s = H.sel, G = D.map, munis = {}, ks = {};
    if (!s) return null;
    if (H.kind === "mayors") { var n = s.t === "u" ? s.n : H.data.items[s.k].muni; munis[n] = 1; H.data.items.forEach(function (it, i) { if (it.muni === n) ks[i] = 1; }); return { munis: munis, ks: ks }; }
    var keys = [], mates = {};
    if (s.t === "m") { var m = H.data.items[s.k].m; ks[s.k] = 1; if (m && m.seat === "d") keys = [H.kind === "senate" ? m.area : m.district]; }
    else if (s.t === "d") keys = [s.key];
    else { var mu = G.munis.filter(function (x) { return x.n === s.n; })[0]; if (mu) keys = hxDistKeys(H.kind, mu); }
    keys.forEach(function (k) { hxMembersOfKey(H.kind, k).forEach(function (m) { var i = hxItemIndex(m); if (i < 0) return; if (s.t === "m") { if (i !== s.k) mates[i] = 1; } else ks[i] = 1; }); });
    G.munis.forEach(function (mu) { if (hxDistKeys(H.kind, mu).some(function (k) { return keys.indexOf(k) >= 0; })) munis[mu.n] = 1; });
    if (s.t === "u") munis[s.n] = 1;
    return { munis: munis, ks: ks, mates: mates };
  }
  // ----- map svg -----
  function hxMapSvg(kind) {
    var G = D.map, defs = "", seen = {}, PW = kind === "mayors" ? 6 : 14, s = '<svg class="hxmap k-' + kind + '" viewBox="-4 -4 ' + (G.w + 8) + ' ' + (G.h + 8) + '" role="img" aria-label="' + esc(HX.data.title) + '">';
    var paths = G.munis.map(function (mu) {
      var ps = hxMuniParties(kind, mu), fill;
      if (!ps.length) fill = "#A6BBB9"; else if (ps.length === 1) fill = pcol(ps[0]);
      else { var id = "hxp_" + ps.join("_").replace(/[^A-Za-z_]/g, ""); if (!seen[id]) { seen[id] = 1; var wd = PW / ps.length; defs += '<pattern id="' + id + '" width="' + PW + '" height="' + PW + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' + ps.map(function (p, i) { return '<rect x="' + (i * wd).toFixed(2) + '" width="' + (wd + .05).toFixed(2) + '" height="' + PW + '" fill="' + pcol(p) + '"/>'; }).join("") + '</pattern>'; } fill = "url(#" + id + ")"; }
      var r = kind === "mayors" ? D.mayors.rows[mu.n] : null, lab = mu.n + (r ? ": " + r.m + " (" + r.p + ")" : "");
      return '<path class="hxm' + (r && r.note ? ' chg' : '') + '" data-mu="' + esc(mu.n) + '" d="' + mu.d + '" fill="' + fill + '" tabindex="0" role="button" aria-label="' + esc(lab) + '"><title>' + esc(lab) + '</title></path>';
    }).join("");
    s += '<defs>' + defs + '</defs>' + paths;
    if (kind === "house") s += '<path class="hxhou" d="' + meshOf("house") + '"/>';
    // en la Cámara solo se trazan los límites representativos: tres niveles de líneas se confundían
    if (kind !== "house") s += '<path class="hxsen" d="' + meshOf("sen") + '"/>';
    s += '<g class="hxlab"></g></svg>';
    return s;
  }
  function hxLabels() {
    var H = HX; if (!H || !H.mapReady) return;
    var svg = H.el.querySelector(".hxmap"), g = svg && svg.querySelector(".hxlab"), MY = D.mayors, out = ""; if (!g) return;
    var ppu = svg.getBoundingClientRect().width / ((H.vb && H.vb.w) || (D.map.w + 8)), cap = 13 / Math.max(ppu, .01); H.lastK = ppu;
    var both = H.deep;
    function put(cx, cy, lines, fs, cls) { var y0 = cy - (lines.length - 1) * fs * 1.12 / 2 + fs * .35; return '<text x="' + cx.toFixed(1) + '" y="' + y0.toFixed(1) + '" font-size="' + fs.toFixed(2) + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + lines.map(function (l, q) { return '<tspan x="' + cx.toFixed(1) + '" dy="' + (q ? (fs * 1.12).toFixed(2) : 0) + '"' + (both && q ? ' class="mn"' : both ? ' class="mu"' : '') + '>' + esc(l) + '</tspan>'; }).join("") + '</text>'; }
    Array.prototype.forEach.call(svg.querySelectorAll("path.hxm"), function (p) {
      var bb = p.getBBox(), n = p.dataset.mu, cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2, lines, mu = D.map.munis.filter(function (x) { return x.n === n; })[0];
      if (H.kind === "mayors") { var r = MY.rows[n] || {}; lines = both ? [n].concat(hxWrap(r.m || "", Math.max(14, bb.width * .85), 2.6)) : H.inline ? [n] : H.lab === "mayor" ? hxWrap(r.m || n, Math.max(18, bb.width * .9), 3.4) : [n]; }
      else if (H.kind === "house") {
        var ds = mu.h.map(function (x) { return x[0]; });
        if (both) { lines = [n]; ds.forEach(function (d) { var rp = hxMembersOfKey("house", d)[0]; lines.push(tt("hxDShort", { d: d }) + (rp ? " " + rp.name : "")); }); }
        else lines = [ds.length > 1 ? ds.join(" · ") : String(ds[0])];
      } else { if (!both) return; lines = [n]; }
      var longest = Math.max.apply(null, lines.map(function (l) { return l.length; })), fs = Math.max(2.1, Math.min(4.2, bb.width * .92 / (longest * .56), bb.height * .8 / (lines.length * 1.15)));
      if (H.kind === "house" && !both) fs = Math.min(5, Math.max(2.4, fs));
      fs = Math.min(both ? fs * 1.1 : fs, cap);
      if (H.kind !== "mayors" && fs * ppu < 6.5) return; // un texto de menos de 6.5 px solo añade ruido
      out += put(cx, cy, lines, fs);
    });
    if (H.kind === "senate") {
      // placa por distrito: los nombres de los senadores van en la tarjeta al tocar el distrito
      var px = 1 / Math.max(ppu, .01), narrow = svg.getBoundingClientRect().width < 560, bfs = (narrow ? 9.5 : 12.5) * px;
      D.map.order.forEach(function (sd, j) {
        var c = D.map.lab[sd]; if (!c) return;
        var ss = hxMembersOfKey("senate", sd), txt = narrow && !both ? ROM[j] : ROM[j] + " · " + sd, cy = c[1] + (both ? -14 * px : 0);
        out += '<g class="sdb" data-sd="' + esc(sd) + '" data-np="' + ss.length + '"><rect rx="' + (bfs * .45).toFixed(2) + '"/><text x="' + c[0].toFixed(1) + '" y="' + cy.toFixed(1) + '" font-size="' + bfs.toFixed(2) + '">' + esc(txt) + '</text>' + (narrow && !both ? [] : ss).map(function (m) { return '<circle r="' + (bfs * .3).toFixed(2) + '" fill="' + pcol(m.party) + '"/>'; }).join("") + '</g>';
      });
    }
    g.innerHTML = out;
    // las rayas conservan su ancho en pantalla al acercar
    if (H.kind !== "mayors" && H.vb0) { var zk = Math.min(1, (H.vb || H.vb0).w / H.vb0.w); Array.prototype.forEach.call(svg.querySelectorAll("pattern"), function (pt) { pt.setAttribute("patternTransform", "rotate(45) scale(" + zk.toFixed(3) + ")"); }); }
    Array.prototype.forEach.call(g.querySelectorAll(".sdb"), function (b) {
      var t = b.querySelector("text"), bb = t.getBBox(), fs = +t.getAttribute("font-size"), dots = b.querySelectorAll("circle"), r = fs * .3, gap = fs * .28;
      var dw = dots.length ? dots.length * r * 2 + (dots.length - 1) * gap * .6 + gap : 0, pw = fs * .55, ph = fs * .32, w = bb.width + dw + pw * 2, h = bb.height + ph * 2, x0 = bb.x + bb.width / 2 - w / 2;
      t.setAttribute("x", (x0 + pw + bb.width / 2).toFixed(2));
      Array.prototype.forEach.call(dots, function (d, i) { d.setAttribute("cx", (x0 + pw + bb.width + gap + r + i * (r * 2 + gap * .6)).toFixed(2)); d.setAttribute("cy", (bb.y + bb.height / 2).toFixed(2)); });
      var rc = b.querySelector("rect"); rc.setAttribute("x", x0.toFixed(2)); rc.setAttribute("y", (bb.y - ph).toFixed(2)); rc.setAttribute("width", w.toFixed(2)); rc.setAttribute("height", h.toFixed(2));
    });
    hxMarkSel();
  }
  // placa del distrito elegido, resaltada
  function hxMarkSel() {
    var H = HX; if (!H || !H.el) return; var key = H.sel && H.sel.t === "d" ? String(H.sel.key) : null;
    Array.prototype.forEach.call(H.el.querySelectorAll(".hxlab .sdb"), function (b) { b.classList.toggle("on", b.dataset.sd === key); });
  }
  // tarjeta bajo el mapa: quién representa lo que se tocó
  function hxMapCard() {
    var H = HX; if (!H || H.kind === "mayors") return; var box = H.el.querySelector(".hxmsel"); if (!box) return;
    var s = H.sel, keys = [], head = "";
    if (s && s.t === "d") keys = [s.key];
    else if (s && s.t === "u") { var mu = D.map.munis.filter(function (x) { return x.n === s.n; })[0]; if (mu) { keys = hxDistKeys(H.kind, mu); head = s.n; } }
    else if (s && s.t === "m") { var m0 = H.data.items[s.k].m; if (m0 && m0.seat === "d") keys = [H.kind === "senate" ? m0.area : m0.district]; }
    if (!keys.length) { box.classList.remove("on"); box.innerHTML = '<p class="hxmtip">' + esc(tt(H.kind === "senate" ? "hxMapTapSen" : "hxMapTapHou")) + '</p>'; return; }
    var out = head ? '<p class="hxmh">' + esc(head) + '</p>' : '';
    out += keys.map(function (k) {
      var ms = hxMembersOfKey(H.kind, k);
      return '<div class="hxmd"><p class="hxmdl"><button type="button" class="lnk" data-hxdk="' + esc(String(k)) + '">' + esc(hxDistLabel(H.kind, k)) + '</button>' + (H.kind === "senate" ? '<small>' + esc(tt("hxDLegS1")) + '</small>' : '') + '</p><ul>' + ms.map(function (m) { var i = hxItemIndex(m); return '<li><button type="button" data-hxk="' + i + '"' + (s && s.t === "m" && s.k === i ? ' class="sel"' : '') + '><i class="sw" style="background:' + pcol(m.party) + '"></i><b>' + esc(m.name) + '</b><small title="' + esc(pname(m.party)) + '">' + esc(m.party) + '</small></button></li>'; }).join("") + '</ul></div>';
    }).join("");
    box.classList.add("on"); box.innerHTML = out;
  }
  function hxVB(vb, anim) {
    var H = HX, svg = H && H.el.querySelector(".hxmap"); if (!svg || !H.vb0) return;
    var B = H.vb0, w = Math.max(B.w / 9, Math.min(B.w * 1.6, vb.w)), hh = w * B.h / B.w;
    var x = vb.x + (vb.w - w) / 2, y = vb.y + (vb.h - hh) / 2;
    x = Math.min(B.x + B.w - w * .25, Math.max(B.x - w * .75, x)); y = Math.min(B.y + B.h - hh * .25, Math.max(B.y - hh * .75, y));
    var to = { x: x, y: y, w: w, h: hh };
    function set(v) { H.vb = v; svg.setAttribute("viewBox", v.x.toFixed(2) + " " + v.y.toFixed(2) + " " + v.w.toFixed(2) + " " + v.h.toFixed(2)); var deep = B.w / v.w >= 2.6, k = svg.getBoundingClientRect().width / v.w; if (deep !== H.deep || (H.lastK && Math.abs(k / H.lastK - 1) > .12)) { H.deep = deep; hxLabels(); } svg.parentNode.classList.toggle("zoomed", Math.abs(v.w - B.w) > 1 || Math.abs(v.x - B.x) > 1 || Math.abs(v.y - B.y) > 1); }
    if (!anim || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { set(to); return; }
    var fr = H.vb, t0 = performance.now(), id = H.vbAnim = (H.vbAnim || 0) + 1;
    (function step(t) { if (H.vbAnim !== id || HX !== H) return; var u = Math.min(1, (t - t0) / 360), e = 1 - Math.pow(1 - u, 3); set({ x: fr.x + (to.x - fr.x) * e, y: fr.y + (to.y - fr.y) * e, w: fr.w + (to.w - fr.w) * e, h: fr.h + (to.h - fr.h) * e }); if (u < 1) requestAnimationFrame(step); })(t0);
  }
  // el aumento se limita aquí, no en hxVB: al llegar al tope el punto señalado sigue en su sitio
  function hxZoomAt(f, px, py, anim) { var v = HX.vb, B = HX.vb0; f = Math.max(v.w / (B.w * 1.6), Math.min(v.w / (B.w / 9), f)); hxVB({ x: px - (px - v.x) / f, y: py - (py - v.y) / f, w: v.w / f, h: v.h / f }, anim); }
  function hxPt(svg, cx, cy) { var r = svg.getBoundingClientRect(), v = HX.vb; return { x: v.x + (cx - r.left) / r.width * v.w, y: v.y + (cy - r.top) / r.height * v.h }; }
  function hxFocusMunis(names) {
    var svg = HX.el.querySelector(".hxmap"); if (!svg || !HX.vb0 || !names.length) return;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    names.forEach(function (n) { var p = svg.querySelector('path.hxm[data-mu="' + n + '"]'); if (!p) return; var bb = p.getBBox(); x0 = Math.min(x0, bb.x); y0 = Math.min(y0, bb.y); x1 = Math.max(x1, bb.x + bb.width); y1 = Math.max(y1, bb.y + bb.height); });
    if (!isFinite(x0)) return;
    var B = HX.vb0, bw = x1 - x0, bh = y1 - y0, w = Math.max(bw * 1.8, bh * 1.8 * B.w / B.h, B.w / 4.5);
    hxVB({ x: x0 + bw / 2 - w / 2, y: y0 + bh / 2 - w * B.h / B.w / 2, w: w, h: w * B.h / B.w }, true);
  }
  // ----- acercar/alejar el hemiciclo (pellizco, rueda con Ctrl, arrastre y botones) -----
  function hemiZoomInit(el) {
    var svg = el.querySelector(".hemiz .hxsvg"); if (!svg) return;
    var box = svg.parentNode, a = svg.getAttribute("viewBox").split(" ").map(Number), B = { x: a[0], y: a[1], w: a[2], h: a[3] };
    var Z = { svg: svg, box: box, B: B, v: B, moved: false };
    HX.hz = Z;
    // Al acercar, el marco crece (hasta ~62% de la pantalla, nunca menos que en reposo) y la vista toma
    // su proporción; el centro puede llegar hasta cualquier borde del hemiciclo para moverse con holgura.
    function rest() { box.classList.remove("zoomed"); svg.style.minHeight = ""; Z.v = B; svg.setAttribute("viewBox", B.x + " " + B.y + " " + B.w + " " + B.h); }
    function grow() {
      if (box.classList.contains("zoomed")) return;
      var r = svg.getBoundingClientRect();
      Z.h0 = r.height; Z.wMax = r.width / Math.min(r.width / B.w, r.height / B.h);
      svg.style.minHeight = r.height + "px"; box.classList.add("zoomed");
    }
    // lo que se ve por dentro del borde del marco
    function frame() { var r = svg.getBoundingClientRect(); return { left: r.left + svg.clientLeft, top: r.top + svg.clientTop, width: svg.clientWidth, height: svg.clientHeight }; }
    Z.set = function (v) {
      grow();
      var w = Math.max(B.w / 7, v.w);
      if (w >= Z.wMax - .5) { rest(); return; }
      var cx = v.x + v.w / 2, cy = v.y + v.h / 2, r = frame(), h = w * r.height / r.width;
      // el marco crecido es más alto que el hemiciclo en reposo: esa diferencia también vale como margen abajo
      var low = Math.max(0, r.height / 2 - Z.h0) * w / r.width;
      cx = Math.min(B.x + B.w, Math.max(B.x, cx)); cy = Math.min(B.y + B.h + low, Math.max(B.y, cy));
      Z.v = { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
      svg.setAttribute("viewBox", Z.v.x.toFixed(1) + " " + Z.v.y.toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1));
    };
    // punto del hemiciclo que está en (cx, cy) de la pantalla, y unidades del dibujo por píxel
    function pt(cx, cy) { var m = svg.getScreenCTM().inverse(); return { x: m.a * cx + m.e, y: m.d * cy + m.f, u: m.a }; }
    // deja el punto p bajo (cx, cy) con u unidades por píxel; se mide después de crecer el marco
    Z.hold = function (p, cx, cy, u) {
      grow();
      var r = frame(); u = Math.max(B.w / 7 / r.width, u);
      Z.set({ x: p.x - (cx - r.left) * u, y: p.y - (cy - r.top) * u, w: r.width * u, h: r.height * u });
    };
    Z.at = function (f, cx, cy) { var p = pt(cx, cy); Z.hold(p, cx, cy, p.u / f); };
    function two(T) { return { x: (T[0].clientX + T[1].clientX) / 2, y: (T[0].clientY + T[1].clientY) / 2, d: Math.max(10, Math.hypot(T[0].clientX - T[1].clientX, T[0].clientY - T[1].clientY)) }; }
    var t0 = null;
    svg.addEventListener("touchstart", function (e) {
      var T = e.touches;
      if (T.length === 2) { e.preventDefault(); var q = two(T); t0 = { pinch: true, d: q.d, p: pt(q.x, q.y) }; Z.moved = true; }
      else if (T.length === 1 && box.classList.contains("zoomed")) { t0 = { x: T[0].clientX, y: T[0].clientY, v: Z.v }; Z.moved = false; }
      else t0 = null; // sin acercar, un dedo desplaza la página como siempre
    }, { passive: false });
    svg.addEventListener("touchmove", function (e) {
      if (!t0) return; var T = e.touches, r = svg.getBoundingClientRect();
      if (t0.pinch && T.length >= 2) { e.preventDefault(); var q = two(T); Z.hold(t0.p, q.x, q.y, t0.p.u * t0.d / q.d); return; }
      if (!t0.pinch && T.length === 1) { var dx = T[0].clientX - t0.x, dy = T[0].clientY - t0.y; if (Math.abs(dx) + Math.abs(dy) > 6) Z.moved = true; if (Z.moved) { e.preventDefault(); Z.set({ x: t0.v.x - dx * t0.v.w / r.width, y: t0.v.y - dy * t0.v.h / r.height, w: t0.v.w, h: t0.v.h }); } }
    }, { passive: false });
    svg.addEventListener("touchend", function (e) { if (!e.touches.length) { t0 = null; setTimeout(function () { Z.moved = false; }, 0); } });
    svg.addEventListener("wheel", function (e) { if (!e.ctrlKey && !box.classList.contains("zoomed")) return; e.preventDefault(); Z.at(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), e.clientX, e.clientY); }, { passive: false });
    if (window.matchMedia && matchMedia("(hover: hover)").matches) svg.addEventListener("dblclick", function (e) { e.preventDefault(); if (e.target.closest(".hxd")) return; /* sobre una persona, abre su ficha */ if (box.classList.contains("zoomed")) rest(); else Z.at(2.5, e.clientX, e.clientY); });
    var md = null;
    svg.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0 || !box.classList.contains("zoomed")) return; md = { x: e.clientX, y: e.clientY, v: Z.v }; Z.moved = false; });
    window.addEventListener("pointermove", function (e) { if (!md) return; var r = svg.getBoundingClientRect(), dx = e.clientX - md.x, dy = e.clientY - md.y; if (Math.abs(dx) + Math.abs(dy) > 4) { Z.moved = true; box.classList.add("drag"); } if (Z.moved) Z.set({ x: md.v.x - dx * md.v.w / r.width, y: md.v.y - dy * md.v.h / r.height, w: md.v.w, h: md.v.h }); });
    window.addEventListener("pointerup", function () { if (!md) return; md = null; box.classList.remove("drag"); setTimeout(function () { Z.moved = false; }, 0); });
    // un arrastre o pellizco no cuenta como clic sobre un escaño
    svg.addEventListener("click", function (e) { if (Z.moved) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function hxMapInit() {
    var H = HX, svg = H.el.querySelector(".hxmap"); if (!svg || H.mapReady) return;
    H.mapReady = true;
    var vbA = svg.getAttribute("viewBox").split(" ").map(Number); H.vb0 = { x: vbA[0], y: vbA[1], w: vbA[2], h: vbA[3] }; H.vb = H.vb0; H.deep = false;
    var ptrs = {}, st = null;
    svg.addEventListener("wheel", function (e) { e.preventDefault(); var dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1), p = hxPt(svg, e.clientX, e.clientY); H.vbAnim = (H.vbAnim || 0) + 1; hxZoomAt(Math.exp(-dy * (e.ctrlKey ? .01 : .0018)), p.x, p.y); }, { passive: false });
    svg.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.button !== 0) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(ptrs); H.vbAnim = (H.vbAnim || 0) + 1; if (ids.length === 1) st = { x: e.clientX, y: e.clientY, v: H.vb, moved: false }; else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; st = { pinch: true, d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), v: H.vb, p: hxPt(svg, (a.x + b.x) / 2, (a.y + b.y) / 2), moved: true }; } });
    svg.addEventListener("pointermove", function (e) {
      if (!ptrs[e.pointerId] || !st) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs), r = svg.getBoundingClientRect();
      if (st.pinch && ids.length >= 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]], w = Math.max(H.vb0.w / 9, Math.min(H.vb0.w * 1.6, st.v.w * st.d / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)))), hh = w * H.vb0.h / H.vb0.w; hxVB({ x: st.p.x - ((a.x + b.x) / 2 - r.left) / r.width * w, y: st.p.y - ((a.y + b.y) / 2 - r.top) / r.height * hh, w: w, h: hh }); return; }
      var dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.moved && Math.abs(dx) + Math.abs(dy) > 5) { st.moved = true; H.dragged = true; svg.parentNode.classList.add("drag"); try { svg.setPointerCapture(e.pointerId); } catch (x) {} }
      if (st.moved) hxVB({ x: st.v.x - dx * st.v.w / r.width, y: st.v.y - dy * st.v.h / r.height, w: st.v.w, h: st.v.h });
    });
    function up(e) { delete ptrs[e.pointerId]; svg.parentNode.classList.remove("drag"); if (!Object.keys(ptrs).length) { st = null; setTimeout(function () { H.dragged = false; }, 0); } }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    hxLabels();
  }
  // ----- side panel content -----
  function hxBodySummary() {
    var H = HX, es = lang === "es", s = "";
    if (H.kind === "mayors") {
      var MY = D.mayors, rows = MY.rows, cnt = {}, ch = [];
      H.data.items.forEach(function (m) { cnt[m.party] = (cnt[m.party] || 0) + 1; if (rows[m.muni].note) ch.push(m.muni); });
      s += '<h4>' + esc(tt("hxCompo")) + '</h4>' + hxBar(cnt) + '<p class="note">' + esc(tt("myHow", { n: H.data.items.length, c: ch.length })) + '</p>';
      s += '<h4>' + esc(tt("myChg")) + '</h4><ul class="hxlist">' + ch.map(function (m) { var r = rows[m]; return '<li><button type="button" data-hxmu="' + esc(m) + '"><i class="sw" style="background:' + pcol(r.p) + '"></i><span>' + esc(m) + '</span><b>' + esc(r.m) + ' <small>' + esc(r.p) + '</small></b><em class="hxnote">' + esc(lang === "es" ? r.note.es : r.note.en) + '</em></button></li>'; }).join("") + '</ul>';
      return s;
    }
    var id = H.kind + "-" + ELEC.term, t = legById[id], M = D.members[id], cnt2 = {}, d = 0, a = 0, x = 0;
    H.data.items.forEach(function (m) { cnt2[m.party] = (cnt2[m.party] || 0) + 1; });
    s += '<div class="hxsc"><h4>' + esc(tt("hxCompo")) + '</h4>' + hxBar(cnt2);
    if (M) { M.members.forEach(function (m) { if (m.seat === "d") d++; else if (m.added) x++; else a++; }); s += '<p class="note hxsf">' + [["d", d, "sfD"], ["a", a, "sfA"], ["x", x, "sfX"]].filter(function (o) { return o[1]; }).map(function (o) { return '<button type="button" class="sfb" data-hxsf="' + o[0] + '" aria-pressed="' + (H.sf === o[0]) + '" title="' + esc(tt("sfHint")) + '">' + esc(tt(o[2], { n: o[1] })) + '</button>'; }).join('<span class="sfdot">·</span>') + '</p>'; }
    s += '</div>';
    HX.dirHtml = ""; // sin tabla de liderato: el cargo aparece al tocar a cada integrante
    s += '<div class="hxsc hxdyn" id="hxdet"></div>';
    return s;
  }
  // En la pestaña no hay resumen al cual volver: una X cierra el recuadro
  function hxBackH() { return HX.inline ? '<button type="button" class="hxx" data-hxback aria-label="' + esc(tt("hxClose")) + '" title="' + esc(tt("hxClose")) + '">&times;</button>' : '<button type="button" class="lnk hxback" data-hxback>&larr; ' + esc(tt("hxBack")) + '</button>'; }
  function hxMemberDetail(k) {
    var H = HX, it = H.data.items[k], m = it && it.m, es = lang === "es"; if (!it) return "";
    var s = hxBackH() + '<div class="hxperson"><i class="sw big" style="background:' + pcol(it.party) + '"></i><div><h4 class="hxname">' + ((H.kind === "senate" || H.kind === "house") && m ? '<button type="button" class="lnk" data-hxsen>' + esc(it.name) + '</button>' : esc(it.name || pname(it.party))) + '</h4><p>' + esc(pname(it.party)) + '</p></div></div>';
    if (H.kind === "mayors") return (H.inline ? s.replace('<h4 class="hxname">' + esc(it.name), '<h4 class="hxname">' + ALCF.link(it.muni, esc(it.name))) : s) + hxMuniDetail(it.muni, true);
    if (!m) return s + '<p class="note">' + esc(tt("hxNoNames")) + '</p>';
    s += '<dl class="hxdl">';
    if (m.role_es) s += '<dt>' + esc(tt("hxRole")) + '</dt><dd>' + esc(es ? m.role_es : m.role_en) + '</dd>';
    s += '<dt>' + esc(tt("hxSeat")) + '</dt><dd>' + esc(m.seat === "d" ? (H.kind === "senate" ? tt("distSen", { a: m.area }) : tt("distHouse", { d: m.district })) : tt(m.added ? "hxAdded" : "hxAl")) + '</dd>';
    var mus = m.seat === "d" ? D.map.munis.filter(function (mu) { return hxDistKeys(H.kind, mu).indexOf(H.kind === "senate" ? m.area : m.district) >= 0; }).map(function (mu) { return mu.n; }) : [];
    if (m.places) s += '<dt>' + esc(tt("hxPlaces")) + '</dt><dd>' + esc(m.places) + '</dd>';
    else if (mus.length) s += '<dt>' + esc(tt("hxPlaces")) + '</dt><dd>' + esc(mus.join(", ")) + '</dd>';
    if (H.kind === "senate" && m.seat === "d") { var mate = hxMembersOfKey("senate", m.area).filter(function (o) { return o !== m; })[0]; if (mate) s += '<dt>' + esc(tt("hxMate")) + '</dt><dd><button type="button" class="lnk" data-hxk="' + hxItemIndex(mate) + '">' + esc(mate.name) + '</button> <small>' + esc(mate.party) + '</small></dd>'; }
    if (m.note_es) s += '<dt>' + esc(tt("hxNote")) + '</dt><dd>' + esc(es ? m.note_es : m.note_en) + '</dd>';
    s += '</dl>';
    var act = [];
    if (H.kind === "senate" || H.kind === "house") act.push('<button type="button" class="btn pri" data-hxsen>' + esc(tt("senOpen")) + '</button>');
    if (mus.length && hxMapOk(H.kind)) act.push('<button type="button" class="btn" data-hxonmap>' + esc(tt("hxOnMap")) + '</button>');
    if (m.url) act.push(nameLink({ name: tt("hxProfile") + " ↗", url: m.url, url_ok: m.url_ok }));
    if (act.length && !H.inline) s += '<p class="hxact">' + act.join(" ") + '</p>';
    return s;
  }
  function hxDistKeysAll(kind) {
    if (kind === "senate") return D.map.order.slice();
    var ks = []; (D.members[kind + "-" + ELEC.term] || { members: [] }).members.forEach(function (m) { if (m.seat === "d" && ks.indexOf(m.district) < 0) ks.push(m.district); });
    return ks.sort(function (a, b) { return a - b; });
  }
  function hxDistLabel(kind, key) { return kind === "senate" ? ROM[D.map.order.indexOf(key)] + " · " + key : tt("hxDLong", { d: key }); }
  function hxDistSw(ms) {
    var ps = []; ms.forEach(function (m) { if (ps.indexOf(m.party) < 0) ps.push(m.party); });
    if (!ps.length) return '#A6BBB9'; if (ps.length === 1) return pcol(ps[0]);
    return 'linear-gradient(135deg, ' + pcol(ps[0]) + ' 50%, ' + pcol(ps[1]) + ' 50%)';
  }
  function hxDistLegend(kind) {
    var ks = hxDistKeysAll(kind); if (!ks.length) return "";
    return '<div class="hxdleg"><h4>' + esc(tt(kind === "senate" ? "hxDLegS" : "hxDLegH", { n: ks.length })) + '</h4><div class="hxdlg' + (kind === "house" ? ' hou' : '') + '">' + ks.map(function (k) { var ms = hxMembersOfKey(kind, k); return '<button type="button" data-hxdk="' + esc(String(k)) + '"><i class="dsw" style="background:' + hxDistSw(ms) + '"></i><span><b>' + esc(hxDistLabel(kind, k)) + '</b><small>' + esc(ms.map(function (m) { return m.name; }).join(" · ")) + '</small></span></button>'; }).join("") + '</div></div>';
  }
  function hxDistDetail(key) {
    var H = HX, ms = hxMembersOfKey(H.kind, key), mus = D.map.munis.filter(function (mu) { return hxDistKeys(H.kind, mu).indexOf(key) >= 0; }).map(function (mu) { return mu.n; });
    var s = hxBackH() + '<div class="hxperson"><i class="sw big" style="background:' + hxDistSw(ms) + '"></i><div><h4 class="hxname">' + esc(hxDistLabel(H.kind, key)) + '</h4><p>' + esc(tt(H.kind === "senate" ? "hxDLegS1" : "hxDLegH1")) + '</p></div></div>';
    s += '<ul class="hxlist">' + ms.map(function (m) { return '<li><button type="button" data-hxk="' + hxItemIndex(m) + '"><i class="sw" style="background:' + pcol(m.party) + '"></i><span>' + esc(m.party) + '</span><b>' + esc(m.name) + '</b></button></li>'; }).join("") + '</ul>';
    if (mus.length) s += '<h4>' + esc(tt("hxDMunis", { n: mus.length })) + '</h4><p class="note">' + esc(mus.sort(function (a, b) { return a.localeCompare(b, "es"); }).join(", ")) + '</p>';
    return s;
  }
  function hxMuniDetail(n, inMember) {
    var H = HX, MY = D.mayors, r = MY.rows[n], mu = D.map.munis.filter(function (x) { return x.n === n; })[0], pp = MY.pop && MY.pop[n], s = "";
    if (!inMember) {
      s += hxBackH();
      s += '<div class="hxperson"><i class="sw big" style="background:' + pcol(H.kind === "mayors" ? r && r.p : (hxMuniParties(H.kind, mu)[0])) + '"></i><div><h4 class="hxname">' + esc(n) + '</h4><p>' + (r ? esc(tt("mayorLbl")) + ' <b>' + ALCF.link(n, esc(r.m)) + '</b> ' + esc(r.p) : '') + '</p></div></div>';
    } else s += '<p class="hxsub"><b>' + esc(n) + '</b></p>';
    if (r && r.note) s += '<p class="note">' + esc(r.note[lang] || r.note.en) + '</p>';
    s += '<dl class="hxdl">';
    if (pp) s += '<dt>' + esc(tt("mlLbl").replace(/:$/, "")) + '</dt><dd>' + esc(tt("mlN", { n: legSize(pp, n) })) + '</dd><dt>' + esc(tt("hxPop")) + '</dt><dd>' + fmtN(pp) + '</dd>';
    function mem(m) { var i = hxItemIndex(m); return i >= 0 && H.kind !== "mayors" ? '<button type="button" class="lnk" data-hxk="' + i + '">' + esc(m.name) + '</button> <small>' + esc(m.party) + '</small>' : esc(m.name) + ' <small>' + esc(m.party) + '</small>'; }
    if (mu) {
      var SM = D.members["senate-" + ELEC.term], HM = D.members["house-" + ELEC.term];
      var sen = '<dt>' + esc(tt("hxSenD")) + '</dt><dd>' + areasOf(mu).map(function (a) { var ss = SM ? SM.members.filter(function (m) { return m.seat === "d" && m.area === a; }) : []; return '<b>' + esc(a) + '</b>' + (ss.length ? ': ' + (H.kind === "senate" ? ss.map(mem) : ss.map(function (m) { return esc(m.name) + ' <small>' + esc(m.party) + '</small>'; })).join(", ") : ''); }).join("<br>") + '</dd>';
      var hou = '<dt>' + esc(tt("hxHouseD")) + '</dt><dd>' + housesOf(mu).map(function (x) { var rp = HM ? HM.members.filter(function (m) { return m.seat === "d" && m.district === x[0]; })[0] : null; return '<b>' + esc(tt("distHouse", { d: x[0] })) + '</b>' + (rp ? ': ' + (H.kind === "house" ? mem(rp) : esc(rp.name) + ' <small>' + esc(rp.party) + '</small>') : ''); }).join("<br>") + '</dd>';
      s += H.kind === "house" ? hou + sen : sen + hou;
    }
    s += '</dl>';
    if (mu && housesOf(mu).length > 1 && H.kind === "house") s += '<p class="note">' + esc(tt("hxSplitNote")) + '</p>';
    if (inMember || H.kind === "mayors") return s;
    return s;
  }
  function VLIST() { var H = HX; if (!H) return null; if (H.kind === "senate" && D.senVotes && D.senVotes.term === ELEC.term) return D.senVotes.list; if (H.kind === "house" && D.houseBills && D.houseBills.term === ELEC.term) return D.houseBills.list; return null; }
  var VK = ["y", "n", "a", "x", "au", "u", "ab"];
  function vcode(v, name) { if (HX.kind === "senate") return v.v[name] || "x"; if (v.au && v.au.indexOf(name) >= 0) return "au"; return (v.nv && v.nv[name]) || "u"; }
  // El voto mismo, también si la persona es autora (vcode, para el hemiciclo, da «au»)
  function mvote(v, name) { return HX.kind === "senate" ? v.v[name] || "x" : (v.nv && v.nv[name]) || "u"; }
  function vDetail(i) { return HX.kind === "house" ? hbDetail(i) : vtDetail(i); }
  function byDate(L) { return L.map(function (v, i) { return { v: v, i: i }; }).sort(function (a, b) { return a.v.d < b.v.d ? 1 : a.v.d > b.v.d ? -1 : a.i - b.i; }); }
  // Abre una votación dentro de su propia caja, en la lista; el hemiciclo se colorea según el voto
  function vtOpen(vi, scroll) {
    var H = HX, list = H.el.querySelector(".hxvotes .hxvl"); if (!list) return;
    Array.prototype.forEach.call(list.querySelectorAll("li.open"), function (li) { li.classList.remove("open"); var x = li.querySelector(".vtx"); if (x) x.remove(); });
    if (vi == null || vi === H.vote && !scroll) { H.vote = null; vtApply(); return; }
    var b = list.querySelector('[data-hxvote="' + vi + '"]'); if (!b) return;
    var li = b.parentNode, det = vDetail(vi).replace(/^<button type="button" class="lnk hxback" data-hxvoff>.*?<\/button><p class="eyebrow">.*?<\/p><h4 class="hxname">.*?<\/h4><p class="hxlead">.*?<\/p><dl class="hxdl">.*?<\/dl>/, "");
    li.classList.add("open");
    li.insertAdjacentHTML("beforeend", '<div class="vtx">' + det + '<button type="button" class="lnk vtxc" data-hxvote="' + vi + '">' + esc(tt("vtClose")) + ' &uarr;</button></div>');
    H.vote = vi; if (H.view !== "hemi") hxSetView("hemi"); vtApply();
    if (scroll) li.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function hbAuthors(v) { return v.au ? v.au.join(", ") : tt(v.org === "adm" ? "hbAdm" : "hbSen"); }
  function hbBar(v, named) {
    var t = v.t; if (!t) return '<span class="vtc"><span>' + esc(tt("hbNoCount")) + '</span></span>';
    var k = ["y", "n", "a", "ab"].filter(function (q) { return t[q]; });
    return '<span class="vtbar">' + k.map(function (q) { return '<i class="vt-' + (q === "ab" ? "x" : q) + '" style="flex:' + t[q] + '"></i>'; }).join("") + '</span><span class="vtc">' + k.map(function (q) { return vgKey(q, t[q], !!(named && named[q] && named[q].length), tt(q === "ab" ? "hbc_ab" : "vt_" + q)); }).join("") + (t.n == null ? '<span>' + esc(tt("hbNoN")) + '</span>' : '') + '</span>';
  }
  function hbDetail(i) {
    var v = D.houseBills.list[i], es = lang === "es", M = D.members["house-" + ELEC.term], grp = { y: [], n: [], a: [], ab: [] };
    var s = '<button type="button" class="lnk hxback" data-hxvoff>&larr; ' + esc(tt("vtOff")) + '</button><p class="eyebrow">' + esc(tt("hbEyebrow")) + '</p><h4 class="hxname">' + esc(v.m) + '</h4><p class="hxlead">' + esc(es ? v.es : v.en) + '</p><dl class="hxdl"><dt>' + esc(tt("hbDate")) + '</dt><dd>' + esc(fmtDate(v.d)) + '</dd><dt>' + esc(tt("vtStatus")) + '</dt><dd>' + esc(es ? v.st_es : v.st_en) + '</dd>' + (v.au ? '' : '<dt>' + esc(tt("hbAu")) + '</dt><dd>' + esc(hbAuthors(v)) + '</dd>') + '</dl>';
    if (v.au) s += '<h4>' + esc(tt("hbAu")) + '</h4><ul class="hxlist">' + v.au.map(function (n) { var m = M.members.filter(function (x) { return x.name === n; })[0]; return m ? '<li><button type="button" data-hxk="' + hxItemIndex(m) + '"><i class="sw" style="background:' + pcol(m.party) + '"></i><span>' + esc(m.party) + '</span><b>' + esc(m.name) + '</b></button></li>' : ''; }).join("") + '</ul>';
    if (v.nv) M.members.forEach(function (m) { var k = v.nv[m.name]; if (grp[k]) grp[k].push(m); });
    s += '<h4>' + esc(tt("hbRes")) + '</h4>' + hbBar(v, v.nv ? grp : null);
    if (v.nv) { s += '<h4>' + esc(tt("hbNamed")) + '</h4><div class="vgrps">'; ["y", "n", "a", "ab"].forEach(function (k) { if (grp[k].length) s += vgList(k, tt(k === "ab" ? "hbc_ab" : "hbc_" + k), grp[k]); }); s += '</div>'; }
    if (v.note_es) s += '<p class="note">' + esc(es ? v.note_es : v.note_en) + '</p>';
    s += '<p class="orgsrc">' + fuBtn(fuIds(v.src, "u"), v.src.length) + '</p>';
    s += docsHtml(v);
    return s;
  }
  function vtCount(v) { var c = { y: 0, n: 0, a: 0, x: 0 }, M = D.members["senate-" + ELEC.term]; (M ? M.members : []).forEach(function (m) { c[v.v[m.name] || "x"]++; }); return c; }
  // Leyenda de una votación; con «open», cada conteo es un botón que despliega su lista de nombres
  function vgKey(k, n, open, lbl) { var inner = '<i class="vsw vt-' + (k === "ab" ? "x" : k) + '"></i>' + esc(lbl) + ' <b>' + n + '</b>'; return open ? '<button type="button" class="vtk" data-vgo="' + k + '" aria-expanded="false">' + inner + '</button>' : '<span>' + inner + '</span>'; }
  function vtBar(c, open) { return '<span class="vtbar">' + ["y", "n", "a", "x"].map(function (k) { return c[k] ? '<i class="vt-' + k + '" style="flex:' + c[k] + '"></i>' : ''; }).join("") + '</span><span class="vtc">' + ["y", "n", "a", "x"].map(function (k) { return vgKey(k, c[k], open && c[k] > 0, tt("vt_" + k)); }).join("") + '</span>'; }
  function vgList(k, lbl, list) { return '<details class="vgrp" data-vg="' + k + '"><summary>' + esc(lbl) + ' <b>' + list.length + '</b></summary><ul class="hxlist">' + list.map(function (m) { return '<li><button type="button" data-hxk="' + hxItemIndex(m) + '"><i class="sw" style="background:' + pcol(m.party) + '"></i><span>' + esc(m.party) + '</span><b>' + esc(m.name) + '</b></button></li>'; }).join("") + '</ul></details>'; }
  function vtApply() {
    var H = HX, VLs = VLIST(), v = H.vote != null && VLs ? VLs[H.vote] : null, vis = H.el.querySelector(".hx-vis");
    vis.classList.toggle("vote-on", !!v);
    Array.prototype.forEach.call(vis.querySelectorAll("g.hxd"), function (g) { var it = H.data.items[+g.dataset.k], code = v && it && it.m ? vcode(v, it.m.name) : null; VK.forEach(function (k) { g.classList.toggle("v" + k, code === k); }); });
    Array.prototype.forEach.call(H.el.querySelectorAll("[data-hxvote]"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.hxvote === H.vote)); });
  }
