// El Batey: línea de tiempo de temas del país y de cada pueblo.
//
// Un tema puede amarrar leyes (medidas de la base) y eventos (con fecha y
// fuente). Al tocar una ley se ven todos los temas que la citan. No hay
// conversaciones sobre personas. Tablas: topics, topic_links, comments,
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
    ".bt-chip.t2 { background: var(--c-E4EBF4, #E4EBF4); border-color: var(--c-9FB3CC, #9FB3CC); color: var(--link); }",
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
    ".bt-lock { display: flex; gap: 8px; background: var(--c-EEF1F5, #EEF1F5); border: 1px solid var(--c-CFD7E3, #CFD7E3); border-radius: 8px; padding: 8px 10px; font-size: 13px !important; color: var(--ink2) !important; margin: 0 !important; }",
    ".bt-idea { background: var(--card); border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }",
    ".bt-idea h3 { margin: 0; font-size: 17.5px; font-weight: 600; font-family: var(--f-serif); letter-spacing: 0; text-transform: none; color: var(--ink); }",
    ".bt-idea .bt-im { font-size: 12px; color: var(--muted); }",
    ".bt-notes { margin: 0 !important; font-family: var(--f-serif); font-size: 16px; line-height: 1.45; white-space: pre-wrap; background: var(--c-FFFDF3, #FFFDF3); border: 1px dashed var(--c-D8CFA8, #D8CFA8); border-radius: 6px; padding: 7px 9px; color: var(--ink2); }",
    ".bt-pa { display: flex; flex-direction: column; gap: 4px; }",
    ".bt-pa .bt-row select { font: inherit; font-size: 12.5px; padding: 4px 6px; border: 1px solid var(--rule2); border-radius: 6px; background: var(--card); color: var(--ink2); max-width: 55%; }",
    ".bt-lk { font-size: 12.5px; font-weight: 600; border-radius: 999px; padding: 3px 10px; border: 1px solid var(--c-9FB3CC, #9FB3CC); background: var(--c-E4EBF4, #E4EBF4); color: var(--link); text-decoration: none; cursor: pointer; font-family: inherit; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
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
    ".bt-picked { display: flex; gap: 8px; align-items: center; justify-content: space-between; font-size: 14px; background: var(--c-E4EBF4, #E4EBF4); border-radius: 6px; padding: 6px 10px; }",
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
      howTitle: "Cómo funciona", how: "Un tema es del país o de un pueblo. Si amarra una ley o un evento, ese enlace lleva a todas las conversaciones que lo citan. Los eventos siempre llevan fecha y fuente. En cada tema aparecen primero los comentarios que citan una fuente oficial (.gov, .pr.gov, SUTRA, CEE, Poder Judicial), luego los que citan otra fuente y al final los que no citan; dentro de cada grupo, los más votados «útil». No hay conversaciones sobre personas: hable de hechos, leyes y propuestas, sin insultos ni datos personales, y cite la fuente cuando dé un dato.",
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
      howTitle: "How it works", how: "A topic is island-wide or about one town. If it ties a law or an event, that link leads to every conversation citing it. Events always carry a date and a source. Within a topic, comments citing an official source (.gov, .pr.gov, SUTRA, Elections Commission, Judicial Branch) come first, then those citing another source, then those without one; within each group, the most voted “useful”. There are no conversations about individual people: discuss facts, laws and proposals, with no insults or personal data, and cite your source when you give a figure.",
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
  var MINE_HASH = "#batey/mi-perfil";
  function instance(MINE) {
  var el, S = {
    view: "feed",            // feed | topic | law | new | log | profile
    pueblo: store("bt-pueblo") || "",
    q: "", limit: 30, feed: [], links: {},
    quote: null, qs: [], ws: null, wsForm: null,
    fTab: !MINE && root.location.hash === MINE_HASH ? "mine" : store("bt-ftab") === "news" ? "news" : "topics", news: null, newsLimit: 30, docs: [],
    topic: null, comments: [], mine: {}, prev: {},
    law: null, lawTopics: [],
    measures: null, draft: null, tieOpen: false,
    log: [], loading: false, error: null,
    prof: null, profTab: "comments", profLimit: 30, copied: false, pe: null,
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
  // Las listas muestran la publicación de cada tema (no solo su título): topic_feed trae
  // el id de la publicación original y del último comentario, y aquí se leen esos comentarios.
  var PREV = ",first_comment_id,last_comment_id";
  function feedRows(q) {
    return rest("topic_feed?select=id,title,summary,municipality,created_at,last_activity_at,comments" + PREV + q)
      .catch(function () { return rest("topic_feed?select=id,title,summary,municipality,created_at,last_activity_at,comments" + q); }); // sin la migración de vista previa
  }
  function loadPreviews(rows) {
    var ids = [];
    rows.forEach(function (x) { [x.first_comment_id, x.last_comment_id].forEach(function (i) { if (i && !S.prev[i] && ids.indexOf(i) < 0) ids.push(i); }); });
    if (!ids.length) return Promise.resolve();
    var q = "&id=in.(" + ids.join(",") + ")&status=eq.visible";
    return rest(CMT_SEL + QUOTE_SEL + q).catch(function () { return rest(CMT_SEL + q); }).then(function (r) {
      r.forEach(function (c) { S.prev[c.id] = c; });
    }, function () {}); // sin vista previa, la lista sigue funcionando
  }
  function loadFeed() {
    // País y pueblos en una sola línea de tiempo; cada tema dice de dónde es
    return feedRows("&status=eq.visible&order=last_activity_at.desc&limit=200")
      .then(function (r) { S.feed = r; return Promise.all([loadLinks(r.map(function (x) { return x.id; })), loadPreviews(r)]); })
      .then(function (q) { S.links = q[0]; });
  }
  // Novedades: lo último de cada tipo, mezclado por su fecha oficial
  var DOC_SEL = "measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url))";
  function day(s) { return String(s || "").slice(0, 10); }
  function loadNews() {
    var n = S.newsLimit, M = "measures(id,code,law_number,title_es)";
    return Promise.all([
      rest("measures?select=id,code,law_number,title_es,signed_on,sources(url)," + DOC_SEL + "&law_number=not.is.null&signed_on=not.is.null&order=signed_on.desc,id.desc&limit=" + n),
      rest("roll_calls?select=id,chamber,voted_on,outcome,voice_vote,yes_count,no_count,sources(url)," + M + "," + DOC_SEL + "&order=voted_on.desc,id.desc&limit=" + n),
      rest("measure_documents?select=id,doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url)," + M + "&doc_type=eq.veto&order=event_on.desc,id.desc&limit=" + n),
      feedRows("&status=eq.visible&order=created_at.desc&limit=" + n).then(function (r) { return loadPreviews(r).then(function () { return r; }); }),
      root.BateySupabase && root.BateySupabase.ORDER_SEL ? rest("executive_orders?select=" + root.BateySupabase.ORDER_SEL + "&order=signed_on.desc,number.desc&limit=" + n).catch(function () { return []; }) : Promise.resolve([])
    ]).then(function (r) {
      var B = root.BateySupabase, D = function (x) { return x && B && B.docObj ? B.docObj(x) : null; }, out = [];
      r[0].forEach(function (m) { var dl = D((m.measure_documents || []).filter(function (x) { return x.doc_type === "law"; })[0]); if (dl) dl.measure = { id: m.id, code: m.code, law_number: m.law_number }; out.push({ k: "law", d: m.signed_on, id: m.id, m: m, src: m.sources && m.sources.url, doc: dl }); });
      r[1].forEach(function (v) { out.push({ k: "vote", d: v.voted_on, id: v.id, m: v.measures, v: v, src: v.sources && v.sources.url, doc: D((v.measure_documents || [])[0]) }); });
      r[2].forEach(function (x) { out.push({ k: "veto", d: x.event_on, id: x.id, m: x.measures, src: x.sources && x.sources.url, doc: D(x) }); });
      r[3].forEach(function (x) { out.push({ k: "topic", d: day(x.created_at), id: x.id, x: x }); });
      r[4].forEach(function (x) { var o = B.orderObj(x); out.push({ k: "order", d: o.signed, id: o.id, o: o, src: o.original, doc: o.doc }); });
      var ord = { topic: 0, law: 1, order: 2, vote: 3, veto: 4 };
      out.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : ord[a.k] - ord[b.k] || b.id - a.id; });
      S.news = out.slice(0, n);
      S.newsMore = r.some(function (q) { return q.length >= n; });
    });
  }
  var CMT_SEL = "comments?select=id,parent_id,author_id,body,source_url,source_tier,useful_count,status,created_at,profiles!comments_author_id_fkey(display_name)";
  var QUOTE_SEL = ",quote_path,quote_page,quote_box,quote_text,qdoc:measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url),measures(id,code,law_number))";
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
      rest("topic_feed?select=id,title,summary,municipality,status,created_by,created_by_name,last_activity_at,comments&id=eq." + id),
      loadLinks([id]),
      rest(CMT_SEL + QUOTE_SEL + "&topic_id=eq." + id + "&order=created_at.asc&limit=500")
        .catch(function () { return rest(CMT_SEL + "&topic_id=eq." + id + "&order=created_at.asc&limit=500"); }), // sin la migración de citas
      u ? rest("comment_votes?select=comment_id").catch(function () { return []; }) : Promise.resolve([])
    ]).then(function (r) {
      if (!r[0].length) throw new Error(t("fail"));
      S.topic = r[0][0]; S.topic.links = r[1][id] || []; S.comments = r[2]; S.mine = {};
      r[3].forEach(function (v) { S.mine[v.comment_id] = 1; });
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
        feedRows("&status=eq.visible&id=in.(" + ids.join(",") + ")&order=last_activity_at.desc").then(function (r) { return loadPreviews(r).then(function () { return r; }); }),
        loadLinks(ids)
      ]).then(function (q) { S.lawTopics = q[0]; S.links = Object.assign({}, S.links, q[1]); });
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
        feedRows("&status=eq.visible&id=in.(" + ids.join(",") + ")&order=last_activity_at.desc").then(function (r) { return loadPreviews(r).then(function () { return r; }); }),
        loadLinks(ids)
      ]).then(function (q) { S.orderTopics = q[0]; S.links = Object.assign({}, S.links, q[1]); });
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
      rest("topic_feed?select=id,title,summary,municipality,last_activity_at,comments&status=eq.visible&created_by=eq." + uid + "&order=created_at.desc&limit=" + n),
      rest("profile_comments?select=id,topic_id,parent_id,body,source_url,source_tier,useful_count,created_at,topic_title,topic_municipality,topic_status&author_id=eq." + uid + "&order=created_at.desc&limit=" + n)
        .catch(function () { return rest("profile_comments?select=id,topic_id,parent_id,body,source_url,source_tier,useful_count,created_at,topic_title,topic_municipality&author_id=eq." + uid + "&order=created_at.desc&limit=" + n); }) // sin la migración de temas borrados
    ]).then(function (r) {
      S.prof = { id: uid, p: r[0][0] || null, topics: r[1], comments: r[2] };
      return loadLinks(r[1].map(function (x) { return x.id; }));
    }).then(function (by) { S.links = Object.assign({}, S.links, by); });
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
  // Un comentario dentro de una tarjeta de la lista: autor, fecha, texto completo y su cita (sin acciones)
  function prevPost(c, cls, lbl) {
    var q = c.quote_path && c.quote_box ? quoteObj(c) : null, name = (c.profiles && c.profiles.display_name) || "—";
    return '<div class="bt-pv ' + cls + '">' + (lbl ? '<span class="bt-pvl">' + esc(lbl) + "</span>" : "") +
      '<span class="bt-pvh"><b>' + esc(name) + '</b><time datetime="' + esc(c.created_at) + '">' + esc(fmtDate(c.created_at)) + "</time></span>" +
      '<p class="bt-pvb">' + esc(c.body).replace(/\n/g, "<br>") + "</p>" +
      (q ? quoteHtml(q, false).replace(/<details>[\s\S]*?<\/details>/, "") : "") + "</div>";
  }
  // La publicación original del tema y, si hay más, el comentario más reciente
  function cardPosts(x) {
    var f = S.prev[x.first_comment_id], l = S.prev[x.last_comment_id];
    return (f ? prevPost(f, "op", "") : "") + (l && (!f || l.id !== f.id) ? prevPost(l, "last", t("lastC")) : "");
  }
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
  function topicCard(x, links, extra) {
    var chips = (links || []).map(function (l) { return linkChip(l, false); }).join(""), posts = cardPosts(x);
    return '<li><div class="bt-card" role="' + (posts ? "article" : "button") + '" tabindex="0" data-act="topic" data-id="' + x.id + '"><span class="bt-kind">' + esc(kindOf(links)) + " · " + esc(x.municipality || t("pais")) + "</span>" +
      '<span class="bt-ct">' + esc(cardTitle(x, links)) + "</span>" + (x.summary ? '<span class="bt-cs">' + esc(x.summary) + "</span>" : "") +
      (chips ? '<span class="bt-links">' + chips + "</span>" : "") + posts +
      (x.comments != null ? '<span class="bt-cm">' + (x.comments ? "<b>" + esc(countLbl(x.comments)) + "</b>" : "<span>" + esc(countLbl(0)) + "</span>") + "</span>" : "") + "</div>" + (extra || "") + "</li>";
  }
  function authorBtn(uid, name, cls) {
    if (!uid || !name) return "<b>" + esc(name || "—") + "</b>";
    return '<button type="button" class="' + (cls || "bt-au") + '" data-act="profile" data-uid="' + esc(uid) + '" aria-label="' + esc(t("viewProfile", { a: name })) + '">' + esc(name) + "</button>";
  }
  function head() {
    return '<header class="bt-head bt-top">' + LOGO() + '<span class="lgo-n" data-home aria-hidden="true">Borinquen</span><h2 id="bateyT" class="sr">' + esc(t("title")) + '</h2><p class="bt-sub">' + esc(t("subtitle")) + "</p></header>";
  }
  function backBar() { return '<div class="bt-bar">' + LOGO() + '<button type="button" class="btn" data-act="back">← ' + esc(t("back")) + "</button></div>"; }
  function foot() {
    return '<footer class="bt-foot"><details><summary>' + esc(t("howTitle")) + "</summary><p>" + esc(t("how")) + '</p></details><button type="button" class="bt-link" data-act="log">' + esc(t("logBtn")) + "</button></footer>";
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
  function feedSeg() {
    return '<div class="bt-seg seg" role="group">' + [["topics", "fTopics"], ["news", "fNews"], ["mine", "fMine"]].map(function (k) {
      return '<button type="button" data-act="ftab" data-tab="' + k[0] + '" aria-pressed="' + (S.fTab === k[0]) + '"' + (S.fTab === k[0] ? ' class="on"' : "") + ">" + esc(t(k[1])) + "</button>";
    }).join("") + "</div>";
  }
  function newsCard(e, fresh) {
    var m = e.m || {}, k = e.k, kind, title, sub = "", btns = [];
    var docBtn = function (lbl) { if (!e.doc) return '<span class="bt-n">' + esc(t("nNoPdf")) + "</span>"; return '<button type="button" class="btn" data-act="ndoc" data-id="' + (S.docs.push(e.doc) - 1) + '">' + esc(t(lbl)) + "</button>"; };
    var mLbl = (m.law_number ? t("law", { n: m.law_number }) + " · " : "") + (m.code || "");
    if (k === "topic") {
      var x = e.x;
      var posts = cardPosts(x);
      return '<li><div class="bt-card" role="' + (posts ? "article" : "button") + '" tabindex="0" data-act="topic" data-id="' + x.id + '"><span class="bt-kind">' + esc(t("nTopic")) + " · " + esc(x.municipality || t("pais")) + (fresh ? '<span class="bt-new-b">' + esc(t("nNew")) + "</span>" : "") + "</span>" +
        '<span class="bt-ct">' + esc(cardTitle(x, null)) + "</span>" + (x.summary ? '<span class="bt-cs">' + esc(x.summary) + "</span>" : "") + posts +
        '<span class="bt-cm">' + (x.comments ? "<b>" + esc(countLbl(x.comments)) + "</b>" : "") + "<span>" + esc(fmtDate(e.d)) + "</span></span></div></li>";
    }
    if (k === "order") {
      var o = e.o; kind = t("nOrder"); title = o.number + (o.status ? " · " + t("eo_" + o.status) : ""); sub = o.title; btns.push(docBtn("nViewOrder"));
      btns.push('<button type="button" class="btn" data-act="order" data-id="' + o.id + '">' + esc(t("nTalk")) + "</button>");
    } else if (k === "law") { kind = t("nLaw"); title = t("law", { n: m.law_number }) + " · " + m.code; sub = m.title_es; btns.push(docBtn("nViewLaw")); }
    else if (k === "vote") {
      var v = e.v; kind = t("nVote");
      title = t("nVoteT", { c: t(v.chamber), r: t(v.outcome) }) + " · " + mLbl;
      sub = v.voice_vote ? t("nVoice") : v.yes_count != null && v.no_count != null ? t("nCount", { y: nfmt(v.yes_count), n: nfmt(v.no_count) }) : "";
      var dt = e.doc && (lang() === "en" ? e.doc.title_en : e.doc.title_es);
      sub = [sub, dt].filter(Boolean).join(" · ") + (m.title_es ? " — " + m.title_es : "");
      btns.push(docBtn("nViewVote"));
    } else { kind = t("nVeto"); title = mLbl; sub = m.title_es; btns.push(docBtn("nViewVeto")); }
    if (m.id) btns.push('<button type="button" class="btn" data-act="law" data-id="' + m.id + '">' + esc(t("nTalk")) + "</button>");
    if (e.src) btns.push('<a class="bt-link" href="' + esc(e.src) + '" target="_blank" rel="noopener">' + esc(t("nRecord")) + " ↗</a>");
    return '<li><div class="bt-card bt-nw"><span class="bt-kind">' + esc(kind) + " · " + esc(fmtDate(e.d)) + (fresh ? '<span class="bt-new-b">' + esc(t("nNew")) + "</span>" : "") + "</span>" +
      '<span class="bt-ct">' + esc(title) + "</span>" + (sub ? '<span class="bt-cs">' + esc(sub) + "</span>" : "") +
      '<span class="bt-row">' + btns.join("") + "</span></div></li>";
  }
  function viewNews() {
    var body;
    if (S.error) body = failBox();
    else if (S.loading || !S.news) body = loadingP();
    else if (!S.news.length) body = '<p class="bt-muted">' + esc(t("newsNone")) + "</p>";
    else {
      S.docs = [];
      var wk = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
      body = '<ul class="bt-tl">' + S.news.map(function (e) { return newsCard(e, e.d >= wk); }).join("") + "</ul>" +
        (S.newsMore ? '<button type="button" class="btn bt-more" data-act="nmore">' + esc(t("more", { n: nfmt(30) })) + "</button>" : "");
    }
    return head() + feedSeg() + '<p class="bt-note">' + esc(t("newsLede")) + "</p>" + body + foot();
  }
  function viewFeed() {
    if (S.fTab === "mine") return head() + feedSeg(); // debajo va el nodo del perfil propio (#miPerfil)
    if (S.fTab === "news") return viewNews();
    var tools = '<div class="bt-tools">' +
      (S.feed.length > 6 ? '<label class="sr" for="btFind">' + esc(t("findTopics")) + '</label><input id="btFind" class="bt-find" type="search" autocomplete="off" placeholder="' + esc(t("findTopics")) + '" value="' + esc(S.q) + '">' : "") +
      '<button type="button" class="btn primary bt-new" data-act="new">+ ' + esc(t("newTopic")) + "</button></div>";
    var body;
    if (S.error) body = failBox();
    else if (S.loading) body = loadingP();
    else {
      var q = fold(S.q).trim();
      var rows = S.feed.filter(function (x) {
        if (!q) return true;
        var ls = (S.links[x.id] || []).map(function (l) { return l.kind === "law" ? lawLabel(l.measures) + " " + l.measures.code : l.kind === "order" ? (l.executive_orders ? l.executive_orders.number + " " + l.executive_orders.title : "") : l.title; }).join(" ");
        return fold(x.title + " " + (x.summary || "") + " " + ls).indexOf(q) >= 0;
      });
      body = rows.length ? '<ul class="bt-tl">' + rows.slice(0, S.limit).map(function (x) { return topicCard(x, S.links[x.id]); }).join("") + "</ul>" +
        (rows.length > S.limit ? '<button type="button" class="btn bt-more" data-act="more">' + esc(t("more", { n: nfmt(Math.min(30, rows.length - S.limit)) })) + "</button>" : "")
        : '<p class="bt-muted">' + esc(q ? t("none") : t("emptyAll")) + "</p>";
    }
    return head() + feedSeg() + tools + body + foot();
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
  function viewNew() {
    if (!me()) return backBar() + '<header class="bt-head"><h2 id="bateyT">' + esc(t("newTitle")) + "</h2></header>" + signInBox();
    var d = S.draft;
    return backBar() + '<header class="bt-head"><h2 id="bateyT">' + esc(t("newTitle")) + "</h2></header>" +
      '<form class="bt-form" data-form="topic">' +
      '<label class="bt-lbl">' + esc(t("tTitle")) + '<input name="title" maxlength="140" required value="' + esc(d.title || "") + '"></label>' +
      '<label class="bt-lbl">' + esc(t("tSummary")) + '<textarea name="summary" rows="2" maxlength="600">' + esc(d.summary || "") + "</textarea></label>" +
      "<fieldset><legend>" + esc(t("tScope")) + '</legend><div class="bt-radios">' +
      '<label><input type="radio" name="scope" value="pais"' + (d.scope === "pais" ? " checked" : "") + ">" + esc(t("pais")) + "</label>" +
      '<label><input type="radio" name="scope" value="pueblo"' + (d.scope === "pueblo" ? " checked" : "") + ">" + esc(t("pueblo")) + "</label></div>" +
      (d.scope === "pueblo" ? puebloSelect("muni", d.muni) : "") + "</fieldset>" +
      "<fieldset><legend>" + esc(t("tTie")) + "</legend>" + tieFields(d) + "</fieldset>" +
      (S.quote ? "<fieldset><legend>" + esc(t("qFirst")) + '</legend><label class="sr" for="btBody">' + esc(t("qFirst")) + '</label><textarea id="btBody" name="body" rows="3" maxlength="2000" required placeholder="' + esc(t("qWrite")) + '">' + esc(d.body || "") + "</textarea>" + quoteAttached() + "</fieldset>" : "") +
      '<p class="bt-rules">' + esc(t("rules")) + '</p><div class="bt-row"><button class="btn primary" type="submit">' + esc(t("create")) + "</button></div>" +
      '<p class="bt-err" role="alert" hidden></p></form>';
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
    return '<form class="bt-rf" data-form="' + which + '" data-id="' + id + '"><label>' + esc(t(which === "report" ? "reportTitle" : "modTitle")) + '<select name="reason">' + opts + "</select></label>" +
      "<label>" + esc(t(which === "report" ? "reportNote" : "modNote")) + '<input name="note" maxlength="500"></label>' +
      '<div class="bt-row"><button class="btn primary" type="submit">' + esc(t(which === "report" ? "reportSend" : "modSend")) + '</button><button class="btn" type="button" data-act="cancel">' + esc(t("cancel")) + "</button></div></form>";
  }
  // Cita de un pasaje: la imagen recortada del PDF oficial (se dibuja al verse), su lugar y el texto OCR
  // Confirmación en línea para borrar lo propio (kind: c = comentario, t = tema)
  function delAsk(kind, id) {
    return '<div class="bt-own"><button type="button" data-act="delask" data-kind="' + kind + '" data-id="' + id + '">' + esc(t(kind === "t" ? "delTopic" : "del")) + "</button></div>";
  }
  function delConfirm(kind, id) {
    if (S.delFor !== kind + id) return "";
    return '<div class="bt-confirm" role="group" aria-label="' + esc(t(kind === "t" ? "delTopic" : "del")) + '"><p>' + esc(t(kind === "t" ? "delTQ" : "delCQ")) + "</p>" +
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
      (c.status === "hidden" ? '<p class="bt-warn">' + esc(t("hiddenMine")) + "</p>" : "") +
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
    if (S.topic && !S.topic.summary && tops.length && !tops[0].ghost && tops[0].status === "visible") {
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
    return backBar() +
      '<header class="bt-head"><p class="eyebrow">' + esc(tp.municipality || t("pais")) + " · " + esc(kindOf(tp.links)) + '</p><h2 id="bateyT"' + (gone ? ' class="bt-gone"' : "") + ">" + esc(gone ? t("topicGone") : cardTitle(tp, tp.links)) + "</h2>" +
      (gone ? '<p class="bt-lede">' + esc(t("topicGoneP")) + "</p>" : (tp.summary ? '<p class="bt-lede">' + esc(tp.summary) + "</p>" : "") + fullLawTitle(tp)) +
      (!gone && tp.created_by && tp.created_by_name ? '<p class="bt-by">' + t("by", { a: authorBtn(tp.created_by, tp.created_by_name) }) + "</p>" : "") + "</header>" + own +
      (tp.status === "hidden" ? '<p class="bt-warn">' + esc(t("hiddenMine")) + "</p>" : "") +
      (links ? '<div class="bt-links">' + links + "</div>" : "") + tie +
      (S.modFor === "topic" ? reasonForm("modtopic", tp.id) : mod && tp.status === "visible" ? '<div class="bt-modbar"><button type="button" data-act="modtopic">' + esc(t("hideTopic")) + "</button></div>" : "") +
      (P.op ? commentHtml(P.op, false, true) : "") +
      '<p class="bt-sec">' + esc(t("comments")) + " · " + esc(nfmt(Math.max(0, (tp.comments || 0) - (P.op ? 1 : 0)))) + "</p>" +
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
      (S.lawTopics.length ? '<ul class="bt-tl">' + S.lawTopics.map(function (x) { return topicCard(x, S.links[x.id]); }).join("") + "</ul>" : '<p class="bt-muted">' + esc(t(m.law_number ? "lawNone" : "billNone")) + "</p>") +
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
      (S.orderTopics.length ? '<ul class="bt-tl">' + S.orderTopics.map(function (x) { return topicCard(x, S.links[x.id]); }).join("") + "</ul>" : '<p class="bt-muted">' + esc(t("orderNone")) + "</p>") +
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
    var own = MINE && u && u.id === p.id, tab = S.profTab === "topics" ? "topics" : S.profTab === "taller" && own ? "taller" : "comments";
    var seg = '<div class="bt-seg seg" role="group">' + [["comments", "profComments"], ["topics", "profTopics"]].concat(own ? [["taller", "wsTab"]] : []).map(function (k) {
      return '<button type="button" data-act="ptab" data-tab="' + k[0] + '" aria-pressed="' + (tab === k[0]) + '"' + (tab === k[0] ? ' class="on"' : "") + ">" + esc(t(k[1])) + "</button>";
    }).join("") + "</div>";
    var list = P[tab] || [], total = tab === "topics" ? p.topics : p.comments, body;
    if (tab === "taller") body = workshopHtml();
    else if (!list.length) body = '<p class="bt-muted">' + esc(t(tab === "topics" ? "profNoTopics" : "profNoComments")) + "</p>";
    var mine = u && u.id === p.id;
    if (tab !== "taller" && list.length) body = (tab === "topics" ? '<ul class="bt-tl">' + list.map(function (x) { return topicCard(x, S.links[x.id], mine ? delAsk("t", x.id) + delConfirm("t", x.id) : ""); }).join("") + "</ul>"
      : '<ul class="bt-hist">' + list.map(function (c) { return histComment(c, mine); }).join("") + "</ul>") +
      (total > list.length ? '<button type="button" class="btn bt-more" data-act="pmore">' + esc(t("more", { n: nfmt(Math.min(30, total - list.length)) })) + "</button>" : "");
    if (own && S.pe) return editForm();
    return bb + '<section class="bt-prof" data-decor="">' + decor(p) +
      '<header class="bt-pcard"><span class="bt-av" aria-hidden="true">' + esc(ini) + '</span><h2 id="' + (MINE ? "miT" : "bateyT") + '">' + esc(name) + "</h2>" +
      (meta ? '<p class="bt-pmeta">' + esc(meta) + "</p>" : "<span></span>") +
      (p.bio ? '<p class="bt-bio">' + esc(p.bio).replace(/\n/g, "<br>") + "</p>" : "") +
      '<div class="bt-stats"><span><b>' + esc(nfmt(p.comments || 0)) + "</b>" + esc(t("profComments")) + "</span><span><b>" + esc(nfmt(p.topics || 0)) + "</b>" + esc(t("profTopics")) + "</span></div>" +
      '<div class="bt-pacts"><button type="button" class="bt-link" data-act="plink">' + esc(S.copied ? t("copied") : t("copyLink")) + "</button>" +
      (u && u.id === p.id ? '<button type="button" class="bt-link" data-act="pedit">' + esc(t("editMine")) + "</button>" : "") + "</div></header>" +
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
    var V = { topic: viewTopic, law: viewLaw, order: viewOrder, "new": viewNew, log: viewLog, profile: viewProfile };
    S.qs = [];
    el.innerHTML = MINE ? (me() ? viewProfile() : (auth() ? '<div class="bt-signin"><p>' + esc(t("mineOut")) + '</p><button type="button" class="btn primary" data-act="signin">' + esc(t("signInBtn")) + "</button></div>" : '<p class="bt-note">' + esc(t("noAuth")) + "</p>"))
      : V[S.view] ? V[S.view]() : viewFeed();
    hydrateQuotes();
    syncHash();
    if (!MINE) { var mn = doc.getElementById("miPerfil"); if (mn) { mn.hidden = !onMine(); if (!mn.hidden) mine.start(); } }
    if (keep && el.querySelector("#btBody")) { el.querySelector("#btBody").value = keep[0]; if (el.querySelector("#btSrc")) el.querySelector("#btSrc").value = keep[1] || ""; }
    if (fid && el.querySelector("#" + fid)) { var i = el.querySelector("#" + fid); i.focus(); try { if (pos != null) i.setSelectionRange(pos, pos); } catch (x) {} }
  }
  // El perfil tiene enlace propio: #batey/perfil/<id>; el propio, #batey/mi-perfil
  function onMine() { return S.view === "feed" && S.fTab === "mine"; }
  function profHash() { var m = /^#batey\/perfil\/([0-9a-f-]{36})$/i.exec(root.location.hash || ""); return m ? m[1] : null; }
  var hashSet = false; // solo se quita el enlace del perfil que puso este módulo
  function syncHash() {
    if (MINE || doc.body.getAttribute("data-tab") !== "batey") return;
    var want = S.view === "profile" && S.prof ? "#batey/perfil/" + S.prof.id : onMine() ? MINE_HASH : hashSet && (profHash() || root.location.hash === MINE_HASH) ? "#batey" : null;
    hashSet = (S.view === "profile" && !!S.prof) || onMine();
    if (want && root.location.hash !== want) { try { root.history.replaceState(null, "", want); } catch (x) {} }
  }
  // Guarda lo escrito en el formulario de tema/enlace antes de redibujar
  function syncDraft() {
    var f = el && el.querySelector("form[data-form=topic], form[data-form=tie]"), d = S.draft;
    if (!f || !d) return;
    ["title", "summary", "evTitle", "evOn", "evUrl", "body"].forEach(function (k) { if (f.elements[k]) d[k] = f.elements[k].value; });
    if (f.elements.muni) d.muni = f.elements.muni.value;
    if (f.elements.btLawQ) d.lawq = f.elements.btLawQ.value;
    if (f.elements.btOrdQ) d.orderq = f.elements.btOrdQ.value;
  }

  // ------------------------------------------------------------------
  // Navegación y acciones
  // ------------------------------------------------------------------
  function go(view, loader) {
    S.stack.push({ view: S.view, topic: S.topic, law: S.law, lawTopics: S.lawTopics, order: S.order, orderTopics: S.orderTopics, prof: S.prof, profTab: S.profTab });
    S.view = view; S.error = null; S.replyTo = S.reportFor = S.modFor = S.sent = S.delFor = null; S.tieOpen = false;
    root.scrollTo(0, 0);
    return loader ? run(loader) : (render(), Promise.resolve());
  }
  function back() {
    var p = S.stack.pop() || { view: "feed" };
    S.view = p.view; S.topic = p.topic; S.law = p.law; S.lawTopics = p.lawTopics || []; S.order = p.order || null; S.orderTopics = p.orderTopics || []; S.prof = p.prof || null; S.profTab = p.profTab || "comments"; S.error = null; S.modFor = S.reportFor = S.delFor = null;
    if (S.view === "profile" && S.prof) return run(loadProfile(S.prof.id));
    if (S.view === "feed") return run(S.fTab === "news" ? loadNews() : loadFeed());
    if (S.view === "topic" && S.topic) return run(loadTopic(S.topic.id));
    if (S.view === "law" && S.law) return run(loadLaw(S.law.id));
    if (S.view === "order" && S.order) return run(loadOrder(S.order.id));
    render();
  }
  function openTopic(id) { S.topic = null; return go("topic", loadTopic(id)); }
  function openLaw(id) { S.law = null; return go("law", loadLaw(id)); }
  function openOrder(id) { S.order = null; return go("order", loadOrder(id)); }
  function openProfile(uid) { S.prof = null; S.profTab = "comments"; S.profLimit = 30; S.copied = false; return go("profile", loadProfile(uid)); }
  function newDraft(law, order, pre) {
    S.pueblo = store("bt-pueblo") || "";
    S.draft = { mode: "new", title: law ? (lawLabel(law) + " · " + (law.title_es || "")).slice(0, 140) : order ? order.number : "", summary: "", scope: S.pueblo ? "pueblo" : "pais", muni: S.pueblo,
      tie: law ? "law" : order ? "order" : "none", law: law || null, lawq: "",
      order: order ? { id: order.id, number: order.number, signed_on: order.signed } : null, orderq: "" };
    if (pre) { S.draft.title = pre.title; S.draft.summary = pre.summary; }
    return go("new", loadMeasures());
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
  function submitTopic(f) {
    syncDraft();
    var d = S.draft, title = f.title.value.trim(), muni = d.scope === "pueblo" ? (f.muni && f.muni.value) : null;
    if (title.length < 5 || title.length > 140) return showErr(f, t("errTitle"));
    if (d.scope === "pueblo" && !muni) return showErr(f, t("errPueblo"));
    var tie = readTie(f, d); if (tie.err) return showErr(f, tie.err);
    var Q = S.quote, body = f.body ? f.body.value.trim() : "";
    if (Q && body.length < QMIN) return showErr(f, t("errQShort", { n: QMIN }));
    var btn = f.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = t("creating");
    rest("rpc/create_topic", { method: "POST", body: { p_title: title, p_summary: f.summary.value.trim() || null, p_municipality: muni || null,
      p_measure_id: tie.measure || null, p_order_id: tie.order || undefined, p_event_title: tie.evTitle || null, p_event_on: tie.evOn || null, p_event_url: tie.evUrl || null } })
      .then(function (id) {
        if (muni) { S.pueblo = muni; store("bt-pueblo", muni); }
        S.stack = [{ view: "feed" }]; S.view = "topic"; S.topic = null; S.draft = null;
        if (!Q) return run(loadTopic(id));
        // Primer comentario: el texto propio con la cita adjunta. Si falla, el tema queda abierto con el borrador listo.
        return run(rest("comments", { method: "POST", body: quoteRow({ topic_id: id, body: body }, Q), prefer: "return=minimal" })
          .then(function () { if (Q === S.quote) S.quote = null; }, function () { S.pendingBody = body; })
          .then(function () { return loadTopic(id); }));
      }, function (e) { btn.disabled = false; btn.textContent = t("create"); showErr(f, errMsg(e)); });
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
      return rest("comments", { method: "POST", body: row, prefer: "return=minimal" }).then(function () { return tid; });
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
    rest("comments", { method: "POST", body: row, prefer: "return=minimal" }).then(function () {
      f.body.value = ""; f.src.value = ""; S.pendingBody = null; S.replyTo = null; S.srcOpen = false; if (Q === S.quote) S.quote = null; return loadTopic(S.topic.id);
    }).then(render, function (e) { btn.disabled = false; btn.textContent = t("send"); showErr(f, errMsg(e)); });
  }
  function submitReason(f) {
    var kind = f.dataset.form, id = +f.dataset.id, reason = f.reason.value, note = f.note.value.trim() || null, p;
    if (kind === "report") p = rest("comment_reports", { method: "POST", body: { comment_id: id, reason: reason, note: note }, prefer: "return=minimal" });
    else if (kind === "modtopic") p = rest("rpc/moderate", { method: "POST", body: { p_action: "hide", p_reason: reason, p_topic: id, p_note: note } });
    else if (kind === "modlink") p = rest("rpc/moderate", { method: "POST", body: { p_action: "hide", p_reason: reason, p_link: id, p_note: note } });
    else p = rest("rpc/moderate", { method: "POST", body: { p_action: "hide", p_reason: reason, p_comment: id, p_note: note } });
    f.querySelector("[type=submit]").disabled = true;
    p.then(function () {
      S.reportFor = S.modFor = null; S.sent = kind === "report" ? id : null;
      return kind === "report" ? null : loadTopic(S.topic.id);
    }).then(render, function (e) {
      if (kind === "report" && e && /duplicate|23505|409/.test(String(e.message) + e.code)) { S.reportFor = null; S.sent = id; return render(); }
      f.querySelector("[type=submit]").disabled = false; S.error = errMsg(e); render();
    });
  }
  function needAuth() { if (me()) return false; var A = auth(); if (A && A.signIn) A.signIn(); return true; }
  // «Mi perfil»: la tercera sección de El Batey
  function showMine() { S.stack = []; S.view = "feed"; S.fTab = "mine"; S.error = null; toTab("batey"); render(); root.scrollTo(0, 0); }
  // Desde el perfil propio, lo que abre temas, leyes u otros perfiles va a la vista principal de El Batey
  var TO_BATEY = { topic: 1, law: 1, order: 1, profile: 1, wscite: 1, wstopic: 1, "new": 1, log: 1 };
  function toTab(name) { var tb = doc.querySelector('.tabbar [data-tab="' + name + '"]'); if (tb) tb.click(); }
  function act(a, id, target) {
    if (MINE && TO_BATEY[a] && main) {
      if (a === "profile" && me() && target.dataset.uid === me().id) return;
      if (a === "wscite" || a === "wstopic") { main.S.ws = S.ws; }
      toTab("batey"); main.S.stack = []; main.S.view = "feed";
      return main.act(a, id, target);
    }
    if (!MINE && a === "profile" && me() && target.dataset.uid === me().id) return showMine();
    switch (a) {
      case "signin": var A = auth(); if (A && A.signIn) A.signIn(); return;
      case "back": return back();
      case "retry": S.error = null; if (S.view === "profile" && (S.prof || me())) return run(S.profTab === "taller" && S.prof ? loadWorkshop() : loadProfile(S.prof ? S.prof.id : me().id)); return S.view === "topic" && S.topic ? run(loadTopic(S.topic.id)) : S.view === "law" && S.law ? run(loadLaw(S.law.id)) : S.view === "order" && S.order ? run(loadOrder(S.order.id)) : S.view === "log" ? run(loadLog()) : S.fTab === "news" ? run(loadNews()) : run(loadFeed());
      case "more": S.limit += 30; return render();
      case "qdrop": S.quote = null; return render();
      case "qopen": var qq = S.qs[id], DD = root.BorinquenDocs; if (qq && DD && DD.open) DD.open(qq.doc, { page: qq.page, box: qq.box }); return;
      case "ftab": S.fTab = target.dataset.tab; S.error = null; if (S.fTab === "mine") return render(); store("bt-ftab", S.fTab); render(); return S.fTab === "news" ? (S.news ? null : run(loadNews())) : S.feed.length ? null : run(loadFeed());
      case "nmore": S.newsLimit += 30; return run(loadNews());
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
        return newDraft(wl, null, { title: wi.title.slice(0, 140), summary: (wi.notes || "").slice(0, 600) });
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
      case "delask": S.delFor = target.dataset.kind + id; S.reportFor = S.modFor = null; render();
        var cf = el.querySelector(".bt-confirm .danger"); if (cf) { cf.focus(); cf.scrollIntoView({ block: "nearest" }); } return;
      case "delno": S.delFor = null; return render();
      case "delyes": return delMine(target.dataset.kind, id, target);
      case "unlink": S.modFor = null; return render(), showLinkMod(id);
    }
    if (needAuth()) return;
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
  // Un tema borrado sale de la línea de tiempo y de Novedades sin esperar a recargar
  function forget(id) {
    S.feed = S.feed.filter(function (x) { return x.id !== id; });
    if (S.news) S.news = S.news.filter(function (e) { return !(e.k === "topic" && e.id === id); });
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
  var mineStart = null;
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
      var c = e.target.closest && e.target.closest(".bt-card, .bt-hc");
      if (c && e.target === c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act("topic", +c.dataset.id, c); }
    });
    el.addEventListener("input", function (e) {
      if (S.pe && e.target.form && e.target.form.dataset.form === "profile") {
        var pn = e.target.name; S.pe[pn] = pn === "show" ? e.target.checked : e.target.value;
        if (pn === "muni") { if (!S.pe.muni) S.pe.show = false; render(); }
        return;
      }
      if (e.target.id === "btFind") { S.q = e.target.value; S.limit = 30; return render(); }
      if (e.target.id === "btLawQ") { S.draft.lawq = e.target.value; return render(); }
      if (e.target.id === "btOrdQ") { S.draft.orderq = e.target.value; return findOrders(e.target.value); }
    });
    el.addEventListener("change", function (e) {
      var mv = e.target.dataset && e.target.dataset.wsmove;
      if (mv && e.target.value !== "") {
        var to = +e.target.value || null; e.target.disabled = true;
        return rest("workshop_passages?id=eq." + mv, { method: "PATCH", body: { idea_id: to }, prefer: "return=minimal" }).then(loadWorkshop).then(render, function (er) { S.error = errMsg(er); render(); });
      }
      var n = e.target.name;
      if (S.draft && (n === "scope" || n === "tie")) { syncDraft(); S.draft[n] = e.target.value; render(); if (n === "tie" && e.target.value === "law") loadMeasures().then(render, render); if (n === "tie" && e.target.value === "order" && !S.draft.order) { S.orderHits = null; render(); findOrders(S.draft.orderq); } }
    });
    el.addEventListener("submit", function (e) {
      var f = e.target; e.preventDefault();
      if (f.dataset.form === "post") post(f);
      else if (f.dataset.form === "topic") submitTopic(f);
      else if (f.dataset.form === "lawpost") submitLawPost(f);
      else if (f.dataset.form === "tie") submitTie(f);
      else if (f.dataset.form === "idea") submitIdea(f);
      else if (f.dataset.form === "profile") submitProfile(f);
      else submitReason(f);
    });
    if (root.MutationObserver) new MutationObserver(render).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
    root.addEventListener("batey:auth", function () { if (S.view === "topic" && S.topic) loadTopic(S.topic.id).then(render, render); else render(); });
    render();
    root.addEventListener("batey:taller", function () { if (S.ws) loadWorkshop().then(render, render); });
    if (MINE) {
      // Perfil propio: se carga al abrir «Mi perfil» y se renueva al entrar o salir
      mineStart = function () {
        var u = me();
        if (doc.body.getAttribute("data-tab") !== "batey" || el.hidden || !u || S.loading) return;
        if (!S.prof || S.prof.id !== u.id) { S.view = "profile"; S.profTab = "comments"; S.ws = null; S.prof = null; run(loadProfile(u.id)); }
      };
      root.addEventListener("batey:auth", function () { var u = me(); if (!u || (S.prof && S.prof.id !== u.id)) { S.prof = null; S.ws = null; S.pe = null; } mineStart(); render(); });
      if (root.MutationObserver) new MutationObserver(mineStart).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
      return mineStart();
    }
    // Se carga al abrir la pestaña por primera vez, para no pesar en la portada
    var started = false;
    function maybeStart() {
      if (started || doc.body.getAttribute("data-tab") !== "batey") return; started = true;
      var uid = profHash();
      if (uid && S.view === "feed") { S.stack = [{ view: "feed" }]; S.view = "profile"; S.prof = null; return run(loadProfile(uid)); }
      if (S.view === "feed" && S.fTab !== "mine") run(S.fTab === "news" ? loadNews() : loadFeed());
    }
    // Al volver a la pestaña, la dirección dice otra vez qué perfil está abierto
    if (root.MutationObserver) new MutationObserver(syncHash).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
    root.addEventListener("hashchange", function () { if (root.location.hash === MINE_HASH && !onMine()) showMine(); });
    root.addEventListener("hashchange", function () { var uid = profHash(); if (uid && !(S.view === "profile" && S.prof && S.prof.id === uid)) { started = true; openProfile(uid); } });
    if (root.MutationObserver) new MutationObserver(maybeStart).observe(doc.body, { attributes: true, attributeFilter: ["data-tab"] });
    maybeStart();
  }
  return {
    S: S, mount: mount, act: act, showMine: showMine, start: function () { if (mineStart) mineStart(); },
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
    openProfile: function (uid) { var A = root.BateyAuth, u = A && A.user ? A.user() : null; if (u && u.id === uid) { main.showMine(); return Promise.resolve(); } return main.openProfile(uid); },
    // Desde el visor de PDF: guardar un pasaje en el taller, o dejarlo listo para citarlo en una conversación de esa ley
    save: main.save,
    cite: main.cite,
    _state: main.S, _mine: mine.S
  };
  function boot() { var n = doc.getElementById("batey"), m = doc.getElementById("miPerfil"); if (n) main.mount(n); if (m) mine.mount(m); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
