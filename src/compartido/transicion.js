  // Abrir y cerrar fichas (pantallas completas) con la misma expansión del diagrama: un recuadro sólido del
  // color de lo que se tocó crece hasta llenar la pantalla y después aparece el contenido, sin estirarlo
  // (se recorta con clip-path). Al cerrar, el recuadro se encoge de vuelta a su lugar. Si no se sabe qué se
  // tocó (enlace directo, atrás del navegador), la ficha sube un poco y aparece. Nada con «reducir movimiento».
  var FX = (function () {
    var DUR = 560, EASE = "cubic-bezier(.45,0,.2,1)", last = null, from = new WeakMap();
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest('button, a, [role="button"], [tabindex]');
      if (t) last = { el: t, at: Date.now() };
    }, true);
    function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
    function can(el) { return el && el.animate && !reduced(); }
    // El recuadro que se tocó: el último toque de hace menos de un segundo, si sigue a la vista
    function origin() {
      var o = last && Date.now() - last.at < 1000 ? last.el : null; last = null;
      return o && o.isConnected ? (o.closest(".odent, .odgrp, .odbr, .olb, .sen-card, li, .card") || o) : null;
    }
    function visible(o) { if (!o || !o.isConnected) return null; var r = o.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.top < innerHeight ? r : null; }
    function paint(o) {
      var bg = "", x = o;
      while (x && x !== document.body) { bg = getComputedStyle(x).backgroundColor; if (bg && !/rgba\(.*,\s*0\)$|transparent/.test(bg)) break; bg = ""; x = x.parentElement; }
      return bg || getComputedStyle(document.body).backgroundColor;
    }
    function clipOf(r, e, rad) { return "inset(" + Math.max(0, r.top - e.top) + "px " + Math.max(0, e.right - r.right) + "px " + Math.max(0, e.bottom - r.bottom) + "px " + Math.max(0, r.left - e.left) + "px round " + rad + "px)"; }
    function cover(el, bg) { var c = document.createElement("div"); c.className = "fx-cover"; c.style.background = bg; el.appendChild(c); return c; }
    // el: la ficha ya visible y pintada. o (opcional): de dónde sale; si no, el último toque.
    function open(el, o) {
      o = o || origin(); from.set(el, o);
      if (!can(el)) return;
      var r = visible(o), e = el.getBoundingClientRect();
      if (!r) { el.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: EASE }); return; }
      var c = cover(el, paint(o)), rad = parseFloat(getComputedStyle(o).borderTopLeftRadius) || 8;
      el.animate([{ clipPath: clipOf(r, e, rad) }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], { duration: DUR, easing: EASE });
      c.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: DUR + 160, easing: "ease-out" }).onfinish = function () { c.remove(); };
    }
    // Llamar antes de esconder la ficha: deja una copia que se encoge hacia su recuadro (o se desvanece)
    function close(el) {
      var o = from.get(el); from.delete(el);
      if (!can(el) || el.hidden) return;
      var r = visible(o), e = el.getBoundingClientRect(), k = el.cloneNode(true);
      k.removeAttribute("id"); Array.prototype.forEach.call(k.querySelectorAll("[id]"), function (x) { x.removeAttribute("id"); }); k.setAttribute("aria-hidden", "true"); k.style.pointerEvents = "none"; k.classList.add("fx-ghost");
      var a = el.querySelectorAll("*"), b = k.querySelectorAll("*");
      el.parentNode.insertBefore(k, el.nextSibling);
      for (var i = 0; i < a.length; i++) if (a[i].scrollTop) b[i].scrollTop = a[i].scrollTop;
      if (el.scrollTop) k.scrollTop = el.scrollTop;
      var anim;
      if (!r) anim = k.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(18px)" }], { duration: 300, easing: EASE });
      else {
        var c = cover(k, paint(o)), rad = parseFloat(getComputedStyle(o).borderTopLeftRadius) || 8;
        c.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 1 }], { duration: DUR, easing: "ease-in", fill: "both" });
        anim = k.animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: clipOf(r, e, rad) }], { duration: DUR, easing: EASE, fill: "both" });
      }
      anim.onfinish = anim.oncancel = function () { k.remove(); };
    }
    return { open: open, close: close };
  })();
