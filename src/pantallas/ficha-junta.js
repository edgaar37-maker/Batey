  // Ficha de la Junta de Supervisión Fiscal (#estructura/junta; decidido por el dueño, 28 dic. 2026): una sola, que se
  // abre desde su recuadro en Estructura (data-jfo) y desde Economía. Quién es, qué poder tiene según PROMESA (cada
  // punto con el ⓘ de su sección), quiénes la integran (D.junta, de su página oficial) y sus documentos.
  // Por ley (48 U.S.C. § 2121(c)) es una entidad dentro del gobierno de Puerto Rico, no una agencia federal.
  var JFIC = (function () {
    Object.assign(UI.es, { jfName: "Junta de Supervisión y Administración Financiera", jfEcon: "Ver en Economía",
      jfWhat: "La creó el Congreso en 2016 con la Ley PROMESA para supervisar las finanzas de Puerto Rico. Por ley es una entidad dentro del gobierno de Puerto Rico, no una agencia federal, pero ni quien gobierna ni la Asamblea Legislativa pueden controlarla ni supervisarla.",
      jfPow: "Qué poder tiene", jfP_plan: "Plan fiscal", jfP_pres: "Presupuesto", jfP_ley: "Leyes nuevas", jfP_con: "Contratos",
      jfD_plan: "Aprueba el plan fiscal. Si no recibe a tiempo uno que cumpla con la ley, prepara el suyo.", jfD_pres: "Aprueba el presupuesto. Si no se adopta a tiempo uno que cumpla con el plan fiscal, rige el de la Junta.",
      jfD_ley: "Revisa las leyes contra el plan fiscal y puede impedir que se apliquen.", jfD_con: "Puede exigir que ciertos contratos pasen antes por su aprobación.", jfSec: "PROMESA, sec. {s}",
      jfWho: "Quiénes la integran", jfWhoP: "Siete miembros que nombra el presidente de Estados Unidos por términos de tres años. Quien gobierna, o la persona que designe, participa sin voto.",
      jfNow: "Miembros actuales", jfChair: "Preside la Junta", jfMem: "Miembro", jfEx: "Por su cargo, sin voto", jfDir: "Dirección ejecutiva",
      jfAsof: "La página oficial de la Junta nombra a {n} de {s} miembros (consultada el {d}).", jfEnd: "Cuándo termina",
      jfEndP: "Cuando la propia Junta certifique que el gobierno tiene acceso adecuado a los mercados de crédito a intereses razonables y que, por al menos cuatro años fiscales seguidos, no gastó más de lo que recibió.",
      jfDocs: "Sus documentos", jfNew: "Lo más reciente", jfAll: "Ver toda la biblioteca", jfSrc: "Ver la fuente en el repertorio", jfFail: "No se pudo cargar el resumen de la Junta. Intente de nuevo más tarde." });
    Object.assign(UI.en, { jfName: "Financial Oversight and Management Board", jfEcon: "View in Economy",
      jfWhat: "Congress created it in 2016 with PROMESA to oversee Puerto Rico's finances. By law it is an entity within the government of Puerto Rico, not a federal agency, but neither the governor nor the Legislative Assembly may control or oversee it.",
      jfPow: "What powers it has", jfP_plan: "Fiscal plan", jfP_pres: "Budget", jfP_ley: "New laws", jfP_con: "Contracts",
      jfD_plan: "Approves the fiscal plan. If it does not receive a compliant one in time, it develops its own.", jfD_pres: "Approves the budget. If one that complies with the fiscal plan is not adopted in time, the Board's takes effect.",
      jfD_ley: "Reviews laws against the fiscal plan and can prevent their enforcement.", jfD_con: "May require its prior approval of certain contracts.", jfSec: "PROMESA, sec. {s}",
      jfWho: "Who serves on it", jfWhoP: "Seven members appointed by the President of the United States to three-year terms. The governor, or a designee, takes part without a vote.",
      jfNow: "Current members", jfChair: "Chairs the Board", jfMem: "Member", jfEx: "Ex officio, no vote", jfDir: "Executive director",
      jfAsof: "The Board's official page names {n} of {s} members (checked {d}).", jfEnd: "When it ends",
      jfEndP: "When the Board itself certifies that the government has adequate access to credit markets at reasonable rates and that, for at least four consecutive fiscal years, it did not spend more than it received.",
      jfDocs: "Its documents", jfNew: "Most recent", jfAll: "View the whole library", jfSrc: "View the source in the directory", jfFail: "The Board's summary could not be loaded. Try again later." });
    var el = null, prevHash = null, R = null, err = false;
    // Resumen que arma scripts/junta-resumen.mjs en la revisión diaria; lo usa también la pestaña Economía
    var ready = fetch("data/junta-resumen.json").then(function (r) { if (!r.ok) throw new Error("junta " + r.status); return r.json(); })
      .then(function (j) { R = j; }, function () { err = true; });
    // ⓘ de una o varias fuentes de D.rulesSources.junta (por su clave): abre el repertorio con la fila resaltada
    function ref(ks) {
      var ids = fuIds((D.rulesSources.junta || []).filter(function (x) { return ks.indexOf(x.k) >= 0; }), "u");
      return srcIa('data-fubox="" data-fucita="' + ids + '" data-fuhl="' + ids + '"', tt("jfSrc"));
    }
    // Título literal sin el prefijo repetido de la Junta («JSAF - Carta - …»): el tipo ya va debajo, con la fecha
    function dtitle(d) {
      var t = (lang === "es" ? d.es || d.en : d.en || d.es) || "";
      return t.replace(/^(JSAF|JSF|FOMB)\s*[-–]\s*/, "").replace(/^(Carta|Comunicado|Declaraci[oó]n|Informe|Letter|Media Release|Statement|Report)\s*[-–]\s*/, "").replace(/\s[-–]\s/, ": ");
    }
    // Un documento de la Junta: la fila entera lo abre en el visor (o en la Junta, si aún no hay copia)
    function docRow(d) {
      if (!d) return "";
      var ty = lang === "es" ? d.tipo_es || d.tipo_en : d.tipo_en || d.tipo_es, base = window.BateySupabase && BateySupabase.config.docs;
      var h = '<span><b>' + esc(dtitle(d)) + '</b><small>' + esc(fmtDate(d.fecha) + (ty ? " · " + ty : "")) + '</small></span><i aria-hidden="true">&rsaquo;</i>';
      if (!d.ruta || !base || !/\.pdf$/i.test(d.ruta)) return '<a class="jf-doc" href="' + esc(d.u) + '" target="_blank" rel="noopener">' + h + '</a>';
      var k = DOCV.push({ type: "jsf", title_es: d.es || d.en, title_en: d.en || d.es, date: d.fecha, file: d.archivo, bytes: d.bytes, path: d.ruta,
        url: base + "/" + d.ruta.split("/").map(encodeURIComponent).join("/"), original: d.u }) - 1;
      return '<button type="button" class="jf-doc" data-docv="' + k + '">' + h + '</button>';
    }
    function person(name, role, extra) { return '<li><b>' + name + '</b><span>' + esc(role) + (extra || "") + '</span></li>'; }
    function html() {
      var J = D.junta, gov = (D.governors || []).filter(function (g) { return g.id === J.exofficio; })[0];
      var pow = [["plan", "201", "plan"], ["pres", "202", "pres"], ["ley", "204(a)", "act"], ["con", "204(b)", "act"]];
      var left = '<h2>' + esc(tt("jfName")) + '</h2><p class="odesc">' + esc(tt("jfWhat")) + ref(["nat", "aut"]) + '</p>' +
        '<h3>' + esc(tt("jfPow")) + '</h3><ul class="jf-pow">' + pow.map(function (p) {
          return '<li><b>' + esc(tt("jfP_" + p[0])) + '</b>' + esc(tt("jfD_" + p[0])) + ' <span class="nw"><small>' + esc(tt("jfSec", { s: p[1] })) + '</small>' + ref([p[2]]) + '</span></li>'; }).join("") + '</ul>' +
        '<h3>' + esc(tt("jfWho")) + '</h3><p class="odesc">' + esc(tt("jfWhoP")) + ref(["nat"]) + '</p>' +
        '<div class="ohead jf-mem"><h4>' + esc(tt("jfNow")) + ref(["mie"]) + '</h4><ul>' +
          J.members.map(function (m) { return person(esc(m.name), tt(m.chair ? "jfChair" : "jfMem")); }).join("") +
          (gov ? person('<button type="button" class="ohlink" data-ohf="gov" data-ohid="' + esc(gov.id) + '">' + esc(gname(gov)) + '</button>', tt("jfEx")) : "") +
          person(esc(J.director), tt("jfDir"), ref(["dir"])) + '</ul><small>' + esc(tt("jfAsof", { n: J.members.length, s: J.seats, d: fmtDate(J.asof) })) + '</small></div>' +
        '<h3>' + esc(tt("jfEnd")) + '</h3><p class="odesc">' + esc(tt("jfEndP")) + ref(["fin"]) + '</p>';
      var right = '<h3>' + esc(tt("jfDocs")) + '</h3>';
      if (R) {
        right += '<div class="jf-lists">' + JSF.LISTAS.map(function (l) { return '<button type="button" data-jsfo="jsf-' + l + '"><b>' + fmtN(R.totales[l]) + '</b><span>' + esc(tt("jsfL_" + l)) + '</span></button>'; }).join("") + '</div>' +
          '<h3>' + esc(tt("jfNew")) + '</h3><div>' + R.recientes[lang === "es" ? "es" : "en"].map(docRow).join("") + '</div>' +
          '<button type="button" class="ec-lnk" data-jsfo="jsf-biblioteca">' + esc(tt("jfAll")) + ' &rsaquo;</button>';
      } else right += '<p class="note">' + esc(tt(err ? "jfFail" : "jsfLoading")) + '</p>';
      return '<div class="osbg" data-jfx></div><div class="oxp osbox c-jf"><div class="oxin"><div class="oxh"><div class="crumb"><span>' + esc(tt("tabEco")) + '</span> › <b>' + esc(tt("jsfH")) + '</b></div>' +
        '<div class="oxa"><button type="button" class="btn" data-jfe>' + esc(tt("jfEcon")) + '</button><button type="button" class="btn" data-jfx>' + esc(tt("ocvClose")) + ' &times;</button></div></div>' +
        '<div class="oxb"><div class="oxc">' + left + '</div><div class="oxc">' + right + '</div></div></div></div>';
    }
    function paint() {
      if (!el) return;
      var b = el.querySelector(".oxb"), y = b ? b.scrollTop : 0;
      el.innerHTML = html(); el.querySelector(".oxb").scrollTop = y;
    }
    function open(fromHash) {
      if (el) return;
      prevHash = fromHash ? null : location.hash;
      if (!fromHash) { try { history.pushState({ jf: 1 }, "", "#estructura/junta"); } catch (x) {} }
      el = document.createElement("div"); el.id = "jfsheet"; el.className = "osheet open"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", tt("jsfH"));
      document.body.appendChild(el); paint();
      document.documentElement.classList.add("hx-lock");
      el.querySelector("button[data-jfx]").focus({ preventScroll: true });
      FX.open(el);
      ready.then(paint);
    }
    // user: la cerró la persona (no el botón de atrás del navegador, que ya cambió la dirección)
    function close(user) {
      if (!el) return;
      FX.close(el); el.remove(); el = null;
      document.documentElement.classList.remove("hx-lock");
      if (!user || location.hash !== "#estructura/junta") return;
      if (history.state && history.state.jf) { history.back(); return; }
      try { history.replaceState(null, "", prevHash || "#estructura"); } catch (x) {}
    }
    function fromHash() {
      if (location.hash === "#estructura/junta") { open(true); return true; }
      // Un documento o una base abiertos desde la ficha van encima: la ficha sigue ahí al volver
      if (el && !/^#estructura\/fuentes/.test(location.hash)) close(false);
      return false;
    }
    document.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target : null; if (!t) return;
      if (t.closest("[data-jfo]")) { open(false); return; }
      if (!el || !el.contains(t)) return;
      if (t.closest("[data-jfx]")) close(true);
      else if (t.closest("[data-jfe]")) { close(false); setTab("econ"); var j = document.getElementById("ecJ"); if (j) j.scrollIntoView({ block: "start" }); }
    });
    document.addEventListener("keydown", function (e) {
      if (!el || !el.contains(document.activeElement)) return;
      if (e.key === "Escape") { e.preventDefault(); close(true); return; }
      if (e.key !== "Tab") return;
      var f = Array.prototype.filter.call(el.querySelectorAll("button, a[href]"), function (x) { return x.offsetParent !== null; }), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("popstate", fromHash);
    return { open: open, fromHash: fromHash, docRow: docRow, ready: ready, resumen: function () { return R; } };
  })();
