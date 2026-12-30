  // ---------- calendario de la Cámara y el Senado (Supabase: legislative_events) ----------
  var CAL_TERM = "2025", CAL = { st: "idle", data: null };
  function calLoad() {
    if (CAL.st !== "idle" || !window.BateySupabase || !BateySupabase.calendar) return;
    CAL.st = "loading";
    // desde el día 1 de este mes (los meses anteriores se piden al llegar a ellos)
    BateySupabase.calendar(null, +prNow().day.slice(8) - 1).then(function (d) { CAL.st = "ok"; CAL.data = d; calRefresh(); }, function () { CAL.st = "fail"; calRefresh(); });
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
    return lang === "es" ? ((h % 12) || 12) + ":" + m + (h < 12 ? " am" : " pm") : ((h % 12) || 12) + ":" + m + (h < 12 ? " AM" : " PM");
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
  function calFmt(day, o) { o.timeZone = "UTC"; return new Date(day + "T12:00:00Z").toLocaleDateString(lang === "es" ? "es-PR" : "en-US", o); }
  function calDayLabel(day, today) {
    var diff = Math.round((new Date(day + "T12:00:00Z") - new Date(today + "T12:00:00Z")) / 864e5);
    return (diff === 0 ? tt("calToday") + ", " : diff === 1 ? tt("calTomorrow") + ", " : "") + calFmt(day, { weekday: "long", day: "numeric", month: "long" });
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
  function calDocsHtml(dd) {
    return dd.length ? '<div class="caldocs"><span class="calm">' + esc(tt("calDocs")) + ':</span>' + dd.map(function (d) { if (d._k == null) d._k = DOCV.push(d) - 1; return '<button type="button" class="lnk" data-docv="' + d._k + '">' + esc(d.title_es) + ' (PDF)</button>'; }).join("") + '</div>' : '';
  }
  // Un solo evento, con lo mismo que muestra el calendario de su cuerpo (y, si es una sesión, los documentos de ese día), para «Lo más reciente»
  function calOne(ch, date, url) {
    return BateySupabase.calendar(null, 46).then(function (C) {
      var e = C.events.filter(function (e) { return e.chamber === ch && e.date === date && e.url === url; })[0]; if (!e) throw new Error("no está en la base");
      return { html: calEvent(e) + (isSess(e) ? calDocsHtml(C.docs.filter(function (d) { return d.chamber === ch && d.date === date; })) : '') };
    });
  }
  // ---------- calendario de mes (pedido del dueño, 29 dic. 2026): el mes con un punto por tipo de actividad y, debajo o al lado, el día escogido ----------
  // Primer mes con eventos en la app: el Senado, desde el comienzo del cuatrienio; la Cámara solo publica los suyos desde agosto de 2025
  var CAL_MIN = { senate: "2025-01", house: "2025-08" }, CALM = {}, CALV = {};
  function calKind(e) { return isSess(e) ? "s" : /^vista p[uú]blica/i.test(e.category || e.title) ? "v" : "o"; }
  function calAdd(ym, n) { return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1)).toISOString().slice(0, 7); }
  // Eventos de un mes: los de este mes en adelante ya están en CAL.data; uno anterior se pide a la base la primera vez
  function calMonthData(ym) {
    if (ym >= CAL.data.since.slice(0, 7)) return { st: "ok", d: CAL.data };
    var M = CALM[ym];
    if (!M) {
      M = CALM[ym] = { st: "loading" };
      BateySupabase.calMonth(ym).then(function (d) { M.st = "ok"; M.d = d; calRefresh(); }, function () { M.st = "fail"; calRefresh(); });
    }
    return M;
  }
  function calDayHtml(ch, sel, today, evs, docs, next) {
    var on = evs.filter(function (e) { return !e.withdrawn; }).length, b = tt(ch === "house" ? "calHouse" : "calSenate");
    var h = '<h4>' + esc(calDayLabel(sel, today)) + (on ? ' <small>' + esc(on === 1 ? tt("calN1") : tt("calN", { n: on })) + '</small>' : '') + '</h4>' + evs.map(calEvent).join("") + calDocsHtml(docs);
    if (!evs.length && !docs.length) h += '<p>' + esc(sel < today ? tt("calNoneB") : sel === today ? tt("calNone0") : tt("calNone") + " " + tt("calNoneP", { b: b })) + '</p>';
    if (!on && sel >= today && next && next !== sel) h += '<button type="button" class="calnx" data-cald="' + next + '"><small>' + esc(tt("calNextUp")) + '</small><span>' + esc(calDayLabel(next, today)) + '</span></button>';
    return h;
  }
  function hxCalRender(focus) {
    var H = HX, box = H && H.el.querySelector(".hxv-cal"); if (!box) return;
    if (CAL.st === "idle") calLoad();
    if (CAL.st === "loading") { box.innerHTML = '<p class="note" aria-live="polite">' + esc(tt("calLoading")) + '</p>'; return; }
    if (CAL.st !== "ok") { box.innerHTML = '<p class="note" aria-live="polite">' + esc(tt("calFail")) + '</p>'; return; }
    var ch = H.kind, today = prNow().day, now = today.slice(0, 7), V = CALV[ch] || (CALV[ch] = { m: now, d: today });
    var mine = function (x) { return x.chamber === ch; }, soon = CAL.data.events.filter(function (e) { return mine(e) && !e.withdrawn && e.date > today; });
    var last = soon.length ? soon[soon.length - 1].date.slice(0, 7) : now, max = last > calAdd(now, 1) ? last : calAdd(now, 1);
    var M = calMonthData(V.m), ok = M.st === "ok", days = {}, g = "", i;
    if (ok) M.d.events.forEach(function (e) { if (mine(e) && e.date.slice(0, 7) === V.m) (days[e.date] = days[e.date] || []).push(e); });
    // Al llegar a un mes: hoy, si es este; si no, su primer día con actividad
    if (!V.d && ok) V.d = V.m === now ? today : Object.keys(days).sort()[0] || V.m + "-01";
    var n = new Date(Date.UTC(+V.m.slice(0, 4), +V.m.slice(5), 0)).getUTCDate(), first = new Date(V.m + "-01T12:00:00Z").getUTCDay();
    for (i = 0; i < 7; i++) g += '<i aria-hidden="true">' + esc(calFmt("2026-02-0" + (i + 1), { weekday: "narrow" })) + '</i>';
    for (i = 1; i <= n; i++) {
      var d = V.m + "-" + (i < 10 ? "0" : "") + i, es = (days[d] || []).filter(function (e) { return !e.withdrawn; }), ks = es.map(calKind);
      g += '<button type="button" class="cald' + (es.length ? ' has' : '') + (d === today ? ' now' : '') + '" data-cald="' + d + '" aria-pressed="' + (d === V.d) + '"' + (d === today ? ' aria-current="date"' : '') + (i === 1 ? ' style="grid-column-start:' + (first + 1) + '"' : '') +
        ' aria-label="' + esc(calDayLabel(d, today) + (ok ? ": " + (es.length === 1 ? tt("calN1") : es.length ? tt("calN", { n: es.length }) : tt("calN0")) : "")) + '"><b>' + i + '</b><span class="calp">' +
        ["s", "v", "o"].filter(function (k) { return ks.indexOf(k) >= 0; }).map(function (k) { return '<i class="k-' + k + '"></i>'; }).join("") + '</span></button>';
    }
    var arrow = function (k, lab, path, off) { return '<button type="button" data-calm="' + k + '" aria-label="' + esc(tt(lab)) + '" title="' + esc(tt(lab)) + '"' + (off ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg></button>'; };
    var key = function (k, lab) { return '<span><i class="k-' + k + '"></i>' + esc(tt(lab)) + '</span>'; };
    box.innerHTML = '<div class="calmo"><div><div class="calhd"><h4 aria-live="polite">' + esc(calFmt(V.m + "-01", { month: "long", year: "numeric" })) + '</h4>' +
      (V.d !== today ? '<button type="button" class="calto" data-cald="' + today + '">' + esc(tt("calToday")) + '</button>' : '') +
      arrow(-1, "calPrevM", "M15 5l-7 7 7 7", V.m <= CAL_MIN[ch]) + arrow(1, "calNextM", "M9 5l7 7-7 7", V.m >= max) + '</div><div class="calg">' + g + '</div>' +
      '<p class="calkey">' + key("s", "calKs") + key("v", "calKv") + key("o", ch === "house" ? "calKoH" : "calKoS") + '</p></div><section class="calsel" aria-live="polite">' +
      (ok ? calDayHtml(ch, V.d, today, days[V.d] || [], M.d.docs.filter(function (x) { return mine(x) && x.date === V.d; }), soon.length ? soon[0].date : null)
        : '<p>' + esc(tt(M.st === "fail" ? "calFail" : "calLoading")) + '</p>') +
      '</section></div><p class="calnote">' + esc(tt(ch === "house" ? "calSrcH" : "calSrc")) + '</p>';
    box.onclick = function (e) {
      var b = e.target.closest("[data-cald], [data-calm]"); if (!b || b.disabled) return;
      if (b.dataset.calm) { V.m = calAdd(V.m, +b.dataset.calm); V.d = null; if (CALM[V.m] && CALM[V.m].st === "fail") delete CALM[V.m]; hxCalRender('[data-calm="' + b.dataset.calm + '"]'); }
      else { V.d = b.dataset.cald; V.m = V.d.slice(0, 7); hxCalRender('.cald[data-cald="' + V.d + '"]'); }
    };
    if (focus) { var f = box.querySelector(focus); if (f && !f.disabled) f.focus({ preventScroll: true }); }
  }
