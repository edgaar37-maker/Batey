  // Lo que usan varias pantallas sobre personas, partidos y escaños (y dos ayudas de las gráficas de Economía: niceMax y splitRuns)
  //@incluir compartido/texto.js
  function gname(g) { var x = lang === "es" && ES.governors[g.id]; return (x && x.name) || g.name; }
  function lnote(t) { return lang === "es" && ES.legNotes[t.id] ? ES.legNotes[t.id] : t.note; }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; var c = n <= 1 ? 1 : n <= 1.2 ? 1.2 : n <= 1.6 ? 1.6 : n <= 2 ? 2 : n <= 2.4 ? 2.4 : n <= 2.8 ? 2.8 : n <= 3.2 ? 3.2 : n <= 4 ? 4 : n <= 4.8 ? 4.8 : n <= 6 ? 6 : n <= 8 ? 8 : 10; return c * p; }
  var govById = {}; D.governors.forEach(function (g) { govById[g.id] = g; });
  var legById = {}; D.legislature.forEach(function (t) { legById[t.id] = t; });
  function splitRuns(pts, sparse, cut) { // cut: año en que cambia la base de la fuente; nunca se une la línea
    var runs = [], cur = [];
    pts.forEach(function (p) { if (cur.length && (sparse || p.yr === cut || p.yr !== cur[cur.length - 1].yr + 1)) { runs.push(cur); cur = []; } cur.push(p); }); if (cur.length) runs.push(cur);
    return runs;
  }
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
    out += '<text x="200" y="176" text-anchor="middle" font-size="40" font-family="EB Garamond,Georgia,serif" fill="#12262B">' + N + '</text><text x="200" y="196" text-anchor="middle" font-size="12" letter-spacing="1.2" font-family="Inter,system-ui,sans-serif" fill="#3A4F54">' + esc((word || tt("seatWord")).toUpperCase()) + '</text></svg>';
    return out;
  }
  function howOf(t, m) {
    if (m.seat === "al") return m.added ? { k: "add", short: tt("howAddS"), tip: tt("howAddTip") } : { k: "al", short: tt("atLarge"), tip: tt("howAlTip") };
    var d = t.chamber === "senate" ? tt("distSen", { a: m.area }) : tt("distHouse", { d: m.district });
    return { k: "d", short: d, tip: tt("howDTip") };
  }
  function legTermOf(m) { var t = null; Object.keys(D.members).forEach(function (k) { if (!t && /^(senate|house)-\d{4}$/.test(k) && D.members[k].members.indexOf(m) >= 0) t = { ch: k.slice(0, -5), t: k.slice(-4) }; }); return t; }
  function nameLink(m) {
    // Senadores y representantes: el nombre abre su pantalla propia en Borinquen (ahí está el enlace al perfil oficial)
    var st = legTermOf(m); if (st) return '<button type="button" class="plink" data-sen="' + esc(m.name) + '" data-sent="' + st.t + '" data-sench="' + st.ch + '">' + esc(m.name) + '</button>';
    if (!m.url) return esc(m.name);
    var weak = m.url_ok === false || m.url_ok === "index";
    return '<a class="plink' + (weak ? ' guess' : '') + '" href="' + m.url + '" target="_blank" rel="noopener" title="' + esc(tt(m.url_ok === "index" ? "linkIndex" : m.url_ok === false ? "linkGuess" : m.url.indexOf("web.archive.org") > -1 ? "linkArchive" : "linkOfficial")) + '">' + esc(m.name) + '</a>';
  }
