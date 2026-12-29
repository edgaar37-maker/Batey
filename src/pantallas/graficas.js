  // ---------- helpers ----------
  //@incluir compartido/texto.js
  function gname(g) { var x = lang === "es" && ES.governors[g.id]; return (x && x.name) || g.name; }
  function gsum(g) { var x = lang === "es" && ES.governors[g.id]; return (x && x.summary) || g.summary; }
  function etitle(e) { var x = lang === "es" && ES.events[e.id]; return x ? x.title : e.title; }
  function esum(e) { var x = lang === "es" && ES.events[e.id]; return x ? x.summary : e.summary; }
  function lnote(t) { return lang === "es" && ES.legNotes[t.id] ? ES.legNotes[t.id] : t.note; }
  function aidx() {
    if (lang !== "es") return { title: D.aid.title, note: D.aid.note, caveat: D.aid.caveat, label: function (p) { return p.label; }, other: D.aid.other };
    var A = ES.aid;
    return { title: A.title, note: A.note, caveat: A.caveat, label: function (p) { return A.points[p.date] || p.label; }, other: D.aid.other.map(function (o, i) { return { label: A.other[i].label, amount: A.other[i].amount, source: o.source }; }) };
  }
  function termRange(a, b) { var y0 = +a.slice(0, 4), y1 = b ? +b.slice(0, 4) : AXIS_MAX; if (b && b.slice(5) === "01-02") y1 -= 1; y0 = Math.max(AXIS_MIN, Math.min(y0, AXIS_MAX - 1)); return [y0, Math.max(y0 + 1, Math.min(y1, AXIS_MAX))]; }
  function zr(a, b) { var r = termRange(a, b); return r[0] + "-" + r[1]; }
  var ecoLast = null;
  function ecoOpen() { var w = document.getElementById("ecowin"); if (!w.hidden) return; ecoLast = document.activeElement; w.hidden = false; document.body.classList.add("eco-open"); requestAnimationFrame(function () { fullRender(true); window.dispatchEvent(new Event("resize")); var c = document.getElementById("ecoClose"); if (c) c.focus({ preventScroll: true }); }); }
  function ecoClose() { var w = document.getElementById("ecowin"); if (w.hidden) return; if (typeof closePanel === "function" && document.body.classList.contains("panel-open")) closePanel(); w.hidden = true; document.body.classList.remove("eco-open"); if (ecoLast && ecoLast.focus) ecoLast.focus({ preventScroll: true }); }
  document.addEventListener("click", function (e) { if (e.target.closest("#ecoOpen")) ecoOpen(); else if (e.target.closest("#ecoClose")) ecoClose(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !document.getElementById("ecowin").hidden && !document.body.classList.contains("panel-open") && !document.querySelector(".hx")) ecoClose(); }, true);
  function zoomTo(z, scroll) { if (scroll) ecoOpen(); var q = z.split("-").map(Number); setRange(q[0], q[1]); document.querySelector("details.listcard").open = true; if (scroll) document.getElementById("chartwrap").scrollIntoView({ behavior: "smooth", block: "center" }); }
  function norm(x) { return String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function toYear(s) { var p = s.split("-").map(Number); if (p.length === 1) return p[0] + 0.5; if (p.length === 2) return p[0] + (p[1] - 0.5) / 12; return p[0] + (p[1] - 1) / 12 + (p[2] - 1) / 365; }
  var SHORT = { "munoz-marin": "Muñoz Marín", "sanchez-vilella": "Sánchez Vilella", "hernandez-colon": "Hernández Colón", "romero-barcelo": "Romero Barceló", "p-rossello": "P. Rosselló", "acevedo-vila": "Acevedo Vilá", "garcia-padilla": "García Padilla", "a-rossello": "R. Rosselló", "vazquez": "Vázquez", "gonzalez": "González", "pierluisi": "Pierluisi", "calderon": "Calderón", "fortuno": "Fortuño", "ferre": "Ferré", "pierluisi-2019": "Pierluisi" };
  function lastName(g) { return SHORT[g.id] || g.name.split(" ").slice(-1)[0]; }
  function hexToRgb(h) { h = h.trim().replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function rampColor(t) {
    var st = ["--h0", "--h1", "--h2", "--h3", "--h4"].map(function (n) { return hexToRgb(css(n)); });
    t = Math.max(0, Math.min(1, t)); var x = t * (st.length - 1), i = Math.min(st.length - 2, Math.floor(x)), f = x - i, a = st[i], b = st[i + 1];
    return "rgb(" + [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * f); }).join(",") + ")";
  }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; var c = n <= 1 ? 1 : n <= 1.2 ? 1.2 : n <= 1.6 ? 1.6 : n <= 2 ? 2 : n <= 2.4 ? 2.4 : n <= 2.8 ? 2.8 : n <= 3.2 ? 3.2 : n <= 4 ? 4 : n <= 4.8 ? 4.8 : n <= 6 ? 6 : n <= 8 ? 8 : 10; return c * p; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function matchQ(e) { if (!state.q) return true; var x = ES.events[e.id] || {}; return norm(e.title + " " + e.summary + " " + (x.title || "") + " " + (x.summary || "")).indexOf(norm(state.q)) >= 0; }

  // shape-coded markers (shape, not color, tells the category)
  var SHAPE = {
    restructuring: '<circle r="7"/>',
    disaster: '<polygon points="0,-8 7.6,6 -7.6,6"/>',
    politics: '<polygon points="0,-8.6 8.6,0 0,8.6 -8.6,0"/>',
    law: '<rect x="-6.4" y="-6.4" width="12.8" height="12.8"/>',
    institution: '<polygon points="0,-8 6.9,-4 6.9,4 0,8 -6.9,4 -6.9,-4"/>',
    aid: '<circle r="7"/>'
  };
  function icon(kind, cx, cy, r, sel) {
    var fill = sel ? "#F0DCA8" : (kind === "aid" ? "#18212E" : "#FCFBF7");
    return '<g transform="translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ') scale(' + (r / 9).toFixed(3) + ')" fill="' + fill + '" stroke="' + (sel ? "#18212E" : "#18212E") + '" stroke-width="' + (sel ? 2.6 : 1.7) + '" stroke-linejoin="round">' + SHAPE[kind] + '</g>';
  }

  // ---------- data ----------
  var rows = D.debt.rows, byYear = {}; rows.forEach(function (r) { byYear[r.year] = r; });
  var govById = {}; D.governors.forEach(function (g) { govById[g.id] = g; });
  var legById = {}; D.legislature.forEach(function (t) { legById[t.id] = t; });
  function govAt(d) {
    var hit = null;
    D.governors.forEach(function (g) { [[g.start, g.end]].concat((g.extra || []).map(function (e) { return [e.start, e.end]; })).forEach(function (r) { if (d >= r[0] && (!r[1] || d < r[1])) hit = g; }); });
    return hit;
  }
  var evById = {}; D.events.forEach(function (e) { evById[e.id] = e; });
  function pointsOf(k) {
    var m = METRICS[k]; if (m._p) return m._p;
    var a = m.ind ? D.indicators.series[m.ind].points.filter(function (p) { return p[1] != null; }).map(function (p) { return { yr: p[0], v: p[1] }; })
      : rows.filter(function (r) { return r[m.key] != null; }).map(function (r) { return { yr: r.year, v: r[m.key] }; });
    m._by = {}; a.forEach(function (p) { m._by[p.yr] = p.v; }); return (m._p = a);
  }
  function valueAt(k, yr) { pointsOf(k); var v = METRICS[k]._by[yr]; return v == null ? null : v; }
  function domain(k) { var v = pointsOf(k).map(function (p) { return p.v; }); return [Math.min.apply(null, v), Math.max.apply(null, v)]; }
  function yRange(m, dom) { return m.yMax != null ? [m.yMin || 0, m.yMax] : [0, niceMax(dom[1])]; }
  function splitRuns(pts, sparse, cut) { // cut: año en que cambia la base de la fuente; nunca se une la línea
    var runs = [], cur = [];
    pts.forEach(function (p) { if (cur.length && (sparse || p.yr === cut || p.yr !== cur[cur.length - 1].yr + 1)) { runs.push(cur); cur = []; } cur.push(p); }); if (cur.length) runs.push(cur);
    return runs;
  }
  function monotone(P) {
    var n = P.length; if (n < 2) return "";
    var dx = [], dy = [], m = [], t = [], i;
    for (i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; dy[i] = P[i + 1][1] - P[i][1]; m[i] = dy[i] / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (i = 0; i < n - 1; i++) { if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; } var a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b; if (s > 9) { var k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; } }
    var d = "M" + P[0][0].toFixed(1) + "," + P[0][1].toFixed(1);
    for (i = 0; i < n - 1; i++) { var h = dx[i] / 3; d += "C" + (P[i][0] + h).toFixed(1) + "," + (P[i][1] + t[i] * h).toFixed(1) + " " + (P[i + 1][0] - h).toFixed(1) + "," + (P[i + 1][1] - t[i + 1] * h).toFixed(1) + " " + P[i + 1][0].toFixed(1) + "," + P[i + 1][1].toFixed(1); }
    return d;
  }
  function seaLine(x0, x1, y, amp, len, phase) {
    var d = "M" + x0 + "," + y, x;
    for (x = x0; x <= x1; x += 6) d += "L" + x + "," + (y + Math.sin((x + phase) / len * Math.PI * 2) * amp).toFixed(1);
    return d;
  }

  // ---------- geometry ----------
  var ML = 48, MR = 18, W = 900, H = 600;
  var CALL_TOP = 6, CALL_TIERS = 4, TIER = 20, CALL_H = CALL_TIERS * TIER + 8;
  var WAVE_TOP = CALL_TOP + CALL_H + 16, WAVE_H = 260, WAVE_BOTTOM = WAVE_TOP + WAVE_H;
  function xs(y) { return ML + (y - view.a) / (view.b - view.a) * (W - ML - MR); }
  function yearAt(px) { return view.a + (px - ML) / (W - ML - MR) * (view.b - view.a); }
  var wrap, svg, tip, nav, G = {};

  // ---------- draw (every animation frame) ----------
  function draw() {
    var m = METRICS[state.metric], dom = domain(state.metric), yr0 = yRange(m, dom), yMin = yr0[0], yMax = yr0[1], out = [], i;
    var span = view.b - view.a, plotW = W - ML - MR, X0 = ML, X1 = W - MR;
    function ys(v) { return WAVE_BOTTOM - ((v - yMin) / (yMax - yMin)) * WAVE_H; }
    var pts = pointsOf(state.metric).map(function (r) { return { yr: r.yr, v: r.v, x: xs(r.yr + 0.5), y: ys(r.v) }; });
    var cut = m.ind && D.indicators.series[m.ind].corte, runs = splitRuns(pts, m.sparse, cut);

    var stops = pts.map(function (p) { return [Math.max(0, Math.min(1, (p.x - X0) / plotW)), rampColor(dom[1] === dom[0] ? 1 : (p.v - dom[0]) / (dom[1] - dom[0]))]; });
    out.push('<defs><clipPath id="clipW"><rect x="' + X0 + '" y="' + (CALL_TOP - 2) + '" width="' + plotW + '" height="' + H + '"/></clipPath>' +
      '<linearGradient id="heat" gradientUnits="userSpaceOnUse" x1="' + X0 + '" x2="' + X1 + '" y1="0" y2="0">' + stops.map(function (s) { return '<stop offset="' + s[0].toFixed(4) + '" stop-color="' + s[1] + '"/>'; }).join("") + '</linearGradient>' +
      '<linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0.18"/></linearGradient>' +
      '<mask id="fadeMask" maskUnits="userSpaceOnUse" x="' + (X0 - 40) + '" y="' + (WAVE_TOP - 60) + '" width="' + (plotW + 80) + '" height="' + (WAVE_H + 80) + '"><rect x="' + (X0 - 40) + '" y="' + WAVE_TOP + '" width="' + (plotW + 80) + '" height="' + WAVE_H + '" fill="url(#fade)"/><rect x="' + (X0 - 40) + '" y="' + (WAVE_TOP - 60) + '" width="' + (plotW + 80) + '" height="60" fill="#fff"/></mask>' +
      '<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#5F6673" stroke-width="1.6" opacity=".7"/></pattern>' +
      '</defs>');

    // grid + y axis (ruled like graph paper)
    for (i = 0; i <= 4; i++) {
      var v = yMin + (yMax - yMin) * i / 4, yy = ys(v);
      out.push('<line x1="' + X0 + '" x2="' + X1 + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '" stroke="#18212E" stroke-width="' + (i === 0 ? 1.4 : 0.8) + '" ' + (i === 0 ? "" : 'opacity=".22"') + '/>');
      out.push('<text x="' + (X0 - 8) + '" y="' + (yy + 4).toFixed(1) + '" text-anchor="end" font-size="11.5" font-family="Inter,system-ui,sans-serif" fill="#454E5C">' + m.axis(v) + '</text>');
    }
    var ts = span > 50 ? 10 : span > 26 ? 5 : span > 12 ? 2 : 1, t0 = Math.ceil(view.a / ts) * ts;
    for (var t = t0; t < view.b; t += ts) {
      var tx = xs(t);
      out.push('<line x1="' + tx.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y1="' + WAVE_TOP + '" y2="' + (WAVE_BOTTOM + 5) + '" stroke="#18212E" stroke-width="0.8" opacity=".2"/>');
      out.push('<text x="' + tx.toFixed(1) + '" y="' + (WAVE_BOTTOM + 20) + '" text-anchor="middle" font-size="12" font-family="Inter,system-ui,sans-serif" fill="#18212E">' + t + '</text>');
    }

    out.push('<g clip-path="url(#clipW)">');
    // eras (sourced: PROMESA 2016-06-30; Title III filed 2017-05-03; plan effective 2022-03-15)
    var pX = xs(toYear("2016-06-30")), t3a = xs(toYear("2017-05-03")), t3b = xs(toYear("2022-03-15"));
    if (pX < X1) {
      out.push('<rect x="' + Math.max(X0, pX).toFixed(1) + '" y="' + WAVE_TOP + '" width="' + (X1 - Math.max(X0, pX)).toFixed(1) + '" height="' + WAVE_H + '" fill="#454E5C" opacity=".07"/>');
      var pLeft = Math.max(X0, pX) + 8, pFits = pLeft + (lang === "es" ? 340 : 270) < X1; out.push('<text x="' + pLeft.toFixed(1) + '" y="' + (WAVE_TOP + 17) + '" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="Inter,system-ui,sans-serif" fill="#454E5C" style="paint-order:stroke;stroke:var(--paper);stroke-width:3px">' + (pFits ? tt("era1full") : tt("era1short")) + '</text>');
    }
    if (t3b > X0 && t3a < X1) {
      var ba = Math.max(X0, t3a), bb = Math.min(X1, t3b);
      out.push('<rect x="' + ba.toFixed(1) + '" y="' + WAVE_TOP + '" width="' + (bb - ba).toFixed(1) + '" height="' + WAVE_H + '" fill="#18212E" opacity=".09"/>');
      out.push('<line x1="' + ba.toFixed(1) + '" x2="' + ba.toFixed(1) + '" y1="' + WAVE_TOP + '" y2="' + WAVE_BOTTOM + '" stroke="#18212E" stroke-width="1.4" stroke-dasharray="5 4" opacity=".7"/><line x1="' + bb.toFixed(1) + '" x2="' + bb.toFixed(1) + '" y1="' + WAVE_TOP + '" y2="' + WAVE_BOTTOM + '" stroke="#18212E" stroke-width="1.4" stroke-dasharray="5 4" opacity=".7"/>');
      if (bb - ba > 120) out.push('<text x="' + (ba + 8).toFixed(1) + '" y="' + (WAVE_TOP + 36) + '" font-size="10.5" font-weight="600" letter-spacing="1.2" font-family="Inter,system-ui,sans-serif" fill="#18212E" style="paint-order:stroke;stroke:var(--paper);stroke-width:3px">' + tt("era2") + '</text>');
    }
    // gap strips + dotted bridges
    for (var r = 0; r < runs.length - 1; r++) {
      var a = runs[r][runs[r].length - 1], b = runs[r + 1][0], gx0 = xs(a.yr + 1), gx1 = xs(b.yr);
      if (b.yr === cut) continue;
      if (!m.sparse) out.push('<rect x="' + gx0.toFixed(1) + '" y="' + (WAVE_BOTTOM - 8) + '" width="' + Math.max(0, gx1 - gx0).toFixed(1) + '" height="8" fill="url(#hatch)"/>');
      out.push('<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="#454E5C" stroke-width="1.8" stroke-dasharray="1 6" stroke-linecap="round"/>');
      if (!m.sparse && gx1 - gx0 > 100) out.push('<text x="' + ((gx0 + gx1) / 2).toFixed(1) + '" y="' + (WAVE_BOTTOM - 38) + '" text-anchor="middle" font-size="13.5" font-style="italic" font-family="EB Garamond,Georgia,serif" fill="#5F6673" style="paint-order:stroke;stroke:var(--paper);stroke-width:3px">' + tt(m.group === "debt" ? "noAudit" : "noFig") + '</text>');
    }
    // paper-cut wave layers
    out.push('<g>');
    runs.forEach(function (run) {
      var P = run.map(function (p) { return [p.x, p.y]; });
      if (run.length === 1) { var p = run[0]; out.push('<line x1="' + p.x.toFixed(1) + '" x2="' + p.x.toFixed(1) + '" y1="' + p.y.toFixed(1) + '" y2="' + WAVE_BOTTOM + '" stroke="url(#heat)" stroke-width="5" stroke-linecap="round" opacity=".8"/>'); return; }
      var d = monotone(P), close = 'L' + P[P.length - 1][0].toFixed(1) + ',' + WAVE_BOTTOM + 'L' + P[0][0].toFixed(1) + ',' + WAVE_BOTTOM + 'Z';
      out.push('<path d="' + d + close + '" fill="url(#heat)" mask="url(#fadeMask)"/>');
      out.push('<path d="' + d + '" fill="none" stroke="#18212E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>');
    });
    out.push('</g>');
    var vis = pts.filter(function (p) { return p.x >= X0 - 4 && p.x <= X1 + 4; });
    if (vis.length <= 30 || m.sparse) vis.forEach(function (p) { out.push('<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.8" fill="#FCFBF7" stroke="#18212E" stroke-width="1.7"/>'); });
    if (m.sparse) vis.forEach(function (p) { var hi = p.y < WAVE_TOP + 34; out.push('<text x="' + (hi ? p.x - 11 : p.x).toFixed(1) + '" y="' + (hi ? p.y + 4 : p.y - 12).toFixed(1) + '" text-anchor="' + (hi ? "end" : "middle") + '" font-size="12.5" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="#18212E" style="paint-order:stroke;stroke:var(--paper);stroke-width:3.5px">' + m.fmt(p.v) + '</text>'); });
    out.push('</g>');

    // margin notes with hand-drawn arrows
    function note(px, py, lines, dx, dy, anchor) {
      var tx2 = px + dx, ty2 = py + dy, s = "";
      lines.forEach(function (ln, k) { s += '<text x="' + tx2.toFixed(1) + '" y="' + (ty2 + k * 17).toFixed(1) + '" text-anchor="' + anchor + '" font-size="14.5" font-style="italic" font-weight="500" font-family="EB Garamond,Georgia,serif" fill="#18212E" style="paint-order:stroke;stroke:var(--paper);stroke-width:3.5px">' + esc(ln) + '</text>'; });
      var sx = anchor === "end" ? tx2 + 4 : tx2 - 4, sy = ty2 + (dy < 0 ? (lines.length - 1) * 17 + 5 : -14);
      var ex = px + (dx > 0 ? 6 : -6) * (anchor === "end" ? -1 : 1), ey = py + (dy < 0 ? -7 : 7);
      s += '<path d="M' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' Q' + ((sx + ex) / 2 + (dy < 0 ? -8 : 8)).toFixed(1) + ',' + ((sy + ey) / 2 + 10).toFixed(1) + ' ' + ex.toFixed(1) + ',' + ey.toFixed(1) + '" fill="none" stroke="#18212E" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M' + (ex - 5).toFixed(1) + ',' + (ey - (dy < 0 ? 3 : -3) - 5).toFixed(1) + ' L' + ex.toFixed(1) + ',' + ey.toFixed(1) + ' L' + (ex + 6).toFixed(1) + ',' + (ey - (dy < 0 ? 3 : -3) - 3).toFixed(1) + '" fill="none" stroke="#18212E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
      return s;
    }
    if (vis.length) {
      var pk = vis.reduce(function (p, q) { return q.v > p.v ? q : p; });
      if (W >= 560 && pk.x > X0 + 60 && pk.x < X1 - 60 && pk.x < pX - 10) out.push(note(pk.x, pk.y, [tt("peak", { v: m.fmt(pk.v) + " " + m.word }), tt("inYear", { y: pk.yr })], -34, -26, "end"));
      var p22 = pts.filter(function (p) { return p.yr === 2022; })[0];
      if (p22 && m.group === "debt" && p22.x > X0 + 20 && p22.x < X1 - 10 && span < 60) {
        var right = p22.x < X1 - 200;
        out.push(note(p22.x, p22.y, [tt("swap1", { a: "$34.3" + BN() }), tt("swap2", { b: "$7.4" + BN() })], right ? 22 : -22, 72, right ? "start" : "end"));
      }
    }
    G.pts = pts; G.ys = ys;

    function waveY(yearF) {
      for (var r = 0; r < runs.length; r++) {
        var run = runs[r]; if (run.length < 2) continue;
        var lo = run[0].yr + 0.5, hi = run[run.length - 1].yr + 0.5;
        if (yearF >= lo && yearF <= hi) { var k = Math.min(run.length - 2, Math.max(0, Math.floor(yearF - lo))), p0 = run[k], p1 = run[k + 1], f = Math.max(0, Math.min(1, yearF - (p0.yr + 0.5))); return p0.y + (p1.y - p0.y) * (3 * f * f - 2 * f * f * f); }
      }
      return null;
    }
    out.push('<g id="xh" style="pointer-events:none;display:none"><line id="xhl" y1="' + WAVE_TOP + '" y2="' + WAVE_BOTTOM + '" stroke="#18212E" stroke-width="1.4" stroke-dasharray="4 4"/><circle id="xhc" r="7" fill="none" stroke="#18212E" stroke-width="2.2"/></g>');

    // events: pinned tags + doodle badges
    var evs = D.events.filter(function (e) { var x = toYear(e.date); return !state.hidden[e.track] && x >= view.a - 0.02 && x <= view.b + 0.02; }).sort(function (p, q) { return toYear(p.date) - toYear(q.date); });
    var showLabels = span <= 16, tierEnd = []; for (i = 0; i < CALL_TIERS; i++) tierEnd.push(-999);
    var markerOut = [], leaderOut = [], tagOut = [], labeled = 0, wanted = 0;
    evs.forEach(function (e, idx) {
      var ex = toYear(e.date), cx = xs(ex); if (cx < X0 + 4 || cx > X1 - 4) return;
      var wy = waveY(ex), cy = wy == null ? WAVE_BOTTOM - 20 : wy, sel = state.sel.kind === "event" && state.sel.id === e.id, dim = !matchQ(e), r = sel ? 11.5 : 10;
      var et = etitle(e), lab = et.length > 26 ? et.slice(0, 25) + "…" : et, tw = lab.length * 6.1 + 16, tier = -1;
      if ((showLabels || (state.q && !dim)) && !dim) {
        wanted++;
        var left = cx + tw > X1 - 2; var tx0 = left ? cx - tw + 10 : cx - 10;
        for (i = 0; i < CALL_TIERS; i++) { if (tx0 > tierEnd[i] + 4) { tier = i; break; } }
        if (tier >= 0) { tierEnd[tier] = tx0 + tw; labeled++;
          var ty0 = CALL_TOP + tier * TIER, rot = ((idx * 37) % 5 - 2) * 0.55;
          leaderOut.push('<path d="M' + cx.toFixed(1) + ',' + (ty0 + 16).toFixed(1) + ' L' + cx.toFixed(1) + ',' + (cy - r - 1).toFixed(1) + '" stroke="#18212E" stroke-width="1" stroke-dasharray="2 3" opacity=".65"/>');
          tagOut.push('<g style="pointer-events:none"><rect x="' + tx0.toFixed(1) + '" y="' + ty0 + '" width="' + tw.toFixed(1) + '" height="17" rx="3" fill="' + (sel ? "#F0DCA8" : "#FCFBF7") + '" stroke="#18212E" stroke-width="1"/><text x="' + (tx0 + 7).toFixed(1) + '" y="' + (ty0 + 12.2) + '" font-size="10.5" font-family="Inter,system-ui,sans-serif" fill="#18212E">' + esc(lab) + '</text></g>');
        }
      }
      markerOut.push('<g data-kind="event" data-id="' + e.id + '" tabindex="0" role="button" aria-label="' + esc(etitle(e)) + ', ' + fmtDate(e.date) + '" style="cursor:pointer" opacity="' + (dim ? 0.28 : 1) + '"><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="15" fill="transparent"/>' + icon(e.track, cx, cy, r, sel) + '</g>');
    });
    out.push(leaderOut.join("")); out.push(tagOut.join(""));
    if (!showLabels && evs.length) out.push('<text x="' + X1 + '" y="' + (CALL_TOP + 14) + '" text-anchor="end" font-size="13.5" font-style="italic" font-family="EB Garamond,Georgia,serif" fill="#5F6673">' + (W < 560 ? tt("hint16s") : tt("hint16")) + '</text>');
    else if (showLabels && labeled < wanted) out.push('<text x="' + X1 + '" y="' + (CALL_TOP + CALL_H + 6) + '" text-anchor="end" font-size="13" font-style="italic" font-family="EB Garamond,Georgia,serif" fill="#5F6673">' + (W < 560 ? tt("hiddenS") : tt("hiddenTags")) + '</text>');
    out.push(markerOut.join(""));

    // sea lines + governors
    var gy = WAVE_BOTTOM + 38;
    out.push('<text x="' + (X0 + 2) + '" y="' + (gy + 12) + '" font-size="11" font-weight="600" letter-spacing="1.4" font-family="Inter,system-ui,sans-serif" fill="#18212E">' + tt("laneTitle") + '</text>');
    if (!state.hidden.governors) D.governors.forEach(function (g) {
      [[g.start, g.end]].concat((g.extra || []).map(function (e) { return [e.start, e.end]; })).forEach(function (sp) {
        var a = toYear(sp[0]), b = sp[1] ? toYear(sp[1]) : AXIS_MAX + 1; if (b < view.a || a > view.b) return;
        var x0 = Math.max(X0, xs(a)), x1 = Math.min(X1, xs(b)), w = x1 - x0 - 2, sel = state.sel.kind === "gov" && state.sel.id === g.id, nm = lastName(g), by = gy + 22, bh = 30, nt = 0;
        var pts2 = x0.toFixed(1) + ',' + by + ' ' + (x0 + w).toFixed(1) + ',' + by + ' ' + (x0 + w - nt).toFixed(1) + ',' + (by + bh / 2) + ' ' + (x0 + w).toFixed(1) + ',' + (by + bh) + ' ' + x0.toFixed(1) + ',' + (by + bh);
        out.push('<g data-kind="gov" data-id="' + g.id + '" tabindex="0" role="button" aria-label="' + esc(gname(g)) + '" data-zr="' + zr(sp[0], sp[1]) + '" style="cursor:pointer"><polygon points="' + pts2 + '" fill="' + PCOL[g.party] + '" stroke="' + (sel ? "#18212E" : "#FCFBF7") + '" stroke-width="' + (sel ? 3 : 1.5) + '" stroke-linejoin="round"/>' +
          (w > 22 + nm.length * 7 ? '<text x="' + (x0 + 8).toFixed(1) + '" y="' + (by + 19) + '" font-size="12" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="#FCFBF7" style="pointer-events:none">' + esc(nm) + '</text>' : "") + '</g>');
      });
    });

    var ROWLAB = 'text-anchor="end" font-size="9.5" font-weight="600" letter-spacing=".6" font-family="Inter,system-ui,sans-serif" fill="#5F6673"';
    if (!state.hidden.governors) out.push('<text x="' + (X0 - 6) + '" y="' + (gy + 41) + '" ' + ROWLAB + '>' + tt("rowGov") + '</text>');
    var lyTop = gy + 60;
    if (!state.hidden.legislature) [["senate", tt("rowSen")], ["house", tt("rowHouse")]].forEach(function (ch, ci) {
      var ry = lyTop + ci * 28;
      out.push('<text x="' + (X0 - 6) + '" y="' + (ry + 15) + '" ' + ROWLAB + '>' + ch[1] + '</text>');
      D.legislature.filter(function (t) { return t.chamber === ch[0]; }).forEach(function (t) {
        var a = toYear(t.start), b = toYear(t.end); if (b < view.a || a > view.b) return;
        var x0 = Math.max(X0, xs(a)), x1 = Math.min(X1, xs(b)), w = Math.max(0, x1 - x0 - 2), sel = state.sel.kind === "leg" && state.sel.id === t.id;
        out.push('<g data-kind="leg" data-id="' + t.id + '" tabindex="0" role="button" aria-label="' + esc(CHAMBER[t.chamber] + ", " + t.party + " " + (t.plurality ? tt("plu") : tt("maj")) + ", " + t.start.slice(0, 4) + tt("rangeTo") + t.end.slice(0, 4)) + '" data-zr="' + zr(t.start, t.end) + '" style="cursor:pointer"><rect x="' + x0.toFixed(1) + '" y="' + ry + '" width="' + w.toFixed(1) + '" height="22" fill="' + PCOL[t.party] + '" stroke="' + (sel ? "#18212E" : "#FCFBF7") + '" stroke-width="' + (sel ? 3 : 1.5) + '"/>' +
          (w > 38 ? '<text x="' + (x0 + 7).toFixed(1) + '" y="' + (ry + 15) + '" font-size="11" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="#FFFFFF" style="pointer-events:none">' + t.party + (t.plurality ? "*" : "") + '</text>' : "") + '</g>');
      });
    });

    // federal aid lane
    var ay = gy + (state.hidden.legislature ? 76 : 132); H = ay + 6;
    if (!state.hidden.aid) {
      var AH = 58; out.push('<text x="' + (X0 + 2) + '" y="' + (ay + 12) + '" font-size="11" font-weight="600" letter-spacing="1.4" font-family="Inter,system-ui,sans-serif" fill="#18212E">' + tt("aidTitle") + '</text><text x="' + (W < 560 ? X0 + 2 : X1) + '" text-anchor="' + (W < 560 ? "start" : "end") + '" y="' + (W < 560 ? ay + 27 : ay + 11) + '" font-size="11.5" font-family="Inter,system-ui,sans-serif" fill="#5F6673">' + (W < 560 ? tt("aidSubS") : tt("aidSub")) + '</text>');
      var base = ay + (W < 560 ? 54 : 28) + AH, aMax = 40, ap = D.aid.points.map(function (p) { return { p: p, x: xs(toYear(p.date)), y: base - (p.value / aMax) * AH }; }).filter(function (q) { return q.x >= X0 - 6 && q.x <= X1 + 6; });
      out.push('<line x1="' + X0 + '" x2="' + X1 + '" y1="' + base + '" y2="' + base + '" stroke="#18212E" stroke-width="1.5"/>');
      if (ap.length > 1) out.push('<path d="' + monotone(ap.map(function (q) { return [q.x, q.y]; })) + '" fill="none" stroke="#18212E" stroke-width="2" stroke-linecap="round"/>');
      var lastLX = -999;
      ap.forEach(function (q, idx) {
        var sel = state.sel.kind === "aid" && state.sel.id === q.p.date, lab = idx === ap.length - 1 || q.x - lastLX > 50; if (lab) lastLX = q.x;
        out.push('<g data-kind="aid" data-id="' + q.p.date + '" tabindex="0" role="button" aria-label="' + esc(aidx().label(q.p)) + '" style="cursor:pointer"><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="15" fill="transparent"/>' + icon("aid", q.x, q.y, sel ? 10 : 8.5, sel) +
          (lab ? '<text x="' + q.x.toFixed(1) + '" y="' + (q.y - 14).toFixed(1) + '" text-anchor="' + (q.x > X1 - 44 ? "end" : "middle") + '" font-size="12" font-weight="600" font-family="Inter,system-ui,sans-serif" fill="#18212E" style="pointer-events:none;paint-order:stroke;stroke:var(--paper);stroke-width:3.5px">$' + q.p.value + BN() + '</text>' : "") + '</g>');
      });
      if (!ap.length) out.push('<text x="' + ((X0 + X1) / 2) + '" y="' + (ay + 28 + AH / 2) + '" text-anchor="middle" font-size="13.5" font-style="italic" font-family="EB Garamond,Georgia,serif" fill="#5F6673">' + tt("noAid") + '</text>');
      H = base + 12;
    }
    out.push('<rect id="brush" y="' + WAVE_TOP + '" height="' + WAVE_H + '" fill="#18212E" opacity="0.14" stroke="#18212E" stroke-dasharray="5 4" style="pointer-events:none" display="none"/>');
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = out.join("");
    drawNav();
  }

  // ---------- overview navigator ----------
  function drawNav() {
    if (!nav) return;
    var m = METRICS[state.metric], dom = domain(state.metric), yr0 = yRange(m, dom), yMin = yr0[0], yMax = yr0[1], plotW = W - ML - MR, top = 4, base = 36, h = base - top, out = [], runs = splitRuns(pointsOf(state.metric), m.sparse, m.ind && D.indicators.series[m.ind].corte);
    function nx(y) { return ML + (y - AXIS_MIN) / FULLSPAN * plotW; }
    out.push('<rect x="' + ML + '" y="' + top + '" width="' + plotW + '" height="' + (base - top + 12) + '" fill="#FCFBF7"/>');
    runs.forEach(function (run) {
      var P = run.map(function (r) { return [nx(r.yr + 0.5), base - (r.v - yMin) / (yMax - yMin) * h]; });
      if (P.length < 2) { out.push('<line x1="' + P[0][0].toFixed(1) + '" x2="' + P[0][0].toFixed(1) + '" y1="' + P[0][1].toFixed(1) + '" y2="' + base + '" stroke="#454E5C" stroke-width="2.5"/><circle cx="' + P[0][0].toFixed(1) + '" cy="' + P[0][1].toFixed(1) + '" r="2.6" fill="#454E5C"/>'); return; }
      var d = monotone(P);
      out.push('<path d="' + d + 'L' + P[P.length - 1][0].toFixed(1) + ',' + base + 'L' + P[0][0].toFixed(1) + ',' + base + 'Z" fill="#BDB5A2" opacity=".55"/>');
      out.push('<path d="' + d + '" fill="none" stroke="#454E5C" stroke-width="1.2"/>');
    });
    out.push('<line x1="' + ML + '" x2="' + (W - MR) + '" y1="' + base + '" y2="' + base + '" stroke="#18212E" stroke-width="1"/>');
    var gs = [];
    D.governors.forEach(function (g) { gs.push([g.start, g.end, g.party]); (g.extra || []).forEach(function (x) { gs.push([x.start, x.end, g.party]); }); });
    gs.forEach(function (r) {
      var a = Math.max(AXIS_MIN, toYear(r[0])), b = r[1] ? Math.min(AXIS_MAX + 1, toYear(r[1])) : AXIS_MAX + 1;
      out.push('<rect x="' + nx(a).toFixed(1) + '" y="' + (base + 3) + '" width="' + Math.max(1, nx(b) - nx(a) - 1).toFixed(1) + '" height="6" fill="' + (PCOL[r[2]] || "#8A8F99") + '"/>');
    });
    var step10 = W < 560 ? 20 : 10;
    for (var y = 1950; y <= 2020; y += 10) {
      var tx = nx(y); out.push('<line x1="' + tx.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y1="' + (base + 10) + '" y2="' + (base + 14) + '" stroke="#454E5C" stroke-width="1"/>');
      if (y % step10 === 0) out.push('<text x="' + tx.toFixed(1) + '" y="' + (base + 26) + '" text-anchor="middle" font-size="10.5" font-family="Inter,system-ui,sans-serif" fill="#454E5C">' + y + '</text>');
    }
    var x1 = Math.max(ML, nx(view.a)), x2 = Math.min(W - MR, nx(view.b)), wy = top - 2, wh = base - top + 14;
    if (x1 > ML) out.push('<rect x="' + ML + '" y="' + top + '" width="' + (x1 - ML).toFixed(1) + '" height="' + (base - top + 12) + '" fill="#F4F1E8" opacity=".78" style="pointer-events:none"/>');
    if (x2 < W - MR) out.push('<rect x="' + x2.toFixed(1) + '" y="' + top + '" width="' + (W - MR - x2).toFixed(1) + '" height="' + (base - top + 12) + '" fill="#F4F1E8" opacity=".78" style="pointer-events:none"/>');
    var ww = Math.max(4, x2 - x1);
    out.push('<rect data-nav="move" x="' + x1.toFixed(1) + '" y="' + wy + '" width="' + ww.toFixed(1) + '" height="' + wh + '" rx="3" fill="#18212E" fill-opacity=".06" stroke="#18212E" stroke-width="1.6" style="cursor:grab"/>');
    [[x1, "l"], [x1 + ww, "r"]].forEach(function (hd) {
      out.push('<rect data-nav="' + hd[1] + '" x="' + (hd[0] - 7).toFixed(1) + '" y="' + wy + '" width="14" height="' + wh + '" fill="transparent" style="cursor:ew-resize"/>');
      out.push('<rect x="' + (hd[0] - 2.5).toFixed(1) + '" y="' + (wy + wh / 2 - 8) + '" width="5" height="16" rx="2.5" fill="#18212E" style="pointer-events:none"/>');
    });
    nav.setAttribute("viewBox", "0 0 " + W + " " + NAVH);
    nav.innerHTML = out.join("");
  }

  // ---------- panels ----------
  function glyphSvg(kind) { return '<svg viewBox="-10 -10 20 20" aria-hidden="true"><g fill="' + (kind === "aid" ? "#18212E" : "#FCFBF7") + '" stroke="#18212E" stroke-width="1.7" stroke-linejoin="round">' + SHAPE[kind] + '</g></svg>'; }
  function renderLegend() {
    var m = METRICS[state.metric], dom = domain(state.metric);
    var grad = "linear-gradient(90deg," + ["--h0", "--h1", "--h2", "--h3", "--h4"].map(css).join(",") + ")";
    document.getElementById("legend").innerHTML = '<b>' + tt("key") + '</b><span class="ramp"><span>' + m.fmt(dom[0]) + ' ' + tt("lowest") + '</span><i style="background:' + grad + '"></i><span>' + m.fmt(dom[1]) + ' ' + tt("highest") + '</span></span>' +
      '<span class="parties">' + ["PPD", "PNP", "PIP"].map(function (k) { return '<span><i class="sw" style="background:' + PCOL[k] + '"></i>' + k + ' · ' + tt("pd_" + k) + '</span>'; }).join("") + '</span>' +
      '<span class="shapes">' + TRACKS.map(function (t) { return '<span>' + glyphSvg(t.id) + t.label + '</span>'; }).join("") + '</span>';
    document.getElementById("metricNote").textContent = m.note;
    var ser = m.ind && D.indicators.series[m.ind], cita = ser ? ser.cita || fuIds(ser.sources) : fuIds(D.rulesSources.econ.filter(function (x) { return x.k === "debt"; }), "u");
    document.getElementById("metricSrc").innerHTML = esc(tt("srcWord2")) + ": " + fuBtn(cita, cita.split(",").length);
    document.getElementById("hint").textContent = tt("hint");
  }
  function renderList() {
    var items = D.events.filter(function (e) { var x = toYear(e.date); return !state.hidden[e.track] && matchQ(e) && x >= view.a && x <= view.b; }).sort(function (a, b) { return toYear(a.date) - toYear(b.date); });
    document.getElementById("listSummary").textContent = tt("listSummary") + " (" + items.length + ")";
    document.getElementById("list").innerHTML = items.length ? items.map(function (e) { return '<button class="row-btn" data-kind="event" data-id="' + e.id + '"><span class="d">' + fmtDate(e.date) + '</span><span class="t">' + TRACK_LABEL[e.track] + '</span><span class="n">' + esc(etitle(e)) + '</span></button>'; }).join("") : '<p class="note" style="padding:12px 4px">' + tt("listEmpty") + '</p>';
  }
  function sourcesHtml(src, conf) {
    return fuSrcBlock(fuIds(src), src.length);
  }
  function zbtn(pairs) { return '<div class="pill">' + pairs.map(function (pr) { var r = termRange(pr[0], pr[1]); return '<button data-zoom="' + r[0] + '-' + r[1] + '">' + tt("zoomTerm", { a: r[0], b: r[1] }) + '</button>'; }).join("") + '</div>'; }
  var OTHERCOL = { "Ind.": "#8A8F99", PD: "#7A5A9E", MVC: "#B5A642" };
  function pcol(p) { return PCOL[p] || OTHERCOL[p] || "#8A8F99"; }
  function pname(p) { return PNAME[p] || (p === "PD" ? tt("party_PD") : p === "Ind." ? tt("party_IND") : p === "MVC" ? tt("party_MVC") : p); }
  function hemiSvg(list, t, word) {
    var N = list.length, R = N > 40 ? 4 : 3, cx = 200, cy = 196, rin = 88, rout = 188, rs = [], tot = 0, i, j, dots = [];
    for (i = 0; i < R; i++) { rs.push(rin + i * (rout - rin) / (R - 1)); tot += rs[i]; }
    var ns = rs.map(function (r) { return Math.max(2, Math.round(N * r / tot)); }), diff = N - ns.reduce(function (a, b) { return a + b; }, 0);
    for (i = R - 1; diff !== 0; i = (i + R - 1) % R) { ns[i] += diff > 0 ? 1 : -1; diff += diff > 0 ? -1 : 1; }
    var dr = (rout - rin) / (R - 1), minArc = Infinity;
    rs.forEach(function (r, k) { minArc = Math.min(minArc, r * Math.PI / (ns[k] - 1)); });
    var rad = Math.max(3, Math.min(dr, minArc) * 0.42);
    rs.forEach(function (r, k) { for (j = 0; j < ns[k]; j++) { var th = Math.PI - j * Math.PI / (ns[k] - 1); dots.push({ x: cx + r * Math.cos(th), y: cy - r * Math.sin(th), th: th, r: r }); } });
    dots.sort(function (a, b) { return b.th - a.th || a.r - b.r; });
    var out = '<svg class="hemi" viewBox="0 0 400 214" role="img" aria-label="' + esc(tt("hemiLabel")) + '">';
    dots.forEach(function (d, k) { var m = list[k]; out += '<circle cx="' + d.x.toFixed(1) + '" cy="' + d.y.toFixed(1) + '" r="' + rad.toFixed(1) + '" fill="' + pcol(m.party) + '"><title>' + esc(m.name + " · " + m.party + (t ? " · " + howOf(t, m).short : "")) + '</title></circle>'; });
    out += '<text x="200" y="176" text-anchor="middle" font-size="40" font-family="EB Garamond,Georgia,serif" fill="#18212E">' + N + '</text><text x="200" y="196" text-anchor="middle" font-size="12" letter-spacing="1.2" font-family="Inter,system-ui,sans-serif" fill="#454E5C">' + esc((word || tt("seatWord")).toUpperCase()) + '</text></svg>';
    return out;
  }
  var MAPCX = null;
  function muniSegs(t, M, mu, old) {
    var rows = [], areas = old ? (mu.so || mu.s) : mu.s, ord = D.map.order;
    if (t.chamber === "senate") areas.forEach(function (a) { M.members.forEach(function (m) { if (m.seat === "d" && m.area === a) rows.push({ m: m, w: 1, label: tt("distSen", { a: a }) }); }); });
    else if (old) areas.forEach(function (a) { var i = ord.indexOf(a); for (var d = i * 5 + 1; d <= i * 5 + 5; d++) M.members.forEach(function (m) { if (m.seat === "d" && m.district === d) rows.push({ m: m, w: 1, label: tt("distHouse", { d: d }) }); }); });
    else mu.h.forEach(function (x) { M.members.forEach(function (m) { if (m.seat === "d" && m.district === x[0]) rows.push({ m: m, w: x[1], label: tt("distHouse", { d: x[0] }) }); }); });
    return rows;
  }
  function mapHtml(t, M) {
    var G = D.map; if (!G) return "";
    var old = !M.map, PO = ["PNP", "PPD", "PIP", "PD", "MVC", "Ind."], defs = "", paths = "", seen = {}, atl = M.members.filter(function (m) { return m.seat === "al"; }).length, split = false;
    var rows = {};
    G.munis.forEach(function (mu, i) {
      var r = muniSegs(t, M, mu, old), tw = 0, by = {}, keys;
      r.forEach(function (x) { tw += x.w; by[x.m.party] = (by[x.m.party] || 0) + x.w; });
      rows[mu.n] = r;
      keys = Object.keys(by).sort(function (a, b) { var ia = PO.indexOf(a), ib = PO.indexOf(b); return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib); });
      var fill = "#D9D6CC";
      if (keys.length === 1) fill = pcol(keys[0]);
      else if (keys.length > 1) {
        split = true;
        var id = "pm" + keys.map(function (k) { return k + Math.round(by[k] / tw * 100); }).join("_").replace(/[^A-Za-z0-9_]/g, "");
        if (!seen[id]) {
          seen[id] = 1; var x0 = 0, W = 10, rects = "";
          keys.forEach(function (k) { var w = by[k] / tw * W; rects += '<rect x="' + x0.toFixed(2) + '" y="0" width="' + (w + 0.05).toFixed(2) + '" height="' + W + '" fill="' + pcol(k) + '"/>'; x0 += w; });
          defs += '<pattern id="' + id + '" width="' + W + '" height="' + W + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' + rects + '</pattern>';
        }
        fill = "url(#" + id + ")";
      }
      var who = r.map(function (x) { return x.m.name + " (" + x.m.party + ")"; }).join("; ");
      paths += '<path class="m" data-muni="' + i + '" d="' + mu.d + '" fill="' + fill + '" tabindex="0" role="button" aria-label="' + esc(mu.n + ": " + who) + '"/>';
    });
    MAPCX = { t: t, M: M, rows: rows, sticky: -1, old: old };
    var h = '<h3>' + tt("mapH") + '</h3><svg class="pmap" viewBox="0 0 ' + G.w + ' ' + G.h + '" role="group" aria-label="' + esc(tt("mapAria")) + '"><defs>' + defs + '</defs>' + paths + '<path class="hl" d=""/></svg>' +
      '<div class="minfo empty" id="minfo" aria-live="polite">' + esc(tt("mapHint")) + '</div>';
    var pk = []; Object.keys(rows).forEach(function (n) { rows[n].forEach(function (x) { if (pk.indexOf(x.m.party) < 0) pk.push(x.m.party); }); });
    pk.sort(function (a, b) { return PO.indexOf(a) - PO.indexOf(b); });
    h += '<p class="mkey">' + pk.map(function (q) { return '<span><i class="sw" style="background:' + pcol(q) + '"></i>' + esc(pname(q)) + '</span>'; }).join("") + (split ? '<span><i class="st"></i>' + esc(tt("mapSplit")) + '</span>' : '') + '</p>';
    h += '<p class="note">' + esc(tt((t.chamber === "senate" ? "mapNote" : "mapNote") + (old ? "Old" : "") + (t.chamber === "senate" ? "Sen" : "House"), { n: atl })) + '</p>';
    return h;
  }
  function showMuni(i, hover) {
    var c = MAPCX, box = document.getElementById("minfo"), hl = document.querySelector("#detail .pmap path.hl"); if (!c || !box || !hl) return;
    if (i < 0) i = c.sticky;
    if (i < 0) { hl.setAttribute("d", ""); box.className = "minfo empty"; box.textContent = tt("mapHint"); return; }
    var mu = D.map.munis[i], r = c.rows[mu.n];
    hl.setAttribute("d", mu.d); box.className = "minfo";
    box.innerHTML = '<b>' + esc(mu.n) + '</b>' + mayorLine(mu.n) + '<ul>' + r.map(function (x) {
      return '<li><i class="sw" style="background:' + pcol(x.m.party) + '"></i>' + nameLink(x.m) + ' <small>' + esc(x.m.party + " · " + x.label) + (c.t.chamber === "house" && !c.old && x.w > 1 ? " · " + tt("mapPrecincts", { n: x.w }) : "") + '</small></li>';
    }).join("") + '</ul>';
  }
  function howOf(t, m) {
    if (m.seat === "al") return m.added ? { k: "add", short: tt("howAddS"), tip: tt("howAddTip") } : { k: "al", short: tt("atLarge"), tip: tt("howAlTip") };
    var d = t.chamber === "senate" ? tt("distSen", { a: m.area }) : tt("distHouse", { d: m.district });
    return { k: "d", short: d, tip: tt("howDTip") };
  }
  function howChip(t, m) { var o = howOf(t, m); return '<span class="how how-' + o.k + '" title="' + esc(o.tip) + '">' + esc(o.short) + '</span>'; }
  function howSummary(t, list, order) {
    var rows = [["d", "howD"], ["al", "howAl"], ["add", "howAdd"]], h = '<h3>' + tt("howH") + '</h3><div class="hsum">';
    rows.forEach(function (r) {
      var g = list.filter(function (m) { return howOf(t, m).k === r[0]; }); if (!g.length) return;
      var by = {}; g.forEach(function (m) { by[m.party] = (by[m.party] || 0) + 1; });
      h += '<div class="hrow"><span class="how how-' + r[0] + '">' + esc(tt(r[1])) + '</span><b>' + g.length + '</b><span class="hp">' + order.filter(function (q) { return by[q]; }).map(function (q) { return '<span><i class="sw" style="background:' + pcol(q) + '"></i>' + esc(q) + ' ' + by[q] + '</span>'; }).join("") + '</span><span class="hrow-d">' + esc(tt(r[1] + "Tip")) + '</span></div>';
    });
    return h + '</div><p class="note">' + esc(tt("howNote")) + '</p>';
  }
  function seatLabel(t, m) {
    var a = m.seat === "al" ? tt("atLarge") : t.chamber === "senate" ? tt("distSen", { a: m.area }) : tt("distHouse", { d: m.district }) + (m.places ? " · " + m.places : "");
    return a + (m.added ? " · " + tt("addedSeat") : "");
  }
  function legTermOf(m) { var t = null; Object.keys(D.members).forEach(function (k) { if (!t && /^(senate|house)-\d{4}$/.test(k) && D.members[k].members.indexOf(m) >= 0) t = { ch: k.slice(0, -5), t: k.slice(-4) }; }); return t; }
  function nameLink(m) {
    // Senadores y representantes: el nombre abre su pantalla propia en Borinquen (ahí está el enlace al perfil oficial)
    var st = legTermOf(m); if (st) return '<button type="button" class="plink" data-sen="' + esc(m.name) + '" data-sent="' + st.t + '" data-sench="' + st.ch + '">' + esc(m.name) + '</button>';
    if (!m.url) return esc(m.name);
    var weak = m.url_ok === false || m.url_ok === "index";
    return '<a class="plink' + (weak ? ' guess' : '') + '" href="' + m.url + '" target="_blank" rel="noopener" title="' + esc(tt(m.url_ok === "index" ? "linkIndex" : m.url_ok === false ? "linkGuess" : m.url.indexOf("web.archive.org") > -1 ? "linkArchive" : "linkOfficial")) + '">' + esc(m.name) + '</a>';
  }
  function membersHtml(t) {
    var M = D.members && D.members[t.id]; if (!M) return "";
    var list = M.members.slice(), counts = {}, order, h = "";
    list.forEach(function (m) { counts[m.party] = (counts[m.party] || 0) + 1; });
    order = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    var sorted = []; order.forEach(function (p) { list.forEach(function (m) { if (m.party === p) sorted.push(m); }); });
    h += '<h3>' + tt("membersH", { n: list.length }) + '</h3>' + hemiSvg(sorted, t) + howSummary(t, list, order) + mapHtml(t, M);
    var dirU = t.chamber === "senate" ? "https://senado.pr.gov/senadores" : "https://web.archive.org/web/2025/https://www.camara.pr.gov/page-team/";
    var hasU = list.some(function (m) { return m.url; });
    h += '<p class="dirline">' + esc(tt(hasU ? "linksNote" : "linksNone")) + ' <a href="' + dirU + '" target="_blank" rel="noopener">' + esc(tt("linksDir")) + ' ↗</a></p>';
    var lead = list.filter(function (m) { return m.role_en; }); var rk = function (m) { var r = m.role_en; return /^(President of|Speaker of)/.test(r) ? 0 : /(pro tempore|Vice President)/.test(r) ? 1 : /^Majority Leader/.test(r) ? 2 : /^Majority Whip/.test(r) ? 3 : /^Minority Leader/.test(r) ? 4 : /^Minority Whip/.test(r) ? 5 : 6; }; lead.sort(function (a, b) { return rk(a) - rk(b); });
    if (lead.length) h += '<h3>' + tt("leadH") + '</h3><ul class="lead">' + lead.map(function (m) { return '<li><b>' + nameLink(m) + '</b><span>' + esc(lang === "es" ? m.role_es : m.role_en) + ' · ' + esc(m.party) + ' · ' + howChip(t, m) + '</span></li>'; }).join("") + '</ul>';
    order.forEach(function (p) {
      var g = list.filter(function (m) { return m.party === p; });
      g.sort(function (a, b) { return (a.role_en ? 0 : 1) - (b.role_en ? 0 : 1) || (a.seat === "al") - (b.seat === "al") || (a.district || 0) - (b.district || 0) || a.name.localeCompare(b.name, "es"); });
      h += '<details class="mlist"><summary><i class="sw" style="background:' + pcol(p) + '"></i>' + esc(pname(p)) + '<b>' + g.length + '</b></summary><ul>' + g.map(function (m) {
        var nm = nameLink(m);
        return '<li>' + nm + '<small>' + howChip(t, m) + esc((m.places && m.seat !== "al" ? m.places : "") + (m.role_en ? (m.places && m.seat !== "al" ? " · " : "") + (lang === "es" ? m.role_es : m.role_en) : '')) + '</small>' + (m.note_en ? '<small class="mn">' + esc(lang === "es" ? m.note_es : m.note_en) + '</small>' : '') + '</li>';
      }).join("") + '</ul></details>';
    });
    h += '<p class="note">' + esc(lang === "es" ? M.note_es : M.note_en) + '</p>';
    return h;
  }
  function renderDetail() {
    var el = document.getElementById("detail"), s = state.sel, left = "", right = "";
    if (s.kind === "event" && evById[s.id]) {
      var e = evById[s.id];
      left = '<div class="meta"><span class="tag">' + TRACK_LABEL[e.track] + '</span><span>' + fmtDate(e.date) + '</span></div><h2>' + esc(etitle(e)) + '</h2><p>' + esc(esum(e)) + '</p>';
      if (e.people && e.people.length) left += '<h3>' + tt("whoOffice") + '</h3><div class="pill">' + e.people.map(function (id) { return '<button data-kind="gov" data-id="' + id + '">' + esc(gname(govById[id])) + '</button>'; }).join("") + '</div>';
      right = sourcesHtml(e.sources, e.confidence);
    } else if (s.kind === "gov" && govById[s.id]) {
      var g = govById[s.id], a = toYear(g.start), b = g.end ? toYear(g.end) : 9999;
      var during = D.events.filter(function (ev) { var t = toYear(ev.date); return t >= a && t <= b; }).sort(function (x, y) { return toYear(x.date) - toYear(y.date); });
      left = '<div class="meta"><span class="tag">' + tt("govTag") + '</span><span>' + g.party + '</span><span>' + fmtDate(g.start) + tt("rangeTo") + (g.end ? fmtDate(g.end) : tt("present")) + '</span></div><h2>' + esc(gname(g)) + '</h2><p>' + esc(gsum(g)) + '</p>';
      if (g.extra && g.extra.length) left += '<p class="note">' + tt("alsoIn", { r: g.extra.map(function (x) { return fmtDate(x.start) + tt("rangeTo") + fmtDate(x.end); }).join("; ") }) + '</p>';
      if (during.length) left += '<h3>' + tt("onWatch") + '</h3><div class="rel">' + during.map(function (ev) { return '<button data-kind="event" data-id="' + ev.id + '"><span>' + fmtDate(ev.date) + '</span>' + esc(etitle(ev)) + '</button>'; }).join("") + '</div>';
      left += zbtn([[g.start, g.end]].concat((g.extra || []).map(function (x) { return [x.start, x.end]; })));
      right = sourcesHtml(g.sources, g.confidence);
    } else if (s.kind === "leg" && legById[s.id]) {
      var t = legById[s.id], cn = tt("chart_" + t.chamber), y0 = t.start.slice(0, 4), y1 = t.end.slice(0, 4), gv = govAt(t.start), same = gv && gv.party === t.party;
      var other = D.legislature.filter(function (x) { return x.start === t.start && x.chamber !== t.chamber; })[0], nt = lnote(t);
      left = '<div class="meta"><span class="tag">' + tt("legTag") + '</span><span>' + CHAMBER[t.chamber] + '</span><span>' + y0 + tt("rangeTo") + y1 + '</span></div><h2>' + tt(t.plurality ? "legTitlePlu" : "legTitleMaj", { p: t.party, c: cn, y0: y0, y1: y1 }) + '</h2>' +
        '<p>' + tt(t.plurality ? "legPlu" : "legMaj", { party: PNAME[t.party], c: cn, y: y0 }) + (gv ? tt(same ? "govSame" : "govDiff", { g: esc(gname(gv)), gp: gv.party }) : '') + '</p>';
      if (t.seats) left += '<h3>' + tt("seatsWon", { n: t.seats_total }) + '</h3><div class="seats">' + t.seats.map(function (q) { return '<span><i class="sw" style="background:' + pcol(q.party) + '"></i>' + esc(q.party) + ' <b>' + q.n + '</b></span>'; }).join("") + '</div>';
      else left += '<p class="note">' + tt("seatsNote") + '</p>';
      if (nt) left += '<p class="note">' + esc(nt) + '</p>';
      left += membersHtml(t);
      if (gv) left += '<h3>' + tt("govStart") + '</h3><div class="pill"><button data-kind="gov" data-id="' + gv.id + '">' + esc(gname(gv)) + '</button></div>';
      if (other) left += '<h3>' + tt("otherCh") + '</h3><div class="pill"><button data-kind="leg" data-id="' + other.id + '">' + tt(other.plurality ? "tipOtherPlu" : "tipOther", { c: CHAMBER[other.chamber], p: other.party }) + '</button></div>';
      left += zbtn([[t.start, t.end]]);
      right = sourcesHtml(t.sources, t.confidence);
    } else if (s.kind === "munis") {
      var mp = munisPanel(); left = mp.left; right = mp.right;
    } else if (s.kind === "rules" || s.kind === "seats") {
      var rp = rulesPanel(s.kind === "seats"); left = rp.left; right = rp.right;
    } else if (s.kind === "org" && D.org && orgNodes()[s.id]) {
      var op = orgPanel(s.id); left = op.left; right = op.right;
    } else if (s.kind === "aid") {
      var A = aidx(), p = D.aid.points.filter(function (q) { return q.date === s.id; })[0];
      left = '<div class="meta"><span class="tag">' + tt("aidTag") + '</span><span>' + fmtDate(p.date) + '</span></div><h2>' + esc(A.label(p)) + '</h2><p>' + esc(A.title) + '. ' + esc(A.note) + '</p><p class="note">' + esc(A.caveat) + '</p>';
      right = '<h3>' + tt("otherFunding") + '</h3><ul>' + A.other.map(function (o) { return '<li>' + esc(o.label) + ': <b>' + esc(o.amount) + '</b> (' + fuA(o.source.url, tt("srcWord")) + ')</li>'; }).join("") + '</ul>' + sourcesHtml([p.source], "medium");
    }
    el.innerHTML = '<button class="pclose" type="button" data-close aria-label="' + esc(tt("closePanel")) + '" title="' + esc(tt("closePanel")) + '">&times;</button><button class="pmax" type="button" data-max></button><div class="pbody"><div>' + left + '</div><div>' + right + '</div></div>';
    syncMax();
  }

  // ---------- view model: pan, zoom, tween ----------
  var stepping = false, flingId = 0, rafDraw = 0, listT = 0;
  function reduced() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function clampView(a, b) {
    var sp = Math.max(MINSPAN, Math.min(FULLSPAN, b - a));
    if (a < AXIS_MIN) a = AXIS_MIN; if (a + sp > AXIS_MAX + 1) a = AXIS_MAX + 1 - sp;
    return [a, a + sp];
  }
  function syncFromView(a, b) {
    if (a == null) { a = view.a; b = view.b; }
    var f = Math.max(AXIS_MIN, Math.min(AXIS_MAX - 1, Math.round(a))), t = Math.max(f + 1, Math.min(AXIS_MAX, Math.round(b) - 1));
    state.from = f; state.to = t; syncControls();
  }
  function setView(a, b) {
    var r = clampView(a, b); anim = null; view.a = r[0]; view.b = r[1]; syncFromView();
    if (!rafDraw) rafDraw = requestAnimationFrame(function () { rafDraw = 0; draw(); clearTimeout(listT); listT = setTimeout(renderList, 140); });
  }
  function animTo(a, b, instant, dur) {
    var r = clampView(a, b); syncFromView(r[0], r[1]);
    if (instant || reduced()) { view.a = r[0]; view.b = r[1]; anim = null; frame(); return; }
    anim = { t0: performance.now(), dur: dur || 450, from: { a: view.a, b: view.b }, to: { a: r[0], b: r[1] } };
    if (!stepping) { stepping = true; requestAnimationFrame(step); }
  }
  function setRange(from, to, instant) {
    from = Math.max(AXIS_MIN, Math.min(from, AXIS_MAX - 1)); to = Math.max(from + 1, Math.min(to, AXIS_MAX));
    animTo(from, to + 1, instant, 1000);
  }
  function step(now) {
    if (!anim) { stepping = false; return; }
    var k = Math.min(1, (now - anim.t0) / anim.dur), e = ease(k), la0 = Math.log(anim.from.b - anim.from.a), la1 = Math.log(anim.to.b - anim.to.a), span = Math.exp(la0 + (la1 - la0) * e);
    var c0 = (anim.from.a + anim.from.b) / 2, c1 = (anim.to.a + anim.to.b) / 2, c = c0 + (c1 - c0) * e;
    view.a = c - span / 2; view.b = c + span / 2;
    if (k >= 1) { view.a = anim.to.a; view.b = anim.to.b; anim = null; }
    frame(); if (anim) requestAnimationFrame(step); else stepping = false;
  }
  function stopFling() { flingId++; }
  function startFling(v) {
    var id = ++flingId, last = performance.now();
    function f(now) {
      if (id !== flingId) return;
      var dt = Math.min(40, now - last); last = now; v *= Math.exp(-dt / 350); if (Math.abs(v) < 0.02) return;
      var r = svg.getBoundingClientRect(), pw = r.width * (W - ML - MR) / W, sp = view.b - view.a, before = view.a, sh = -v * dt / pw * sp;
      setView(view.a + sh, view.b + sh); if (Math.abs(view.a - before) < 1e-9) return; requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function frame() { draw(); renderList(); }
  function fullRender(skipDetail) { if (!wrap) return; W = Math.max(320, wrap.clientWidth - 12); draw(); renderLegend(); renderList(); if (skipDetail !== true) renderDetail(); }
  function syncControls() {
    document.getElementById("selFrom").value = state.from; document.getElementById("selTo").value = state.to;
    document.getElementById("viewRange").textContent = state.from + " \u2013 " + state.to;
    Array.prototype.forEach.call(document.querySelectorAll("#presets button"), function (b) { var p = PRESETS[+b.dataset.i]; b.setAttribute("aria-pressed", p[1] === state.from && p[2] === state.to ? "true" : "false"); });
  }

  // ---------- interaction ----------
  var lastFocus = null, shiftT = 0;
  function panelOpen() { return document.getElementById("detail").classList.contains("open"); }
  var PW = null, PH = null, PWprev = null, PHprev = null;
  function isDesk() { return window.innerWidth >= 1100; }
  function isFull() { return isDesk() ? (PW != null && PW >= window.innerWidth - 1) : (PH != null && PH >= window.innerHeight - 1); }
  var ICON_MAX = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9"/></svg>', ICON_MIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 6.5H9.5V3M3 9.5h3.5V13M9.5 6.5 14 2M6.5 9.5 2 14"/></svg>';
  function syncMax() {
    var b = document.querySelector("#detail .pmax"), f = isFull(); if (!b) return;
    b.innerHTML = f ? ICON_MIN : ICON_MAX; b.setAttribute("aria-label", tt(f ? "pmin" : "pmax")); b.title = tt(f ? "pmin" : "pmax"); b.setAttribute("aria-pressed", f ? "true" : "false");
  }
  function applySize(final) {
    var el = document.getElementById("detail"), root = document.documentElement.style, W = window.innerWidth, H = window.innerHeight, d = isDesk(), w;
    if (d) { w = PW == null ? Math.min(430, W) : Math.max(340, Math.min(PW, W)); if (PW != null) root.setProperty("--pw", w + "px"); else root.removeProperty("--pw"); el.classList.toggle("sized", PW != null); el.classList.toggle("wide", w >= 860); }
    else { var h = PH == null ? null : Math.max(180, Math.min(PH, H)); if (h != null) root.setProperty("--ph", h + "px"); else root.removeProperty("--ph"); el.classList.toggle("sized", PH != null); el.classList.toggle("wide", W >= 860); }
    if (final) {
      if (d) { if (PW != null && w > W * 0.55) root.setProperty("--pws", "0px"); else root.setProperty("--pws", (w + 24) + "px"); }
      else { root.setProperty("--phs", PH == null ? "56vh" : Math.min(PH, H * 0.56) + "px"); }
    }
    placeGrip(); syncMax();
  }
  function placeGrip() {
    var el = document.getElementById("detail"), g = document.getElementById("pgrip"), d = isDesk();
    g.setAttribute("aria-orientation", d ? "vertical" : "horizontal");
    if (d) { g.style.right = (el.offsetWidth - 11) + "px"; g.style.bottom = ""; g.style.top = "0"; }
    else { g.style.top = "auto"; g.style.right = "0"; g.style.bottom = (el.offsetHeight - 11) + "px"; }
  }
  function toggleFull() {
    if (isFull()) { if (isDesk()) PW = PWprev; else PH = PHprev; }
    else { if (isDesk()) { PWprev = PW; PW = window.innerWidth; } else { PHprev = PH; PH = window.innerHeight; } }
    applySize(true);
  }
  function initResize() {
    var g = document.getElementById("pgrip"), el = document.getElementById("detail"), drag = null;
    g.setAttribute("aria-label", tt("gripLabel"));
    g.addEventListener("pointerdown", function (e) {
      if (e.button) return; e.preventDefault(); drag = { desk: isDesk(), id: e.pointerId }; if (drag.desk) PWprev = PW; else PHprev = PH;
      try { g.setPointerCapture(e.pointerId); } catch (x) {}
      document.body.classList.add("resizing", drag.desk ? "rs-x" : "rs-y");
    });
    g.addEventListener("pointermove", function (e) {
      if (!drag) return;
      if (drag.desk) { var w = window.innerWidth - e.clientX; PW = w > window.innerWidth - 40 ? window.innerWidth : Math.max(340, w); }
      else { var h = window.innerHeight - e.clientY; PH = h > window.innerHeight - 40 ? window.innerHeight : Math.max(180, h); }
      applySize(false);
    });
    function end() { if (!drag) return; drag = null; document.body.classList.remove("resizing", "rs-x", "rs-y"); applySize(true); }
    g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end);
    g.addEventListener("dblclick", toggleFull);
    g.addEventListener("keydown", function (e) {
      var d = isDesk(), step = e.shiftKey ? 120 : 40, k = e.key, cur = d ? el.offsetWidth : el.offsetHeight, grow = d ? "ArrowLeft" : "ArrowUp", shrink = d ? "ArrowRight" : "ArrowDown", n;
      if (k === "Enter") { e.preventDefault(); toggleFull(); return; }
      if (k !== grow && k !== shrink) return; e.preventDefault();
      n = cur + (k === grow ? step : -step);
      if (d) PW = Math.max(340, Math.min(window.innerWidth, n)); else PH = Math.max(180, Math.min(window.innerHeight, n));
      applySize(true);
    });
    window.addEventListener("resize", function () { if (panelOpen()) applySize(true); });
    if (window.ResizeObserver) new ResizeObserver(placeGrip).observe(el);
  }
  function openPanel() {
    var el = document.getElementById("detail"), was = el.classList.contains("open");
    if (!was) { lastFocus = document.activeElement; el.classList.add("open"); document.body.classList.add("panel-open"); }
    applySize(true);
    el.scrollTop = 0;
    if (window.innerWidth >= 1100 && !document.body.classList.contains("panel-shift") && document.documentElement.style.getPropertyValue("--pws") !== "0px") { clearTimeout(shiftT); shiftT = setTimeout(function () { document.body.classList.add("panel-shift"); }, 520); }
  }
  function closePanel() {
    var el = document.getElementById("detail"); if (!el.classList.contains("open")) return;
    if (isFull()) { if (isDesk()) PW = PWprev; else PH = PHprev; } applySize(true);
    clearTimeout(shiftT); el.classList.remove("open"); document.body.classList.remove("panel-open", "panel-shift");
    state.sel = { kind: "", id: "" }; frame();
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus({ preventScroll: true }); } catch (x) {} }
    lastFocus = null;
  }
  function select(kind, id) { state.sel = { kind: kind, id: id }; frame(); renderDetail(); openPanel(); }
  function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height), cx: e.clientX - r.left + 6, cy: e.clientY - r.top }; }
  function showTip(html, cx, cy) {
    tip.innerHTML = html; tip.hidden = false;
    var tw = tip.offsetWidth, th = tip.offsetHeight, ww = wrap.clientWidth, left = cx + 14; if (left + tw > ww) left = Math.max(0, cx - tw - 14);
    tip.style.left = left + "px"; tip.style.top = Math.max(0, cy - th - 10) + "px";
  }
  function hideTip() { tip.hidden = true; var xh = document.getElementById("xh"); if (xh) xh.style.display = "none"; }
  var CTX = ["pop", "gdp", "unemp", "medinc", "debt"];
  function waveHover(p) {
    var yr = Math.floor(yearAt(p.x)), mk = state.metric, m = METRICS[mk], xh = document.getElementById("xh"); if (!xh) return;
    var cx = xs(yr + 0.5); document.getElementById("xhl").setAttribute("x1", cx); document.getElementById("xhl").setAttribute("x2", cx);
    var dot = document.getElementById("xhc"), v = valueAt(mk, yr);
    if (v != null) { dot.setAttribute("cx", cx); dot.setAttribute("cy", G.ys(v)); dot.style.display = ""; } else dot.style.display = "none";
    xh.style.display = "";
    function ln(l, val, strong) { return '<div><span class="dim">' + l + ':</span> <b>' + val + '</b></div>'; }
    var h = '<div><b>' + (m.fy ? tt("fy") : "") + yr + '</b></div>', others = "", any = v != null;
    if (v != null) h += ln(m.label, m.fmt(v) + " " + m.word);
    CTX.forEach(function (k) { if (k === mk || !METRICS[k]) return; var x = valueAt(k, yr); if (x != null) { any = true; others += ln(METRICS[k].label, METRICS[k].fmt(x)); } });
    if (v == null) h += '<div class="dim">' + (any ? tt("noMetric") : tt("noData")) + '</div>';
    h += others;
    showTip(h, p.cx, p.cy);
  }
  function markerTip(t, p) {
    var k = t.dataset.kind, id = t.dataset.id, h = "";
    if (k === "event") { var e = evById[id]; h = '<div><b>' + esc(etitle(e)) + '</b></div><div class="dim">' + fmtDate(e.date) + '</div>'; }
    else if (k === "leg") { var lt = legById[id]; h = '<div><b>' + tt(lt.plurality ? "tipPlu" : "tipMaj", { c: CHAMBER[lt.chamber], p: lt.party }) + '</b></div><div class="dim">' + lt.start.slice(0, 4) + tt("rangeTo") + lt.end.slice(0, 4) + (lt.confidence !== "high" ? ' · ' + tt("partly") : '') + '</div><div class="dim">' + tt("dbl") + '</div>'; }
    else if (k === "gov") { var g = govById[id]; h = '<div><b>' + esc(gname(g)) + '</b></div><div class="dim">' + g.party + ', ' + fmtDate(g.start) + tt("rangeTo") + (g.end ? fmtDate(g.end) : tt("present")) + '</div><div class="dim">' + tt("dbl") + '</div>'; }
    else { var q = D.aid.points.filter(function (x) { return x.date === id; })[0]; h = '<div><b>' + esc(aidx().label(q)) + '</b></div><div class="dim">' + fmtDate(q.date) + '</div>'; }
    showTip(h, p.cx, p.cy);
  }

  function chip(id, inner) { return '<button class="chip" data-id="' + id + '" aria-pressed="' + (state.hidden[id] ? "false" : "true") + '">' + inner + '</button>'; }
  function buildControls() {
    document.getElementById("metricGroups").innerHTML = GROUPS.map(function (g) {
      return '<div class="mg"><span class="mgl">' + tt("g_" + g) + '</span><div class="seg" role="radiogroup" aria-label="' + tt("g_" + g) + '">' + Object.keys(METRICS).filter(function (k) { return METRICS[k].group === g; }).map(function (k) { return '<label><input type="radio" name="metric" value="' + k + '"' + (k === state.metric ? " checked" : "") + '><span class="tab">' + METRICS[k].label + '</span></label>'; }).join("") + '</div></div>';
    }).join("");
    document.getElementById("presets").innerHTML = PRESETS.map(function (p, i) { return '<button class="btn" data-i="' + i + '" aria-pressed="false">' + tt(p[0]) + '</button>'; }).join("");
    document.getElementById("trackChips").innerHTML = TRACKS.map(function (t) { return chip(t.id, glyphSvg(t.id) + t.label); }).join("") + chip("governors", tt("chipGov")) + chip("aid", tt("chipAid"));
    syncControls();
  }
