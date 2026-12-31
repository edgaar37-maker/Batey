// El Batey: red social para iniciativas de pueblo (aprobado por el dueño, 29 dic. 2026).
//
// Una publicación (topics) es del país o de un pueblo, puede abrir una
// iniciativa («Me apunto») y puede amarrar leyes, órdenes o eventos. Al tocar
// una ley se ven las publicaciones que la citan. No hay conversaciones sobre
// personas. El orden lo da la función batey_feed (20261230030000). Tablas:
// initiatives, initiative_members, topic_likes, topic_reports, topics, topic_links, comments,
// comment_votes, comment_reports, moderation_log (ver
// supabase/migrations/20261126190000_temas.sql).
// La sesión la da window.BateyAuth (data/cuenta.js): user(), state(),
// signIn(), rest(path, {method, body, prefer}) y el evento «batey:auth».
// Sin sesión se puede leer todo lo público; para escribir hay que entrar.
(function (root) {
  "use strict";
  var doc = root.document;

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
    ".bt-seg button:focus-visible { outline: 2px solid var(--link); outline-offset: -2px; }",
    ".bt-find { font: inherit; font-size: 15px; padding: 9px 12px; border: 1px solid var(--rule2); border-radius: 8px; background: var(--card); color: var(--ink); width: 100%; box-sizing: border-box; }",
    ".bt-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }",
    ".bt-list li { border-bottom: 1px solid var(--rule); }",
    ".bt-topic { all: unset; box-sizing: border-box; cursor: pointer; display: grid; grid-template-columns: 1fr auto; column-gap: 12px; width: 100%; padding: 10px 2px; }",
    ".bt-topic:hover .bt-tt { color: var(--link); text-decoration: underline; }",
    ".bt-topic:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-tt { font-family: var(--f-serif); font-size: 17.5px; font-weight: 600; color: var(--ink); line-height: 1.3; }",
    ".bt-ts { grid-column: 1; font-size: 13px; color: var(--muted); line-height: 1.35; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }",
    ".bt-tc { grid-column: 2; grid-row: 1 / span 2; align-self: center; font-size: 12px; color: var(--muted); white-space: nowrap; font-variant-numeric: tabular-nums; }",
    ".bt-tc.on { color: var(--link); font-weight: 600; }",
    ".bt-more { align-self: flex-start; }",
    ".bt-muted, .bt-note { color: var(--muted) !important; font-size: 14px; }",
    ".bt-bar { margin-bottom: -4px; }",
    ".bt-signin, .bt-form, .bt-fail { display: flex; flex-direction: column; gap: 8px; background: var(--card); border: 1px solid var(--rule); border-radius: 8px; padding: 12px; }",
    ".bt-signin .btn, .bt-fail .btn { align-self: flex-start; }",
    ".bt-form textarea, .bt-form input, .bt-rf input, .bt-rf select { font: inherit; font-size: 15px; padding: 8px 10px; border: 1px solid var(--rule2); border-radius: 6px; background: var(--card); color: var(--ink); width: 100%; box-sizing: border-box; }",
    ".bt-form textarea { resize: vertical; min-height: 76px; }",
    ".bt-srcl { font-size: 12.5px; color: var(--ink2); }",
    ".bt-rules { font-size: 12.5px !important; color: var(--muted) !important; line-height: 1.45; }",
    ".bt-row { display: flex; gap: 8px 14px; flex-wrap: wrap; align-items: center; }",
    ".bt-err { color: var(--t-9A2A1F, #9A2A1F) !important; font-size: 13.5px; }",
    ".bt-replying { font-size: 13px; color: var(--ink2); }",
    ".bt-link { all: unset; cursor: pointer; color: var(--link); font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }",
    ".bt-link:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-thread { display: flex; flex-direction: column; gap: 10px; }",
    ".bt-group { display: flex; flex-direction: column; gap: 6px; }",
    ".bt-replies { margin-left: 14px; padding-left: 10px; border-left: 2px solid var(--rule); display: flex; flex-direction: column; gap: 6px; }",
    ".bt-c { background: var(--card); border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }",
    ".bt-c.gone { background: transparent; border-style: dashed; color: var(--muted); font-size: 13px; font-style: italic; }",
    ".bt-c.hid { border-color: var(--c-C9A227, #C9A227); }",
    ".bt-c header { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; }",
    ".bt-c header b { color: var(--ink); } .bt-c time { color: var(--muted); white-space: nowrap; }",
    ".bt-body { color: var(--ink) !important; font-family: var(--f-serif); font-size: 16.5px; line-height: 1.5; overflow-wrap: anywhere; max-width: none !important; }",
    ".bt-warn { font-size: 12.5px !important; color: var(--t-7A5A1F, #7A5A1F) !important; }",
    ".bt-meta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px; }",
    ".bt-chip { font-size: 11.5px; font-weight: 600; border-radius: 999px; padding: 2px 9px; border: 1px solid var(--rule2); color: var(--muted); text-decoration: none; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
    ".bt-chip.t2 { background: var(--c-E4EBF4, #E2EAEB); border-color: var(--c-9FB3CC, #9FB7BE); color: var(--link); }",
    ".bt-chip.t1 { background: var(--bg); color: var(--ink2); }",
    ".bt-chip.t0 { border-style: dashed; }",
    "a.bt-chip:hover { text-decoration: underline; }",
    ".bt-acts { display: flex; flex-wrap: wrap; gap: 2px; margin-left: auto; }",
    ".bt-acts button { all: unset; cursor: pointer; font-size: 12.5px; font-weight: 500; color: var(--ink2); padding: 4px 8px; border-radius: 6px; }",
    ".bt-acts button:hover { background: var(--bg); }",
    ".bt-acts button.on { background: var(--navy); color: #fff; }",
    ".bt-acts button.mod { color: var(--t-9A2A1F, #9A2A1F); }",
    ".bt-acts button:focus-visible { outline: 2px solid var(--link); }",
    ".bt-n { font-size: 12.5px; color: var(--muted); padding: 4px 8px; }",
    ".bt-rf { display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--rule); padding-top: 8px; }",
    ".bt-rf label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--ink2); }",
    ".bt-ok { font-size: 13px !important; color: var(--t-1D6B3A, #1D6B3A) !important; }",
    ".bt-foot { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; border-top: 1px solid var(--rule); padding-top: 10px; font-size: 13px; }",
    ".bt-foot summary { cursor: pointer; color: var(--ink2); font-weight: 600; }",
    ".bt-foot details p { font-size: 13px; line-height: 1.5; margin-top: 6px !important; }",
    ".bt-log { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--rule); }",
    ".bt-log li { border-bottom: 1px solid var(--rule); padding: 8px 2px; font-size: 13.5px; color: var(--ink2); }",
    ".bt-log li b { color: var(--ink); } .bt-log time { float: right; color: var(--muted); font-size: 12.5px; }",
    ".bt-log li p { margin: 4px 0 0 !important; font-size: 13px; }",
    ".batey.bt { background: transparent; border: 0; padding: 4px 2px 8px; margin-top: 0; }",
    ".bt-top { display: flex; flex-direction: column; gap: 2px; padding-bottom: 10px; border-bottom: 1px solid var(--ink); }",
    ".bt-top h2 { font-size: clamp(36px, 9vw, 52px) !important; letter-spacing: -.02em; }",
    ".bt-sub { margin: 0 !important; font-family: var(--f-serif); font-style: italic; font-size: 17px; color: var(--ink2); }",
    ".bt-scope { display: flex; gap: 8px; align-items: stretch; flex-wrap: wrap; }",
    ".bt-scope .bt-seg { flex: 1 1 220px; }",
    ".bt-scope select { flex: 1 1 160px; font-size: 14px; padding: 7px 10px; }",
    ".bt-new { align-self: flex-start; }",
    ".bt-srcadd { align-self: flex-start; }",
    ".bt-tl { list-style: none; margin: 0; padding: 0 0 0 16px; position: relative; display: flex; flex-direction: column; gap: 10px; }",
    ".bt-tl::before { content: ''; position: absolute; left: 4px; top: 6px; bottom: 6px; width: 2px; background: var(--rule); }",
    ".bt-tl > li { position: relative; }",
    ".bt-tl > li::before { content: ''; position: absolute; left: -16px; top: 16px; width: 10px; height: 10px; border-radius: 50%; background: var(--paper); border: 2px solid var(--navy); box-sizing: border-box; }",
    ".bt-card { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; gap: 4px; width: 100%; background: var(--card); border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; }",
    ".bt-card:hover { border-color: var(--ink2); } .bt-card:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-ct { font-family: var(--f-serif); font-weight: 600; color: var(--ink); line-height: 1.28; font-size: 17.5px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; overflow-wrap: anywhere; }",
    ".bt-lawt { font-family: var(--f-serif); font-size: 16px; line-height: 1.45; }",
    ".bt-cs { font-family: var(--f-serif); font-size: 15px; color: var(--ink2); line-height: 1.4; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }",
    ".bt-cs.bt-full { display: block; -webkit-line-clamp: unset; overflow: visible; white-space: pre-line; font-size: 16px; }",
    ".bt-pv { display: flex; flex-direction: column; gap: 6px; margin-top: 4px; padding-top: 8px; border-top: 1px solid var(--rule); }",
    ".bt-pvl { font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }",
    ".bt-pvh { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; } .bt-pvh b { color: var(--ink); } .bt-pvh time { color: var(--muted); white-space: nowrap; }",
    ".bt-pvb { margin: 0 !important; color: var(--ink) !important; font-family: var(--f-serif); font-size: 16.5px; line-height: 1.5; overflow-wrap: anywhere; max-width: none !important; }",
    ".bt-pv.last .bt-pvb { font-size: 15.5px; color: var(--ink2) !important; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }",
    ".bt-card .bt-q { cursor: auto; }",
    ".bt-c.op { border-color: var(--ink2); padding: 14px; } .bt-c.op .bt-body { font-size: 17.5px; }",
    ".bt-oplbl { font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin: 0 !important; }",
    ".bt-compose { margin-top: 6px; }",
    ".bt-cm { display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }",
    ".bt-cm b { color: var(--link); font-weight: 600; }",
    ".bt-kind { font-size: 10.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--accent); }",
    ".bt-links { display: flex; flex-wrap: wrap; gap: 6px; }",
    ".bt-nw { cursor: default; } .bt-nw:hover { border-color: var(--rule); }",
    ".bt-nw .bt-row { margin-top: 4px; gap: 6px 8px; }",
    ".bt-nw .btn { font-size: 12.5px; padding: 5px 10px; }",
    ".bt-new-b { display: inline-block; margin-left: 6px; font-size: 10px; letter-spacing: .04em; color: var(--t-1D6B3A, #1D6B3A); background: var(--c-E3F0E6, #E3F0E6); border-radius: 8px; padding: 1px 6px; }",
    ".bt-q { margin: 0; border-left: 3px solid var(--accent); background: var(--card); border-radius: 0 6px 6px 0; padding: 8px 8px 7px 10px; display: flex; flex-direction: column; gap: 6px; }",
    ".bt-qimg { background: #fff; border: 1px solid var(--rule); min-height: 40px; overflow: hidden; width: fit-content; max-width: 100%; }",
    ".bt-qimg canvas { display: block; max-width: 100%; }",
    ".bt-qimg .bt-qtx { margin: 0; padding: 6px 8px; font-family: var(--f-serif); font-size: 14px; color: #3a3a3a; }",
    ".bt-q figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 10px; font-size: 12.5px; color: var(--muted); }",
    ".bt-q figcaption b { color: var(--link); font-weight: 600; }",
    ".bt-q details { font-size: 12.5px; color: var(--muted); } .bt-q summary { cursor: pointer; }",
    ".bt-q details p { margin: 4px 0 0 !important; font-size: 13px; }",
    ".bt-qatt { display: flex; flex-direction: column; gap: 6px; } .bt-qlbl { margin: 0 !important; font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }",
    ".bt-c .bt-q { margin-top: 2px; }",
    ".bt-chips { display: inline-flex; flex-wrap: wrap; gap: 6px; } button.bt-chip { font-family: inherit; cursor: pointer; }",
    ".bt-lawpost { background: var(--card); border: 1px solid var(--rule); border-radius: 10px; padding: 12px; }",
    ".bt-qbanner { display: flex; flex-direction: column; gap: 8px; background: var(--c-FFF8E1, #FFF8E1); border: 1px solid var(--c-E3CF7A, #E3CF7A); border-radius: 8px; padding: 10px 12px; }",
    ".bt-qbanner p { margin: 0 !important; font-size: 14px; }",
    ".bt-ws { display: flex; flex-direction: column; gap: 10px; }",
    ".bt-lock { display: flex; gap: 8px; background: var(--c-EEF1F5, #EEF2F4); border: 1px solid var(--c-CFD7E3, #E2EAEB); border-radius: 8px; padding: 8px 10px; font-size: 13px !important; color: var(--ink2) !important; margin: 0 !important; }",
    ".bt-idea { background: var(--card); border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }",
    ".bt-idea h3 { margin: 0; font-size: 17.5px; font-weight: 600; font-family: var(--f-serif); letter-spacing: 0; text-transform: none; color: var(--ink); }",
    ".bt-idea .bt-im { font-size: 12px; color: var(--muted); }",
    ".bt-notes { margin: 0 !important; font-family: var(--f-serif); font-size: 16px; line-height: 1.45; white-space: pre-wrap; background: var(--c-FFFDF3, #FFFDF3); border: 1px dashed var(--c-D8CFA8, #DBE6E4); border-radius: 6px; padding: 7px 9px; color: var(--ink2); }",
    ".bt-pa { display: flex; flex-direction: column; gap: 4px; }",
    ".bt-pa .bt-row select { font: inherit; font-size: 12.5px; padding: 4px 6px; border: 1px solid var(--rule2); border-radius: 6px; background: var(--card); color: var(--ink2); max-width: 55%; }",
    ".bt-lk { font-size: 12.5px; font-weight: 600; border-radius: 999px; padding: 3px 10px; border: 1px solid var(--c-9FB3CC, #9FB7BE); background: var(--c-E4EBF4, #E2EAEB); color: var(--link); text-decoration: none; cursor: pointer; font-family: inherit; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
    ".bt-lk:hover { text-decoration: underline; } .bt-lk:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-lk.ev { background: var(--bg); border-color: var(--rule2); color: var(--ink2); }",
    ".bt-lk .x { color: var(--t-9A2A1F, #9A2A1F); margin-left: 6px; }",
    ".bt-form select { font: inherit; font-size: 15px; padding: 8px 10px; border: 1px solid var(--rule2); border-radius: 6px; background: var(--card); color: var(--ink); width: 100%; box-sizing: border-box; }",
    ".bt-form fieldset { border: 1px solid var(--rule); border-radius: 8px; padding: 8px 10px 10px; margin: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }",
    ".bt-form legend { font-size: 12.5px; color: var(--ink2); padding: 0 4px; }",
    ".bt-radios { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 14px; }",
    ".bt-radios label { display: inline-flex; gap: 6px; align-items: center; cursor: pointer; }",
    ".bt-radios input { width: auto !important; }",
    ".bt-pick { list-style: none; margin: 0; padding: 0; border: 1px solid var(--rule); border-radius: 6px; max-height: 220px; overflow-y: auto; }",
    ".bt-pick li + li { border-top: 1px solid var(--rule); }",
    ".bt-pick button { all: unset; box-sizing: border-box; cursor: pointer; display: block; width: 100%; padding: 7px 10px; font-size: 13.5px; line-height: 1.35; }",
    ".bt-pick button:hover, .bt-pick button:focus-visible { background: var(--bg); }",
    ".bt-pick b { font-weight: 600; color: var(--ink); } .bt-pick span { color: var(--muted); }",
    ".bt-picked { display: flex; gap: 8px; align-items: center; justify-content: space-between; font-size: 14px; background: var(--c-E4EBF4, #E2EAEB); border-radius: 6px; padding: 6px 10px; }",
    ".bt-pe h2 { font-size: 24px; } .bt-pe small { color: var(--muted); } .bt-ck { display: flex; gap: 8px; align-items: center; font-size: 14px; color: var(--ink); cursor: pointer; } .bt-form .bt-ck input { width: 18px; height: 18px; margin: 0; accent-color: var(--navy); }",
    ".bt-lbl { font-size: 12.5px; color: var(--ink2); display: flex; flex-direction: column; gap: 4px; }",
    ".bt-sec { font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); margin: 4px 0 -4px !important; }",
    ".bt-modbar { display: flex; justify-content: flex-end; }",
    ".bt-modbar button { all: unset; cursor: pointer; font-size: 12.5px; color: var(--t-9A2A1F, #9A2A1F); padding: 4px 8px; border-radius: 6px; }",
    // Borrar lo propio (confirmación en línea)
    ".bt-confirm { display: flex; flex-direction: column; gap: 8px; background: var(--c-FBEAEA, #FBEAEA); border: 1px solid var(--rule2); border-radius: 8px; padding: 10px 12px; margin-top: 8px; }",
    ".bt-confirm p { margin: 0 !important; font-size: 13.5px; line-height: 1.45; color: var(--ink); }",
    ".bt-confirm .btn.danger { color: var(--t-9A2A1F, #9A2A1F); border-color: currentColor; font-weight: 600; }",
    ".bt-head h2.bt-gone { color: var(--muted); font-style: italic; }",
    ".bt-own { display: flex; justify-content: flex-end; margin-top: 4px; }",
    ".bt-own button { all: unset; cursor: pointer; font-size: 12.5px; color: var(--t-9A2A1F, #9A2A1F); padding: 4px 8px; border-radius: 6px; }",
    ".bt-own button:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-hist li .bt-confirm, .bt-tl li .bt-confirm { margin-top: 4px; }",
    // Perfil público
    ".bt-au { all: unset; cursor: pointer; font-weight: 700; color: var(--ink); text-decoration: underline; text-decoration-color: var(--rule2); text-underline-offset: 3px; }",
    ".bt-au:hover { color: var(--link); text-decoration-color: currentColor; } .bt-au:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-by { font-size: 13px; color: var(--muted); margin: 6px 0 0 !important; } .bt-by .bt-au { font-weight: 600; color: var(--ink2); }",
    ".bt-prof { display: flex; flex-direction: column; gap: 14px; }",
    ".bt-pcard { display: grid; grid-template-columns: auto 1fr; gap: 4px 14px; align-items: center; background: var(--card); border: 1px solid var(--rule); border-radius: 10px; padding: 14px; }",
    ".bt-av { grid-row: 1 / span 2; width: 60px; height: 60px; border-radius: 50%; display: grid; place-items: center; background: var(--navy); color: #fff; font-family: var(--f-serif); font-size: 28px; line-height: 1; user-select: none; }",
    ".bt-pcard h2 { font-family: var(--f-serif); font-weight: 500; font-size: clamp(24px, 6vw, 30px); line-height: 1.1; margin: 0; overflow-wrap: anywhere; }",
    ".bt-pmeta { font-size: 13px; color: var(--muted); margin: 0 !important; }",
    ".bt-bio { grid-column: 1 / -1; margin: 6px 0 0 !important; font-family: var(--f-serif); font-size: 16.5px; line-height: 1.5; color: var(--ink) !important; overflow-wrap: anywhere; max-width: none !important; }",
    ".bt-stats { grid-column: 1 / -1; display: flex; gap: 18px; margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--rule); font-size: 13px; color: var(--ink2); }",
    ".bt-stats b { display: block; font-size: 20px; color: var(--ink); font-variant-numeric: tabular-nums; }",
    ".bt-pacts { grid-column: 1 / -1; display: flex; gap: 14px; flex-wrap: wrap; margin-top: 4px; }",
    ".bt-hist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }",
    ".bt-hc { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; gap: 6px; width: 100%; background: var(--card); border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; }",
    ".bt-hc:hover { border-color: var(--ink2); } .bt-hc:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }",
    ".bt-hw { font-size: 12.5px; color: var(--muted); display: flex; justify-content: space-between; gap: 8px; } .bt-hw b { color: var(--link); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
    ".bt-hw time { white-space: nowrap; }",
    ".bt-hb { font-family: var(--f-serif); font-size: 16px; line-height: 1.45; color: var(--ink); overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5; overflow: hidden; }",
    ".bt-hm { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; font-size: 12px; color: var(--muted); }",
    "@media (max-width: 520px) { .batey.bt { padding: 0 0 8px; } }"
  ].join("\n");
  function addCss() { if (doc.getElementById("bt-css")) return; var s = doc.createElement("style"); s.id = "bt-css"; s.textContent = CSS; doc.head.appendChild(s); }

  // ------------------------------------------------------------------
  // Textos
  // ------------------------------------------------------------------
  var T = {
    es: {
      title: "El Batey", subtitle: "La nueva plaza pública",
      // red social
      say: "¿Qué está pasando en su pueblo?", sayIn: "¿Qué está pasando en {p}?", all: "Todo", more2: "Más", places: "Lugares",
      inTown: "En {p}, su pueblo", moves: "Lo que mueve a la isla", latest: "Lo más reciente en la isla", chg: "Cambiar", pickTown: "Escoger mi pueblo", moreOf: "Ver todo lo de {p}", moreB: "Ver más",
      ordT: "¿En qué orden?", ordA: "Lo que mueve a la isla", ordAs: "Lo que más gente está apoyando ahora", ordR: "Lo más reciente", ordRs: "Por hora de publicación",
      ordHow: "Su pueblo siempre va primero. Después sube lo que junta a más personas distintas, según el tamaño de cada pueblo: apuntarse cuenta más que comentar, y comentar más que apoyar. Con las horas va bajando, y siempre hay espacio para lo nuevo.",
      whereT: "¿De dónde quiere ver?", distr: "Distrito de {d}", distrS: "Mi pueblo y los vecinos", ofPais: "De todo el país", ofPaisS: "Lo que nos toca a todos", tapTown: "Toque un pueblo", mapS: "En azul, los pueblos con algo publicado.", mapA: "Mapa de los 78 municipios. Debajo hay una lista para escoger.", fromList: "Escoger de la lista", myTownQ: "¿Cuál es su pueblo?", myTownS: "Lo que pase allí le saldrá primero. Se guarda solo en este equipo.",
      nobody: "Nadie ha publicado de {p} todavía", nobodyAll: "Nadie ha publicado todavía", nobodyS: "Cuente algo que valga la pena arreglar, cuidar o celebrar.", first: "Publicar lo primero",
      now: "ahora", mins: "hace {n} min", hrs: "hace {n} h", yday: "ayer", days: "hace {n} días",
      tgStart: "Nueva", tgUpdate: "Avance", tgDone: "Lograda", tgRev: "En revisión", tgHid: "Oculta",
      like: "Apoyar, {n}", cmts: "Comentarios, {n}", share: "Compartir", organize: "Organizar algo", linkCopied: "Enlace copiado.",
      join: "Me apunto", going: "Voy", see: "Ver", goingL: "Usted va. Tocar para quitarse", youLead: "Usted la organiza",
      goN: "{n} van", go1: "1 va", missN: "faltan {n}", miss1: "falta 1", fact: "ya es un hecho", didN: "{n} personas lo hicieron posible", did1: "1 persona lo hizo posible", cancelled: "Cancelada", noDate: "Fecha por decidir", noPlace: "Lugar por decidir",
      joined: "Está en la lista. Ahora puede publicar avances de esta iniciativa.", left: "Ya no está en la lista.",
      lead: "Organiza: {a}", private: "No se muestra quién se apuntó, solo cuántas personas.", needsT: "Qué hace falta", take: "Yo lo llevo", taken: "Lo llevo", takeN: "{n} personas lo llevan", take1: "1 persona lo lleva", from: "Nació de una publicación", howGoes: "Cómo va", noUpd: "Aún no hay avances.", update: "Publicar un avance",
      edit: "Cambiar fecha o lugar", done: "Darla por lograda", cancelI: "Cancelar la iniciativa", iniGone: "Esta iniciativa no está disponible.",
      pub: "Publicar", pubUpd: "Publicar un avance", pubDone: "¡Lograda!", pubCancel: "Cancelar la iniciativa", pubPh: "Cuente qué está pasando", pubDoneH: "Cuente cómo quedó. Se cierra la lista de «Me apunto».", pubCancelH: "Explique por qué, para que se entere quien iba. No se puede deshacer.", where: "¿Dónde?", wholePR: "Todo el país",
      phAdd: "Añadir fotos", phAddS: "Hasta {n}. Solo suyas, con permiso de quien sale y sin caras de menores.", phOnly: "Por ahora las fotos solo las ve el equipo de moderación.", phDel: "Quitar esta foto", phBad: "Esa foto no se pudo leer. Pruebe con otra.", phMax: "Hasta {n} fotos por publicación.", phAlt: "Foto de la publicación de {a}", phOpen: "Ver la foto en grande", phGone: "La foto no se pudo cargar.", phUp: "Subiendo fotos…", phLost: "Una foto no subió. Intente otra vez.", phN: "{n} fotos", close: "Cerrar",
      checking: "Revisando…", revAuto: "En revisión. Por ahora solo usted la ve; saldrá cuando alguien del equipo la apruebe.", revC: "En revisión. Por ahora solo usted ve este comentario; saldrá cuando alguien del equipo lo apruebe.", autoNo: "El filtro automático no dejó salir esta publicación porque va contra las reglas de El Batey.",
      autoRule: "Antes de salir, lo lee un filtro automático (OpenAI y Claude).", howAuto: "Todo lo nuevo pasa por un filtro automático, que envía el texto y las fotos a OpenAI y a Claude (Anthropic). Lo que está bien sale enseguida; lo dudoso espera a que lo mire una persona del equipo, y lo que va claramente contra las reglas no sale.",
      autoOff: "Filtro automático apagado", autoOffS: "Lo nuevo sale sin que el filtro lo lea, y no se pueden subir fotos. Al encenderlo se comprueban las dos llaves con un texto de prueba.", autoOn: "Encender el filtro", autoOk: "El filtro está encendido.", autoFail: "No se encendió. {m}", why: "Motivo: {m}",
      ask: "Pedir gente para hacer algo", askS: "Añade fecha, lugar y el botón «Me apunto»", iT: "¿Qué van a hacer?", iTph: "Pintar la cancha del barrio", iOn: "Fecha", iAt: "Hora", iPl: "Lugar de encuentro", iPlph: "Un lugar público", iG: "¿Cuántas personas hacen falta?", iN: "¿Qué hace falta llevar? Una cosa por línea (opcional)", iNph: "Rodillos y brochas\nAgua y meriendas", addTie: "Añadir una ley, una orden o un evento",
      pubRules: "Hable de hechos y propuestas, no de personas. Sin insultos ni teléfonos, correos u otros datos personales. No promueva candidatos ni partidos.",
      errText: "Escriba algo para publicar.", errIT: "Diga qué van a hacer (entre 5 y 80 caracteres).", errOn: "La fecha ya pasó.", errAt: "Para poner la hora hace falta la fecha.", errGoal: "Escriba cuántas personas hacen falta, de 2 a 500.",
      revNote: "En revisión. Parece llevar un teléfono, un correo u otro dato personal: por ahora solo usted la ve, y saldrá cuando alguien la apruebe.", published: "Publicado.",
      delP: "Borrar", delPQ: "¿Borrar esta publicación? Se quita su texto. Si otras personas comentaron, sus comentarios se conservan; si abrió una iniciativa, queda cancelada. No se puede deshacer.",
      repPost: "¿Por qué reporta esta publicación?", queue: "Por revisar", queueT: "Por revisar", queueL: "Lo que espera por aprobación y lo que alguien reportó. Lo que decida queda en el registro público de moderación.", queue0: "No hay nada por revisar.", qPend: "Espera por aprobación", qRep: "Reportes: {n}", qOwn: "Es suya: la tiene que revisar otra persona.", approve: "Aprobar", keep: "Dejar como está", hideIt: "Ocultar", openIt: "Abrir",
      whereGo: "Donde voy", posts: "Publicaciones", noGo: "Aún no se ha apuntado a ninguna iniciativa.", profNoPosts: "Aún no ha publicado.",
      lede: "Temas del país y de su pueblo. Cada tema puede amarrar leyes y eventos; al tocar una ley se ven todas las conversaciones que la citan.",
      pais: "País", pueblo: "Mi pueblo", choosePueblo: "Escoja su pueblo",
      newTopic: "Abrir un tema", findTopics: "Buscar en los temas", none: "No hay temas que coincidan.",
      emptyAll: "Aún no hay temas. Puede abrir el primero.", emptyPais: "Aún no hay temas del país. Puede abrir el primero.", emptyPueblo: "Aún no hay temas de {p}. Puede abrir el primero.",
      nComments: "{n} comentarios", oneComment: "1 comentario", noComments: "Sin comentarios",
      kLaw: "Ley", kOrder: "Orden ejecutiva", kEvent: "Evento", kIdea: "Idea", law: "Ley {n}",
      back: "Volver", more: "Ver {n} más",
      wsTab: "🔒 Mi taller", wsLock: "Solo usted ve su taller. Nada se publica hasta que lo lleve a El Batey.",
      wsNewIdea: "Nueva idea", wsIdeaT: "Título de la idea", wsNotes: "Notas (opcional)", wsSave: "Guardar", wsEdit: "Editar", wsDel: "Borrar",
      wsDelQ: "¿Borrar esta idea? Sus pasajes se quedan en el taller, sin idea.", wsToTopic: "Abrir tema en El Batey", wsCite: "Citar en un comentario",
      wsMove: "Mover a…", wsNoIdea: "Sin idea", wsLoose: "Pasajes sin idea", wsRemove: "Quitar", wsEmpty: "Su taller está vacío. Abra una ley, seleccione un pasaje y toque «Guardar en mi taller», o anote una idea.",
      wsMeta: "{n} pasajes · editada {d}", wsMeta1: "1 pasaje · editada {d}", wsMeta0: "Sin pasajes · editada {d}", wsErrT: "Escriba un título.",
      qPage: "pág. {p}", qOpen: "Ver en la ley ↗", qOcr: "Texto aproximado (leído por OCR)", qRemove: "Quitar la cita ×", qOnLaw: "Su comentario sobre la {l}", qOrTopic: "O lleve la cita a una conversación sobre esta ley", qAttached: "Cita adjunta a su comentario", qFirst: "Primer comentario (con la cita)",
      qWrite: "Escriba lo que piensa sobre este pasaje; la cita acompaña su texto.", errQShort: "Escriba su propio texto (al menos {n} caracteres); la cita no se publica sola.",
      qReady: "Pasaje listo para adjuntar. Elija una conversación sobre esta ley o abra una nueva y escriba su comentario: la cita va dentro de él, nunca sola.", qDrop: "Descartar la cita",
      qNote: "Una cita por comentario, debajo de su texto. Se muestra la imagen del documento oficial.", qGone: "La cita no se pudo mostrar; abra el documento oficial.",
      fTopics: "Temas", fNews: "Novedades", fMine: "Mi perfil",
      peName: "Nombre visible", peBio: "Presentación (opcional)", peBioHint: "Hasta 280 caracteres. Hable de sus intereses, no de datos personales.", pePueblo: "Mi pueblo", pePuebloHint: "Se sugiere al abrir un tema sobre su pueblo.", peNoPueblo: "Sin pueblo escogido", peShow: "Mostrar mi pueblo en el perfil", peNote: "Su perfil es público: muestra su nombre, su presentación y lo que publica en El Batey. Su correo nunca se muestra.", peSaving: "Guardando…",
      newsLede: "Lo más reciente que entró a Borinquen, por su fecha oficial: leyes firmadas, órdenes ejecutivas, votaciones, vetos y temas nuevos. Cada entrada trae su documento oficial.",
      nLaw: "Ley firmada", nOrder: "Orden ejecutiva", nViewOrder: "Ver la orden", nVote: "Votación", nVeto: "Veto", nTopic: "Tema nuevo",
      nVoteT: "{c}: {r}", senate: "Senado", house: "Cámara", passed: "aprobada", failed: "derrotada",
      nCount: "{y} a favor · {n} en contra", nVoice: "votación a viva voz",
      nViewLaw: "Ver la ley", nViewVote: "Ver el acta", nViewVeto: "Ver el veto", nTalk: "Conversaciones", nOpenTopic: "Abrir tema", nRecord: "Fuente",
      nNoPdf: "PDF aún no cargado", newsNone: "Aún no hay novedades.", nNew: "NUEVO",
      // abrir tema
      newTitle: "Abrir un tema", tTitle: "Título del tema", tSummary: "De qué trata (opcional)", tScope: "Es una conversación de",
      tTie: "Amarrar (opcional)", tieNone: "Nada: es una idea", tieLaw: "Una ley", tieOrder: "Una orden ejecutiva", findOrder: "Buscar orden por número (OE-2026-035) o título", errOrder: "Escoja una orden ejecutiva de la lista.", tieEvent: "Un evento",
      findLaw: "Buscar ley por número, medida o título", change: "Cambiar",
      evTitle: "Qué pasó", evDate: "Fecha", evUrl: "Fuente del evento (enlace obligatorio)",
      create: "Abrir el tema", creating: "Abriendo…",
      // tema
      tie: "Amarrar una ley, una orden o un evento", tieAdd: "Amarrar", hideTopic: "Ocultar este tema", unlink: "Quitar enlace",
      // ley
      orderTopics: "Conversaciones que citan esta orden", orderNone: "Ningún tema cita esta orden todavía.", orderNew: "Abrir un tema sobre esta orden", orderBy: "Firmada por {g}", orderOrig: "PDF oficial (Departamento de Estado)", eo_active: "Activa", eo_amended: "Enmendada", eo_repealed: "Derogada", lawTopics: "Conversaciones que citan esta ley", lawNone: "Ningún tema cita esta ley todavía.", lawNew: "Abrir un tema sobre esta ley", kBill: "Medida legislativa", billTopics: "Conversaciones que citan esta medida", billNone: "Ningún tema cita esta medida todavía.", billNew: "Abrir un tema sobre esta medida", ficha: "Ficha oficial en SUTRA",
      // comentarios
      write: "Escriba su comentario", srcLbl: "Fuente (enlace, opcional pero recomendado)", srcPh: "Fuente: https://…", srcAdd: "Añadir fuente",
      send: "Publicar", sending: "Publicando…", cancel: "Cancelar", reply: "Responder", replyTo: "Respondiendo a {a}",
      comments: "Comentarios", empty: "Aún no hay comentarios en este tema.", lastC: "Último comentario", op: "Publicación original", emptyOp: "Aún no hay respuestas. Puede escribir la primera abajo.",
      signIn: "Entre para abrir temas, comentar, votar «útil» o reportar.", signInBtn: "Entrar o crear cuenta",
      noAuth: "Las cuentas de usuario no están disponibles: por ahora El Batey es de solo lectura.",
      rules: "Hable de hechos, leyes y propuestas, no de personas. Sin insultos, sin datos personales y sin promover candidatos ni partidos. Cite la fuente cuando dé un dato.",
      useful: "Útil", usefulN: "Útil · {n}", report: "Reportar", del: "Borrar", hide: "Ocultar",
      tierOfficial: "Fuente oficial", tierOther: "Con fuente", tierNone: "Sin fuente",
      deleted: "Comentario eliminado por su autor.", hiddenParent: "Comentario oculto por moderación.",
      delTopic: "Borrar tema", delYes: "Sí, borrar", delCQ: "¿Borrar este comentario? Su texto se quita y queda la marca «Comentario eliminado por su autor». Las respuestas de otras personas se conservan. No se puede deshacer.",
      delTQ: "¿Borrar este tema? Se quitan el título y el resumen, y el tema se cierra. Si otras personas comentaron, sus comentarios se conservan bajo «Tema borrado por su autor»; si no, el tema deja de verse. No se puede deshacer.",
      topicGone: "Tema borrado por su autor", topicGoneP: "Quien abrió este tema lo borró. Los comentarios de otras personas se conservan y no se admiten comentarios nuevos.",
      inGone: "En un tema borrado por su autor", replyInGone: "Respuesta en un tema borrado por su autor",
      hiddenMine: "Moderación ocultó esto. Solo usted lo ve. El motivo está en el registro de moderación.",
      reportTitle: "¿Por qué reporta este comentario?", reportNote: "Detalle (opcional)", reportSend: "Enviar reporte", reported: "Reporte enviado. Moderación lo revisará.",
      modTitle: "Ocultar: motivo público", modNote: "Nota para el registro público", modSend: "Ocultar y registrar",
      r_insult: "Insultos", r_harassment: "Acoso", r_false_info: "Información falsa", r_spam: "Spam o publicidad", r_personal_data: "Datos personales", r_other: "Otro",
      a_hide: "Ocultó", a_restore: "Restauró", a_suspend: "Suspendió una cuenta", a_unsuspend: "Levantó una suspensión", a_dismiss_reports: "Descartó reportes",
      logC: "comentario #{n}", logT: "tema #{n}", logL: "enlace #{n}",
      howTitle: "Cómo funciona", how: "Una publicación es del país o de un pueblo. Si amarra una ley, una orden o un evento, ese enlace lleva a todas las publicaciones que lo citan. Lo que lleva un teléfono, un correo u otro dato personal espera por aprobación antes de verse, y lo reportado no sube en la lista hasta que alguien lo revise. No hay conversaciones sobre personas: hable de hechos, leyes y propuestas, sin insultos ni datos personales, y cite la fuente cuando dé un dato. El tamaño de cada pueblo se mide con los votos para alcalde de 2024 (CEE).",
      logBtn: "Registro de moderación", logTitle: "Registro de moderación", logLede: "Toda acción de moderación queda aquí, con su motivo y fecha. Este registro no se puede editar ni borrar.", logEmpty: "Aún no hay acciones de moderación.",
      fail: "La base de datos no respondió; intente más tarde.", retry: "Reintentar", loading: "Cargando…",
      errSignIn: "Hace falta iniciar sesión.", errShort: "El texto es muy corto.", errUrl: "La fuente debe ser un enlace que empiece con https://",
      errTitle: "El título debe tener entre 5 y 140 caracteres.", errPueblo: "Escoja el pueblo.", errLaw: "Escoja la ley.", errEvent: "El evento necesita qué pasó, la fecha y la fuente.",
      // perfil
      by: "Abierto por {a}", viewProfile: "Ver el perfil de {a}", since: "En El Batey desde {d}", profTopics: "Temas", profComments: "Comentarios",
      profNoTopics: "Aún no ha abierto temas.", profNoComments: "Aún no ha comentado.", profGone: "Este perfil no existe o la cuenta se eliminó.",
      inTopic: "En «{t}»", replyIn: "Respuesta en «{t}»", copyLink: "Copiar enlace del perfil", copied: "Enlace copiado", editMine: "Editar mi perfil",
      profNote: "El historial muestra lo publicado que sigue visible. Lo borrado por su autor y lo oculto por moderación no aparece.",
      mineOut: "Entre para ver su perfil, sus comentarios y su taller privado. Para leer no hace falta cuenta."
    },
    en: {
      title: "El Batey", subtitle: "The new public square",
      say: "What's happening in your town?", sayIn: "What's happening in {p}?", all: "All", more2: "More", places: "Places",
      inTown: "In {p}, your town", moves: "What's moving the island", latest: "Latest on the island", chg: "Change", pickTown: "Choose my town", moreOf: "See everything from {p}", moreB: "See more",
      ordT: "In what order?", ordA: "What's moving the island", ordAs: "What most people are supporting now", ordR: "Latest", ordRs: "By time posted",
      ordHow: "Your town always goes first. Then come the posts that bring together the most different people, relative to each town's size: joining counts more than commenting, and commenting more than liking. Posts sink as hours pass, and there is always room for new ones.",
      whereT: "Where do you want to look?", distr: "{d} district", distrS: "My town and its neighbors", ofPais: "Island-wide", ofPaisS: "What concerns us all", tapTown: "Tap a town", mapS: "In blue, towns with posts.", mapA: "Map of the 78 municipalities. A list to choose from is below.", fromList: "Choose from the list", myTownQ: "Which is your town?", myTownS: "What happens there will show first. Saved only on this device.",
      nobody: "No one has posted from {p} yet", nobodyAll: "No one has posted yet", nobodyS: "Share something worth fixing, caring for or celebrating.", first: "Post the first one",
      now: "now", mins: "{n} min ago", hrs: "{n} h ago", yday: "yesterday", days: "{n} days ago",
      tgStart: "New", tgUpdate: "Update", tgDone: "Achieved", tgRev: "In review", tgHid: "Hidden",
      like: "Support, {n}", cmts: "Comments, {n}", share: "Share", organize: "Organize something", linkCopied: "Link copied.",
      join: "I'm in", going: "Going", see: "View", goingL: "You're going. Tap to leave", youLead: "You're organizing it",
      goN: "{n} going", go1: "1 going", missN: "{n} more needed", miss1: "1 more needed", fact: "it's on", didN: "{n} people made it happen", did1: "1 person made it happen", cancelled: "Cancelled", noDate: "Date to be decided", noPlace: "Place to be decided",
      joined: "You're on the list. You can now post updates to this initiative.", left: "You're no longer on the list.",
      lead: "Organizer: {a}", private: "Who joined is never shown, only how many.", needsT: "What's needed", take: "I'll bring it", taken: "Bringing it", takeN: "{n} people bringing it", take1: "1 person bringing it", from: "Started from a post", howGoes: "How it's going", noUpd: "No updates yet.", update: "Post an update",
      edit: "Change date or place", done: "Mark as achieved", cancelI: "Cancel the initiative", iniGone: "This initiative is not available.",
      pub: "Post", pubUpd: "Post an update", pubDone: "Achieved!", pubCancel: "Cancel the initiative", pubPh: "Tell us what's happening", pubDoneH: "Tell us how it turned out. The sign-up list closes.", pubCancelH: "Explain why, so those going find out. This cannot be undone.", where: "Where?", wholePR: "Island-wide",
      phAdd: "Add photos", phAddS: "Up to {n}. Only your own, with permission from those shown and no children's faces.", phOnly: "For now only the moderation team can see photos.", phDel: "Remove this photo", phBad: "That photo could not be read. Try another one.", phMax: "Up to {n} photos per post.", phAlt: "Photo from {a}'s post", phOpen: "View the photo larger", phGone: "The photo could not be loaded.", phUp: "Uploading photos…", phLost: "A photo did not upload. Try again.", phN: "{n} photos", close: "Close",
      checking: "Checking…", revAuto: "In review. Only you can see it for now; it will show once someone on the team approves it.", revC: "In review. Only you can see this comment for now; it will show once someone on the team approves it.", autoNo: "The automatic filter did not publish this post because it goes against El Batey's rules.",
      autoRule: "An automatic filter (OpenAI and Claude) reads it before it shows.", howAuto: "Everything new goes through an automatic filter, which sends the text and photos to OpenAI and Claude (Anthropic). What is fine shows right away; what is doubtful waits for someone on the team, and what clearly breaks the rules does not show.",
      autoOff: "Automatic filter is off", autoOffS: "New posts show without the filter reading them, and photos cannot be uploaded. Turning it on checks both keys with a sample text.", autoOn: "Turn the filter on", autoOk: "The filter is on.", autoFail: "It was not turned on. {m}", why: "Reason: {m}",
      ask: "Ask people to do something together", askS: "Adds a date, a place and the “I'm in” button", iT: "What will you do?", iTph: "Paint the neighborhood court", iOn: "Date", iAt: "Time", iPl: "Meeting place", iPlph: "A public place", iG: "How many people are needed?", iN: "What should people bring? One per line (optional)", iNph: "Rollers and brushes\nWater and snacks", addTie: "Add a law, an order or an event",
      pubRules: "Talk about facts and proposals, not people. No insults, phone numbers, emails or other personal data. Don't promote candidates or parties.",
      errText: "Write something to post.", errIT: "Say what you will do (5 to 80 characters).", errOn: "That date has passed.", errAt: "A time needs a date.", errGoal: "Write how many people are needed, from 2 to 500.",
      revNote: "In review. It seems to include a phone number, email or other personal data: only you can see it for now, and it will show once someone approves it.", published: "Posted.",
      delP: "Delete", delPQ: "Delete this post? Its text is removed. If others commented, their comments stay; if it started an initiative, it is cancelled. This cannot be undone.",
      repPost: "Why are you reporting this post?", queue: "To review", queueT: "To review", queueL: "What is waiting for approval and what someone reported. Your decision goes in the public moderation log.", queue0: "Nothing to review.", qPend: "Waiting for approval", qRep: "Reports: {n}", qOwn: "It's yours: someone else has to review it.", approve: "Approve", keep: "Leave as is", hideIt: "Hide", openIt: "Open",
      whereGo: "Where I'm going", posts: "Posts", noGo: "You haven't joined any initiative yet.", profNoPosts: "No posts yet.",
      lede: "Topics for the whole island and for your town. Each topic can tie together laws and events; tapping a law shows every conversation that cites it.",
      pais: "Island-wide", pueblo: "My town", choosePueblo: "Choose your town",
      newTopic: "Start a topic", findTopics: "Search topics", none: "No topics match.",
      emptyAll: "No topics yet. You can start the first one.", emptyPais: "No island-wide topics yet. You can start the first one.", emptyPueblo: "No topics for {p} yet. You can start the first one.",
      nComments: "{n} comments", oneComment: "1 comment", noComments: "No comments",
      kLaw: "Law", kOrder: "Executive order", kEvent: "Event", kIdea: "Idea", law: "Act {n}",
      back: "Back", more: "Show {n} more",
      wsTab: "🔒 My workshop", wsLock: "Only you see your workshop. Nothing is published until you take it to El Batey.",
      wsNewIdea: "New idea", wsIdeaT: "Idea title", wsNotes: "Notes (optional)", wsSave: "Save", wsEdit: "Edit", wsDel: "Delete",
      wsDelQ: "Delete this idea? Its passages stay in the workshop, without an idea.", wsToTopic: "Start a topic in El Batey", wsCite: "Quote in a comment",
      wsMove: "Move to…", wsNoIdea: "No idea", wsLoose: "Passages without an idea", wsRemove: "Remove", wsEmpty: "Your workshop is empty. Open a law, select a passage and tap «Save to my workshop», or jot down an idea.",
      wsMeta: "{n} passages · edited {d}", wsMeta1: "1 passage · edited {d}", wsMeta0: "No passages · edited {d}", wsErrT: "Write a title.",
      qPage: "p. {p}", qOpen: "View in the law ↗", qOcr: "Approximate text (OCR)", qRemove: "Remove quote ×", qOnLaw: "Your comment on {l}", qOrTopic: "Or take the quote to a conversation about this law", qAttached: "Quote attached to your comment", qFirst: "First comment (with the quote)",
      qWrite: "Write what you think about this passage; the quote goes with your text.", errQShort: "Write your own text (at least {n} characters); a quote is never posted on its own.",
      qReady: "Passage ready to attach. Pick a conversation about this law or start a new one and write your comment: the quote goes inside it, never on its own.", qDrop: "Discard the quote",
      qNote: "One quote per comment, below your text. It shows the image of the official document.", qGone: "The quote could not be shown; open the official document.",
      fTopics: "Topics", fNews: "What's new", fMine: "My profile",
      peName: "Display name", peBio: "Introduction (optional)", peBioHint: "Up to 280 characters. Talk about your interests, not personal data.", pePueblo: "My town", pePuebloHint: "Suggested when you start a topic about your town.", peNoPueblo: "No town selected", peShow: "Show my town on my profile", peNote: "Your profile is public: it shows your name, your introduction and what you post in El Batey. Your email is never shown.", peSaving: "Saving…",
      newsLede: "The latest that came into Borinquen, by official date: signed laws, executive orders, roll calls, vetoes and new topics. Each entry carries its official document.",
      nLaw: "Signed law", nOrder: "Executive order", nViewOrder: "View the order", nVote: "Roll call", nVeto: "Veto", nTopic: "New topic",
      nVoteT: "{c}: {r}", senate: "Senate", house: "House", passed: "passed", failed: "failed",
      nCount: "{y} yes · {n} no", nVoice: "voice vote",
      nViewLaw: "View the law", nViewVote: "View the record", nViewVeto: "View the veto", nTalk: "Conversations", nOpenTopic: "Start a topic", nRecord: "Source",
      nNoPdf: "PDF not loaded yet", newsNone: "Nothing new yet.", nNew: "NEW",
      newTitle: "Start a topic", tTitle: "Topic title", tSummary: "What it is about (optional)", tScope: "This conversation is about",
      tTie: "Tie to (optional)", tieNone: "Nothing: it is an idea", tieLaw: "A law", tieOrder: "An executive order", findOrder: "Search an order by number (OE-2026-035) or title", errOrder: "Pick an executive order from the list.", tieEvent: "An event",
      findLaw: "Search a law by number, bill or title", change: "Change",
      evTitle: "What happened", evDate: "Date", evUrl: "Source for the event (link required)",
      create: "Start the topic", creating: "Starting…",
      tie: "Tie a law or an event", tieAdd: "Tie", hideTopic: "Hide this topic", unlink: "Remove link",
      orderTopics: "Conversations citing this order", orderNone: "No topic cites this order yet.", orderNew: "Start a topic about this order", orderBy: "Signed by {g}", orderOrig: "Official PDF (Department of State)", eo_active: "In force", eo_amended: "Amended", eo_repealed: "Repealed", lawTopics: "Conversations citing this law", lawNone: "No topic cites this law yet.", lawNew: "Start a topic about this law", kBill: "Bill", billTopics: "Conversations citing this bill", billNone: "No topic cites this bill yet.", billNew: "Start a topic about this bill", ficha: "Official SUTRA record",
      write: "Write your comment", srcLbl: "Source (link, optional but recommended)", srcPh: "Source: https://…", srcAdd: "Add a source",
      send: "Post", sending: "Posting…", cancel: "Cancel", reply: "Reply", replyTo: "Replying to {a}",
      comments: "Comments", empty: "No comments on this topic yet.", lastC: "Latest comment", op: "Original post", emptyOp: "No replies yet. You can write the first one below.",
      signIn: "Sign in to start topics, comment, vote “useful” or report.", signInBtn: "Sign in or create an account",
      noAuth: "User accounts are not available: for now El Batey is read-only.",
      rules: "Discuss facts, laws and proposals, not people. No insults, no personal data and no promoting candidates or parties. Cite your source when you give a figure.",
      useful: "Useful", usefulN: "Useful · {n}", report: "Report", del: "Delete", hide: "Hide",
      tierOfficial: "Official source", tierOther: "Cites a source", tierNone: "No source",
      deleted: "Comment deleted by its author.", hiddenParent: "Comment hidden by moderation.",
      delTopic: "Delete topic", delYes: "Yes, delete", delCQ: "Delete this comment? Its text is removed and the mark “Comment deleted by its author” remains. Other people’s replies are kept. This cannot be undone.",
      delTQ: "Delete this topic? Its title and summary are removed and the topic is closed. If other people commented, their comments are kept under “Topic deleted by its author”; otherwise the topic disappears. This cannot be undone.",
      topicGone: "Topic deleted by its author", topicGoneP: "The person who started this topic deleted it. Other people’s comments are kept and no new comments are accepted.",
      inGone: "On a topic deleted by its author", replyInGone: "Reply on a topic deleted by its author",
      hiddenMine: "Moderation hid this. Only you can see it. The reason is in the moderation log.",
      reportTitle: "Why are you reporting this comment?", reportNote: "Details (optional)", reportSend: "Send report", reported: "Report sent. Moderation will review it.",
      modTitle: "Hide: public reason", modNote: "Note for the public log", modSend: "Hide and log",
      r_insult: "Insults", r_harassment: "Harassment", r_false_info: "False information", r_spam: "Spam or advertising", r_personal_data: "Personal data", r_other: "Other",
      a_hide: "Hid", a_restore: "Restored", a_suspend: "Suspended an account", a_unsuspend: "Lifted a suspension", a_dismiss_reports: "Dismissed reports",
      logC: "comment #{n}", logT: "topic #{n}", logL: "link #{n}",
      howTitle: "How it works", how: "A post is island-wide or from one town. If it ties a law, an order or an event, that link leads to every post that cites it. Posts with a phone number, email or other personal data wait for approval before showing, and reported posts do not rise until someone reviews them. There are no conversations about people: talk about facts, laws and proposals, without insults or personal data, and cite the source when you give a fact. Town size is measured by the 2024 votes for mayor (CEE).",
      logBtn: "Moderation log", logTitle: "Moderation log", logLede: "Every moderation action is recorded here with its reason and date. This log cannot be edited or deleted.", logEmpty: "No moderation actions yet.",
      fail: "The database did not respond; try again later.", retry: "Try again", loading: "Loading…",
      errSignIn: "You need to sign in.", errShort: "The text is too short.", errUrl: "The source must be a link starting with https://",
      errTitle: "The title must be 5 to 140 characters.", errPueblo: "Choose the town.", errLaw: "Choose the law.", errEvent: "The event needs what happened, the date and the source.",
      by: "Started by {a}", viewProfile: "View {a}'s profile", since: "In El Batey since {d}", profTopics: "Topics", profComments: "Comments",
      profNoTopics: "No topics started yet.", profNoComments: "No comments yet.", profGone: "This profile does not exist or the account was deleted.",
      inTopic: "On “{t}”", replyIn: "Reply on “{t}”", copyLink: "Copy profile link", copied: "Link copied", editMine: "Edit my profile",
      profNote: "The history shows posts that are still visible. Anything deleted by its author or hidden by moderation does not appear.",
      mineOut: "Sign in to see your profile, your comments and your private workshop. Reading needs no account."
    }
  };
  var REASONS = ["insult", "harassment", "false_info", "spam", "personal_data", "other"];
  function lang() { return doc.documentElement.lang === "en" ? "en" : "es"; }
  function t(k, v) {
    var s = T[lang()][k]; if (s == null) s = T.es[k];
    return v ? s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : m; }) : s;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmtDate(s) {
    var d = /^\d{4}-\d{2}-\d{2}$/.test(s || "") ? new Date(s + "T12:00:00") : new Date(s); if (isNaN(d)) return "";
    return d.toLocaleDateString(lang() === "en" ? "en-US" : "es-PR", { day: "numeric", month: "short", year: "numeric" });
  }
  function nfmt(n) { return Number(n).toLocaleString("es-PR"); }
  function fold(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function host(u) { var m = /^https?:\/\/([^\/:?#]+)/i.exec(u || ""); return m ? m[1].replace(/^www\./, "") : ""; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) {} return null; }

  // ------------------------------------------------------------------
  // Estado. Hay dos instancias: El Batey (MINE = false) y el perfil propio
  // («Mi perfil», dentro de El Batey; MINE = true), cada una con su estado y su nodo.
  // ------------------------------------------------------------------
  // Filtro y fotos: lo comparten las dos instancias
  var SET = null, FOTOS = 4, URLS = {};
  function sbCall(path, body, type) {
    var A = root.BateyAuth, C = root.BateySupabase && root.BateySupabase.config;
    if (!C) return Promise.reject(new Error("sin configuración"));
    return Promise.resolve(A && A.token ? A.token() : null).then(function (tk) {
      var h = { apikey: C.key, "Content-Type": type || "application/json" }; if (type) h["cache-control"] = "max-age=3600"; if (tk) h.Authorization = "Bearer " + tk;
      return root.fetch(C.url + path, { method: "POST", headers: h, body: type ? body : JSON.stringify(body) });
    }).then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (!r.ok) throw new Error((j && (j.message || j.error)) || "HTTP " + r.status); return j; }); });
  }
  // Pasa por el filtro lo recién escrito: "visible", "pending" (espera por una persona) o "hidden"
  function filtro(kind, id) { return sbCall("/functions/v1/filtro", { tipo: kind, id: id }).then(function (j) { return (j && j.estado) || "pending"; }, function () { return "pending"; }); }
  // Enlaces temporales de las fotos (duran una hora)
  function signPhotos(paths) {
    var now = Date.now(), need = paths.filter(function (p, k) { return paths.indexOf(p) === k && !(URLS[p] && URLS[p].until > now); });
    return (need.length ? sbCall("/storage/v1/object/sign/batey-fotos", { expiresIn: 3600, paths: need }) : Promise.resolve([])).then(function (r) {
      (r || []).forEach(function (x) { if (x.signedURL) URLS[x.path] = { u: root.BateySupabase.config.url + "/storage/v1" + x.signedURL, until: now + 50 * 6e4 }; });
    });
  }
  // Reduce la foto en el equipo de quien publica. Al redibujarla se pierde lo que lleva escondido (lugar, fecha, equipo)
  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error(file.name)); };
      im.onload = function () {
        var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = doc.createElement("canvas"), x;
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { if (b) ok({ blob: b, url: URL.createObjectURL(b), w: c.width, h: c.height }); else no(new Error(file.name)); }, "image/jpeg", 0.82);
      };
      im.src = u;
    });
  }
  function uuid() { var c = root.crypto; if (c.randomUUID) return c.randomUUID(); var b = c.getRandomValues(new Uint8Array(16)), h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join(""); return h.replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-"); }
  // Las fotos de una publicación en grande
  function openPhotos(paths, k, alt) {
    var d = doc.createElement("dialog"); d.className = "bt-lb"; d.setAttribute("aria-label", alt);
    d.innerHTML = '<div class="r">' + paths.map(function (p) { return '<img alt="' + esc(alt) + '" src="' + esc((URLS[p] || {}).u || "") + '">'; }).join("") + '</div><button type="button" aria-label="' + esc(t("close")) + '">×</button>';
    doc.body.appendChild(d); d.addEventListener("close", function () { d.remove(); }); d.addEventListener("click", function () { d.close(); });
    d.showModal(); var row = d.firstChild; row.scrollLeft = k * row.clientWidth;
    d.addEventListener("keydown", function (e) { var m = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (m) row.scrollBy({ left: m * row.clientWidth }); });
  }
  var MINE_HASH = "#batey/mi-perfil";
  function instance(MINE) {
  var el, S = {
    view: "feed",            // feed | topic | law | new | log | profile
    pueblo: store("bt-pueblo") || "",
    feed: [], links: {},
    quote: null, qs: [], ws: null, wsForm: null,
    fTab: !MINE && root.location.hash === MINE_HASH ? "mine" : "topics", docs: [],
    pl: "", rec: store("bt-orden") === "reciente", mineFeed: [], places: [], feedMore: false, likes: {}, joined: {}, ini: null, iniEdit: false, queue: null, notice: null, go: [],
    topic: null, comments: [], mine: {}, prev: {},
    law: null, lawTopics: [],
    measures: null, draft: null, tieOpen: false,
    log: [], loading: false, error: null,
    prof: null, profTab: "topics", profLimit: 30, copied: false, pe: null,
    replyTo: null, reportFor: null, modFor: null, sent: null, delFor: null, stack: []
  };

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
    var C = root.BateySupabase && root.BateySupabase.config;
    if (!C) return Promise.reject(new Error("sin configuración"));
    if (opt && opt.method && opt.method !== "GET") return Promise.reject(new Error(t("errSignIn")));
    return root.fetch(C.url + "/rest/v1/" + path, { headers: { apikey: C.key, Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("Supabase " + r.status); return r.json(); });
  }
  function errMsg(e) {
    var m = String((e && e.message) || e || "");
    if (/JWT|401|sesi[oó]n|expired/i.test(m)) return t("errSignIn");
    return m.length > 160 || !m ? t("fail") : m;
  }
  function munis() { var D = root.PR_DATA || {}; return Object.keys((D.mayors && D.mayors.rows) || {}).sort(function (a, b) { return a.localeCompare(b, "es"); }); }

  var LINK_SEL = "topic_links?select=id,topic_id,kind,measure_id,title,happened_on,url,source_tier,measures(code,law_number,title_es)";
  var LINK_SEL_EO = LINK_SEL + ",order_id,executive_orders(number,title,signed_on)";
  function loadLinks(ids) {
    if (!ids.length) return Promise.resolve({});
    var q = "&topic_id=in.(" + ids.join(",") + ")&order=id";
    return rest(LINK_SEL_EO + q).catch(function () { return rest(LINK_SEL + q); }).then(function (r) {
      var by = {}; r.forEach(function (l) { (by[l.topic_id] = by[l.topic_id] || []).push(l); }); return by;
    });
  }
  // Publicaciones con su autor, su iniciativa y sus totales (vista batey_posts)
  function feedRows(q) { return rest("batey_posts?select=*" + q); }
  function loadSet() { return rest("batey_settings?select=filter_on,photos_open").then(function (r) { SET = r[0] || {}; }, function () { SET = SET || {}; }); }
  function canPhoto() { return !!(SET && SET.filter_on && (SET.photos_open || isMod())); }
  function rpc(f, b) { return rest("rpc/" + f, { method: "POST", body: b || {} }); }
  function loadPreviews(rows) {
    var ids = [];
    rows.forEach(function (x) { (x.body ? [] : [x.first_comment_id]).forEach(function (i) { if (i && !S.prev[i] && ids.indexOf(i) < 0) ids.push(i); }); });
    if (!ids.length) return Promise.resolve();
    var q = "&id=in.(" + ids.join(",") + ")&status=eq.visible";
    return rest(CMT_SEL + QUOTE_SEL + q).catch(function () { return rest(CMT_SEL + q); }).then(function (r) {
      r.forEach(function (c) { S.prev[c.id] = c; });
    }, function () {}); // sin vista previa, la lista sigue funcionando
  }
  // Lo que falta para pintar: leyes amarradas, texto de los temas de antes (su primer comentario) y lo propio
  function complete(rows) { return Promise.all([fill(rows), loadOwn()]).then(function () { return rows; }); }
  function fill(rows) {
    return Promise.all([loadLinks(rows.map(function (x) { return x.id; })), loadPreviews(rows)])
      .then(function (q) { S.links = Object.assign({}, S.links, q[0]); });
  }
  function loadOwn() {
    if (!me()) { S.likes = {}; S.joined = {}; return Promise.resolve(); }
    return Promise.all([rest("topic_likes?select=topic_id&limit=1000&order=created_at.desc"), rest("initiative_members?select=initiative_id&limit=1000&order=created_at.desc")]).then(function (r) {
      S.likes = {}; S.joined = {};
      r[0].forEach(function (x) { S.likes[x.topic_id] = 1; }); r[1].forEach(function (x) { S.joined[x.initiative_id] = 1; });
    }, function () {});
  }
  var PAGE = 20;
  function myTown() { var a = auth(), p = a && a.state().profile; return store("bt-pueblo") || (p && p.pueblo) || ""; }
  // Lugar escogido: "" = todo, "pr" = del país, "d:<distrito>" o un pueblo
  function feedArgs(offset) {
    var p = S.pl, a = { p_limit: PAGE, p_offset: offset, p_recent: S.rec };
    if (p === "pr") a.p_country = true;
    else if (p.slice(0, 2) === "d:") a.p_towns = townsOf(p.slice(2));
    else if (p) { a.p_towns = [p]; a.p_recent = true; }
    else if (S.pueblo) a.p_skip = S.pueblo;
    return a;
  }
  // Las publicaciones se pintan completas (con su texto y sus leyes) tan pronto llegan; lo demás (pueblos, lo propio,
  // «Por revisar») se pide a la vez y se añade al llegar, sin hacerlas esperar.
  var feedSeq = 0, feedP = null, feedAt = 0, feedU = "";
  function myId() { var u = me(); return u ? u.id : ""; }
  function late() { if (started && S.view === "feed" && !onMine()) render(); } // sin abrir la pestaña no se pinta: así no se bajan fotos
  function loadQueue() {
    if (!isMod()) { S.queue = null; return Promise.resolve(); }
    return rpc("review_queue").then(function (q) { S.queue = q; }, function () {});
  }
  function loadFeed() {
    var my = ++feedSeq; S.pueblo = myTown();
    var places = rpc("batey_places").then(function (p) { if (my === feedSeq) S.places = p; }, function () {}), own = loadOwn(), set = loadSet();
    feedU = myId();
    loadQueue().then(late);
    return (feedP = Promise.all([
      rpc("batey_feed", feedArgs(0)),
      !S.pl && S.pueblo ? rpc("batey_feed", { p_towns: [S.pueblo], p_recent: true, p_limit: 4 }) : Promise.resolve([])
    ]).then(function (r) {
      return my !== feedSeq ? r : fill(r[0].concat(r[1])).then(function () { return r; });
    }).then(function (r) {
      if (my !== feedSeq) return feedP; // ya se pidió otra: manda la más reciente
      feedAt = Date.now();
      S.feed = spread(r[0]); S.feedMore = r[0].length === PAGE; S.feedAt = r[0].length;
      S.mineFeed = r[1].slice(0, 3); S.mineMore = r[1].length > 3;
      Promise.all([places, own, set]).then(function () { if (my === feedSeq) late(); });
    }, function (e) { if (my !== feedSeq) return feedP; throw e; }));
  }
  // Al entrar, al salir o cuando llega el perfil: la línea de tiempo solo se vuelve a pedir si cambia la
  // persona (quien modera ve fotos que los demás aún no) o su pueblo
  function feedAuth() {
    if (feedP && !S.error && feedU === myId() && S.pueblo === myTown()) return Promise.all([loadOwn(), loadQueue()]).then(late);
    return loadFeed().then(render, function () {});
  }
  function moreFeed() {
    var my = feedSeq;
    return rpc("batey_feed", feedArgs(S.feedAt)).then(complete).then(function (r) {
      if (my !== feedSeq) return;
      var seen = {}; S.feed.forEach(function (x) { seen[x.id] = 1; });
      S.feedAt += r.length; S.feedMore = r.length === PAGE;
      S.feed = S.feed.concat(spread(r.filter(function (x) { return !seen[x.id]; })));
    });
  }
  // Nunca dos publicaciones seguidas del mismo pueblo si hay otra que poner
  function spread(rows) {
    if (S.rec || S.pl) return rows;
    var q = rows.slice(), out = [];
    while (q.length) {
      var last = out[out.length - 1], k = 0;
      if (last && last.municipality) { k = q.findIndex(function (x) { return x.municipality !== last.municipality; }); if (k < 0) k = 0; }
      out.push(q.splice(k, 1)[0]);
    }
    return out;
  }
  function loadIni(id) {
    return Promise.all([
      rest("initiatives?select=*,profiles!initiatives_created_by_fkey(display_name)&id=eq." + id),
      rest("initiative_needs?select=id,label,people&initiative_id=eq." + id + "&order=id"),
      feedRows("&initiative_id=eq." + id + "&status=eq.visible&order=created_at.desc&limit=100"),
      me() ? rest("initiative_need_takers?select=need_id") : Promise.resolve([])
    ]).then(function (r) {
      if (!r[0].length) throw new Error(t("iniGone"));
      var i = r[0][0]; i.needs = r[1]; i.posts = r[2]; i.mine = {}; r[3].forEach(function (x) { i.mine[x.need_id] = 1; });
      S.ini = i; return complete(r[2]);
    });
  }
  // Mapa y distritos senatoriales de hoy (data/data.js)
  function mapMunis() { var D = root.PR_DATA || {}; return (D.map && D.map.munis) || []; }
  function districtsOf(town) { var m = mapMunis().filter(function (x) { return x.n === town; })[0]; return (m && m.s) || []; }
  function townsOf(d) { return mapMunis().filter(function (m) { return (m.s || []).indexOf(d) >= 0; }).map(function (m) { return m.n; }); }
  var CMT_SEL = "comments?select=id,parent_id,author_id,body,source_url,source_tier,useful_count,status,created_at,profiles!comments_author_id_fkey(display_name)";
  var QUOTE_SEL = ",review,quote_path,quote_page,quote_box,quote_text,qdoc:measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url),measures(id,code,law_number))";
  // Mi taller: ideas y pasajes privados (las reglas de la base solo dejan ver los propios)
  var QDOC = "measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url),measures(id,code,law_number))";
  function loadWorkshop() {
    return Promise.all([
      rest("workshop_ideas?select=id,title,notes,updated_at&order=updated_at.desc&limit=300"),
      rest("workshop_passages?select=id,idea_id,doc_path,page,box,text,note,created_at,qdoc:" + QDOC + "&order=created_at.desc&limit=2000")
    ]).then(function (r) {
      S.ws = { ideas: r[0], passages: r[1].map(function (p) { var q = quoteObj({ qdoc: p.qdoc, quote_path: p.doc_path, quote_page: p.page, quote_box: p.box, quote_text: p.text }); q.id = p.id; q.idea = p.idea_id; return q; }) };
    });
  }
  function loadTopic(id) {
    var u = me();
    return Promise.all([
      feedRows("&id=eq." + id),
      loadLinks([id]),
      rest(CMT_SEL + QUOTE_SEL + "&topic_id=eq." + id + "&order=created_at.asc&limit=500")
        .catch(function () { return rest(CMT_SEL + "&topic_id=eq." + id + "&order=created_at.asc&limit=500"); }), // sin la migración de citas
      u ? rest("comment_votes?select=comment_id").catch(function () { return []; }) : Promise.resolve([])
    ]).then(function (r) {
      if (!r[0].length) throw new Error(t("fail"));
      S.topic = r[0][0]; S.topic.links = S.links[id] = r[1][id] || []; S.comments = r[2]; S.mine = {};
      r[3].forEach(function (v) { S.mine[v.comment_id] = 1; });
      return loadOwn();
    });
  }
  function loadLaw(id) {
    return Promise.all([
      rest("measures?select=id,code,law_number,title_es,title_en,sources(url)&id=eq." + id),
      rest("topic_links?select=topic_id&measure_id=eq." + id)
    ]).then(function (r) {
      if (!r[0].length) throw new Error(t("fail"));
      S.law = r[0][0];
      var ids = r[1].map(function (x) { return x.topic_id; });
      if (!ids.length) { S.lawTopics = []; return; }
      // Cada tema con su conteo y todos sus enlaces (la ley puede compartir tema con otras)
      return Promise.all([
        feedRows("&status=eq.visible&id=in.(" + ids.join(",") + ")&order=last_activity_at.desc").then(complete)
      ]).then(function (q) { S.lawTopics = q[0]; });
    });
  }
  function loadOrder(id) {
    var B = root.BateySupabase;
    return Promise.all([
      rest("executive_orders?select=" + B.ORDER_SEL + ",note&id=eq." + id),
      rest("topic_links?select=topic_id&order_id=eq." + id)
    ]).then(function (r) {
      if (!r[0].length) throw new Error(t("fail"));
      S.order = B.orderObj(r[0][0]); S.order.note = r[0][0].note;
      var ids = r[1].map(function (x) { return x.topic_id; });
      if (!ids.length) { S.orderTopics = []; return; }
      return Promise.all([
        feedRows("&status=eq.visible&id=in.(" + ids.join(",") + ")&order=last_activity_at.desc").then(complete)
      ]).then(function (q) { S.orderTopics = q[0]; });
    });
  }
  // Perfil público: datos, temas que abrió y comentarios visibles (vistas
  // public_profiles y profile_comments; lo oculto o borrado no llega).
  function okUid(u) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(u || ""); }
  function loadProfile(uid) {
    if (!okUid(uid)) return Promise.reject(new Error(t("profGone")));
    var n = S.profLimit;
    return Promise.all([
      rest("public_profiles?select=id,display_name,bio,municipality,created_at,topics,comments&id=eq." + uid),
      feedRows("&status=neq.deleted&created_by=eq." + uid + "&order=created_at.desc&limit=" + n),
      rest("profile_comments?select=id,topic_id,parent_id,body,source_url,source_tier,useful_count,created_at,topic_title,topic_municipality,topic_status&author_id=eq." + uid + "&order=created_at.desc&limit=" + n)
        ,
      me() && me().id === uid ? rest("initiative_members?select=initiatives(id,title,starts_on,starts_at,place,goal,people,status,created_by)&order=created_at.desc&limit=50") : Promise.resolve([])
    ]).then(function (r) {
      S.prof = { id: uid, p: r[0][0] || null, topics: r[1], comments: r[2], go: r[3].map(function (x) { return x.initiatives; }).filter(Boolean) };
      return complete(r[1]);
    });
  }
  function loadMeasures() {
    if (S.measures) return Promise.resolve();
    return rest("measures?select=id,code,law_number,title_es&order=signed_on.desc.nullslast,id.desc").then(function (r) {
      S.measures = r.map(function (m) { m.find = fold(m.code + " " + (m.law_number || "") + " " + m.title_es); return m; });
    });
  }
  function loadLog() {
    return rest("moderation_log?select=id,action,comment_id,topic_id,link_id,reason,note,at&order=at.desc&limit=200").then(function (r) { S.log = r; });
  }
  function run(p) {
    S.loading = true; S.error = null; render();
    return p.then(function () { S.loading = false; render(); }, function (e) { S.loading = false; S.error = errMsg(e); render(); });
  }

  // ------------------------------------------------------------------
  // Piezas
  // ------------------------------------------------------------------
  function lawLabel(m) { return m && m.law_number ? t("law", { n: m.law_number }) : (m && m.code) || ""; }
  function linkChip(l, removable) {
    var x = removable ? '<span class="x" data-act="unlink" data-id="' + l.id + '" role="button" aria-label="' + esc(t("unlink")) + '">×</span>' : "";
    if (l.kind === "law") return '<button type="button" class="bt-lk" data-act="law" data-id="' + l.measure_id + '">' + esc(lawLabel(l.measures)) + "</button>" + x;
    if (l.kind === "order") return '<button type="button" class="bt-lk" data-act="order" data-id="' + l.order_id + '">' + esc((l.executive_orders && l.executive_orders.number) || t("kOrder")) + "</button>" + x;
    return '<a class="bt-lk ev" href="' + esc(l.url) + '" target="_blank" rel="noopener nofollow ugc">' + esc(fmtDate(l.happened_on)) + " · " + esc(l.title) + " · " + esc(host(l.url)) + " ↗</a>" + x;
  }
  function kindOf(links) {
    links = links || [];
    if (links.some(function (l) { return l.kind === "law"; })) return t("kLaw");
    if (links.some(function (l) { return l.kind === "order"; })) return t("kOrder");
    if (links.some(function (l) { return l.kind === "event"; })) return t("kEvent");
    return t("kIdea");
  }
  function countLbl(n) { return !n ? t("noComments") : n === 1 ? t("oneComment") : t("nComments", { n: nfmt(n) }); }
  // Título corto de una tarjeta: si el tema lleva el título oficial de la ley (lo pone el sistema
  // o el borrador), se muestra solo su frase clave (el nombre entre comillas o la primera cláusula).
  // La etiqueta «Ley N-AAAA» ya identifica la ley; el título completo se ve al abrir el tema.
  var LAW_PREFIX = /^(?:Ley|Law)\s+\S+?\s*[:·]\s*/;
  function keyPhrase(s) {
    s = String(s || "").trim();
    // SUTRA a veces omite la comilla de cierre: el nombre termina también en «;» o en « enmendar»
    // (o en «, a los fines», «con el fin»). Solo cuenta un nombre que empieza con mayúscula.
    var re = /[“"«]([^”"»;]{6,}?)(?:[”"»;]|\s+(?:y\s+)?(?:para\s+)?enmendar\s|,?\s+(?:a los fines|con el fin|con el propósito)|$)/g, q;
    while ((q = re.exec(s))) {
      if (/^[A-ZÁÉÍÓÚÑ0-9]/.test(q[1].trim())) return q[1].trim().replace(/[,.\s]+$/, "") + (q.index + q[0].length >= s.length && !/[”"»]$/.test(q[0]) ? "…" : "");
      re.lastIndex = q.index + 1;
    }
    var k = s.match(/conocid[ao]s? como (?:la |el )?([A-ZÁÉÍÓÚÑ][^,;]{6,}?)(?:,|;|\.\s|\s+(?:a los fines|con el fin)|$)/);
    if (k) return k[1].trim();
    var c = s.replace(/^Para\s+/i, "").split(/;|\.\s|,?\s+(?:a fin de|a los fines|con el fin|con el propósito|y para|según enmendad)/)[0].trim();
    return c ? c.charAt(0).toUpperCase() + c.slice(1) : s;
  }
  function lawOf(links) { return (links || []).filter(function (l) { return l.kind === "law" && l.measures; })[0]; }
  function isLawTitle(title) { return LAW_PREFIX.test(String(title || "")); }
  function cardTitle(x, links) {
    if (!isLawTitle(x.title)) return x.title;
    var l = lawOf(links);
    return keyPhrase(l && l.measures.title_es ? l.measures.title_es : String(x.title).replace(LAW_PREFIX, ""));
  }
  // Al abrir el tema: el título oficial completo de la ley, con su etiqueta
  function fullLawTitle(tp) {
    if (!isLawTitle(tp.title)) return "";
    var l = lawOf(tp.links), full = l && l.measures.title_es ? l.measures.title_es : String(tp.title).replace(LAW_PREFIX, "");
    return '<p class="bt-lede bt-lawt"><b>' + esc(l ? lawLabel(l.measures) : String(tp.title).match(LAW_PREFIX)[0].replace(/\s*[:·]\s*$/, "")) + ".</b> " + esc(full) + "</p>";
  }
  var ICO = {
    heart: '<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/>', talk: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
    hand: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c.4-4 2.5-6 5.5-6s5.1 2 5.5 6M15.5 14.2c3.3-.6 5.6 1.3 6 5"/>',
    cam: '<path d="M4 7.5h3.2L9 5h6l1.8 2.5H20v12H4z"/><circle cx="12" cy="13" r="3.6"/>', cal: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'
  };
  function ic(k) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + "</svg>"; }
  var COL = ["#A9442F", "#1F6FA3", "#3F7A4C", "#8A5A12", "#6A4C93", "#2B6E73"];
  function avatar(name, cls) {
    var n = String(name || "").trim(), k = 0; for (var i = 0; i < n.length; i++) k += n.charCodeAt(i);
    return '<span class="bt-a ' + (cls || "") + '" style="background:' + COL[k % COL.length] + '" aria-hidden="true">' + esc((n.match(/[\p{L}\p{N}]/u) || ["?"])[0].toUpperCase()) + "</span>";
  }
  function ago(s) {
    var m = Math.floor((Date.now() - new Date(s)) / 6e4), hr = Math.floor(m / 60), dd = Math.floor(hr / 24);
    return m < 1 ? t("now") : m < 60 ? t("mins", { n: m }) : hr < 24 ? t("hrs", { n: hr }) : dd < 2 ? t("yday") : dd < 7 ? t("days", { n: dd }) : fmtDate(s);
  }
  function hora(h) { var p = /^(\d+):(\d+)/.exec(h || ""); return p ? (p[1] % 12 || 12) + ":" + p[2] + (p[1] < 12 ? " am" : " pm") : ""; }
  // Las iniciativas llegan de dos formas: dentro de la publicación (on, at) o de su tabla (starts_on, starts_at)
  function when(i) {
    var on = i.starts_on || i.on, at = i.starts_at || i.at; if (!on) return t("noDate");
    var d = new Date(on + "T12:00:00"), en = lang() === "en", f = function (o) { return d.toLocaleDateString(en ? "en-US" : "es-PR", o).replace(".", ""); }, mo = f({ month: "short" });
    return f({ weekday: "long" }) + ", " + (en ? mo + " " + d.getDate() : d.getDate() + " " + mo) + (d.getFullYear() !== new Date().getFullYear() ? (en ? ", " : " ") + d.getFullYear() : "") + (at ? ", " + hora(at) : "");
  }
  function van(i) {
    var n = i.people, m = i.goal - n;
    if (i.status === "cancelled") return t("cancelled");
    if (i.status === "done") return n === 1 ? t("did1") : t("didN", { n: nfmt(n) });
    return (n === 1 ? t("go1") : t("goN", { n: nfmt(n) })) + ", " + (m <= 0 ? t("fact") : m === 1 ? t("miss1") : t("missN", { n: nfmt(m) }));
  }
  function isLead(i) { var u = me(); return !!(u && i.created_by === u.id); }
  function strip(i) {
    var open = i.status === "open", on = !!S.joined[i.id];
    return '<div class="bt-go"><button type="button" class="t" data-act="ini" data-id="' + i.id + '"><b>' + esc(i.title) + "</b>" + (open ? "<span>" + esc(when(i)) + "</span>" : "") + "<span>" + esc(van(i)) + "</span></button>" +
      (open && !(on && isLead(i)) ? '<button type="button" class="y" data-act="join" data-id="' + i.id + '" aria-pressed="' + on + '">' + esc(t(on ? "going" : "join")) + "</button>" : '<button type="button" class="y" data-act="ini" data-id="' + i.id + '">' + esc(t("see")) + "</button>") + "</div>";
  }
  function tiedCard(l) {
    if (l.kind === "law" && l.measures) return '<button type="button" class="bt-lw" data-act="law" data-id="' + l.measure_id + '"><small>' + esc(lawLabel(l.measures)) + "</small><b>" + esc(keyPhrase(l.measures.title_es)) + "</b></button>";
    if (l.kind === "order" && l.executive_orders) return '<button type="button" class="bt-lw" data-act="order" data-id="' + l.order_id + '"><small>' + esc(t("kOrder") + " " + l.executive_orders.number) + "</small><b>" + esc(orderWhat(l.executive_orders.title)) + "</b></button>";
    if (l.kind === "event") return '<a class="bt-lw" href="' + esc(l.url) + '" target="_blank" rel="noopener nofollow ugc"><small>' + esc(fmtDate(l.happened_on) + " · " + host(l.url)) + " ↗</small><b>" + esc(l.title) + "</b></a>";
    return "";
  }
  // El título de una orden empieza siempre igual («Orden ejecutiva de la gobernadora…, para …»): se muestra lo que hace
  function orderWhat(s) { s = String(s || ""); var m = /,?\s+(?:para|a los fines de|con el propósito de|a fin de)\s+/i.exec(s), w = m && m.index > 20 ? s.slice(m.index + m[0].length) : s; w = w.charAt(0).toUpperCase() + w.slice(1); return w.length > 170 ? w.slice(0, 168).replace(/\s+\S*$/, "") + "…" : w; }
  function photosHtml(x, who) {
    var P = x.photos || []; if (!P.length) return "";
    var alt = t("phAlt", { a: who || t("title") }), many = P.length > 1, ra = Math.min(1.91, Math.max(0.8, P[0].w / P[0].h));
    return '<div class="bt-ft' + (many ? " m" : "") + '" style="--ra:' + ra.toFixed(3) + '"' + (many ? ' role="group" aria-label="' + esc(t("phN", { n: P.length })) + '" tabindex="0"' : "") + ">" + P.map(function (f, k) {
      return '<button type="button" data-act="foto" data-id="' + k + '" aria-label="' + esc(t("phOpen")) + '"><img data-ph="' + esc(f.path) + '" alt="' + esc(alt) + '" width="' + f.w + '" height="' + f.h + '" loading="lazy" decoding="async">' + (many ? "<span>" + (k + 1) + "/" + P.length + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  function hydratePhotos() {
    var ims = [].slice.call(el.querySelectorAll("img[data-ph]")); if (!ims.length) return;
    signPhotos(ims.map(function (i) { return i.dataset.ph; })).catch(function () {}).then(function () {
      ims.forEach(function (i) {
        var u = URLS[i.dataset.ph], bad = function () { var b = i.parentNode; if (b) { b.classList.add("bad"); b.disabled = true; b.textContent = t("phGone"); } };
        if (!u) return bad(); i.onerror = bad; i.src = u.u;
      });
    });
  }
  // Una publicación. o.full: abierta (texto entero, sin botón para abrirla); o.noini: ya se está dentro de su iniciativa
  function postHtml(x, o) {
    o = o || {};
    var links = S.links[x.id] || [], fc = !x.body ? S.prev[x.first_comment_id] : null, i = x.initiative && !o.noini ? x.initiative : null, u = me();
    var uid = x.created_by, name = x.created_by_name, body = x.body;
    if (x.law_of) { uid = fc && fc.author_id; name = fc && fc.profiles && fc.profiles.display_name; body = (fc && fc.body) || ""; }
    else if (!body && !(x.moment === "start")) body = [isLawTitle(x.title) && lawOf(links) ? "" : x.title, x.summary || (fc && !o.full && fc.body)].filter(Boolean).join("\n\n");
    if (x.moment === "start" && !body && !i) body = x.title;
    var tag = x.review ? ["w", "tgRev"] : x.status === "hidden" ? ["w", "tgHid"] : x.moment === "done" ? ["g", "tgDone"] : x.moment === "update" ? ["", "tgUpdate"] : x.moment === "start" ? ["", "tgStart"] : null;
    var big = body.length <= 200 && !i && !links.length, n = x.comments - (x.law_of ? 1 : 0), own = u && uid === u.id;
    var txt = !body ? "" : o.full ? '<p class="bt-tx' + (big ? "" : " l") + '">' + esc(body) + "</p>" : '<button type="button" class="bt-tx c' + (big ? "" : " l") + '" data-act="topic" data-id="' + x.id + '">' + esc(body) + "</button>";
    var ini = i ? strip(i) : "";
    return '<article class="bt-p" data-post="' + x.id + '"><div class="bt-ph">' + avatar(name || t("title")) + "<div>" + (name ? authorBtn(uid, name) : "<b>" + esc(t("title")) + "</b>") + "<small>" + esc(x.municipality || t("wholePR")) + ', <time datetime="' + esc(x.created_at) + '">' + esc(ago(x.created_at)) + "</time></small></div>" +
      (tag ? '<span class="bt-tag ' + tag[0] + '">' + esc(t(tag[1])) + "</span>" : "") + "</div>" + photosHtml(x, name) + txt + links.map(tiedCard).join("") + ini +
      (x.status !== "visible" ? "" : '<div class="bt-ac">' + (own && !x.law_of ? '<span aria-label="' + esc(t("like", { n: x.likes })) + '">' + ic("heart") + (x.likes ? nfmt(x.likes) : "") + "</span>"
        : '<button type="button"' + (S.likes[x.id] ? ' class="on"' : "") + ' data-act="like" data-id="' + x.id + '" aria-pressed="' + !!S.likes[x.id] + '" aria-label="' + esc(t("like", { n: x.likes })) + '">' + ic("heart") + (x.likes ? nfmt(x.likes) : "") + "</button>") +
      '<button type="button" data-act="' + (o.full ? "write" : "topic") + '" data-id="' + x.id + '" aria-label="' + esc(t("cmts", { n: Math.max(0, n) })) + '">' + ic("talk") + (n > 0 ? nfmt(n) : "") + "</button>" +
      '<button type="button" data-act="share" data-id="' + x.id + '" aria-label="' + esc(t("share")) + '">' + ic("send") + "</button>" +
      (x.initiative_id || links.length ? "" : '<button type="button" class="r" data-act="org" data-id="' + x.id + '">' + ic("hand") + esc(t("organize")) + "</button>") + "</div>") + (o.after || "") + "</article>";
  }
  function postList(rows, o) { return '<div class="bt-fd">' + rows.map(function (x) { return postHtml(x, typeof o === "function" ? o(x) : o); }).join("") + "</div>"; }
  function authorBtn(uid, name, cls) {
    if (!uid || !name) return "<b>" + esc(name || "—") + "</b>";
    return '<button type="button" class="' + (cls || "bt-au") + '" data-act="profile" data-uid="' + esc(uid) + '" aria-label="' + esc(t("viewProfile", { a: name })) + '">' + esc(name) + "</button>";
  }
  function head() {
    return '<header class="bt-head bt-top">' + LOGO() + '<span class="lgo-n" data-home aria-hidden="true">Borinquen</span><h2 id="bateyT" class="sr">' + esc(t("title")) + '</h2><p class="bt-sub">' + esc(t("subtitle")) + "</p></header>";
  }
  function backBar() { return '<div class="bt-bar">' + LOGO() + '<button type="button" class="btn" data-act="back">← ' + esc(t("back")) + "</button></div>"; }
  function foot() {
    if (MINE) return "";
    return '<footer class="bt-foot"><details><summary>' + esc(t("howTitle")) + "</summary><p>" + esc(t("how") + (SET && SET.filter_on ? " " + t("howAuto") : "")) + '</p></details><button type="button" class="bt-link" data-act="log">' + esc(t("logBtn")) + "</button></footer>";
  }
  function failBox() { return '<div class="bt-fail"><p>' + esc(S.error) + '</p><button type="button" class="btn" data-act="retry">' + esc(t("retry")) + "</button></div>"; }
  function loadingP() { return '<p class="bt-muted">' + esc(t("loading")) + "</p>"; }
  function signInBox() {
    if (!auth()) return '<p class="bt-note">' + esc(t("noAuth")) + "</p>";
    return '<div class="bt-signin"><p>' + esc(t("signIn")) + '</p><button type="button" class="btn primary" data-act="signin">' + esc(t("signInBtn")) + "</button></div>";
  }
  function puebloSelect(name, val, id) {
    return '<select name="' + name + '"' + (id ? ' id="' + id + '"' : "") + '><option value="">' + esc(t("choosePueblo")) + "</option>" +
      munis().map(function (m) { return '<option' + (m === val ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + "</select>";
  }

  // ------------------------------------------------------------------
  // Vistas
  // ------------------------------------------------------------------
  function sayBar(txt, act) {
    var u = me();
    return '<div class="bt-say"><button type="button" class="me" data-act="mio" aria-label="' + esc(t("fMine")) + '">' + (u ? avatar(u.display_name) : '<span class="bt-a" style="background:var(--muted)" aria-hidden="true">?</span>') + "</button>" +
      '<button type="button" class="wr" data-act="' + (act || "new") + '">' + esc(txt) + "</button></div>";
  }
  function isTown(p) { return !!p && p !== "pr" && p.slice(0, 2) !== "d:"; }
  function placeName(p) { return p === "pr" ? t("ofPais") : p.slice(0, 2) === "d:" ? t("distr", { d: p.slice(2) }) : p; }
  // El contorno de cada pueblo, del mismo mapa de Gobierno
  function shape(town) {
    var m = mapMunis().filter(function (x) { return x.n === town; })[0]; if (!m) return ic("pin");
    var xs = [], ys = []; (m.d.match(/-?[\d.]+,-?[\d.]+/g) || []).forEach(function (q) { q = q.split(","); xs.push(+q[0]); ys.push(+q[1]); });
    var x = Math.min.apply(0, xs), y = Math.min.apply(0, ys);
    return '<svg class="t" viewBox="' + [x, y, Math.max.apply(0, xs) - x, Math.max.apply(0, ys) - y].join(" ") + '" aria-hidden="true"><path d="' + m.d + '"/></svg>';
  }
  function townStrip() {
    var wk = Date.now() - 7 * 864e5, at = {}, list = [];
    S.places.forEach(function (x) { at[x.town] = +new Date(x.at) > wk; });
    [S.pueblo, isTown(S.pl) ? S.pl : ""].concat(S.places.slice(0, 12).map(function (x) { return x.town; })).forEach(function (n) { if (n && list.indexOf(n) < 0) list.push(n); });
    function b(v, l, i, cls) { return '<button type="button" class="' + (cls || "") + '" data-act="pl" data-pl="' + esc(v) + '" aria-pressed="' + (S.pl === v) + '"><i>' + i + "</i>" + esc(l) + "</button>"; }
    return '<nav class="bt-lug" aria-label="' + esc(t("places")) + '">' + b("", t("all"), '<svg class="i" viewBox="-2 -2 104 35.1" style="stroke-width:3" aria-hidden="true"><use href="#lgo"/></svg>') +
      list.map(function (n) { return b(n, n, shape(n), at[n] ? "new" : ""); }).join("") +
      (S.pl && !isTown(S.pl) ? b(S.pl, placeName(S.pl), ic("map")) : "") + '<button type="button" data-act="where"><i>' + ic("map") + "</i>" + esc(t("more2")) + "</button></nav>";
  }
  function h2(txt, act, lbl) { return '<div class="bt-h2"><h3>' + esc(txt) + "</h3>" + (act ? '<button type="button" class="bt-link" data-act="' + act + '">' + esc(lbl) + "</button>" : "") + "</div>"; }
  function nada(txt) { return '<div class="bt-nada"><b>' + esc(txt) + "</b><span>" + esc(t("nobodyS")) + '</span><button type="button" class="btn primary" data-act="new">' + esc(t("first")) + "</button></div>"; }
  function viewFeed() {
    if (S.fTab === "mine") return head() + '<div class="bt-bar"><button type="button" class="btn" data-act="feed">← ' + esc(t("back")) + "</button></div>"; // debajo va el nodo del perfil propio (#miPerfil)
    var top = head() + townStrip() + sayBar(isTown(S.pl) ? t("sayIn", { p: S.pl }) : t("say")) +
      (S.queue && (S.queue.length || (SET && SET.filter_on === false)) ? '<button type="button" class="btn bt-big" data-act="queue">' + esc(S.queue.length ? t("queue") + " · " + nfmt(S.queue.length) : t("autoOff")) + "</button>" : "");
    if (S.error) return top + failBox();
    if (S.loading && !S.feed.length && !S.mineFeed.length) return top + loadingP();
    var more = S.feedMore ? '<button type="button" class="btn bt-more bt-big" data-act="more">' + esc(t("moreB")) + "</button>" : "";
    if (S.pl) return top + (isTown(S.pl) ? "" : h2(placeName(S.pl))) + (S.feed.length ? postList(S.feed) + more : '<div class="bt-fd">' + nada(t("nobody", { p: placeName(S.pl) })) + "</div>") + foot();
    var out = S.pueblo ? (S.mineFeed.length ? h2(t("inTown", { p: S.pueblo }), S.mineMore ? "mytown" : "", t("moreOf", { p: S.pueblo })) + postList(S.mineFeed) : "")
      : '<button type="button" class="btn bt-big" data-act="where">' + esc(t("pickTown")) + "</button>";
    if (S.feed.length) out += h2(t(S.rec ? "latest" : "moves"), "order2", t("chg")) + postList(S.feed) + more;
    if (!S.feed.length && !S.mineFeed.length) out += '<div class="bt-fd">' + nada(t("nobodyAll")) + "</div>";
    return top + out + foot();
  }
  function opt(act, v, on, b, s) { return '<button type="button" class="bt-opt" data-act="' + act + '" data-pl="' + esc(v) + '" aria-pressed="' + on + '"><span><b>' + esc(b) + "</b><small>" + esc(s) + "</small></span><i></i></button>"; }
  function viewWhere() {
    var has = {}, M = mapMunis(), D = (root.PR_DATA || {}).map || {}; S.places.forEach(function (x) { has[x.town] = 1; });
    return backBar() + '<header class="bt-head"><h2 id="bateyT">' + esc(t("whereT")) + "</h2></header>" +
      '<label class="bt-lbl">' + esc(t("myTownQ")) + '<select id="btTown" class="bt-find"><option value="">' + esc(t("peNoPueblo")) + "</option>" + munis().map(function (m) { return "<option" + (m === S.pueblo ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + "</select><small>" + esc(t("myTownS")) + "</small></label>" +
      "<div>" + (S.pueblo ? districtsOf(S.pueblo).map(function (d) { return opt("pl", "d:" + d, S.pl === "d:" + d, t("distr", { d: d }), t("distrS")); }).join("") : "") + opt("pl", "pr", S.pl === "pr", t("ofPais"), t("ofPaisS")) + "</div>" +
      "<b>" + esc(t("tapTown")) + '</b><svg class="bt-map" viewBox="0 0 ' + D.w + " " + D.h + '" role="img" aria-label="' + esc(t("mapA")) + '">' + M.map(function (m) { return '<path d="' + m.d + '" data-act="pl" data-pl="' + esc(m.n) + '" class="' + (S.pl === m.n ? "s" : has[m.n] ? "t" : "") + '"><title>' + esc(m.n) + "</title></path>"; }).join("") + "</svg>" +
      '<p class="bt-note">' + esc(t("mapS")) + '</p><select id="btGo" class="bt-find" aria-label="' + esc(t("fromList")) + '"><option value="">' + esc(t("fromList")) + "</option>" + munis().map(function (m) { return "<option>" + esc(m) + "</option>"; }).join("") + "</select>";
  }
  function viewSort() {
    return backBar() + '<header class="bt-head"><h2 id="bateyT">' + esc(t("ordT")) + "</h2></header><div>" + opt("sort", "", !S.rec, t("ordA"), t("ordAs")) + opt("sort", "1", S.rec, t("ordR"), t("ordRs")) + '</div><p class="bt-body">' + esc(t("ordHow")) + "</p>";
  }
  function viewIni() {
    if (S.error) return backBar() + failBox();
    if (!S.ini) return backBar() + loadingP();
    var i = S.ini, lead = isLead(i), on = !!S.joined[i.id], open = i.status === "open", name = i.profiles && i.profiles.display_name, first = i.posts[i.posts.length - 1];
    var intro = first && first.id === i.topic_id && first.body ? first.body : "";
    return backBar() + (S.notice ? '<p class="bt-ok2" role="status">' + esc(S.notice) + "</p>" : "") + '<section class="bt-in"><div><span class="pl">' + esc(i.municipality || t("wholePR")) + (i.status === "done" ? " · " + esc(t("tgDone")) : "") + '</span><h2 id="bateyT">' + esc(i.title) + "</h2></div>" +
      (intro ? '<p class="bt-body">' + esc(intro).replace(/\n/g, "<br>") + "</p>" : "") +
      (S.iniEdit ? iniForm(i) : '<div class="bt-fx"><p>' + ic("cal") + "<span>" + esc(when(i)) + "</span></p><p>" + ic("pin") + "<span>" + esc(i.place || t("noPlace")) + "</span></p></div>") +
      '<div class="bt-van"><strong>' + esc(van(i)) + "</strong>" + (i.status === "cancelled" ? "" : '<div class="bt-mt"><i style="width:' + Math.min(100, i.people / i.goal * 100) + '%"></i></div>') +
      (open ? (lead ? "<span>" + esc(t("youLead")) + "</span>" : '<button type="button" class="btn ' + (on ? "on bt-big" : "primary") + '" data-act="join" data-id="' + i.id + '" aria-pressed="' + on + '">' + esc(t(on ? "goingL" : "join")) + "</button>") : "") +
      "<small>" + (name ? t("lead", { a: authorBtn(i.created_by, name) }) + "<br>" : "") + esc(t("private")) + "</small></div>" +
      (lead && open && !S.iniEdit ? '<div class="bt-adm"><button type="button" class="bt-link" data-act="iedit">' + esc(t("edit")) + '</button><button type="button" class="bt-link" data-act="idone">' + esc(t("done")) + '</button><button type="button" class="bt-link" data-act="icancel">' + esc(t("cancelI")) + "</button></div>" : "") +
      (open && i.needs.length ? "<div><b>" + esc(t("needsT")) + "</b>" + i.needs.map(function (n) { var m = !!i.mine[n.id]; return '<div class="bt-nd"><span>' + esc(n.label) + (n.people ? "<small>" + esc(n.people === 1 ? t("take1") : t("takeN", { n: nfmt(n.people) })) + "</small>" : "") + '</span><button type="button" class="btn' + (m ? " on" : "") + '" data-act="need" data-id="' + n.id + '" aria-pressed="' + m + '">' + esc(t(m ? "taken" : "take")) + "</button></div>"; }).join("") + "</div>" : "") +
      (i.from_topic_id ? '<button type="button" class="bt-link" data-act="topic" data-id="' + i.from_topic_id + '">' + esc(t("from")) + "</button>" : "") + "</section>" +
      h2(t("howGoes")) + (on && i.status !== "cancelled" ? sayBar(t("update"), "upd") : "") + (i.posts.length ? postList(i.posts, { noini: 1 }) : '<p class="bt-muted">' + esc(t("noUpd")) + "</p>") + foot();
  }
  function iniFields(d) {
    return '<div class="bt-two"><label class="bt-lbl">' + esc(t("iOn")) + '<input name="iOn" type="date" value="' + esc(d.iOn || "") + '"></label><label class="bt-lbl">' + esc(t("iAt")) + '<input name="iAt" type="time" value="' + esc(d.iAt || "") + '"></label></div>' +
      '<label class="bt-lbl">' + esc(t("iPl")) + '<input name="iPlace" maxlength="120" placeholder="' + esc(t("iPlph")) + '" value="' + esc(d.iPlace || "") + '"></label>' +
      '<label class="bt-lbl">' + esc(t("iG")) + '<input name="iGoal" type="number" inputmode="numeric" min="2" max="500" value="' + esc(d.iGoal || 10) + '"></label>';
  }
  function iniForm(i) {
    return '<form class="bt-form pub" data-form="iedit" novalidate>' + iniFields({ iOn: i.starts_on, iAt: (i.starts_at || "").slice(0, 5), iPlace: i.place, iGoal: i.goal }) +
      '<p class="bt-err" role="alert" hidden></p><div class="bt-row"><button class="btn primary" type="submit">' + esc(t("wsSave")) + '</button><button type="button" class="bt-link" data-act="iback">' + esc(t("cancel")) + "</button></div></form>";
  }
  function viewQueue() {
    var q = S.queue;
    return backBar() + '<header class="bt-head"><h2 id="bateyT">' + esc(t("queueT")) + '</h2><p class="bt-lede">' + esc(t("queueL")) + "</p></header>" + (S.notice ? '<p class="bt-ok2" role="status">' + esc(S.notice) + "</p>" : "") +
      (SET && SET.filter_on === false ? '<div class="bt-van bt-off"><strong>' + esc(t("autoOff")) + "</strong><small>" + esc(t("autoOffS")) + '</small><button type="button" class="btn primary" data-act="autoon">' + esc(t("autoOn")) + '</button><p class="bt-err" role="alert" hidden></p></div>' : "") + (S.error ? failBox() : !q ? loadingP() : !q.length ? '<p class="bt-muted">' + esc(t("queue0")) + "</p>" :
      '<div class="bt-fd">' + q.map(function (x, k) {
        var key = x.kind + x.id;
        return '<article class="bt-p"><div class="bt-ph">' + avatar(x.author) + "<div><b>" + esc(x.author || "—") + "</b><small>" + esc([x.town, ago(x.at)].filter(Boolean).join(", ")) + '</small></div><span class="bt-tag w">' + esc(x.pending ? t("qPend") : t("qRep", { n: x.reports.length })) + "</span></div>" + photosHtml(x, x.author) +
          '<p class="bt-tx l">' + esc([x.initiative, x.text].filter(Boolean).join("\n")) + "</p>" + (x.why ? '<p class="bt-why">' + esc(t("why", { m: x.why })) + "</p>" : "") + (x.reports.length ? '<ul class="bt-rl">' + x.reports.map(function (r) { return "<li>" + esc(t("r_" + r.reason) + (r.note ? ": " + r.note : "")) + "</li>"; }).join("") + "</ul>" : "") +
          '<div class="bt-qa">' + (x.mine ? '<p class="bt-note">' + esc(t("qOwn")) + "</p>" : S.modFor === key ? reasonForm("qhide", k) : '<div class="bt-row"><button type="button" class="btn primary" data-act="qok" data-id="' + k + '">' + esc(t(x.pending ? "approve" : "keep")) + '</button><button type="button" class="btn bt-big" data-act="qno" data-id="' + k + '">' + esc(t("hideIt")) + '</button><button type="button" class="bt-link" data-act="topic" data-id="' + x.topic_id + '">' + esc(t("openIt")) + "</button></div>") + "</div></article>";
      }).join("") + "</div>");
  }

  function lawPicker(d) {
    if (d.law) return '<div class="bt-picked"><span><b>' + esc(lawLabel(d.law)) + "</b> · " + esc(d.law.code) + '</span><button type="button" class="bt-link" data-act="unpick">' + esc(t("change")) + "</button></div>";
    var q = fold(d.lawq || "").trim(), list = "";
    if (!S.measures) list = loadingP();
    else if (q.length >= 1) {
      var hits = S.measures.filter(function (m) { return m.find.indexOf(q) >= 0; }).slice(0, 25);
      list = hits.length ? '<ul class="bt-pick">' + hits.map(function (m) {
        return '<li><button type="button" data-act="pick" data-id="' + m.id + '"><b>' + esc(lawLabel(m)) + "</b> <span>" + esc(m.law_number ? m.code + " · " : "") + esc(m.title_es.slice(0, 120)) + "</span></button></li>";
      }).join("") + "</ul>" : '<p class="bt-muted">' + esc(t("none")) + "</p>";
    }
    return '<label class="sr" for="btLawQ">' + esc(t("findLaw")) + '</label><input id="btLawQ" class="bt-find" type="search" autocomplete="off" placeholder="' + esc(t("findLaw")) + '" value="' + esc(d.lawq || "") + '">' + list;
  }
  function orderPicker(d) {
    if (d.order) return '<div class="bt-picked"><span><b>' + esc(d.order.number) + "</b> · " + esc(fmtDate(d.order.signed_on)) + '</span><button type="button" class="bt-link" data-act="unpicko">' + esc(t("change")) + "</button></div>";
    var list = "";
    if (S.orderHits === null) list = loadingP();
    else if (S.orderHits) list = S.orderHits.length ? '<ul class="bt-pick">' + S.orderHits.map(function (o) {
      return '<li><button type="button" data-act="picko" data-id="' + o.id + '"><b>' + esc(o.number) + "</b> <span>" + esc(fmtDate(o.signed_on)) + " · " + esc(o.title.slice(0, 120)) + "</span></button></li>";
    }).join("") + "</ul>" : '<p class="bt-muted">' + esc(t("none")) + "</p>";
    return '<label class="sr" for="btOrdQ">' + esc(t("findOrder")) + '</label><input id="btOrdQ" class="bt-find" type="search" autocomplete="off" placeholder="' + esc(t("findOrder")) + '" value="' + esc(d.orderq || "") + '">' + list;
  }
  // Búsqueda de órdenes en la base (son miles): por número o por palabras del título
  var ordT = 0, ordSeq = 0;
  function findOrders(q) {
    clearTimeout(ordT); var my = ++ordSeq;
    ordT = setTimeout(function () {
      var w = String(q || "").trim().replace(/[*,()"\\]/g, " ").replace(/\s+/g, " ");
      var f = w ? "&or=(number.ilike.*" + encodeURIComponent(w) + "*,title.ilike.*" + encodeURIComponent(w) + "*)" : "";
      rest("executive_orders?select=id,number,title,signed_on" + f + "&order=signed_on.desc,number.desc&limit=25").then(function (r) {
        if (my !== ordSeq) return; S.orderHits = r; render();
      }, function () { if (my === ordSeq) { S.orderHits = []; render(); } });
    }, w0(q) ? 250 : 0);
  }
  function w0(q) { return !!String(q || "").trim(); }
  function tieFields(d) {
    var r = '<div class="bt-radios" role="radiogroup">' + [["none", "tieNone"], ["law", "tieLaw"], ["order", "tieOrder"], ["event", "tieEvent"]].map(function (k) {
      if (k[0] === "none" && d.mode === "tie") return "";
      return '<label><input type="radio" name="tie" value="' + k[0] + '"' + (d.tie === k[0] ? " checked" : "") + ">" + esc(t(k[1])) + "</label>";
    }).join("") + "</div>";
    if (d.tie === "law") r += lawPicker(d);
    if (d.tie === "order") r += orderPicker(d);
    if (d.tie === "event") r += '<label class="bt-lbl">' + esc(t("evTitle")) + '<input name="evTitle" maxlength="200" value="' + esc(d.evTitle || "") + '"></label>' +
      '<label class="bt-lbl">' + esc(t("evDate")) + '<input name="evOn" type="date" value="' + esc(d.evOn || "") + '"></label>' +
      '<label class="bt-lbl">' + esc(t("evUrl")) + '<input name="evUrl" type="url" inputmode="url" maxlength="500" placeholder="https://…" value="' + esc(d.evUrl || "") + '"></label>';
    return r;
  }
  function photoField(d) {
    if (!canPhoto()) return "";
    var P = d.photos || [];
    return '<div class="bt-pf">' + (P.length ? '<div class="g">' + P.map(function (f, k) { return '<span><img src="' + f.url + '" alt=""><button type="button" data-act="phdel" data-id="' + k + '" aria-label="' + esc(t("phDel")) + '">×</button></span>'; }).join("") + "</div>" : "") +
      (P.length < FOTOS ? '<label class="btn bt-big">' + ic("cam") + esc(t("phAdd")) + '<input id="btFotos" class="sr" type="file" accept="image/*" multiple></label>' : "") +
      "<small>" + esc(t("phAddS", { n: FOTOS }) + (SET.photos_open ? "" : " " + t("phOnly"))) + "</small></div>";
  }
  function addPhotos(files) {
    var d = S.draft, P = d.photos = d.photos || [], list = [].slice.call(files), max = FOTOS - P.length;
    if (list.length > max) toast(t("phMax", { n: FOTOS }));
    // De una en una: varias fotos grandes a la vez llenan la memoria de un teléfono
    return list.slice(0, max).reduce(function (p, f) { return p.then(function () { return shrink(f).then(function (x) { P.push(x); }, function () { toast(t("phBad")); }); }); }, Promise.resolve()).then(function () { if (S.draft === d) render(); });
  }
  // Sube las fotos a la carpeta propia. Una que ya subió no se repite si se intenta otra vez
  function upload(P) {
    var uid = me().id;
    return Promise.all(P.map(function (f) {
      if (f.path) return null; var path = uid + "/" + uuid() + ".jpg";
      return sbCall("/storage/v1/object/batey-fotos/" + path, f.blob, "image/jpeg").then(function () { f.path = path; }, function () { throw new Error(t("phLost")); });
    })).then(function () { return P.map(function (f) { return { path: f.path, w: f.w, h: f.h }; }); });
  }
  function viewNew() {
    var d = S.draft, i = d && d.ini, ttl = t(!d ? "pub" : d.close === "done" ? "pubDone" : d.close ? "pubCancel" : i ? "pubUpd" : "pub");
    var hd = backBar() + '<header class="bt-head">' + (i ? '<p class="eyebrow">' + esc(i.title) + "</p>" : "") + '<h2 id="bateyT">' + esc(ttl) + "</h2></header>";
    if (!me()) return hd + signInBox();
    return hd + '<form class="bt-form pub" data-form="topic" novalidate>' + (d.close ? '<p class="bt-note">' + esc(t(d.close === "done" ? "pubDoneH" : "pubCancelH")) + "</p>" : "") +
      '<label class="sr" for="pbText">' + esc(t("pubPh")) + '</label><textarea id="pbText" name="text" rows="5" maxlength="2000" placeholder="' + esc(t("pubPh")) + '">' + esc(d.text || "") + "</textarea>" + photoField(d) +
      (i ? "" : '<label class="bt-lbl">' + esc(t("where")) + '<select name="muni"><option value="">' + esc(t("wholePR")) + "</option>" + munis().map(function (m) { return "<option" + (m === d.muni ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + "</select></label>" +
        '<button type="button" class="bt-sw" data-act="ask" aria-pressed="' + !!d.ask + '"><span><b>' + esc(t("ask")) + "</b><small>" + esc(t("askS")) + "</small></span><i></i></button>" +
        (d.ask ? '<label class="bt-lbl">' + esc(t("iT")) + '<input name="iTitle" maxlength="80" placeholder="' + esc(t("iTph")) + '" value="' + esc(d.iTitle || "") + '"></label>' + iniFields(d) +
          '<label class="bt-lbl">' + esc(t("iN")) + '<textarea name="iNeeds" rows="2" maxlength="600" placeholder="' + esc(t("iNph")) + '">' + esc(d.iNeeds || "") + "</textarea></label>" : "") +
        (d.tieOpen ? "<fieldset><legend>" + esc(t("tTie")) + "</legend>" + tieFields(d) + "</fieldset>" : '<button type="button" class="bt-link" data-act="addtie">+ ' + esc(t("addTie")) + "</button>")) +
      (S.quote ? "<fieldset><legend>" + esc(t("qFirst")) + '</legend><label class="sr" for="btBody">' + esc(t("qFirst")) + '</label><textarea id="btBody" name="body" rows="3" maxlength="2000" placeholder="' + esc(t("qWrite")) + '">' + esc(d.body || "") + "</textarea>" + quoteAttached() + "</fieldset>" : "") +
      '<p class="bt-err" role="alert" hidden></p><button class="btn primary" type="submit">' + esc(t(d.close === "cancel" ? "cancelI" : "pub")) + '</button><p class="bt-rules">' + esc(t("pubRules") + (SET && SET.filter_on ? " " + t("autoRule") : "")) + "</p></form>";
  }

  function tierChip(c, q, k) {
    // Una cita de ley es una fuente oficial: el PDF de la ley guardado en la app
    var law = q ? '<button type="button" class="bt-chip t2" data-act="qopen" data-id="' + k + '">' + esc(t("tierOfficial")) + " · " + esc(quoteLabel(q)) + "</button>" : "";
    if (law && !c.source_url) return law;
    if (law) return law + tierChip(c);
    if (!c.source_url) return '<span class="bt-chip t0">' + esc(t("tierNone")) + "</span>";
    return '<a class="bt-chip t' + c.source_tier + '" href="' + esc(c.source_url) + '" target="_blank" rel="noopener nofollow ugc">' + esc(c.source_tier === 2 ? t("tierOfficial") : t("tierOther")) + " · " + esc(host(c.source_url)) + "</a>";
  }
  function reasonForm(which, id) {
    var opts = REASONS.map(function (r) { return '<option value="' + r + '">' + esc(t("r_" + r)) + "</option>"; }).join("");
    return '<form class="bt-rf" data-form="' + which + '" data-id="' + id + '"><label>' + esc(t(which === "report" ? "reportTitle" : which === "reporttopic" ? "repPost" : "modTitle")) + '<select name="reason">' + opts + "</select></label>" +
      "<label>" + esc(t(/^report/.test(which) ? "reportNote" : "modNote")) + '<input name="note" maxlength="500"></label>' +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t(/^report/.test(which) ? "reportSend" : "modSend")) + '</button><button class="btn" type="button" data-act="cancel">' + esc(t("cancel")) + "</button></div></form>";
  }
  // Cita de un pasaje: la imagen recortada del PDF oficial (se dibuja al verse), su lugar y el texto OCR
  // Confirmación en línea para borrar lo propio (kind: c = comentario, t = tema)
  function delAsk(kind, id) {
    return '<div class="bt-own"><button type="button" data-act="delask" data-kind="' + kind + '" data-id="' + id + '">' + esc(t("del")) + "</button></div>";
  }
  function delConfirm(kind, id) {
    if (S.delFor !== kind + id) return "";
    return '<div class="bt-confirm" role="group" aria-label="' + esc(t("del")) + '"><p>' + esc(t(kind === "t" ? "delPQ" : "delCQ")) + "</p>" +
      '<div class="bt-row"><button type="button" class="btn danger" data-act="delyes" data-kind="' + kind + '" data-id="' + id + '">' + esc(t("delYes")) + '</button><button type="button" class="btn" data-act="delno">' + esc(t("cancel")) + "</button></div></div>";
  }
  function quoteObj(c) {
    var B = root.BateySupabase, d = c.qdoc && B && B.docObj ? B.docObj(c.qdoc) : null;
    var m = c.qdoc && c.qdoc.measures;
    if (!d && c.quote_path && B) d = { url: B.config.docs + "/" + c.quote_path.split("/").map(encodeURIComponent).join("/"), path: c.quote_path, title_es: "", title_en: "" };
    if (d && m) d.measure = m;
    return d ? { doc: d, path: c.quote_path, page: c.quote_page, box: c.quote_box, text: c.quote_text, measure: m } : null;
  }
  function quoteLabel(q) {
    var m = q.measure || (q.doc && q.doc.measure) || {};
    return (m.law_number ? t("law", { n: m.law_number }) : m.code) || (q.doc && (lang() === "en" ? q.doc.title_en : q.doc.title_es)) || t("kLaw");
  }
  function quoteHtml(q, removable) {
    var k = S.qs.push(q) - 1, lbl = quoteLabel(q);
    return '<figure class="bt-q"><div class="bt-qimg" data-q="' + k + '"><p class="bt-qtx">«' + esc(q.text) + '»</p></div><figcaption><span><b>' + esc(lbl) + "</b> · " + esc(t("qPage", { p: q.page })) + "</span>" +
      (removable ? '<button type="button" class="bt-link" data-act="qdrop">' + esc(t("qRemove")) + "</button>" : '<button type="button" class="bt-link" data-act="qopen" data-id="' + k + '">' + esc(t("qOpen")) + "</button>") +
      "</figcaption>" + (removable ? "" : "<details><summary>" + esc(t("qOcr")) + "</summary><p>" + esc(q.text) + "</p></details>") + "</figure>";
  }
  function hydrateQuotes() {
    var D = root.BorinquenDocs; if (!D || !D.crop) return;
    var boxes = el.querySelectorAll(".bt-qimg[data-q]:not([data-done])");
    function draw(b) {
      if (b.dataset.done) return; b.dataset.done = 1;
      var q = S.qs[+b.dataset.q]; if (!q) return;
      var cv = doc.createElement("canvas"), w = Math.max(120, ((b.parentNode && b.parentNode.clientWidth) || 320) - 20);
      D.crop(q.doc.url, q.page, q.box, cv, w).then(function () { b.innerHTML = ""; b.appendChild(cv); }, function () { b.insertAdjacentHTML("beforeend", '<p class="bt-qtx bt-muted">' + esc(t("qGone")) + "</p>"); });
    }
    if (!root.IntersectionObserver) return Array.prototype.forEach.call(boxes, draw);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); draw(e.target); } }); }, { rootMargin: "300px 0px" });
    Array.prototype.forEach.call(boxes, function (b) { io.observe(b); });
  }
  function commentHtml(c, isReply, op) {
    var u = me(), mine = u && c.author_id === u.id, name = (c.profiles && c.profiles.display_name) || "—";
    if (c.status === "deleted") return '<article class="bt-c gone"><p>' + esc(t("deleted")) + "</p></article>";
    var acts = [];
    if (c.status === "visible") {
      if (!isReply && S.topic && S.topic.status === "visible") acts.push('<button type="button" data-act="reply" data-id="' + c.id + '">' + esc(t("reply")) + "</button>");
      if (!mine) acts.push('<button type="button" data-act="useful" data-id="' + c.id + '" aria-pressed="' + !!S.mine[c.id] + '"' + (S.mine[c.id] ? ' class="on"' : "") + ">" + esc(c.useful_count ? t("usefulN", { n: nfmt(c.useful_count) }) : t("useful")) + "</button>");
      else if (c.useful_count) acts.push('<span class="bt-n">' + esc(t("usefulN", { n: nfmt(c.useful_count) })) + "</span>");
      if (!mine && u) acts.push('<button type="button" data-act="report" data-id="' + c.id + '">' + esc(t("report")) + "</button>");
      if (mine) acts.push('<button type="button" data-act="delask" data-kind="c" data-id="' + c.id + '">' + esc(t("del")) + "</button>");
      if (!mine && isMod()) acts.push('<button type="button" class="mod" data-act="mod" data-id="' + c.id + '">' + esc(t("hide")) + "</button>");
    }
    var cq = c.quote_path && c.quote_box ? quoteObj(c) : null, ck = S.qs.length;
    var extra = S.reportFor === c.id ? reasonForm("report", c.id) : S.modFor === c.id ? reasonForm("mod", c.id) : S.sent === c.id ? '<p class="bt-ok">' + esc(t("reported")) + "</p>" : delConfirm("c", c.id);
    return '<article class="bt-c' + (op ? " op" : "") + (c.status === "hidden" ? " hid" : "") + '">' + (op ? '<p class="bt-oplbl">' + esc(t("op")) + "</p>" : "") +
      "<header>" + authorBtn(c.profiles ? c.author_id : null, name) + '<time datetime="' + esc(c.created_at) + '">' + esc(fmtDate(c.created_at)) + "</time></header>" +
      (c.review ? '<p class="bt-wt">' + esc(t("revC")) + "</p>" : c.status === "hidden" ? '<p class="bt-warn">' + esc(t("hiddenMine")) + "</p>" : "") +
      '<p class="bt-body">' + esc(c.body).replace(/\n/g, "<br>") + "</p>" +
      (cq ? quoteHtml(cq, false) : "") +
      '<div class="bt-meta"><span class="bt-chips">' + tierChip(c, cq, ck) + "</span>" + '<span class="bt-acts">' + acts.join("") + "</span></div>" + extra + "</article>";
  }
  // La cita va dentro del post, debajo del texto propio; nunca se publica sola
  var QMIN = 20;
  function quoteAttached() {
    return S.quote ? '<div class="bt-qatt"><p class="bt-qlbl">' + esc(t("qAttached")) + "</p>" + quoteHtml(S.quote, true) + '<p class="bt-rules">' + esc(t("qNote")) + "</p></div>" : "";
  }
  function composer() {
    if (!me()) return signInBox();
    var parent = S.replyTo && S.comments.filter(function (c) { return c.id === S.replyTo; })[0];
    return '<form class="bt-form" data-form="post">' +
      (parent ? '<p class="bt-replying">' + esc(t("replyTo", { a: (parent.profiles && parent.profiles.display_name) || "—" })) + ' <button type="button" class="bt-link" data-act="noreply">' + esc(t("cancel")) + "</button></p>" : "") +
      '<label class="sr" for="btBody">' + esc(t("write")) + '</label><textarea id="btBody" name="body" rows="3" maxlength="2000" placeholder="' + esc(t(S.quote ? "qWrite" : "write")) + '" required>' + esc(S.pendingBody || "") + "</textarea>" +
      quoteAttached() +
      '<label class="sr" for="btSrc">' + esc(t("srcLbl")) + '</label><input id="btSrc" name="src" type="url" inputmode="url" maxlength="500" placeholder="' + esc(t("srcPh")) + '"' + (S.srcOpen ? "" : " hidden") + ">" +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t("send")) + "</button>" + (S.srcOpen ? "" : '<button type="button" class="bt-link bt-srcadd" data-act="src">+ ' + esc(t("srcAdd")) + "</button>") + "</div>" +
      '<p class="bt-err" role="alert" hidden></p></form>';
  }
  // La conversación se lee en orden: la publicación original arriba (si el tema no trae
  // resumen, es el primer comentario), luego cada comentario por fecha con sus respuestas,
  // y la caja para escribir al final.
  function threadParts() {
    var byId = {}, tops = [], kids = {}, op = null;
    S.comments.forEach(function (c) { byId[c.id] = c; });
    S.comments.forEach(function (c) { if (c.parent_id == null) tops.push(c); else (kids[c.parent_id] = kids[c.parent_id] || []).push(c); });
    Object.keys(kids).forEach(function (p) { if (!byId[p]) tops.push({ id: +p, ghost: true, created_at: kids[p][0].created_at }); });
    tops = tops.filter(function (c) { return c.status !== "deleted" || kids[c.id]; });
    tops.sort(function (a, b) { return a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.id - b.id; });
    if (S.topic && !S.topic.body && !S.topic.summary && tops.length && !tops[0].ghost && tops[0].status === "visible") {
      op = tops.shift();
      tops = (kids[op.id] || []).concat(tops); // las respuestas a la publicación son la conversación
      delete kids[op.id];
    }
    return { op: op, tops: tops, kids: kids };
  }
  function groupHtml(c, kids) {
    var top = c.ghost ? '<article class="bt-c gone"><p>' + esc(t("hiddenParent")) + "</p></article>" : commentHtml(c, false);
    var rs = (kids[c.id] || []).map(function (r) { return commentHtml(r, true); }).join("");
    return '<div class="bt-group">' + top + (rs ? '<div class="bt-replies">' + rs + "</div>" : "") + "</div>";
  }
  function threadHtml(P) {
    if (!P.tops.length) return '<p class="bt-muted">' + esc(t(P.op ? "emptyOp" : "empty")) + "</p>";
    return '<div class="bt-thread">' + P.tops.map(function (c) { return groupHtml(c, P.kids); }).join("") + "</div>";
  }
  function viewTopic() {
    if (S.error) return backBar() + failBox();
    if (!S.topic) return backBar() + loadingP();
    var tp = S.topic, u = me(), mod = isMod() && u && tp.created_by !== u.id, gone = tp.status === "deleted", P = threadParts();
    var own = u && tp.created_by === u.id && !gone ? delAsk("t", tp.id) + delConfirm("t", tp.id) : "";
    var links = tp.links.map(function (l) { return linkChip(l, mod); }).join("");
    var tie = "";
    if (u && tp.status === "visible") {
      tie = S.tieOpen ? '<form class="bt-form" data-form="tie"><fieldset><legend>' + esc(t("tie")) + "</legend>" + tieFields(S.draft) + '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t("tieAdd")) + '</button><button class="btn" type="button" data-act="untie">' + esc(t("cancel")) + '</button></div><p class="bt-err" role="alert" hidden></p></fieldset></form>'
        : '<button type="button" class="bt-link" data-act="tie">+ ' + esc(t("tie")) + "</button>";
    }
    var rep = S.reportFor === "topic" ? reasonForm("reporttopic", tp.id) : S.sent === "topic" ? '<p class="bt-ok">' + esc(t("reported")) + "</p>"
      : S.modFor === "topic" ? reasonForm("modtopic", tp.id) : u && tp.created_by !== u.id && tp.status === "visible" ? '<div class="bt-modbar"><button type="button" data-act="reporttopic">' + esc(t("report")) + "</button>" + (mod ? '<button type="button" data-act="modtopic">' + esc(t("hideTopic")) + "</button>" : "") + "</div>" : "";
    var op1 = P.op && !tp.body ? 1 : 0, legacy = op1 && !tp.law_of, fl = fullLawTitle(tp);
    return backBar() + '<h2 id="bateyT" class="sr">' + esc(gone ? t("topicGone") : cardTitle(tp, tp.links)) + "</h2>" +
      (S.notice ? '<p class="bt-ok2" role="status">' + esc(S.notice) + "</p>" : "") +
      (tp.review ? '<p class="bt-wt">' + esc(t(SET && SET.filter_on ? "revAuto" : "revNote")) + "</p>" : S.autoNo === tp.id ? '<p class="bt-warn">' + esc(t("autoNo")) + "</p>" : tp.status === "hidden" ? '<p class="bt-warn">' + esc(t("hiddenMine")) + "</p>" : "") +
      (gone ? '<header class="bt-head"><h2 class="bt-gone">' + esc(t("topicGone")) + '</h2><p class="bt-lede">' + esc(t("topicGoneP")) + "</p></header>" + (links ? '<div class="bt-links">' + links + "</div>" : "") : '<div class="bt-fd">' + postHtml(tp, { full: 1 }) + "</div>" + fl) + own + tie + rep +
      (mod && links && !gone ? '<div class="bt-links">' + links + "</div>" : "") +
      (P.op && (legacy || (P.op.quote_path && P.op.quote_box)) ? commentHtml(P.op, false, true) : "") +
      '<p class="bt-sec">' + esc(t("comments")) + " · " + esc(nfmt(Math.max(0, (tp.comments || 0) - op1))) + "</p>" +
      threadHtml(P) + (tp.status === "visible" ? '<div class="bt-compose">' + composer() + "</div>" : "") + foot();
  }
  // Con una cita lista, se comenta aquí mismo: el comentario va a la conversación de la ley
  // (la crea el sistema la primera vez), sin abrir un tema a mano
  function lawComposer(m) {
    if (!me()) return '<div class="bt-qbanner">' + quoteHtml(S.quote, false).replace(/<details>[\s\S]*?<\/details>/, "") + signInBox() + "</div>";
    return '<form class="bt-form bt-lawpost" data-form="lawpost"><p class="bt-lbl">' + esc(t("qOnLaw", { l: lawLabel(m) })) + "</p>" +
      '<label class="sr" for="btBody">' + esc(t("write")) + '</label><textarea id="btBody" name="body" rows="3" maxlength="2000" required placeholder="' + esc(t("qWrite")) + '">' + esc(S.pendingBody || "") + "</textarea>" +
      quoteAttached() +
      '<label class="sr" for="btSrc">' + esc(t("srcLbl")) + '</label><input id="btSrc" name="src" type="url" inputmode="url" maxlength="500" placeholder="' + esc(t("srcPh")) + '"' + (S.srcOpen ? "" : " hidden") + ">" +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t("send")) + "</button>" + (S.srcOpen ? "" : '<button type="button" class="bt-link bt-srcadd" data-act="src">+ ' + esc(t("srcAdd")) + "</button>") + "</div>" +
      '<p class="bt-err" role="alert" hidden></p></form>';
  }
  function viewLaw() {
    if (S.error) return backBar() + failBox();
    if (!S.law) return backBar() + loadingP();
    var m = S.law, title = (lang() === "en" && m.title_en) || m.title_es, src = m.sources && m.sources.url;
    return backBar() +
      '<header class="bt-head"><p class="eyebrow">' + esc(t(m.law_number ? "kLaw" : "kBill")) + (m.law_number ? " · " + esc(m.code) : "") + '</p><h2 id="bateyT">' + esc(lawLabel(m)) + '</h2><p class="bt-lede">' + esc(title) + "</p>" +
      (src ? '<p class="bt-lede"><a class="bt-link" href="' + esc(src) + '" target="_blank" rel="noopener">' + esc(t("ficha")) + " ↗</a></p>" : "") + "</header>" +
      (S.quote ? lawComposer(m) : "") +
      '<p class="bt-sec">' + esc(t(S.quote ? "qOrTopic" : m.law_number ? "lawTopics" : "billTopics")) + "</p>" +
      (S.lawTopics.length ? postList(S.lawTopics) : '<p class="bt-muted">' + esc(t(m.law_number ? "lawNone" : "billNone")) + "</p>") +
      '<button type="button" class="btn' + (S.quote ? "" : " primary") + ' bt-new" data-act="lawnew">+ ' + esc(t(m.law_number ? "lawNew" : "billNew")) + "</button>" + foot();
  }
  function viewOrder() {
    if (S.error) return backBar() + failBox();
    if (!S.order) return backBar() + loadingP();
    var o = S.order, P = root.PR_DATA || {}, g = (P.governors || []).filter(function (x) { return x.id === o.gov; })[0];
    S.docs = [];
    var btns = (o.doc ? '<button type="button" class="btn" data-act="ndoc" data-id="' + (S.docs.push(o.doc) - 1) + '">' + esc(t("nViewOrder")) + "</button>" : "") +
      (o.original ? '<a class="bt-link" href="' + esc(o.original) + '" target="_blank" rel="noopener">' + esc(t("orderOrig")) + " ↗</a>" : "");
    return backBar() +
      '<header class="bt-head"><p class="eyebrow">' + esc(t("kOrder")) + " · " + esc(fmtDate(o.signed)) + (o.status ? " · " + esc(t("eo_" + o.status)) : "") + '</p><h2 id="bateyT">' + esc(o.number) + '</h2><p class="bt-lede">' + esc(o.title) + "</p>" +
      (g ? '<p class="bt-by">' + esc(t("orderBy", { g: g.name.replace(/\s*\(.*\)$/, "") })) + "</p>" : "") +
      (o.note ? '<p class="bt-note">' + esc(o.note) + "</p>" : "") +
      (btns ? '<div class="bt-row">' + btns + "</div>" : "") + "</header>" +
      '<p class="bt-sec">' + esc(t("orderTopics")) + "</p>" +
      (S.orderTopics.length ? postList(S.orderTopics) : '<p class="bt-muted">' + esc(t("orderNone")) + "</p>") +
      '<button type="button" class="btn primary bt-new" data-act="ordernew">+ ' + esc(t("orderNew")) + "</button>" + foot();
  }
  // La personalización (portada, colores de una paleta, música) se añadiría
  // aquí: decor() devuelve las piezas extra y data-decor el tema visual.
  // Pendiente de aprobación; por ahora el perfil es igual para todos.
  function decor() { return ""; }
  function histComment(c, own) {
    var where = c.topic_status === "deleted" ? t(c.parent_id ? "replyInGone" : "inGone") : t(c.parent_id ? "replyIn" : "inTopic", { t: c.topic_title });
    return '<li><div class="bt-hc" role="button" tabindex="0" data-act="topic" data-id="' + c.topic_id + '">' +
      '<span class="bt-hw"><b>' + esc(where) + '</b><time datetime="' + esc(c.created_at) + '">' + esc(fmtDate(c.created_at)) + "</time></span>" +
      '<span class="bt-hb">' + esc(c.body).replace(/\n/g, "<br>") + "</span>" +
      '<span class="bt-hm">' + esc(c.topic_municipality || t("pais")) + (c.source_url ? " · " + esc(c.source_tier === 2 ? t("tierOfficial") : t("tierOther")) + " · " + esc(host(c.source_url)) : "") +
      (c.useful_count ? " · " + esc(t("usefulN", { n: nfmt(c.useful_count) })) : "") + "</span></div>" +
      (own ? delAsk("c", c.id) + delConfirm("c", c.id) : "") + "</li>";
  }
  function wsPassage(q) {
    var I = S.ws.ideas, opts = '<option value="">' + esc(t("wsMove")) + "</option>" + (q.idea ? '<option value="0">' + esc(t("wsNoIdea")) + "</option>" : "") +
      I.filter(function (i) { return i.id !== q.idea; }).map(function (i) { return '<option value="' + i.id + '">' + esc(i.title) + "</option>"; }).join("");
    return '<div class="bt-pa">' + quoteHtml(q, false) + '<div class="bt-row"><button type="button" class="btn" data-act="wscite" data-id="' + q.id + '">' + esc(t("wsCite")) + "</button>" +
      (I.length ? '<select data-wsmove="' + q.id + '" aria-label="' + esc(t("wsMove")) + '">' + opts + "</select>" : "") +
      '<button type="button" class="bt-link" data-act="wsrm" data-id="' + q.id + '">' + esc(t("wsRemove")) + "</button></div></div>";
  }
  function wsForm(i) {
    return '<form class="bt-form" data-form="idea"' + (i ? ' data-id="' + i.id + '"' : "") + '><label class="sr" for="wsT">' + esc(t("wsIdeaT")) + '</label><input id="wsT" name="title" maxlength="140" placeholder="' + esc(t("wsIdeaT")) + '" value="' + esc(i ? i.title : "") + '" required>' +
      '<label class="sr" for="wsN">' + esc(t("wsNotes")) + '</label><textarea id="wsN" name="notes" rows="4" maxlength="5000" placeholder="' + esc(t("wsNotes")) + '">' + esc(i ? i.notes || "" : "") + "</textarea>" +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t("wsSave")) + '</button><button type="button" class="bt-link" data-act="wscancel">' + esc(t("cancel")) + '</button></div><p class="bt-err" role="alert" hidden></p></form>';
  }
  function workshopHtml() {
    if (S.error) return failBox();
    if (!S.ws) return loadingP();
    var W = S.ws, by = {};
    W.passages.forEach(function (q) { (by[q.idea || 0] = by[q.idea || 0] || []).push(q); });
    var h = '<div class="bt-ws"><p class="bt-lock"><span aria-hidden="true">🔒</span><span>' + esc(t("wsLock")) + "</span></p>";
    h += S.wsForm === "new" ? wsForm(null) : '<button type="button" class="btn primary bt-new" data-act="wsnew">+ ' + esc(t("wsNewIdea")) + "</button>";
    if (!W.ideas.length && !W.passages.length) h += '<p class="bt-muted">' + esc(t("wsEmpty")) + "</p>";
    W.ideas.forEach(function (i) {
      if (S.wsForm === i.id) { h += wsForm(i); return; }
      var ps = by[i.id] || [], d = fmtDate(i.updated_at), meta = ps.length === 0 ? t("wsMeta0", { d: d }) : ps.length === 1 ? t("wsMeta1", { d: d }) : t("wsMeta", { n: nfmt(ps.length), d: d });
      h += '<section class="bt-idea"><h3>' + esc(i.title) + '</h3><span class="bt-im">' + esc(meta) + "</span>" + (i.notes ? '<p class="bt-notes">' + esc(i.notes) + "</p>" : "") +
        ps.map(wsPassage).join("") +
        '<div class="bt-row"><button type="button" class="btn primary" data-act="wstopic" data-id="' + i.id + '">' + esc(t("wsToTopic")) + '</button><button type="button" class="btn" data-act="wsedit" data-id="' + i.id + '">' + esc(t("wsEdit")) + '</button><button type="button" class="bt-link" data-act="wsdel" data-id="' + i.id + '">' + esc(t("wsDel")) + "</button></div></section>";
    });
    if ((by[0] || []).length) h += '<p class="bt-sec">' + esc(t("wsLoose")) + "</p>" + by[0].map(wsPassage).join("");
    return h + "</div>";
  }
  // Editar el perfil público: lo escrito se guarda en S.pe hasta pulsar «Guardar»
  function startEdit() {
    var st = auth().state(), pr = st.profile || {};
    S.pe = { name: pr.name || "", bio: pr.bio || "", muni: store("bt-pueblo") || pr.pueblo || "", show: !!pr.pueblo };
  }
  function editForm() {
    var d = S.pe;
    return '<form class="bt-form bt-pe" data-form="profile" novalidate><h2 id="miT">' + esc(t("editMine")) + '</h2><p class="bt-note">' + esc(t("peNote")) + "</p>" +
      '<label class="bt-lbl" for="peName">' + esc(t("peName")) + '<input id="peName" name="name" autocomplete="nickname" maxlength="60" value="' + esc(d.name) + '"></label>' +
      '<label class="bt-lbl" for="peBio">' + esc(t("peBio")) + '<textarea id="peBio" name="bio" rows="3" maxlength="280">' + esc(d.bio) + "</textarea><small>" + esc(t("peBioHint")) + "</small></label>" +
      '<label class="bt-lbl" for="peMuni">' + esc(t("pePueblo")) + '<select id="peMuni" name="muni"><option value="">' + esc(t("peNoPueblo")) + "</option>" +
      munis().map(function (m) { return "<option" + (m === d.muni ? " selected" : "") + ">" + esc(m) + "</option>"; }).join("") + "</select><small>" + esc(t("pePuebloHint")) + "</small></label>" +
      '<label class="bt-ck"><input type="checkbox" id="peShow" name="show"' + (d.show && d.muni ? " checked" : "") + (d.muni ? "" : " disabled") + "><span>" + esc(t("peShow")) + "</span></label>" +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t("wsSave")) + '</button><button type="button" class="bt-link" data-act="pecancel">' + esc(t("cancel")) + '</button></div><p class="bt-err" role="alert" hidden></p></form>';
  }
  function submitProfile(f) {
    var d = S.pe, b = f.querySelector("[type=submit]"); b.disabled = true; b.textContent = t("peSaving");
    auth().updateProfile({ name: d.name, bio: d.bio, pueblo: d.show ? d.muni : "" }).then(function () {
      store("bt-pueblo", d.muni); S.pe = null;
      return loadProfile(S.prof.id).then(render, function (e) { S.error = errMsg(e); render(); });
    }, function (e) {
      var U = root.PR_I18N.ui[lang()], g = el.querySelector(".bt-pe"); if (!g) return;
      b = g.querySelector("[type=submit]"); b.disabled = false; b.textContent = t("wsSave");
      showErr(g, U["acctE_" + (e && e.code)] || U.acctE_other);
    });
  }
  function viewProfile() {
    var bb = MINE ? "" : backBar();
    if (S.error) return bb + failBox();
    if (!S.prof) return bb + loadingP();
    var P = S.prof, p = P.p, u = me();
    if (!p) return bb + '<p class="bt-muted">' + esc(t("profGone")) + "</p>";
    var name = p.display_name || "—", ini = (name.trim().match(/[\p{L}\p{N}]/u) || ["?"])[0].toUpperCase();
    var meta = [p.municipality, p.created_at ? t("since", { d: fmtDate(p.created_at) }) : ""].filter(Boolean).join(" · ");
    var own = MINE && u && u.id === p.id, tab = S.profTab === "comments" ? "comments" : S.profTab === "taller" && own ? "taller" : "topics";
    var seg = '<div class="bt-seg seg" role="group">' + [["topics", "posts"], ["comments", "profComments"]].concat(own ? [["taller", "wsTab"]] : []).map(function (k) {
      return '<button type="button" data-act="ptab" data-tab="' + k[0] + '" aria-pressed="' + (tab === k[0]) + '"' + (tab === k[0] ? ' class="on"' : "") + ">" + esc(t(k[1])) + "</button>";
    }).join("") + "</div>";
    var list = P[tab] || [], total = tab === "topics" ? p.topics : p.comments, body;
    if (tab === "taller") body = workshopHtml();
    else if (!list.length) body = '<p class="bt-muted">' + esc(t(tab === "topics" ? "profNoPosts" : "profNoComments")) + "</p>";
    var mine = u && u.id === p.id;
    if (tab !== "taller" && list.length) body = (tab === "topics" ? postList(list, function (x) { return { after: mine ? delAsk("t", x.id) + delConfirm("t", x.id) : "" }; })
      : '<ul class="bt-hist">' + list.map(function (c) { return histComment(c, mine); }).join("") + "</ul>") +
      (total > list.length ? '<button type="button" class="btn bt-more" data-act="pmore">' + esc(t("more", { n: nfmt(Math.min(30, total - list.length)) })) + "</button>" : "");
    if (own && S.pe) return editForm();
    return bb + '<section class="bt-prof" data-decor="">' + decor(p) +
      '<header class="bt-pcard"><span class="bt-av" aria-hidden="true">' + esc(ini) + '</span><h2 id="' + (MINE ? "miT" : "bateyT") + '">' + esc(name) + "</h2>" +
      (meta ? '<p class="bt-pmeta">' + esc(meta) + "</p>" : "<span></span>") +
      (p.bio ? '<p class="bt-bio">' + esc(p.bio).replace(/\n/g, "<br>") + "</p>" : "") +
      '<div class="bt-stats"><span><b>' + esc(nfmt(p.comments || 0)) + "</b>" + esc(t("profComments")) + "</span><span><b>" + esc(nfmt(p.topics || 0)) + "</b>" + esc(t("posts")) + "</span></div>" +
      '<div class="bt-pacts"><button type="button" class="bt-link" data-act="plink">' + esc(S.copied ? t("copied") : t("copyLink")) + "</button>" +
      (u && u.id === p.id ? '<button type="button" class="bt-link" data-act="pedit">' + esc(t("editMine")) + "</button>" : "") + "</div></header>" +
      (own ? "<div>" + h2(t("whereGo")) + "</div>" + (P.go.length ? '<div class="bt-fd bt-gos">' + P.go.map(strip).join("") + "</div>" : '<p class="bt-muted">' + esc(t("noGo")) + "</p>") : "") +
      seg + body + (tab === "taller" ? "" : '<p class="bt-note">' + esc(t("profNote")) + "</p>") + "</section>" + (MINE ? "" : foot());
  }
  function viewLog() {
    var body = S.error ? failBox() : S.loading ? loadingP() :
      S.log.length ? '<ol class="bt-log">' + S.log.map(function (x) {
        var what = x.link_id ? t("logL", { n: x.link_id }) : x.comment_id ? t("logC", { n: x.comment_id }) : x.topic_id ? t("logT", { n: x.topic_id }) : "";
        return "<li><b>" + esc(t("a_" + x.action)) + "</b>" + (what ? " · " + esc(what) : "") + " · " + esc(t("r_" + x.reason)) +
          '<time datetime="' + esc(x.at) + '">' + esc(fmtDate(x.at)) + "</time>" + (x.note ? "<p>" + esc(x.note) + "</p>" : "") + "</li>";
      }).join("") + "</ol>" : '<p class="bt-muted">' + esc(t("logEmpty")) + "</p>";
    return backBar() + '<header class="bt-head"><p class="eyebrow">' + esc(t("title")) + '</p><h2 id="bateyT">' + esc(t("logTitle")) + '</h2><p class="bt-lede">' + esc(t("logLede")) + "</p></header>" + body;
  }

  function render() {
    if (!el) return;
    var ae = doc.activeElement, fid = ae && el.contains(ae) && ae.id, pos = fid && ae.selectionStart;
    var draft = el.querySelector("#btBody"), src = el.querySelector("#btSrc"), keep = draft ? [draft.value, src && src.value] : null;
    syncDraft();
    var V = { topic: viewTopic, law: viewLaw, order: viewOrder, "new": viewNew, log: viewLog, profile: viewProfile, ini: viewIni, where: viewWhere, sort: viewSort, queue: viewQueue };
    var lug = el.querySelector(".bt-lug"), lx = lug ? lug.scrollLeft : 0;
    S.qs = [];
    el.innerHTML = MINE ? (me() ? viewProfile() : (auth() ? '<div class="bt-signin"><p>' + esc(t("mineOut")) + '</p><button type="button" class="btn primary" data-act="signin">' + esc(t("signInBtn")) + "</button></div>" : '<p class="bt-note">' + esc(t("noAuth")) + "</p>"))
      : V[S.view] ? V[S.view]() : viewFeed();
    if (lx && (lug = el.querySelector(".bt-lug"))) lug.scrollLeft = lx;
    hydrateQuotes(); hydratePhotos();
    syncHash();
    if (!MINE) { var mn = doc.getElementById("miPerfil"); if (mn) { mn.hidden = !onMine(); if (!mn.hidden) mine.start(); } }
    if (keep && el.querySelector("#btBody")) { el.querySelector("#btBody").value = keep[0]; if (el.querySelector("#btSrc")) el.querySelector("#btSrc").value = keep[1] || ""; }
    if (fid && el.querySelector("#" + fid)) { var i = el.querySelector("#" + fid); i.focus(); try { if (pos != null) i.setSelectionRange(pos, pos); } catch (x) {} }
  }
  // El perfil tiene enlace propio: #batey/perfil/<id>; el propio, #batey/mi-perfil
  function onMine() { return S.view === "feed" && S.fTab === "mine"; }
  function profHash() { var m = /^#batey\/perfil\/([0-9a-f-]{36})$/i.exec(root.location.hash || ""); return m ? m[1] : null; }
  function postHash() { return /^#batey\/(publicacion|iniciativa)\/(\d{1,12})$/.exec(root.location.hash || ""); }
  var hashSet = false; // solo se quita el enlace del perfil que puso este módulo
  function syncHash() {
    if (MINE || doc.body.getAttribute("data-tab") !== "batey") return;
    var want = S.view === "profile" && S.prof ? "#batey/perfil/" + S.prof.id : onMine() ? MINE_HASH : S.view === "topic" && S.topic ? "#batey/publicacion/" + S.topic.id : S.view === "ini" && S.ini ? "#batey/iniciativa/" + S.ini.id : hashSet && /^#batey\//.test(root.location.hash) ? "#batey" : null;
    if (S.loading && !want) return;
    hashSet = (S.view === "profile" && !!S.prof) || onMine() || (S.view === "topic" && !!S.topic) || (S.view === "ini" && !!S.ini);
    if (want && root.location.hash !== want) { try { root.history.replaceState(null, "", want); } catch (x) {} }
  }
  // Guarda lo escrito en el formulario de tema/enlace antes de redibujar
  function syncDraft() {
    var f = el && el.querySelector("form[data-form=topic], form[data-form=tie]"), d = S.draft;
    if (!f || !d) return;
    ["text", "iTitle", "iOn", "iAt", "iPlace", "iGoal", "iNeeds", "evTitle", "evOn", "evUrl", "body"].forEach(function (k) { if (f.elements[k]) d[k] = f.elements[k].value; });
    if (f.elements.muni) d.muni = f.elements.muni.value;
    if (f.elements.btLawQ) d.lawq = f.elements.btLawQ.value;
    if (f.elements.btOrdQ) d.orderq = f.elements.btOrdQ.value;
  }

  // ------------------------------------------------------------------
  // Navegación y acciones
  // ------------------------------------------------------------------
  function go(view, loader) {
    S.stack.push({ view: S.view, topic: S.topic, law: S.law, lawTopics: S.lawTopics, order: S.order, orderTopics: S.orderTopics, prof: S.prof, profTab: S.profTab, ini: S.ini, y: root.scrollY });
    S.view = view; S.error = null; S.replyTo = S.reportFor = S.modFor = S.sent = S.delFor = null; S.tieOpen = S.iniEdit = false; S.notice = null;
    root.scrollTo(0, 0);
    return loader ? run(loader) : (render(), Promise.resolve());
  }
  function back() {
    var p = S.stack.pop() || { view: "feed" };
    S.view = p.view; S.topic = p.topic; S.law = p.law; S.lawTopics = p.lawTopics || []; S.order = p.order || null; S.orderTopics = p.orderTopics || []; S.prof = p.prof || null; S.profTab = p.profTab || "topics"; S.ini = p.ini || null; S.iniEdit = false; S.notice = null; S.error = null; S.modFor = S.reportFor = S.delFor = null;
    if (S.view === "profile" && S.prof) return run(loadProfile(S.prof.id));
    // Se vuelve al mismo punto de la lista, con lo que ya estaba, y se pone al día por detrás
    if (S.view === "feed") { if (!S.feed.length && !S.mineFeed.length) return run(loadFeed()); render(); root.scrollTo(0, p.y || 0); return; }
    if (S.view === "ini" && S.ini) return run(loadIni(S.ini.id));
    if (S.view === "topic" && S.topic) return run(loadTopic(S.topic.id));
    if (S.view === "law" && S.law) return run(loadLaw(S.law.id));
    if (S.view === "order" && S.order) return run(loadOrder(S.order.id));
    render();
  }
  function openTopic(id) { S.topic = null; return go("topic", loadTopic(id)); }
  function openLaw(id) { S.law = null; return go("law", loadLaw(id)); }
  function openOrder(id) { S.order = null; return go("order", loadOrder(id)); }
  function openProfile(uid) { S.prof = null; S.profTab = "topics"; S.profLimit = 30; S.copied = false; return go("profile", loadProfile(uid)); }
  function newDraft(law, order, pre) {
    S.pueblo = myTown();
    S.draft = Object.assign({ mode: "new", text: "", muni: law || order || S.pl === "pr" ? "" : isTown(S.pl) ? S.pl : S.pueblo, ask: false, tieOpen: !!(law || order),
      tie: law ? "law" : order ? "order" : "none", law: law || null, lawq: "",
      order: order ? { id: order.id, number: order.number, signed_on: order.signed } : null, orderq: "" }, pre || {});
    if (!SET) loadSet().then(function () { if (S.view === "new") render(); });
    return go("new", null);
  }
  function openIni(id) { S.ini = null; S.iniId = id; return go("ini", loadIni(id)); }
  function toast(m) {
    var o = doc.querySelector(".bt-toast"); if (o) o.remove();
    o = doc.createElement("div"); o.className = "bt-toast"; o.setAttribute("role", "status"); o.textContent = m; doc.body.appendChild(o); setTimeout(function () { o.remove(); }, 3500);
  }
  // Pone al día una publicación o una iniciativa en todas las listas ya cargadas
  function eachPost(f) { [S.feed, S.mineFeed, S.lawTopics, S.orderTopics, S.topic ? [S.topic] : [], S.ini ? S.ini.posts : [], S.prof ? S.prof.topics : []].forEach(function (a) { (a || []).forEach(f); }); }
  function setIni(id, o) { eachPost(function (x) { if (x.initiative && x.initiative.id === id) Object.assign(x.initiative, o); }); if (S.ini && S.ini.id === id) Object.assign(S.ini, o); if (S.prof && S.prof.go) S.prof.go.forEach(function (i) { if (i.id === id) Object.assign(i, o); }); }
  function setPl(v) { S.pl = v; S.view = "feed"; S.stack = []; S.feed = []; S.mineFeed = []; root.scrollTo(0, 0); return run(loadFeed()); }

  // Inicio de El Batey: la línea de tiempo, sin pueblo escogido (el logo lleva aquí)
  function atHome() { return S.view === "feed" && S.fTab !== "mine" && !S.pl; }
  function home() {
    S.stack = []; S.fTab = "topics"; S.notice = null; S.error = null;
    if (S.pl) return setPl("");
    if (S.view !== "feed") { S.view = "feed"; S.modFor = S.reportFor = S.delFor = null; S.iniEdit = false; }
    if (!S.feed.length && !S.mineFeed.length) return run(loadFeed());
    render();
  }

  function readTie(f, d) {
    if (d.tie === "law") { if (!d.law) return { err: t("errLaw") }; return { measure: d.law.id }; }
    if (d.tie === "order") { if (!d.order) return { err: t("errOrder") }; return { order: d.order.id }; }
    if (d.tie === "event") {
      var ti = f.evTitle.value.trim(), on = f.evOn.value, u = f.evUrl.value.trim();
      if (ti.length < 3 || !on || !u) return { err: t("errEvent") };
      if (!/^https?:\/\/\S+$/i.test(u)) return { err: t("errUrl") };
      return { evTitle: ti, evOn: on, evUrl: u };
    }
    return {};
  }
  function showErr(f, m) { var e = f.querySelector(".bt-err"); e.textContent = m; e.hidden = false; }
  // Lee fecha, hora, lugar y cantidad de una iniciativa
  function readIni(f) {
    var on = f.iOn.value, at = f.iAt.value, g = +f.iGoal.value, h0 = new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 10); // hoy en Puerto Rico
    if (on && on < h0) return { err: t("errOn") };
    if (at && !on) return { err: t("errAt") };
    if (!(g >= 2 && g <= 500) || g % 1) return { err: t("errGoal") };
    return { on: on || null, at: at || null, place: f.iPlace.value.trim() || null, goal: g };
  }
  // Un comentario nuevo: si espera por el filtro, se pasa enseguida
  function addComment(row) {
    return rest("comments?select=id,status", { method: "POST", body: row, prefer: "return=representation" }).then(function (r) { var c = r && r[0]; return c && c.status === "hidden" ? filtro("comment", c.id) : null; });
  }
  function submitTopic(f) {
    syncDraft();
    var d = S.draft, text = f.text.value.trim(), body = {}, ini = null, tie = {};
    if (!d.ask && text.length < 5) return showErr(f, t("errText"));
    if (d.ask) {
      var ti = f.iTitle.value.trim(); if (ti.length < 5) return showErr(f, t("errIT"));
      ini = readIni(f); if (ini.err) return showErr(f, ini.err);
      ini.title = ti; ini.from = d.from || null; ini.needs = f.iNeeds.value.split("\n").map(function (x) { return x.trim().slice(0, 80); }).filter(function (x) { return x.length > 1; }).slice(0, 8);
    }
    if (d.tieOpen) { tie = readTie(f, d); if (tie.err) return showErr(f, tie.err); }
    var Q = S.quote, qb = f.body ? f.body.value.trim() : "";
    if (Q && qb.length < QMIN) return showErr(f, t("errQShort", { n: QMIN }));
    var btn = f.querySelector("[type=submit]"), lbl = btn.textContent; btn.disabled = true; btn.textContent = t("sending");
    var P = d.photos || [], call = d.close ? { p_id: d.ini.id, p_done: d.close === "done", p_body: text }
      : { p_body: text || null, p_municipality: d.ini ? null : f.muni.value || null, p_initiative: d.ini ? d.ini.id : null, p_new: ini,
        p_measure_id: tie.measure || null, p_order_id: tie.order || null, p_event_title: tie.evTitle || null, p_event_on: tie.evOn || null, p_event_url: tie.evUrl || null };
    if (P.length) btn.textContent = t("phUp");
    (P.length ? upload(P).then(function (ph) { return rpc("publish_photos", { p_post: d.close ? Object.assign({ close: true }, call) : call, p_photos: ph }); }) : rpc(d.close ? "close_initiative" : "create_post", call))
      .then(function (r) {
        if (!r.review) return r;
        btn.textContent = t("checking");
        return filtro("topic", r.id).then(function (e) { r.review = e === "pending"; r.no = e === "hidden"; return r; });
      })
      .then(function (r) {
        P.forEach(function (x) { URL.revokeObjectURL(x.url); }); S.draft = null; S.error = null; S.feed = []; S.mineFeed = []; S.stack = [{ view: "feed" }];
        // Primer comentario: el texto propio con la cita adjunta. Si falla, la publicación queda y el borrador, listo.
        var quote = Q && !r.review && !r.no ? addComment(quoteRow({ topic_id: r.id, body: qb }, Q)).then(function () { if (Q === S.quote) S.quote = null; }, function () { S.pendingBody = qb; }) : Promise.resolve();
        root.scrollTo(0, 0);
        return quote.then(function () {
          var toIni = r.initiative_id && !r.review && !r.no; S.view = toIni ? "ini" : "topic"; S.ini = S.topic = null; S.notice = r.review || r.no ? null : t("published"); S.autoNo = r.no ? r.id : null;
          return run(toIni ? loadIni(r.initiative_id) : loadTopic(r.id));
        });
      }, function (e) { btn.disabled = false; btn.textContent = lbl; showErr(f, errMsg(e)); });
  }
  function submitIniEdit(f) {
    var d = readIni(f), id = S.ini.id; if (d.err) return showErr(f, d.err);
    f.querySelector("[type=submit]").disabled = true;
    rpc("update_initiative", { p_id: id, p_on: d.on, p_at: d.at, p_place: d.place, p_goal: d.goal }).then(function () { return SET && SET.filter_on && d.place !== S.ini.place ? filtro("topic", S.ini.topic_id) : null; }).then(function () { S.iniEdit = false; S.feed = []; S.mineFeed = []; return loadIni(id); })
      .then(render, function (e) { f.querySelector("[type=submit]").disabled = false; showErr(f, errMsg(e)); });
  }
  // Decidir en «Por revisar»: aprobar o dejar (ok) u ocultar con su motivo
  function decide(k, ok, reason, note) {
    var x = S.queue[k];
    return (x.kind === "topic" ? rpc("review_topic", { p_id: x.id, p_ok: ok, p_reason: reason || "other", p_note: note || null })
      : x.pending ? rpc("review_comment", { p_id: x.id, p_ok: ok, p_reason: reason || "other", p_note: note || null })
      : rpc("moderate", { p_action: ok ? "dismiss_reports" : "hide", p_reason: reason || "other", p_comment: x.id, p_note: note || null }))
      .then(function () { return rpc("review_queue"); }).then(function (q) { S.queue = q; S.modFor = null; S.feed = []; S.mineFeed = []; render(); }, function (e) { S.error = errMsg(e); render(); });
  }
  function submitIdea(f) {
    var title = f.title.value.trim(), notes = f.notes.value.trim() || null, id = f.dataset.id;
    if (!title) return showErr(f, t("wsErrT"));
    f.querySelector("[type=submit]").disabled = true;
    (id ? rest("workshop_ideas?id=eq." + id, { method: "PATCH", body: { title: title, notes: notes }, prefer: "return=minimal" })
        : rest("workshop_ideas", { method: "POST", body: { title: title, notes: notes }, prefer: "return=minimal" }))
      .then(function () { S.wsForm = null; return loadWorkshop(); }).then(render, function (e) { f.querySelector("[type=submit]").disabled = false; showErr(f, errMsg(e)); });
  }
  // Desde el visor: guardar un pasaje en el taller propio
  function savePassage(q) {
    if (!me()) { var A = auth(); if (A && A.signIn) A.signIn(); return Promise.reject(new Error(t("errSignIn"))); }
    return rest("workshop_passages", { method: "POST", body: { doc_path: q.path, page: q.page, box: q.box, text: q.text.slice(0, 300) }, prefer: "return=minimal" })
      .then(function () { root.dispatchEvent(new CustomEvent("batey:taller")); });
  }
  function submitTie(f) {
    syncDraft();
    var d = S.draft, tie = readTie(f, d); if (tie.err) return showErr(f, tie.err);
    var row = tie.measure ? { topic_id: S.topic.id, kind: "law", measure_id: tie.measure } : tie.order ? { topic_id: S.topic.id, kind: "order", order_id: tie.order } : { topic_id: S.topic.id, kind: "event", title: tie.evTitle, happened_on: tie.evOn, url: tie.evUrl };
    f.querySelector("[type=submit]").disabled = true;
    rest("topic_links", { method: "POST", body: row, prefer: "return=minimal" }).then(function () { S.tieOpen = false; S.draft = null; return loadTopic(S.topic.id); })
      .then(render, function (e) { f.querySelector("[type=submit]").disabled = false; showErr(f, errMsg(e)); });
  }
  function quoteRow(row, Q) { row.quote_path = Q.path; row.quote_page = Q.page; row.quote_box = Q.box; row.quote_text = Q.text.slice(0, 300); return row; }
  function submitLawPost(f) {
    var body = f.body.value.trim(), src = f.src.value.trim(), Q = S.quote, law = S.law;
    if (!Q || !law) return;
    if (body.length < QMIN) return showErr(f, t("errQShort", { n: QMIN }));
    if (src && !/^https?:\/\/\S+$/i.test(src)) return showErr(f, t("errUrl"));
    var btn = f.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = t("sending");
    rest("rpc/law_topic", { method: "POST", body: { p_measure_id: law.id } }).then(function (tid) {
      var row = quoteRow({ topic_id: tid, body: body }, Q); if (src) row.source_url = src;
      return addComment(row).then(function () { return tid; });
    }).then(function (tid) {
      if (Q === S.quote) S.quote = null; S.pendingBody = null; S.srcOpen = false;
      return openTopic(tid);
    }, function (e) { S.pendingBody = body; btn.disabled = false; btn.textContent = t("send"); showErr(f, errMsg(e)); });
  }
  function post(f) {
    var body = f.body.value.trim(), src = f.src.value.trim();
    if (body.length < 2) return showErr(f, t("errShort"));
    if (S.quote && body.length < QMIN) return showErr(f, t("errQShort", { n: QMIN }));
    if (src && !/^https?:\/\/\S+$/i.test(src)) return showErr(f, t("errUrl"));
    var row = { topic_id: S.topic.id, body: body };
    if (src) row.source_url = src;
    // Solo se responde a comentarios principales: responder a una respuesta (las de la
    // publicación original se leen como parte del hilo) la cuelga de su principal
    if (S.replyTo) { var rc = S.comments.filter(function (c) { return c.id === S.replyTo; })[0]; row.parent_id = (rc && rc.parent_id) || S.replyTo; }
    var Q = S.quote;
    if (Q) quoteRow(row, Q);
    var btn = f.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = t("sending");
    addComment(row).then(function () {
      f.body.value = ""; f.src.value = ""; S.pendingBody = null; S.replyTo = null; S.srcOpen = false; if (Q === S.quote) S.quote = null; return loadTopic(S.topic.id);
    }).then(render, function (e) { btn.disabled = false; btn.textContent = t("send"); showErr(f, errMsg(e)); });
  }
  function submitReason(f) {
    var kind = f.dataset.form, id = +f.dataset.id, reason = f.reason.value, note = f.note.value.trim() || null, p;
    if (kind === "qhide") { f.querySelector("[type=submit]").disabled = true; return decide(id, false, reason, note); }
    if (kind === "reporttopic") p = rest("topic_reports", { method: "POST", body: { topic_id: id, reason: reason, note: note }, prefer: "return=minimal" });
    else     if (kind === "report") p = rest("comment_reports", { method: "POST", body: { comment_id: id, reason: reason, note: note }, prefer: "return=minimal" });
    else if (kind === "modtopic") p = rpc("review_topic", { p_id: id, p_ok: false, p_reason: reason, p_note: note });
    else if (kind === "modlink") p = rest("rpc/moderate", { method: "POST", body: { p_action: "hide", p_reason: reason, p_link: id, p_note: note } });
    else p = rest("rpc/moderate", { method: "POST", body: { p_action: "hide", p_reason: reason, p_comment: id, p_note: note } });
    f.querySelector("[type=submit]").disabled = true;
    p.then(function () {
      S.reportFor = S.modFor = null; S.sent = kind === "report" ? id : kind === "reporttopic" ? "topic" : null;
      return S.sent ? null : loadTopic(S.topic.id);
    }).then(render, function (e) {
      if (/^report/.test(kind) && e && /duplicate|23505|409/.test(String(e.message) + e.code)) { S.reportFor = null; S.sent = kind === "report" ? id : "topic"; return render(); }
      f.querySelector("[type=submit]").disabled = false; S.error = errMsg(e); render();
    });
  }
  function needAuth() { if (me()) return false; var A = auth(); if (A && A.signIn) A.signIn(); return true; }
  // «Mi perfil»: la tercera sección de El Batey
  function showMine() { S.stack = []; S.notice = null; S.view = "feed"; S.fTab = "mine"; S.error = null; toTab("batey"); render(); root.scrollTo(0, 0); }
  // Desde el perfil propio, lo que abre temas, leyes u otros perfiles va a la vista principal de El Batey
  var TO_BATEY = { topic: 1, ini: 1, org: 1, law: 1, order: 1, profile: 1, wscite: 1, wstopic: 1, "new": 1, log: 1 };
  function toTab(name) { var tb = doc.querySelector('.tabbar [data-tab="' + name + '"]'); if (tb) tb.click(); }
  function act(a, id, target) {
    if (MINE && TO_BATEY[a] && main) {
      if (a === "profile" && me() && target.dataset.uid === me().id) return;
      if (a === "wscite" || a === "wstopic") { main.S.ws = S.ws; }
      toTab("batey"); main.S.stack = []; main.S.view = "feed"; if (a === "org") main.S.orgFrom = S.prof.topics.filter(function (x) { return x.id === id; })[0];
      return main.act(a, id, target);
    }
    if (!MINE && a === "profile" && me() && target.dataset.uid === me().id) return showMine();
    switch (a) {
      case "signin": var A = auth(); if (A && A.signIn) A.signIn(); return;
      case "back": return back();
      case "retry": S.error = null; if (S.view === "profile" && (S.prof || me())) return run(S.profTab === "taller" && S.prof ? loadWorkshop() : loadProfile(S.prof ? S.prof.id : me().id)); return S.view === "topic" && S.topic ? run(loadTopic(S.topic.id)) : S.view === "law" && S.law ? run(loadLaw(S.law.id)) : S.view === "order" && S.order ? run(loadOrder(S.order.id)) : S.view === "log" ? run(loadLog()) : S.view === "ini" && S.iniId ? run(loadIni(S.iniId)) : S.view === "queue" ? act("queue") : run(loadFeed());
      case "more": target.disabled = true; return moreFeed().then(render, function (e) { target.disabled = false; toast(errMsg(e)); });
      case "qdrop": S.quote = null; return render();
      case "qopen": var qq = S.qs[id], DD = root.BorinquenDocs; if (qq && DD && DD.open) DD.open(qq.doc, { page: qq.page, box: qq.box }); return;
      case "mio": if (needAuth()) return; return showMine();
      case "feed": S.fTab = "topics"; S.error = null; root.scrollTo(0, 0); return S.feed.length || S.mineFeed.length ? render() : run(loadFeed());
      case "pl": return setPl(target.dataset.pl);
      case "mytown": return setPl(S.pueblo);
      case "where": return go("where", null);
      case "order2": return go("sort", null);
      case "sort": S.rec = !!target.dataset.pl; store("bt-orden", S.rec ? "reciente" : ""); return setPl("");
      case "queue": S.queue = null; S.view === "queue" ? run(rpc("review_queue").then(function (q) { S.queue = q; })) : go("queue", rpc("review_queue").then(function (q) { S.queue = q; })); return;
      case "autoon":
        target.disabled = true; target.textContent = t("checking");
        return sbCall("/functions/v1/filtro", { accion: "encender" }).then(function (j) {
          if (j && j.encendido) { SET = Object.assign({}, SET, { filter_on: true }); S.notice = t("autoOk"); return render(); }
          throw new Error((j && (j.motivo || j.error)) || "");
        }).catch(function (e) { target.disabled = false; target.textContent = t("autoOn"); showErr(target.parentNode, t("autoFail", { m: e.message })); });
      case "foto": var im = [].slice.call(target.parentNode.querySelectorAll("img")); return openPhotos(im.map(function (i) { return i.dataset.ph; }), im.indexOf(target.querySelector("img")), target.querySelector("img").alt);
      case "phdel": syncDraft(); URL.revokeObjectURL(S.draft.photos.splice(id, 1)[0].url); return render();
      case "qok": target.disabled = true; return decide(id, true);
      case "qno": S.modFor = S.queue[id].kind + S.queue[id].id; return render();
      case "ini": return S.view === "ini" && S.ini && S.ini.id === id ? null : openIni(id);
      case "write": var cb = el.querySelector("#btBody"); if (cb) { cb.focus(); cb.scrollIntoView({ block: "center" }); } else needAuth(); return;
      case "share": return share(id);
      case "ask": syncDraft(); S.draft.ask = !S.draft.ask; return render();
      case "addtie": syncDraft(); S.draft.tieOpen = true; S.draft.tie = "law"; render(); return loadMeasures().then(render, render);
      case "org": var of = S.orgFrom; S.orgFrom = null; eachPost(function (x) { if (x.id === id) of = x; }); return newDraft(null, null, { ask: true, from: id, muni: (of && of.municipality) || "" });
      case "iback": S.iniEdit = false; return render();
      case "iedit": S.iniEdit = true; return render();
      case "upd": return newDraft(null, null, { ini: S.ini });
      case "idone": return newDraft(null, null, { ini: S.ini, close: "done" });
      case "icancel": return newDraft(null, null, { ini: S.ini, close: "cancel" });
      case "ndoc": var dv = S.docs[id], O = root.BorinquenDocs; if (dv && O && O.open) O.open(dv); else if (dv) root.open(dv.original || dv.url, "_blank", "noopener"); return;
      case "log": return go("log", loadLog());
      case "topic": return openTopic(id);
      case "law": return openLaw(id);
      case "order": return openOrder(id);
      case "ordernew": return newDraft(null, S.order);
      case "picko": S.draft.order = (S.orderHits || []).filter(function (o) { return o.id === id; })[0] || null; return render();
      case "unpicko": S.draft.order = null; S.orderHits = null; render(); return findOrders(S.draft.orderq);
      case "profile": return openProfile(target.dataset.uid);
      case "ptab": S.profTab = target.dataset.tab; render(); if (S.profTab === "taller") { S.error = null; return loadWorkshop().then(render, function (e) { S.error = errMsg(e); render(); }); } return;
      case "wsnew": S.wsForm = "new"; render(); var wt = el.querySelector("#wsT"); if (wt) wt.focus(); return;
      case "wsedit": S.wsForm = id; return render();
      case "wscancel": S.wsForm = null; return render();
      case "wsdel":
        if (root.confirm && !root.confirm(t("wsDelQ"))) return;
        return rest("workshop_ideas?id=eq." + id, { method: "DELETE" }).then(loadWorkshop).then(render, function (e) { S.error = errMsg(e); render(); });
      case "wsrm": return rest("workshop_passages?id=eq." + id, { method: "DELETE" }).then(loadWorkshop).then(render, function (e) { S.error = errMsg(e); render(); });
      case "wscite": var wq = S.ws.passages.filter(function (x) { return x.id === id; })[0]; if (!wq || !wq.measure) return; S.quote = wq; S.stack = [{ view: "feed" }]; return openLaw(wq.measure.id);
      case "wstopic":
        var wi = S.ws.ideas.filter(function (x) { return x.id === id; })[0], wps = S.ws.passages.filter(function (x) { return x.idea === id; });
        if (!wi) return;
        S.quote = wps[0] || null;
        var wl = wps[0] && wps[0].measure ? { id: wps[0].measure.id, code: wps[0].measure.code, law_number: wps[0].measure.law_number, title_es: "" } : null;
        return newDraft(wl, null, { text: (wi.title + (wi.notes ? "\n\n" + wi.notes : "")).slice(0, 2000) });
      case "pmore": S.profLimit += 30; return loadProfile(S.prof.id).then(render, function (e) { S.error = errMsg(e); render(); });
      case "pedit": if (!MINE) { showMine(); return mine.act("pedit"); } if (!S.prof || !me()) return; startEdit(); render(); root.scrollTo(0, 0); var pn = el.querySelector("#peName"); if (pn) pn.focus({ preventScroll: true }); return;
      case "pecancel": S.pe = null; return render();
      case "plink":
        var url = root.location.origin + root.location.pathname + "#batey/perfil/" + S.prof.id;
        var done = function () { S.copied = true; render(); setTimeout(function () { S.copied = false; if (S.view === "profile") render(); }, 2500); };
        if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(url).then(done, function () { root.prompt && root.prompt("", url); });
        return;
      case "new": return newDraft(null);
      case "lawnew": return newDraft(S.law);
      case "src": S.srcOpen = true; var tb = el.querySelector("#btBody"); if (tb && tb.value) S.pendingBody = tb.value; render(); var si = el.querySelector("#btSrc"); if (si) si.focus(); return;
      case "noreply": S.replyTo = null; return render();
      case "cancel": S.reportFor = S.modFor = null; return render();
      case "pick": S.draft.law = (S.measures || []).filter(function (m) { return m.id === id; })[0] || null; return render();
      case "unpick": S.draft.law = null; return render();
      case "tie": if (needAuth()) return; S.tieOpen = true; S.draft = { mode: "tie", tie: "law", law: null, lawq: "" }; render(); return loadMeasures().then(render, render);
      case "untie": S.tieOpen = false; S.draft = null; return render();
      case "modtopic": S.modFor = "topic"; return render();
      case "reporttopic": S.reportFor = "topic"; S.sent = null; return render();
      case "delask": S.delFor = target.dataset.kind + id; S.reportFor = S.modFor = null; render();
        var cf = el.querySelector(".bt-confirm .danger"); if (cf) { cf.focus(); cf.scrollIntoView({ block: "nearest" }); } return;
      case "delno": S.delFor = null; return render();
      case "delyes": return delMine(target.dataset.kind, id, target);
      case "unlink": S.modFor = null; return render(), showLinkMod(id);
    }
    if (needAuth()) return;
    if (a === "like" || a === "join" || a === "need") return toggle(a, id, target);
    if (a === "reply") { S.replyTo = id; render(); var tx = el.querySelector("#btBody"); if (tx) { tx.focus(); tx.scrollIntoView({ block: "center" }); } return; }
    if (a === "report") { S.reportFor = id; S.modFor = S.sent = null; return render(); }
    if (a === "mod") { S.modFor = id; S.reportFor = S.sent = null; return render(); }
    if (a === "useful") {
      var on = !!S.mine[id], c = S.comments.filter(function (x) { return x.id === id; })[0];
      target.disabled = true;
      var p = on ? rest("comment_votes?comment_id=eq." + id, { method: "DELETE" }) : rest("comment_votes", { method: "POST", body: { comment_id: id }, prefer: "return=minimal" });
      return p.then(function () { if (on) delete S.mine[id]; else S.mine[id] = 1; if (c) c.useful_count += on ? -1 : 1; render(); },
        function (e) { target.disabled = false; if (root.console) console.warn(errMsg(e)); });
    }
  }
  // Apoyar, apuntarse o llevar algo: la base devuelve el total
  function toggle(a, id, btn) {
    var set = a === "like" ? S.likes : a === "join" ? S.joined : S.ini.mine, on = !set[id]; btn.disabled = true;
    return rpc({ like: "like_topic", join: "join_initiative", need: "take_need" }[a], { p_id: id, p_on: on }).then(function (n) {
      if (on) set[id] = 1; else delete set[id];
      if (a === "like") eachPost(function (x) { if (x.id === id) x.likes = n; });
      if (a === "join") { setIni(id, { people: n }); toast(t(on ? "joined" : "left")); if (!MINE && mine.S.prof) mine.S.prof = null; }
      // Llevar algo también apunta, y quitarse suelta lo que se llevaba
      if (S.view === "ini" && S.ini && a !== "like") return loadIni(S.ini.id).then(function () { setIni(S.ini.id, { people: S.ini.people }); });
    }).then(render, function (e) { btn.disabled = false; toast(errMsg(e)); });
  }
  function share(id) {
    var url = root.location.origin + root.location.pathname + "#batey/publicacion/" + id, N = root.navigator;
    if (N.share) return N.share({ title: t("title"), url: url }).catch(function () {});
    if (N.clipboard && N.clipboard.writeText) return N.clipboard.writeText(url).then(function () { toast(t("linkCopied")); }, function () { root.prompt && root.prompt("", url); });
  }
  // Una publicación borrada sale de las listas sin esperar a recargar
  function forget(id) {
    S.feed = S.feed.filter(function (x) { return x.id !== id; });
    S.mineFeed = S.mineFeed.filter(function (x) { return x.id !== id; });
    if (el && S.view === "feed") render();
  }
  // Borrar lo propio: la base comprueba que sea del autor (delete_my_comment, delete_my_topic)
  function delMine(kind, id, btn) {
    if (needAuth()) return;
    btn.disabled = true;
    return rest(kind === "t" ? "rpc/delete_my_topic" : "rpc/delete_my_comment", { method: "POST", body: { p_id: id } }).then(function () {
      S.delFor = null;
      if (kind === "t") forget(id);
      // La otra vista (El Batey o «Mi perfil») también se pone al día
      try { root.dispatchEvent(new CustomEvent("batey:borrado", { detail: { src: S, kind: kind, id: id } })); } catch (x) {}
      if (S.view === "topic" && S.topic && !(kind === "t" && S.topic.id === id)) return loadTopic(S.topic.id);
      if (kind === "t" && S.view === "topic") return back();
      if (S.prof) return loadProfile(S.prof.id);
    }).then(render, function (e) { S.delFor = null; S.error = errMsg(e); render(); });
  }
  // Moderación de un enlace: el formulario va debajo de los enlaces
  function showLinkMod(id) {
    var box = el.querySelector(".bt-links"); if (!box) return;
    var wrap = doc.createElement("div"); wrap.innerHTML = reasonForm("modlink", id); box.parentNode.insertBefore(wrap.firstChild, box.nextSibling);
  }

  // ------------------------------------------------------------------
  // Arranque
  // ------------------------------------------------------------------
  var mineStart = null, started = false;
  function mount(node) {
    addCss(); el = node; el.classList.add("bt");
    root.addEventListener("batey:borrado", function (e) {
      var d = e.detail || {};
      if (d.src === S) return;
      if (d.kind === "t") forget(d.id);
      var p = S.view === "topic" && S.topic ? loadTopic(S.topic.id) : S.prof ? loadProfile(S.prof.id) : null;
      if (p) p.then(render, function () {});
    });
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (b) { e.preventDefault(); e.stopPropagation(); act(b.dataset.act, b.dataset.id ? +b.dataset.id : null, b); }
    });
    el.addEventListener("keydown", function (e) {
      var c = e.target.closest && e.target.closest(".bt-hc");
      if (c && e.target === c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act("topic", +c.dataset.id, c); }
    });
    el.addEventListener("input", function (e) {
      if (S.pe && e.target.form && e.target.form.dataset.form === "profile") {
        var pn = e.target.name; S.pe[pn] = pn === "show" ? e.target.checked : e.target.value;
        if (pn === "muni") { if (!S.pe.muni) S.pe.show = false; render(); }
        return;
      }
      if (e.target.id === "btLawQ") { S.draft.lawq = e.target.value; return render(); }
      if (e.target.id === "btOrdQ") { S.draft.orderq = e.target.value; return findOrders(e.target.value); }
    });
    el.addEventListener("change", function (e) {
      var mv = e.target.dataset && e.target.dataset.wsmove;
      if (mv && e.target.value !== "") {
        var to = +e.target.value || null; e.target.disabled = true;
        return rest("workshop_passages?id=eq." + mv, { method: "PATCH", body: { idea_id: to }, prefer: "return=minimal" }).then(loadWorkshop).then(render, function (er) { S.error = errMsg(er); render(); });
      }
      if (e.target.id === "btFotos") { syncDraft(); addPhotos(e.target.files); return; }
      if (e.target.id === "btGo") { if (e.target.value) setPl(e.target.value); return; }
      if (e.target.id === "btTown") { store("bt-pueblo", e.target.value); S.pueblo = e.target.value; return setPl(""); }
      var n = e.target.name;
      if (S.draft && n === "tie") { syncDraft(); S.draft[n] = e.target.value; render(); if (n === "tie" && e.target.value === "law") loadMeasures().then(render, render); if (n === "tie" && e.target.value === "order" && !S.draft.order) { S.orderHits = null; render(); findOrders(S.draft.orderq); } }
    });
    el.addEventListener("submit", function (e) {
      var f = e.target; e.preventDefault();
      if (f.dataset.form === "post") post(f);
      else if (f.dataset.form === "topic") submitTopic(f);
      else if (f.dataset.form === "iedit") submitIniEdit(f);
      else if (f.dataset.form === "lawpost") submitLawPost(f);
      else if (f.dataset.form === "tie") submitTie(f);
      else if (f.dataset.form === "idea") submitIdea(f);
      else if (f.dataset.form === "profile") submitProfile(f);
      else submitReason(f);
    });
    if (root.MutationObserver) new MutationObserver(render).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
    root.addEventListener("batey:auth", function () { if (S.view === "topic" && S.topic) loadTopic(S.topic.id).then(render, render); else if (S.view === "ini" && S.ini) loadIni(S.ini.id).then(render, render); else { render(); if (!MINE && started && S.view === "feed" && !onMine()) feedAuth(); } });
    render();
    root.addEventListener("batey:taller", function () { if (S.ws) loadWorkshop().then(render, render); });
    if (MINE) {
      // Perfil propio: se carga al abrir «Mi perfil» y se renueva al entrar o salir
      mineStart = function () {
        var u = me();
        if (doc.body.getAttribute("data-tab") !== "batey" || el.hidden || !u || S.loading) return;
        if (!S.prof || S.prof.id !== u.id) { S.view = "profile"; S.profTab = "topics"; S.ws = null; S.prof = null; run(loadProfile(u.id)); }
      };
      root.addEventListener("batey:auth", function () { var u = me(); if (!u || (S.prof && S.prof.id !== u.id)) { S.prof = null; S.ws = null; S.pe = null; } mineStart(); render(); });
      if (root.MutationObserver) new MutationObserver(mineStart).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
      return mineStart();
    }
    // Se carga al abrir la pestaña por primera vez, para no pesar en la portada

    function maybeStart() {
      if (started || doc.body.getAttribute("data-tab") !== "batey") return; started = true;
      var uid = profHash();
      if (uid && S.view === "feed") { S.stack = [{ view: "feed" }]; S.view = "profile"; S.prof = null; return run(loadProfile(uid)); }
      var ph = postHash(); if (ph && S.view === "feed") { S.view = ph[1] === "iniciativa" ? "ini" : "topic"; S.stack = [{ view: "feed" }]; S.iniId = +ph[2]; return run(ph[1] === "iniciativa" ? loadIni(+ph[2]) : loadTopic(+ph[2])); }
      if (S.view !== "feed" || S.fTab === "mine") return;
      if (!feedP || feedU !== myId() || S.pueblo !== myTown()) return run(loadFeed());
      if (!feedAt) return run(feedP); // aún viene en camino
      render(); if (Date.now() - feedAt > 6e4) loadFeed().then(render, function () {});
    }
    // Con la app ya abierta y quieta, la línea de tiempo se pide por adelantado: al tocar la pestaña ya está ahí
    Promise.all([root.BATEY_READY, auth() && auth().ready]).then(null, function () {}).then(function () {
      setTimeout(function () { if (!started && !feedP) loadFeed().catch(function () { if (!started) feedP = null; }); }, 1500);
    });
    // Al volver a la pestaña, la dirección dice otra vez qué perfil está abierto
    if (root.MutationObserver) new MutationObserver(syncHash).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
    root.addEventListener("hashchange", function () { if (root.location.hash === MINE_HASH && !onMine()) showMine(); });
    root.addEventListener("hashchange", function () { var uid = profHash(); if (uid && !(S.view === "profile" && S.prof && S.prof.id === uid)) { started = true; openProfile(uid); } });
    root.addEventListener("hashchange", function () {
      var ph = postHash(); if (!ph) return; started = true;
      if (ph[1] === "iniciativa") { if (!(S.view === "ini" && S.ini && S.ini.id === +ph[2])) openIni(+ph[2]); } else if (!(S.view === "topic" && S.topic && S.topic.id === +ph[2])) openTopic(+ph[2]);
    });
    if (root.MutationObserver) new MutationObserver(maybeStart).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
    maybeStart();
  }
  return {
    S: S, mount: mount, act: act, showMine: showMine, atHome: atHome, home: home, start: function () { if (mineStart) mineStart(); },
    // Desde la lista de leyes de Gobierno: muestra los temas que citan la ley
    openLaw: function (measureId) { S.stack = []; S.view = "feed"; return openLaw(measureId); },
    // Desde las órdenes ejecutivas del gobernante: temas que citan la orden
    openOrder: function (orderId) { S.stack = []; S.view = "feed"; return openOrder(orderId); },
    openTopic: function (id) { S.stack = []; S.view = "feed"; return openTopic(id); },
    // Perfil público de una persona (id de su cuenta)
    openProfile: function (uid) { S.stack = []; S.view = "feed"; return openProfile(uid); },
    save: savePassage,
    cite: function (q) { S.quote = q; S.stack = []; S.view = "feed"; return openLaw(q.measure.id); }
  };
  }

  var main = null;
  main = instance(false);
  var mine = instance(true);
  root.BateyConversaciones = {
    openLaw: main.openLaw, openOrder: main.openOrder, openTopic: main.openTopic,
    // Perfil público: el propio se muestra en «Mi perfil»
    openMine: main.showMine,
    atHome: main.atHome, home: main.home,
    openProfile: function (uid) { var A = root.BateyAuth, u = A && A.user ? A.user() : null; if (u && u.id === uid) { main.showMine(); return Promise.resolve(); } return main.openProfile(uid); },
    // Desde el visor de PDF: guardar un pasaje en el taller, o dejarlo listo para citarlo en una conversación de esa ley
    save: main.save,
    cite: main.cite,
    _state: main.S, _mine: mine.S
  };
  function boot() { var n = doc.getElementById("batey"), m = doc.getElementById("miPerfil"); if (n) main.mount(n); if (m) mine.mount(m); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
