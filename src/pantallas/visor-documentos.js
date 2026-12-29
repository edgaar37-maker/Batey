  // Documentos oficiales (PDF) de una medida: ver dentro de la página y descargar
  var DOCV = [];
  function docSize(b) { return b >= 1048576 ? (b / 1048576).toLocaleString(lang === "es" ? "es-PR" : "en-US", { maximumFractionDigits: 1 }) + " MB" : Math.max(1, Math.round(b / 1024)).toLocaleString(lang === "es" ? "es-PR" : "en-US") + " KB"; }
  function docDl(d) { return d.blob ? d.url : d.url + "?download=" + encodeURIComponent(d.file); }
  function docsHtml(v) {
    if (!v.docs || !v.docs.length) return "";
    var es = lang === "es";
    return '<h4>' + esc(tt("docsH", { n: v.docs.length })) + '</h4><ul class="docl">' + v.docs.map(function (d) {
      var k = DOCV.push(d) - 1;
      return '<li><div><b>' + esc(es ? d.title_es : d.title_en) + '</b><small>' + esc(fmtDate(d.date)) + ' · PDF · ' + esc(docSize(d.bytes)) + '</small></div><span class="docb"><button type="button" class="btn sm" data-docv="' + k + '">' + esc(tt("docView")) + '</button></span></li>';
    }).join("") + '</ul><p class="note">' + esc(tt("docNote")) + '</p>';
  }
  // En «Fuentes» el documento va dentro de la página, debajo de su fila (.docv.in; FUE.host()): puede haber varios abiertos
  function docHost() { return typeof FUE !== "undefined" && FUE && FUE.host ? FUE.host() : null; }
  function docIsIn(o) { return !!o && o.classList.contains("in"); }
  function docGlide(o) { var b = matchMedia("(prefers-reduced-motion: reduce)").matches; window.scrollTo({ top: Math.max(0, o.getBoundingClientRect().top + window.scrollY - 80), behavior: b ? "auto" : "smooth" }); }
  function docClose() { var o = document.querySelector(".docv:not(.govx):not(.in)"); if (o) o.remove(); document.removeEventListener("keydown", docKey, true); document.removeEventListener("selectionchange", selChange); DOCSEL = null; }
  function docKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); docClose(); } }
  //@incluir pantallas/visor-zip.js
  function docOpen(d, at) {
    var host = docHost();
    // Si la copia aún no está en R2, se abre el original oficial (en «Fuentes», su enlace debajo de la fila)
    if (host || d.blob) show();
    else fetch(d.url, { method: "HEAD" }).then(function (r) { if (!r.ok) throw 0; show(); }, function () { window.open(d.original, "_blank", "noopener"); })
      .catch(function () { window.open(d.original, "_blank", "noopener"); });
    function show() {
      if (!host) docClose();
      var es = lang === "es", o = document.createElement("div"), ttl = es ? d.title_es : d.title_en;
      o.className = "docv auto" + (host ? " in" : ""); o.setAttribute("role", host ? "region" : "dialog"); if (!host) o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", ttl);
      o.innerHTML = '<div class="docv-h"><div><p class="eyebrow">' + esc(tt("docEyebrow")) + '</p><h3>' + esc(ttl) + '</h3><small>' + (d.date ? esc(fmtDate(d.date)) + ' · ' : '') + esc(d.file) + ' · <span class="docv-n"></span></small></div><div class="docb"><a class="btn sm pri" href="' + esc(docDl(d)) + '" download="' + esc(d.file) + '">' + esc(tt("docDl")) + '</a>' + (d.original ? '<a class="btn sm" href="' + esc(d.original) + '" target="_blank" rel="noopener">' + esc(tt("docOrig")) + ' &#8599;</a>' : '') + (d.ficha ? '<a class="btn sm" href="' + esc(d.ficha) + '" target="_blank" rel="noopener">' + esc(tt("govFicha")) + ' &#8599;</a>' : '') + '<button type="button" class="btn sm" data-docx>' + esc(tt("hxClose")) + ' &times;</button></div></div><div class="docv-body"><div class="docv-p" tabindex="0" aria-label="' + esc(ttl) + '"><p class="docv-msg">' + esc(tt("docLoading")) + '</p></div><div class="docv-sel" role="region" aria-live="polite" hidden></div></div>';
      (host || document.body).appendChild(o);
      docHead(o);
      o.querySelector("[data-docx]").focus({ preventScroll: true });
      if (host) docGlide(o); else document.addEventListener("keydown", docKey, true);
      docRender(d, o, at);
    }
  }
  // El encabezado se esconde al bajar un poco y vuelve al subir unos 3 pasos de rueda (100–120 px cada uno), sin tener que llegar al principio.
  // Va encima del documento (no cambia su alto), así que la lectura no brinca.
  var HEAD_DOWN = 24, HEAD_UP = 250;
  function docHead(o) {
    var h = o.querySelector(".docv-h"), box = o.querySelector(".docv-p"), last = 0, run = 0, sh = 0;
    function size() { o.style.setProperty("--docv-hh", h.offsetHeight + "px"); }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(h);
    box.addEventListener("scroll", function () {
      // Sin contar el rebote de iOS más allá de los bordes
      var y = Math.max(0, Math.min(box.scrollTop, box.scrollHeight - box.clientHeight)), dy = y - last;
      last = y;
      if (y <= HEAD_DOWN) { run = 0; o.classList.remove("up"); return; }
      // Una página recién dibujada cambió de alto y el navegador ajustó la posición: no es un gesto
      if (box.scrollHeight !== sh) { sh = box.scrollHeight; return; }
      if (!dy) return;
      run = (run > 0) === (dy > 0) ? run + dy : dy;
      if (run > HEAD_DOWN) o.classList.add("up");
      else if (run < -HEAD_UP) o.classList.remove("up");
    }, { passive: true });
    // Con el teclado (Tab) nunca se enfoca un botón escondido
    h.addEventListener("focusin", function () { run = 0; o.classList.remove("up"); });
    // Salto a un pasaje citado: queda debajo del encabezado, que sigue a la vista
    o._jump = function (y) { box.scrollTop = Math.max(0, y - h.offsetHeight); last = box.scrollTop; run = 0; sh = box.scrollHeight; };
  }
  // Dibuja el PDF con PDF.js (vendor/pdfjs): funciona igual en Safari, Chrome de Android y la app.
  var PDFJS = null;
  function pdfjs() {
    if (PDFJS) return PDFJS;
    PDFJS = new Promise(function (ok, ko) {
      var sc = document.createElement("script"); sc.src = "vendor/pdfjs/pdf.min.js";
      sc.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js"; ok(window.pdfjsLib); };
      sc.onerror = function () { PDFJS = null; ko(new Error("pdf.js")); };
      document.head.appendChild(sc);
    });
    return PDFJS;
  }
  // OCR de cada ley (scripts/ocr_leyes.py): data/ocr/<ruta del PDF>.json. Si no existe, no hay capa de texto.
  var OCRC = {};
  function ocrOf(d) {
    if (!d.path) return Promise.resolve(null);
    if (!OCRC[d.path]) OCRC[d.path] = fetch("data/ocr/" + d.path.replace(/\.pdf$/, ".json")).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return OCRC[d.path];
  }
  // Selección sin saltos (como la capa de texto de PDF.js): al seleccionar, un relleno invisible
  // cubre los huecos de la página y se mueve junto al extremo que se arrastra, de modo que un
  // hueco cuenta como «aquí» y no como el principio de la página.
  var TLS = new Map(), tlOn = false;
  function tlReset(tl, end) { tl.appendChild(end); tl.classList.remove("selecting"); }
  function tlWatch(tl, end) {
    TLS.forEach(function (e, t) { if (!t.isConnected) TLS.delete(t); });
    TLS.set(tl, end);
    tl.addEventListener("mousedown", function () { tl.classList.add("selecting"); });
    tl.addEventListener("touchstart", function () { tl.classList.add("selecting"); }, { passive: true });
    if (tlOn) return; tlOn = true;
    var down = false, prev = null, ff = /firefox/i.test(navigator.userAgent);
    var all = function () { TLS.forEach(function (e, t) { tlReset(t, e); }); prev = null; };
    document.addEventListener("pointerdown", function () { down = true; });
    document.addEventListener("pointerup", function () { down = false; if (!TLS.size) return; var s = document.getSelection(); if (!s || s.isCollapsed) all(); });
    document.addEventListener("keyup", function () { if (!down) all(); });
    window.addEventListener("blur", all);
    document.addEventListener("selectionchange", function () {
      if (!TLS.size) return;
      var s = document.getSelection();
      if (!s || !s.rangeCount || s.isCollapsed) { if (!down) all(); return; }
      var r = s.getRangeAt(0);
      TLS.forEach(function (e, t) { if (t.isConnected && r.intersectsNode(t)) t.classList.add("selecting"); else if (!down) tlReset(t, e); });
      if (ff) return; // Firefox ya maneja bien los huecos
      // ¿Qué extremo se movió? El relleno se coloca justo al lado de ese extremo.
      var moveStart = prev && (r.compareBoundaryPoints(Range.END_TO_END, prev) === 0 || r.compareBoundaryPoints(Range.START_TO_END, prev) === 0);
      var a = moveStart ? r.startContainer : r.endContainer;
      if (a.nodeType === 3) a = a.parentNode;
      var tl = a && a.parentElement && a.parentElement.closest(".docv-tl"), e = tl && TLS.get(tl);
      if (e && a !== e && a.parentElement === tl) tl.insertBefore(e, moveStart ? a : a.nextSibling);
      prev = r.cloneRange();
    });
  }
  function textLayer(box, pg) {
    var H = box.clientHeight, W = box.clientWidth, spans = [], frag = document.createDocumentFragment();
    (pg.l || []).forEach(function (L) {
      var words = L[4].split(" "), wb = L[5] || [], fs = Math.max(4, L[3] / 10000 * H * 0.86);
      words.forEach(function (w, k) {
        var x = wb[2 * k] != null ? wb[2 * k] : L[0], ww = wb[2 * k + 1] != null ? wb[2 * k + 1] : L[2], sp = document.createElement("span");
        sp.textContent = w + (k < words.length - 1 ? " " : "\n");
        sp.style.left = (x / 100) + "%"; sp.style.top = (L[1] / 100) + "%"; sp.style.fontSize = fs + "px"; sp.style.height = (L[3] / 100) + "%";
        sp._w = (ww / 10000 * W) * (k < words.length - 1 ? 1 + 0.3 / Math.max(1, w.length) : 1);
        frag.appendChild(sp); spans.push(sp);
      });
    });
    var end = document.createElement("div"); end.className = "docv-end"; frag.appendChild(end);
    box.appendChild(frag); tlWatch(box, end);
    var ws = spans.map(function (sp) { return sp.getBoundingClientRect().width; });
    spans.forEach(function (sp, k) { if (ws[k] > 0) sp.style.transform = "scaleX(" + (sp._w / ws[k]).toFixed(3) + ")"; });
  }
  function docRender(d, o, at) {
    var box = o.querySelector(".docv-p");
    Promise.all([pdfjs().then(function (lib) { return lib.getDocument({ url: d.url }).promise; }), ocrOf(d)]).then(function (res) {
      var pdf = res[0], ocr = res[1];
      if (!o.isConnected) return;
      if (ocr && (ocr.sha256 && d.sha256 && ocr.sha256 !== d.sha256)) ocr = null;
      o.querySelector(".docv-n").textContent = tt("docPages", { n: pdf.numPages.toLocaleString(lang === "es" ? "es-PR" : "en-US") }) + (ocr ? " · " + tt("docSelHint") : "");
      box.innerHTML = "";
      var W = Math.min(box.clientWidth - 24, 960), dpr = Math.min(window.devicePixelRatio || 1, 2), slots = [];
      for (var i = 1; i <= pdf.numPages; i++) {
        var w = document.createElement("div"); w.className = "docv-pg"; w.dataset.p = i; w.style.width = W + "px"; w.style.height = Math.round(W * 1.294) + "px";
        var c = document.createElement("canvas"); w.appendChild(c); box.appendChild(w); slots.push(w);
      }
      function draw(w) {
        if (w.dataset.done) return; w.dataset.done = 1;
        var c = w.querySelector("canvas");
        pdf.getPage(+w.dataset.p).then(function (pg) {
          var v1 = pg.getViewport({ scale: 1 }), sc = W / v1.width, vp = pg.getViewport({ scale: sc * dpr });
          c.width = vp.width; c.height = vp.height; w.style.height = Math.round(v1.height * sc) + "px";
          var P = ocr && ocr.paginas && ocr.paginas[+w.dataset.p - 1];
          if (P) { var tl = document.createElement("div"); tl.className = "docv-tl"; w.appendChild(tl); textLayer(tl, P); }
          return pg.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
        });
      }
      if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { draw(e.target); io.unobserve(e.target); } }); }, { root: box, rootMargin: "600px 0px" }); slots.forEach(function (w) { io.observe(w); }); }
      else slots.forEach(draw);
      // Abrir en un pasaje citado: ir a su página y marcarlo
      if (at && at.page && slots[at.page - 1]) {
        var tw = slots[at.page - 1]; draw(tw);
        [[at.row, "docv-hl row"], [at.box, "docv-hl"]].forEach(function (x) { var b = x[0]; if (!b) return; var hl = document.createElement("div"); hl.className = x[1]; hl.style.cssText = "left:" + b[0] / 100 + "%;top:" + b[1] / 100 + "%;width:" + b[2] / 100 + "%;height:" + b[3] / 100 + "%"; tw.appendChild(hl); });
        setTimeout(function () { var y = tw.offsetTop + (at.box ? at.box[1] / 10000 * tw.offsetHeight : 0) - 80; o._jump(y); }, 60);
      }
      if (ocr) { DOCSEL = { d: d, o: o }; if (docIsIn(o)) { var me = DOCSEL; o.addEventListener("pointerdown", function () { DOCSEL = me; }, true); } document.addEventListener("selectionchange", selChange); }
    }).catch(function () {
      if (!o.isConnected) return;
      box.innerHTML = '<p class="docv-msg">' + esc(tt("docFail")) + ' <a href="' + esc(d.original) + '" target="_blank" rel="noopener">' + esc(tt("docOrig")) + ' &#8599;</a></p>';
    });
  }
  // Selección de un pasaje: largo, página y recuadro; «Citar en El Batey» o «Copiar»
  var DOCSEL = null, selT = 0, QMAX = 300;
  function selChange() { clearTimeout(selT); selT = setTimeout(selShow, 120); }
  function selRead() {
    var S = DOCSEL, sel = window.getSelection(); if (!S || !sel || sel.isCollapsed || !sel.rangeCount) return null;
    var r = sel.getRangeAt(0), el = function (n) { return n && (n.nodeType === 1 ? n : n.parentNode); };
    var a = el(r.startContainer), b = el(r.endContainer), pa = a && a.closest(".docv-pg"), pb = b && b.closest(".docv-pg");
    if (!pa || !S.o.contains(pa)) return null;
    var text = sel.toString().replace(/\s+/g, " ").trim(); if (!text) return null;
    if (pa !== pb) return { text: text, multi: true };
    var P = pa.getBoundingClientRect(), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    var add = function (q) {
      if (!q.width || q.bottom < P.top || q.top > P.bottom) return;
      x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom);
    };
    // Palabras completas: el recuadro cubre cada palabra tocada por la selección, aunque se haya marcado a medias
    var words = Array.prototype.filter.call(pa.querySelectorAll(".docv-tl span"), function (sp) { return r.intersectsNode(sp); });
    if (words.length) {
      words.forEach(function (sp) { add(sp.getBoundingClientRect()); });
      text = words.map(function (sp) { return sp.textContent; }).join("").replace(/\s+/g, " ").trim();
    }
    else Array.prototype.forEach.call(r.getClientRects(), add);
    if (x1 < x0) return null;
    var px = 0.006, py = 0.002, nx = function (v) { return Math.round(Math.min(1, Math.max(0, v)) * 10000); };
    var bx = nx((x0 - P.left) / P.width - px), by = nx((y0 - P.top) / P.height - py), ex = nx((x1 - P.left) / P.width + px), ey = nx((y1 - P.top) / P.height + py);
    return { text: text, page: +pa.dataset.p, box: [bx, by, Math.max(1, ex - bx), Math.max(1, ey - by)] };
  }
  function selShow() {
    var S = DOCSEL; if (!S) return;
    var bar = S.o.querySelector(".docv-sel"), q = selRead();
    if (!q) { bar.hidden = true; return; }
    var n = q.text.length, nf = function (v) { return v.toLocaleString(lang === "es" ? "es-PR" : "en-US"); };
    var msg = q.multi ? tt("docSelPage") : n > QMAX ? tt("docSelLong", { n: nf(n), m: QMAX }) : q.box[3] > 3000 ? tt("docSelTall") : tt("docSelCount", { n: nf(n), m: QMAX, p: q.page });
    var ok = !q.multi && n <= QMAX && n >= 3 && q.box[3] <= 3000, canCite = ok && S.d.measure && S.d.path && window.BateyConversaciones && window.BateyConversaciones.cite;
    S.q = q;
    var canSave = ok && S.d.path && window.BateyConversaciones && window.BateyConversaciones.save;
    bar.innerHTML = '<div class="row">' + (S.d.measure ? '<button type="button" class="go" data-docq' + (canCite ? '' : ' disabled') + '>' + esc(tt("docCite")) + '</button>' : '') + '<button type="button" data-doccp>' + esc(S.copied ? tt("docCopied") : tt("docCopy")) + '</button></div>' +
      (S.d.path ? '<div class="row"><button type="button" data-docsv' + (canSave && !S.saving ? '' : ' disabled') + '>' + esc(S.saved ? tt("docSaved") : S.saveErr ? S.saveErr : tt("docSave")) + '</button></div>' : '') + '<small>' + esc(msg) + '</small><div class="bar"><i' + (n > QMAX ? ' class="over"' : '') + ' style="width:' + Math.min(100, n / QMAX * 100) + '%"></i></div>';
    bar.hidden = false; S.copied = false; S.saved = false; S.saveErr = null;
  }
  function docCite() {
    var S = DOCSEL; if (!S || !S.q || !S.q.box) return;
    var d = S.d, q = { path: d.path, page: S.q.page, box: S.q.box, text: S.q.text, measure: d.measure, doc: d };
    window.getSelection().removeAllRanges(); docClose(); if (typeof GOVF !== "undefined") GOVF.close(false);
    setTab("batey"); window.BateyConversaciones.cite(q);
  }
  function docSave() {
    var S = DOCSEL; if (!S || !S.q || !S.q.box || S.saving) return;
    var q = { path: S.d.path, page: S.q.page, box: S.q.box, text: S.q.text };
    S.saving = true; selShow();
    window.BateyConversaciones.save(q).then(function () { S.saving = false; selShow(); S.saved = true; refresh(); }, function (e) { S.saving = false; selShow(); S.saveErr = String((e && e.message) || e).slice(0, 120); refresh(); });
    function refresh() { var b = S.o.querySelector("[data-docsv]"); if (b) b.textContent = S.saved ? tt("docSaved") : S.saveErr; }
  }
  function docCopy() {
    var S = DOCSEL; if (!S || !S.q) return;
    var d = S.d, ref = (lang === "es" ? d.title_es : d.title_en) + (S.q.page ? ", " + tt("docPg", { p: S.q.page }) : "");
    var txt = "«" + S.q.text + "» (" + ref + ", " + tt("docOcrNote") + ")";
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { S.copied = true; selShow(); });
  }
  // Recorte de un pasaje citado, dibujado desde el PDF oficial (para las citas en El Batey)
  var PDFC = {};
  // Recorte de una cita a su tamaño natural (como se lee la página), nunca ampliado más allá
  // del ancho disponible, y dibujado a alta resolución para que se vea nítido.
  function docCrop(url, page, b0, canvas, maxW) {
    if (!PDFC[url]) PDFC[url] = pdfjs().then(function (lib) { return lib.getDocument({ url: url }).promise; });
    var px = 60, b = [Math.max(0, b0[0] - px), b0[1], 0, b0[3]];
    b[2] = Math.min(10000, b0[0] + b0[2] + px) - b[0];
    return PDFC[url].then(function (pdf) { return pdf.getPage(page); }).then(function (pg) {
      var v1 = pg.getViewport({ scale: 1 }), dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 3)), bw = b[2] / 10000 * v1.width;
      var cssW = Math.min(maxW, Math.round(bw * 1.15)), sc = cssW / bw * dpr;
      var vp = pg.getViewport({ scale: sc }), X = b[0] / 10000 * vp.width, Y = b[1] / 10000 * vp.height;
      canvas.width = Math.round(b[2] / 10000 * vp.width); canvas.height = Math.round(b[3] / 10000 * vp.height);
      canvas.style.width = cssW + "px"; canvas.style.height = "auto";
      return pg.render({ canvasContext: canvas.getContext("2d"), viewport: vp, transform: [1, 0, 0, 1, -X, -Y] }).promise;
    });
  }
  window.BorinquenDocs = { open: docOpen, crop: docCrop };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-docv]");
    if (b) { e.preventDefault(); e.stopPropagation(); docOpen(DOCV[+b.dataset.docv]); return; }
    var dx = e.target.closest && e.target.closest("[data-docx]");
    if (dx) { var dv = dx.closest(".docv"); if (docIsIn(dv)) FUE.docEnd(dv); else docClose(); }
    if (e.target.closest && e.target.closest("[data-docq]")) { e.preventDefault(); docCite(); }
    if (e.target.closest && e.target.closest("[data-doccp]")) { e.preventDefault(); docCopy(); }
    if (e.target.closest && e.target.closest("[data-docsv]")) { e.preventDefault(); docSave(); }
  }, true);
