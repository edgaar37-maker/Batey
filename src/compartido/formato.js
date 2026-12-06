  function NL() { return lang === "es" ? "es-PR" : "en-US"; }
  function fold(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function fmtN(n) { return Number(n).toLocaleString(NL()); }
  function money(k) {
    var v = k * 1000, a = Math.abs(v), es = lang === "es", o;
    if (a >= 1e6) { var mm = v / 1e6; o = { maximumFractionDigits: Math.abs(mm) >= 100 ? 0 : 1 }; return "$" + mm.toLocaleString(NL(), o) + (es ? (Math.abs(mm) === 1 ? " millón" : " millones") : " million"); }
    if (a >= 1e3) return "$" + Math.round(v / 1e3).toLocaleString(NL()) + (es ? " mil" : "K");
    return "$" + Math.round(v).toLocaleString(NL());
  }
  function pctTxt(a, b) { if (!b) return "n/a"; var p = (a / b - 1) * 100; return (p > 0 ? "+" : "") + p.toLocaleString(NL(), { maximumFractionDigits: 1 }) + "%"; }
