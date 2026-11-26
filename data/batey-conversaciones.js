// El Batey: conversaciones por ley, legislador y municipio.
//
// Lee y escribe en Supabase (tablas comments, comment_votes, comment_reports,
// moderation_log; ver supabase/migrations/20261126180000_conversaciones.sql).
// La sesión la da window.BateyAuth (data/cuenta.js): user(), state(),
// signIn(), rest(path, {method, body, prefer}) y el evento «batey:auth».
// Sin sesión se puede leer todo lo público; para escribir hay que entrar.
(function (root) {
  "use strict";
  var doc = root.document;
  var el, S = {
    view: "list",          // list | thread | log
    kind: "measure",       // measure | person | municipality
    q: "", limit: 40,
    topic: null,           // { kind, key, title, sub }
    lists: null, counts: {}, comments: [], mine: {}, log: [],
    loading: false, error: null, replyTo: null, reportFor: null, modFor: null, sent: null
  };


  // Estilos propios (aquí y no en index.html para no chocar con otros cambios)
  var CSS = [
    ".bt { gap: 14px !important; }",
    ".bt-head h2 { font-family: var(--f-serif); font-weight: 500; font-size: clamp(26px, 5vw, 34px); line-height: 1.1; margin: 0; }",
    ".bt-head .eyebrow { margin: 0 0 4px; }",
    ".bt-lede { margin: 4px 0 0 !important; color: var(--ink2); max-width: 62ch; }",
    ".bt-tools { display: flex; flex-direction: column; gap: 10px; }",
    ".bt-seg { display: flex !important; flex-wrap: nowrap !important; width: 100%; }",
    ".bt-seg button { all: unset; flex: 1; text-align: center; cursor: pointer; font-size: 13.5px; font-weight: 500; color: var(--ink2); padding: 8px 6px; }",
    ".bt-seg button + button { border-left: 1px solid var(--rule2); }",
    ".bt-seg button.on { background: var(--navy); color: #fff; }",
    ".bt-seg button:focus-visible { outline: 2px solid var(--navy); outline-offset: -2px; }",
    ".bt-find { font: inherit; font-size: 15px; padding: 9px 12px; border: 1px solid var(--rule2); border-radius: 8px; background: #fff; color: var(--ink); width: 100%; box-sizing: border-box; }",
    ".bt-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }",
    ".bt-list li { border-bottom: 1px solid var(--rule); }",
    ".bt-topic { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: 1fr auto; column-gap: 12px; width: 100%; padding: 10px 2px; }",
    ".bt-topic:hover .bt-tt { color: var(--navy); text-decoration: underline; }",
    ".bt-topic:focus-visible { outline: 2px solid var(--navy); outline-offset: 2px; }",
    ".bt-tt { font-weight: 600; color: var(--ink); line-height: 1.3; }",
    ".bt-ts { grid-column: 1; font-size: 13px; color: var(--muted); line-height: 1.35; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }",
    ".bt-tc { grid-column: 2; grid-row: 1 / span 2; align-self: center; font-size: 12px; color: var(--muted); white-space: nowrap; font-variant-numeric: tabular-nums; }",
    ".bt-tc.on { color: var(--navy); font-weight: 600; }",
    ".bt-more { align-self: flex-start; }",
    ".bt-muted, .bt-note { color: var(--muted) !important; font-size: 14px; }",
    ".bt-bar { margin-bottom: -4px; }",
    ".bt-signin, .bt-form, .bt-fail { display: flex; flex-direction: column; gap: 8px; background: #fff; border: 1px solid var(--rule); border-radius: 8px; padding: 12px; }",
    ".bt-signin .btn, .bt-fail .btn { align-self: flex-start; }",
    ".bt-form textarea, .bt-form input, .bt-rf input, .bt-rf select { font: inherit; font-size: 15px; padding: 8px 10px; border: 1px solid var(--rule2); border-radius: 6px; background: #fff; color: var(--ink); width: 100%; box-sizing: border-box; }",
    ".bt-form textarea { resize: vertical; min-height: 76px; }",
    ".bt-srcl { font-size: 12.5px; color: var(--ink2); }",
    ".bt-rules { font-size: 12.5px !important; color: var(--muted) !important; line-height: 1.45; }",
    ".bt-row { display: flex; gap: 8px; flex-wrap: wrap; }",
    ".bt-err { color: #9A2A1F !important; font-size: 13.5px; }",
    ".bt-replying { font-size: 13px; color: var(--ink2); }",
    ".bt-link { all: unset; cursor: pointer; color: var(--navy); font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }",
    ".bt-link:focus-visible { outline: 2px solid var(--navy); outline-offset: 2px; }",
    ".bt-thread { display: flex; flex-direction: column; gap: 10px; }",
    ".bt-group { display: flex; flex-direction: column; gap: 6px; }",
    ".bt-replies { margin-left: 14px; padding-left: 10px; border-left: 2px solid var(--rule); display: flex; flex-direction: column; gap: 6px; }",
    ".bt-c { background: #fff; border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }",
    ".bt-c.gone { background: transparent; border-style: dashed; color: var(--muted); font-size: 13px; font-style: italic; }",
    ".bt-c.hid { border-color: #C9A227; }",
    ".bt-c header { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; }",
    ".bt-c header b { color: var(--ink); } .bt-c time { color: var(--muted); white-space: nowrap; }",
    ".bt-body { color: var(--ink) !important; font-size: 15px; line-height: 1.5; overflow-wrap: anywhere; max-width: none !important; }",
    ".bt-warn { font-size: 12.5px !important; color: #7A5A1F !important; }",
    ".bt-meta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px; }",
    ".bt-chip { font-size: 11.5px; font-weight: 600; border-radius: 999px; padding: 2px 9px; border: 1px solid var(--rule2); color: var(--muted); text-decoration: none; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
    ".bt-chip.t2 { background: #E4EBF4; border-color: #9FB3CC; color: var(--navy); }",
    ".bt-chip.t1 { background: #F4F1E8; color: var(--ink2); }",
    ".bt-chip.t0 { border-style: dashed; }",
    "a.bt-chip:hover { text-decoration: underline; }",
    ".bt-acts { display: flex; flex-wrap: wrap; gap: 2px; margin-left: auto; }",
    ".bt-acts button { all: unset; cursor: pointer; font-size: 12.5px; font-weight: 500; color: var(--ink2); padding: 4px 8px; border-radius: 6px; }",
    ".bt-acts button:hover { background: var(--bg); }",
    ".bt-acts button.on { background: var(--navy); color: #fff; }",
    ".bt-acts button.mod { color: #9A2A1F; }",
    ".bt-acts button:focus-visible { outline: 2px solid var(--navy); }",
    ".bt-n { font-size: 12.5px; color: var(--muted); padding: 4px 8px; }",
    ".bt-rf { display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--rule); padding-top: 8px; }",
    ".bt-rf label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--ink2); }",
    ".bt-ok { font-size: 13px !important; color: #1D6B3A !important; }",
    ".bt-foot { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; border-top: 1px solid var(--rule); padding-top: 10px; font-size: 13px; }",
    ".bt-foot summary { cursor: pointer; color: var(--ink2); font-weight: 600; }",
    ".bt-foot details p { font-size: 13px; line-height: 1.5; margin-top: 6px !important; }",
    ".bt-log { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }",
    ".bt-log li { border-bottom: 1px solid var(--rule); padding: 8px 2px; font-size: 13.5px; color: var(--ink2); }",
    ".bt-log li b { color: var(--ink); } .bt-log time { float: right; color: var(--muted); font-size: 12.5px; }",
    ".bt-log li p { margin: 4px 0 0 !important; font-size: 13px; }",
    "@media (max-width: 520px) { .batey.bt { padding: 16px 14px; } }"
  ].join("\n");
  function addCss() { if (doc.getElementById("bt-css")) return; var s = doc.createElement("style"); s.id = "bt-css"; s.textContent = CSS; doc.head.appendChild(s); }

  // ------------------------------------------------------------------
  // Textos
  // ------------------------------------------------------------------
  var T = {
    es: {
      eyebrow: "Conversación ciudadana", title: "El Batey",
      lede: "Converse sobre leyes, legisladores y municipios. Los comentarios que citan una fuente oficial aparecen primero.",
      kMeasure: "Leyes", kPerson: "Legisladores", kMunicipality: "Municipios",
      find: "Buscar", findMeasure: "Buscar por número de ley, medida o título", findPerson: "Buscar por nombre o distrito", findMunicipality: "Buscar municipio",
      more: "Ver {n} más", none: "No hay resultados.", nComments: "{n} comentarios", oneComment: "1 comentario", noComments: "Sin comentarios",
      back: "Volver", law: "Ley {n}", senate: "Senado", house: "Cámara", district: "Distrito {d}", atLarge: "Por acumulación", mayor: "Alcalde/sa: {m}",
      empty: "Aún no hay comentarios. Puede abrir la conversación.",
      write: "Escriba su comentario", srcLbl: "Fuente (enlace, opcional pero recomendado)", srcPh: "https://…",
      send: "Publicar", sending: "Publicando…", cancel: "Cancelar", reply: "Responder", replyTo: "Respondiendo a {a}",
      signIn: "Entre para comentar, votar «útil» o reportar.", signInBtn: "Entrar o crear cuenta",
      noAuth: "Las cuentas de usuario están por llegar: por ahora la conversación es de solo lectura.",
      rules: "Hable de hechos, leyes y propuestas. Sin insultos, sin datos personales y sin promover candidatos ni partidos. Cite la fuente cuando dé un dato.",
      useful: "Útil", usefulN: "Útil · {n}", report: "Reportar", del: "Borrar", hide: "Ocultar",
      tierOfficial: "Fuente oficial", tierOther: "Con fuente", tierNone: "Sin fuente",
      deleted: "Comentario eliminado por su autor.", hiddenParent: "Comentario oculto por moderación.",
      hiddenMine: "Moderación ocultó este comentario. Solo usted lo ve. El motivo está en el registro de moderación.",
      reportTitle: "¿Por qué reporta este comentario?", reportNote: "Detalle (opcional)", reportSend: "Enviar reporte", reported: "Reporte enviado. Moderación lo revisará.",
      modTitle: "Ocultar comentario: motivo público", modNote: "Nota para el registro público", modSend: "Ocultar y registrar",
      r_insult: "Insultos", r_harassment: "Acoso", r_false_info: "Información falsa", r_spam: "Spam o publicidad", r_personal_data: "Datos personales", r_other: "Otro",
      a_hide: "Ocultó un comentario", a_restore: "Restauró un comentario", a_suspend: "Suspendió una cuenta", a_unsuspend: "Levantó una suspensión", a_dismiss_reports: "Descartó reportes",
      howTitle: "Cómo se ordena", how: "Primero, los comentarios que citan una fuente oficial (dominios .gov, .pr.gov, SUTRA, CEE y Poder Judicial); luego los que citan otra fuente; al final, los que no citan. Dentro de cada grupo, los más votados «útil» y luego los más recientes. Cada persona vota una vez por comentario y no puede votar los suyos.",
      logBtn: "Registro de moderación", logTitle: "Registro de moderación", logLede: "Toda acción de moderación queda aquí, con su motivo y fecha. Este registro no se puede editar ni borrar.", logEmpty: "Aún no hay acciones de moderación.", logComment: "comentario #{n}",
      fail: "La base de datos no respondió; intente más tarde.", retry: "Reintentar", loading: "Cargando…",
      errSignIn: "Hace falta iniciar sesión.", errShort: "El comentario es muy corto.", errUrl: "La fuente debe ser un enlace que empiece con https://"
    },
    en: {
      eyebrow: "Citizen conversation", title: "El Batey",
      lede: "Talk about laws, legislators and municipalities. Comments that cite an official source are shown first.",
      kMeasure: "Laws", kPerson: "Legislators", kMunicipality: "Municipalities",
      find: "Search", findMeasure: "Search by law number, bill or title", findPerson: "Search by name or district", findMunicipality: "Search municipality",
      more: "Show {n} more", none: "No results.", nComments: "{n} comments", oneComment: "1 comment", noComments: "No comments",
      back: "Back", law: "Act {n}", senate: "Senate", house: "House", district: "District {d}", atLarge: "At large", mayor: "Mayor: {m}",
      empty: "No comments yet. You can start the conversation.",
      write: "Write your comment", srcLbl: "Source (link, optional but recommended)", srcPh: "https://…",
      send: "Post", sending: "Posting…", cancel: "Cancel", reply: "Reply", replyTo: "Replying to {a}",
      signIn: "Sign in to comment, vote “useful” or report.", signInBtn: "Sign in or create an account",
      noAuth: "User accounts are coming soon: for now the conversation is read-only.",
      rules: "Discuss facts, laws and proposals. No insults, no personal data and no promoting candidates or parties. Cite your source when you give a figure.",
      useful: "Useful", usefulN: "Useful · {n}", report: "Report", del: "Delete", hide: "Hide",
      tierOfficial: "Official source", tierOther: "Cites a source", tierNone: "No source",
      deleted: "Comment deleted by its author.", hiddenParent: "Comment hidden by moderation.",
      hiddenMine: "Moderation hid this comment. Only you can see it. The reason is in the moderation log.",
      reportTitle: "Why are you reporting this comment?", reportNote: "Details (optional)", reportSend: "Send report", reported: "Report sent. Moderation will review it.",
      modTitle: "Hide comment: public reason", modNote: "Note for the public log", modSend: "Hide and log",
      r_insult: "Insults", r_harassment: "Harassment", r_false_info: "False information", r_spam: "Spam or advertising", r_personal_data: "Personal data", r_other: "Other",
      a_hide: "Hid a comment", a_restore: "Restored a comment", a_suspend: "Suspended an account", a_unsuspend: "Lifted a suspension", a_dismiss_reports: "Dismissed reports",
      howTitle: "How comments are ordered", how: "First, comments citing an official source (.gov and .pr.gov domains, SUTRA, the Elections Commission and the Judicial Branch); then those citing another source; last, those without one. Within each group, the most voted “useful”, then the newest. Each person votes once per comment and cannot vote on their own.",
      logBtn: "Moderation log", logTitle: "Moderation log", logLede: "Every moderation action is recorded here with its reason and date. This log cannot be edited or deleted.", logEmpty: "No moderation actions yet.", logComment: "comment #{n}",
      fail: "The database did not respond; try again later.", retry: "Try again", loading: "Loading…",
      errSignIn: "You need to sign in.", errShort: "The comment is too short.", errUrl: "The source must be a link starting with https://"
    }
  };
  var REASONS = ["insult", "harassment", "false_info", "spam", "personal_data", "other"];
  function lang() { var l = doc.documentElement.lang; return l === "en" ? "en" : "es"; }
  function t(k, v) {
    var s = T[lang()][k]; if (s == null) s = T.es[k];
    return v ? s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; }) : s;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmtDate(s) {
    var d = new Date(s); if (isNaN(d)) return "";
    return d.toLocaleDateString(lang() === "en" ? "en-US" : "es-PR", { day: "numeric", month: "short", year: "numeric" });
  }
  function nfmt(n) { return Number(n).toLocaleString("es-PR"); }
  function fold(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function host(u) { var m = /^https?:\/\/([^\/:?#]+)/i.exec(u || ""); return m ? m[1].replace(/^www\./, "") : ""; }

  // ------------------------------------------------------------------
  // Acceso a la base de datos
  // ------------------------------------------------------------------
  function auth() { return root.BateyAuth || null; }
  function me() { var a = auth(); return a && a.user ? a.user() : null; }
  function isMod() {
    var a = auth(), st = a && a.state ? a.state() : null, roles = (st && st.profile && st.profile.roles) || [];
    return roles.indexOf("moderator") >= 0 || roles.indexOf("admin") >= 0;
  }
  function rest(path, opt) {
    var a = auth();
    if (a && a.rest) return a.rest(path, opt || {});
    // Sin módulo de cuentas: solo lectura pública con la clave publicable
    var C = root.BateySupabase && root.BateySupabase.config;
    if (!C) return Promise.reject(new Error("sin configuración"));
    if (opt && opt.method && opt.method !== "GET") return Promise.reject(new Error(t("errSignIn")));
    return root.fetch(C.url + "/rest/v1/" + path, { headers: { apikey: C.key, Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("Supabase " + r.status); return r.json(); });
  }
  function errMsg(e) {
    var m = String((e && e.message) || e || "");
    if (/JWT|401|sesi[oó]n/i.test(m)) return t("errSignIn");
    return m.length > 160 || !m ? t("fail") : m;
  }

  var TOPIC_COL = { measure: "measure_id", person: "person_id", municipality: "municipality" };
  function countKey(kind, key) { return kind + "|" + key; }

  function loadLists() {
    var D = root.PR_DATA || {};
    var muni = Object.keys((D.mayors && D.mayors.rows) || {}).map(function (n) {
      return { key: n, title: n, sub: D.mayors.rows[n].m ? t("mayor", { m: D.mayors.rows[n].m }) : "", find: fold(n) };
    });
    return Promise.all([
      rest("measures?select=id,code,law_number,title_es,title_en,signed_on&order=signed_on.desc.nullslast,id.desc"),
      rest("memberships?select=body,seat_type,district,party_code,people(id,full_name)&term_id=eq.2025-2029&body=in.(senate,house)&order=id"),
      rest("conversation_counts?select=kind,measure_id,person_id,municipality,comments,last_at").catch(function () { return []; })
    ]).then(function (r) {
      var laws = r[0].map(function (m) {
        var title = (lang() === "en" && m.title_en) || m.title_es || "";
        return { key: m.id, code: m.code, law: m.law_number, title: m.law_number ? t("law", { n: m.law_number }) : m.code,
          sub: (m.law_number ? m.code + " · " : "") + title, find: fold(m.code + " " + (m.law_number || "") + " " + title) };
      });
      var seen = {}, people = [];
      r[1].forEach(function (x) {
        if (!x.people || seen[x.people.id]) return; seen[x.people.id] = 1;
        var where = x.seat_type === "district" ? t("district", { d: x.district }) : t("atLarge");
        var sub = (x.body === "senate" ? t("senate") : t("house")) + " · " + where + " · " + x.party_code;
        people.push({ key: x.people.id, title: x.people.full_name, sub: sub, find: fold(x.people.full_name + " " + sub) });
      });
      people.sort(function (a, b) { return a.title.localeCompare(b.title, "es"); });
      var counts = {};
      r[2].forEach(function (c) { counts[countKey(c.kind, c.measure_id || c.person_id || c.municipality)] = c; });
      S.lists = { measure: laws, person: people, municipality: muni }; S.counts = counts;
    });
  }

  function loadThread() {
    var tp = S.topic, col = TOPIC_COL[tp.kind];
    var q = "comments?select=id,parent_id,author_id,body,source_url,source_tier,useful_count,status,created_at,profiles(display_name)" +
      "&" + col + "=eq." + encodeURIComponent(tp.key) + "&order=created_at.asc&limit=500";
    var u = me();
    return Promise.all([
      rest(q),
      u ? rest("comment_votes?select=comment_id").catch(function () { return []; }) : Promise.resolve([])
    ]).then(function (r) {
      S.comments = r[0]; S.mine = {};
      r[1].forEach(function (v) { S.mine[v.comment_id] = 1; });
    });
  }

  function loadLog() {
    return rest("moderation_log?select=id,action,comment_id,reason,note,at&order=at.desc&limit=200").then(function (r) { S.log = r; });
  }

  function run(p) {
    S.loading = true; S.error = null; render();
    return p.then(function () { S.loading = false; render(); }, function (e) { S.loading = false; S.error = errMsg(e); render(); });
  }

  // ------------------------------------------------------------------
  // Vistas
  // ------------------------------------------------------------------
  function head() {
    return '<header class="bt-head"><p class="eyebrow">' + esc(t("eyebrow")) + '</p><h2 id="bateyT">' + esc(t("title")) + '</h2><p class="bt-lede">' + esc(t("lede")) + "</p></header>";
  }
  function countLbl(c) { return !c ? t("noComments") : c.comments === 1 ? t("oneComment") : t("nComments", { n: nfmt(c.comments) }); }

  function viewList() {
    var kinds = [["measure", "kMeasure"], ["person", "kPerson"], ["municipality", "kMunicipality"]];
    var seg = '<div class="seg bt-seg" role="tablist">' + kinds.map(function (k) {
      return '<button type="button" role="tab" data-kind="' + k[0] + '" aria-selected="' + (S.kind === k[0]) + '"' + (S.kind === k[0] ? ' class="on"' : "") + ">" + esc(t(k[1])) + "</button>";
    }).join("") + "</div>";
    var ph = { measure: "findMeasure", person: "findPerson", municipality: "findMunicipality" }[S.kind];
    var find = '<label class="sr" for="btFind">' + esc(t("find")) + '</label><input id="btFind" class="bt-find" type="search" autocomplete="off" placeholder="' + esc(t(ph)) + '" value="' + esc(S.q) + '">';
    var body;
    if (S.error) body = failBox();
    else if (!S.lists) body = '<p class="bt-muted">' + esc(t("loading")) + "</p>";
    else {
      var q = fold(S.q).trim(), all = S.lists[S.kind].filter(function (x) { return !q || x.find.indexOf(q) >= 0; });
      // Primero los hilos con actividad reciente, luego el orden natural
      var withC = all.filter(function (x) { return S.counts[countKey(S.kind, x.key)]; })
        .sort(function (a, b) { return S.counts[countKey(S.kind, b.key)].last_at < S.counts[countKey(S.kind, a.key)].last_at ? -1 : 1; });
      var rest_ = all.filter(function (x) { return !S.counts[countKey(S.kind, x.key)]; });
      var rows = withC.concat(rest_), shown = rows.slice(0, S.limit);
      body = rows.length ? '<ul class="bt-list">' + shown.map(function (x) {
        var c = S.counts[countKey(S.kind, x.key)];
        return '<li><button type="button" class="bt-topic" data-key="' + esc(x.key) + '"><span class="bt-tt">' + esc(x.title) + '</span>' +
          (x.sub ? '<span class="bt-ts">' + esc(x.sub) + "</span>" : "") +
          '<span class="bt-tc' + (c ? " on" : "") + '">' + esc(countLbl(c)) + "</span></button></li>";
      }).join("") + "</ul>" + (rows.length > S.limit ? '<button type="button" class="btn bt-more" data-act="more">' + esc(t("more", { n: nfmt(Math.min(40, rows.length - S.limit)) })) + "</button>" : "")
        : '<p class="bt-muted">' + esc(t("none")) + "</p>";
    }
    return head() + '<div class="bt-tools">' + seg + find + "</div>" + body + foot();
  }

  function foot() {
    return '<footer class="bt-foot"><details><summary>' + esc(t("howTitle")) + "</summary><p>" + esc(t("how")) + '</p></details><button type="button" class="bt-link" data-act="log">' + esc(t("logBtn")) + "</button></footer>";
  }
  function failBox() {
    return '<div class="bt-fail"><p>' + esc(S.error) + '</p><button type="button" class="btn" data-act="retry">' + esc(t("retry")) + "</button></div>";
  }

  function tierChip(c) {
    if (!c.source_url) return '<span class="bt-chip t0">' + esc(t("tierNone")) + "</span>";
    var lbl = c.source_tier === 2 ? t("tierOfficial") : t("tierOther");
    return '<a class="bt-chip t' + c.source_tier + '" href="' + esc(c.source_url) + '" target="_blank" rel="noopener nofollow ugc">' + esc(lbl) + " · " + esc(host(c.source_url)) + "</a>";
  }

  function commentHtml(c, isReply) {
    var u = me(), mine = u && c.author_id === u.id, name = (c.profiles && c.profiles.display_name) || "—";
    if (c.status === "deleted") return '<article class="bt-c gone" id="btc' + c.id + '"><p>' + esc(t("deleted")) + "</p></article>";
    var acts = [];
    if (c.status === "visible") {
      if (!isReply) acts.push('<button type="button" data-act="reply" data-id="' + c.id + '">' + esc(t("reply")) + "</button>");
      if (!mine) acts.push('<button type="button" data-act="useful" data-id="' + c.id + '" aria-pressed="' + !!S.mine[c.id] + '"' + (S.mine[c.id] ? ' class="on"' : "") + ">" + esc(c.useful_count ? t("usefulN", { n: nfmt(c.useful_count) }) : t("useful")) + "</button>");
      else if (c.useful_count) acts.push('<span class="bt-n">' + esc(t("usefulN", { n: nfmt(c.useful_count) })) + "</span>");
      if (!mine && u) acts.push('<button type="button" data-act="report" data-id="' + c.id + '">' + esc(t("report")) + "</button>");
      if (mine) acts.push('<button type="button" data-act="del" data-id="' + c.id + '">' + esc(t("del")) + "</button>");
      if (!mine && isMod()) acts.push('<button type="button" class="mod" data-act="mod" data-id="' + c.id + '">' + esc(t("hide")) + "</button>");
    }
    var extra = "";
    if (S.reportFor === c.id) extra = reasonForm("report", c.id);
    else if (S.modFor === c.id) extra = reasonForm("mod", c.id);
    else if (S.sent === c.id) extra = '<p class="bt-ok">' + esc(t("reported")) + "</p>";
    return '<article class="bt-c' + (c.status === "hidden" ? " hid" : "") + '" id="btc' + c.id + '">' +
      '<header><b>' + esc(name) + "</b><time datetime=\"" + esc(c.created_at) + '">' + esc(fmtDate(c.created_at)) + "</time></header>" +
      (c.status === "hidden" ? '<p class="bt-warn">' + esc(t("hiddenMine")) + "</p>" : "") +
      '<p class="bt-body">' + esc(c.body).replace(/\n/g, "<br>") + "</p>" +
      '<div class="bt-meta">' + tierChip(c) + '<span class="bt-acts">' + acts.join("") + "</span></div>" + extra + "</article>";
  }

  function reasonForm(which, id) {
    var opts = REASONS.map(function (r) { return '<option value="' + r + '">' + esc(t("r_" + r)) + "</option>"; }).join("");
    return '<form class="bt-rf" data-form="' + which + '" data-id="' + id + '"><label>' + esc(t(which === "mod" ? "modTitle" : "reportTitle")) + '<select name="reason">' + opts + "</select></label>" +
      '<label>' + esc(t(which === "mod" ? "modNote" : "reportNote")) + '<input name="note" maxlength="500"></label>' +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t(which === "mod" ? "modSend" : "reportSend")) + '</button><button class="btn" type="button" data-act="cancel">' + esc(t("cancel")) + "</button></div></form>";
  }

  function composer() {
    var a = auth(), u = me();
    if (!a) return '<p class="bt-note">' + esc(t("noAuth")) + "</p>";
    if (!u) return '<div class="bt-signin"><p>' + esc(t("signIn")) + '</p><button type="button" class="btn primary" data-act="signin">' + esc(t("signInBtn")) + "</button></div>";
    var parent = S.replyTo && S.comments.filter(function (c) { return c.id === S.replyTo; })[0];
    return '<form class="bt-form" data-form="post">' +
      (parent ? '<p class="bt-replying">' + esc(t("replyTo", { a: (parent.profiles && parent.profiles.display_name) || "—" })) + ' <button type="button" class="bt-link" data-act="noreply">' + esc(t("cancel")) + "</button></p>" : "") +
      '<label class="sr" for="btBody">' + esc(t("write")) + '</label><textarea id="btBody" name="body" rows="3" maxlength="2000" placeholder="' + esc(t("write")) + '" required></textarea>' +
      '<label class="bt-srcl" for="btSrc">' + esc(t("srcLbl")) + '</label><input id="btSrc" name="src" type="url" inputmode="url" maxlength="500" placeholder="' + esc(t("srcPh")) + '">' +
      '<p class="bt-rules">' + esc(t("rules")) + '</p><div class="bt-row"><button class="btn primary" type="submit">' + esc(t("send")) + "</button></div>" +
      '<p class="bt-err" role="alert" hidden></p></form>';
  }

  function viewThread() {
    var tp = S.topic, body;
    if (S.error) body = failBox();
    else if (S.loading && !S.comments.length) body = '<p class="bt-muted">' + esc(t("loading")) + "</p>";
    else {
      var byId = {}, tops = [], kids = {};
      S.comments.forEach(function (c) { byId[c.id] = c; });
      S.comments.forEach(function (c) {
        if (c.parent_id == null) tops.push(c);
        else (kids[c.parent_id] = kids[c.parent_id] || []).push(c);
      });
      // Respuestas a un comentario oculto: se muestra el hueco
      Object.keys(kids).forEach(function (p) { if (!byId[p]) tops.push({ id: +p, ghost: true, source_tier: -1, useful_count: 0, created_at: kids[p][0].created_at }); });
      tops = tops.filter(function (c) { return c.status !== "deleted" || kids[c.id]; });
      tops.sort(function (a, b) {
        return (b.source_tier - a.source_tier) || (b.useful_count - a.useful_count) || (a.created_at < b.created_at ? 1 : -1);
      });
      body = tops.length ? '<div class="bt-thread">' + tops.map(function (c) {
        var top = c.ghost ? '<article class="bt-c gone"><p>' + esc(t("hiddenParent")) + "</p></article>" : commentHtml(c, false);
        var rs = (kids[c.id] || []).map(function (r) { return commentHtml(r, true); }).join("");
        return '<div class="bt-group">' + top + (rs ? '<div class="bt-replies">' + rs + "</div>" : "") + "</div>";
      }).join("") + "</div>" : '<p class="bt-muted">' + esc(t("empty")) + "</p>";
    }
    return '<div class="bt-bar"><button type="button" class="btn" data-act="back">← ' + esc(t("back")) + "</button></div>" +
      '<header class="bt-head"><p class="eyebrow">' + esc(t({ measure: "kMeasure", person: "kPerson", municipality: "kMunicipality" }[tp.kind])) + '</p><h2 id="bateyT">' + esc(tp.title) + "</h2>" +
      (tp.sub ? '<p class="bt-lede">' + esc(tp.sub) + "</p>" : "") + "</header>" + composer() + body + foot();
  }

  function viewLog() {
    var body = S.error ? failBox() : S.loading ? '<p class="bt-muted">' + esc(t("loading")) + "</p>" :
      S.log.length ? '<ol class="bt-log">' + S.log.map(function (x) {
        return "<li><b>" + esc(t("a_" + x.action)) + "</b>" + (x.comment_id ? " · " + esc(t("logComment", { n: x.comment_id })) : "") +
          " · " + esc(t("r_" + x.reason)) + '<time datetime="' + esc(x.at) + '">' + esc(fmtDate(x.at)) + "</time>" +
          (x.note ? "<p>" + esc(x.note) + "</p>" : "") + "</li>";
      }).join("") + "</ol>" : '<p class="bt-muted">' + esc(t("logEmpty")) + "</p>";
    return '<div class="bt-bar"><button type="button" class="btn" data-act="back">← ' + esc(t("back")) + "</button></div>" +
      '<header class="bt-head"><p class="eyebrow">' + esc(t("title")) + '</p><h2 id="bateyT">' + esc(t("logTitle")) + '</h2><p class="bt-lede">' + esc(t("logLede")) + "</p></header>" + body;
  }

  function render() {
    if (!el) return;
    var f = doc.activeElement && doc.activeElement.id === "btFind", pos = f ? doc.activeElement.selectionStart : 0;
    var draft = el.querySelector("#btBody"), src = el.querySelector("#btSrc");
    var keep = draft ? [draft.value, src && src.value] : null;
    el.innerHTML = S.view === "thread" ? viewThread() : S.view === "log" ? viewLog() : viewList();
    if (keep && el.querySelector("#btBody")) { el.querySelector("#btBody").value = keep[0]; if (el.querySelector("#btSrc")) el.querySelector("#btSrc").value = keep[1] || ""; }
    if (f) { var i = el.querySelector("#btFind"); i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} }
  }

  // ------------------------------------------------------------------
  // Acciones
  // ------------------------------------------------------------------
  function open(kind, key) {
    var L = S.lists && S.lists[kind], it = L && L.filter(function (x) { return String(x.key) === String(key); })[0];
    S.topic = { kind: kind, key: key, title: it ? it.title : String(key), sub: it ? it.sub : "" };
    S.view = "thread"; S.comments = []; S.replyTo = S.reportFor = S.modFor = S.sent = null;
    root.scrollTo(0, 0);
    return run(loadThread());
  }
  function back() {
    var was = S.view; S.view = "list"; S.error = null; render();
    if (was === "thread") loadLists().then(render, function () {});
  }
  function post(form) {
    var errEl = form.querySelector(".bt-err"), body = form.body.value.trim(), src = form.src.value.trim();
    function err(m) { errEl.textContent = m; errEl.hidden = false; }
    if (body.length < 2) return err(t("errShort"));
    if (src && !/^https?:\/\/\S+$/i.test(src)) return err(t("errUrl"));
    var row = { kind: S.topic.kind, body: body };
    row[TOPIC_COL[S.topic.kind]] = S.topic.key;
    if (src) row.source_url = src;
    if (S.replyTo) row.parent_id = S.replyTo;
    var btn = form.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = t("sending");
    rest("comments", { method: "POST", body: row, prefer: "return=minimal" }).then(function () {
      form.body.value = ""; form.src.value = ""; S.replyTo = null;
      return loadThread();
    }).then(render, function (e) { btn.disabled = false; btn.textContent = t("send"); err(errMsg(e)); });
  }
  function act(a, id, target) {
    var u = me();
    if (a === "signin") { var A = auth(); if (A && A.signIn) A.signIn(); return; }
    if (a === "back") return back();
    if (a === "retry") { S.error = null; return S.view === "thread" ? run(loadThread()) : S.view === "log" ? run(loadLog()) : run(loadLists()); }
    if (a === "more") { S.limit += 40; return render(); }
    if (a === "log") { S.view = "log"; root.scrollTo(0, 0); return run(loadLog()); }
    if (a === "noreply") { S.replyTo = null; return render(); }
    if (a === "cancel") { S.reportFor = S.modFor = null; return render(); }
    if (!u) { var B = auth(); if (B && B.signIn) B.signIn(); return; }
    if (a === "reply") { S.replyTo = id; render(); var tx = el.querySelector("#btBody"); if (tx) { tx.focus(); tx.scrollIntoView({ block: "center" }); } return; }
    if (a === "report") { S.reportFor = id; S.modFor = S.sent = null; return render(); }
    if (a === "mod") { S.modFor = id; S.reportFor = S.sent = null; return render(); }
    if (a === "useful") {
      var on = !!S.mine[id], c = S.comments.filter(function (x) { return x.id === id; })[0];
      target.disabled = true;
      var p = on ? rest("comment_votes?comment_id=eq." + id, { method: "DELETE" }) : rest("comment_votes", { method: "POST", body: { comment_id: id }, prefer: "return=minimal" });
      return p.then(function () { if (on) delete S.mine[id]; else S.mine[id] = 1; if (c) c.useful_count += on ? -1 : 1; render(); },
        function (e) { target.disabled = false; S.error = null; root.console && console.warn(errMsg(e)); render(); });
    }
    if (a === "del") {
      return rest("rpc/delete_my_comment", { method: "POST", body: { p_id: id } }).then(loadThread).then(render, function (e) { S.error = errMsg(e); render(); });
    }
  }
  function submitReason(form) {
    var id = +form.dataset.id, reason = form.reason.value, note = form.note.value.trim() || null, p;
    if (form.dataset.form === "report") p = rest("comment_reports", { method: "POST", body: { comment_id: id, reason: reason, note: note }, prefer: "return=minimal" });
    else p = rest("rpc/moderate", { method: "POST", body: { p_action: "hide", p_reason: reason, p_comment: id, p_note: note } });
    form.querySelector("[type=submit]").disabled = true;
    p.then(function () {
      var wasReport = form.dataset.form === "report";
      S.reportFor = S.modFor = null; S.sent = wasReport ? id : null;
      return wasReport ? null : loadThread();
    }).then(render, function (e) {
      // Un segundo reporte de la misma persona choca con la regla «uno por persona»: se trata como enviado
      if (e && (e.code === "23505" || /duplicate|409/.test(String(e.message)))) { S.reportFor = null; S.sent = id; return render(); }
      form.querySelector("[type=submit]").disabled = false; S.error = errMsg(e); render();
    });
  }

  // ------------------------------------------------------------------
  // Arranque
  // ------------------------------------------------------------------
  function mount(node) {
    addCss(); el = node; el.classList.add("bt"); el.removeAttribute("aria-labelledby"); el.setAttribute("aria-labelledby", "bateyT");
    el.addEventListener("click", function (e) {
      var k = e.target.closest("[data-kind]");
      if (k) { S.kind = k.dataset.kind; S.q = ""; S.limit = 40; return render(); }
      var tp = e.target.closest(".bt-topic");
      if (tp) { var key = tp.dataset.key; return open(S.kind, S.kind === "municipality" ? key : +key); }
      var b = e.target.closest("[data-act]");
      if (b) { e.preventDefault(); act(b.dataset.act, b.dataset.id ? +b.dataset.id : null, b); }
    });
    el.addEventListener("input", function (e) { if (e.target.id === "btFind") { S.q = e.target.value; S.limit = 40; render(); } });
    el.addEventListener("submit", function (e) {
      var f = e.target; e.preventDefault();
      if (f.dataset.form === "post") post(f); else submitReason(f);
    });
    // Cambio de idioma de la página (index.html cambia <html lang>)
    if (root.MutationObserver) new MutationObserver(function () { if (S.lists) loadLists().then(render, render); else render(); })
      .observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
    // Cambio de sesión: los votos propios y los botones dependen de ella
    root.addEventListener("batey:auth", function () { if (S.view === "thread") loadThread().then(render, render); else render(); });
    render();
    // Se carga al abrir la pestaña por primera vez, para no pesar en la portada
    var started = false;
    function maybeStart() {
      if (started || doc.body.getAttribute("data-tab") !== "batey") return;
      started = true; run(loadLists());
    }
    new (root.MutationObserver || function () { this.observe = function () {}; })(maybeStart).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
    maybeStart();
  }

  root.BateyConversaciones = {
    // Para enlazar desde otras ventanas: BateyConversaciones.open("measure", 123)
    open: function (kind, key) { return (S.lists ? Promise.resolve() : loadLists()).then(function () { return open(kind, key); }); },
    _state: S
  };
  function boot() { var n = doc.getElementById("batey"); if (n) mount(n); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
