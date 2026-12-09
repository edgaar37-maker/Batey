  // Pantalla propia de cada senador (#gobierno/senado/<cuatrienio>/<nombre>) y de cada representante
  // (#gobierno/camara/<cuatrienio>/<nombre>): ficha con la foto del perfil oficial y todas sus
  // votaciones finales del cuatrienio, con el PDF oficial de cada una. Sirve para cualquier
  // cuatrienio de D.members["senate-<año>"] y ["house-<año>"]: lo que no está cargado se dice.
  var SEN = (function () {
    Object.assign(UI.es, { senEyebrow: "Senado · {t}", senBack: "Volver", senOpen: "Ficha y votaciones", senTerms: "En el Senado:", senPhoto: "Foto: perfil oficial en senado.pr.gov", senNoPhoto: "Sin foto oficial cargada para este cuatrienio.", senTel: "Teléfono", senMail: "Correo", senExt: "ext. {x}", senCtSrc: "Fuente: perfil oficial, consultado el {d}", senMailOdd: "(así aparece en el perfil oficial; el dominio del Senado es senado.pr.gov)",
      senVH: "Votaciones finales en el Senado", senLoading: "Cargando las votaciones…", senFail: "No se pudieron cargar las votaciones. Intente de nuevo más tarde.", senNoTerm: "Las votaciones de este cuatrienio aún no están cargadas.",
      senSum: "Votó en <b>{v}</b> de las <b>{n}</b> votaciones finales del Senado registradas entre el {a} y el {b}.", senSumU: "En <b>{u}</b> no se pudo leer su voto del PDF oficial («sin registro individual»).", senSumH: "Resumen de sus votos", senClear: "ver todas", senLgHint: "Toque un conteo para ver esas votaciones.", senOf: "de {n} votaciones", senSumCap: "en las que votó (a favor, en contra o abstenido)", senRange: "Votaciones finales del {a} al {b}.",
      senSrc: "Fuente: el PDF oficial de cada votación final (SUTRA), con su copia exacta guardada en Borinquen.", senQ: "Buscar medida, ley o tema", senAll: "Todas", senDiv: "Solo votaciones divididas", senDivWhy: "Con al menos un voto en contra.",
      senNone: "Ninguna votación coincide con la búsqueda.", senMore: "Mostrar {n} más", senShown: "{s} de {n}", senU: "Sin registro individual", senPass: "Aprobada", senFailV: "Derrotada", senLaw: "Ley {l}", senLawOpen: "Ver el texto de la ley", senPdf: "Ver PDF de la votación", senOrig: "Original",
      senAuH: "Leyes de su autoría", senAuSum: "Autor en <b>{a}</b> y coautor en <b>{c}</b> de las leyes del cuatrienio, según SUTRA.", senAuSumA: "Autor en <b>{a}</b> de las leyes del cuatrienio, según SUTRA.", senAuSumC: "Coautor en <b>{c}</b> de las leyes del cuatrienio, según SUTRA.", senAuNone: "SUTRA no lo lista como autor ni coautor de ninguna ley de este cuatrienio.",
      senAuLoading: "Cargando las leyes de su autoría…", senAuFail: "No se pudieron cargar las leyes de su autoría. Intente de nuevo más tarde.", senAuNoTerm: "Los autores de las leyes de este cuatrienio aún no están cargados.",
      senAuA: "Autor", senAuC: "Coautor", senAuSrc: "Ficha en SUTRA", senAuNote: "Fuente: la pestaña «Autores» de la ficha de cada medida en SUTRA. Incluye solo las medidas que se convirtieron en ley.",
      senFlH: "Medidas presentadas", senJumpH: "Ir a otra sección", senFlSum: "Figura en <b>{n}</b> medidas radicadas en este cuatrienio: autor en <b>{a}</b> y coautor en <b>{c}</b>, según SUTRA.", senFlLoading: "Cargando las medidas que presentó…", senFlFail: "No se pudieron cargar las medidas que presentó. Intente de nuevo más tarde.",
      senFlNoTerm: "Las medidas de este cuatrienio aún no están cargadas.", senFlNone: "SUTRA no lo lista como autor ni coautor de ninguna medida de este cuatrienio.", senFlNoMatch: "Ninguna medida coincide con la búsqueda.",
      senFlKind: "Tipo", senFlStage: "Etapa", senFlAllK: "Todos los tipos ({n})", senFlAllS: "Todas las etapas ({n})", senFlQ: "Buscar en sus medidas", senFlFiled: "Radicada el {d}", senFlLast: "Último evento: {e} ({d})",
      senFlNote: "Fuente: la página de cada legislador y la ficha de cada medida en SUTRA. La etapa sale de los eventos que publica SUTRA; el último evento se muestra tal como lo escribe SUTRA.",
      st_radicada: "Radicada", st_comision: "En comisión", st_aprobada_senado: "Aprobada por el Senado", st_aprobada_camara: "Aprobada por la Cámara", st_aprobada_ambos: "Aprobada por ambos cuerpos", st_gobernador: "Enviada al Ejecutivo", st_vetada: "Vetada", st_derrotada: "Derrotada", st_retirada: "Retirada", st_firmada: "Firmada", st_ley: "Ley" });
    Object.assign(UI.en, { senEyebrow: "Senate · {t}", senBack: "Back", senOpen: "Profile and votes", senTerms: "In the Senate:", senPhoto: "Photo: official profile at senado.pr.gov", senNoPhoto: "No official photo loaded for this term.", senTel: "Phone", senMail: "Email", senExt: "ext. {x}", senCtSrc: "Source: official profile, checked {d}", senMailOdd: "(as shown on the official profile; the Senate domain is senado.pr.gov)",
      senVH: "Final votes in the Senate", senLoading: "Loading the votes…", senFail: "The votes could not be loaded. Please try again later.", senNoTerm: "Votes for this term are not loaded yet.",
      senSum: "Voted in <b>{v}</b> of the <b>{n}</b> Senate final votes recorded between {a} and {b}.", senSumU: "In <b>{u}</b> the vote could not be read from the official PDF (“no individual record”).", senSumH: "Summary of their votes", senClear: "show all", senLgHint: "Tap a count to see those votes.", senOf: "of {n} votes", senSumCap: "in which they voted (yes, no or abstained)", senRange: "Final votes from {a} to {b}.",
      senSrc: "Source: the official PDF of each final vote (SUTRA), with an exact copy kept in Borinquen.", senQ: "Search bill, law or topic", senAll: "All", senDiv: "Only split votes", senDivWhy: "At least one vote against.",
      senNone: "No vote matches the search.", senMore: "Show {n} more", senShown: "{s} of {n}", senU: "No individual record", senPass: "Passed", senFailV: "Defeated", senLaw: "Law {l}", senLawOpen: "View the law text", senPdf: "View vote PDF", senOrig: "Original",
      senAuH: "Laws they authored", senAuSum: "Author of <b>{a}</b> and co-author of <b>{c}</b> of this term's laws, according to SUTRA.", senAuSumA: "Author of <b>{a}</b> of this term's laws, according to SUTRA.", senAuSumC: "Co-author of <b>{c}</b> of this term's laws, according to SUTRA.", senAuNone: "SUTRA does not list them as author or co-author of any law of this term.",
      senAuLoading: "Loading the laws they authored…", senAuFail: "The laws they authored could not be loaded. Please try again later.", senAuNoTerm: "The authors of this term's laws are not loaded yet.",
      senAuA: "Author", senAuC: "Co-author", senAuSrc: "SUTRA record", senAuNote: "Source: the “Autores” tab of each bill's SUTRA record. Only bills that became law are included.",
      senFlH: "Measures filed", senJumpH: "Go to another section", senFlSum: "Listed on <b>{n}</b> measures filed this term: author of <b>{a}</b> and co-author of <b>{c}</b>, according to SUTRA.", senFlLoading: "Loading the measures they filed…", senFlFail: "The measures they filed could not be loaded. Please try again later.",
      senFlNoTerm: "Measures for this term are not loaded yet.", senFlNone: "SUTRA does not list them as author or co-author of any measure this term.", senFlNoMatch: "No measure matches the search.",
      senFlKind: "Type", senFlStage: "Stage", senFlAllK: "All types ({n})", senFlAllS: "All stages ({n})", senFlQ: "Search their measures", senFlFiled: "Filed {d}", senFlLast: "Latest event: {e} ({d})",
      senFlNote: "Source: each legislator's page and each measure's record in SUTRA. The stage comes from the events SUTRA publishes; the latest event is shown as SUTRA writes it (in Spanish).",
      st_radicada: "Filed", st_comision: "In committee", st_aprobada_senado: "Passed the Senate", st_aprobada_camara: "Passed the House", st_aprobada_ambos: "Passed both chambers", st_gobernador: "Sent to the governor", st_vetada: "Vetoed", st_derrotada: "Defeated", st_retirada: "Withdrawn", st_firmada: "Signed", st_ley: "Law" });
    // La misma pantalla sirve para la Cámara (#gobierno/camara/<cuatrienio>/<nombre>): T() usa la
    // versión «h_» de un texto cuando la ficha es de un representante.
    Object.assign(UI.es, { h_senEyebrow: "Cámara · {t}", h_senTerms: "En la Cámara:", h_senPhoto: "Foto: perfil oficial en camara.pr.gov", h_senMailOdd: "(así aparece en el perfil oficial; el dominio de la Cámara es camara.pr.gov)",
      senPhZoom: "Ampliar la foto", senPhClose: "Cerrar", senPhLatest: "Foto oficial más reciente ({b}, {t}).", senPhS: "Senado", senPhH: "Cámara",
      h_senVH: "Votaciones finales en la Cámara", senCom: "Preside", senComV: "Vicepreside", senSince: "Desde su primera votación registrada, el {d}.",
      senUNote: "En las votaciones «sin registro individual» no se pudo leer su voto del PDF oficial; el PDF está en cada una.", h_senUNote: "Algunas actas de votación de la Cámara son escaneadas y no siempre se puede leer el voto de cada representante. En esas aparece «Sin registro individual»; el PDF oficial está en cada una." });
    Object.assign(UI.en, { h_senEyebrow: "House · {t}", h_senTerms: "In the House:", h_senPhoto: "Photo: official profile at camara.pr.gov", h_senMailOdd: "(as shown on the official profile; the House domain is camara.pr.gov)",
      senPhZoom: "Enlarge the photo", senPhClose: "Close", senPhLatest: "Most recent official photo ({b}, {t}).", senPhS: "Senate", senPhH: "House",
      h_senVH: "Final votes in the House", senCom: "Chairs", senComV: "Vice-chairs", senSince: "Since their first recorded vote, on {d}.",
      senUNote: "In votes with “no individual record” their vote could not be read from the official PDF; the PDF is attached to each one.", h_senUNote: "Some House roll-call records are scanned and each member's vote cannot always be read. Those show “No individual record”; the official PDF is attached to each one." });
    var PAGE = 25, VOTES_TERMS = { "2025": true }, el = null, S = null;
    var CH = { senate: { pre: "senate-", hash: "senado", hx: "senate" }, house: { pre: "house-", hash: "camara", hx: "house" } };
    function chOf(c) { return c === "house" ? "house" : "senate"; }
    function T(k, o) { return tt(S && S.ch === "house" && UI.es["h_" + k] != null ? "h_" + k : k, o); }
    function slug(n) { return fold(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function terms(ch) { var re = new RegExp("^" + CH[chOf(ch)].pre + "\\d{4}$"); return Object.keys(D.members).filter(function (k) { return re.test(k); }).map(function (k) { return k.slice(-4); }).sort(); }
    function termLbl(t) { return t + "–" + (+t + 4); }
    function find(term, key, ch) { var M = D.members[CH[chOf(ch)].pre + term], f = fold(key), sl = slug(key); return M ? M.members.filter(function (m) { return m.name === key; })[0] || M.members.filter(function (m) { return fold(m.name) === f || slug(m.name) === sl; })[0] || null : null; }
    function hashOf(term, m, ch) { return "#gobierno/" + CH[chOf(ch)].hash + "/" + term + "/" + slug(m.name); }
    // Sin foto: iniciales sobre el color del partido
    function ini(m) { return '<span class="ini" style="background:' + pcol(m.party) + '">' + esc(m.name.split(/\s+/).filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join("")) + '</span>'; }
    // Misma persona en otro cuatrienio (o en el otro cuerpo): primero por su perfil oficial (la misma dirección,
    // o la misma con el sufijo «-2» que añade el sitio, y del mismo partido); si no, por el nombre completo idéntico,
    // en el mismo cuerpo y del mismo partido. Nunca por parecido: un homónimo se queda sin foto.
    function pid(u) { var x = /camara\.pr\.gov\/team\/([^\/?#]+)/.exec(u || ""); if (x) return "camara:" + x[1].toLowerCase(); x = /senado\.pr\.gov\/(hon-[^\/?#]+)/.exec(u || ""); return x ? "senado:" + x[1].toLowerCase() : ""; }
    function same(a, ach, b, bch) {
      if (a === b) return true;
      var ia = pid(a.url), ib = pid(b.url);
      if (ia && ia === ib) return true;
      if (ia && ib && a.party === b.party && ia.replace(/-\d+$/, "") === ib.replace(/-\d+$/, "")) return true;
      return ach === bch && a.party === b.party && fold(a.name) === fold(b.name);
    }
    // Foto oficial más reciente de la persona: la del cuatrienio más nuevo en que hay una cargada.
    function fotoOf(m, ch) {
      var best = null;
      Object.keys(D.members).forEach(function (k) {
        var g = /^(senate|house)-(\d{4})$/.exec(k); if (!g) return;
        D.members[k].members.forEach(function (o) {
          if (o.foto && o.foto.r && same(m, ch, o, g[1]) && (!best || g[2] > best.t || (g[2] === best.t && g[1] === ch && best.ch !== ch))) best = { f: o.foto, ch: g[1], t: g[2], own: o === m };
        });
      });
      return best;
    }
    function phSrc(p) { return tt(p.ch === "house" ? "h_senPhoto" : "senPhoto"); }
    function photo(m) {
      var p = fotoOf(m, S.ch);
      if (!p) return '<figure class="sen-ph"><div class="ph" title="' + esc(tt("senNoPhoto")) + '">' + ini(m) + '</div></figure>';
      var f = p.f, r2 = BateySupabase.config.docs + "/" + f.r.split("/").map(encodeURIComponent).join("/");
      // Copia exacta en R2; si aún no está allí, la del perfil oficial; si tampoco, las iniciales.
      // Si la foto es de otro cuatrienio (o del otro cuerpo), se dice debajo.
      var cap = p.own ? "" : '<figcaption>' + esc(tt("senPhLatest", { b: tt(p.ch === "house" ? "senPhH" : "senPhS"), t: termLbl(p.t) })) + '</figcaption>';
      return '<figure class="sen-ph"><div class="ph"><button type="button" class="sen-phb" data-senph aria-label="' + esc(tt("senPhZoom") + ": " + m.name) + '"><img src="' + esc(r2) + '" data-alt="' + esc(f.u) + '" alt="' + esc(m.name) + '" title="' + esc(phSrc(p)) + '" loading="lazy" decoding="async"></button></div>' + cap + '</figure>';
    }
    function card(term, m) {
      var es = lang === "es", ch = S.ch, s = '<section class="sen-card">' + photo(m) + '<div><h2 id="senT">' + esc(m.name) + '</h2><p class="sen-pty"><i class="sw" style="background:' + pcol(m.party) + '"></i>' + esc(pname(m.party)) + '</p></div><dl class="hxdl">';
      if (m.role_es) s += '<dt>' + esc(tt("hxRole")) + '</dt><dd>' + esc(es ? m.role_es : m.role_en) + '</dd>';
      s += '<dt>' + esc(tt("hxSeat")) + '</dt><dd>' + esc(m.seat === "d" ? (ch === "house" ? tt("distHouse", { d: m.district }) : tt("distSen", { a: m.area })) : tt(m.added ? "hxAdded" : "hxAl")) + '</dd>';
      var mus = !m.places && m.seat === "d" && ch === "senate" && term === ELEC.term ? D.map.munis.filter(function (mu) { return areasOf(mu).indexOf(m.area) >= 0; }).map(function (mu) { return mu.n; }) : [];
      if (m.places) s += '<dt>' + esc(tt("hxPlaces")) + '</dt><dd>' + esc(m.places) + '</dd>'; else if (mus.length) s += '<dt>' + esc(tt("hxPlaces")) + '</dt><dd>' + esc(mus.join(", ")) + '</dd>';
      if (m.seat === "d" && ch === "senate") { var mate = D.members["senate-" + term].members.filter(function (o) { return o !== m && o.seat === "d" && o.area === m.area; })[0]; if (mate) s += '<dt>' + esc(tt("hxMate")) + '</dt><dd><button type="button" class="lnk" data-sen="' + esc(mate.name) + '" data-sent="' + term + '" data-sench="senate">' + esc(mate.name) + '</button> <small>' + esc(mate.party) + '</small></dd>'; }
      if (m.note_es) s += '<dt>' + esc(tt("hxNote")) + '</dt><dd>' + esc(es ? m.note_es : m.note_en) + '</dd>';
      // Comisión que preside, tal como la publica su perfil oficial (scripts/camara_representantes.py)
      if (m.comisiones && term === ELEC.term) m.comisiones.forEach(function (c) { s += '<dt>' + esc(tt(/^vice/i.test(c.c) ? "senComV" : "senCom")) + '</dt><dd>' + esc(c.n) + '</dd>'; });
      // Contacto de la oficina, tal como lo publica su perfil oficial (scripts/senado_contactos.py)
      var ct = m.contacto;
      if (ct && term === ELEC.term) {
        if (ct.tel && ct.tel.length) s += '<dt>' + esc(tt("senTel")) + '</dt><dd class="sen-ct">' + ct.tel.map(function (t) { var dg = t.n.replace(/\D/g, ""); return '<a href="tel:+1' + dg + (t.x ? ';ext=' + esc(t.x.split(/\D/)[0]) : '') + '">' + esc(t.n) + '</a>' + (t.x ? ' <small>' + esc(tt("senExt", { x: t.x })) + '</small>' : ''); }).join('<br>') + '</dd>';
        if (ct.mail && ct.mail.length) s += '<dt>' + esc(tt("senMail")) + '</dt><dd class="sen-ct">' + ct.mail.map(function (c) { var odd = (ct.mailOdd || []).indexOf(c) >= 0; return odd ? esc(c) + ' <small>' + esc(T("senMailOdd")) + '</small>' : '<a href="mailto:' + esc(c) + '">' + esc(c) + '</a>'; }).join('<br>') + '</dd>';
        s += '<dt></dt><dd><small>' + fuA(ct.u, esc(tt("senCtSrc", { d: fmtDate(ct.d) }))) + '</small></dd>';
      }
      var ts = terms(ch).filter(function (t) { return find(t, m.name, ch); });
      if (ts.length > 1) s += '<dt>' + esc(T("senTerms")) + '</dt><dd class="sen-terms">' + ts.slice().reverse().map(function (t) { return t === term ? '<b>' + esc(termLbl(t)) + '</b>' : '<button type="button" class="lnk" data-sen="' + esc(m.name) + '" data-sent="' + t + '" data-sench="' + ch + '">' + esc(termLbl(t)) + '</button>'; }).join(" · ") + '</dd>';
      s += '</dl>';
      if (m.url) s += '<p class="hxact">' + nameLink({ name: tt("hxProfile") + " ↗", url: m.url, url_ok: m.url_ok }) + '</p>';
      return s + '</section>';
    }
    function rowHtml(r) {
      var es = lang === "es", k = r.vote || "u", s = '<li class="v' + k + '"><span class="m">' + esc(r.code || "") + (r.law ? ' <button type="button" class="sen-lw" data-senlaw="' + esc(r.law) + '" title="' + esc(tt("senLawOpen")) + '">' + esc(tt("senLaw", { l: r.law })) + '</button>' : '') + '</span>';
      s += '<span class="v">' + (r.vote ? '<i class="vsw vt-' + r.vote + '"></i>' + esc(tt("vt_" + r.vote)) : '<i class="vsw"></i>' + esc(tt("senU"))) + '</span>';
      var title = es ? r.title_es : (r.title_en || r.title_es); if (title) s += '<p class="t" title="' + esc(title) + '">' + esc(title) + '</p>';
      var ev = es ? r.event_es : (r.event_en || r.event_es);
      s += '<p class="e">' + esc(fmtDate(r.date)) + (ev ? ' · ' + esc(ev) : '') + ' · ' + esc(tt(r.outcome === "failed" ? "senFailV" : "senPass")) + '</p>';
      if (r.count.y != null) s += '<div class="r">' + vtBar(r.count) + '</div>';
      var nota = es ? r.note_es : r.note_en; if (nota) s += '<p class="e">' + esc(nota) + '</p>';
      if (r.doc) { var i = DOCV.push(r.doc) - 1; s += '<p class="docb"><button type="button" class="btn sm" data-docv="' + i + '">' + esc(tt("senPdf")) + '</button>' + (r.doc.original ? '<a class="btn sm" href="' + esc(r.doc.original) + '" target="_blank" rel="noopener">' + esc(tt("senOrig")) + ' &#8599;</a>' : '') + '</p>'; }
      return s + '</li>';
    }
    function filtered() {
      var q = fold(S.q.trim()), es = lang === "es";
      return S.rows.filter(function (r) {
        if (S.v !== "all" && (r.vote || "u") !== S.v) return false;
        if (S.div && !(r.count.n > 0)) return false;
        if (q && fold([r.code, r.law, es ? r.title_es : r.title_en, r.title_es].join(" ")).indexOf(q) < 0) return false;
        return true;
      });
    }
    function listHtml() {
      var L = filtered(), shown = L.slice(0, S.n);
      var s = '<p class="note" aria-live="polite">' + esc(tt("senShown", { s: shown.length.toLocaleString("es-PR"), n: L.length.toLocaleString("es-PR") })) +
        (S.v !== "all" ? ' · ' + esc(S.v === "u" ? tt("senU") : tt("vt_" + S.v)) + ' · <button type="button" class="lnk" data-senv="all">' + esc(tt("senClear")) + '</button>' : '') + '</p>';
      s += shown.length ? '<ul class="sen-l">' + shown.map(rowHtml).join("") + '</ul>' : '<p class="note">' + esc(tt("senNone")) + '</p>';
      if (L.length > S.n) s += '<button type="button" class="btn sen-more" data-senmore>' + esc(tt("senMore", { n: Math.min(PAGE, L.length - S.n) })) + '</button>';
      return s;
    }
    function votesHtml() {
      if (!VOTES_TERMS[S.term]) return '<p class="note">' + esc(tt("senNoTerm")) + '</p>';
      if (S.err) return '<p class="note">' + esc(tt("senFail")) + '</p>';
      if (!S.rows) return '<p class="note">' + esc(tt("senLoading")) + '</p>';
      var c = { y: 0, n: 0, a: 0, x: 0 }, u = 0, R = S.rows, since = S.since;
      R.forEach(function (r) { if (r.vote) c[r.vote]++; else u++; });
      var dates = R.map(function (r) { return r.date; }).sort(), N = function (n) { return n.toLocaleString("es-PR"); };
      // Resumen al lado de la lista (no como una tarjeta más): barra vertical apilada con sus conteos;
      // cada conteo filtra la lista.
      var keys = ["y", "n", "x", "a"].concat(u ? ["u"] : []), cnt = function (k) { return k === "u" ? u : c[k]; };
      var s = '<div class="sen-vw"><aside class="sen-sum" aria-label="' + esc(tt("senSumH")) + '"><p class="sen-big"><b>' + N(c.y + c.n + c.a) + '</b> ' + esc(tt("senOf", { n: N(R.length) })) + '</p>';
      s += '<div class="sen-vbw"><div class="sen-vb" role="img" aria-label="' + esc(keys.map(function (k) { return (k === "u" ? tt("senU") : tt("vt_" + k)) + " " + cnt(k); }).join(", ")) + '">' + keys.map(function (k) { return cnt(k) ? '<i class="vt-' + k + '" style="flex:' + cnt(k) + '"></i>' : ''; }).join("") + '</div>';
      s += '<ul class="sen-lg">' + keys.map(function (k) { var n = cnt(k); return '<li><button type="button" data-senv="' + k + '" aria-pressed="' + (S.v === k) + '"' + (n ? '' : ' disabled') + '><i class="vsw vt-' + k + '"></i><span>' + esc(k === "u" ? tt("senU") : tt("vt_" + k)) + '</span><b>' + N(n) + '</b><small>' + (n && Math.round(100 * n / R.length) === 0 ? "<1" : R.length ? Math.round(100 * n / R.length) : 0) + '%</small></button></li>'; }).join("") + '</ul></div>';
      if (since) s += '<p class="note">' + esc(tt("senSince", { d: fmtDate(since) })) + '</p>';
      if (u) s += '<p class="note">' + esc(T("senUNote")) + '</p>';
      s += '<nav class="sen-jump" aria-label="' + esc(tt("senJumpH")) + '">' + jumpHtml() + '</nav></aside><div class="sen-main">';
      s += '<div class="sen-f"><input class="search" type="search" id="senQ" placeholder="' + esc(tt("senQ")) + '" aria-label="' + esc(tt("senQ")) + '" value="' + esc(S.q) + '">';
      s += '</div>';
      return s + '<div id="senList" class="sen-sec">' + listHtml() + '</div></div></div>';
    }
    // Accesos directos (debajo del resumen de votos) a las secciones que quedan más abajo
    function jumpHtml() {
      var N = function (n) { return n.toLocaleString("es-PR"); }, b = function (id, k, n) {
        return '<button type="button" data-senjump="' + id + '"><span>' + esc(tt(k)) + '</span>' + (n != null ? '<b>' + N(n) + '</b>' : '') + '</button>';
      };
      return b("senAuSec", "senAuH", S.au ? S.au.length : null) + b("senFlSec", "senFlH", S.fl ? S.fl.length : null);
    }
    function auHtml() {
      if (!VOTES_TERMS[S.term]) return '<p class="note">' + esc(tt("senAuNoTerm")) + '</p>';
      if (S.auErr) return '<p class="note">' + esc(tt("senAuFail")) + '</p>';
      if (!S.au) return '<p class="note">' + esc(tt("senAuLoading")) + '</p>';
      if (!S.au.length) return '<p class="note">' + esc(tt("senAuNone")) + '</p>';
      var a = S.au.filter(function (x) { return x.role === "author"; }).length, N = function (n) { return n.toLocaleString("es-PR"); };
      var s = '<p class="sen-ausum">' + tt(a === S.au.length ? "senAuSumA" : a ? "senAuSum" : "senAuSumC", { a: N(a), c: N(S.au.length - a) }) + '</p><ul class="sen-l sen-au">' + S.au.slice(0, S.an).map(function (x) {
        return '<li><span class="m">' + esc(x.code) + ' <button type="button" class="sen-lw" data-senlaw="' + esc(x.law) + '" title="' + esc(tt("senLawOpen")) + '">' + esc(tt("senLaw", { l: x.law })) + '</button></span>' +
          '<span class="v">' + esc(tt(x.role === "author" ? "senAuA" : "senAuC")) + '</span><p class="t" title="' + esc(x.title) + '">' + esc(x.title) + '</p>' +
          '<p class="e">' + esc(tt("lawsSigned", { d: fmtDate(x.signed) })) + (x.source ? ' · ' + fuA(x.source, esc(tt("senAuSrc"))) : '') + '</p></li>';
      }).join("") + '</ul>';
      if (S.au.length > S.an) s += '<button type="button" class="btn sen-more" data-senaumore>' + esc(tt("senMore", { n: Math.min(PAGE, S.au.length - S.an) })) + '</button>';
      return s + '<p class="note">' + esc(tt("senAuNote")) + '</p>';
    }
    // Medidas presentadas: todas las del cuatrienio en que figura como autor o coautor, con su etapa
    var STAGES = ["radicada", "comision", "aprobada_senado", "aprobada_camara", "aprobada_ambos", "gobernador", "vetada", "derrotada", "retirada", "firmada", "ley"];
    var KIND_EN = { "Proyecto del Senado": "Senate bill", "Resolución del Senado": "Senate resolution", "Resolución Conjunta del Senado": "Senate joint resolution", "Resolución Concurrente del Senado": "Senate concurrent resolution",
      "Proyecto de la Cámara": "House bill", "Resolución de la Cámara": "House resolution", "Resolución Conjunta de la Cámara": "House joint resolution", "Resolución Concurrente de la Cámara": "House concurrent resolution" };
    function kindLbl(k) { return lang === "es" ? k : KIND_EN[k] || k; }
    function flFiltered() {
      var q = fold(S.fq.trim());
      return S.fl.filter(function (x) {
        if (S.fk !== "all" && x.kind !== S.fk) return false;
        if (S.fs !== "all" && x.stage !== S.fs) return false;
        if (q && fold([x.code, x.law, x.title, x.last].join(" ")).indexOf(q) < 0) return false;
        return true;
      });
    }
    function flRow(x) {
      var law = x.stage === "ley" && x.law;
      return '<li class="fl-' + esc(x.stage) + '"><span class="m">' + esc(x.code) + (law ? ' <button type="button" class="sen-lw" data-senlaw="' + esc(x.law) + '" title="' + esc(tt("senLawOpen")) + '">' + esc(tt("senLaw", { l: x.law })) + '</button>' : ' <span class="sen-st">' + esc(tt("st_" + x.stage)) + '</span>') + '</span>' +
        '<span class="v">' + esc(tt(x.role === "author" ? "senAuA" : "senAuC")) + '</span>' + (x.title ? '<p class="t" title="' + esc(x.title) + '">' + esc(x.title) + '</p>' : '') +
        '<p class="e">' + esc([kindLbl(x.kind), x.filed ? tt("senFlFiled", { d: fmtDate(x.filed) }) : ""].filter(Boolean).join(" · ")) +
        (x.source ? ' · ' + fuA(x.source, esc(tt("senAuSrc"))) : '') +
        (x.last ? '<br>' + esc(tt("senFlLast", { e: x.last, d: fmtDate(x.lastOn) })) : '') + '</p></li>';
    }
    function flListHtml() {
      var L = flFiltered(), shown = L.slice(0, S.fn), N = function (n) { return n.toLocaleString("es-PR"); };
      var s = '<p class="note" aria-live="polite">' + esc(tt("senShown", { s: N(shown.length), n: N(L.length) })) + '</p>';
      s += shown.length ? '<ul class="sen-l sen-au sen-fl">' + shown.map(flRow).join("") + '</ul>' : '<p class="note">' + esc(tt("senFlNoMatch")) + '</p>';
      if (L.length > S.fn) s += '<button type="button" class="btn sen-more" data-senflmore>' + esc(tt("senMore", { n: Math.min(PAGE, L.length - S.fn) })) + '</button>';
      return s;
    }
    function flHtml() {
      if (!VOTES_TERMS[S.term]) return '<p class="note">' + esc(tt("senFlNoTerm")) + '</p>';
      if (S.flErr) return '<p class="note">' + esc(tt("senFlFail")) + '</p>';
      if (!S.fl) return '<p class="note">' + esc(tt("senFlLoading")) + '</p>';
      if (!S.fl.length) return '<p class="note">' + esc(tt("senFlNone")) + '</p>';
      var N = function (n) { return n.toLocaleString("es-PR"); }, a = S.fl.filter(function (x) { return x.role === "author"; }).length;
      var kinds = {}, stages = {};
      S.fl.forEach(function (x) { kinds[x.kind] = (kinds[x.kind] || 0) + 1; stages[x.stage] = (stages[x.stage] || 0) + 1; });
      var opt = function (v, lbl, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(lbl) + '</option>'; };
      var s = '<p class="sen-ausum">' + tt("senFlSum", { n: N(S.fl.length), a: N(a), c: N(S.fl.length - a) }) + '</p>';
      s += '<div class="sen-f"><input class="search" type="search" id="senFlQ" placeholder="' + esc(tt("senFlQ")) + '" aria-label="' + esc(tt("senFlQ")) + '" value="' + esc(S.fq) + '">';
      s += '<select id="senFlK" aria-label="' + esc(tt("senFlKind")) + '">' + opt("all", tt("senFlAllK", { n: N(S.fl.length) }), S.fk) +
        Object.keys(kinds).sort(function (x, y) { return kinds[y] - kinds[x]; }).map(function (k) { return opt(k, kindLbl(k) + " (" + N(kinds[k]) + ")", S.fk); }).join("") + '</select>';
      s += '<select id="senFlS" aria-label="' + esc(tt("senFlStage")) + '">' + opt("all", tt("senFlAllS", { n: N(S.fl.length) }), S.fs) +
        STAGES.filter(function (k) { return stages[k]; }).map(function (k) { return opt(k, tt("st_" + k) + " (" + N(stages[k]) + ")", S.fs); }).join("") + '</select></div>';
      return s + '<div id="senFlL" class="sen-sec">' + flListHtml() + '</div><p class="note">' + esc(tt("senFlNote")) + '</p>';
    }
    function render() {
      if (!el || !S) return;
      var m = find(S.term, S.name, S.ch); if (!m) { close(); return; }
      S.name = m.name;
      el.innerHTML = '<header class="sen-h"><button type="button" class="btn sm" data-senx>&larr; ' + esc(tt("senBack")) + '</button><p class="eyebrow">' + esc(T("senEyebrow", { t: termLbl(S.term) })) + '</p></header>' +
        '<div class="sen-b"><div class="sen-in">' + card(S.term, m) + '<section class="sen-sec"><h3>' + esc(T("senVH")) + '</h3><div id="senV">' + votesHtml() + '</div></section>' +
        '<section class="sen-sec" id="senAuSec"><h3>' + esc(tt("senAuH")) + '</h3><div id="senAu">' + auHtml() + '</div></section>' +
        // Medidas presentadas por cada senador y representante (scripts/sutra_medidas_senado.py)
        (S.ch === "senate" || S.ch === "house" ? '<section class="sen-sec" id="senFlSec"><h3>' + esc(tt("senFlH")) + '</h3><div id="senFl">' + flHtml() + '</div></section>' : '') + '</div></div>';
      goSec();
      if (lb) el.appendChild(lb); // el visor sigue abierto si la ficha se vuelve a dibujar (p. ej., al llegar los votos)
      el.querySelectorAll(".sen-ph img").forEach(function (img) {
        img.addEventListener("error", function () { var alt = img.getAttribute("data-alt"); if (alt) { img.removeAttribute("data-alt"); img.src = alt; } else { var ph = img.closest(".ph"); ph.title = tt("senNoPhoto"); ph.innerHTML = ini(m); } });
      });
    }
    // Mientras cargan las secciones de arriba, la sección pedida se mantiene a la vista hasta que la persona mueva la pantalla
    function goSec() { if (!el || !S || !S.go) return; var g = el.querySelector("#" + S.go); if (g) (g.closest(".sen-sec") || g).scrollIntoView({ block: "start" }); }
    function refreshList() { var b = el && el.querySelector("#senList"); if (b) b.innerHTML = listHtml(); }
    function load() {
      if (!VOTES_TERMS[S.term] || !window.BateySupabase || !BateySupabase.memberVotes) { if (VOTES_TERMS[S.term]) S.err = true; return; }
      var my = S, t = +S.term;
      BateySupabase.memberVotes(S.name, S.ch, t + "-01-01", (t + 4) + "-01-01").then(function (rows) {
        if (S !== my) return;
        // Quien llegó al escaño a mitad del cuatrienio (p. ej., por elección especial) no figura en las
        // votaciones de antes: se omiten las que tienen votos individuales leídos pero ninguno suyo,
        // anteriores a su primera votación registrada.
        var first = rows.filter(function (r) { return r.vote; }).map(function (r) { return r.date; }).sort()[0];
        // (y también las sin votos leídos de esas mismas fechas o antes: aún no ocupaba el escaño).
        var cut = first ? rows.filter(function (r) { return r.date < first && !r.vote && r.nind > 0; }).map(function (r) { return r.date; }).sort().pop() : null;
        if (cut) { my.since = first; rows = rows.filter(function (r) { return r.date > cut; }); }
        my.rows = rows; render();
      }, function () { if (S !== my) return; my.err = true; render(); });
      // Leyes de su autoría: se dibuja solo su sección (no se pierde lo escrito en el buscador de votaciones)
      var jump = function () { var j = el && el.querySelector(".sen-jump"); if (j && S === my) { j.innerHTML = jumpHtml(); goSec(); } };
      var au = function () { var b = el && el.querySelector("#senAu"); if (b && S === my) b.innerHTML = auHtml(); jump(); };
      if (BateySupabase.authored) BateySupabase.authored(S.name).then(function (L) { my.au = L; au(); }, function () { my.auErr = true; au(); });
      var fl = function () { var b = el && el.querySelector("#senFl"); if (b && S === my) b.innerHTML = flHtml(); jump(); };
      if ((S.ch === "senate" || S.ch === "house") && BateySupabase.filed) BateySupabase.filed(S.name, null, S.ch).then(function (L) { my.fl = L; fl(); }, function () { my.flErr = true; fl(); });
    }
    // La ley que salió de la medida: abre su PDF oficial en el visor (o su ficha en SUTRA si aún no hay copia)
    function openLaw(b) {
      if (b.getAttribute("aria-busy") === "true" || !window.BateySupabase) return;
      b.setAttribute("aria-busy", "true");
      BateySupabase.gov().then(function (G) {
        b.removeAttribute("aria-busy");
        var l = G.laws.filter(function (x) { return x.law === b.dataset.senlaw; })[0];
        if (l && l.pdf) { if (!l.pdf.measure && l.id) l.pdf.measure = { id: l.id, code: l.code, law_number: l.law }; window.BorinquenDocs.open(l.pdf); }
        else if (l && l.ficha) window.open(l.ficha, "_blank", "noopener");
      }, function () { b.removeAttribute("aria-busy"); });
    }
    // Visor de la foto: ocupa la pantalla sobre la ficha. Se agrega una entrada al historial para que
    // «atrás» (o el gesto del teléfono) lo cierre sin salir de la ficha.
    var lb = null;
    function lbOpen(btn) {
      var img = btn.querySelector("img"), m = S && find(S.term, S.name, S.ch); if (!img || !m || lb) return;
      var pf = fotoOf(m, S.ch);
      lb = document.createElement("div"); lb.className = "sen-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", m.name);
      lb.innerHTML = '<button type="button" class="btn sm sen-lbx" data-senlbx>' + esc(tt("senPhClose")) + ' &times;</button><img src="' + esc(img.currentSrc || img.src) + '" alt="' + esc(m.name) + '">' +
        '<p><b>' + esc(m.name) + '</b>' + (pf && pf.f.u ? fuPh(pf.ch === "house" ? "fotos-camara" : "fotos-senado", pf.f.u, esc(phSrc(pf))) : '') + (pf && !pf.own ? '<span>' + esc(tt("senPhLatest", { b: tt(pf.ch === "house" ? "senPhH" : "senPhS"), t: termLbl(pf.t) })) + '</span>' : '') + '</p>';
      lb.addEventListener("click", function (e) { if (e.target.closest("img, p") && !e.target.closest("[data-senlbx]")) return; lbClose(true); });
      el.appendChild(lb); lb.querySelector("[data-senlbx]").focus({ preventScroll: true });
      try { history.pushState({ sen: 1, senph: 1 }, "", location.href); } catch (x) {}
    }
    function lbClose(user) {
      if (!lb) return;
      lb.remove(); lb = null;
      var b = el && el.querySelector("[data-senph]"); if (b) b.focus({ preventScroll: true });
      if (user && history.state && history.state.senph) history.back();
    }
    window.addEventListener("popstate", function () { if (lb && !(history.state && history.state.senph)) lbClose(false); });
    function ensureEl() {
      if (el) return;
      el = document.createElement("div"); el.className = "sen"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "senT"); el.hidden = true;
      document.body.appendChild(el);
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (ev) { el.addEventListener(ev, function () { if (S) S.go = null; }, { passive: true }); });
      el.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        if (t.closest(".sen-lb")) return;
        if (t.closest("[data-senx]")) { close(true); return; }
        var pb = t.closest("[data-senph]"); if (pb) { lbOpen(pb); return; }
        var o = t.closest("[data-sen]"); if (o) { open(o.dataset.sent || S.term, o.dataset.sen, false, o.dataset.sench || S.ch); return; }
        var v = t.closest("[data-senv]"); if (v) { S.v = v.dataset.senv === S.v ? "all" : v.dataset.senv; S.n = PAGE; el.querySelectorAll("[data-senv]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.senv === S.v)); }); refreshList(); return; }
        if (t.closest("[data-senmore]")) { S.n += PAGE; refreshList(); return; }
        var jp = t.closest("[data-senjump]"); if (jp) { var sec = el.querySelector("#" + jp.dataset.senjump); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
        if (t.closest("[data-senflmore]")) { S.fn += PAGE; var fb = el.querySelector("#senFlL"); if (fb) fb.innerHTML = flListHtml(); return; }
        if (t.closest("[data-senaumore]")) { S.an += PAGE; var ab = el.querySelector("#senAu"); if (ab) ab.innerHTML = auHtml(); return; }
        var lw = t.closest("[data-senlaw]"); if (lw) { openLaw(lw); return; }
        var ti = t.closest(".sen-l .t"); if (ti) ti.classList.toggle("open");
      });
      el.addEventListener("input", function (e) {
        if (e.target.id === "senQ") { S.q = e.target.value; S.n = PAGE; refreshList(); }
        if (e.target.id === "senFlQ") { S.fq = e.target.value; S.fn = 10; var fb = el.querySelector("#senFlL"); if (fb) fb.innerHTML = flListHtml(); }
      });
      el.addEventListener("change", function (e) {
        if (e.target.id === "senDiv") { S.div = e.target.checked; S.n = PAGE; refreshList(); }
        if (e.target.id === "senFlK" || e.target.id === "senFlS") { S[e.target.id === "senFlK" ? "fk" : "fs"] = e.target.value; S.fn = 10; var fb = el.querySelector("#senFlL"); if (fb) fb.innerHTML = flListHtml(); }
      });
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (lb) { e.preventDefault(); lbClose(true); return; }
        if (!document.querySelector(".docv:not([hidden])")) { e.preventDefault(); close(true); }
      });
    }
    // Abre la pantalla; fromHash = viene de la dirección (no se vuelve a escribir en el historial);
    // sec = sección donde abrirla (senV, senAuSec, senFlSec), p. ej. desde un total de la búsqueda;
    // fq = texto para filtrar «Medidas presentadas» (p. ej. el número de una medida)
    function open(term, name, fromHash, ch, sec, fq) {
      ch = chOf(ch);
      var m = find(term, name, ch); if (!m) return false;
      ensureEl();
      var wasOpen = !!S;
      S = { ch: ch, term: String(term), name: m.name, rows: null, err: false, q: "", v: "all", div: false, n: PAGE, au: null, auErr: false, an: 10, since: null, fl: null, flErr: false, fn: 10, fq: "", fk: "all", fs: "all" };
      if (!fromHash) { var h = hashOf(S.term, m, ch); try { if (wasOpen) history.replaceState({ sen: 1 }, "", h); else history.pushState({ sen: 1 }, "", h); } catch (x) {} }
      el.hidden = false; document.documentElement.classList.add("sen-lock");
      S.go = sec || null; if (fq) S.fq = fq;
      render(); load();
      var sb = el.querySelector(".sen-b"); if (sb) sb.scrollTop = 0;
      goSec();
      var bk = el.querySelector("[data-senx]"); if (bk) bk.focus({ preventScroll: true });
      if (!wasOpen) FX.open(el);
      return true;
    }
    function close(user) {
      if (!el || el.hidden) return;
      var back = S && { term: S.term, name: S.name, ch: S.ch };
      if (lb) { lb.remove(); lb = null; }
      FX.close(el);
      el.hidden = true; el.innerHTML = ""; S = null; document.documentElement.classList.remove("sen-lock");
      if (!user || !/^#gobierno\/(senado|camara)\//.test(location.hash)) return;
      if (history.state && history.state.sen) { history.back(); return; }
      // Sin pantalla anterior en la app (enlace directo o la página se recargó): vuelve al Senado o
      // a la Cámara, con el legislador escogido, en vez de a la página principal
      try { history.replaceState(null, "", "#gobierno"); } catch (x) {}
      if (!HX && back && back.term === ELEC.term) toChamber(back.ch, back.name);
    }
    function toChamber(ch, name) {
      var k = CH[chOf(ch)].hx, m = find(ELEC.term, name, ch), fr = document.querySelector('.hxbtn[data-hx="' + k + '"]');
      openHx(k, fr, { noAnim: true });
      if (HX && m) { var k = hxItemIndex(m); if (k >= 0) hxSelect({ t: "m", k: k }); }
    }
    function fromHash() {
      var mm = /^#gobierno\/(senado|camara)\/(\d{4})\/([^/]+)$/.exec(location.hash);
      if (mm) { var ch = mm[1] === "camara" ? "house" : "senate", nm = decodeURIComponent(mm[3]); if (!S || S.ch !== ch || S.term !== mm[2] || slug(S.name) !== slug(nm)) open(mm[2], nm, true, ch); return true; }
      if (S) close(false);
      return false;
    }
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(render, 0); });
    window.addEventListener("hashchange", fromHash);
    // Nombres de senadores y representantes en el resto de la página (mapa, listas, liderato): abren esta pantalla
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-sen]"); if (!b || b.closest(".sen")) return;
      if (open(b.dataset.sent || "2025", b.dataset.sen, false, b.dataset.sench)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    return { open: open, close: close, fromHash: fromHash, isOpen: function () { return !!S; } };
  })();
