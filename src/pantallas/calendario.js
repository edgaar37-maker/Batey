  // ---------- calendario de la Cámara y el Senado (Supabase: legislative_events) ----------
  var CAL_TERM = "2025", CAL = { st: "idle", data: null };
  function calLoad() {
    if (CAL.st !== "idle" || !window.BateySupabase || !BateySupabase.calendar) return;
    CAL.st = "loading";
    BateySupabase.calendar().then(function (d) { CAL.st = "ok"; CAL.data = d; calRefresh(); }, function () { CAL.st = "fail"; calRefresh(); });
  }
  function calRefresh() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-insess]"), function (n) { n.outerHTML = sessDot(n.dataset.insess); });
    if (HX && HX.view === "cal") hxCalRender();
  }
  function prNow() { var d = new Date(Date.now() - 4 * 3600e3); return { day: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() }; }
  function isSess(e) { return /^sesi[oó]n/i.test(e.category || "") || /^sesi[oó]n/i.test(e.title || ""); }
  function fmtTime(t) {
    if (!t) return tt("calNoTime");
    var h = +t.slice(0, 2), m = t.slice(3, 5);
    return lang === "es" ? ((h % 12) || 12) + ":" + m + (h < 12 ? " a. m." : " p. m.") : ((h % 12) || 12) + ":" + m + (h < 12 ? " AM" : " PM");
  }
  function sessState(ch) {
    if (ch !== "senate" && ch !== "house") return { k: "none", label: tt("sessNone"), tip: tt("sessNoneT") };
    if (CAL.st !== "ok") return { k: CAL.st === "fail" ? "none" : "wait", label: tt(CAL.st === "fail" ? "sessNone" : "sessWait"), tip: tt(CAL.st === "fail" ? "calFail" : "calLoading") };
    var now = prNow(), evs = CAL.data.events.filter(function (e) { return e.chamber === ch && !e.withdrawn && isSess(e); });
    var hoy = evs.filter(function (e) { return e.date === now.day; }), next = evs.filter(function (e) { return e.date > now.day; })[0];
    // «En sesión» desde la hora anunciada y por 6 horas como máximo: el Senado no publica la hora de cierre
    var vivo = hoy.filter(function (e) { if (!e.time) return false; var m = +e.time.slice(0, 2) * 60 + +e.time.slice(3, 5); return now.min >= m && now.min < m + 360; })[0];
    if (vivo) return { k: "live", label: tt("sessLive"), tip: tt("sessLiveT", { t: fmtTime(vivo.time) }) };
    var luego = hoy.filter(function (e) { return e.time && +e.time.slice(0, 2) * 60 + +e.time.slice(3, 5) > now.min; })[0];
    if (luego) return { k: "later", label: tt("sessLater", { t: fmtTime(luego.time) }), tip: tt("sessLaterT", { t: fmtTime(luego.time) }) };
    // sin sesión hoy: si el calendario anuncia otra, la etiqueta dice cuándo («Próxima sesión el 18 de diciembre»)
    if (next) return { k: "off", label: tt("sessNextL", { d: new Date(next.date + "T12:00:00Z").toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "long", timeZone: "UTC" }) }), tip: tt("sessOffT") + " " + tt("sessNext", { d: fmtDate(next.date) }) + "." };
    return { k: "off", label: tt("sessOff"), tip: tt("sessOffT") };
  }
  function sessDot(ch) {
    var s = sessState(ch);
    return '<span class="insess s-' + s.k + '" data-insess="' + ch + '" title="' + esc(s.tip) + '" role="status" aria-label="' + esc(s.label + ". " + s.tip) + '"><i aria-hidden="true"></i>' + esc(s.label) + '</span>';
  }
  setInterval(function () { if (CAL.st === "ok") Array.prototype.forEach.call(document.querySelectorAll("[data-insess]"), function (n) { n.outerHTML = sessDot(n.dataset.insess); }); }, 60000);
  function calDayLabel(day, today) {
    var t = new Date(today + "T12:00:00Z"), d = new Date(day + "T12:00:00Z"), diff = Math.round((d - t) / 864e5);
    var wd = d.toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { weekday: "long", timeZone: "UTC" });
    return (diff === 0 ? tt("calToday") + " · " : diff === 1 ? tt("calTomorrow") + " · " : "") + wd + ", " + fmtDate(day);
  }
  function calEvent(e) {
    // el título repite la categoría («Vista Pública, Resolución…»): se muestra una sola vez
    var tit = e.category ? e.title.replace(new RegExp("^" + e.category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*,?\\s*", "i"), "") : e.title;
    if (isSess(e) && /^sesi[oó]n$/i.test(tit)) tit = "";
    var meta = [e.committee, e.place].filter(Boolean).map(esc).join(" · ");
    var more = e.description && e.description !== e.title && !/^trabajos legislativos$/i.test(e.description) ? '<details><summary>' + esc(tt("calMore")) + '</summary><p>' + esc(e.description) + '</p></details>' : '';
    return '<div class="calev' + (isSess(e) ? ' sess' : '') + (e.withdrawn ? ' gone' : '') + '"><span class="calt">' + esc(fmtTime(e.time)) + '</span><div class="calb">' +
      '<span class="calh">' + (e.category ? '<span class="calk">' + esc(e.category) + '</span>' : '') + esc(e.category ? tit : e.title) + '</span>' +
      (e.withdrawn ? '<span class="calx">' + esc(tt("calWithdrawn")) + '</span>' : '') +
      (meta ? '<span class="calm">' + meta + '</span>' : '') +
      (e.chair ? '<span class="calm">' + esc(tt("calChair", { c: e.chair })) + '</span>' : '') +
      (e.measures.length ? '<span class="calm">' + esc(tt("calMeasures")) + ': ' + esc(e.measures.join(", ")) + '</span>' : '') +
      more + (e.url ? '<span class="calm"><a href="' + esc(e.url) + '" target="_blank" rel="noopener">' + esc(tt("calOfficial")) + '</a></span>' : '') + '</div></div>';
  }
  function calDays(evs, docs, today) {
    var days = {}; evs.forEach(function (e) { (days[e.date] = days[e.date] || []).push(e); });
    docs.forEach(function (d) { days[d.date] = days[d.date] || []; });
    return Object.keys(days).sort().map(function (day) {
      var dd = docs.filter(function (d) { return d.date === day; });
      return '<section class="calday' + (day === today ? ' today' : '') + '"><h4>' + esc(calDayLabel(day, today)) + '</h4>' + days[day].map(calEvent).join("") +
        calDocsHtml(dd) + '</section>';
    }).join("");
  }
  function calDocsHtml(dd) {
    return dd.length ? '<div class="caldocs"><span class="calm">' + esc(tt("calDocs")) + ':</span>' + dd.map(function (d) { return '<span><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.title_es) + ' (PDF)</a>' + (d.original ? ' · <a href="' + esc(d.original) + '" target="_blank" rel="noopener">' + esc(tt("calDocOrig")) + '</a>' : '') + '</span>'; }).join("") + '</div>' : '';
  }
  // Un solo evento, con lo mismo que muestra el calendario de su cuerpo (y, si es una sesión, los documentos de ese día), para «Lo más reciente»
  function calOne(ch, date, url) {
    return BateySupabase.calendar(null, 46).then(function (C) {
      var e = C.events.filter(function (e) { return e.chamber === ch && e.date === date && e.url === url; })[0]; if (!e) throw new Error("no está en la base");
      return { html: calEvent(e) + (isSess(e) ? calDocsHtml(C.docs.filter(function (d) { return d.chamber === ch && d.date === date; })) : '') };
    });
  }
  function hxCalRender() {
    var H = HX, box = H && H.el.querySelector(".hxv-cal"); if (!box) return;
    if (CAL.st === "idle") calLoad();
    if (CAL.st === "loading") { box.innerHTML = '<p class="note" aria-live="polite">' + esc(tt("calLoading")) + '</p>'; return; }
    if (CAL.st !== "ok") { box.innerHTML = '<p class="note" aria-live="polite">' + esc(tt("calFail")) + '</p>'; return; }
    var C = CAL.data, today = prNow().day, evs = C.events.filter(function (e) { return e.chamber === H.kind; }), docs = C.docs.filter(function (d) { return d.chamber === H.kind; });
    var fut = evs.filter(function (e) { return e.date >= today; }), past = evs.filter(function (e) { return e.date < today; }).reverse(), pdocs = docs.filter(function (d) { return d.date < today; });
    var h = fut.length ? calDays(fut, docs.filter(function (d) { return d.date >= today; }), today) : '<div class="calempty"><p><b>' + esc(tt("calNone", { b: tt(H.kind === "house" ? "calHouse" : "calSenate") })) + '</b></p><p>' + esc(tt("calNoneP")) + '</p></div>';
    if (past.length || pdocs.length) {
      var byDay = {}; past.forEach(function (e) { (byDay[e.date] = byDay[e.date] || []).push(e); });
      var ds = Object.keys(byDay).concat(pdocs.map(function (d) { return d.date; })).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort().reverse();
      var n = Math.round((new Date(today + "T12:00:00Z") - new Date(C.since + "T12:00:00Z")) / 864e5);
      h += '<details class="calpast"><summary>' + esc(tt("calPast", { n: n, c: past.length })) + '</summary>' + ds.map(function (day) { return calDays(byDay[day] || [], pdocs.filter(function (d) { return d.date === day; }), today); }).join("") + '</details>';
    }
    box.innerHTML = h + '<p class="calnote">' + esc(tt(H.kind === "house" ? "calSrcH" : "calSrc")) + '</p>';
  }
