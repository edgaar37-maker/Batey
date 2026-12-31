  // Repertorio conjunto: cada fuente citada tiene su ficha en #estructura/fuentes/<id>.
  // El id es el mismo que calcula scripts/fuentes_citadas.py (FNV-1a de 32 bits de la URL, en base 36).
  function citaId(u) { var h = 0x811c9dc5; for (var i = 0; i < u.length; i++) { h ^= u.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return "cita-" + h.toString(36); }
  // Todas las fuentes viven en el repertorio: un botón abre la caja filtrada por ids (citaId) o por secciones (cited_in)
  function fuIds(list, k) { return list.map(function (x) { return citaId(x[k || "url"]); }).join(","); }
  function fuBtn(cita, n) { return '<button type="button" class="btn sm fu-see" data-fubox="" data-fucita="' + esc(cita) + '">' + esc(n === 1 ? tt("fuSee1") : n ? tt("fuSeeN", { n: n }) : tt("fuSee")) + '</button>'; }
  function fuSrcBlock(cita, n, h) { return '<' + (h || "h3") + '>' + esc(tt("sources")) + '</' + (h || "h3") + '><p class="orgsrc">' + fuBtn(cita, n) + '</p>'; }
  // Foto oficial: su colección en el repertorio (documentos de la app), con la URL oficial por si aún no está
  function fuPh(coll, u, txt) { return '<a href="#estructura/fuentes/' + coll + '" data-fuo="' + coll + '" data-fuu="' + esc(u) + '">' + txt + '</a>'; }
  // El atributo download no sirve con otro dominio (las copias están en R2): se baja como blob para no salir de la app
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[download]"); if (!a || a.origin === location.origin || e.defaultPrevented) return;
    e.preventDefault();
    var href = a.href.replace(/\?download=[^#]*$/, "");
    fetch(href).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      var o = URL.createObjectURL(b), x = document.createElement("a"); x.href = o; x.download = a.getAttribute("download") || href.split("/").pop(); document.body.appendChild(x); x.click(); x.remove();
      setTimeout(function () { URL.revokeObjectURL(o); }, 4000);
    }).catch(function () { window.open(a.href, "_blank", "noopener"); });
  });
  // ⓘ (o el número como enlace) que abre el documento de donde sale la cifra, en la página y el lugar exactos.
  // o: {doc, at} → visor (docOpen); {pop: html} → nota con el cálculo y el enlace de cada parte.
  // Para abrir la ficha de un informe del repertorio se usan los atributos data-fuo/fup/fut/fuf (srcIa).
  var SRCX = [];
  function srcReg(o) { return SRCX.push(o) - 1; }
  function srcI(o, tip) { return '<button type="button" class="srci" data-srci="' + srcReg(o) + '" aria-label="' + esc(tip) + '" title="' + esc(tip) + '"></button>'; }
  function srcIa(attrs, tip) { return '<button type="button" class="srci" ' + attrs + ' aria-label="' + esc(tip) + '" title="' + esc(tip) + '"></button>'; }
  function srcN(h, o, tip) { return '<button type="button" class="srcn" data-srci="' + srcReg(o) + '" title="' + esc(tip) + '">' + h + '</button>'; }
  function srcPopX() { var p = document.querySelector(".srcpop"); if (p) p.remove(); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-srci]");
    if (!b) { if (!e.target.closest || !e.target.closest(".srcpop") || e.target.closest(".srcpop-x")) srcPopX(); return; }
    var o = SRCX[+b.dataset.srci]; if (!o) return;
    e.preventDefault(); e.stopPropagation();
    if (o.doc) { srcPopX(); docOpen(o.doc, o.at); return; }
    if (o.zip) { srcPopX(); ZIPV.open(o.zip); return; }
    if (o.pop) {
      srcPopX();
      var p = document.createElement("div"); p.className = "srcpop"; p.setAttribute("role", "dialog");
      p.innerHTML = o.pop + '<button type="button" class="srcpop-x" aria-label="' + esc(tt("hxClose")) + '">&times;</button>';
      document.body.appendChild(p); p._t = Date.now();
      var r = b.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight;
      p.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px";
      p.style.top = (r.bottom + 8 + h < window.innerHeight ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + "px";
      p.querySelector(".srcpop-x").focus();
    }
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.querySelector(".srcpop")) { e.stopPropagation(); srcPopX(); } }, true);
  window.addEventListener("scroll", function () { var p = document.querySelector(".srcpop"); if (p && Date.now() - p._t > 400) p.remove(); }, true);
  // Funciones de un cargo (encabezado de la ficha), con su ⓘ al repertorio y la fila de cada fuente resaltada
  function roleP(txt, src, tip) { var ids = src && src.length ? fuIds(src, "u") : ""; return '<p class="sen-role">' + esc(txt) + (ids ? ' ' + srcIa('data-fubox="" data-fucita="' + ids + '" data-fuhl="' + ids + '"', tip) : '') + '</p>'; }
  // Alcaldes y Legislatura Municipal: descripción corta con su ⓘ a la Ley 97-2026, que fijó el texto vigente de los arts. 1.020 y 1.022 del Código Municipal (ya copiada en el repertorio)
  function myRole() { return esc(tt("myRole")) + ' ' + srcIa('data-fuo="leyes-2025-texto" data-fuu="https://sutra.oslpr.org/SutraFilesGen/159052/Ley 97-2026.pdf"', tt("myRoleSrc")); }
  function fuA(u, txt, title) { var id = citaId(u); return '<a href="#estructura/fuentes/' + id + '" data-fuo="' + id + '" data-fuu="' + esc(u) + '"' + (title ? ' title="' + title + '"' : '') + '>' + txt + '</a>'; }
