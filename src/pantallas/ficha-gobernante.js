  // Pantalla propia de cada gobernante (#gobierno/gobernacion/<año de inicio>/<nombre>): ficha con la
  // foto (La Fortaleza para quien gobierna hoy; perfil en nga.org para los exgobernantes), cargo,
  // periodo, contacto de la oficina y lo que firmó: órdenes ejecutivas (registro del Departamento de
  // Estado), leyes y vetos (SUTRA; por ahora solo del cuatrienio 2025–2029). Mismo diseño que la ficha
  // de cada legislador (clases .sen-*). Datos: scripts/gobernantes_perfiles.py.
  var GOVF = (function () {
    Object.assign(UI.es, { gfEyebrow: "Gobernación · {t}", gfFunc: "Dirige la Rama Ejecutiva. Hace cumplir las leyes; nombra a los secretarios, jueces y otros funcionarios (muchos con el consentimiento del Senado); aprueba o veta los proyectos que aprueba la Asamblea Legislativa y puede convocarla a sesión extraordinaria; es comandante en jefe de la milicia; puede indultar y conmutar penas; y al empezar cada sesión ordinaria presenta su mensaje sobre la situación del país y el informe de ingresos y gastos propuestos.", gfFuncSrc: "Fuente: Constitución de Puerto Rico, Art. IV", gfRoleM: "Gobernador de Puerto Rico", gfRoleF: "Gobernadora de Puerto Rico", gfRole: "Cargo", gfPeriod: "Periodo", gfNow: "en funciones", gfOther: "Otro periodo",
      gfPhotoF: "Foto: biografía oficial en fortaleza.pr.gov", gfPhotoN: "Foto: perfil del exgobernante en nga.org (Asociación Nacional de Gobernadores)", gfAddr: "Dirección postal", gfCtSrc: "Fuente: fortaleza.pr.gov (Contáctenos), consultado el {d}", gfCtWho: "Oficina de la Gobernación (Servicios al Ciudadano)",
      gfProfF: "Biografía oficial", gfProfN: "Perfil en nga.org",
      gfEOH: "Órdenes ejecutivas", eo_none: "Sin estatus en el registro", gfEOSum: "<b>{n}</b> órdenes ejecutivas firmadas entre el {a} y el {b}, según el registro del Departamento de Estado.", gfEOSum0: "No hay órdenes ejecutivas cargadas de este periodo.", gfStatus: "Estado de cada orden", gfAll: "Todas",
      gfLawH: "Leyes firmadas", gfLawSum: "<b>{n}</b> leyes firmadas del cuatrienio 2025–2029, según SUTRA.", gfVetoH: "Vetos", gfVetoSum: "<b>{n}</b> medidas vetadas del cuatrienio 2025–2029, según SUTRA.", gfVetoSum1: "<b>1</b> medida vetada del cuatrienio 2025–2029, según SUTRA.", gfVetoNote: "Fuente: el evento de veto en la ficha de cada medida en SUTRA (medidas que presentó un senador o un representante). El veto expreso trae su PDF oficial; el veto de bolsillo (la medida no se firmó a tiempo) no tiene documento.", gfVetoNoPdf: "Sin documento", gfVetoFut: "SUTRA publica esta fecha, que aún no llega: se muestra tal cual la fuente.", gfNotLoaded: "Las leyes firmadas y los vetos de este periodo aún no están cargados. Se añadirán con su fuente oficial (SUTRA), nunca sin ella.",
      gfApH: "Nombramientos", gfApSum: "<b>{n}</b> nombramientos enviados a la Asamblea Legislativa en el cuatrienio 2025–2029, según SUTRA.", gfApQ: "Buscar por nombre, cargo o número", gfApNote: "Fuente: la ficha de cada nombramiento en SUTRA (Oficina de Servicios Legislativos). El estado sale del último evento decisivo del trámite (confirmado, rechazado, retirado o expirado), tal como lo escribe SUTRA; si no hay ninguno, está en trámite. Nombre y cargo salen del título oficial; si el título no los separa, se muestra completo.", gfApFiled: "Nominado el {d}", gfApLast: "Último trámite: {e}, {d}", gfApVote: "{c}: a favor {y}, en contra {n}, abstenidos {a}, ausentes {x}", gfApSen: "Senado", gfApHouse: "Cámara", gfApDocs: "Documentos del trámite ({n})", ap_in_process: "En trámite", ap_confirmed: "Confirmado", ap_rejected: "Rechazado", ap_withdrawn: "Retirado", ap_expired: "Expirado",
      gfLawQ: "Buscar ley, medida o título", gfEOQ: "Buscar orden por número o título", gfAuthors: "Autoría de la medida", gfLoading: "Cargando…", gfJump: "Ir a otra sección",
      gfAmendedTag: "Activa · enmendada", gfAmendedBy: "Enmendada por", gfAmends: "Enmienda a", gfRepealedBy: "Derogada por", gfRepeals: "Deroga a", gfRelSrc: "Según el título oficial de cada orden en el registro del Departamento de Estado" });
    Object.assign(UI.en, { gfEyebrow: "Governorship · {t}", gfFunc: "Heads the Executive Branch. Enforces the laws; appoints cabinet secretaries, judges and other officials (many with the consent of the Senate); signs or vetoes the bills passed by the Legislative Assembly and may call it into special session; is commander-in-chief of the militia; may grant pardons and commute sentences; and at the start of each regular session delivers a message on the state of the country and a report on proposed revenues and spending.", gfFuncSrc: "Source: Constitution of Puerto Rico, Art. IV", gfRoleM: "Governor of Puerto Rico", gfRoleF: "Governor of Puerto Rico", gfRole: "Office", gfPeriod: "Term", gfNow: "in office", gfOther: "Other term",
      gfPhotoF: "Photo: official biography at fortaleza.pr.gov", gfPhotoN: "Photo: former governor's profile at nga.org (National Governors Association)", gfAddr: "Mailing address", gfCtSrc: "Source: fortaleza.pr.gov (Contáctenos), checked {d}", gfCtWho: "Governor's Office (Citizen Services)",
      gfProfF: "Official biography", gfProfN: "Profile at nga.org",
      gfEOH: "Executive orders", eo_none: "No status in the registry", gfEOSum: "<b>{n}</b> executive orders signed between {a} and {b}, according to the Department of State registry.", gfEOSum0: "No executive orders are loaded for this term.", gfStatus: "Status of each order", gfAll: "All",
      gfLawH: "Signed laws", gfLawSum: "<b>{n}</b> laws signed in the 2025–2029 term, according to SUTRA.", gfVetoH: "Vetoes", gfVetoSum: "<b>{n}</b> measures vetoed in the 2025–2029 term, according to SUTRA.", gfVetoSum1: "<b>1</b> measure vetoed in the 2025–2029 term, according to SUTRA.", gfVetoNote: "Source: the veto event on each measure's page in SUTRA (measures filed by a senator or a representative). An express veto comes with its official PDF; a pocket veto (the measure was not signed in time) has no document.", gfVetoNoPdf: "No document", gfVetoFut: "SUTRA lists this date, which has not arrived yet: shown exactly as in the source.", gfNotLoaded: "Signed laws and vetoes for this term are not loaded yet. They will be added with their official source (SUTRA), never without it.",
      gfApH: "Appointments", gfApSum: "<b>{n}</b> appointments sent to the Legislative Assembly in the 2025–2029 term, according to SUTRA.", gfApQ: "Search by name, office or number", gfApNote: "Source: each appointment's page in SUTRA (Office of Legislative Services). The status comes from the last decisive event of the process (confirmed, rejected, withdrawn or expired), exactly as SUTRA writes it; if there is none, it is in process. Name and office come from the official title; if the title does not separate them, it is shown in full.", gfApFiled: "Nominated on {d}", gfApLast: "Latest step: {e}, {d}", gfApVote: "{c}: yes {y}, no {n}, abstained {a}, absent {x}", gfApSen: "Senate", gfApHouse: "House", gfApDocs: "Process documents ({n})", ap_in_process: "In process", ap_confirmed: "Confirmed", ap_rejected: "Rejected", ap_withdrawn: "Withdrawn", ap_expired: "Expired",
      gfLawQ: "Search law, bill or title", gfEOQ: "Search order by number or title", gfAuthors: "Bill authorship", gfLoading: "Loading…", gfJump: "Go to another section",
      gfAmendedTag: "In force · amended", gfAmendedBy: "Amended by", gfAmends: "Amends", gfRepealedBy: "Repealed by", gfRepeals: "Repeals", gfRelSrc: "According to each order's official title in the Department of State registry" });
    // Gobernadoras (así las titula su biografía oficial o su perfil); el resto, «Gobernador»
    var FEM = { calderon: true, vazquez: true, gonzalez: true };
    // Leyes y vetos cargados en la base: solo los del cuatrienio 2025–2029
    var LAWS = { gonzalez: true };
    var PAGE = 25, el = null, S = null, lb = null;
    // ov = la ficha encima de la página; IN = la misma ficha dentro de la pestaña Gobernación (pedido del dueño, 25 dic. 2026:
    // todo lo de la gobernadora a la vista sin entrar a su ficha). Las dos usan el mismo S y el; mientras la de encima
    // está abierta, la de la pestaña espera guardada en IN y vuelve al cerrarla.
    var ov = null, IN = null;
    function inl() { return !!IN && el === IN.el; }
    function fresh(g, q) { return { id: g.id, laws: !!LAWS[g.id], eo: null, eoErr: false, eq: "", en: PAGE, st: "all", lw: null, lwErr: false, lq: "", ln: PAGE, q: q || "", links: null, ap: null, apErr: false, aq: "", an: PAGE, ast: "all" }; }
    var ST = ["active", "amended", "repealed", "none"]; // «none»: el registro de Estado no le pone estatus
    function N(n) { return n.toLocaleString("es-PR"); }
    function slug(n) { return fold(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function person(g) { return g.name.replace(/\s*\(.*?\)\s*$/, ""); }
    function hashOf(g) { return "#gobierno/gobernacion/" + g.start.slice(0, 4) + "/" + slug(person(g)); }
    function has(g) { return !!g && EO_GOVS.indexOf(g.id) >= 0; }
    function find(year, name) { var s = slug(name); return D.governors.filter(function (g) { return has(g) && g.start.slice(0, 4) === String(year) && slug(person(g)) === s; })[0] || null; }
    function period(g) { return fmtDate(g.start) + tt("rangeTo") + (g.end ? fmtDate(g.end) : tt("present")); }
    function termLbl(g) { return g.start.slice(0, 4) + "–" + (g.end ? g.end.slice(0, 4) : tt("present")); }
    function ini(g) { return '<span class="ini" style="background:' + pcol(g.party) + '">' + esc(person(g).split(/\s+/).filter(function (w) { return /^[A-ZÁÉÍÓÚÑ]/.test(w); }).slice(0, 2).map(function (w) { return w[0]; }).join("")) + '</span>'; }
    function photoSrc(g) { return g.foto && /fortaleza\.pr\.gov/.test(g.foto.p || "") ? tt("gfPhotoF") : tt("gfPhotoN"); }
    function photo(g) {
      var f = g.foto, nm = person(g);
      if (!f) return '<figure class="sen-ph"><div class="ph">' + ini(g) + '</div></figure>';
      var r2 = BateySupabase.config.docs + "/" + f.r.split("/").map(encodeURIComponent).join("/");
      return '<figure class="sen-ph"><div class="ph"><button type="button" class="sen-phb" data-gfph aria-label="' + esc(tt("senPhZoom") + ": " + nm) + '"><img src="' + esc(r2) + '" data-alt="' + esc(f.u) + '" alt="' + esc(nm) + '" title="' + esc(photoSrc(g)) + '" loading="lazy" decoding="async"></button></div></figure>';
    }
    function card(g) {
      var es = lang === "es", s = '<section class="sen-card">' + photo(g) + '<div><h2 id="gfT">' + esc(person(g)) + '</h2><p class="sen-pty"><i class="sw" style="background:' + pcol(g.party) + '"></i>' + esc(pname(g.party)) + '</p></div><dl class="hxdl">';
      s += '<dt>' + esc(tt("gfRole")) + '</dt><dd>' + esc(tt(FEM[g.id] ? "gfRoleF" : "gfRoleM")) + (g.end ? '' : ' <small>(' + esc(tt("gfNow")) + ')</small>') + '</dd>';
      s += '<dt>' + esc(tt("gfPeriod")) + '</dt><dd>' + esc(period(g)) + '</dd>';
      // El mismo gobernante en otro periodo (p. ej., Pedro Pierluisi en 2019 y 2021–2025)
      var other = D.governors.filter(function (o) { return o !== g && has(o) && slug(person(o)) === slug(person(g)); });
      if (other.length) s += '<dt>' + esc(tt("gfOther")) + '</dt><dd class="sen-terms">' + other.map(function (o) { return '<button type="button" class="lnk" data-gfgo="' + esc(o.id) + '">' + esc(period(o)) + '</button>'; }).join(" · ") + '</dd>';
      // Contacto de la oficina, tal como lo publica La Fortaleza (solo para quien gobierna hoy)
      var ct = g.contacto;
      if (ct && !g.end) {
        s += '<dt>' + esc(tt("senTel")) + '</dt><dd class="sen-ct">' + ct.tel.map(function (t) { return '<a href="tel:+1' + t.n.replace(/\D/g, "") + '">' + esc(t.n) + '</a>'; }).join('<br>') + ' <small>' + esc(tt("gfCtWho")) + '</small></dd>';
        if (ct.mail && ct.mail.length) s += '<dt>' + esc(tt("senMail")) + '</dt><dd class="sen-ct">' + ct.mail.map(function (c) { return '<a href="mailto:' + esc(c) + '">' + esc(c) + '</a>'; }).join('<br>') + '</dd>';
        if (ct.dir) s += '<dt>' + esc(tt("gfAddr")) + '</dt><dd>' + esc(ct.dir) + '</dd>';
        s += '<dt></dt><dd><small>' + fuA(ct.u, esc(tt("gfCtSrc", { d: fmtDate(ct.d) }))) + '</small></dd>';
      }
      s += '</dl>';
      if (g.url) s += '<p class="hxact"><a class="btn sm" href="' + esc(g.url) + '" target="_blank" rel="noopener">' + esc(tt(/fortaleza\.pr\.gov/.test(g.url) ? "gfProfF" : "gfProfN")) + ' &#8599;</a></p>';
      return s + '</section>';
    }
    // --- Órdenes ejecutivas: resumen por estado al lado de la lista (como el resumen de votos) ---
    function eoFiltered() {
      var q = fold(S.eq.trim()), k = BateySupabase.eoKey(S.eq);
      // Un número exacto (p. ej., desde el enlace de otra orden) muestra solo esa orden
      if (k && S.eo.some(function (x) { return BateySupabase.eoKey(x.number) === k; })) return S.eo.filter(function (x) { return BateySupabase.eoKey(x.number) === k; });
      return S.eo.filter(function (x) { return (S.st === "all" || (x.status || "none") === S.st) && (!q || fold(x.number + " " + x.title).indexOf(q) >= 0); });
    }
    // El título oficial repite «Orden ejecutiva de la gobernadora… Hon. …,»; en la ficha del gobernante
    // se muestra solo el propósito. El título completo se guarda tal cual, sale al pasar el puntero y se busca entero.
    function eoShort(t, names) {
      var re = /^\s*(?:(?:orden|order)\s+(?:e,?jecut\S*|administrativa)|oe|executive\s+orde[nr])(?:\s+(?:issued\s+by|of))?(?:\s+(?:de\s+la|del|the)\s+(?:gob\S*|gov\S*)(?:\s+interin[oa])?)?(?:\s+(?:del\s+gobierno\s+de\s+puerto\s+rico|del\s+estado\s+libre\s+a\S*(?:\s+de\s+puerto\s+rico)?|de\s+puerto\s+rico|of\s+puerto\s+rico|of\s+the\s+commonwealth\s+of\s+puerto\s+rico))?(?=[\s,.]|$)/i;
      var m = re.exec(t); if (!m) return t;
      if (/^\s*-/.test(t.slice(m[0].length))) return t;
      var r = t.slice(m[0].length).replace(/^[\s,.]+/, "");
      // El nombre de quien firma («Hon. Nombre Apellido»), hasta la coma o hasta donde empieza el propósito
      var n = /^((?:the\s+)?hon(?:orable)?[.,]?\s*)?([^,]{3,60}?)(?:\s*,\s*|\.?\s+(?=(?:para|a\s+los\s+fines|con\s+el\s+prop|to|for|in\s+order|issued|amending|[a-z]+ando|[a-z]+iendo)\b))/i.exec(r);
      if (n && (n[1] || names.some(function (w) { return fold(n[2]).indexOf(w) >= 0; }))) r = r.slice(n[0].length);
      r = r.replace(/^[\s,.]+/, "");
      if (r.length < 8) return t;
      return r.charAt(0).toUpperCase() + r.slice(1);
    }
    function eoNames(gid) { var g = govById[gid]; return g ? fold(person(g)).split(/[^a-z]+/).filter(function (w) { return w.length > 3; }).slice(-2) : []; }
    // Órdenes que esta enmienda o deroga, y las que la enmendaron o derogaron (BateySupabase.orderLinks),
    // cada una como enlace a esa orden, aunque sea de otro gobernante
    function eoRel(x, links) {
      var r = links && links[BateySupabase.eoKey(x.number)]; if (!r) return "";
      var s = ["amendedBy", "repealedBy", "amends", "repeals"].filter(function (f) { return r[f].length; }).map(function (f) {
        return '<span>' + esc(tt("gf" + f.charAt(0).toUpperCase() + f.slice(1))) + ' ' + r[f].map(function (o) { return '<button type="button" class="lnk" data-gfeo="' + esc(o.number) + '" data-gfeog="' + esc(o.gov || "") + '">' + esc(o.number) + '</button>'; }).join(", ") + '</span>';
      });
      return s.length ? '<p class="gf-rel" title="' + esc(tt("gfRelSrc")) + '">' + s.join("") + '</p>' : "";
    }
    // Cada cosa de la ficha va como en la lista de Leyes (pedido del dueño, 25 dic. 2026): número y etiqueta arriba,
    // un nombre claro y, debajo, lo que hace; el resto (fecha, documentos, enlaces) solo al abrirla.
    // Todo sale del título oficial, sin inventar nada: el nombre es su primera parte y «lo que hace», el resto.
    // Títulos casi todo en mayúsculas («PARA ENMENDAR LA SECCIÓN 2a…»): en letra normal, como en Inicio
    function suave(t) {
      t = String(t || ""); var L = t.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, ""), U = L.replace(/[^A-ZÁÉÍÓÚÑÜ]/g, "");
      if (L.length < 8 || U.length < L.length * 0.85 || typeof NOV === "undefined" || !NOV.suave) return t;
      return NOV.suave(t.toUpperCase()).replace(/estados unidos(?: de américa)?/gi, function (w) { return w.replace(/\b(estados|unidos|américa)\b/gi, function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }); }).replace(/executive order/gi, "Executive Order");
    }
    var QRE = /["\u201C\u201D\u00AB]([^"\u201C\u201D\u00AB\u00BB]{4,200}?)(?:["\u201C\u201D\u00BB]|''|\u2019\u2019)/;
    var CUT = /\s*(?:;|,?\s+(?=(?:a los fines de|a fin de|con el prop[oó]sito de|con el fin de|[uú]nicamente a los efectos de|para los fines de)\b))\s*/i;
    function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function clean(t) { return t.replace(/;?\s*y,?\s+para otros fines(?: relacionados)?\.?\s*$/i, "").replace(/[;,.\s]+$/, ""); }
    function nameWhat(t, quoted) {
      t = clean(String(t || "").replace(/\s+/g, " ").trim());
      var m = quoted && t.match(QRE), w = t.match(/(?:a los fines de|a fin de|con el prop[oó]sito de|con el fin de)\s+([\s\S]+)$/i);
      if (m) return { name: m[1].replace(/^[\s,.]+|[\s,.]+$/g, ""), what: w ? "Para " + clean(w[1]) + "." : "" };
      var i = t.search(CUT);
      if (i < 15) return { name: clean(t), what: "" };
      var rest = t.slice(i).replace(/^[\s;,]+/, "").replace(/^y\s+/i, "");
      rest = /^(?:a los fines de|a fin de|con el prop[oó]sito de|con el fin de)\s+/i.test(rest) ? "Para " + rest.replace(/^(?:a los fines de|a fin de|con el prop[oó]sito de|con el fin de)\s+/i, "") : cap(rest);
      return { name: clean(t.slice(0, i)), what: clean(rest) + "." };
    }
    function lw(t, head, name, what) { return '<' + t + ' class="lw"><span class="lwh">' + head + '</span>' + (name ? '<span class="lnm">' + name + '</span>' : '') + (what ? '<span class="lt">' + what + '</span>' : '') + '</' + t + '>'; }
    function item(head, name, what, body, attrs) {
      return '<li' + (attrs || '') + '><details><summary>' + lw("span", head, name, what) + '</summary><div class="lbody">' + body + '</div></details></li>';
    }
    // Una sola, ya abierta (para «Lo más reciente», como LEYES.one)
    function single(p) { return '<div class="lawlist gfll gf1">' + lw("div", p[0], p[1], p[2]) + '<div class="lbody">' + p[3] + '</div></div>'; }
    function ilist(rows) { return '<div class="lawlist gfll"><ul class="govl">' + rows + '</ul></div>'; }
    function eoParts(x, gid, links) {
      var nw = nameWhat(suave(eoShort(x.title, eoNames(gid))));
      var tag = x.status ? '<span class="gf-tag gfo-' + x.status + '"><i class="vsw gfst-' + x.status + '"></i>' + esc(x.status === "amended" ? tt("gfAmendedTag") : tt("eo_" + x.status)) + '</span>' : '';
      return ['<b>' + esc(x.number) + '</b>' + tag, esc(nw.name), esc(nw.what), '<small>' + esc(tt("lawsSigned", { d: fmtDate(x.signed) })) + '</small>' + eoRel(x, links) + '<p class="docb">' + eoBtns(x) + '</p>', ' data-gfn="' + esc(x.number) + '"'];
    }
    function eoRow(x, gid, links) { return item.apply(null, eoParts(x, gid, links));
    }
    // Ir a otra orden: si es de este gobernante, se busca en la lista; si no, se abre la ficha de quien la firmó
    function eoGo(num, gov) {
      if (gov && gov !== S.id) { if (open(gov, false, num)) return; }
      S.eq = num; S.st = "all"; S.en = PAGE;
      var q = el.querySelector("#gfEOQ"); if (q) q.value = num;
      el.querySelectorAll("[data-gfst]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      part("gfEOL", eoList());
      var li = el.querySelector('#gfEOL li[data-gfn="' + num + '"]') || el.querySelector("#gfEOQ");
      if (li && li.querySelector("details")) li.querySelector("details").open = true;
      if (li) { li.scrollIntoView({ behavior: "smooth", block: "center" }); li.classList.add("gf-hit"); setTimeout(function () { li.classList.remove("gf-hit"); }, 1600); }
    }
    function eoList() {
      var L = eoFiltered(), shown = L.slice(0, S.en);
      var s = '<p class="note" aria-live="polite">' + esc(tt("senShown", { s: N(shown.length), n: N(L.length) })) + (S.st !== "all" ? ' · ' + esc(tt("eo_" + S.st)) + ' · <button type="button" class="lnk" data-gfst="all">' + esc(tt("senClear")) + '</button>' : '') + '</p>';
      s += shown.length ? ilist(shown.map(function (x) { return eoRow(x, S.id, S.links); }).join("")) : '<p class="note">' + esc(tt(S.eo.length ? "govNoneEO" : "govEOEmpty")) + '</p>';
      if (L.length > S.en) s += '<button type="button" class="btn sen-more" data-gfmore="eo">' + esc(tt("senMore", { n: Math.min(PAGE, L.length - S.en) })) + '</button>';
      return s;
    }
    function jumpHtml() {
      if (!S.laws) return "";
      var b = function (id, k, n) { return '<button type="button" data-gfjump="' + id + '"><span>' + esc(tt(k)) + '</span>' + (n != null ? '<b>' + N(n) + '</b>' : '') + '</button>'; };
      return '<nav class="sen-jump" aria-label="' + esc(tt("gfJump")) + '">' + b("gfLawSec", "gfLawH", S.lw ? S.lw.laws.length : null) + b("gfVetoSec", "gfVetoH", S.lw ? S.lw.vetoes.length : null) + b("gfApSec", "gfApH", S.ap ? S.ap.length : null) + '</nav>';
    }
    function eoHtml() {
      if (S.eoErr) return '<p class="note">' + esc(tt("govFail")) + '</p>';
      if (!S.eo) return '<p class="note">' + esc(tt("gfLoading")) + '</p>';
      if (!S.eo.length) return '<p class="note">' + esc(tt("gfEOSum0")) + '</p>' + jumpHtml();
      var c = {}, d = S.eo.map(function (x) { return x.signed; }).filter(Boolean).sort();
      S.eo.forEach(function (x) { var k = x.status || "none"; c[k] = (c[k] || 0) + 1; });
      var keys = ST.filter(function (k) { return c[k]; });
      // En la pestaña Gobernación (pedido del dueño, 25 dic. 2026) no van el título ni el párrafo de la fuente: la fuente queda en el ⓘ del total
      var sum = tt("gfEOSum", { n: N(S.eo.length), a: fmtDate(d[0]), b: fmtDate(d[d.length - 1]) }), EOU = "https://www.estado.pr.gov/ordenes-ejecutivas", ei = citaId(EOU);
      var s = '<div class="sen-vw"><aside class="sen-sum"><p class="sen-big"><b>' + N(S.eo.length) + '</b> ' + esc(tt("gfEOH").toLowerCase()) + (inl() ? ' ' + srcIa('data-fubox="" data-fucita="' + ei + '" data-fuhl="' + ei + '" data-fuu="' + esc(EOU) + '"', sum.replace(/<\/?b>/g, "")) : '') + '</p>';
      s += '<ul class="sen-lg gf-st" aria-label="' + esc(tt("gfStatus")) + '">' + keys.map(function (k) { return '<li><button type="button" data-gfst="' + k + '" aria-pressed="' + (S.st === k) + '"><i class="vsw gfst-' + k + '"></i><span>' + esc(tt("eo_" + k)) + '</span><b>' + N(c[k]) + '</b></button></li>'; }).join("") + '</ul>';
      if (!inl()) s += '<p class="note">' + tt("gfEOSum", { n: N(S.eo.length), a: esc(fmtDate(d[0])), b: esc(fmtDate(d[d.length - 1])) }) + ' <a href="' + EOU + '" target="_blank" rel="noopener">' + esc(tt("govEOSrc")) + ' &#8599;</a></p>';
      s += jumpHtml() + '</aside><div class="sen-main"><div class="sen-f"><input class="search" type="search" id="gfEOQ" placeholder="' + esc(tt("gfEOQ")) + '" aria-label="' + esc(tt("gfEOQ")) + '" value="' + esc(S.eq) + '"></div>';
      return s + '<div id="gfEOL" class="sen-sec">' + eoList() + '</div></div></div>';
    }
    // --- Leyes firmadas y vetos (solo donde están cargados) ---
    function lawList() {
      var q = fold(S.lq.trim()), L = S.lw.laws.filter(function (l) { return !q || fold(l.law + " " + l.code + " " + l.title).indexOf(q) >= 0; }), shown = L.slice(0, S.ln);
      var s = '<p class="note" aria-live="polite">' + esc(tt("senShown", { s: N(shown.length), n: N(L.length) })) + '</p>';
      s += shown.length ? ilist(shown.map(function (l) {
        var L2 = window.LEYN, nm = L2 && L2.name(l), nw = nm ? { name: nm.name, what: nm.what || "" } : nameWhat(l.title, true);
        return item('<b>' + esc(tt("govLaw", { n: l.law })) + '</b>' + (L2 ? L2.tags(l) : ''), esc(nw.name), esc(nw.what),
          '<small>' + esc(tt("lawsSigned", { d: fmtDate(l.signed) })) + ' · ' + esc(l.code) + '</small><p class="docb">' + lawBtns(l) + '</p><details class="gf-au"><summary>' + esc(tt("gfAuthors")) + '</summary>' + AUT.slot(l.code) + '</details>');
      }).join("")) : '<p class="note">' + esc(tt("govNone")) + '</p>';
      if (L.length > S.ln) s += '<button type="button" class="btn sen-more" data-gfmore="law">' + esc(tt("senMore", { n: Math.min(PAGE, L.length - S.ln) })) + '</button>';
      return s;
    }
    function lawHtml() {
      if (S.lwErr) return '<p class="note">' + esc(tt("govFail")) + '</p>';
      if (!S.lw) return '<p class="note">' + esc(tt("gfLoading")) + '</p>';
      return '<p class="sen-ausum">' + tt("gfLawSum", { n: N(S.lw.laws.length) }) + '</p><div class="sen-f"><input class="search" type="search" id="gfLawQ" placeholder="' + esc(tt("gfLawQ")) + '" aria-label="' + esc(tt("gfLawQ")) + '" value="' + esc(S.lq) + '"></div><div id="gfLawL" class="sen-sec">' + lawList() + '</div><p class="note">' + esc(tt("govLawsNote")) + '</p>';
    }
    function vetoHtml() {
      if (S.lwErr) return '<p class="note">' + esc(tt("govFail")) + '</p>';
      if (!S.lw) return '<p class="note">' + esc(tt("gfLoading")) + '</p>';
      var es = lang === "es";
      return '<p class="sen-ausum">' + tt(S.lw.vetoes.length === 1 ? "gfVetoSum1" : "gfVetoSum", { n: N(S.lw.vetoes.length) }) + '</p>' + ilist(S.lw.vetoes.map(function (v) {
        var d = v.pdf, k = d ? DOCV.push(d) - 1 : -1, nw = nameWhat(suave(v.title || ""), true);
        return item('<b>' + esc(v.code || "") + '</b>' + (v.kind ? '<span class="gf-tag gfv"><i class="vsw gfst-repealed"></i>' + esc(v.kind) + '</span>' : ''), esc(nw.name), esc(nw.what),
          '<small>' + esc(fmtDate(v.date)) + (v.date > BateySupabase.hoyPR() ? ' · ' + esc(tt("gfVetoFut")) : '') + '</small>' +
          '<p class="docb">' + (d ? '<button type="button" class="btn sm" data-docv="' + k + '">' + esc(tt("docView")) + '</button><a class="btn sm" href="' + esc(docDl(d)) + '" download="' + esc(d.file) + '">' + esc(tt("docDl")) + '</a>' : '<small class="note">' + esc(tt("gfVetoNoPdf")) + '</small>') +
          (v.ficha ? fuA(v.ficha, esc(tt("fuSrc")), "").replace("<a ", '<a class="btn sm" ') : '') + '</p>');
      }).join("")) + '<p class="note">' + esc(tt("gfVetoNote")) + '</p>';
    }
    // --- Nombramientos ante la Asamblea Legislativa (SUTRA; solo donde están cargados) ---
    var AP_ST = ["in_process", "confirmed", "rejected", "withdrawn", "expired"];
    function apFiltered() {
      var q = fold(S.aq.trim());
      return S.ap.filter(function (a) { return (S.ast === "all" || a.status === S.ast) && (!q || fold(a.code + " " + a.title).indexOf(q) >= 0); });
    }
    function apVote(c, v) { return v ? '<p class="gf-apv">' + esc(tt("gfApVote", { c: tt(c), y: N(v.y), n: N(v.n), a: N(v.a), x: N(v.x) })) + ' · ' + esc(fmtDate(v.date)) + '</p>' : ''; }
    function apParts(a) {
      var nw = a.nominee ? { name: a.nominee, what: a.position || "" } : nameWhat(a.title);
      var docs = a.docs.length ? '<details class="gf-au"><summary>' + esc(tt("gfApDocs", { n: N(a.docs.length) })) + '</summary><ul class="sen-l">' + a.docs.map(function (d) {
        var k = DOCV.push(d) - 1;
        return '<li><span class="m">' + esc(fmtDate(d.date)) + '</span><span></span><p class="t">' + esc(d.title_es) + '</p><p class="docb"><button type="button" class="btn sm" data-docv="' + k + '">' + esc(tt("docView")) + '</button><a class="btn sm" href="' + esc(docDl(d)) + '" download="' + esc(d.file) + '">' + esc(tt("docDl")) + '</a></p></li>';
      }).join("") + '</ul></details>' : '';
      return ['<b>' + esc(a.code) + '</b><span class="gf-tag"><i class="vsw gfap-' + a.status + '"></i>' + esc(tt("ap_" + a.status)) + '</span>', esc(nw.name), esc(nw.what),
        '<small>' + esc(tt("gfApFiled", { d: fmtDate(a.filed) })) + (a.last ? ' · ' + esc(tt("gfApLast", { e: a.last.ev, d: fmtDate(a.last.date) })) : '') + '</small>' +
        apVote("gfApSen", a.senate) + apVote("gfApHouse", a.house) +
        '<p class="docb">' + (a.ficha ? fuA(a.ficha, esc(tt("fuSrc")), "").replace("<a ", '<a class="btn sm" ') : '') + '</p>' + docs];
    }
    function apRow(a) { return item.apply(null, apParts(a)); }
    function apList() {
      var L = apFiltered(), shown = L.slice(0, S.an);
      var s = '<p class="note" aria-live="polite">' + esc(tt("senShown", { s: N(shown.length), n: N(L.length) })) + (S.ast !== "all" ? ' · ' + esc(tt("ap_" + S.ast)) + ' · <button type="button" class="lnk" data-gfap="all">' + esc(tt("senClear")) + '</button>' : '') + '</p>';
      s += shown.length ? ilist(shown.map(apRow).join("")) : '<p class="note">' + esc(tt("govNone")) + '</p>';
      if (L.length > S.an) s += '<button type="button" class="btn sen-more" data-gfmore="ap">' + esc(tt("senMore", { n: Math.min(PAGE, L.length - S.an) })) + '</button>';
      return s;
    }
    function apHtml() {
      if (S.apErr) return '<p class="note">' + esc(tt("govFail")) + '</p>';
      if (!S.ap) return '<p class="note">' + esc(tt("gfLoading")) + '</p>';
      var c = {}; S.ap.forEach(function (a) { c[a.status] = (c[a.status] || 0) + 1; });
      var keys = AP_ST.filter(function (k) { return c[k]; });
      return '<p class="sen-ausum">' + tt("gfApSum", { n: N(S.ap.length) }) + '</p>' +
        '<ul class="sen-lg gf-st" aria-label="' + esc(tt("gfStatus")) + '">' + keys.map(function (k) { return '<li><button type="button" data-gfap="' + k + '" aria-pressed="' + (S.ast === k) + '"><i class="vsw gfap-' + k + '"></i><span>' + esc(tt("ap_" + k)) + '</span><b>' + N(c[k]) + '</b></button></li>'; }).join("") + '</ul>' +
        '<div class="sen-f"><input class="search" type="search" id="gfApQ" placeholder="' + esc(tt("gfApQ")) + '" aria-label="' + esc(tt("gfApQ")) + '" value="' + esc(S.aq) + '"></div><div id="gfApL" class="sen-sec">' + apList() + '</div><p class="note">' + esc(tt("gfApNote")) + '</p>';
    }
    function render() {
      if (!el || !S) return;
      var g = govById[S.id];
      var h = function (k) { return inl() ? '' : '<h3>' + esc(tt(k)) + '</h3>'; }; // en la pestaña, la cifra escogida ya dice qué es
      var secs = '<section class="sen-sec" id="gfEOSec">' + h("gfEOH") + '<div id="gfEO">' + eoHtml() + '</div></section>' +
        (S.laws ? '<section class="sen-sec" id="gfLawSec">' + h("gfLawH") + '<div id="gfLaw">' + lawHtml() + '</div></section><section class="sen-sec" id="gfVetoSec">' + h("gfVetoH") + '<div id="gfVeto">' + vetoHtml() + '</div></section><section class="sen-sec" id="gfApSec">' + h("gfApH") + '<div id="gfAp">' + apHtml() + '</div></section>'
          : '<section class="sen-sec"><h3>' + esc(tt("gfLawH")) + ' · ' + esc(tt("gfVetoH")) + '</h3><p class="note">' + esc(tt("gfNotLoaded")) + '</p></section>');
      if (inl()) { el.innerHTML = secs; return; }
      el.innerHTML = '<header class="sen-h"><button type="button" class="btn sm" data-gfx>&larr; ' + esc(tt("senBack")) + '</button><p class="eyebrow">' + esc(tt("gfEyebrow", { t: termLbl(g) })) + '</p>' + roleP(tt("gfFunc"), (D.rulesSources || {}).gov, tt("gfFuncSrc")) + '</header>' +
        '<div class="sen-b"><div class="sen-in">' + card(g) + secs + '</div></div>';
      if (lb) el.appendChild(lb);
      el.querySelectorAll(".sen-ph img").forEach(function (img) {
        img.addEventListener("error", function () { var alt = img.getAttribute("data-alt"); if (alt) { img.removeAttribute("data-alt"); img.src = alt; } else { var ph = img.closest(".ph"); ph.innerHTML = ini(g); } });
      });
    }
    function part(id, html) { var b = el && el.querySelector("#" + id); if (b) b.innerHTML = html; }
    function load() {
      var my = S;
      if (!window.BateySupabase) { S.eoErr = true; if (S.laws) S.lwErr = true; return; }
      BateySupabase.orders([S.id]).then(function (E) { if (S !== my) return; my.eo = E; part("gfEO", eoHtml()); if (my.q) eoGo(my.q); }, function () { if (S !== my) return; my.eoErr = true; part("gfEO", eoHtml()); });
      // Los enlaces entre órdenes llegan aparte; si no responden, la lista se queda sin ellos
      if (BateySupabase.orderLinks) BateySupabase.orderLinks().then(function (L) { if (S !== my) return; my.links = L; if (my.eo && el.querySelector("#gfEOL")) part("gfEOL", eoList()); }, function () {});
      if (S.laws) BateySupabase.gov().then(function (G) { if (S !== my) return; my.lw = G; part("gfLaw", lawHtml()); part("gfVeto", vetoHtml()); var j = el.querySelector("#gfEO .sen-jump"); if (j) j.outerHTML = jumpHtml(); },
        function () { if (S !== my) return; my.lwErr = true; part("gfLaw", lawHtml()); part("gfVeto", vetoHtml()); });
      if (S.laws && BateySupabase.appointments) BateySupabase.appointments(S.id).then(function (A) { if (S !== my) return; my.ap = A; part("gfAp", apHtml()); var j = el.querySelector("#gfEO .sen-jump"); if (j) j.outerHTML = jumpHtml(); },
        function () { if (S !== my) return; my.apErr = true; part("gfAp", apHtml()); });
    }
    // Visor de la foto (como en la ficha del legislador): «atrás» lo cierra sin salir de la ficha
    function lbOpen(btn) {
      var img = btn.querySelector("img"), g = S && govById[S.id]; if (!img || !g || lb) return;
      lb = document.createElement("div"); lb.className = "sen-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", person(g));
      lb.innerHTML = '<button type="button" class="btn sm sen-lbx" data-gflbx>' + esc(tt("senPhClose")) + ' &times;</button><img src="' + esc(img.currentSrc || img.src) + '" alt="' + esc(person(g)) + '">' +
        '<p><b>' + esc(person(g)) + '</b>' + fuPh(/nga\.org/.test(g.foto.u || "") ? "fotos-gobernantes-nga" : "fotos-gobernantes-fortaleza", g.foto.p || g.foto.u, esc(photoSrc(g))) + '</p>';
      lb.addEventListener("click", function (e) { if (e.target.closest("img, p") && !e.target.closest("[data-gflbx]")) return; lbClose(true); });
      el.appendChild(lb); lb.querySelector("[data-gflbx]").focus({ preventScroll: true });
      try { history.pushState({ gf: 1, gfph: 1 }, "", location.href); } catch (x) {}
    }
    function lbClose(user) {
      if (!lb) return;
      lb.remove(); lb = null;
      var b = el && el.querySelector("[data-gfph]"); if (b) b.focus({ preventScroll: true });
      if (user && history.state && history.state.gfph) history.back();
    }
    window.addEventListener("popstate", function () { if (lb && !(history.state && history.state.gfph)) lbClose(false); });
    function ensureEl() {
      if (ov) return;
      ov = document.createElement("div"); ov.className = "sen gf"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "gfT"); ov.hidden = true;
      document.body.appendChild(ov);
      bind(ov);
      ov.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (lb) { e.preventDefault(); lbClose(true); return; }
        if (!document.querySelector(".docv:not([hidden])")) { e.preventDefault(); close(true); }
      });
    }
    // Lo que se puede tocar en la ficha (encima o dentro de la pestaña)
    function bind(node) {
      node.addEventListener("click", function (e) {
        var t = e.target.closest ? e.target : null; if (!t || t.closest(".sen-lb")) return;
        if (t.closest("[data-gfx]")) { close(true); return; }
        var pb = t.closest("[data-gfph]"); if (pb) { lbOpen(pb); return; }
        var go = t.closest("[data-gfgo]"); if (go) { open(go.dataset.gfgo); return; }
        var eg = t.closest("[data-gfeo]"); if (eg) { eoGo(eg.dataset.gfeo, eg.dataset.gfeog); return; }
        var st = t.closest("[data-gfst]"); if (st) { S.st = st.dataset.gfst === S.st ? "all" : st.dataset.gfst; S.en = PAGE; el.querySelectorAll("[data-gfst]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.gfst === S.st)); }); part("gfEOL", eoList()); return; }
        var ap = t.closest("[data-gfap]"); if (ap) { S.ast = ap.dataset.gfap === S.ast ? "all" : ap.dataset.gfap; S.an = PAGE; el.querySelectorAll("[data-gfap]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.gfap === S.ast)); }); part("gfApL", apList()); return; }
        var mo = t.closest("[data-gfmore]"); if (mo) { if (mo.dataset.gfmore === "eo") { S.en += PAGE; part("gfEOL", eoList()); } else if (mo.dataset.gfmore === "ap") { S.an += PAGE; part("gfApL", apList()); } else { S.ln += PAGE; part("gfLawL", lawList()); } return; }
        var jp = t.closest("[data-gfjump]"); if (jp) { var sec = el.querySelector("#" + jp.dataset.gfjump); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
        // Conversaciones de una orden o una ley en El Batey: se deja la ficha y se va a esa pestaña
        var bo = t.closest("[data-btorder]"), bl = t.closest("[data-btlaw]");
        if (bo || bl) { close(false); setTab("batey"); if (bo) window.BateyConversaciones.openOrder(+bo.dataset.btorder); else window.BateyConversaciones.openLaw(+bl.dataset.btlaw); return; }
        // Un legislador en la autoría de una ley: su ficha se abre encima; su «Volver» regresa aquí
        var au = t.closest("[data-auleg]"); if (au) { e.stopPropagation(); close(false); SEN.open("2025", au.dataset.name, false, au.dataset.auch); return; }
        var ti = t.closest(".sen-l .t"); if (ti) ti.classList.toggle("open");
      });
      node.addEventListener("toggle", function (e) { if (e.target.open) AUT.fill(e.target); }, true);
      node.addEventListener("input", function (e) {
        if (e.target.id === "gfEOQ") { S.eq = e.target.value; S.en = PAGE; part("gfEOL", eoList()); }
        if (e.target.id === "gfLawQ") { S.lq = e.target.value; S.ln = PAGE; part("gfLawL", lawList()); }
        if (e.target.id === "gfApQ") { S.aq = e.target.value; S.an = PAGE; part("gfApL", apList()); }
      });
    }
    // Abre la ficha; fromHash = viene de la dirección (no se vuelve a escribir en el historial)
    // q = número de una orden a buscar al abrir (enlace desde otra orden: «Volver» regresa a esa ficha)
    function open(id, fromHash, q) {
      var g = govById[id]; if (!has(g)) return false;
      ensureEl();
      var wasOpen = !ov.hidden;
      if (!wasOpen && inl()) IN.S = S;
      el = ov; S = fresh(g, q);
      if (!fromHash) { var h = hashOf(g); try { if (wasOpen && !q) history.replaceState({ gf: 1 }, "", h); else history.pushState({ gf: 1 }, "", h); } catch (x) {} }
      el.hidden = false; document.documentElement.classList.add("sen-lock");
      render(); load();
      var sb = el.querySelector(".sen-b"); if (sb) sb.scrollTop = 0;
      var bk = el.querySelector("[data-gfx]"); if (bk) bk.focus({ preventScroll: true });
      if (!wasOpen) FX.open(el);
      return true;
    }
    function close(user) {
      if (!ov || ov.hidden) return;
      if (lb) { lb.remove(); lb = null; }
      FX.close(ov);
      ov.hidden = true; ov.innerHTML = ""; S = null; el = null;
      if (IN && IN.el.isConnected) { el = IN.el; S = IN.S; render(); load(); }
      if (!document.querySelector(".sen:not(.gf):not([hidden])")) document.documentElement.classList.remove("sen-lock");
      if (!user || !/^#gobierno\/gobernacion\//.test(location.hash)) return;
      if (history.state && history.state.gf) { history.back(); return; }
      // Sin pantalla anterior en la app (enlace directo o la página se recargó): vuelve a Gobierno
      try { history.replaceState(null, "", govHash()); } catch (x) {}
    }
    function fromHash() {
      var mm = /^#gobierno\/gobernacion\/(\d{4})\/([^/]+)$/.exec(location.hash);
      if (mm) { var g = find(mm[1], decodeURIComponent(mm[2])); if (g && (!ov || ov.hidden || !S || S.id !== g.id)) open(g.id, true); return !!g; }
      if (ov && !ov.hidden) close(false);
      return false;
    }
    // La ficha dentro de la pestaña: solo las secciones (órdenes, leyes, vetos y nombramientos); la tarjeta la pone la pestaña
    function mount(box, id) {
      var g = govById[id]; if (!box || !has(g)) return false;
      var over = ov && !ov.hidden, st = IN && IN.S && IN.S.id === g.id && !IN.el.isConnected ? IN.S : fresh(g);
      IN = { el: box, S: st }; bind(box);
      if (over) return true; // se dibuja al cerrar la de encima
      el = box; S = st; render();
      if (!S.eo && !S.eoErr) load(); else if (S.q) eoGo(S.q);
      return true;
    }
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(render, 0); });
    // Los nombres y etiquetas de las leyes (LEYN) llegan después: la lista se vuelve a dibujar con ellos
    document.addEventListener("leyn", function () { if (el && S && S.lw) part("gfLawL", lawList()); });
    window.addEventListener("hashchange", fromHash);
    // Nombre o botón del gobernante en el resto de la página (resumen del cuatrienio): abre esta ficha
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-gov]"); if (!b || b.closest(".gf")) return;
      if (open(b.dataset.gov)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    // Una sola orden o un solo nombramiento, con lo mismo que muestra la ficha, para «Lo más reciente»
    function pick(L, f) { var x = L.filter(f)[0]; if (!x) throw new Error("no está en la base"); return x; }
    function oneOrder(num, gid) {
      return Promise.all([BateySupabase.orders([gid]), BateySupabase.orderLinks().catch(function () { return null; })]).then(function (r) {
        return { html: single(eoParts(pick(r[0], function (x) { return x.number === num; }), gid, r[1])) };
      });
    }
    function oneAppt(ficha, gid) {
      return BateySupabase.appointments(gid).then(function (A) { return { html: single(apParts(pick(A, function (a) { return a.ficha === ficha; }))) }; });
    }
    return { open: open, close: close, fromHash: fromHash, mount: mount, oneOrder: oneOrder, oneAppt: oneAppt };
  })();
