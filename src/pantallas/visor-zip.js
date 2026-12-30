  // ----- Archivos dentro de un ZIP del repertorio (Instituto de Estadísticas) -----
  // Índice: scripts/zip_miembros.py → data/fuentes/zip/<producto>.json (nombre, bytes y huella de cada archivo).
  // No hay copia aparte de cada archivo: se baja la copia exacta del ZIP en R2, se comprueba su huella,
  // se saca el archivo con fflate (vendor/fflate) y se comprueba la huella del archivo. Un PDF se abre en
  // el visor (docOpen); una hoja de cálculo (.xlsx/.csv) en la tabla de abajo, con la celda citada marcada.
  var ZIPV = (function () {
    Object.assign(UI.es, { zvH: "Contenido del ZIP ({n} archivos)", zvLoading: "Abriendo el ZIP…", zvNoIdx: "El contenido de este ZIP aún no está en el índice.", zvFail: "No se pudo abrir el archivo.", zvBad: "La huella no coincide con la del índice: no se muestra.",
      zvSheet: "Hoja", zvCell: "Columna {c}, fila {r}", zvPart: "Se muestran las filas {a} a {b} de {n} y las columnas cercanas al dato. Descargue el archivo para verlo completo.", zvAll: "Filas {a} a {b} de {n}.", zvFrom: "Dentro de {z}", zvDl: "Descargar", zvNoCell: "No se encontró la celda citada en esta hoja." });
    Object.assign(UI.en, { zvH: "ZIP contents ({n} files)", zvLoading: "Opening the ZIP…", zvNoIdx: "The contents of this ZIP are not indexed yet.", zvFail: "The file could not be opened.", zvBad: "The fingerprint does not match the index: not shown.",
      zvSheet: "Sheet", zvCell: "Column {c}, row {r}", zvPart: "Showing rows {a} to {b} of {n} and the columns near the figure. Download the file to see all of it.", zvAll: "Rows {a} to {b} of {n}.", zvFrom: "Inside {z}", zvDl: "Download", zvNoCell: "The cited cell was not found in this sheet." });
    var IDX = {}, ZC = { url: null, p: null };
    function idx(prod) { return IDX[prod] || (IDX[prod] = fetch("data/fuentes/zip/" + encodeURIComponent(prod) + ".json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })); }
    function members(prod, ruta) { return idx(prod).then(function (j) { return j && j.zips && j.zips[ruta] ? j.zips[ruta].miembros : null; }); }
    function lib() {
      if (window.fflate) return Promise.resolve(window.fflate);
      return new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = "vendor/fflate/fflate.min.js"; s.onload = function () { ok(window.fflate); }; s.onerror = ko; document.head.appendChild(s); });
    }
    function hex(buf) { return crypto.subtle.digest("SHA-256", buf).then(function (h) { return Array.prototype.map.call(new Uint8Array(h), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }); }
    function zipBytes(url, sha) {
      if (ZC.url === url) return ZC.p;
      ZC.url = url;
      ZC.p = fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
        .then(function (b) { return !sha ? b : hex(b).then(function (h) { if (h !== sha) throw new Error("huella"); return b; }); })
        .catch(function (e) { ZC.url = null; throw e; });
      return ZC.p;
    }
    // m: {url (copia del ZIP en R2), sha (del ZIP), name (archivo de adentro), h (su huella), title, original, at: {sheet, col, row}}
    function extract(m) {
      // Con la ubicación del índice (o, c, m) se pide a R2 solo ese tramo; si no hay 206, el ZIP entero
      if (m.z && m.z.o != null && (m.z.m === 0 || m.z.m === 8)) {
        return Promise.all([lib(), fetch(m.url, { headers: { Range: "bytes=" + m.z.o + "-" + (m.z.o + m.z.c - 1) } })]).then(function (r) {
          if (r[1].status !== 206) throw new Error("sin-range");
          return r[1].arrayBuffer().then(function (b) {
            if (b.byteLength !== m.z.c) throw new Error("sin-range");
            var out = m.z.m === 8 ? r[0].inflateSync(new Uint8Array(b)) : new Uint8Array(b);
            return hex(out).then(function (h) { if (m.h && h !== m.h) throw new Error("huella"); return out; });
          });
        }).catch(function (e) { if (e && e.message === "huella") throw e; return whole(m); });
      }
      return whole(m);
    }
    function whole(m) {
      return Promise.all([lib(), zipBytes(m.url, m.sha)]).then(function (r) {
        var out = r[0].unzipSync(new Uint8Array(r[1]), { filter: function (f) { return f.name === m.name; } })[m.name];
        if (!out) throw new Error("no está");
        return m.h ? hex(out).then(function (h) { if (h !== m.h) throw new Error("huella"); return out; }) : out;
      });
    }
    function busy(on) {
      var b = document.getElementById("zvbusy");
      if (!on) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement("div"); b.id = "zvbusy"; b.className = "zvbusy"; b.setAttribute("role", "status"); document.body.appendChild(b); }
      b.textContent = tt("zvLoading");
    }
    // Si la copia del ZIP no se pudo leer (p. ej. aún no está en R2), se abre la ficha del informe en el
    // repertorio, resaltando el archivo de esa fecha; una huella distinta nunca se esconde así.
    function fail(m, e) {
      if (!(e && e.message === "huella") && m.prod && typeof FUE !== "undefined" && FUE && FUE.open) { busy(false); if (window.console) console.warn("ZIP", m.name, e); FUE.open(m.prod, null, false, m.fb || null, null, { url: m.original || null }); return; }
      busy(false); var msg = e && e.message === "huella" ? tt("zvBad") : tt("zvFail"); if (window.console) console.warn("ZIP", m.name, e); toast(msg); }
    function toast(t) { var b = document.createElement("div"); b.className = "zvbusy"; b.setAttribute("role", "alert"); b.textContent = t; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 4000); }
    function open(m) {
      busy(true);
      // Huella del archivo de adentro: del índice, si quien llama no la trae
      var pre = m.h || !m.prod ? Promise.resolve() : members(m.prod, m.ruta).then(function (ms) { var x = (ms || []).filter(function (y) { return y.n === m.name; })[0]; if (x) { m.h = x.h; m.z = x; } });
      pre.then(function () { return extract(m); }).then(function (bytes) {
        busy(false);
        var ext = (m.name.split(".").pop() || "").toLowerCase(), file = m.name.split("/").pop();
        if (ext === "pdf") {
          var u = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
          docOpen({ url: u, blob: true, original: m.original, title_es: m.title, title_en: m.title, date: "", file: file, sha256: m.h }, m.at && m.at.page ? { page: m.at.page } : null);
        } else if (ext === "xlsx" || ext === "xlsm" || ext === "csv") {
          return lib().then(function (F) { sheetView(m, ext === "csv" ? { csv: csvRows(new TextDecoder("utf-8").decode(bytes)) } : xlsx(F, bytes), bytes); });
        } else save(bytes, file);
      }).catch(function (e) { fail(m, e); });
    }
    function save(bytes, file) {
      var a = document.createElement("a"), u = URL.createObjectURL(new Blob([bytes])); a.href = u; a.download = file; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }
    // Lector de .xlsx (como leer_xlsx de scripts/extraer_datos.py): {hoja: [[valor…]…]}
    function xlsx(F, bytes) {
      var z = F.unzipSync(bytes), td = new TextDecoder("utf-8"), dp = new DOMParser();
      function xml(p) { return z[p] ? dp.parseFromString(td.decode(z[p]), "application/xml") : null; }
      function txt(n) { return Array.prototype.map.call(n.getElementsByTagName("t"), function (t) { return t.textContent; }).join(""); }
      var ss = [], sx = xml("xl/sharedStrings.xml");
      if (sx) Array.prototype.forEach.call(sx.getElementsByTagName("si"), function (si) { ss.push(txt(si)); });
      var rid = {}, rx = xml("xl/_rels/workbook.xml.rels");
      Array.prototype.forEach.call(rx.getElementsByTagName("Relationship"), function (r) { rid[r.getAttribute("Id")] = r.getAttribute("Target"); });
      var out = {}, wb = xml("xl/workbook.xml");
      Array.prototype.forEach.call(wb.getElementsByTagName("sheet"), function (s) {
        var t = (rid[s.getAttribute("r:id")] || "").replace(/^\//, ""); t = /^xl\//.test(t) ? t : "xl/" + t;
        var sh = xml(t); if (!sh) return;
        var rows = [];
        Array.prototype.forEach.call(sh.getElementsByTagName("row"), function (row) {
          var cells = [];
          Array.prototype.forEach.call(row.getElementsByTagName("c"), function (c) {
            var ref = /^([A-Z]+)/.exec(c.getAttribute("r") || ""), tp = c.getAttribute("t") || "", v = c.getElementsByTagName("v")[0], val;
            if (tp === "inlineStr") val = txt(c); else if (!v) return; else if (tp === "s") val = ss[+v.textContent]; else if (tp === "str" || tp === "e") val = v.textContent;
            else { var f = parseFloat(v.textContent); val = isNaN(f) ? v.textContent : f; }
            var col = 0; if (ref) for (var i = 0; i < ref[1].length; i++) col = col * 26 + ref[1].charCodeAt(i) - 64;
            cells[col - 1] = val;
          });
          rows.push(cells);
        });
        out[s.getAttribute("name")] = rows;
      });
      return out;
    }
    function csvRows(t) {
      var rows = [], row = [], cur = "", q = false;
      for (var i = 0; i < t.length; i++) {
        var ch = t[i];
        if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
        else if (ch === '"') q = true; else if (ch === ",") { row.push(cur); cur = ""; } else if (ch === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; } else cur += ch;
      }
      if (cur || row.length) { row.push(cur); rows.push(row); }
      return rows;
    }
    // Fecha de Excel (número de serie) → «2026-08-01»
    function per(v) { if (typeof v === "number" && v > 20000 && v < 80000) { var d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return d.toISOString().slice(0, 10); } return String(v == null ? "" : v); }
    function colName(i) { var s = ""; i++; while (i > 0) { var r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
    function sheetView(m, H, bytes) {
      var names = Object.keys(H), at = m.at || {}, cur = names.filter(function (n) { return n.trim() === String(at.sheet || "").trim(); })[0] || names[0], cur0 = cur;
      docClose();
      var o = document.createElement("div"), file = m.name.split("/").pop();
      o.className = "docv zv"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", m.title);
      document.body.appendChild(o);
      document.addEventListener("keydown", docKey, true);
      function draw() {
        var R = H[cur] || [], cab = (R[0] || []).map(function (c) { return String(c == null ? "" : c).trim(); }), ci = at.col ? cab.indexOf(at.col) : -1, ri = -1;
        var want = String(at.row || "");
        if (ci >= 0 && want) for (var i = 1; i < R.length; i++) { var k0 = per((R[i] || [])[0]); if (k0 === want || (want.length >= 7 && k0.slice(0, want.length) === want)) { ri = i; break; } }
        // Hoja con títulos arriba (tablas del Apéndice Estadístico): el encabezado es la primera fila que trae esa
        // columna y, debajo, la fila es la primera con ese rótulo
        var hd = 0, sq = function (c) { return String(c == null ? "" : c).replace(/\s+/g, " ").trim(); };
        if (at.col && ri < 0 && cur === cur0) {
          for (var h1 = 0; h1 < R.length && ri < 0; h1++) {
            var c1 = (R[h1] || []).findIndex(function (c) { return sq(c) === at.col; }); if (c1 < 1) continue;
            // «encima de X»: la hoja trae las cifras una fila más arriba que su rótulo
            if (/^encima de /.test(want)) { var de = -1; for (var i2 = h1 + 1; i2 < R.length && de < 0; i2++) if (sq((R[i2] || [])[0]) === want.slice(10)) de = i2 - 1; if (de > h1 && (R[de] || [])[c1] != null) { ri = de; ci = c1; hd = h1; } break; }
            for (var i1 = h1 + 1; i1 < R.length; i1++) if (sq((R[i1] || [])[0]) === want && R[i1][c1] != null) { ri = i1; ci = c1; hd = h1; break; }
          }
        }
        var maxC = R.reduce(function (a, r) { return Math.max(a, r ? r.length : 0); }, 0), cols = [], r0 = 1, r1 = Math.min(R.length - 1, 200), part = false;
        if (ri > 0) { r0 = Math.max(hd + 1, ri - 20); r1 = Math.min(R.length - 1, ri + 20); }
        if (ci >= 0) { cols.push(0); for (var c = Math.max(1, ci - 6); c <= Math.min(maxC - 1, ci + 6); c++) cols.push(c); }
        else for (var c2 = 0; c2 < Math.min(maxC, 40); c2++) cols.push(c2);
        part = r0 > 1 || r1 < R.length - 1 || cols.length < maxC;
        var th = '<tr class="zvhd"><th class="zvn"></th>' + cols.map(function (c) { return '<th' + (c === ci ? ' class="zvhit"' : c === 0 ? ' class="zvk"' : '') + '><small>' + colName(c) + '</small>' + esc(String(R[hd] && R[hd][c] != null ? R[hd][c] : "")) + '</th>'; }).join("") + '</tr>';
        var tb = "";
        for (var r = r0; r <= r1; r++) {
          var row = R[r] || [];
          tb += '<tr' + (r === ri ? ' class="zvrow"' : '') + '><th class="zvn">' + (r + 1) + '</th>' + cols.map(function (c) {
            var v = row[c]; v = c === 0 ? per(v) : v; var s = typeof v === "number" ? v.toLocaleString(NL(), { maximumFractionDigits: 4 }) : String(v == null ? "" : v);
            return '<td' + (r === ri && c === ci ? ' class="zvhit" id="zvhit"' : c === ci ? ' class="zvcol"' : c === 0 ? ' class="zvk"' : '') + '>' + esc(s) + '</td>'; }).join("") + '</tr>';
        }
        o.innerHTML = '<div class="docv-h"><div><p class="eyebrow">' + esc(tt("docEyebrow")) + '</p><h3>' + esc(m.title) + '</h3><small>' + esc(tt("zvFrom", { z: m.zipFile || "" })) + ' · ' + esc(file) + (m.h ? ' · SHA-256 ' + esc(m.h.slice(0, 12)) : '') + '</small></div><div class="docb"><button type="button" class="btn sm pri" data-zvdl>' + esc(tt("zvDl")) + '</button>' + (m.original ? '<a class="btn sm" href="' + esc(m.original) + '" target="_blank" rel="noopener">' + esc(tt("docOrig")) + ' &#8599;</a>' : '') + '<button type="button" class="btn sm" data-docx>' + esc(tt("hxClose")) + ' &times;</button></div></div>' +
          '<div class="zv-b">' + (names.length > 1 ? '<p class="zv-tabs">' + esc(tt("zvSheet")) + ': ' + names.map(function (n) { return '<button type="button" class="btn sm' + (n === cur ? ' pri' : '') + '" data-zvs="' + esc(n) + '">' + esc(n) + '</button>'; }).join(" ") + '</p>' : '') +
          (at.col && cur === cur0 ? '<p class="zv-at">' + (ri > 0 ? '<b>' + esc(tt("zvCell", { c: at.col, r: at.row })) + '</b>' : esc(tt("zvNoCell"))) + '</p>' : '') +
          '<div class="zv-t"><table>' + th + tb + '</table></div><p class="note">' + esc(tt(part ? "zvPart" : "zvAll", { a: r0 + 1, b: r1 + 1, n: R.length })) + '</p></div>';
        var h = o.querySelector("#zvhit"); if (h) setTimeout(function () { h.scrollIntoView({ block: "center", inline: "center" }); }, 30);
      }
      o.addEventListener("click", function (e) {
        var s = e.target.closest("[data-zvs]"); if (s) { cur = s.dataset.zvs; draw(); return; }
        if (e.target.closest("[data-zvdl]")) { save(bytes, file); return; }
        if (e.target.closest("[data-docx]")) docClose();
      });
      draw();
      var x = o.querySelector("[data-docx]"); if (x) x.focus();
    }
    // Lista de archivos de un ZIP (ficha del informe en el repertorio)
    function listHtml(ms, key) {
      return '<details class="zv-l"><summary>' + esc(tt("zvH", { n: ms.length.toLocaleString(NL()) })) + '</summary><ul>' + ms.map(function (x, k) {
        var ext = (x.n.split(".").pop() || "").toLowerCase(), viewable = /^(pdf|xlsx|xlsm|csv)$/.test(ext);
        return '<li><button type="button" class="fu-open" data-zvo="' + key + '|' + k + '" title="' + esc(tt(viewable ? "fuView" : "zvDl")) + '"><span>' + esc(x.n) + ' <small>' + esc(fmtBytes(x.b)) + (viewable ? '' : ' · ' + esc(tt("zvDl"))) + '</small></span></button></li>'; }).join("") + '</ul></details>';
    }
    function fmtBytes(b) { return b >= 1e6 ? (b / 1e6).toLocaleString(NL(), { maximumFractionDigits: 1 }) + " MB" : Math.max(1, Math.round(b / 1e3)).toLocaleString(NL()) + " kB"; }
    return { idx: idx, members: members, open: open, listHtml: listHtml };
  })();
