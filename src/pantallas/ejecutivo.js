  // ----- Pestaña Ejecutivo de Gobierno (aprobada por el dueño, 21 dic. 2026) -----
  // Dos pestañas propias: «Gobernación» (quien gobierna, en grande: funciones, cifras, lo último que firmó y envió,
  // gabinete y gobernantes anteriores) y «Comisionado residente» (el mismo formato, con lo que presentó en el Congreso,
  // sus comisiones y oficinas). La ruta es #gobierno/ejecutivo y #gobierno/ejecutivo/comisionado.
  // Cada tarjeta y cada cifra abre la ficha completa (GOVF, RCF). La foto es la copia en R2; si no carga, la oficial; si
  // tampoco, las iniciales (como en las fichas).
  var EJE = (function () {
    Object.assign(UI.es, { ejAria: "Poder Ejecutivo", ejGob: "Gobernación", ejRC: "Comisionado residente", ejRCF: "Comisionada residente", ejNow: "en funciones", ejSince: "Desde el {d}", ejSinceRC: "Desde el {d} · Cámara de Representantes de EE. UU.", ejUntil: "{a} a {b}",
      ejGovM: "Gobernador", ejGovF: "Gobernadora", ejFuncG: "Dirige la Rama Ejecutiva: hace cumplir las leyes, nombra a los secretarios y jueces (muchos con el consentimiento del Senado), firma o veta lo que aprueba la Asamblea Legislativa y presenta el presupuesto.",
      ejFuncRC: "Representa a Puerto Rico en la Cámara federal: presenta medidas, participa en los debates y vota en las comisiones, pero no en la aprobación final de las leyes en el pleno. No vota ni firma leyes de Puerto Rico.",
      ejFuncSrcG: "Fuente: Constitución de Puerto Rico, Art. IV", ejFuncSrcRC: "Fuente: 48 U.S.C. § 891 y la oficina del comisionado residente", ejOpen: "Abrir la ficha de {n}",
      ejStOE: "órdenes ejecutivas", ejStLaw: "leyes", ejStVeto: "medidas vetadas", ejStAp: "nombramientos", ejStAu: "medidas presentadas", ejStCo: "como coautor", ejStCom: "comisiones", ejStSub: "subcomisiones",
      ejFeedG: "Lo que firmó y envió", ejFeedRC: "Lo que presentó en el Congreso", ejAll: "Todo", ejF_oe: "Órdenes", ejF_ley: "Leyes", ejF_veto: "Vetos", ejF_nm: "Nombramientos", ejF_autor: "Como autor", ejF_coautor: "Como coautor",
      ejT_oe: "Orden ejecutiva", ejT_ley: "Ley", ejT_veto: "Veto", ejT_nm: "Nombramiento", ejT_autor: "Autor", ejT_coautor: "Coautor", ejMore: "Ver todo en su ficha", ejLoading: "Cargando…", ejFail: "No se pudo cargar; está en su ficha.", ejNone: "Nada que mostrar.",
      ejNoMs: "Aún no hay medidas cargadas de este comisionado; su ficha enlaza a Congress.gov.", ejEnNote: "Título y último trámite tal como los publica Congress.gov, en inglés.", ejNoLaws: "Las leyes, los vetos y los nombramientos solo están cargados para el cuatrienio 2025–2029.",
      ejCab: "Gabinete y agencias", ejPend: "Pendientes de confirmación del Senado", ejPendAll: "Ver los {n} nombramientos en trámite ›", ejNomM: "nominado", ejNomF: "nominada", ejPendSince: "desde el {d}",
      ejCom: "Sus comisiones", ejComNote: "Nombres oficiales, de la Secretaría de la Cámara federal.", ejOff: "Sus oficinas", ejSrc: "Fuente", ejDC: "Washington", ejPR: "Puerto Rico",
      ejPrevG: "Gobernantes anteriores", ejPrevRC: "Comisionados anteriores", ejAlso: "También en este cuatrienio", ejNoGov: "No hay datos del gobernante de este cuatrienio." });
    Object.assign(UI.en, { ejAria: "Executive Branch", ejGob: "Governorship", ejRC: "Resident Commissioner", ejRCF: "Resident Commissioner", ejNow: "in office", ejSince: "Since {d}", ejSinceRC: "Since {d} · U.S. House of Representatives", ejUntil: "{a} to {b}",
      ejGovM: "Governor", ejGovF: "Governor", ejFuncG: "Heads the Executive Branch: enforces the laws, appoints cabinet secretaries and judges (many with the Senate's consent), signs or vetoes what the Legislative Assembly passes and submits the budget.",
      ejFuncRC: "Represents Puerto Rico in the U.S. House: introduces bills, takes part in debate and votes in committees, but not on final passage on the floor. Does not vote on or sign Puerto Rico laws.",
      ejFuncSrcG: "Source: Constitution of Puerto Rico, Art. IV", ejFuncSrcRC: "Source: 48 U.S.C. § 891 and the Resident Commissioner’s office", ejOpen: "Open {n}'s profile",
      ejStOE: "executive orders", ejStLaw: "laws", ejStVeto: "vetoed bills", ejStAp: "appointments", ejStAu: "bills filed", ejStCo: "as co-sponsor", ejStCom: "committees", ejStSub: "subcommittees",
      ejFeedG: "What was signed and sent", ejFeedRC: "What was filed in Congress", ejAll: "All", ejF_oe: "Orders", ejF_ley: "Laws", ejF_veto: "Vetoes", ejF_nm: "Appointments", ejF_autor: "As sponsor", ejF_coautor: "As co-sponsor",
      ejT_oe: "Executive order", ejT_ley: "Law", ejT_veto: "Veto", ejT_nm: "Appointment", ejT_autor: "Sponsor", ejT_coautor: "Co-sponsor", ejMore: "See everything in the profile", ejLoading: "Loading…", ejFail: "Could not load; it is in the profile.", ejNone: "Nothing to show.",
      ejNoMs: "No bills are loaded for this commissioner yet; the profile links to Congress.gov.", ejEnNote: "Title and latest action as published by Congress.gov.", ejNoLaws: "Laws, vetoes and appointments are only loaded for the 2025–2029 term.",
      ejCab: "Cabinet and agencies", ejPend: "Awaiting Senate confirmation", ejPendAll: "See the {n} pending appointments ›", ejNomM: "nominee", ejNomF: "nominee", ejPendSince: "since {d}",
      ejCom: "Committees", ejComNote: "Official names, from the Clerk of the U.S. House.", ejOff: "Offices", ejSrc: "Source", ejDC: "Washington", ejPR: "Puerto Rico",
      ejPrevG: "Previous governors", ejPrevRC: "Previous commissioners", ejAlso: "Also this term", ejNoGov: "No data on this term's governor." });
    var GFEM = { calderon: 1, vazquez: 1, gonzalez: 1 }, RFEM = { "gonzalez-colon": 1 }, LAWGOV = "gonzalez", N_FEED = 6;
    var ICO = { oe: '<path d="M8 3h8v6l-4 3-4-3zM12 12v9M9 18h6"/>', ley: '<path d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4"/>', veto: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>', nm: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', rc: '<path d="M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6z"/>' };
    var S = { f: "all", rf: "all", g: {}, r: {} };
    function N(n) { return Number(n).toLocaleString("es-PR"); }
    // Fecha corta para la etiqueta de cada cosa («14 dic.»; con el año si no es el de hoy)
    function fdS(f) { var d = new Date(f + "T12:00:00"), o = { day: "numeric", month: "short" }; if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric"; return d.toLocaleDateString(lang === "en" ? "en-US" : "es-PR", o); }
    function sub() { return ELEC.esub === "rc" ? "rc" : "gob"; }
    function term() { var y = ELEC.term, e = +y + 4; return { y: y, ts: y + "-01-02", te: e + "-01-02", rs: y + "-01-03", re: e + "-01-03" }; }
    function govsOf() { var t = term(); return allGovs().filter(function (g) { return g.start < t.te && (!g.end || g.end > t.ts); }).sort(function (a, b) { return a.start < b.start ? -1 : 1; }); }
    function rcsOf() { var t = term(); return (D.commissioners || []).filter(function (r) { return r.start < t.re && (!r.end || r.end > t.rs); }).sort(function (a, b) { return a.start < b.start ? -1 : 1; }); }
    function person(g) { return String(gname(g)).replace(/\s*\(.*?\)\s*$/, ""); }
    function inits(n, party) { return '<span class="ini" style="background:' + pcol(party) + '">' + esc(n.split(/\s+/).filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join("")) + '</span>'; }
    // Foto: copia en R2 → original oficial → iniciales (el error lo atiende un solo escucha, abajo)
    function photo(p, name, cls) {
      var f = p.foto;
      if (!f || !f.r || !window.BateySupabase) return '<span class="ej-ph ' + cls + '">' + inits(name, p.party) + '</span>';
      var r2 = BateySupabase.config.docs + "/" + f.r.split("/").map(encodeURIComponent).join("/");
      return '<span class="ej-ph ' + cls + '" data-ejini="' + esc(name) + '" data-ejp="' + esc(p.party) + '"><img src="' + esc(r2) + '"' + (f.u ? ' data-alt="' + esc(f.u) + '"' : '') + ' alt="" loading="lazy" decoding="async"></span>';
    }
    function info(src, tip) { var ids = src && src.length ? fuIds(src, "u") : ""; return ids ? ' ' + srcIa('data-fubox="" data-fucita="' + ids + '" data-fuhl="' + ids + '"', tip) : ''; }
    function stats(list) {
      return '<div class="ej-st' + (list.length > 2 ? ' many' : '') + '" style="--n:' + list.length + '">' + list.map(function (s) {
        var v = s.n == null ? '<b class="ld">…</b>' : typeof s.n === "string" ? '<b class="ld">' + esc(s.n) + '</b>' : '<b>' + N(s.n) + '</b>';
        return '<button type="button" ' + s.a + ' style="--tc:var(--nov-' + s.t + ')">' + v + '<span>' + esc(tt(s.k)) + '</span></button>';
      }).join("") + '</div>';
    }
    function card(o) {
      return '<section class="ej-card"><button type="button" class="ej-id" ' + o.a + ' aria-label="' + esc(tt("ejOpen", { n: o.name })) + '">' + o.ph + '<span class="ej-who"><span class="ej-eb">' + esc(o.eb) + '</span><span class="ej-nm">' + esc(o.name) + '</span>' +
        '<span class="ej-pt"><i class="sw" style="background:' + pcol(o.party) + '"></i>' + esc(o.pt) + '</span><span class="ej-since">' + esc(o.since) + '</span></span><span class="ej-go" aria-hidden="true">›</span></button>' +
        '<p class="ej-fn">' + esc(o.fn) + o.info + '</p>' + o.stats + '</section>';
    }
    function chips(key, list, on) { return '<div class="ej-chips" role="group">' + list.map(function (k) { return '<button type="button" data-ejf="' + key + ':' + k + '" aria-pressed="' + (on === k) + '">' + esc(tt(k === "all" ? "ejAll" : "ejF_" + k)) + '</button>'; }).join("") + '</div>'; }
    function item(t, tag, date, name, d, m, a) {
      return '<button type="button" class="nov-it" ' + a + ' style="--tc:var(--nov-' + (t === "autor" || t === "coautor" ? "rc" : t) + ')"><span class="nov-tag"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[t === "autor" || t === "coautor" ? "rc" : t] + '</svg>' + esc(tag) + (date ? ' · ' + esc(fdS(date)) : '') + '</span><b>' + name + '</b>' + (d ? '<span class="nov-d">' + esc(d) + '</span>' : '') + (m ? '<span class="nov-m">' + esc(m) + '</span>' : '') + '</button>';
    }
    function prevChips(list, attr, nameOf) {
      return '<div class="ej-exl">' + list.map(function (p) { return '<button type="button" ' + attr + '="' + esc(p.id) + '">' + photo(p, nameOf(p), "xs") + '<span>' + esc(nameOf(p)) + '</span> <small>' + p.start.slice(0, 4) + '–' + (p.end ? p.end.slice(0, 4) : '') + '</small></button>'; }).join("") + '</div>';
    }

    // --- Gobernación ---
    // Título de la orden sin el encabezado repetido («Orden ejecutiva de la gobernadora…, Hon. …,») y sin las mayúsculas
    // de todo el texto (la misma regla de «Lo más reciente»)
    function eoTitle(t) { var s = String(t || "").replace(/^.*?\bHON\.[^,]*,\s*/i, ""); return typeof NOV !== "undefined" && NOV.suave ? NOV.suave(s) : s; }
    function govFeed(G) {
      var it = [];
      (G.eo || []).forEach(function (x) { it.push({ t: "oe", f: x.signed, n: x.number, d: eoTitle(x.title), a: 'data-ejgo="gfEOSec"' }); });
      if (G.lw) {
        G.lw.laws.forEach(function (l) { it.push({ t: "ley", f: l.signed, n: tt("ejT_ley") + " " + l.law, d: l.title, m: l.code, a: 'data-ejgo="gfLawSec"' }); });
        G.lw.vetoes.forEach(function (v) { it.push({ t: "veto", f: v.date, n: v.code, d: v.title, m: v.kind, a: 'data-ejgo="gfVetoSec"' }); });
      }
      (G.ap || []).forEach(function (p) { if (p.nominee) it.push({ t: "nm", f: p.filed, n: p.nominee, d: p.position || p.title, a: 'data-ejgo="gfApSec"' }); });
      return it.filter(function (x) { return x.f; }).sort(function (a, b) { return a.f < b.f ? 1 : a.f > b.f ? -1 : 0; });
    }
    function govFeedHtml(g) {
      var G = S.g[g.id] || {}, list = govFeed(G).filter(function (x) { return S.f === "all" || x.t === S.f; }).slice(0, N_FEED);
      var busy = G.eo === undefined || (g.id === LAWGOV && (G.lw === undefined || G.ap === undefined));
      if (!list.length) return '<p class="note">' + esc(tt(busy ? "ejLoading" : G.err ? "ejFail" : "ejNone")) + '</p>';
      return '<div class="nov-its">' + list.map(function (x) { return item(x.t, tt("ejT_" + x.t), x.f, esc(x.n), x.d, x.m, x.a + ' data-gov="' + g.id + '"'); }).join("") + '</div>';
    }
    function pendList(A) {
      var lim = new Date(Date.now() - 183 * 864e5).toISOString().slice(0, 10);
      var head = /^(secretari|director|administrador|presidente|presidenta|procurador|comisionad|superintendente|contralor|defensor|inspector)/i;
      return (A || []).filter(function (p) { return p.status === "in_process" && p.filed >= lim && head.test(p.position || ""); }).sort(function (a, b) { return a.filed < b.filed ? 1 : -1; });
    }
    function cabinet(g) {
      var G = S.g[g.id] || {}, A = G.ap, all = (A || []).filter(function (p) { return p.status === "in_process"; }).length, pend = pendList(A).slice(0, 3);
      var s = '<section class="ej-box"><h4>' + esc(tt("ejCab")) + '</h4><div class="ej-tiles">' + ["gofc", "dep", "ind", "corp"].map(function (k) { return '<a href="#estructura/diagrama/exe/' + k + '"><b>' + N(odCount(odList("exe", k))) + '</b><span>' + esc(odTitle(k)) + '</span></a>'; }).join("") + '</div>';
      if (pend.length) s += '<p class="ej-sub">' + esc(tt("ejPend")) + '</p><ul class="ej-pend">' + pend.map(function (p) {
        var fem = /^(sra|lcda|dra|hon\. sra)\.?\s/i.test(p.nominee || "") || /a\b/.test((p.position || "").split(" ")[0]);
        return '<li><b>' + esc(String(p.nominee).replace(/^(Sra?\.|Srta\.|Lcd[oa]\.|Dra?\.|Hon\.)\s*/i, "")) + ' <em>(' + esc(tt(fem ? "ejNomF" : "ejNomM")) + ')</em></b><span>' + esc(p.position || "") + ' · ' + esc(tt("ejPendSince", { d: fdS(p.filed) })) + '</span></li>';
      }).join("") + '</ul>';
      if (all) s += '<button type="button" class="ej-lnk" data-gov="' + g.id + '" data-ejgo="gfApSec">' + esc(tt("ejPendAll", { n: N(all) })) + '</button>';
      return s + '</section>';
    }
    function govHtml() {
      var gs = govsOf(); if (!gs.length) return '<p class="note">' + esc(tt("ejNoGov")) + '</p>';
      var g = gs[gs.length - 1], has = EO_GOVS.indexOf(g.id) >= 0, G = S.g[g.id] || {}, cur = !g.end, laws = g.id === LAWGOV, name = person(g);
      var a = has ? 'data-gov="' + g.id + '"' : 'disabled';
      var st = has ? stats([{ t: "oe", k: "ejStOE", n: G.eo ? G.eo.length : G.err ? "—" : null, a: a + ' data-ejgo="gfEOSec"' }].concat(laws ? [
        { t: "ley", k: "ejStLaw", n: G.lw ? G.lw.laws.length : G.err ? "—" : null, a: a + ' data-ejgo="gfLawSec"' }, { t: "veto", k: "ejStVeto", n: G.lw ? G.lw.vetoes.length : G.err ? "—" : null, a: a + ' data-ejgo="gfVetoSec"' },
        { t: "nm", k: "ejStAp", n: G.ap ? G.ap.length : G.err ? "—" : null, a: a + ' data-ejgo="gfApSec"' }] : [])) : '';
      var s = card({ a: a, ph: photo(g, name, "lg"), eb: tt(GFEM[g.id] ? "ejGovF" : "ejGovM") + (cur ? ' · ' + tt("ejNow") : ' · ' + g.start.slice(0, 4) + '–' + g.end.slice(0, 4)), name: name, party: g.party, pt: pname(g.party),
        since: cur ? tt("ejSince", { d: fmtDate(g.start) }) : tt("ejUntil", { a: fmtDate(g.start), b: fmtDate(g.end) }), fn: tt("ejFuncG"), info: info((D.rulesSources || {}).gov, tt("ejFuncSrcG")), stats: st });
      if (gs.length > 1) s += '<div class="ej-also"><span>' + esc(tt("ejAlso")) + '</span>' + prevChips(gs.slice(0, -1).filter(function (o) { return EO_GOVS.indexOf(o.id) >= 0; }), "data-gov", person) + '</div>';
      var feed = has ? '<section class="ej-feed"><h3>' + esc(tt("ejFeedG")) + '</h3>' + (laws ? chips("g", ["all", "oe", "ley", "veto", "nm"], S.f) : '') + '<div id="ejFeed">' + govFeedHtml(g) + '</div>' + (laws ? '' : '<p class="note">' + esc(tt("ejNoLaws")) + '</p>') +
        '<button type="button" class="nov-more" data-gov="' + g.id + '">' + esc(tt("ejMore")) + '</button></section>' : '';
      var side = cur ? '<aside class="ej-side" id="ejSide">' + cabinet(g) + '</aside>' : '';
      s += (feed || side ? '<div class="ej-cols' + (side ? '' : ' one') + '">' + feed + side + '</div>' : '');
      var prev = allGovs().filter(function (o) { return EO_GOVS.indexOf(o.id) >= 0 && gs.indexOf(o) < 0; }).sort(function (a, b) { return a.start < b.start ? 1 : -1; });
      if (prev.length) s += '<section class="ej-ex"><h4>' + esc(tt("ejPrevG")) + '</h4>' + prevChips(prev, "data-gov", person) + '</section>';
      return s;
    }
    function govLoad() {
      var gs = govsOf(), g = gs[gs.length - 1]; if (!g || EO_GOVS.indexOf(g.id) < 0 || !window.BateySupabase) return;
      var G = S.g[g.id] = S.g[g.id] || {};
      function redo() { if (sub() !== "gob" || ELEC.gtab !== "eje") return; var box = document.getElementById("ejBody"); if (box) { box.innerHTML = govHtml(); } }
      if (G.eo === undefined && !G.eoP) G.eoP = BateySupabase.orders([g.id]).then(function (E) { G.eo = E; redo(); }, function () { G.eo = null; G.err = true; redo(); });
      if (g.id !== LAWGOV) return;
      if (G.lw === undefined && !G.lwP) G.lwP = BateySupabase.gov().then(function (L) { G.lw = L; redo(); }, function () { G.lw = null; G.err = true; redo(); });
      if (G.ap === undefined && !G.apP && BateySupabase.appointments) G.apP = BateySupabase.appointments(g.id).then(function (A) { G.ap = A; redo(); }, function () { G.ap = null; G.err = true; redo(); });
    }

    // --- Comisionado residente ---
    var fileP = null;
    function rcFile() { fileP = fileP || fetch("data/fuentes/medidas-comisionados.json").then(function (x) { if (!x.ok) throw new Error("medidas " + x.status); return x.json(); }).catch(function (e) { fileP = null; throw e; }); return fileP; }
    function rcHtml() {
      var rs = rcsOf(); if (!rs.length) return '<p class="note">' + esc(tt("ejNone")) + '</p>';
      var r = rs[rs.length - 1], R = S.r[r.id] || {}, cur = !r.end, ms = R.ms, fem = RFEM[r.id];
      var mine = ms && ms.filter(function (m) { return m.presentada >= r.start && (!r.end || m.presentada < r.end); });
      var coms = cur ? (r.comisiones || []) : [];
      var a = 'data-rc="' + r.id + '"';
      var st = R.none && !coms.length ? '' : stats((R.none ? [] : [{ t: "rc", k: "ejStAu", n: mine ? mine.filter(function (m) { return m.rol === "autor"; }).length : R.err ? "—" : null, a: a }, { t: "rc", k: "ejStCo", n: mine ? mine.filter(function (m) { return m.rol !== "autor"; }).length : R.err ? "—" : null, a: a }])
        .concat(coms.length ? [{ t: "rc", k: "ejStCom", n: coms.length, a: 'data-ejto="ejCom"' }, { t: "rc", k: "ejStSub", n: coms.reduce(function (n, c) { return n + (c.s || []).length; }, 0), a: 'data-ejto="ejCom"' }] : []));
      var s = card({ a: a, ph: photo(r, r.name, "lg"), eb: tt(fem ? "ejRCF" : "ejRC") + (cur ? ' · ' + tt("ejNow") : ' · ' + r.start.slice(0, 4) + '–' + r.end.slice(0, 4)), name: r.name, party: r.party,
        pt: pname(r.party) + (r.caucus === "D" ? ' · caucus demócrata' : r.caucus === "R" ? ' · caucus republicano' : ''),
        since: cur ? tt("ejSinceRC", { d: fmtDate(r.start) }) : tt("ejUntil", { a: fmtDate(r.start), b: fmtDate(r.end) }), fn: tt("ejFuncRC"), info: info((D.rulesSources || {}).rc, tt("ejFuncSrcRC")), stats: st });
      if (rs.length > 1) s += '<div class="ej-also"><span>' + esc(tt("ejAlso")) + '</span>' + prevChips(rs.slice(0, -1), "data-rc", function (p) { return p.name; }) + '</div>';
      var list = mine && mine.filter(function (m) { return S.rf === "all" || m.rol === S.rf; }).sort(function (x, y) { return x.presentada < y.presentada ? 1 : -1; }).slice(0, N_FEED);
      var feed = '<section class="ej-feed"><h3>' + esc(tt("ejFeedRC")) + '</h3>' + chips("r", ["all", "autor", "coautor"], S.rf) + '<div id="ejFeed">' +
        (!mine ? '<p class="note">' + esc(tt(R.none ? "ejNoMs" : R.err ? "ejFail" : "ejLoading")) + '</p>' : !list.length ? '<p class="note">' + esc(tt("ejNone")) + '</p>' : '<div class="nov-its">' + list.map(function (m) {
          return item(m.rol === "autor" ? "autor" : "coautor", tt(m.rol === "autor" ? "ejT_autor" : "ejT_coautor"), m.presentada, esc(m.codigo) + (m.titulo ? ' <span lang="en" class="ej-en">' + esc(m.titulo) + '</span>' : ''), m.ultimo && m.ultimo.texto, "", a);
        }).join("") + '</div><p class="note">' + esc(tt("ejEnNote")) + '</p>') + '</div><button type="button" class="nov-more" ' + a + '>' + esc(tt("ejMore")) + '</button></section>';
      var side = "";
      if (coms.length) side += '<section class="ej-box" id="ejCom"><h4>' + esc(tt("ejCom")) + '</h4><ul class="ej-com">' + coms.map(function (c) { return '<li><b lang="en">' + esc(c.n) + '</b>' + (c.s || []).map(function (x) { return '<span lang="en">' + esc(x) + '</span>'; }).join("") + '</li>'; }).join("") + '</ul><p class="note">' + esc(tt("ejComNote")) + '</p></section>';
      var ct = cur && r.contacto;
      if (ct && (ct.dc || ct.pr)) side += '<section class="ej-box"><h4>' + esc(tt("ejOff")) + '</h4><ul class="ej-pend">' + [["dc", "ejDC"], ["pr", "ejPR"]].filter(function (k) { return ct[k[0]]; }).map(function (k) {
        var o = ct[k[0]]; return '<li><b>' + esc(tt(k[1])) + '</b>' + (o.dir ? '<span>' + esc(o.dir) + '</span>' : '') + (o.tel ? '<a href="tel:+1' + o.tel.replace(/\D/g, "") + '">' + esc(o.tel) + '</a>' : '') + (o.u ? '<small>' + fuA(o.u, esc(tt("ejSrc"))) + '</small>' : '') + '</li>';
      }).join("") + '</ul></section>';
      s += '<div class="ej-cols' + (side ? '' : ' one') + '">' + feed + (side ? '<aside class="ej-side">' + side + '</aside>' : '') + '</div>';
      var prev = (D.commissioners || []).filter(function (o) { return rs.indexOf(o) < 0; }).sort(function (x, y) { return x.start < y.start ? 1 : -1; });
      if (prev.length) s += '<section class="ej-ex"><h4>' + esc(tt("ejPrevRC")) + '</h4>' + prevChips(prev, "data-rc", function (p) { return p.name; }) + '</section>';
      return s;
    }
    function rcLoad() {
      var rs = rcsOf(), r = rs[rs.length - 1]; if (!r) return;
      var R = S.r[r.id] = S.r[r.id] || {}; if (R.ms !== undefined || R.p) return;
      function redo() { if (sub() !== "rc" || ELEC.gtab !== "eje") return; var box = document.getElementById("ejBody"); if (box) box.innerHTML = rcHtml(); }
      R.p = rcFile().then(function (F) { var c = r.bioguide && F.comisionados && F.comisionados[r.bioguide]; R.ms = c ? c.medidas || [] : null; R.none = !c; redo(); }, function () { R.ms = null; R.err = true; R.p = null; redo(); });
    }

    function html() {
      var rs = rcsOf(), fr = rs.length && RFEM[rs[rs.length - 1].id];
      var gs = govsOf(), g = gs[gs.length - 1], r = rs[rs.length - 1], k = sub();
      function last(n) { var w = String(n).split(/\s+/); return w.slice(-2).join(" "); }
      return '<div class="ej" role="region" aria-label="' + esc(tt("ejAria")) + '"><div class="ej-seg" role="tablist">' +
        '<button type="button" role="tab" data-ejsub="gob" aria-selected="' + (k === "gob") + '"><span>' + esc(tt("ejGob")) + '</span>' + (g ? '<small>' + esc(last(person(g))) + '</small>' : '') + '</button>' +
        '<button type="button" role="tab" data-ejsub="rc" aria-selected="' + (k === "rc") + '"><span>' + esc(tt(fr ? "ejRCF" : "ejRC")) + '</span>' + (r ? '<small>' + esc(last(r.name)) + '</small>' : '') + '</button></div>' +
        '<div id="ejBody" role="tabpanel">' + (k === "rc" ? rcHtml() : govHtml()) + '</div></div>';
    }
    function mount() { if (sub() === "rc") rcLoad(); else govLoad(); }
    function setSub(k) {
      ELEC.esub = k === "rc" ? "rc" : "gob";
      try { history.replaceState(null, "", govHash()); } catch (x) {}
      var el = document.querySelector(".ej"); if (!el) return;
      el.outerHTML = html(); mount();
      var b = document.querySelector('[data-ejsub="' + ELEC.esub + '"]'); if (b) b.focus({ preventScroll: true });
    }
    // Un solo escucha para todo: pestañas, filtros, cifras que abren la ficha en su sección y fotos que no cargan
    document.addEventListener("click", function (e) {
      var t = e.target; if (!t.closest || !t.closest(".ej")) return;
      var sb = t.closest("[data-ejsub]"); if (sb) { if (sb.getAttribute("aria-selected") !== "true") setSub(sb.dataset.ejsub); return; }
      var fb = t.closest("[data-ejf]"); if (fb) { var p = fb.dataset.ejf.split(":"); if (p[0] === "g") S.f = p[1]; else S.rf = p[1]; var box = document.getElementById("ejBody"); if (box) box.innerHTML = sub() === "rc" ? rcHtml() : govHtml(); return; }
      var to = t.closest("[data-ejto]"); if (to) { var sec = document.getElementById(to.dataset.ejto); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    });
    // La ficha del gobernante se abre con [data-gov] (GOVF); si además lleva data-ejgo, se baja a esa sección
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".ej [data-ejgo][data-gov]"); if (!b) return;
      var id = b.dataset.ejgo; setTimeout(function () { var s = document.querySelector(".gf:not([hidden]) #" + id); if (s) s.scrollIntoView({ block: "start" }); }, 380);
    });
    document.addEventListener("error", function (e) {
      var img = e.target; if (!img || img.tagName !== "IMG" || !img.closest || !img.closest(".ej-ph")) return;
      var alt = img.getAttribute("data-alt"); if (alt) { img.removeAttribute("data-alt"); img.src = alt; return; }
      var ph = img.closest(".ej-ph"); ph.innerHTML = inits(ph.dataset.ejini || "", ph.dataset.ejp || "");
    }, true);
    return { html: html, mount: mount, sub: sub };
  })();
