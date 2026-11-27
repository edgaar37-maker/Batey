// Cuentas de usuario: registro e inicio de sesión por correo y contraseña con
// Supabase Auth, sin bibliotecas externas (llamadas REST directas).
//
// - Usa la misma URL y clave publicable que data/supabase.js.
// - La sesión (tokens de acceso y renovación) se guarda solo en este
//   navegador (localStorage) y se renueva sola antes de vencer.
// - El correo de confirmación y el de cambio de contraseña vuelven a esta
//   página con los datos en el «#»; se leen aquí y se borran de la barra.
// - Otros módulos (p. ej., las conversaciones de El Batey) usan
//   BateyAuth.rest(...) para leer y escribir como la persona con sesión.
(function (root) {
  var SB = root.BateySupabase && root.BateySupabase.config;
  if (!SB) return;
  var KEY = "batey-sesion", listeners = [], S = null, P = null, timer = null, fetchImpl = root.fetch && root.fetch.bind(root);

  function store(s) {
    S = s;
    try { if (s) root.localStorage.setItem(KEY, JSON.stringify(s)); else root.localStorage.removeItem(KEY); } catch (x) {}
    schedule();
  }
  function emit() {
    var st = api.state();
    listeners.forEach(function (f) { try { f(st); } catch (x) { if (root.console) console.error(x); } });
    // Aviso para otros módulos: window.addEventListener("batey:auth", e => e.detail)
    try { root.dispatchEvent(new root.CustomEvent("batey:auth", { detail: st })); } catch (x) {}
  }

  // Errores: se devuelven con un código corto que la interfaz traduce.
  var CODES = {
    invalid_credentials: "badLogin", invalid_grant: "badLogin", email_not_confirmed: "notConfirmed",
    weak_password: "weakPw", user_already_exists: "exists", email_exists: "exists",
    over_email_send_rate_limit: "rate", over_request_rate_limit: "rate", email_address_invalid: "badEmail",
    validation_failed: "badEmail", signup_disabled: "closed", email_provider_disabled: "closed",
    same_password: "samePw", session_not_found: "expired", refresh_token_not_found: "expired", bad_jwt: "expired"
  };
  function fail(code, detail) { var e = new Error(detail || code); e.code = code; return e; }

  function call(method, path, body, token) {
    var h = { apikey: SB.key, "Content-Type": "application/json", Accept: "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    return fetchImpl(SB.url + path, { method: method, headers: h, body: body == null ? undefined : JSON.stringify(body) })
      .catch(function (e) { throw fail("network", String(e && e.message || e)); })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (x) {}
          if (r.ok) return j;
          var c = j && (j.error_code || j.code || j.error) || "";
          if (r.status === 429) c = "over_request_rate_limit";
          throw fail(CODES[c] || (r.status === 401 || r.status === 403 ? "expired" : "other"), (j && (j.msg || j.message || j.error_description)) || ("HTTP " + r.status));
        });
      });
  }

  function fromToken(j) {
    if (!j || !j.access_token) return null;
    var exp = j.expires_at ? +j.expires_at : Math.floor(Date.now() / 1000) + (+j.expires_in || 3600);
    return { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: exp, user: j.user ? { id: j.user.id, email: j.user.email } : null };
  }

  function schedule() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!S) return;
    var ms = Math.max(5000, (S.expires_at - 90) * 1000 - Date.now());
    timer = setTimeout(function () { refresh().catch(function () {}); }, Math.min(ms, 2147483000));
  }
  var refreshing = null;
  function refresh() {
    if (!S || !S.refresh_token) return Promise.reject(fail("expired"));
    if (refreshing) return refreshing;
    refreshing = call("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: S.refresh_token })
      .then(function (j) { var s = fromToken(j); if (!s.user) s.user = S.user; store(s); return s; })
      .catch(function (e) {
        // Sin red se conserva la sesión y se reintenta luego; si el servidor la rechaza, se cierra.
        if (e.code === "network") { timer = setTimeout(function () { refresh().catch(function () {}); }, 30000); throw e; }
        store(null); P = null; emit(); throw e;
      })
      .then(function (s) { refreshing = null; return s; }, function (e) { refreshing = null; throw e; });
    return refreshing;
  }
  function token() {
    if (!S) return Promise.resolve(null);
    if (S.expires_at * 1000 - Date.now() > 60000) return Promise.resolve(S.access_token);
    return refresh().then(function (s) { return s.access_token; });
  }

  // Lecturas y escrituras en /rest/v1 como la persona con sesión.
  function rest(path, opts) {
    opts = opts || {};
    return token().then(function (t) {
      var h = { apikey: SB.key, Accept: "application/json" };
      if (t) h.Authorization = "Bearer " + t;
      if (opts.body !== undefined) h["Content-Type"] = "application/json";
      if (opts.prefer) h.Prefer = opts.prefer;
      return fetchImpl(SB.url + "/rest/v1/" + path, { method: opts.method || "GET", headers: h, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (x) {}
        if (!r.ok) throw fail(r.status === 401 ? "expired" : "other", (j && (j.message || j.msg)) || ("HTTP " + r.status));
        return j;
      });
    });
  }

  function loadProfile() {
    if (!S || !S.user) { P = null; return Promise.resolve(null); }
    var id = encodeURIComponent(S.user.id);
    return Promise.all([
      rest("profiles?select=display_name,created_at,bio,municipality&id=eq." + id),
      rest("staff_roles?select=role&user_id=eq." + id).catch(function () { return []; })
    ]).then(function (r) {
      P = r[0] && r[0][0] ? { name: r[0][0].display_name, since: r[0][0].created_at, bio: r[0][0].bio || "", pueblo: r[0][0].municipality || "", roles: (r[1] || []).map(function (x) { return x.role; }) } : null;
      emit(); return P;
    }, function (e) { emit(); throw e; });
  }
  function start(s) { store(s); emit(); return loadProfile().catch(function () { return null; }); }

  function here() { return root.location ? root.location.origin + root.location.pathname : undefined; }
  function redirect() { var u = here(); return u && /^https?:/.test(u) ? "?redirect_to=" + encodeURIComponent(u) : ""; }
  function okEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || ""); }

  var api = {
    state: function () { return { signedIn: !!S, email: S && S.user && S.user.email, id: S && S.user && S.user.id, profile: P }; },
    // { id, display_name } de la persona con sesión, o null
    user: function () { return S && S.user ? { id: S.user.id, display_name: P ? P.name : null } : null; },
    on: function (f) { listeners.push(f); return function () { listeners = listeners.filter(function (x) { return x !== f; }); }; },
    // name se guarda como nombre visible público; el correo nunca se publica.
    signUp: function (o) {
      var email = String(o.email || "").trim(), name = String(o.name || "").trim();
      if (!okEmail(email)) return Promise.reject(fail("badEmail"));
      if (name.length < 2 || name.length > 60) return Promise.reject(fail("badName"));
      if (String(o.password || "").length < 8) return Promise.reject(fail("weakPw"));
      return call("POST", "/auth/v1/signup" + redirect(), { email: email, password: o.password, data: { display_name: name } }).then(function (j) {
        var s = fromToken(j);
        if (s) return start(s).then(function () { return { confirm: false }; });
        // Con confirmación por correo activada no hay sesión hasta abrir el enlace.
        return { confirm: true, email: email };
      });
    },
    // Sin argumentos abre la ventana de acceso (la registra index.html en api.open).
    signIn: function (o) {
      if (!o) { if (api.open) api.open("signin"); return Promise.resolve(null); }
      var email = String(o.email || "").trim();
      if (!okEmail(email)) return Promise.reject(fail("badEmail"));
      return call("POST", "/auth/v1/token?grant_type=password", { email: email, password: o.password }).then(function (j) { return start(fromToken(j)); });
    },
    signOut: function () {
      var t = S && S.access_token;
      store(null); P = null; emit();
      return t ? call("POST", "/auth/v1/logout", {}, t).catch(function () {}) : Promise.resolve();
    },
    resend: function (email) { return call("POST", "/auth/v1/resend" + redirect(), { type: "signup", email: String(email || "").trim() }); },
    resetPassword: function (email) {
      email = String(email || "").trim();
      if (!okEmail(email)) return Promise.reject(fail("badEmail"));
      return call("POST", "/auth/v1/recover" + redirect(), { email: email });
    },
    updatePassword: function (pw) {
      if (String(pw || "").length < 8) return Promise.reject(fail("weakPw"));
      return token().then(function (t) { if (!t) throw fail("expired"); return call("PUT", "/auth/v1/user", { password: pw }, t); });
    },
    updateName: function (name) {
      name = String(name || "").trim();
      if (name.length < 2 || name.length > 60) return Promise.reject(fail("badName"));
      if (!S) return Promise.reject(fail("expired"));
      return rest("profiles?id=eq." + encodeURIComponent(S.user.id), { method: "PATCH", body: { display_name: name }, prefer: "return=representation" })
        .then(function (r) { if (!r || !r.length) throw fail("other"); return loadProfile(); });
    },
    // Perfil público: { name, bio, pueblo } (solo los campos que cambian). pueblo "" = no mostrarlo.
    updateProfile: function (o) {
      if (!S) return Promise.reject(fail("expired"));
      var b = {};
      if ("name" in o) {
        var name = String(o.name || "").trim();
        if (name.length < 2 || name.length > 60) return Promise.reject(fail("badName"));
        b.display_name = name;
      }
      if ("bio" in o) {
        var bio = String(o.bio || "").trim();
        if (bio.length > 280) return Promise.reject(fail("badBio"));
        b.bio = bio || null;
      }
      if ("pueblo" in o) b.municipality = o.pueblo || null;
      if (!Object.keys(b).length) return Promise.resolve(P);
      return rest("profiles?id=eq." + encodeURIComponent(S.user.id), { method: "PATCH", body: b, prefer: "return=representation" })
        .then(function (r) { if (!r || !r.length) throw fail("other"); return loadProfile(); });
    },
    deleteAccount: function () {
      return rest("rpc/delete_my_account", { method: "POST", body: {} }).then(function () { store(null); P = null; emit(); });
    },
    reloadProfile: loadProfile,
    rest: rest,
    token: token,
    // Lo que trajo el enlace del correo: { type: "signup" | "recovery" | "error", code }
    arrival: null,
    open: null, // index.html: open("signin" | "signup" | "account")
    _setFetch: function (f) { fetchImpl = f; }
  };

  // Enlace del correo: #access_token=…&type=signup|recovery, o #error=…
  function readHash() {
    var h = root.location && root.location.hash || "";
    if (!/(^#|&)(access_token|error_code|error)=/.test(h)) return null;
    var q = {}; h.slice(1).split("&").forEach(function (kv) { var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); });
    try { root.history.replaceState(null, "", root.location.pathname + root.location.search); } catch (x) {}
    return q;
  }

  try { var saved = JSON.parse(root.localStorage.getItem(KEY) || "null"); if (saved && saved.access_token) S = saved; } catch (x) {}
  var q = readHash(), boot;
  if (q && q.access_token) {
    var s0 = fromToken(q);
    api.arrival = { type: q.type === "recovery" ? "recovery" : "signup" };
    boot = call("GET", "/auth/v1/user", null, s0.access_token)
      .then(function (u) { s0.user = { id: u.id, email: u.email }; return start(s0); })
      .catch(function () { api.arrival = { type: "error", code: "expired" }; });
  } else {
    if (q) api.arrival = { type: "error", code: q.error_code === "otp_expired" ? "linkExpired" : "other" };
    boot = S ? (S.expires_at * 1000 - Date.now() < 60000 ? refresh() : Promise.resolve()).then(function () { schedule(); return loadProfile(); }).catch(function () { emit(); }) : Promise.resolve();
  }
  api.ready = boot.then(function () { return api.state(); }, function () { return api.state(); });
  root.BateyAuth = api;
})(typeof window !== "undefined" ? window : globalThis);
