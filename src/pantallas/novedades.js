  // «Lo más reciente» (portada de Gobierno, debajo del mapa): lo último de las fuentes oficiales en orden
  // cronológico, agrupado por día, y aparte «Próximo en el calendario» (vistas y sesiones anunciadas).
  // Lee data/novedades.json (lo arma scripts/novedades.mjs en la revisión diaria con lo que ya guardaron
  // los lectores de data/fuentes/). Muestra los últimos 6 y «Ver todo lo reciente»; el embudo filtra por
  // tipo (se guarda en el navegador). Cada acontecimiento abre su ficha en la app y, si no tiene, su fuente.
  var NOV = (function () {
    Object.assign(UI.es, { novH: "Lo más reciente", novLoad: "Cargando…", novUpH: "Próximo en el calendario", novFilt: "Filtrar por tipo", novShow: "Mostrar", novAll: "Ver todo lo reciente", novLess: "Ver menos", novNone: "No hay acontecimientos de este tipo en las últimas semanas.", novFail: "No se pudo cargar lo más reciente; intente más tarde.", novToday: "Hoy", novYest: "Ayer", novCalAll: "Ver el calendario del Senado y la Cámara", novUp0: "No hay vistas ni sesiones anunciadas para los próximos días.",
      nov_ley: "Ley", nov_oe: "Orden ejecutiva", nov_nm: "Nombramiento", nov_cal: "Calendario", nov_rg: "Reglamento", nov_oc: "Contralor", nov_jsf: "Junta de Supervisión", novJsf_contratos: "{n} contratos revisados", novJsf_contratos1: "1 contrato revisado", novJsf_presupuesto: "{n} cambios de presupuesto", novJsf_presupuesto1: "1 cambio de presupuesto", novJsf_leyes: "Revisión de ley", novF_jsf: "Junta de Supervisión Fiscal", novF_ley: "Leyes", novF_oe: "Órdenes ejecutivas", novF_nm: "Nombramientos", novF_cal: "Calendario", novF_rg: "Reglamentos", novF_oc: "Contralor", nov_senate: "Senado", nov_house: "Cámara",
      gt_aria: "Secciones de Gobierno", gt_res: "Resumen", gt_eje: "Ejecutivo", gt_sen: "Senado", gt_cam: "Cámara", gt_alc: "Alcaldías", gt_ley: "Leyes", gtCalLink: "Calendario", gtMembers: "Integrantes y votaciones" });
    Object.assign(UI.en, { novH: "Latest", novLoad: "Loading…", novUpH: "Coming up on the calendar", novFilt: "Filter by type", novShow: "Show", novAll: "See everything recent", novLess: "Show less", novNone: "Nothing of this type in the last few weeks.", novFail: "The latest updates could not be loaded; try again later.", novToday: "Today", novYest: "Yesterday", novCalAll: "See the Senate and House calendar", novUp0: "No hearings or sessions have been announced for the coming days.",
      nov_ley: "Law", nov_oe: "Executive order", nov_nm: "Appointment", nov_cal: "Calendar", nov_rg: "Regulation", nov_oc: "Comptroller", nov_jsf: "Oversight Board", novJsf_contratos: "{n} contracts reviewed", novJsf_contratos1: "1 contract reviewed", novJsf_presupuesto: "{n} budget changes", novJsf_presupuesto1: "1 budget change", novJsf_leyes: "Law review", novF_jsf: "Financial Oversight Board", novF_ley: "Laws", novF_oe: "Executive orders", novF_nm: "Appointments", novF_cal: "Calendar", novF_rg: "Regulations", novF_oc: "Comptroller", nov_senate: "Senate", nov_house: "House",
      gt_aria: "Government sections", gt_res: "Overview", gt_eje: "Executive", gt_sen: "Senate", gt_cam: "House", gt_alc: "Mayors", gt_ley: "Laws", gtCalLink: "Calendar", gtMembers: "Members and votes" });
    var TIPOS = ["ley", "oe", "nm", "cal", "rg", "oc", "jsf"], VER = 6, S = { data: null, all: false, off: {}, item: [] };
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
      if (x.t === "cal") return [tt("nov_" + x.ch), x.k, x.h ? x.h.replace(/^0/, "") : ""].filter(Boolean).join(" · ");
      if (x.t === "nm" && x.k) return x.k;
      if (x.t === "jsf") return x.g === "biblioteca" ? x.k || "" : x.g === "leyes" ? tt("novJsf_leyes") : "";
      return "";
    }
    // Junta: contratos y cambios de presupuesto llegan agrupados por día (c = cantidad); el título sale de la cantidad
    function nombre(x) { return x.t === "jsf" && x.c ? tt("novJsf_" + x.g + (x.c === 1 ? "1" : ""), { n: fmtN(x.c) }) : x.n; }
    function itemHtml(x) {
      var k = S.item.push(x) - 1, s = sub(x);
      return '<button type="button" class="nov-it" data-novi="' + k + '" style="--tc:var(--nov-' + x.t + ')"><span class="nov-tag"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[x.t] + '</svg>' + (x.t === "cal" ? esc(s) : esc(tt("nov_" + x.t)) + (s ? ' · ' + esc(s) : '')) + '</span><b>' + esc(suave(nombre(x))) + '</b>' + (x.d ? '<span class="nov-d">' + esc(suave(x.d)) + '</span>' : '') + (x.m ? '<span class="nov-m">' + esc(suave(x.m)) + '</span>' : '') + '</button>';
    }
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
    function proximos() {
      var h = hoy(), up = S.data.items.filter(function (x) { return x.t === "cal" && x.f >= h; }).sort(function (a, b) { return a.f.localeCompare(b.f) || String(a.h || "").localeCompare(String(b.h || "")); }).slice(0, 3);
      return '<h3>' + esc(tt("novUpH")) + '</h3>' + (up.length ? up.map(function (x) {
        var D = dd(x.f), k = S.item.push(x) - 1;
        return '<button type="button" class="nov-ue" data-novi="' + k + '"><span class="nov-cd"><b>' + D.getDate() + '</b><small>' + esc(D.toLocaleDateString(loc(), { month: "short" }).replace(".", "")) + '</small></span><span><span class="nov-tag" style="--tc:var(--nov-cal)">' + esc(sub(x)) + '</span><b>' + esc(x.n) + '</b>' + (x.d ? '<span class="nov-m">' + esc(x.d) + '</span>' : '') + '</button>';
      }).join("") : '<p class="note">' + esc(tt("novUp0")) + '</p>') + '<button type="button" class="nov-link" data-hxcal="senate">' + esc(tt("novCalAll")) + ' ›</button>';
    }
    function filtro() {
      return '<div class="nov-fw"><button type="button" class="nov-filt' + (Object.keys(S.off).some(function (k) { return S.off[k]; }) ? ' on' : '') + '" data-novf aria-expanded="false" aria-controls="novfm" aria-label="' + esc(tt("novFilt")) + '" title="' + esc(tt("novFilt")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/></svg></button>' +
        '<div class="nov-fm" id="novfm" role="group" aria-label="' + esc(tt("novFilt")) + '" hidden><b>' + esc(tt("novShow")) + '</b>' + TIPOS.map(function (t) { return '<label><input type="checkbox" data-novt="' + t + '"' + (S.off[t] ? '' : ' checked') + '> ' + esc(tt("novF_" + t)) + '</label>'; }).join("") + '</div></div>';
    }
    function draw(el) {
      S.item = [];
      if (!S.data) { el.innerHTML = S.err ? '<p class="note">' + esc(tt("novFail")) + '</p>' : '<p class="note">' + esc(tt("novLoad")) + '</p>'; return; }
      el.innerHTML = '<div class="nov-main"><div class="nov-fh"><h3>' + esc(tt("novH")) + '</h3>' + filtro() + '</div><div class="nov-list" aria-live="polite">' + lista() + '</div></div><aside class="nov-up">' + proximos() + '</aside>';
    }
    var P = null;
    function cargar() { if (!P) P = fetch("data/novedades.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { S.data = j; }, function () { S.err = 1; P = null; }); return P; }
    function abrir(x) {
      if (x.t === "ley") { govTab("ley"); var q = document.getElementById("lawQ"), f = document.getElementById("lawFind"); if (q && f) { q.value = x.ley; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); } var le = document.getElementById("lawentry"); if (le) le.scrollIntoView({ block: "start" }); return; }
      if ((x.t === "oe" || x.t === "nm") && x.gov) { var b = document.createElement("button"); b.setAttribute("data-gov", x.gov); b.hidden = true; document.getElementById("elec").appendChild(b); b.click(); b.remove(); return; }
      if (x.t === "cal") { hxCal(x.ch); return; }
      if (x.t === "rg") { FUE.openDb("reglamentos"); return; }
      if (x.t === "oc") { FUE.openDb("auditorias"); return; }
      if (x.t === "jsf") { FUE.openDb("jsf-" + x.g); if (x.q) buscarJsf(x.q, 0); return; }
      if (x.u) window.open(x.u, "_blank", "noopener");
    }
    // Abre el buscador de la lista de la Junta ya filtrado por el título (el repertorio lo monta al abrirse)
    function buscarJsf(q, n) {
      var f = [].slice.call(document.querySelectorAll("form[data-jsff]")).filter(function (x) { return x.offsetParent; })[0];
      if (!f) { if (n < 20) setTimeout(function () { buscarJsf(q, n + 1); }, 150); return; }
      var i = f.querySelector("input[type=search]"); i.value = q; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true }));
    }
    function mount(el) {
      if (!el) return;
      draw(el);
      if (!S.data) cargar().then(function () { if (el.isConnected) draw(el); });
      if (el.__nov) return; el.__nov = 1;
      el.addEventListener("click", function (e) {
        var f = e.target.closest("[data-novf]"); if (f) { var open = f.getAttribute("aria-expanded") !== "true", m = document.getElementById("novfm"); f.setAttribute("aria-expanded", String(open)); m.hidden = !open; return; }
        if (e.target.closest("[data-novall]")) { S.all = !S.all; el.querySelector(".nov-list").innerHTML = lista(); return; }
        var i = e.target.closest("[data-novi]"); if (i) { abrir(S.item[+i.dataset.novi]); return; }
        var c = e.target.closest("[data-hxcal]"); if (c) { hxCal(c.dataset.hxcal); return; }
      });
      el.addEventListener("change", function (e) {
        var c = e.target.closest("[data-novt]"); if (!c) return;
        S.off[c.dataset.novt] = !c.checked; try { localStorage.setItem("pr-nov-off", JSON.stringify(S.off)); } catch (x) {}
        S.item = []; el.querySelector(".nov-list").innerHTML = lista(); el.querySelector(".nov-up").innerHTML = proximos();
        el.querySelector("[data-novf]").classList.toggle("on", TIPOS.some(function (t) { return S.off[t]; }));
      });
      document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".nov-fw")) return; var f = el.querySelector('[data-novf][aria-expanded="true"]'); if (f) { f.setAttribute("aria-expanded", "false"); document.getElementById("novfm").hidden = true; } });
      el.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; var f = el.querySelector('[data-novf][aria-expanded="true"]'); if (f) { e.stopPropagation(); f.setAttribute("aria-expanded", "false"); document.getElementById("novfm").hidden = true; f.focus(); } });
    }
    return { mount: mount, suave: suave };
  })();
