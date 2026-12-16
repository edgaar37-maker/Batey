  // Nombramientos en la ficha de cada entidad del organigrama (decidido por el dueño el 16 dic. 2026):
  // cada nombramiento de SUTRA (BateySupabase.appointments, el mismo de la ficha del gobernante) se ata a su
  // entidad solo si el cargo dice «<cargo de titular> de <nombre exacto de la entidad>» (sin acentos; nunca por
  // parecido). Debajo de «Quién dirige»:
  //   · si hay un nombramiento en trámite para dirigirla: «Nominado: X (en trámite desde …)», con su fuente;
  //   · si el Senado confirmó a alguien para dirigirla después de la fecha del titular guardado (su fuente más
  //     reciente o, si no tiene fecha, la revisión de titulares del 10 dic. 2026), esa persona pasa a ser el
  //     titular, con SUTRA como fuente, y el titular anterior queda como «Antes».
  // Los demás nombramientos de la entidad (miembros de junta, fiscales, jueces…) se listan aparte.
  var NOMB = (function () {
    Object.assign(UI.es, { nmH: "Nombramientos ({n})", nmPend: "Nominado por la gobernadora", nmPendF: "Nominada por la gobernadora", nmAs: "como {c}",
      nmSince: "en trámite desde el {d}", nmConf: "confirmado por el Senado el {d}", nmConfF: "confirmada por el Senado el {d}", nmBefore: "Antes: {n}.",
      nmSrc: "Fuente: SUTRA, {c}", nmSt_in_process: "En trámite", nmSt_confirmed: "Confirmado", nmSt_rejected: "Rechazado", nmSt_withdrawn: "Retirado", nmSt_expired: "Expirado",
      nmNote: "Nombramientos enviados por la gobernadora para cargos de esta entidad, según SUTRA (Oficina de Servicios Legislativos). Se atan a la entidad solo cuando el cargo lleva su nombre exacto.", nmOtros: "Otros cargos en trámite en el Senado ({n})" });
    Object.assign(UI.en, { nmH: "Appointments ({n})", nmPend: "Nominated by the governor", nmPendF: "Nominated by the governor", nmAs: "as {c}",
      nmSince: "in process since {d}", nmConf: "confirmed by the Senate on {d}", nmConfF: "confirmed by the Senate on {d}", nmBefore: "Before: {n}.",
      nmSrc: "Source: SUTRA, {c}", nmSt_in_process: "In process", nmSt_confirmed: "Confirmed", nmSt_rejected: "Rejected", nmSt_withdrawn: "Withdrawn", nmSt_expired: "Expired",
      nmNote: "Appointments the governor sent for offices in this entity, according to SUTRA (Office of Legislative Services). They are tied to the entity only when the office carries its exact name.", nmOtros: "Other offices pending in the Senate ({n})" });
    var GOV = "gonzalez", VERIF = "2026-12-10"; // titulares revisados uno a uno (data/fuentes/titulares-entidades.json, «consultado»)
    // Cargo de quien dirige (no miembros, comisionados de un cuerpo colegiado, subsecretarios ni ascensos)
    var ROL = /^(secretari[oa]|director[a]? ejecutiv[oa]|director[a]?|administrador[a]?|presidente ejecutivo|presidenta ejecutiva|presidente|presidenta|procurador[a]?|principal ejecutiv[oa]|contralor[a]?|superintendente|defensor[a]?|inspector[a]? general|jefe|jefa)( interin[oa])? (de la |del |de los |de las |de |para la |para el )?/;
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
    var byOrg = null;
    function load() {
      if (byOrg) return byOrg;
      byOrg = (window.BateySupabase && BateySupabase.appointments ? BateySupabase.appointments(GOV) : Promise.reject()).then(function (A) {
        var M = {};
        A.forEach(function (a) { var t = tie(a); if (!t) return; (M[t.id] = M[t.id] || []).push({ a: a, head: t.head, role: t.role }); });
        return M;
      });
      byOrg.catch(function () { byOrg = null; });
      return byOrg;
    }
    function fem(a) { return /^(sra|srta|dra|lcda|licenciada)\b/i.test(String(a.nominee || "").trim()) || /^(secretaria|directora|administradora|presidenta|procuradora|contralora|defensora|inspectora|jefa)\b/i.test(a.position || ""); }
    function src(a) { return a.ficha ? '<small class="oheadsrc">' + fuA(a.ficha, esc(tt("nmSrc", { c: a.code })), esc(a.title || "")) + '</small>' : ''; }
    function headDate(hd) { var f = ""; ((hd && hd.src) || []).forEach(function (s) { if (s.f && /^\d{4}-\d{2}-\d{2}$/.test(s.f) && s.f > f) f = s.f; }); return f || VERIF; }
    function slot(id) { return '<div class="onom" data-nom="' + esc(id) + '"></div>'; }
    function paint(e, L) {
      var id = e.dataset.nom, n = orgNodes()[id], hd = n && n.head, es = lang === "es", s = "";
      L = (L || []).slice().sort(function (x, y) { return (y.a.filed || "") < (x.a.filed || "") ? -1 : 1; });
      var heads = L.filter(function (x) { return x.head; });
      // Titular confirmado después del guardado: pasa a «Quién dirige»
      var conf = heads.filter(function (x) { return x.a.status === "confirmed" && x.a.status_on; }).sort(function (x, y) { return x.a.status_on < y.a.status_on ? 1 : -1; })[0];
      var prev = e.previousElementSibling;
      if (conf && conf.a.status_on > headDate(hd) && (!hd || key(hd.name) !== key(conf.a.nominee)) && prev && (prev.classList.contains("ohead") || prev.classList.contains("note"))) {
        var a = conf.a, d = document.createElement("div");
        d.className = "ohead";
        d.innerHTML = '<b>' + esc(clean(a.nominee)) + '</b><span>' + esc(conf.role) + ' · ' + esc(tt(fem(a) ? "nmConfF" : "nmConf", { d: fmtDate(a.status_on) })) + '</span>' +
          (hd ? '<small>' + esc(tt("nmBefore", { n: clean(hd.name) })) + '</small>' : '') + src(a);
        prev.replaceWith(d);
      }
      // Nominación en trámite para dirigirla
      // (solo la más reciente: una nominación vieja que quedó «en trámite» en SUTRA ya la reemplazó otra posterior)
      heads.filter(function (x, i) { return i === 0 && x.a.status === "in_process"; }).forEach(function (x) {
        var a = x.a;
        s += '<div class="onom-p"><span>' + esc(tt(fem(a) ? "nmPendF" : "nmPend")) + '</span><b>' + esc(clean(a.nominee)) + '</b><span>' + esc(tt("nmAs", { c: a.position })) +
          (a.filed ? ' · ' + esc(tt("nmSince", { d: fmtDate(a.filed) })) : '') + '</span>' + src(a) + '</div>';
      });
      var row = function (x) { var a = x.a; return '<li><b>' + esc(clean(a.nominee)) + '</b> <span>' + esc(a.position || a.title || "") + '</span> <small>' + esc(tt("nmSt_" + a.status)) + (a.filed ? ' · ' + esc(fmtDate(a.filed)) : '') + (a.ficha ? ' · ' + fuA(a.ficha, esc(a.code)) : '') + '</small></li>'; };
      // Otros cargos de la entidad (juntas, fiscales, jueces…) nominados en los últimos 6 meses y aún en trámite
      var hace = new Date(Date.now() - 183 * 864e5).toISOString().slice(0, 10);
      var otros = L.filter(function (x) { return !x.head && x.a.status === "in_process" && (x.a.filed || "") >= hace; });
      if (otros.length) s += '<div class="onom-o"><span>' + esc(tt("nmOtros", { n: fmtN(otros.length) })) + '</span><ul>' + otros.slice(0, 5).map(row).join("") + '</ul></div>';
      if (L.length) {
        s += '<details class="onom-l"><summary>' + esc(tt("nmH", { n: fmtN(L.length) })) + '</summary><ul>' + L.map(row).join("") + '</ul><p class="note">' + esc(tt("nmNote")) + '</p></details>';
      }
      e.innerHTML = s;
    }
    function fill() {
      var els = document.querySelectorAll(".onom[data-nom]:not([data-done])"); if (!els.length) return;
      Array.prototype.forEach.call(els, function (e) { e.setAttribute("data-done", ""); });
      load().then(function (M) { Array.prototype.forEach.call(els, function (e) { if (e.isConnected) paint(e, M[e.dataset.nom]); }); }, function () {});
    }
    new MutationObserver(function () { if (document.querySelector(".onom[data-nom]:not([data-done])")) fill(); }).observe(document.body, { childList: true, subtree: true });
    return { slot: slot, tie: tie };
  })();
