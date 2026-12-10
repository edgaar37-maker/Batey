  // ----- Empleados de cada entidad: dato extraído de los informes (recetas de extracción) -----
  // Datos: scripts/extraer_datos.py → tabla extracted_values (solo los publicados) o data/fuentes/datos-extraidos.json.
  // Se muestra el más reciente (o el de data.js si es más nuevo); cada cifra lleva su botón «Fuente»
  // que abre el informe en el repertorio en el archivo, la página o la celda exacta.
  var EMP = (function () {
    Object.assign(UI.es, { empPO: "{n} puestos ocupados ({d})", empAct: "{n} empleados activos ({d})", empRecent: "Lo más reciente", empOther: "Otras cifras con fuente",
      empHowT: "Cómo se obtiene", empHowTabla: "Leído directo de la hoja de cálculo oficial ({l}).", empHowClaude: "Leído del PDF oficial (página {p}) y comprobado: el número está impreso en esa página.", empRev: "Revisado a mano.", empPress: "Según la prensa", empSrc: "Fuente", empSrcP: "Ver en el informe oficial (página {p})", empSrcT: "Ver en el informe oficial: {l}", empSrcZ: "Ver la celda en la hoja oficial: {l}" });
    Object.assign(UI.en, { empPO: "{n} occupied positions ({d})", empAct: "{n} active employees ({d})", empRecent: "Most recent", empOther: "Other figures with a source",
      empHowT: "How it is obtained", empHowTabla: "Read directly from the official spreadsheet ({l}).", empHowClaude: "Read from the official PDF (page {p}) and checked: the number is printed on that page.", empRev: "Reviewed by hand.", empPress: "According to the press", empSrc: "Source", empSrcP: "View in the official report (page {p})", empSrcT: "View in the official report: {l}", empSrcZ: "View the cell in the official sheet: {l}" });
    var L = null;
    function vals(id) { return (L || []).filter(function (v) { return v.org_node === id && (v.field === "puestos_ocupados" || v.field === "empleados_activos"); })
      .sort(function (a, b) { return a.period < b.period ? 1 : a.period > b.period ? -1 : (a.field === "puestos_ocupados" ? -1 : 1); }); }
    function best(n) {
      var v = vals(n.id).filter(function (x) { return x.field === "puestos_ocupados"; })[0];
      if (v && (!n.emp || !n.emp.ym || v.period.slice(0, 7) >= n.emp.ym)) return { n: v.value_num, d: v.period, v: v };
      return n.emp ? { n: n.emp.n, d: n.emp.ym, v: null } : null;
    }
    function per(d) { return d ? fmtDate(d.length > 7 ? d.slice(0, 10) : d) : ""; }
    // ⓘ: abre el informe en el repertorio en el archivo, la página o la celda exacta de donde sale la cifra
    // Si la cifra sale de una hoja dentro de un ZIP, el ⓘ abre esa hoja con la celda marcada (ZIPV)
    function zipAt(v) {
      var sf = v.source_files, m = sf && sf.storage_path && /\.zip$/i.test(sf.storage_path) && /^(.+?), hoja «(.+?)», columna (\S+), fila (.+)$/.exec(v.locator || "");
      if (!m || !window.BateySupabase) return null;
      return { url: BateySupabase.config.docs + "/" + sf.storage_path.split("/").map(encodeURIComponent).join("/"), sha: sf.sha256, prod: v.product_id, ruta: sf.storage_path, name: m[1],
        title: (v.extraction_recipes && v.extraction_recipes.title) || m[1], original: v.original_url, zipFile: sf.file_name || sf.storage_path.split("/").pop(), fb: { t: v.locator, f: v.period }, at: { sheet: m[2], col: m[3], row: m[4] } };
    }
    function srcBtn(v) { var z = zipAt(v); if (z) return srcI({ zip: z }, tt("empSrcZ", { l: v.locator })); return srcIa('data-fuo="' + esc(v.product_id) + '"' + (v.page ? ' data-fup="' + v.page + '"' : '') + (v.locator ? ' data-fut="' + esc(v.locator) + '"' : '') + ' data-fuf="' + esc(v.period) + '"' + (v.original_url ? ' data-fuu="' + esc(v.original_url) + '"' : ''), v.page ? tt("empSrcP", { p: v.page }) : tt("empSrcT", { l: v.locator || "" })); }
    function line(v) {
      var t = tt(v.field === "empleados_activos" ? "empAct" : "empPO", { n: fmtN(v.value_num), d: per(v.period) });
      var how = v.method === "claude" ? tt("empHowClaude", { p: v.page }) : tt("empHowTabla", { l: v.locator || "" });
      var rec = v.extraction_recipes || {};
      return '<li><b>' + esc(t) + '</b> ' + srcBtn(v) + '<small>' + esc(rec.title || "") + '. ' + esc(how) + (v.reviewed ? ' ' + esc(tt("empRev")) : '') + '</small>' + (v.note ? '<small class="fu-warn">' + esc(v.note) + '</small>' : '') + '</li>';
    }
    function has(n) { return !!best(n); }
    function big(n) {
      var b = best(n);
      var grp = !b && n.emp_grp ? tt("orgEmpGrp", { w: lang === "es" ? n.emp_grp.es : n.emp_grp.en, n: fmtN(n.emp_grp.n) }) : tt("ocvEmpS");
      return '<div data-empb="' + esc(n.id) + '"><span>' + esc(tt("orgEmpH")) + '</span><b>' + (b ? fmtN(b.n) + (b.v ? srcBtn(b.v) : '') : '—') + '</b><small>' + (b ? esc(per(b.d)) + (b.v ? '' : ' · ' + esc(tt("empPress"))) : esc(grp)) + '</small></div>';
    }
    function block(n) {
      var b = best(n), V = vals(n.id), s = '<div data-empp="' + esc(n.id) + '">';
      if (!b && !n.emp_grp) return s + '</div>';
      s += '<h3>' + esc(tt("orgEmpH")) + '</h3>';
      if (!b) s += '<p>' + esc(tt("orgEmpGrp", { w: lang === "es" ? n.emp_grp.es : n.emp_grp.en, n: fmtN(n.emp_grp.n) })) + '</p>';
      if (b && b.v) s += '<ul class="emp-l">' + line(b.v) + '</ul>';
      else if (b) s += '<p><b>' + esc(tt("orgEmpN", { n: fmtN(b.n) })) + '</b> <small class="note">' + esc(tt("empPress")) + '</small></p>';
      var rest = V.filter(function (v) { return !b || v !== b.v; });
      if (rest.length) s += '<p class="note">' + esc(tt("empOther")) + '</p><ul class="emp-l">' + rest.map(line).join("") + '</ul>';
      return s + '</div>';
    }
    function refresh() {
      Array.prototype.forEach.call(document.querySelectorAll("[data-empb]"), function (e) { var n = orgNodes()[e.dataset.empb]; if (n) e.outerHTML = big(n); });
      Array.prototype.forEach.call(document.querySelectorAll("[data-empp]"), function (e) { var n = orgNodes()[e.dataset.empp]; if (n) e.outerHTML = block(n); });
    }
    if (window.BateySupabase && BateySupabase.datos) BateySupabase.datos().then(function (r) { L = r; refresh(); }, function () {});
    return { has: has, big: big, block: block, refresh: refresh };
  })();
