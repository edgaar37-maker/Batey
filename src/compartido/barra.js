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
