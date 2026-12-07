  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmtDate(s) {
    var p = s.split("-"), M = UI[lang].months;
    if (p.length === 1) return p[0];
    if (lang === "es") return p.length === 2 ? M[+p[1] - 1] + " de " + p[0] : (+p[2]) + " de " + M[+p[1] - 1] + " de " + p[0];
    return p.length === 2 ? M[+p[1] - 1] + " " + p[0] : M[+p[1] - 1] + " " + (+p[2]) + ", " + p[0];
  }
