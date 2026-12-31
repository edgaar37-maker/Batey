// Logo de la app: la silueta de Puerto Rico con Vieques y Culebra, en línea (escogida por el dueño, 29 dic. 2026).
// Va arriba a la izquierda en todas las pantallas. El dibujo está una sola vez, en <symbol id="lgo"> (src/index.html).
// Es un botón: lleva al inicio de la pestaña donde se está y, si ya se está ahí, a Inicio (Gobierno, Resumen)
// (dueño, 31 dic. 2026; goHome en src/index.html).
window.LOGO = function () { return '<button type="button" class="lgo-b" data-home aria-label="Borinquen: ' + (document.documentElement.lang === "en" ? "go to start" : "ir al inicio") + '"><svg class="lgo" viewBox="-2 -2 104 35.1" aria-hidden="true"><use href="#lgo"/></svg></button>'; };
