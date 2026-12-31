  // La barra de abajo se queda siempre a la vista (aviso del dueño, 31 dic. 2026). Es «position: fixed», que la ata a la
  // página y no a lo que se ve: con la página ampliada con dos dedos, aunque sea un poco, quedaba más abajo de la
  // pantalla, también en el tope, y había que bajar para encontrarla. Aquí sigue a lo visible (visualViewport), a su
  // tamaño de siempre. Mientras se escribe no se toca, para que no suba encima del teclado.
  (function () {
    var bar = document.querySelector(".tabbar"), V = window.visualViewport, raf = 0, wait = 0, dy = 0;
    if (!bar || !V) return;
    var phone = window.matchMedia("(max-width: 899px)");
    function typing() { var a = document.activeElement; return !!a && a.matches("input, textarea, select, [contenteditable]"); }
    function put(y, t) { dy = y; if (bar.style.transform !== t) bar.style.transform = t; }
    // still: ya no se está moviendo. Sin ampliar, solo entonces se corrige, para no seguir el rebote del scroll
    function place(still) {
      raf = 0;
      if (!phone.matches || typing()) { put(0, ""); return; }
      var y = V.offsetTop + V.height - (bar.getBoundingClientRect().bottom - dy), k = V.width / bar.offsetWidth;
      if (V.scale > 1.01) put(y, "translate(" + V.offsetLeft + "px," + y + "px) scale(" + k + ")");
      else if (y >= -8) put(0, "");
      else if (still) put(y, "translateY(" + y + "px)");
    }
    function soon() { if (!raf) raf = requestAnimationFrame(function () { place(false); }); clearTimeout(wait); wait = setTimeout(function () { place(true); }, 180); }
    V.addEventListener("resize", soon); V.addEventListener("scroll", soon);
    window.addEventListener("scroll", soon, { passive: true });
    document.addEventListener("focusin", soon); document.addEventListener("focusout", soon);
  })();
  // PRUEBA, no fusionar: números de Safari en pantalla para saber por qué «Hide Toolbar» esconde la barra
  (function () {
    var o = document.createElement("div"), r = document.createElement("div");
    o.style.cssText = "position:fixed;top:120px;left:8px;z-index:9999;pointer-events:none;background:rgba(0,0,0,.82);color:#fff;font:12px/1.45 ui-monospace,monospace;padding:8px 10px;border-radius:8px;white-space:pre";
    r.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;width:0;left:0;top:0;padding-bottom:env(safe-area-inset-bottom,0px);padding-right:env(safe-area-inset-top,0px)";
    for (var k = 0; k <= 950; k += 25) { var m = document.createElement("i"); m.style.cssText = "position:fixed;right:0;z-index:9999;pointer-events:none;border-top:1px solid #e0007a;color:#e0007a;font:10px/1 monospace;width:" + (k % 100 ? 12 : 34) + "px;top:" + k + "px"; m.textContent = k % 100 ? "" : k; document.body.appendChild(m); }
    document.body.appendChild(o); document.body.appendChild(r);
    function u(h) { r.style.height = h; var n = r.offsetHeight; r.style.height = "0"; return n - r.offsetHeight; }
    setInterval(function () {
      var V = window.visualViewport, t = document.querySelector(".tabbar"), b = t.getBoundingClientRect(), n = Math.round;
      o.textContent = "PRUEBA\nventana " + innerHeight + "  html " + document.documentElement.clientHeight + "  pantalla " + screen.height +
        "\nvisible " + n(V.height) + " +" + n(V.offsetTop) + " x" + V.scale.toFixed(2) + "\nsvh " + u("100svh") + " dvh " + u("100dvh") + " lvh " + u("100lvh") +
        "\nbarra " + n(b.top) + " a " + n(b.bottom) + "\nmovida " + (t.style.transform || "no") + "\nborde arriba " + r.offsetWidth + " abajo " + r.offsetHeight + "  scroll " + n(scrollY);
    }, 250);
  })();
