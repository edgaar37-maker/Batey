  // Nombramientos de SUTRA y quién dirige cada entidad del organigrama (decidido por el dueño el 16 dic. 2026:
  // el cambio se ve igual en la ficha, la Lista y el diagrama). Datos: BateySupabase.appointments (el mismo de la
  // ficha del gobernante; si la base no responde, data/fuentes/nombramientos-2025.json).
  // Un nombramiento se ata a su entidad solo si el cargo dice «<cargo de titular> de <nombre exacto de la entidad>»
  // (sin acentos; nunca por parecido); los demás cargos (juntas, fiscales, jueces), si llevan su nombre exacto.
  // Quién dirige: el nombramiento más reciente para dirigirla (en trámite o confirmado; una nominación vieja que
  // SUTRA dejó «en trámite» no cuenta si hay otra posterior) reemplaza al titular guardado en data/data.js cuando es
  // posterior a su fuente más reciente (o, si no tiene fecha, a la revisión de titulares del 10 dic. 2026) y es otra
  // persona. En trámite: «Directora (nominada) · pendiente de confirmación del Senado desde el …»; confirmado: «confirmada por el
  // Senado el …». Siempre con SUTRA como fuente y el titular anterior en la nota («Sustituye a …»).
  // El reemplazo se hace en D.org.nodes (en memoria): la ficha, la Lista, el diagrama y el buscador de la Lista
  // dicen lo mismo; luego se vuelve a dibujar el organigrama.
  var NOMB = (function () {
    Object.assign(UI.es, { nmH: "Nombramientos ({n})", nmPend: "Nominado por la gobernadora", nmPendF: "Nominada por la gobernadora", nmAs: "como {c}",
      nmSince: "en trámite desde el {d}", nmSrc: "Fuente: SUTRA, {c}", nmSt_in_process: "En trámite", nmSt_confirmed: "Confirmado", nmSt_rejected: "Rechazado", nmSt_withdrawn: "Retirado", nmSt_expired: "Expirado",
      nmNote: "Nombramientos enviados por la gobernadora para cargos de esta entidad, según SUTRA (Oficina de Servicios Legislativos). Se atan a la entidad solo cuando el cargo lleva su nombre exacto.",
      nmOtros: "Otros cargos en trámite en el Senado ({n})" });
    Object.assign(UI.en, { nmH: "Appointments ({n})", nmPend: "Nominated by the governor", nmPendF: "Nominated by the governor", nmAs: "as {c}",
      nmSince: "in process since {d}", nmSrc: "Source: SUTRA, {c}", nmSt_in_process: "In process", nmSt_confirmed: "Confirmed", nmSt_rejected: "Rejected", nmSt_withdrawn: "Withdrawn", nmSt_expired: "Expired",
      nmNote: "Appointments the governor sent for offices in this entity, according to SUTRA (Office of Legislative Services). They are tied to the entity only when the office carries its exact name.",
      nmOtros: "Other offices pending in the Senate ({n})" });
    var GOV = "gonzalez", VERIF = "2026-12-10"; // titulares revisados uno a uno (data/fuentes/titulares-entidades.json, «consultado»)
    // Cargo de quien dirige (no miembros, comisionados de un cuerpo colegiado, subsecretarios ni ascensos)
    var ROL = /^(secretari[oa]|director[a]? ejecutiv[oa]|director[a]?|administrador[a]?|presidente ejecutivo|presidenta ejecutiva|presidente|presidenta|procurador[a]?|principal ejecutiv[oa]|contralor[a]?|superintendente|defensor[a]?|inspector[a]? general|jefe|jefa)( interin[oa])? (de la |del |de los |de las |de |para la |para el )?/;
    var ROL_EN = [[/^secretari/, "Secretary"], [/^director[a]? ejecutiv/, "Executive Director"], [/^director/, "Director"], [/^administrador/, "Administrator"], [/^president[ea] ejecutiv/, "Chief Executive"],
      [/^president/, "President"], [/^procurador/, "Ombudsman"], [/^principal ejecutiv/, "Chief Executive"], [/^contralor/, "Comptroller"], [/^superintendente/, "Superintendent"], [/^defensor/, "Advocate"], [/^inspector/, "Inspector General"], [/^jef/, "Head"]];
    var HON = /^(sr|sra|srta|dr|dra|lcdo|lcda|licenciado|licenciada|hon|agr|gen|ing|prof|cpa)\.?\s+/i;
    var names = null;
    function ff(s) { return fold(s || "").replace(/\s+/g, " ").trim(); }
    function entNames() {
      if (names) return names;
      names = D.org.nodes.map(function (n) { return [ff(n.es.replace(/\s*\([^)]*\)\s*$/, "")), n.id]; }).sort(function (a, b) { return b[0].length - a[0].length; });
      return names;
    }
    function clean(s) { s = String(s || "").replace(/,\s*$/, "").trim(); while (HON.test(s)) s = s.replace(HON, ""); return s; }
    function key(s) { return ff(clean(s).replace(/\s*\((interin[oa]|acting)\)\s*/i, " ")); }
    // Entidad del cargo y si es el cargo de quien la dirige
    function tie(a) {
      var c = ff(a.position); if (!c) return null;
      var m = ROL.exec(c), L = entNames(), i;
      if (m) { var rest = c.slice(m[0].length); for (i = 0; i < L.length; i++) if (rest.indexOf(L[i][0]) === 0) return { id: L[i][1], head: true, role: (a.position || "").slice(0, m[1].length) }; }
      for (i = 0; i < L.length; i++) if (c.indexOf(L[i][0]) >= 0) return { id: L[i][1], head: false };
      return null;
    }
    function fem(a) { return /^(sra|srta|dra|lcda|licenciada)\b/i.test(String(a.nominee || "").trim()) || /^(secretaria|directora|administradora|presidenta|procuradora|contralora|defensora|inspectora|jefa)\b/i.test(a.position || ""); }
    function dt(d, l) { var p = d.split("-"), M = UI[l].months; return l === "es" ? (+p[2]) + " de " + M[+p[1] - 1] + " de " + p[0] : M[+p[1] - 1] + " " + (+p[2]) + ", " + p[0]; }
    function headDate(hd) { var f = ""; ((hd && hd.src) || []).forEach(function (s) { if (s.f && /^\d{4}-\d{2}-\d{2}$/.test(s.f) && s.f > f) f = s.f; }); return f || VERIF; }
    // Titular que sale del nombramiento (mismos campos que D.org.nodes[].head)
    function headFrom(x, prev) {
      var a = x.a, conf = a.status === "confirmed", d = conf ? a.status_on : a.filed, f = fem(a), r = ff(x.role), en = "Head";
      ROL_EN.some(function (p) { if (p[0].test(r)) { en = p[1]; return true; } return false; });
      // En trámite, el cargo lleva «(nominada)» para que la Lista y el diagrama no lo presenten como confirmado
      var h = { name: clean(a.nominee), role_es: x.role.charAt(0).toUpperCase() + x.role.slice(1) + (conf ? "" : f ? " (nominada)" : " (nominado)"), role_en: en + (conf ? "" : " (nominee)"), chk: conf ? "src" : "nom", chg: true, nom: a.code,
        since_es: conf ? (f ? "confirmada" : "confirmado") + " por el Senado el " + dt(d, "es") : "pendiente de confirmación del Senado desde el " + dt(d, "es"),
        since_en: conf ? "confirmed by the Senate on " + dt(d, "en") : "pending Senate confirmation since " + dt(d, "en"),
        src: [{ u: a.ficha, t: "SUTRA (nombramiento) (" + d + ")", o: "SUTRA (nombramiento)", k: "oficial", f: d, c: a.code + ": " + (a.title || "") }] };
      if (prev) { h.note_es = "Sustituye a " + clean(prev.name) + "."; h.note_en = "Replaces " + clean(prev.name) + "."; }
      return h;
    }
    var byOrg = null, M = {};
    function load() {
      if (byOrg) return byOrg;
      byOrg = (window.BateySupabase && BateySupabase.appointments ? BateySupabase.appointments(GOV) : Promise.reject()).then(function (A) {
        M = {};
        A.forEach(function (a) { var t = tie(a); if (!t) return; (M[t.id] = M[t.id] || []).push({ a: a, head: t.head, role: t.role }); });
        Object.keys(M).forEach(function (id) { M[id].sort(function (x, y) { return (y.a.filed || "") < (x.a.filed || "") ? -1 : 1; }); });
        apply();
        return M;
      });
      byOrg.catch(function () { byOrg = null; });
      return byOrg;
    }
    // Reemplaza en D.org.nodes al titular guardado cuando el nombramiento más reciente es posterior y de otra persona
    function apply() {
      var N = orgNodes(), cambio = false;
      Object.keys(M).forEach(function (id) {
        var n = N[id], x = M[id].filter(function (y) { return y.head; })[0];
        if (!n || !x || n.head && n.head.nom) return;
        if (x.a.status !== "in_process" && !(x.a.status === "confirmed" && x.a.status_on)) return;
        var d = x.a.status === "confirmed" ? x.a.status_on : x.a.filed;
        if (!d || d <= headDate(n.head) || (n.head && key(n.head.name) === key(x.a.nominee))) return;
        n.head = headFrom(x, n.head); n.head_nf = null; cambio = true;
      });
      if (!cambio) return;
      var o = document.getElementById("orgchart");
      if (o) { o.outerHTML = orgChart(); applyOrgFilter(); }
    }
    function src(a) { return a.ficha ? '<small class="oheadsrc">' + fuA(a.ficha, esc(tt("nmSrc", { c: a.code })), esc(a.title || "")) + '</small>' : ''; }
    function slot(id) { return '<div class="onom" data-nom="' + esc(id) + '"></div>'; }
    function paint(e) {
      var id = e.dataset.nom, n = orgNodes()[id], L = M[id] || [], s = "", hd = n && n.head;
      // La ficha se abrió antes de que llegaran los nombramientos: se vuelve a pintar «Quién dirige»
      var prev = e.previousElementSibling;
      if (hd && hd.nom && prev && prev.getAttribute("data-nomh") !== hd.nom && (prev.classList.contains("ohead") || prev.classList.contains("note"))) {
        var d = document.createElement("div");
        d.className = "ohead"; d.setAttribute("data-nomh", hd.nom);
        d.innerHTML = headName(n, hd) + '<span>' + esc(lang === "es" ? hd.role_es : hd.role_en) + ' · ' + esc(lang === "es" ? hd.since_es : hd.since_en) + '</span>' +
          '<small>' + esc(lang === "es" ? hd.note_es : hd.note_en) + '</small>' + headSrc(hd.src);
        prev.replaceWith(d);
      }
      // Nominación en trámite para dirigirla, si no es ya la que sale como titular
      var x = L.filter(function (y) { return y.head; })[0];
      if (x && x.a.status === "in_process" && !(hd && hd.nom === x.a.code)) {
        var a = x.a;
        s += '<div class="onom-p"><span>' + esc(tt(fem(a) ? "nmPendF" : "nmPend")) + '</span><b>' + esc(clean(a.nominee)) + '</b><span>' + esc(tt("nmAs", { c: a.position })) +
          (a.filed ? ' · ' + esc(tt("nmSince", { d: fmtDate(a.filed) })) : '') + '</span>' + src(a) + '</div>';
      }
      var row = function (y) { var a = y.a; return '<li><b>' + esc(clean(a.nominee)) + '</b> <span>' + esc(a.position || a.title || "") + '</span> <small>' + esc(tt("nmSt_" + a.status)) + (a.filed ? ' · ' + esc(fmtDate(a.filed)) : '') + (a.ficha ? ' · ' + fuA(a.ficha, esc(a.code)) : '') + '</small></li>'; };
      // Otros cargos de la entidad (juntas, fiscales, jueces…) nominados en los últimos 6 meses y aún en trámite
      var hace = new Date(Date.now() - 183 * 864e5).toISOString().slice(0, 10);
      var otros = L.filter(function (y) { return !y.head && y.a.status === "in_process" && (y.a.filed || "") >= hace; });
      if (otros.length) s += '<div class="onom-o"><span>' + esc(tt("nmOtros", { n: fmtN(otros.length) })) + '</span><ul>' + otros.slice(0, 5).map(row).join("") + '</ul></div>';
      if (L.length) s += '<details class="onom-l"><summary>' + esc(tt("nmH", { n: fmtN(L.length) })) + '</summary><ul>' + L.map(row).join("") + '</ul><p class="note">' + esc(tt("nmNote")) + '</p></details>';
      e.innerHTML = s;
    }
    function fill() {
      var els = document.querySelectorAll(".onom[data-nom]:not([data-done])"); if (!els.length) return;
      Array.prototype.forEach.call(els, function (e) { e.setAttribute("data-done", ""); });
      load().then(function () { Array.prototype.forEach.call(els, function (e) { if (e.isConnected) paint(e); }); }, function () {});
    }
    new MutationObserver(function () { if (document.querySelector(".onom[data-nom]:not([data-done])")) fill(); }).observe(document.body, { childList: true, subtree: true });
    // Al abrir la página (sin esperar a la ficha), para que la Lista y el diagrama muestren al titular al día
    setTimeout(function () { load().catch(function () {}); }, 1200);
    return { slot: slot, tie: tie };
  })();
