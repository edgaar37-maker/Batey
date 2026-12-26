  // Botón de la conversación de una ley u orden en El Batey (escogido por el dueño, 26 dic. 2026): el globo de comentario
  // sale siempre; al lado, cuántos comentarios visibles hay en los temas que la citan, y sin comentarios no dice 0.
  // TALK.btn("law" | "order", id) da el botón; los números se piden una vez y se renuevan al salir de El Batey.
  var TALK = (function () {
    Object.assign(UI.es, { talkOne: "Conversaciones en El Batey: 1 comentario", talkN: "Conversaciones en El Batey: {n} comentarios" });
    Object.assign(UI.en, { talkOne: "Conversations in El Batey: 1 comment", talkN: "Conversations in El Batey: {n} comments" });
    var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';
    var PAGE = 1000, counts = {}, asked = false;
    function label(n) { return n ? tt(n === 1 ? "talkOne" : "talkN", { n: fmtN(n) }) : tt("lawsTalk"); }
    function inner(n) { return ICON + (n ? '<span class="talkn">' + fmtN(n) + '</span>' : ''); }
    function btn(kind, id) {
      if (!window.BateyConversaciones) return "";
      if (!asked) load();
      var n = counts[kind + id] || 0, l = esc(label(n));
      return '<button type="button" class="btn sm talk" data-bt' + kind + '="' + id + '" aria-label="' + l + '" title="' + l + '">' + inner(n) + '</button>';
    }
    function rows(path, from) {
      var C = window.BateySupabase && BateySupabase.config; if (!C) return Promise.reject(new Error("sin configuración"));
      return fetch(C.url + "/rest/v1/" + path + "&limit=" + PAGE + "&offset=" + (from || 0), { headers: { apikey: C.key, Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("Supabase " + r.status); return r.json(); })
        .then(function (a) { return a.length < PAGE ? a : rows(path, (from || 0) + PAGE).then(function (b) { return a.concat(b); }); });
    }
    function load() {
      asked = true;
      Promise.all([
        rows("topic_feed?select=id,comments&status=eq.visible&comments=gt.0&order=id"),
        rows("topic_links?select=topic_id,measure_id,order_id&kind=in.(law,order)&order=id")
      ]).then(function (r) {
        var by = {}, c = {};
        r[0].forEach(function (x) { by[x.id] = x.comments; });
        r[1].forEach(function (l) { var k = l.measure_id ? "law" + l.measure_id : "order" + l.order_id; if (by[l.topic_id]) c[k] = (c[k] || 0) + by[l.topic_id]; });
        counts = c; paint();
      }, function () {}); // sin el número, el globo sigue abriendo la conversación
    }
    // Pone al día los botones que ya están en la página
    function paint() {
      document.querySelectorAll(".btn.talk").forEach(function (b) {
        var n = counts[b.dataset.btlaw ? "law" + b.dataset.btlaw : "order" + b.dataset.btorder] || 0, l = label(n);
        b.innerHTML = inner(n); b.setAttribute("aria-label", l); b.title = l;
      });
    }
    return { btn: btn, refresh: function () { if (asked) load(); } };
  })();
