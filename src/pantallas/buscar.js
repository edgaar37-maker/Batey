  // Búsqueda del encabezado (junto a «Borinquen»). Busca por QUIÉN o QUÉ es, no por cada lugar donde
  // aparece la palabra: una tarjeta por persona (con sus cargos y cuatrienios como etiquetas), por ley,
  // por lugar y por agencia o informe. Grupos en orden fijo (personas, agencias, lugares y, al final, leyes), 3 resultados por grupo y «Ver todos».
  // Lo exacto va primero (un nombre completo, «Ley 60-2019», «P. del S. 123»). No incluye El Batey.
  // Personas, lugares y agencias se buscan en el teléfono (data/data.js); las leyes, en la lista del
  // cuatrienio que ya carga la pestaña Gobierno (BateySupabase.gov); los informes, en el repertorio.
  var BQ = (function () {
    Object.assign(UI.es, { bqPh: "Buscar", bqLabel: "Buscar personas, leyes, lugares, agencias e informes", bqHint: "Personas, leyes, lugares, agencias e informes. No importan los acentos.",
      bqPeople: "Personas", bqLaws: "Leyes", bqPlaces: "Lugares", bqAgencies: "Agencias e informes", bqAll: "Ver todos ({n})", bqLess: "Ver menos", bqNone: "Nada coincide con «{q}».",
      bqClear: "Borrar la búsqueda", bqSen: "Senado", bqHouse: "Cámara", bqGov: "Gobernación", bqRc: "Comisionado residente", bqLoadingLaws: "Buscando en las leyes…", bqLawsFail: "No se pudo consultar las leyes. Intente de nuevo más tarde.",
      bqLawsNote: "Leyes desde 1993.", bqLawsNoteDb: "Leyes, medidas y órdenes ejecutivas.", bqOrder: "Orden ejecutiva", bqDbWait: "Buscando en las medidas y órdenes ejecutivas…", bqDbFail: "No se pudo buscar en las medidas y órdenes ejecutivas.", bqLaw: "Ley {l}", bqMuni: "Municipio", bqSd: "Distrito senatorial", bqRd: "Distrito representativo {d}", bqRdMunis: "Distrito representativo",
      bqTotVotes: "Votaciones", bqTotAu: "Leyes de su autoría", bqTotFl: "Medidas presentadas", bqTot: "En {t}:", bqAgency: "Entidad del gobierno", bqReport: "Informe", bqLoadingRep: "Buscando en los informes…", bqMore: "y {n} más: escriba más palabras para afinar." });
    Object.assign(UI.en, { bqPh: "Search", bqLabel: "Search people, laws, places, agencies and reports", bqHint: "People, laws, places, agencies and reports. Accents don't matter.",
      bqPeople: "People", bqLaws: "Laws", bqPlaces: "Places", bqAgencies: "Agencies and reports", bqAll: "See all ({n})", bqLess: "See less", bqNone: "Nothing matches “{q}”.",
      bqClear: "Clear the search", bqSen: "Senate", bqHouse: "House", bqGov: "Governor", bqRc: "Resident Commissioner", bqLoadingLaws: "Searching the laws…", bqLawsFail: "The laws could not be searched. Please try again later.",
      bqLawsNote: "Laws since 1993.", bqLawsNoteDb: "Laws, bills and executive orders.", bqOrder: "Executive order", bqDbWait: "Searching bills and executive orders…", bqDbFail: "Bills and executive orders could not be searched.", bqLaw: "Law {l}", bqMuni: "Municipality", bqSd: "Senate district", bqRd: "House district {d}", bqRdMunis: "House district",
      bqTotVotes: "Votes", bqTotAu: "Laws they authored", bqTotFl: "Measures filed", bqTot: "In {t}:", bqAgency: "Government entity", bqReport: "Report", bqLoadingRep: "Searching the reports…", bqMore: "and {n} more: type more words to narrow it down." });
    var MAX = 3, CAP = 30, box, inp, pan, clr, S = { q: "", all: null, res: null }, laws = null, lawsErr = false, reps = null, repsErr = false, timer = null, IDX = null, TOT = {};
    // Texto comparable: minúsculas, sin acentos ni signos
    function norm(s) { return fold(s || "").replace(/[^a-z0-9]+/g, " ").trim(); }
    function alnum(s) { return fold(s || "").replace(/[^a-z0-9]+/g, ""); }
    function lev(a, b) {
      if (Math.abs(a.length - b.length) > 2) return 3;
      var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
      for (i = 1; i <= a.length; i++) { var c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
      return p[b.length];
    }
    // Puntuación de un resultado: exacto > empieza igual > todas las palabras al inicio de una palabra >
    // dentro del texto > con un error de tecleo (palabras de 4 letras o más). 0 = no coincide.
    function score(qn, toks, title, text) {
      var t = norm(title); if (!qn) return 0;
      if (t === qn) return 100;
      if (t.indexOf(qn) === 0) return 80;
      var words = (t + " " + norm(text)).split(" "), all = " " + words.join(" ");
      if (toks.every(function (k) { return all.indexOf(" " + k) >= 0; })) return 60;
      if (toks.every(function (k) { return all.indexOf(k) >= 0; })) return 40;
      if (toks.every(function (k) {
        if (all.indexOf(" " + k) >= 0) return true;
        if (k.length < 4) return false;
        var lim = k.length >= 7 ? 2 : 1;
        return words.some(function (w) { return lev(k, w) <= lim || (w.length > k.length && lev(k, w.slice(0, k.length)) <= lim); });
      })) return 20;
      return 0;
    }
    // ---------- personas: una tarjeta por persona ----------
    // Misma persona: el mismo perfil oficial (Senado o Cámara) o el mismo nombre completo y el mismo partido.
    // Nunca por parecido: dos personas distintas con nombres parecidos quedan en tarjetas distintas.
    function pid(u) { var x = /camara\.pr\.gov\/team\/([^\/?#]+)/.exec(u || ""); if (x) return "camara:" + x[1].toLowerCase().replace(/-\d+$/, ""); x = /senado\.pr\.gov\/(hon-[^\/?#]+)/.exec(u || ""); return x ? "senado:" + x[1].toLowerCase().replace(/-\d+$/, "") : ""; }
    function bare(n) { return String(n).replace(/\s*\(.*?\)\s*$/, ""); }
    function people() {
      var G = [], byK = {};
      function add(name, party, url, role) {
        var nk = "n:" + norm(bare(name).replace(/["“”].*?["“”]/g, " ")) + "|" + party, pk = pid(url) ? "p:" + pid(url) + "|" + party : "";
        var g = (pk && byK[pk]) || byK[nk];
        if (!g) { g = { name: bare(name), party: party, roles: [], alt: {} }; G.push(g); }
        if (pk) byK[pk] = g; byK[nk] = g; g.alt[bare(name)] = 1;
        g.roles.push(role);
      }
      Object.keys(D.members).forEach(function (k) {
        var m = /^(senate|house)-(\d{4})$/.exec(k); if (!m) return;
        D.members[k].members.forEach(function (x) { add(x.name, x.party, x.url, { k: "leg", ch: m[1], term: m[2], from: m[2], to: String(+m[2] + 4), name: x.name, role: x["role_" + lang] || "" }); });
      });
      (D.governors || []).forEach(function (g) { if (EO_GOVS.indexOf(g.id) >= 0) add(g.name, g.party, "", { k: "gov", id: g.id, from: g.start.slice(0, 4), to: g.end ? g.end.slice(0, 4) : "" }); });
      (D.commissioners || []).forEach(function (r) { add(r.name, r.party, "", { k: "rc", id: r.id, from: r.start.slice(0, 4), to: r.end ? r.end.slice(0, 4) : "" }); });
      G.forEach(function (g) {
        g.roles.sort(function (a, b) { return b.from - a.from || (a.k === "leg" ? 0 : -1); });
        // El nombre más reciente es el que se muestra
        var r0 = g.roles[0]; if (r0.name) g.name = bare(r0.name);
        g.text = Object.keys(g.alt).join(" ");
      });
      return G;
    }
    function roleLbl(r) {
      var t = r.from + "–" + (r.to || tt("present"));
      return (r.k === "gov" ? tt("bqGov") : r.k === "rc" ? tt("bqRc") : tt(r.ch === "house" ? "bqHouse" : "bqSen")) + " " + t;
    }
    // ---------- lugares ----------
    function places() {
      var M = D.map, L = [];
      M.munis.forEach(function (mu, i) { L.push({ k: "mu", i: i, title: mu.n, sub: tt("bqMuni"), text: "municipio pueblo " + mu.n }); });
      M.order.forEach(function (sd, i) { L.push({ k: "sd", i: i, title: tt("elecSdTitle", { r: ROM[i], n: sd }), sub: tt("bqSd"), text: "distrito senatorial " + ROM[i] + " " + (i + 1) + " " + sd }); });
      for (var d = 1; d <= 40; d++) {
        var ms = M.munis.filter(function (mu) { return (mu.h || []).some(function (x) { return x[0] === d; }); }).map(function (mu) { return mu.n; });
        if (ms.length) L.push({ k: "rd", d: d, title: tt("bqRd", { d: d }), sub: ms.join(", "), text: "distrito representativo " + d + " " + ms.join(" ") });
      }
      return L;
    }
    // ---------- agencias (organigrama) e informes (repertorio) ----------
    // Tipo de entidad (el mismo rótulo de la leyenda del organigrama); a igual coincidencia, departamentos,
    // agencias y corporaciones públicas antes que las demás
    var CAT = { dep: ["orgLgDep", 0], agy: ["orgLgAgy", 1], corp: ["orgLgCorp", 2], gob: ["orgLgGov", 3] };
    function agencies() { return D.org.nodes.map(function (n) { var c = CAT[n.cat]; return { k: "org", id: n.id, title: oname(n), sub: c ? tt(c[0]) : tt("bqAgency"), o: c ? c[1] : 4, text: n.es + " " + n.en + " " + n.id + " " + (n.bk || "") }; }); }
    function loadReps() {
      if (reps || repsErr || !FUE.lista) return;
      repsErr = null;
      FUE.lista().then(function (L) {
        reps = L.filter(function (p) { return p.origin !== "citada"; }).map(function (p) { return { k: "rep", id: p.id, title: p.title, sub: p.ag ? p.ag.name : (p.agency_listed || tt("bqReport")), text: [p.ag ? p.ag.name : "", p.agency_listed || "", p.category || ""].join(" ") }; });
        if (S.q) run();
      }, function () { repsErr = true; if (S.q) run(); });
    }
    function loadLaws() {
      if (laws || lawsErr === null) return;
      if (!window.BateySupabase || !BateySupabase.gov) { lawsErr = true; return; }
      lawsErr = null;
      BateySupabase.gov().then(function (G) { laws = G.laws; lawsErr = false; if (S.q) run(); }, function () { lawsErr = true; if (S.q) run(); });
    }
    // Medidas que no llegaron a ley y órdenes ejecutivas: búsqueda de texto en español de Supabase
    // (función buscar; ver supabase/migrations/*_busqueda_texto.sql). Una consulta por búsqueda, con caché.
    var DB = {}, dbTimer = null;
    function dbKey(q) { return norm(q); }
    function wantDb(q) { return !lawNum(q) && norm(q).replace(/ /g, "").length >= 3 && window.BateySupabase && BateySupabase.buscar; }
    function loadDb(q) {
      var k = dbKey(q); if (DB[k]) return;
      clearTimeout(dbTimer);
      dbTimer = setTimeout(function () {
        if (DB[k]) return; DB[k] = { wait: true };
        BateySupabase.buscar(q, CAP).then(function (rows) { DB[k] = { rows: rows }; if (dbKey(S.q) === k) run(); }, function () { DB[k] = { err: true }; if (dbKey(S.q) === k) run(); });
      }, 250);
    }
    // Leyes de 1993 a 2024 (BateySupabase.pastLaws): por palabras o por su número exacto
    var OLD = {}, oldTimer = null;
    function wantOld(q) { var n = lawNum(q); return !!(window.BateySupabase && BateySupabase.pastLaws) && (n ? +n.split("-")[1] < 2025 : norm(q).replace(/ /g, "").length >= 3); }
    function loadOld(q) {
      var k = dbKey(q), n = lawNum(q); if (OLD[k]) return;
      clearTimeout(oldTimer);
      oldTimer = setTimeout(function () {
        if (OLD[k]) return; OLD[k] = { wait: true };
        var put = function (o) { OLD[k] = o; if (dbKey(S.q) === k) run(); };
        BateySupabase.pastLaws(n ? { law: n, limit: CAP } : { q: q, limit: CAP }).then(put, function () { put({ err: true }); setTimeout(function () { delete OLD[k]; }, 5000); });
      }, 250);
    }
    // Número exacto: «Ley 60-2019», «ley núm. 60-2019», «60-2019»
    function lawNum(q) { var m = /^(?:ley\s*(?:num(?:ero)?\.?\s*|no\.?\s*)?)?(\d{1,4})\s*-\s*(\d{4})$/.exec(fold(q).trim()); return m ? (+m[1]) + "-" + m[2] : null; }
    // ---------- buscar ----------
    function rank(list, qn, toks, title, text) {
      var out = [];
      list.forEach(function (x) { var s = score(qn, toks, title(x), text(x)); if (s) out.push({ x: x, s: s, n: title(x).length }); });
      // A igual puntuación, el título más corto (el más parecido a lo escrito) primero
      return out.sort(function (a, b) { return b.s - a.s || a.n - b.n; });
    }
    function run() {
      var ex = [], q = S.q, qn = norm(q), toks = qn.split(" ").filter(Boolean);
      if (!IDX) IDX = { p: people(), l: places(), a: agencies() };
      var R = {};
      // Personas: a igual puntuación, quien tuvo el cargo más reciente primero
      R.p = rank(IDX.p, qn, toks, function (g) { return g.name; }, function (g) { return g.text; }).sort(function (a, b) { return b.s - a.s || b.x.roles[0].from - a.x.roles[0].from || a.n - b.n; }).map(function (o) { return o.x; });
      R.l = rank(IDX.l, qn, toks, function (x) { return x.title; }, function (x) { return x.text; }).map(function (o) { return o.x; });
      var ag = rank(IDX.a, qn, toks, function (x) { return x.title; }, function (x) { return x.text; });
      // Los informes del repertorio solo con palabras completas (son cientos de títulos largos)
      // y después de las entidades que coinciden igual de bien
      var rp = reps ? rank(reps, qn, toks, function (x) { return x.title; }, function (x) { return x.text; }).filter(function (o) { return o.s >= 40; }).map(function (o) { o.s -= 25; return o; }) : [];
      R.a = ag.concat(rp).sort(function (a, b) { return b.s - a.s || (a.x.k === "org" ? 0 : 1) - (b.x.k === "org" ? 0 : 1) || (a.x.o || 0) - (b.x.o || 0) || a.n - b.n; }).map(function (o) { return o.x; });
      if (laws) {
        var num = lawNum(q), code = alnum(q); ex = laws.filter(function (l) { return (num && l.law === num) || (code.length > 4 && alnum(l.code) === code); });
        var rest = rank(laws.filter(function (l) { return ex.indexOf(l) < 0; }), qn, toks, function (l) { return tt("bqLaw", { l: l.law }); }, function (l) { return l.law + " " + l.code + " " + l.title; })
          .filter(function (o) { return o.s >= 40; }).sort(function (a, b) { return b.s - a.s || (a.x.signed < b.x.signed ? 1 : -1); }).map(function (o) { return o.x; });
        // Con un número de ley o de medida exacto, solo esa
        R.law = num || ex.length ? ex : rest;
      }
      // Las de cuatrienios anteriores van después de las del actual
      var old = wantOld(q) ? OLD[dbKey(q)] : null, oldMore = 0;
      if (old && old.rows && old.rows.length && !ex.length) { R.law = (R.law || []).concat(old.rows); oldMore = old.total - old.rows.length; }
      R.old = old;
      // Medidas y órdenes de la base: lo exacto antes que las leyes parecidas
      var db = wantDb(q) ? DB[dbKey(q)] : null;
      R.db = db; R.lawMore = oldMore;
      if (db && db.rows) {
        var ex2 = db.rows.filter(function (r) { return r.exact; }), rest2 = db.rows.filter(function (r) { return !r.exact; });
        var tot = {}; db.rows.forEach(function (r) { tot[r.kind] = +r.total; });
        Object.keys(tot).forEach(function (kd) { R.lawMore += tot[kd] - db.rows.filter(function (r) { return r.kind === kd; }).length; });
        var lw = R.law || [], lx = lw.filter(function (l) { return ex.indexOf(l) >= 0; });
        R.law = ex2.length ? lx.concat(ex2) : lw.concat(rest2.filter(function (r) { return r.kind === "measure"; }), rest2.filter(function (r) { return r.kind === "order"; }));
        if (ex2.length) R.lawMore = 0;
      }
      // «Ley 60-2019» o «60-2019» busca solo en las leyes
      if (lawNum(q)) { R.p = []; R.l = []; R.a = []; }
      S.res = R; draw();
    }
    // ---------- dibujar ----------
    // Orden pedido por el dueño (10 dic 2026): primero las fichas (personas, entidades del gobierno), las leyes al final
    var GROUPS = [["p", "bqPeople"], ["a", "bqAgencies"], ["l", "bqPlaces"], ["law", "bqLaws"]];
    function personHtml(g, i) {
      var r0 = g.roles[0], cur = g.roles.filter(function (r) { return r.k === "leg" && VOTES_TERM(r); })[0];
      var sub = [r0.role || roleLbl(r0).replace(/\s\d{4}.*$/, ""), g.party].filter(Boolean).join(" · ");
      var s = '<li class="bq-r bq-pp"><button type="button" class="bq-m" data-bq="p" data-bi="' + i + '" data-br="0"><i class="sw" style="background:' + pcol(g.party) + '"></i><span><b>' + esc(g.name) + '</b><small>' + esc(sub) + '</small></span></button>';
      s += '<div class="bq-tags">' + g.roles.map(function (r, k) { return '<button type="button" data-bq="p" data-bi="' + i + '" data-br="' + k + '">' + esc(roleLbl(r)) + '</button>'; }).join("") + '</div>';
      if (cur) s += '<div class="bq-tot" data-bqtot="' + esc(cur.ch + "|" + cur.name) + '">' + totHtml(cur, i, g.roles.indexOf(cur)) + '</div>';
      return s + '</li>';
    }
    function VOTES_TERM(r) { return r.term === "2025"; }
    // Totales del cuatrienio actual, los mismos que muestra su ficha; cada total abre esa sección de la ficha
    function totHtml(r, i, k) {
      var T = TOT[r.ch + "|" + r.name] || {}, N = function (n) { return n.toLocaleString("es-PR"); };
      var one = function (key, lbl, sec) { return T[key] == null ? '' : '<button type="button" data-bq="p" data-bi="' + i + '" data-br="' + k + '" data-bsec="' + sec + '">' + esc(tt(lbl)) + ' <b>' + N(T[key]) + '</b></button>'; };
      var h = one("v", "bqTotVotes", "senV") + one("a", "bqTotAu", "senAuSec") + one("f", "bqTotFl", "senFlSec");
      return h ? '<small>' + esc(tt("bqTot", { t: r.from + "–" + r.to })) + '</small>' + h : '';
    }
    function loadTot(r) {
      var key = r.ch + "|" + r.name; if (TOT[key] || !window.BateySupabase) return; var T = TOT[key] = {};
      var up = function () { if (!pan) return; pan.querySelectorAll('[data-bqtot]').forEach(function (e) { if (e.dataset.bqtot !== key) return; var li = e.closest("li"), b = li && li.querySelector("[data-bi]"); if (!b) return; var g = S.view && S.view.p[+b.dataset.bi]; if (g) e.innerHTML = totHtml(r, +b.dataset.bi, g.roles.indexOf(r)); }); };
      if (BateySupabase.memberVotes) BateySupabase.memberVotes(r.name, r.ch, "2025-01-01", "2029-01-01").then(function (rows) { T.v = rows.filter(function (x) { return x.vote === "y" || x.vote === "n" || x.vote === "a"; }).length; up(); }, function () {});
      if (BateySupabase.authored) BateySupabase.authored(r.name).then(function (L) { T.a = L.length; up(); }, function () {});
      if (BateySupabase.filed) BateySupabase.filed(r.name, null, r.ch).then(function (L) { T.f = L.length; up(); }, function () {});
    }
    function rowHtml(g, x, i) {
      if (g === "law" && x.kind) {
        var tag = x.kind === "order" ? tt("bqOrder") : x.stage && UI[lang]["st_" + x.stage] ? tt("st_" + x.stage) : "";
        return '<li class="bq-r"><button type="button" class="bq-m" data-bq="law" data-bi="' + i + '"><span><b>' + esc(x.code) + (tag ? ' <em>' + esc(tag) + '</em>' : '') + '</b><small class="bq-t">' + esc(x.title) + '</small></span></button></li>';
      }
      if (g === "law") return '<li class="bq-r"><button type="button" class="bq-m" data-bq="law" data-bi="' + i + '"><span><b>' + esc(tt("bqLaw", { l: x.law })) + ' <em>' + esc(x.code) + '</em></b><small class="bq-t">' + esc(x.title) + '</small></span></button></li>';
      return '<li class="bq-r"><button type="button" class="bq-m" data-bq="' + g + '" data-bi="' + i + '"><span><b>' + esc(x.title) + '</b><small>' + esc(x.sub) + '</small></span></button></li>';
    }
    function draw() {
      if (!pan) return;
      var R = S.res, h = "", any = false, N = function (n) { return n.toLocaleString("es-PR"); };
      if (!S.q || !R) { pan.innerHTML = '<p class="bq-n">' + esc(tt("bqHint")) + '</p>'; return; }
      S.view = {};
      GROUPS.forEach(function (G) {
        var k = G[0], L = R[k], open = S.all === k;
        if (k === "law" && !L) {
          if (lawsErr === null) h += '<section class="bq-g"><h3>' + esc(tt(G[1])) + '</h3><p class="bq-n">' + esc(tt("bqLoadingLaws")) + '</p></section>';
          else if (lawsErr && lawNum(S.q)) h += '<section class="bq-g"><h3>' + esc(tt(G[1])) + '</h3><p class="bq-n">' + esc(tt("bqLawsFail")) + '</p></section>';
          return;
        }
        if (k === "law" && (!L || !L.length) && R.db && (R.db.wait || R.db.err)) { h += '<section class="bq-g"><h3>' + esc(tt(G[1])) + '</h3><p class="bq-n">' + esc(tt(R.db.err ? "bqDbFail" : "bqDbWait")) + '</p></section>'; any = any || !!R.db.wait; return; }
        if (!L || !L.length) { if (k === "law" && lawNum(S.q)) { h += '<section class="bq-g"><h3>' + esc(tt(G[1])) + '</h3><p class="bq-n">' + (R.old && R.old.wait ? esc(tt("bqLoadingLaws")) : R.old && R.old.err ? esc(tt("bqLawsFail")) : esc(tt("bqNone", { q: S.q.trim() })) + ' ' + esc(tt("bqLawsNote"))) + '</p></section>'; any = true; } return; }
        any = true;
        var shown = L.slice(0, open ? CAP : MAX), more = k === "law" ? R.lawMore || 0 : 0, all = L.length + more; S.view[k] = shown;
        var note = k !== "law" ? "" : R.db && R.db.rows ? "bqLawsNoteDb" : "bqLawsNote";
        h += '<section class="bq-g"><h3>' + esc(tt(G[1])) + (note ? ' <small>' + esc(tt(note)) + '</small>' : '') + '</h3><ul>' + shown.map(function (x, i) { return k === "p" ? personHtml(x, i) : rowHtml(k, x, i); }).join("") + '</ul>';
        if (k === "law" && R.db && (R.db.wait || R.db.err)) h += '<p class="bq-n">' + esc(tt(R.db.err ? "bqDbFail" : "bqDbWait")) + '</p>';
        if (open && all > shown.length) h += '<p class="bq-n">' + esc(tt("bqMore", { n: N(all - shown.length) })) + '</p>';
        if (all > MAX) h += '<button type="button" class="bq-all" data-bqall="' + k + '">' + esc(open ? tt("bqLess") : tt("bqAll", { n: N(all) })) + '</button>';
        h += '</section>';
      });
      if (!reps && !repsErr && S.q) h += '<p class="bq-n">' + esc(tt("bqLoadingRep")) + '</p>';
      pan.innerHTML = any ? h : '<p class="bq-n">' + esc(tt("bqNone", { q: S.q.trim() })) + '</p>' + h;
      (S.view.p || []).forEach(function (g) { g.roles.forEach(function (r) { if (r.k === "leg" && VOTES_TERM(r)) loadTot(r); }); });
    }
    // ---------- abrir un resultado ----------
    function openPlace(x) {
      if (x.k === "mu" && MUN.open(x.title)) return; // el municipio, en su pestaña
      setTab("gov");
      if (x.k === "rd" && ELEC.term !== "2025") ELEC.term = "2025";
      ELEC.hover = -1; ELEC.sd = -1; ELEC.sd2 = -1; ELEC.hd = -1; ELEC.pin = -1;
      if (x.k === "mu") ELEC.pin = x.i;
      else if (x.k === "sd") { ELEC.mode = "sen"; ELEC.sd = x.i; }
      else { ELEC.mode = "house"; D.map.munis.some(function (mu, i) { if ((mu.h || []).some(function (h) { return h[0] === x.d; })) { ELEC.pin = i; return true; } return false; }); }
      // el mapa vive en Resumen (con su selector de distritos senatoriales o representativos)
      ELEC.gtab = "res";
      try { history.replaceState(null, "", govHash()); } catch (e) {}
      renderElec(); elecSet();
      var m = document.querySelector("#elec .emap") || document.getElementById("elec"); if (m) m.scrollIntoView({ block: "start" });
    }
    function openLaw(l) {
      if (l.past) { setTab("gov"); govTab("ley"); LEYES.openPast(l.law); return; }
      setTab("gov"); govTab("ley"); LEYES.toTerm(l);
      var q = document.getElementById("lawQ"); if (!q) return;
      q.value = l.law; q.dispatchEvent(new Event("input", { bubbles: true }));
      var d = document.querySelector("#lawList details[data-li]"); if (d) d.open = true;
      (d || document.getElementById("lawentry")).scrollIntoView({ block: "start" });
    }
    function allLaws() { setTab("gov"); govTab("ley"); LEYES.toTerm(); var q = document.getElementById("lawQ"); if (!q) return; q.value = S.q.trim(); q.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("lawentry").scrollIntoView({ block: "start" }); }
    function pick(b) {
      var g = b.dataset.bq, x = S.view && S.view[g] && S.view[g][+b.dataset.bi]; if (!x) return;
      hide(); inp.blur();
      if (g === "p") {
        var r = x.roles[+b.dataset.br || 0];
        if (r.k === "gov") GOVF.open(r.id); else if (r.k === "rc") RCF.open(r.id); else SEN.open(r.term, r.name, false, r.ch, b.dataset.bsec || null);
      } else if (g === "law" && x.kind === "order") {
        if (!(x.governor_id && EO_GOVS.indexOf(x.governor_id) >= 0 && GOVF.open(x.governor_id, false, x.code)) && x.source_url) FUE.open(citaId(x.source_url));
      } else if (g === "law" && x.kind) {
        // La medida en la ficha de su primer autor («Medidas presentadas», filtrada por su número); si no tiene, su ficha en SUTRA
        if (!(x.author && SEN.open("2025", x.author, false, x.chamber, "senFlSec", x.code)) && x.source_url) FUE.open(citaId(x.source_url));
      } else if (g === "law") openLaw(x);
      else if (g === "l") openPlace(x);
      else if (x.k === "org") openSheet(x.id);
      else FUE.open(x.id);
    }
    function show() { if (pan.hidden) { pan.hidden = false; box.classList.add("on"); inp.setAttribute("aria-expanded", "true"); } }
    function hide() { if (!pan.hidden) { pan.hidden = true; box.classList.remove("on"); inp.setAttribute("aria-expanded", "false"); } }
    function onInput() {
      S.q = inp.value; S.all = null; clr.hidden = !S.q; show();
      if (S.q.trim()) { loadLaws(); loadReps(); if (wantDb(S.q)) loadDb(S.q); if (wantOld(S.q)) loadOld(S.q); }
      clearTimeout(timer); timer = setTimeout(function () { if (S.q.trim()) run(); else { S.res = null; draw(); } }, 120);
    }
    function labels() { if (!inp) return; inp.placeholder = tt("bqPh"); inp.setAttribute("aria-label", tt("bqLabel")); clr.setAttribute("aria-label", tt("bqClear")); IDX = null; if (!pan.hidden && S.q.trim()) run(); else draw(); }
    function init() {
      var mh = document.querySelector(".masthead"); if (!mh) return;
      box = document.createElement("div"); box.className = "bq"; box.setAttribute("role", "search");
      box.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="bqQ" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="bqP" aria-expanded="false"><button type="button" class="bq-x" hidden>&times;</button><div class="bq-p" id="bqP" hidden></div>';
      mh.appendChild(box);
      inp = box.querySelector("input"); pan = box.querySelector(".bq-p"); clr = box.querySelector(".bq-x");
      labels();
      inp.addEventListener("input", onInput);
      var reopen = function () { if (!pan.hidden) return; show(); if (S.q.trim()) { loadLaws(); loadReps(); } draw(); };
      inp.addEventListener("focus", reopen); inp.addEventListener("click", reopen);
      clr.addEventListener("click", function () { inp.value = ""; onInput(); inp.focus(); });
      box.addEventListener("keydown", function (e) {
        var bs = Array.prototype.slice.call(pan.querySelectorAll("button")), i = bs.indexOf(document.activeElement);
        if (e.key === "Escape") { e.preventDefault(); hide(); inp.focus(); return; }
        if (e.key === "ArrowDown" && bs.length) { e.preventDefault(); show(); (bs[i + 1] || bs[0]).focus(); return; }
        if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (i ? bs[i - 1] : inp).focus(); return; }
        if (e.key === "Enter" && e.target === inp) { e.preventDefault(); clearTimeout(timer); if (S.q.trim()) run(); var f = pan.querySelector("[data-bq]"); if (f) pick(f); }
      });
      pan.addEventListener("click", function (e) {
        var a = e.target.closest("[data-bqall]"); if (a) { var k = a.dataset.bqall; if (k === "law" && S.all !== k && !S.res.db && S.res.law && S.res.law.length > CAP) { hide(); allLaws(); return; } S.all = S.all === k ? null : k; draw(); var g = pan.querySelector('[data-bqall="' + k + '"]'); if (g) g.focus({ preventScroll: true }); return; }
        var b = e.target.closest("[data-bq]"); if (b) pick(b);
      });
      document.addEventListener("pointerdown", function (e) { if (box && !box.contains(e.target)) hide(); });
      box.addEventListener("focusout", function (e) { if (e.relatedTarget && !box.contains(e.relatedTarget)) hide(); });
      document.querySelector(".lang").addEventListener("click", function () { setTimeout(labels, 0); });
    }
    init();
    return { run: function (q) { inp.value = q; onInput(); clearTimeout(timer); run(); } };
  })();
