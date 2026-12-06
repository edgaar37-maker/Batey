  // Cuenta: registro, inicio de sesión y «Mi cuenta» (data/cuenta.js)
  (function () {
    var A = window.BateyAuth, btn = document.getElementById("acctBtn"), box = null, mode = "signin", note = null, sentTo = "", lastFocus = null;
    if (!A || !btn) { if (btn) btn.hidden = true; return; }
    function label() {
      var st = A.state(), sp = btn.querySelector("span");
      if (st.signedIn) { sp.removeAttribute("data-i18n"); sp.textContent = st.profile && st.profile.name || tt("acctMine"); btn.classList.add("on"); btn.setAttribute("aria-label", tt("acctMine")); }
      else { sp.setAttribute("data-i18n", "acctBtn"); sp.textContent = tt("acctBtn"); btn.classList.remove("on"); btn.removeAttribute("aria-label"); }
    }
    function field(id, lbl, type, ac, hint, val) {
      return '<label>' + esc(tt(lbl)) + '<input id="' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + ac + '"' + (type === "email" ? ' inputmode="email" autocapitalize="off" spellcheck="false"' : '') + (val ? ' value="' + esc(val) + '"' : '') + ' required>' + (hint ? '<small>' + esc(tt(hint)) + '</small>' : '') + '</label>';
    }
    function link(m, k) { return '<button type="button" class="aclink" data-acgo="' + m + '">' + esc(tt(k)) + '</button>'; }
    function msg() { return '<p class="acmsg' + (note ? " " + note.kind : "") + '" role="status" aria-live="polite">' + (note ? esc(note.text) : "") + '</p>'; }
    function body() {
      var st = A.state(), h = "";
      if (mode === "account" && !st.signedIn) mode = "signin";
      if (mode === "signin") h = '<p>' + esc(tt("acctWhy")) + '</p>' + msg() + '<form data-acform="signin" novalidate>' + field("acEmail", "acctEmail", "email", "email", null, sentTo) + field("acPw", "acctPw", "password", "current-password") + '<button class="btn primary" type="submit">' + esc(tt("acctDoSignin")) + '</button></form><div class="aclinks">' + link("forgot", "acctForgot") + link("signup", "acctGoSignup") + '</div>';
      else if (mode === "signup") h = '<p>' + esc(tt("acctWhy")) + '</p>' + msg() + '<form data-acform="signup" novalidate>' + field("acName", "acctName", "text", "nickname", "acctNameHint") + field("acEmail", "acctEmail", "email", "email", null, sentTo) + field("acPw", "acctPw", "password", "new-password", "acctPwHint") + '<p class="acsm">' + esc(tt("acctPrivacy")) + '</p><button class="btn primary" type="submit">' + esc(tt("acctDoSignup")) + '</button></form><div class="aclinks">' + link("signin", "acctGoSignin") + '</div>';
      else if (mode === "forgot") h = msg() + '<form data-acform="forgot" novalidate>' + field("acEmail", "acctEmail", "email", "email", null, sentTo) + '<button class="btn primary" type="submit">' + esc(tt("acctDoForgot")) + '</button></form><div class="aclinks">' + link("signin", "acctGoSignin") + '</div>';
      else if (mode === "sent") h = msg() + '<div class="acrow"><button type="button" class="btn" data-acresend>' + esc(tt("acctResend")) + '</button></div><div class="aclinks">' + link("signin", "acctGoSignin") + '</div>';
      else if (mode === "recovery") h = msg() + '<form data-acform="recovery" novalidate>' + field("acPw", "acctPwNew", "password", "new-password", "acctPwHint") + '<button class="btn primary" type="submit">' + esc(tt("acctDoRecovery")) + '</button></form>';
      else {
        var p = st.profile || {}, roles = (p.roles || []).map(function (r) { return tt("role_" + r); }).join(", ");
        h = msg() + '<form data-acform="name" novalidate>' + field("acName", "acctName", "text", "nickname", "acctNameHint", p.name || "") + '<button class="btn" type="submit">' + esc(tt("acctSave")) + '</button></form><hr>'
          + '<dl><dt>' + esc(tt("acctEmail")) + '</dt><dd>' + esc(st.email || "") + '</dd>' + (roles ? '<dt>' + esc(tt("acctRoles")) + '</dt><dd>' + esc(roles) + '</dd>' : '') + '</dl>'
          + (p.since ? '<p class="acsm">' + esc(tt("acctSince", { d: fmtDate(p.since.slice(0, 10)) })) + '</p>' : '')
          + '<p class="acsm">' + esc(tt("acctPrivacy")) + '</p>'
          + '<div class="acrow"><button type="button" class="btn" data-acout>' + esc(tt("acctSignOut")) + '</button></div><hr>'
          + '<div class="acrow" data-acdelwrap><button type="button" class="btn" data-acdel>' + esc(tt("acctDelete")) + '</button></div>';
      }
      return h;
    }
    function render(focus) {
      if (!box) return;
      box.querySelector("h2").textContent = tt("acctT_" + (mode === "account" && !A.state().signedIn ? "signin" : mode));
      box.querySelector(".acx").setAttribute("aria-label", tt("acctClose"));
      box.querySelector(".acbody").innerHTML = body();
      if (focus !== false) { var f = box.querySelector(".acbody input") || box.querySelector(".acbody button"); if (f) f.focus(); }
    }
    function busy(form, on) { Array.prototype.forEach.call((form || box).querySelectorAll("button, input"), function (x) { x.disabled = on; }); }
    // Un error no borra lo escrito: solo se muestra el aviso y se reactiva el formulario.
    function err(e) {
      var m = box.querySelector(".acmsg");
      note = { kind: "err", text: tt("acctE_" + (e && e.code && UI.en["acctE_" + e.code] ? e.code : "other")) };
      if (!m) { render(false); return; }
      busy(null, false); m.className = "acmsg err"; m.textContent = note.text; m.scrollIntoView({ block: "nearest" });
    }
    function ok(text) { var m = box.querySelector(".acmsg"); note = { kind: "ok", text: text }; busy(null, false); if (m) { m.className = "acmsg ok"; m.textContent = text; } }
    function open(m) {
      lastFocus = document.activeElement;
      mode = m || (A.state().signedIn ? "account" : "signin");
      if (!box) {
        box = document.createElement("div"); box.className = "acct"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "acT");
        box.innerHTML = '<div class="acbg" data-acclose></div><div class="acbox"><div class="achd"><h2 id="acT"></h2><button type="button" class="acx" data-acclose>×</button></div><div class="acbody"></div></div>';
        document.body.appendChild(box);
        box.addEventListener("click", onClick); box.addEventListener("submit", onSubmit);
        box.addEventListener("keydown", function (e) {
          if (e.key === "Escape") { e.preventDefault(); close(); return; }
          if (e.key !== "Tab") return;
          var f = Array.prototype.filter.call(box.querySelectorAll("button, input"), function (x) { return !x.disabled && x.offsetParent !== null; });
          if (!f.length) return;
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        });
      }
      box.hidden = false; document.body.style.overflow = "hidden"; render();
    }
    function close() { if (!box) return; box.hidden = true; note = null; document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
    function val(id) { var x = box.querySelector("#" + id); return x ? x.value : ""; }
    function onClick(e) {
      if (e.target.closest("[data-acclose]")) { close(); return; }
      var g = e.target.closest("[data-acgo]"); if (g) { var em = box.querySelector("#acEmail"); if (em && em.value) sentTo = em.value.trim(); mode = g.dataset.acgo; note = null; render(); return; }
      if (e.target.closest("[data-acresend]")) { busy(null, true); A.resend(sentTo).then(function () { ok(tt("acctResent")); }, err); return; }
      if (e.target.closest("[data-acout]")) { A.signOut(); note = null; mode = "signin"; close(); return; }
      if (e.target.closest("[data-acdel]")) {
        e.target.closest("[data-acdelwrap]").outerHTML = '<p>' + esc(tt("acctDeleteQ")) + '</p><div class="acrow"><button type="button" class="btn danger" data-acdelyes>' + esc(tt("acctDeleteYes")) + '</button><button type="button" class="btn" data-acgo="account">' + esc(tt("acctCancel")) + '</button></div>';
        box.querySelector("[data-acdelyes]").focus(); return;
      }
      if (e.target.closest("[data-acdelyes]")) { busy(null, true); A.deleteAccount().then(function () { mode = "signin"; note = { kind: "ok", text: tt("acctDeleted") }; render(); }, err); return; }
    }
    function onSubmit(e) {
      e.preventDefault();
      var f = e.target, k = f.dataset.acform, p;
      busy(f, true); note = null;
      if (k === "signin") p = A.signIn({ email: val("acEmail"), password: val("acPw") }).then(function () { mode = "account"; close(); });
      else if (k === "signup") { sentTo = val("acEmail").trim(); p = A.signUp({ name: val("acName"), email: sentTo, password: val("acPw") }).then(function (r) {
        if (r.confirm) { mode = "sent"; note = { kind: "ok", text: tt("acctSentSignup", { e: sentTo }) }; render(); } else { mode = "account"; note = { kind: "ok", text: tt("acctWelcome") }; render(); }
      }); }
      else if (k === "forgot") { sentTo = val("acEmail").trim(); p = A.resetPassword(sentTo).then(function () { ok(tt("acctSentForgot", { e: sentTo })); }); }
      else if (k === "recovery") p = A.updatePassword(val("acPw")).then(function () { mode = "account"; note = { kind: "ok", text: tt("acctPwSaved") }; render(); });
      else if (k === "name") p = A.updateName(val("acName")).then(function () { var n = box.querySelector("#acName"), st = A.state(); if (n && st.profile) n.value = st.profile.name; ok(tt("acctNameSaved")); });
      p.catch(err);
    }
    A.open = open;
    A.on(function () { label(); if (box && !box.hidden && mode === "account" && !(document.activeElement && document.activeElement.closest && document.activeElement.closest(".acbody form"))) render(false); });
    btn.addEventListener("click", function () { open(); });
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(function () { label(); if (box && !box.hidden) render(false); }, 0); });
    label();
    // Al volver del enlace del correo se abre la ventana con el resultado.
    A.ready.then(function () {
      label();
      var a = A.arrival; if (!a) return;
      if (a.type === "recovery" && A.state().signedIn) { open("recovery"); }
      else if (a.type === "signup" && A.state().signedIn) { note = { kind: "ok", text: tt("acctWelcome") }; open("account"); }
      else { note = { kind: "err", text: tt("acctE_" + (a.code || "other")) }; open(A.state().signedIn ? "account" : "signin"); }
    });
  })();
  // Pestaña Cuenta: muestra el perfil propio; el botón «Ajustes» abre acceso, nombre, idioma, apariencia, pueblo y pestaña de inicio.
  // Los cambios de nombre, perfil público, pueblo y pestaña de inicio quedan pendientes hasta pulsar «Guardar cambios».
  (function () {
    var box = document.getElementById("cuenta"), A = window.BateyAuth;
    var head = box.querySelector(".uhead"), setBox = document.getElementById("usrSet"), mineBox = document.getElementById("miPerfil"), opened = false;
    Object.assign(UI.es, { usrTheme: "Apariencia", usrThemeP: "«Sistema» sigue el modo claro u oscuro de su teléfono o computadora.", usrThemeSys: "Sistema", usrThemeLight: "Claro", usrThemeDark: "Oscuro", usrProfile: "Perfil público", usrProfileP: "Su perfil muestra su nombre visible, su presentación y el historial de los temas y comentarios que publica en El Batey. Su correo nunca se muestra.", usrBio: "Presentación (opcional)", usrBioHint: "Hasta 280 caracteres. Hable de sus intereses, no de datos personales.", usrShowPueblo: "Mostrar mi pueblo en el perfil", usrShowPuebloNone: "Escoja su pueblo abajo para poder mostrarlo.", usrViewProfile: "Ver mi perfil", usrSettings: "Ajustes", usrSettingsT: "Ajustes de la cuenta", usrBack: "Volver", acctE_badBio: "La presentación admite hasta 280 caracteres." });
    Object.assign(UI.en, { usrTheme: "Appearance", usrThemeP: "“System” follows the light or dark mode of your phone or computer.", usrThemeSys: "System", usrThemeLight: "Light", usrThemeDark: "Dark", usrProfile: "Public profile", usrProfileP: "Your profile shows your display name, your introduction and the history of the topics and comments you post in El Batey. Your email is never shown.", usrBio: "Introduction (optional)", usrBioHint: "Up to 280 characters. Talk about your interests, not personal data.", usrShowPueblo: "Show my town on my profile", usrShowPuebloNone: "Choose your town below to show it.", usrViewProfile: "View my profile", usrSettings: "Settings", usrSettingsT: "Account settings", usrBack: "Back", acctE_badBio: "The introduction can have up to 280 characters." });
    var draft = {}, saving = false, note = null, noteT = null;
    function get(k) { try { return localStorage.getItem(k); } catch (x) { return null; } }
    function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (x) {} }
    function st() { return A && A.state ? A.state() : { signedIn: false }; }
    // Valor guardado de cada campo; el borrador solo guarda lo que difiere.
    function saved(k) {
      var s = st(), pr = s.signedIn && s.profile ? s.profile : null;
      if (k === "name") return pr ? pr.name || "" : null;
      if (k === "bio") return pr ? pr.bio || "" : null;
      if (k === "show") return pr ? (pr.pueblo ? "1" : "") : null;
      if (k === "pueblo") return get("bt-pueblo") || (pr && pr.pueblo) || "";
      return get("pr-tab-inicio") || "gov";
    }
    function cur(k) { return k in draft ? draft[k] : saved(k); }
    function put(k, v) { var s = saved(k); if (k === "name" || k === "bio" ? s === null || v.trim() === s : v === s) delete draft[k]; else draft[k] = v; if (note && note.kind === "ok") setNote(null); }
    function dirty() { return Object.keys(draft).length > 0; }
    function setNote(n, ms) { clearTimeout(noteT); note = n; if (ms) noteT = setTimeout(function () { note = null; bar(); }, ms); }
    function bar() {
      var b = box.querySelector(".usave"); if (!b) return;
      var show = dirty() || saving || note;
      b.hidden = !show;
      b.className = "usave" + (note ? " " + note.kind : "");
      b.querySelector(".usmsg").textContent = note ? note.text : saving ? tt("usrSaving") : tt("usrUnsaved");
      var go = b.querySelector("[data-usave]"), no = b.querySelector("[data-udiscard]");
      go.hidden = no.hidden = !dirty();
      go.disabled = no.disabled = saving;
      go.textContent = tt(saving ? "usrSaving" : "usrSave");
    }
    function render() {
      var s = st(), pueblo = cur("pueblo"), start = cur("start");
      var munis = Object.keys((D.mayors && D.mayors.rows) || {}).sort(function (a, b) { return a.localeCompare(b, "es"); });
      ["name", "bio", "show"].forEach(function (k) { if (k in draft && saved(k) === null) delete draft[k]; });
      var pr = s.signedIn && s.profile, bio = pr ? cur("bio") : "";
      var prof = !pr ? "" : '<div class="ucard"><h3>' + esc(tt("usrProfile")) + '</h3><p>' + esc(tt("usrProfileP")) + '</p>' +
        '<label class="ufield" for="usrBio">' + esc(tt("usrBio")) + '<textarea id="usrBio" rows="3" maxlength="280">' + esc(bio) + '</textarea><small><span>' + esc(tt("usrBioHint")) + '</span> <span class="ucount" aria-live="polite">' + esc(fmtN(bio.length)) + ' / 280</span></small></label>' +
        '<label class="ucheck"><input type="checkbox" id="usrShow"' + (cur("show") === "1" && pueblo ? ' checked' : '') + (pueblo ? '' : ' disabled') + '><span>' + esc(tt("usrShowPueblo")) + (pueblo ? ' (' + esc(pueblo) + ')' : '') + '</span></label>' +
        (pueblo ? '' : '<p class="usm">' + esc(tt("usrShowPuebloNone")) + '</p>') +
        '<div class="urow"><button type="button" class="btn" data-uact="profile">' + esc(tt("usrViewProfile")) + '</button></div></div>';
      var acct = !A ? '<p>' + esc(tt("usrNoAuth")) + '</p>'
        : s.signedIn ? (s.profile ? '<label class="ufield" for="usrName">' + esc(tt("acctName")) + '<input id="usrName" type="text" autocomplete="nickname" maxlength="60" value="' + esc(cur("name")) + '"><small>' + esc(tt("acctNameHint")) + '</small></label>'
              : '<p class="uname">' + esc(s.email || "") + '</p>') +
          (s.email ? '<p>' + esc(s.email) + '</p>' : '') +
          '<div class="urow"><button type="button" class="btn" data-uact="manage">' + esc(tt("usrManage")) + '</button><button type="button" class="btn" data-uact="out">' + esc(tt("acctSignOut")) + '</button></div>'
        : '<p>' + esc(tt("usrSignedOut")) + '</p><div class="urow"><button type="button" class="btn primary" data-uact="in">' + esc(tt("usrSignIn")) + '</button></div>';
      function seg(name, opts, c) { return '<div class="useg" role="group">' + opts.map(function (o) { return '<button type="button" data-' + name + '="' + o[0] + '" aria-pressed="' + (o[0] === c) + '">' + esc(o[1]) + '</button>'; }).join("") + '</div>'; }
      var focus = document.activeElement && box.contains(document.activeElement) ? document.activeElement.id : null;
      var gear = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
      head.innerHTML = opened
        ? '<div class="uback"><button type="button" class="btn" data-uclose>← ' + esc(tt("usrBack")) + '</button></div><h2 id="usrT">' + esc(tt("usrSettings")) + '</h2>'
        : '<h2 id="usrT">' + esc(tt("tabUser")) + '</h2><button type="button" class="btn ugear" data-uset aria-label="' + esc(tt("usrSettingsT")) + '">' + gear + '<span>' + esc(tt("usrSettings")) + '</span></button>';
      setBox.hidden = !opened; mineBox.hidden = opened;
      setBox.innerHTML = '<div class="ucard"><h3>' + esc(tt("usrAcct")) + '</h3>' + acct + '</div>' +
        prof +
        '<div class="ucard"><h3>' + esc(tt("usrLang")) + '</h3>' + seg("ulang", [["es", "Español"], ["en", "English"]], lang) + '</div>' +
        '<div class="ucard"><h3>' + esc(tt("usrTheme")) + '</h3><p>' + esc(tt("usrThemeP")) + '</p>' + seg("utema", [["system", tt("usrThemeSys")], ["light", tt("usrThemeLight")], ["dark", tt("usrThemeDark")]], get("pr-tema") || "system") + '</div>' +
        '<div class="ucard"><h3>' + esc(tt("usrPueblo")) + '</h3><p>' + esc(tt("usrPuebloP")) + '</p><label class="sr" for="usrPueblo">' + esc(tt("usrPueblo")) + '</label><select id="usrPueblo"><option value="">' + esc(tt("usrPuebloNone")) + '</option>' +
          munis.map(function (m) { return '<option' + (m === pueblo ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join("") + '</select></div>' +
        '<div class="ucard"><h3>' + esc(tt("usrStart")) + '</h3><p>' + esc(tt("usrStartP")) + '</p>' + seg("ustart", [["gov", tt("tabGov")], ["eco", tt("tabEco")], ["batey", tt("tabBatey")]], start) + '</div>' +
        '<div class="ucard"><h3>' + esc(tt("usrAbout")) + '</h3><ul><li>' + esc(tt("usrAbout1")) + '</li><li>' + esc(tt("usrAbout2")) + '</li><li>' + esc(tt("usrAbout3")) + '</li></ul></div>' +
        '<div class="usave" hidden><p class="usmsg" role="status" aria-live="polite"></p><div class="urow"><button type="button" class="btn" data-udiscard>' + esc(tt("usrDiscard")) + '</button><button type="button" class="btn primary" data-usave>' + esc(tt("usrSave")) + '</button></div></div>';
      if (focus) { var f = box.querySelector("#" + focus); if (f) f.focus(); }
      bar();
    }
    function save() {
      if (!dirty() || saving) return;
      var jobs = [], s = st(), pr = s.signedIn && s.profile, f = {};
      // Pueblo del perfil: el de «Mi pueblo» si se marcó «Mostrar», si no, ninguno.
      if (pr) {
        var want = cur("show") === "1" ? cur("pueblo") : "";
        if (("pueblo" in draft || "show" in draft) && want !== (pr.pueblo || "")) f.pueblo = want;
        if ("name" in draft) f.name = draft.name;
        if ("bio" in draft) f.bio = draft.bio;
      }
      if ("pueblo" in draft) { set("bt-pueblo", draft.pueblo); delete draft.pueblo; }
      if ("start" in draft) { set("pr-tab-inicio", draft.start); delete draft.start; }
      if (pr && Object.keys(f).length) {
        var sent = { name: draft.name, bio: draft.bio, show: draft.show };
        jobs.push(A.updateProfile(f).then(function () { Object.keys(sent).forEach(function (k) { if (draft[k] === sent[k]) delete draft[k]; }); }));
      } else delete draft.show;
      saving = true; setNote(null); bar();
      Promise.all(jobs).then(function () {
        saving = false; setNote({ kind: "ok", text: tt("usrSaved") }, 4000); render();
      }, function (e) {
        saving = false;
        setNote({ kind: "err", text: tt("acctE_" + (e && e.code && UI.en["acctE_" + e.code] ? e.code : "other")) });
        render();
      });
    }
    function openSet(v) { if (opened === v) return; opened = v; render(); window.scrollTo(0, 0); var f = head.querySelector("button"); if (f) f.focus(); }
    window.addEventListener("cuenta:ajustes", function () { openSet(true); });
    // Tocar «Cuenta» estando en la pestaña vuelve al perfil
    document.querySelector(".tabbar").addEventListener("click", function (e) { var b = e.target.closest('[data-tab="user"]'); if (b && document.body.getAttribute("data-tab") === "user") openSet(false); });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || mineBox.contains(b)) return;
      if (b.hasAttribute("data-uset")) { openSet(true); return; }
      if (b.hasAttribute("data-uclose")) { openSet(false); return; }
      if (b.dataset.uact === "in") { if (A && A.open) A.open("signin"); return; }
      if (b.dataset.uact === "manage") { if (A && A.open) A.open("account"); return; }
      if (b.dataset.uact === "profile") { openSet(false); return; }
      if (b.dataset.uact === "out") { draft = {}; setNote(null); if (A) A.signOut(); return; }
      if (b.hasAttribute("data-usave")) { save(); return; }
      if (b.hasAttribute("data-udiscard")) { draft = {}; setNote(null); render(); return; }
      if (b.dataset.ulang && b.dataset.ulang !== lang) { var l = document.querySelector('.lang [data-lang="' + b.dataset.ulang + '"]'); if (l) l.click(); render(); return; }
      if (b.dataset.utema) { var t = b.dataset.utema === "system" ? "" : b.dataset.utema; set("pr-tema", t); if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); render(); return; }
      if (b.dataset.ustart) { put("start", b.dataset.ustart); render(); }
    });
    box.addEventListener("change", function (e) {
      if (e.target.id === "usrPueblo") { put("pueblo", e.target.value); render(); }
      if (e.target.id === "usrShow") { put("show", e.target.checked ? "1" : ""); bar(); }
    });
    box.addEventListener("input", function (e) {
      if (e.target.id === "usrName") { put("name", e.target.value); bar(); }
      if (e.target.id === "usrBio") { put("bio", e.target.value); var c = box.querySelector(".ucount"); if (c) c.textContent = fmtN(e.target.value.length) + " / 280"; bar(); }
    });
    box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "usrName") { e.preventDefault(); save(); } });
    // Aviso del navegador si se intenta salir con cambios sin guardar.
    window.addEventListener("beforeunload", function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });
    if (A && A.on) A.on(render);
    document.querySelector(".lang").addEventListener("click", function () { setTimeout(render, 0); });
    render();
  })();
