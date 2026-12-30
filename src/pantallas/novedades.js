  // «Lo más reciente» (portada de Gobierno, debajo del mapa): lo último de las fuentes oficiales en orden
  // cronológico, agrupado por día, y aparte «Próximo en el calendario» (vistas y sesiones anunciadas).
  // Lee data/novedades.json (lo arma scripts/novedades.mjs en la revisión diaria con lo que ya guardaron
  // los lectores de data/fuentes/). Muestra los últimos 6 y «Ver todo lo reciente»; el embudo filtra por
  // tipo (se guarda en el navegador). Cada acontecimiento se abre ahí mismo, debajo de su tarjeta.
  var NOV = (function () {
    Object.assign(UI.es, { novH: "Lo más reciente", novLoad: "Cargando…", novUpH: "Próximo en el calendario", novFilt: "Filtrar por tipo", novShow: "Mostrar", novAll: "Ver todo lo reciente", novLess: "Ver menos", novNone: "No hay acontecimientos de este tipo en las últimas semanas.", novFail: "No se pudo cargar lo más reciente; intente más tarde.", novOneFail: "No se pudo cargar el detalle; intente más tarde o abra el documento oficial.", novToday: "Hoy", novYest: "Ayer", novUpN: "+{n} más", novUp0: "No hay vistas ni sesiones anunciadas para los próximos días.",
      nov_ley: "Ley", nov_oe: "Orden ejecutiva", nov_nm: "Nombramiento", nov_cal: "Calendario", nov_rg: "Reglamento", nov_oc: "Contralor", nov_jsf: "Junta de Supervisión", novJsf_contratos: "{n} contratos revisados", novJsf_contratos1: "1 contrato revisado", novJsf_presupuesto: "{n} cambios de presupuesto", novJsf_presupuesto1: "1 cambio de presupuesto", novJsf_leyes: "Revisión de ley", novF_jsf: "Junta de Supervisión Fiscal", novF_ley: "Leyes", novF_oe: "Órdenes ejecutivas", novF_nm: "Nombramientos", novF_cal: "Calendario", novF_rg: "Reglamentos", novF_oc: "Contralor", nov_senate: "Senado", nov_house: "Cámara",
      gt_aria: "Secciones de Gobierno", gt_res: "Resumen", gt_eje: "Ejecutivo", gt_sen: "Senado", gt_cam: "Cámara", gt_alc: "Alcaldías", gt_ley: "Leyes", gtCalLink: "Calendario", gtMembers: "Integrantes y votaciones" });
    Object.assign(UI.en, { novH: "Latest", novLoad: "Loading…", novUpH: "Coming up on the calendar", novFilt: "Filter by type", novShow: "Show", novAll: "See everything recent", novLess: "Show less", novNone: "Nothing of this type in the last few weeks.", novFail: "The latest updates could not be loaded; try again later.", novOneFail: "The details could not be loaded; try again later or open the official document.", novToday: "Today", novYest: "Yesterday", novUpN: "+{n} more", novUp0: "No hearings or sessions have been announced for the coming days.",
      nov_ley: "Law", nov_oe: "Executive order", nov_nm: "Appointment", nov_cal: "Calendar", nov_rg: "Regulation", nov_oc: "Comptroller", nov_jsf: "Oversight Board", novJsf_contratos: "{n} contracts reviewed", novJsf_contratos1: "1 contract reviewed", novJsf_presupuesto: "{n} budget changes", novJsf_presupuesto1: "1 budget change", novJsf_leyes: "Law review", novF_jsf: "Financial Oversight Board", novF_ley: "Laws", novF_oe: "Executive orders", novF_nm: "Appointments", novF_cal: "Calendar", novF_rg: "Regulations", novF_oc: "Comptroller", nov_senate: "Senate", nov_house: "House",
      gt_aria: "Government sections", gt_res: "Overview", gt_eje: "Executive", gt_sen: "Senate", gt_cam: "House", gt_alc: "Mayors", gt_ley: "Laws", gtCalLink: "Calendar", gtMembers: "Members and votes" });
    var TIPOS = ["ley", "oe", "nm", "cal", "rg", "oc", "jsf"], VER = 6, S = { data: null, all: false, off: {}, item: [], open: null };
    try { S.off = JSON.parse(localStorage.getItem("pr-nov-off") || "{}") || {}; } catch (x) {}
    var ICO = { ley: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>', oe: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5 8 21l4-2 4 2-1-7.5"/>', nm: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', rg: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"/>', oc: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>', jsf: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>' };
    function hoy() { return new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10); }
    function dd(s) { return new Date(s + "T12:00:00"); }
    function loc() { return lang === "es" ? "es-PR" : "en-US"; }
    // Títulos oficiales escritos todo en mayúsculas: se muestran en letra normal (la ficha y el documento oficial
    // conservan el texto tal cual); las siglas y los números (OE-2021-021, PR, WIPR) se quedan como están.
    var SIGLAS = /^(PR|EE\.?UU\.?|WIPR|ASG|DTOP|DACO|AEE|AAA|ATPR|OGP|JSF|CRIM|ODSEC|CONSUR|DDEC|DRNA|ADSEF|AFV|FEMA|LUMA|UPR|CEE|OCPR|ASES|ACAA|AMA|ADT|DE|DS|DE-PR|IVU|LLC|II|III|IV|VI|VII|VIII|IX|XI|XII)$/;
    function suave(s) {
      s = String(s || ""); if (s.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, "").length < 8 || s !== s.toUpperCase()) return s;
      var t = s.replace(/\S+/g, function (w) { var core = w.replace(/^[(«"“]+|[)»"”,.;:]+$/g, ""); return /\d/.test(w) || (SIGLAS.test(core) && core !== "DE") ? w : w.toLowerCase(); });
      t = t.replace(/puerto rico/g, "Puerto Rico");
      // los nombres de los municipios vuelven a llevar mayúscula
      if (window.PR_DATA && D.map && D.map.munis) { if (!S.mre) S.mre = new RegExp("\\b(" + D.map.munis.map(function (m) { return m.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).sort(function (a, b) { return b.length - a.length; }).join("|") + ")\\b", "gi"); var M = {}; D.map.munis.forEach(function (m) { M[m.n.toLowerCase()] = m.n; }); t = t.replace(S.mre, function (w) { return M[w.toLowerCase()] || w; }); }
      return t.charAt(0).toUpperCase() + t.slice(1);
    }
    function sub(x) {
      if (x.t === "cal") return [tt("nov_" + x.ch), x.k, x.h ? fmtTime(x.h) : ""].filter(Boolean).join(" · ");
      if (x.t === "nm" && x.k) return x.k;
      if (x.t === "jsf") return x.g === "biblioteca" ? x.k || "" : x.g === "leyes" ? tt("novJsf_leyes") : "";
      return "";
    }
    // Junta: contratos y cambios de presupuesto llegan agrupados por día (c = cantidad); el título sale de la cantidad
    function nombre(x) { return x.t === "jsf" && x.c ? tt("novJsf_" + x.g + (x.c === 1 ? "1" : ""), { n: fmtN(x.c) }) : x.n; }
    function itemHtml(x) {
      var k = S.item.push(x) - 1, s = sub(x);
      return envuelve(x, '<button type="button" class="nov-it" data-novi="' + k + '" aria-expanded="false" style="--tc:var(--nov-' + x.t + ')"><span class="nov-tag"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[x.t] + '</svg>' + (x.t === "cal" ? esc(s) : esc(tt("nov_" + x.t)) + (s ? ' · ' + esc(s) : '')) + '</span><b>' + esc(suave(nombre(x))) + '</b>' + (x.d ? '<span class="nov-d">' + esc(suave(x.d)) + '</span>' : '') + (x.m ? '<span class="nov-m">' + esc(suave(x.m)) + '</span>' : '') + '</button>');
    }
    function envuelve(x, btn) { return '<div class="nov-e nov-e-' + x.t + (x.g ? ' nov-g-' + x.g : '') + '">' + btn + '<div class="nov-x" hidden></div></div>'; }
    // Cada día: una pastilla centrada sobre una raya («AYER · MAR 15 DIC»), sin columna aparte.
    function dayHead(f) {
      var D = dd(f), h = hoy(), ay = new Date(Date.parse(h + "T12:00:00Z") - 864e5).toISOString().slice(0, 10);
      var rel = f === h ? tt("novToday") : f === ay ? tt("novYest") : "", o = function (k) { var r = {}; r[k] = "short"; return D.toLocaleDateString(loc(), r).replace(".", ""); };
      return '<h4 class="nov-date' + (f === h ? ' hoy' : '') + '"><span>' + (rel ? esc(rel) + ' <i>·</i> ' : '') + esc(o("weekday") + ' ' + D.getDate() + ' ' + o("month")) + '</span></h4>';
    }
    function lista() {
      var h = hoy(), its = S.data.items.filter(function (x) { return (x.t === "cal" ? x.f < h : x.f <= h) && !S.off[x.t]; }), n = its.length;
      if (!S.all) its = its.slice(0, VER);
      if (!its.length) return '<p class="note">' + esc(tt("novNone")) + '</p>';
      var days = []; its.forEach(function (x) { var d = days[days.length - 1]; if (!d || d.f !== x.f) days.push(d = { f: x.f, it: [] }); d.it.push(x); });
      return days.map(function (d) { return '<div class="nov-row">' + dayHead(d.f) + '<div class="nov-its">' + d.it.map(itemHtml).join("") + '</div></div>'; }).join("") +
        (n > VER ? '<button type="button" class="nov-more" data-novall>' + esc(tt(S.all ? "novLess" : "novAll")) + '</button>' : '');
    }
    // Lo próximo, solo lo esencial (pedido del dueño, 29 dic. 2026): fecha, cuerpo, qué es y hora. Un bloque por día y
    // cuerpo, hasta 4 eventos y «+N más»; al tocarlo se abre ese día en el calendario de ese cuerpo.
    function proximos() {
      var h = hoy(), g = {}, ds = [];
      S.data.items.filter(function (x) { return x.t === "cal" && x.f >= h; }).sort(function (a, b) { return a.f.localeCompare(b.f) || String(b.ch).localeCompare(String(a.ch)) || String(a.h || "99").localeCompare(String(b.h || "99")); })
        .forEach(function (x) { var k = x.f + x.ch; if (ds.indexOf(x.f) < 0) ds.push(x.f); (g[k] = g[k] || []).push(x); });
      var bs = Object.keys(g).map(function (k) { return g[k]; }).filter(function (l) { return ds.indexOf(l[0].f) < 3; });
      return '<h3>' + esc(tt("novUpH")) + '</h3>' + (bs.length ? bs.map(function (l) {
        var x = l[0], D = dd(x.f), uno = l.length === 1, ev = function (e) { return '<span class="nov-ul"><b>' + esc(e.k || e.n) + '</b>' + (e.h ? '<span>' + esc(fmtTime(e.h)) + '</span>' : '') + '</span>'; };
        return '<button type="button" class="nov-ue' + (uno ? ' uno' : '') + '" data-hxcal="' + x.ch + '" data-hxday="' + x.f + '"><span class="nov-cd"><b>' + D.getDate() + '</b><small>' + esc(D.toLocaleDateString(loc(), { month: "short" }).replace(".", "")) + '</small></span><span><span class="nov-tag" style="--tc:var(--nov-cal)">' + esc(tt("nov_" + x.ch)) + '</span>' +
          l.slice(0, 4).map(ev).join("") + (l.length > 4 ? '<span class="nov-um">' + esc(tt("novUpN", { n: l.length - 4 })) + '</span>' : '') + '</span></button>';
      }).join("") : '<p class="note">' + esc(tt("novUp0")) + '</p>');
    }
    function filtro() {
      return '<div class="nov-fw"><button type="button" class="nov-filt' + (Object.keys(S.off).some(function (k) { return S.off[k]; }) ? ' on' : '') + '" data-novf aria-expanded="false" aria-controls="novfm" aria-label="' + esc(tt("novFilt")) + '" title="' + esc(tt("novFilt")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/></svg></button>' +
        '<div class="nov-fm" id="novfm" role="group" aria-label="' + esc(tt("novFilt")) + '" hidden><b>' + esc(tt("novShow")) + '</b>' + TIPOS.map(function (t) { return '<label><input type="checkbox" data-novt="' + t + '"' + (S.off[t] ? '' : ' checked') + '> ' + esc(tt("novF_" + t)) + '</label>'; }).join("") + '</div></div>';
    }
    function draw(el) {
      S.item = [];
      if (!S.data) { el.innerHTML = S.err ? '<p class="note">' + esc(tt("novFail")) + '</p>' : '<p class="note">' + esc(tt("novLoad")) + '</p>'; return; }
      el.innerHTML = '<div class="nov-main"><div class="nov-fh"><h3>' + esc(tt("novH")) + '</h3>' + filtro() + '</div><div class="nov-list" aria-live="polite">' + lista() + '</div></div><aside class="nov-up">' + proximos() + '</aside>';
      reabrir(el);
    }
    var P = null;
    function cargar() { if (!P) P = fetch("data/novedades.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { S.data = j; }, function () { S.err = 1; P = null; }); return P; }
    // Cada acontecimiento se abre debajo de su tarjeta, sin salir de Resumen, con lo mismo que muestra su pantalla
    // (pedido del dueño, 25 dic. 2026). Uno a la vez; al tocarlo otra vez se cierra.
    function traer(x) {
      if (x.t === "ley") return LEYES.one(x.ley);
      if (x.t === "oe") return GOVF.oneOrder(x.n, x.gov);
      if (x.t === "nm") return GOVF.oneAppt(x.u, x.gov);
      if (x.t === "cal") return calOne(x.ch, x.f, x.u);
      if (x.t === "rg") return REGL.one(x.q);
      if (x.t === "oc") return AUD.one(x.q);
      return JSF.day(x.g, x.f, x.u);
    }
    function clave(x) { return [x.t, x.g, x.ch, x.f, x.h, x.k, x.n, x.u].join("|"); }
    function cerrar(el) {
      Array.prototype.forEach.call(el.querySelectorAll(".nov-e.open"), function (w) { w.classList.remove("open"); w.querySelector("[data-novi]").setAttribute("aria-expanded", "false"); var p = w.querySelector(".nov-x"); p.hidden = true; p.innerHTML = ""; });
    }
    function abrir(w) {
      var b = w.querySelector("[data-novi]"), p = w.querySelector(".nov-x"), x = S.item[+b.dataset.novi], k = S.open = clave(x);
      w.classList.add("open"); b.setAttribute("aria-expanded", "true"); p.hidden = false;
      p.innerHTML = '<p class="note" role="status">' + esc(tt("novLoad")) + '</p>';
      var vale = function () { return p.isConnected && S.open === k && !p.hidden; };
      Promise.resolve().then(function () { return traer(x); }).then(function (r) { if (!vale()) return; p.innerHTML = r.html; if (r.fill) r.fill(p); }).catch(function () {
        if (vale()) p.innerHTML = '<p class="note" role="status">' + esc(tt("novOneFail")) + '</p>' + (x.u ? '<p class="docb"><a class="btn sm" href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(tt("docOrig")) + ' &#8599;</a></p>' : '');
      });
    }
    function tocar(el, w) {
      var ya = w.classList.contains("open"), y = w.getBoundingClientRect().top;
      cerrar(el); S.open = null;
      if (!ya) abrir(w);
      // Al cerrarse otra más arriba, la tarjeta tocada se queda donde estaba
      var d = w.getBoundingClientRect().top - y; if (d) window.scrollBy({ top: d, behavior: "instant" });
    }
    // Al volver a dibujar la lista (filtro, «Ver todo», idioma, otra pestaña), lo que estaba abierto sigue abierto
    function reabrir(el) {
      if (!S.open) return;
      var w = [].slice.call(el.querySelectorAll(".nov-e")).filter(function (w) { return clave(S.item[+w.querySelector("[data-novi]").dataset.novi]) === S.open; })[0];
      if (w) abrir(w); else S.open = null;
    }
    function mount(el) {
      if (!el) return;
      draw(el);
      if (!S.data) cargar().then(function () { if (el.isConnected) draw(el); });
      if (el.__nov) return; el.__nov = 1;
      el.addEventListener("click", function (e) {
        var f = e.target.closest("[data-novf]"); if (f) { var open = f.getAttribute("aria-expanded") !== "true", m = document.getElementById("novfm"); f.setAttribute("aria-expanded", String(open)); m.hidden = !open; return; }
        if (e.target.closest("[data-novall]")) { S.all = !S.all; el.querySelector(".nov-list").innerHTML = lista(); reabrir(el); return; }
        var i = e.target.closest("[data-novi]"); if (i) { tocar(el, i.closest(".nov-e")); return; }
        if (e.target.closest(".nov-x")) {
          if (LEYES.tap(e)) return;
          // Otra orden (enmendada, derogada…): la ficha de quien la firmó, encima; al cerrarla se vuelve aquí
          var eo = e.target.closest("[data-gfeo]"); if (eo) { GOVF.open(eo.dataset.gfeog || S.item[+eo.closest(".nov-e").querySelector("[data-novi]").dataset.novi].gov, false, eo.dataset.gfeo); return; }
          var bo = e.target.closest("[data-btorder]"); if (bo) { setTab("batey"); window.BateyConversaciones.openOrder(+bo.dataset.btorder); }
          return;
        }
        var c = e.target.closest("[data-hxcal]"); if (c) { hxCal(c.dataset.hxcal, c.dataset.hxday); return; }
      });
      el.addEventListener("toggle", function (e) { if (e.target.open && e.target.closest(".nov-x")) LEYES.fill(e.target); }, true);
      el.addEventListener("change", function (e) {
        var c = e.target.closest("[data-novt]"); if (!c) return;
        S.off[c.dataset.novt] = !c.checked; try { localStorage.setItem("pr-nov-off", JSON.stringify(S.off)); } catch (x) {}
        S.item = []; el.querySelector(".nov-list").innerHTML = lista(); el.querySelector(".nov-up").innerHTML = proximos(); reabrir(el);
        el.querySelector("[data-novf]").classList.toggle("on", TIPOS.some(function (t) { return S.off[t]; }));
      });
      document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".nov-fw")) return; var f = el.querySelector('[data-novf][aria-expanded="true"]'); if (f) { f.setAttribute("aria-expanded", "false"); document.getElementById("novfm").hidden = true; } });
      el.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; var f = el.querySelector('[data-novf][aria-expanded="true"]'); if (f) { e.stopPropagation(); f.setAttribute("aria-expanded", "false"); document.getElementById("novfm").hidden = true; f.focus(); } });
    }
    return { mount: mount, suave: suave };
  })();
