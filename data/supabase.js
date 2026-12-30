// Lee de Supabase los datos del cuatrienio 2025–2029 y los aplica sobre
// window.PR_DATA (data/data.js), que queda como respaldo si la base de datos
// no responde.
//
// La clave es la «publicable» de Supabase: está hecha para ir en el navegador
// y solo permite lo que las reglas de la base de datos dejan hacer al público
// (leer). Nunca poner aquí la clave service_role ni contraseñas.
(function (root) {
  var CONFIG = {
    url: "https://kwdvjvjrytftmzgrsfos.supabase.co",
    key: "sb_publishable_h8bMJ7LTtYtWmsIrPnuUNA_vjFrbQpL",
    term: "2025-2029",
    timeoutMs: 5000,
    // Copias exactas de los PDF oficiales (Cloudflare R2, lectura pública)
    docs: "https://pub-54c6b93b7d4340bf9b06094a3c9b8c01.r2.dev"
  };

  function get(path, fetchImpl, signal) {
    return fetchImpl(CONFIG.url + "/rest/v1/" + path, {
      headers: { apikey: CONFIG.key, Accept: "application/json" }, signal: signal
    }).then(function (r) {
      if (!r.ok) throw new Error("Supabase " + r.status + " en " + path.split("?")[0]);
      return r.json();
    });
  }

  // Tras un rato sin uso o con muchos pedidos a la vez, la base puede pasarse de su límite de 3 s y responder 500 a todo por
  // unos segundos (visto el 29 dic. 2026: «Fuentes» salió del respaldo JSON, sin las colecciones de la app). Se intenta otra vez.
  var RETRY_MS = 900;
  function again(fn) {
    return fn().catch(function () { return new Promise(function (ok) { setTimeout(ok, RETRY_MS); }).then(fn); });
  }
  // Solo el total de una consulta (Content-Range)
  function count(path, fetchImpl) {
    return again(function () {
      return fetchImpl(CONFIG.url + "/rest/v1/" + path + "&limit=1", { headers: { apikey: CONFIG.key, Accept: "application/json", Prefer: "count=exact" } }).then(function (r) {
        var n = r.ok ? rowsTotal(r) : null; if (n == null) throw new Error("Supabase " + r.status + " en " + path.split("?")[0]);
        return n;
      });
    });
  }

  var SEAT = { district: "d", at_large: "al", added: "al" };
  var SEN_VOTE = { yes: "y", no: "n", abstain: "a" };
  var HOUSE_VOTE = { yes: "y", no: "n", abstain: "a", absent: "ab" };

  // Integrantes: la base de datos manda en nombre, partido, escaño y cargo;
  // de data.js se conservan solo los extras de presentación (enlace al perfil,
  // municipios del distrito y notas).
  function applyMembers(D, body, rows) {
    var key = body + "-2025", M = D.members && D.members[key];
    if (!M) return 0;
    var old = {}, order = {};
    M.members.forEach(function (m, i) { old[m.name] = m; order[m.name] = i; });
    var list = rows.map(function (r) {
      var name = r.people.full_name, prev = old[name] || {}, m = {};
      ["url", "url_ok", "places", "note_en", "note_es", "foto", "contacto", "comisiones"].forEach(function (k) { if (prev[k] !== undefined) m[k] = prev[k]; });
      m.name = name;
      m.party = r.party_code === "IND" ? "Ind." : r.party_code;
      m.seat = SEAT[r.seat_type];
      if (r.seat_type === "added") m.added = true;
      if (r.seat_type === "district") { if (body === "senate") m.area = r.district; else m.district = Number(r.district); }
      var role = (r.leadership_roles || [])[0];
      if (role) { m.role_es = role.title_es; m.role_en = role.title_en; }
      return m;
    });
    list.sort(function (a, b) { return (order[a.name] == null ? 1e6 : order[a.name]) - (order[b.name] == null ? 1e6 : order[b.name]); });
    M.members = list;
    return list.length;
  }

  // Votaciones: los votos y conteos salen de la base de datos; descripciones
  // y estados siguen en data.js por ahora.
  function applyVotes(D, calls) {
    var by = {};
    calls.forEach(function (c) { by[c.chamber + "|" + c.measures.code + "|" + c.voted_on] = c; });
    var n = 0;
    (D.senVotes && D.senVotes.term === "2025" ? D.senVotes.list : []).forEach(function (v) {
      var c = by["senate|" + v.m + "|" + v.d]; if (!c) return;
      var map = {};
      c.roll_call_votes.forEach(function (x) { if (SEN_VOTE[x.value]) map[x.people.full_name] = SEN_VOTE[x.value]; });
      v.v = map; n++;
    });
    (D.houseBills && D.houseBills.term === "2025" ? D.houseBills.list : []).forEach(function (v) {
      var c = by["house|" + v.m + "|" + v.d]; if (!c) return;
      if (c.yes_count == null && c.no_count == null && c.absent_count == null) v.t = null;
      else { var t = {}; if (c.yes_count != null) t.y = c.yes_count; if (c.no_count != null) t.n = c.no_count; if (c.abstain_count != null) t.a = c.abstain_count; if (c.absent_count != null) t.ab = c.absent_count; v.t = t; }
      var nv = {}, any = false;
      c.roll_call_votes.forEach(function (x) { if (HOUSE_VOTE[x.value]) { nv[x.people.full_name] = HOUSE_VOTE[x.value]; any = true; } });
      if (any) v.nv = nv; else delete v.nv;
      n++;
    });
    return n;
  }

  // Documentos: cada medida de la página recibe la lista de sus PDF oficiales.
  // url = copia exacta en R2; original = URL oficial (la fuente).
  function docObj(r) {
    return {
      type: r.doc_type, title_es: r.title_es, title_en: r.title_en, date: r.event_on, file: r.file_name, bytes: r.bytes, path: r.storage_path,
      url: CONFIG.docs + "/" + r.storage_path.split("/").map(encodeURIComponent).join("/"),
      original: r.sources && r.sources.url
    };
  }
  function applyDocs(D, rows) {
    var by = {}, n = 0;
    rows.forEach(function (r) {
      var k = r.measures && r.measures.code; if (!k) return;
      (by[k] = by[k] || []).push(docObj(r));
    });
    [D.senVotes, D.houseBills].forEach(function (L) {
      (L && L.term === "2025" ? L.list : []).forEach(function (v) { if (by[v.m]) { v.docs = by[v.m]; n += by[v.m].length; } });
    });
    return n;
  }

  function load(D, fetchImpl) {
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    if (!fetchImpl || !D) return Promise.resolve({ source: "data.js", error: "sin fetch" });
    var ctl = root.AbortController ? new root.AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, CONFIG.timeoutMs);
    var t = encodeURIComponent(CONFIG.term);
    // Solo las medidas que la página ya presenta en las ventanas de cada cuerpo; las demás
    // votaciones se piden al abrir cada ley (votes()).
    var codes = [];
    [D.senVotes, D.houseBills].forEach(function (L) { (L && L.term === "2025" ? L.list : []).forEach(function (v) { if (codes.indexOf(v.m) < 0) codes.push(v.m); }); });
    var enCodes = "&measures.code=in.(" + codes.map(function (c) { return '"' + c.replace(/"/g, "") + '"'; }).map(encodeURIComponent).join(",") + ")";
    return Promise.all([
      get("memberships?select=body,party_code,seat_type,district,people(full_name),leadership_roles(title_es,title_en)&term_id=eq." + t + "&ends_on=is.null&order=id", fetchImpl, ctl && ctl.signal),
      get("roll_calls?select=chamber,voted_on,yes_count,no_count,abstain_count,absent_count,measures!inner(code),roll_call_votes(value,people(full_name))" + enCodes + "&order=id", fetchImpl, ctl && ctl.signal),
      // Documentos oficiales: si esta consulta falla, el resto sigue funcionando
      get("measure_documents?select=doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,measures!inner(code),sources(url)" + enCodes + "&order=event_on,id", fetchImpl, ctl && ctl.signal)
        .catch(function () { return []; })
    ]).then(function (res) {
      var mem = res[0], calls = res[1], docs = res[2];
      if (!mem.length) throw new Error("la base de datos no tiene integrantes del cuatrienio");
      var s = mem.filter(function (r) { return r.body === "senate"; }), h = mem.filter(function (r) { return r.body === "house"; });
      // Se trabaja sobre una copia: si algo falla a mitad, data.js queda intacto.
      var C = JSON.parse(JSON.stringify({ members: { "senate-2025": D.members["senate-2025"], "house-2025": D.members["house-2025"] }, senVotes: D.senVotes, houseBills: D.houseBills }));
      var info = { source: "supabase", senate: applyMembers(C, "senate", s), house: applyMembers(C, "house", h), votes: applyVotes(C, calls), docs: applyDocs(C, docs), at: new Date().toISOString() };
      D.members["senate-2025"] = C.members["senate-2025"]; D.members["house-2025"] = C.members["house-2025"];
      D.senVotes = C.senVotes; D.houseBills = C.houseBills;
      D._source = info;
      return info;
    }).catch(function (e) {
      D._source = { source: "data.js", error: String(e && e.message || e) };
      if (root.console) console.warn("Batey: se usan los datos locales (data/data.js). Motivo:", D._source.error);
      return D._source;
    }).then(function (info) { clearTimeout(timer); return info; });
  }

  // Poder Ejecutivo: leyes firmadas (con la ficha oficial y, si existe, el PDF guardado) y vetos.
  // Se pide solo al abrir la ventana de la gobernante.
  var govCache = null;
  function gov(fetchImpl) {
    if (govCache) return govCache;
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var docSel = "measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url))";
    // Si la base no contesta en 30 s, se corta la petición: así la pantalla dice que no respondió (y deja reintentar)
    // en vez de quedarse en «Cargando…» para siempre.
    var ctl = root.AbortController ? new root.AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    govCache = Promise.all([
      get("measures?select=id,code,law_number,title_es,signed_on,sources(url)," + docSel + "&law_number=not.is.null&order=signed_on.desc,id.desc", fetchImpl, ctl && ctl.signal),
      // Vetos: cada medida con un evento de veto en SUTRA (expreso o de bolsillo) y, si existe, el PDF del veto
      get("measures?select=code,title_es,status_es,status_en,veto_es,veto_on,sources(url)," + docSel + "&veto_on=not.is.null&order=veto_on.desc,code", fetchImpl, ctl && ctl.signal)
    ]).then(function (res) {
      clearTimeout(timer);
      var num = function (l) { var p = l.split("-"); return +p[1] * 10000 + +p[0]; };
      var laws = res[0].map(function (m) {
        var pdf = (m.measure_documents || []).filter(function (d) { return d.doc_type === "law"; }).map(docObj)[0] || null;
        return { id: m.id, code: m.code, law: m.law_number, title: m.title_es, signed: m.signed_on, ficha: m.sources && m.sources.url, pdf: pdf };
      }).sort(function (a, b) { return a.signed < b.signed ? 1 : a.signed > b.signed ? -1 : num(b.law) - num(a.law); });
      var vetoes = res[1].map(function (m) {
        var doc = (m.measure_documents || []).filter(function (d) { return d.doc_type === "veto"; }).map(docObj)[0] || null;
        return { code: m.code, kind: m.veto_es, date: m.veto_on, title: m.title_es, ficha: m.sources && m.sources.url, pdf: doc,
                 measure: { code: m.code, title_es: m.title_es, status_es: m.status_es, status_en: m.status_en } };
      });
      return { laws: laws, vetoes: vetoes };
    }).catch(function (e) { clearTimeout(timer); govCache = null; throw e; });
    return govCache;
  }

  // Nombramientos del gobernante ante la Asamblea Legislativa (SUTRA): cada uno con su estado, los votos
  // de cada confirmación y el PDF de cada evento del trámite. Si la base aún no tiene la tabla o no
  // responde, se leen de data/fuentes/nombramientos-2025.json y documentos-nombramientos-2025.json
  // (la misma lectura de SUTRA, guardada como evidencia).
  var apptCache = {};
  var APPT_ST = { en_tramite: "in_process", confirmado: "confirmed", rechazado: "rejected", retirado: "withdrawn", expirado: "expired" };
  function apptVote(y, n, a, x, d) { return y == null ? null : { y: y, n: n, a: a, x: x, date: d }; }
  function appointments(govId, fetchImpl) {
    if (apptCache[govId]) return apptCache[govId];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var sel = "sutra_id,code,title,nominee,position,filed_on,status,status_es,status_on,last_event_es,last_event_on," +
      "senate_yes,senate_no,senate_abstained,senate_absent,senate_vote_on,house_yes,house_no,house_abstained,house_absent,house_vote_on,sources(url)," +
      "appointment_documents(event_es,event_on,storage_path,file_name,bytes,sources(url))";
    var fromDb = getAll("appointments?select=" + sel + "&governor_id=eq." + encodeURIComponent(govId) + "&order=sutra_id.desc", fetchImpl).then(function (rows) {
      if (!rows.length) throw new Error("sin nombramientos en la base");
      return rows.map(function (r) {
        return { code: r.code, title: r.title, nominee: r.nominee, position: r.position, filed: r.filed_on, status: r.status, status_es: r.status_es, status_on: r.status_on,
          last: r.last_event_es && { ev: r.last_event_es, date: r.last_event_on }, ficha: r.sources && r.sources.url,
          senate: apptVote(r.senate_yes, r.senate_no, r.senate_abstained, r.senate_absent, r.senate_vote_on),
          house: apptVote(r.house_yes, r.house_no, r.house_abstained, r.house_absent, r.house_vote_on),
          docs: (r.appointment_documents || []).map(function (d) { return docObj({ doc_type: "appointment", title_es: d.event_es, title_en: d.event_es, event_on: d.event_on, storage_path: d.storage_path, file_name: d.file_name, bytes: d.bytes, sources: d.sources }); })
            .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }) };
      });
    });
    apptCache[govId] = fromDb.catch(function () {
      if (govId !== "gonzalez") return [];
      var js = function (f) { return fetchImpl(f).then(function (r) { if (!r.ok) throw new Error(f + " " + r.status); return r.json(); }); };
      return Promise.all([js("data/fuentes/nombramientos-2025.json"), js("data/fuentes/documentos-nombramientos-2025.json").catch(function () { return { documentos: [] }; })]).then(function (res) {
        var by = {};
        res[1].documentos.forEach(function (d) { (by[d.sutra_id] = by[d.sutra_id] || []).push(docObj({ doc_type: "appointment", title_es: d.evento, title_en: d.evento, event_on: d.fecha, storage_path: d.ruta, file_name: d.archivo, bytes: d.bytes, sources: { url: d.url } })); });
        var v = function (x) { return x ? apptVote(x.a_favor, x.en_contra, x.abstenidos, x.ausentes, x.fecha) : null; };
        return res[0].nombramientos.map(function (n) {
          return { code: n.codigo_sutra, title: n.titulo, nominee: n.nominado, position: n.cargo, filed: n.radicada, status: APPT_ST[n.estado] || "in_process",
            status_es: n.estado_evento, status_on: n.estado_fecha, last: n.ultimo_evento && { ev: n.ultimo_evento.evento, date: n.ultimo_evento.fecha }, ficha: n.ficha,
            senate: v(n.votos && n.votos.senado), house: v(n.votos && n.votos.camara),
            docs: (by[n.sutra] || []).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }) };
        });
      });
    }).catch(function (e) { delete apptCache[govId]; throw e; });
    return apptCache[govId];
  }

  // Votaciones de una medida (al abrir una ley): cada votación con sus totales, el voto de
  // cada legislador que se pudo leer del PDF oficial y ese PDF. note = lo que no se pudo leer.
  var VOTE = { yes: "y", no: "n", abstain: "a", absent: "x" };
  var votesCache = {};
  function votes(code, fetchImpl) {
    if (votesCache[code]) return votesCache[code];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var docSel = "measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url))";
    votesCache[code] = get("roll_calls?select=id,chamber,voted_on,outcome,yes_count,no_count,abstain_count,absent_count,note_es,note_en,sources(url),measures!inner(code),roll_call_votes(value,people(full_name))," + docSel +
      "&measures.code=eq." + encodeURIComponent(code) + "&order=voted_on,id", fetchImpl).then(function (rows) {
      return rows.map(function (r) {
        var v = {}; (r.roll_call_votes || []).forEach(function (x) { if (x.people && VOTE[x.value]) v[x.people.full_name] = VOTE[x.value]; });
        return {
          chamber: r.chamber, date: r.voted_on, outcome: r.outcome, note_es: r.note_es, note_en: r.note_en,
          count: { y: r.yes_count, n: r.no_count, a: r.abstain_count, x: r.absent_count }, votes: v, n: (r.roll_call_votes || []).length,
          doc: (r.measure_documents || []).map(docObj)[0] || null, source: r.sources && r.sources.url
        };
      });
    }).catch(function (e) { delete votesCache[code]; throw e; });
    return votesCache[code];
  }

  // Autores y coautores de una medida (al abrir una ley), en el orden de SUTRA, y si es una
  // medida de administración. person = nombre del legislador en la base (null si es la delegación
  // de un partido o no se pudo atar). Si la base aún no tiene la tabla o no responde, se leen de
  // data/fuentes/autores-leyes-2025.json (la misma lectura de SUTRA, guardada como evidencia).
  var authorsCache = {}, authorsFile = null;
  function authorObj(a) {
    return { role: a.role, person: a.person, name: a.name, title: a.title, chamber: a.chamber, party: a.party, group: !!a.group };
  }
  function authorsByCode(fetchImpl) {
    if (!authorsFile) authorsFile = fetchImpl("data/fuentes/autores-leyes-2025.json").then(function (r) {
      if (!r.ok) throw new Error("autores " + r.status); return r.json();
    }).then(function (j) {
      var by = {}; j.leyes.forEach(function (l) { by[l.medida] = l; }); return by;
    }).catch(function (e) { authorsFile = null; throw e; });
    return authorsFile;
  }
  function authorsFromFile(code, fetchImpl) {
    return authorsByCode(fetchImpl).then(function (by) {
      var l = by[code]; if (!l) return null;
      return { admin: l.administracion, source: l.ficha_medida, list: l.autores.map(function (a) {
        return authorObj({ role: a.rol === "coautor" ? "coauthor" : "author", person: a.persona, name: a.nombre_sutra, title: a.cargo_sutra, chamber: a.camara, party: a.partido, group: a.grupo });
      }) };
    });
  }
  function authors(code, fetchImpl) {
    if (authorsCache[code]) return authorsCache[code];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    authorsCache[code] = get("measures?select=admin_code,measure_sponsors(position,role,is_group,chamber,party_code,name_source,title_source,people(full_name),sources(url))" +
      "&measure_sponsors.order=position&code=eq." + encodeURIComponent(code), fetchImpl).then(function (rows) {
      var m = rows[0], S = (m && m.measure_sponsors) || [];
      if (!S.length) return authorsFromFile(code, fetchImpl);
      return { admin: m.admin_code, source: S[0].sources && S[0].sources.url, list: S.map(function (a) {
        return authorObj({ role: a.role, person: a.people && a.people.full_name, name: a.name_source, title: a.title_source, chamber: a.chamber, party: a.party_code, group: a.is_group });
      }) };
    }, function () { return authorsFromFile(code, fetchImpl); }).catch(function (e) { delete authorsCache[code]; throw e; });
    return authorsCache[code];
  }

  // Leyes de las que un legislador es autor o coautor (nombre como en la base), las más recientes
  // primero. Si la base aún no tiene la tabla, se leen de data/fuentes/autores-leyes-2025.json y se
  // completan con las leyes de la base (gov()).
  var authoredCache = {};
  function authored(name, fetchImpl) {
    if (authoredCache[name]) return authoredCache[name];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var sort = function (L) { return L.sort(function (a, b) { return a.signed < b.signed ? 1 : a.signed > b.signed ? -1 : 0; }); };
    function fromFile() {
      return Promise.all([authorsByCode(fetchImpl), gov(fetchImpl)]).then(function (r) {
        var by = r[0], laws = {}; r[1].laws.forEach(function (l) { laws[l.code] = l; });
        var out = [];
        Object.keys(by).forEach(function (code) {
          var x = by[code], a = x.autores.filter(function (a) { return a.persona === name; })[0], l = laws[code];
          if (a && l) out.push({ role: a.rol === "coautor" ? "coauthor" : "author", code: code, law: l.law, title: l.title, signed: l.signed, source: x.ficha_medida });
        });
        return sort(out);
      });
    }
    authoredCache[name] = get("measure_sponsors?select=role,sources(url),measures!inner(code,law_number,title_es,signed_on),people!inner(full_name)" +
      "&people.full_name=eq." + encodeURIComponent(name) + "&limit=2000", fetchImpl).then(function (rows) {
      return sort(rows.filter(function (r) { return r.measures.law_number; }).map(function (r) {
        return { role: r.role, code: r.measures.code, law: r.measures.law_number, title: r.measures.title_es, signed: r.measures.signed_on, source: r.sources && r.sources.url };
      }));
    }, fromFile).catch(function (e) { delete authoredCache[name]; throw e; });
    return authoredCache[name];
  }

  // Todas las medidas en las que un senador figura como autor o coautor (radicadas en el cuatrienio),
  // con su etapa y su último evento según SUTRA; las más recientes primero. Si la base aún no tiene
  // esas columnas, se leen de data/fuentes/medidas-senado-2025.json.
  var filedCache = {}, filedFile = {};
  // chamber: "senate" (por omisión) o "house": qué archivo leer si la base no responde.
  function filed(name, fetchImpl, chamber) {
    if (filedCache[name]) return filedCache[name];
    var file = chamber === "house" ? "data/fuentes/medidas-camara-2025.json" : "data/fuentes/medidas-senado-2025.json";
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var sort = function (L) { return L.sort(function (a, b) { return a.filed < b.filed ? 1 : a.filed > b.filed ? -1 : a.code < b.code ? 1 : -1; }); };
    function fromFile() {
      filedFile[file] = filedFile[file] || fetchImpl(file).then(function (r) {
        if (!r.ok) throw new Error("medidas " + r.status); return r.json();
      }).catch(function (e) { delete filedFile[file]; throw e; });
      return filedFile[file].then(function (F) {
        var out = [];
        F.medidas.forEach(function (m) {
          var a = m.autores.filter(function (a) { return a.persona === name; })[0];
          if (a) out.push({ role: a.rol === "coautor" ? "coauthor" : "author", code: m.medida, kind: m.tipo, filed: m.radicada, stage: m.etapa, stageOn: m.etapa_fecha,
            last: m.ultimo_evento && m.ultimo_evento.evento, lastOn: m.ultimo_evento && m.ultimo_evento.fecha, law: m.ley, title: m.titulo, admin: m.administracion, source: m.ficha_medida });
        });
        return sort(out);
      });
    }
    filedCache[name] = get("measure_sponsors?select=role,sources(url),measures!inner(code,law_number,title_es,admin_code,kind_es,filed_on,stage,stage_on,last_event_es,last_event_on),people!inner(full_name)" +
      "&people.full_name=eq." + encodeURIComponent(name) + "&measures.filed_on=not.is.null&limit=5000", fetchImpl).then(function (rows) {
      if (!rows.length) return fromFile();
      return sort(rows.map(function (r) {
        var m = r.measures;
        return { role: r.role, code: m.code, kind: m.kind_es, filed: m.filed_on, stage: m.stage, stageOn: m.stage_on, last: m.last_event_es, lastOn: m.last_event_on,
          law: m.law_number, title: m.title_es, admin: m.admin_code, source: r.sources && r.sources.url };
      }));
    }, fromFile).catch(function (e) { delete filedCache[name]; throw e; });
    return filedCache[name];
  }

  // Votaciones de un legislador: todas las votaciones finales de su cuerpo entre dos fechas
  // (su cuatrienio) y, en cada una, su voto si se pudo leer del PDF oficial (null si no).
  // Se pide solo al abrir la pantalla del legislador.
  var rcCache = {}, memberCache = {};
  function rollCalls(chamber, from, to, fetchImpl) {
    var k = chamber + "|" + from + "|" + to;
    if (rcCache[k]) return rcCache[k];
    rcCache[k] = getAll("roll_calls?select=id,voted_on,outcome,yes_count,no_count,abstain_count,absent_count,note_es,note_en,sources(url),roll_call_votes(count)," +
        "measures(code,law_number,title_es,title_en,status_es,status_en),measure_documents(doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url))" +
        "&chamber=eq." + chamber + "&voted_on=gte." + from + "&voted_on=lt." + to + "&order=voted_on.desc,id.desc", fetchImpl).catch(function (e) { delete rcCache[k]; throw e; });
    return rcCache[k];
  }
  function memberVotes(name, chamber, from, to, fetchImpl) {
    var k = name + "|" + chamber + "|" + from;
    if (memberCache[k]) return memberCache[k];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    memberCache[k] = Promise.all([
      rollCalls(chamber, from, to, fetchImpl),
      get("roll_call_votes?select=roll_call_id,value,people!inner(full_name)&people.full_name=eq." + encodeURIComponent(name) + "&limit=5000", fetchImpl)
    ]).then(function (res) {
      var mine = {}; res[1].forEach(function (x) { if (VOTE[x.value]) mine[x.roll_call_id] = VOTE[x.value]; });
      return res[0].map(function (r) {
        var m = r.measures || {}, d = (r.measure_documents || []).map(docObj)[0] || null;
        return {
          id: r.id, date: r.voted_on, outcome: r.outcome, code: m.code, law: m.law_number, title_es: m.title_es, title_en: m.title_en,
          status_es: m.status_es, status_en: m.status_en, event_es: d && d.title_es, event_en: d && d.title_en,
          count: { y: r.yes_count, n: r.no_count, a: r.abstain_count, x: r.absent_count }, note_es: r.note_es, note_en: r.note_en,
          vote: mine[r.id] || null, doc: d, source: r.sources && r.sources.url,
          // cuántos votos individuales se leyeron del PDF (0 = «sin registro individual» para todos)
          nind: r.roll_call_votes && r.roll_call_votes[0] ? r.roll_call_votes[0].count : 0
        };
      });
    }).catch(function (e) { delete memberCache[k]; throw e; });
    return memberCache[k];
  }

  // Órdenes ejecutivas de uno o más gobernantes (ids de data/data.js), las más recientes primero.
  // Cada una con su PDF guardado en R2 (doc) si existe; original = PDF oficial en docs.pr.gov.
  var ORDER_SEL = "id,number,title,signed_on,status,governor_id,storage_path,file_name,sha256,bytes,sources(url)";
  function orderObj(r) {
    var o = { id: r.id, number: r.number, title: r.title, signed: r.signed_on, status: r.status, gov: r.governor_id, original: r.sources && r.sources.url, doc: null };
    if (r.storage_path) {
      o.doc = docObj({ doc_type: "executive_order", title_es: "Orden ejecutiva " + r.number, title_en: "Executive order " + r.number, event_on: r.signed_on,
        storage_path: r.storage_path, file_name: r.file_name, bytes: r.bytes, sources: r.sources });
      o.doc.sha256 = r.sha256; o.doc.order = { id: r.id, number: r.number };
    }
    return o;
  }
  var ordersCache = {};
  function orders(govIds, fetchImpl) {
    var k = govIds.slice().sort().join(",");
    if (ordersCache[k]) return ordersCache[k];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    ordersCache[k] = getAll("executive_orders?select=" + ORDER_SEL + "&governor_id=in.(" + govIds.map(encodeURIComponent).join(",") + ")&order=signed_on.desc,number.desc", fetchImpl)
      .then(function (r) { return r.map(orderObj); }).catch(function (e) { delete ordersCache[k]; throw e; });
    return ordersCache[k];
  }

  // Enlaces entre órdenes: cuál enmienda o deroga a cuál, leído del título oficial de cada orden
  // («…para enmendar el Boletín Administrativo Núm. OE-2026-035…») y de la nota que el Departamento
  // de Estado añade al título de la orden afectada («…Enmendada por la Orden Ejecutiva Núm. OE-2026-056.»).
  // Solo cuenta un número OE-AAAA-N (o AAAA-N tras «Núm.») escrito justo después del verbo (sin otras palabras de por medio)
  // y que exista en el registro; nunca se adivina. La base devuelve solo las órdenes cuyo título
  // menciona una enmienda o derogación (title ~* …), unas 650.
  var LINK_RE = "enmend|enmiend|amend|derog|repeal|rescind|revoc|sin efecto";
  function eoKey(n) { var m = /^OE-(\d{4})-(\d+)$/i.exec(String(n || "").trim()); return m ? m[1] + "-" + (+m[2]) : null; }
  function orderRefs(title) {
    var out = [], t = String(title || ""), vr = /\b(enmend\w*|enmiend\w*|amend\w*|derog\w*|revoc\w*|repeal\w*|rescind\w*|(?:dej\w*\s+)?sin\s+efecto)/gi, v;
    // Palabras que pueden ir entre el verbo y el número («enmendar el Boletín Administrativo Núm.»)
    var gap = /^(?:[\s,.:;()–-]+|(?:t[eé]cnica|a|al|la|el|lo|los|las|del|de|y|and|the|of|por|mediante|by|bolet[a-záéíóúñ]*|administr[a-záéíóúñ]*|bulletins?|[oó]rden(?:es)?|ordenes|ejecut[a-záéíóúñ]*|executive|orders?|n[uú]m(?:s|ero|eros)?|nos?)(?![a-záéíóúñ]))/i;
    while ((v = vr.exec(t))) {
      // «…Núm. OE-2024-017, según enmendado por…» describe a la orden citada, no a esta
      if (/\b(seg[uú]n|as)\s+$/i.test(t.slice(0, v.index))) continue;
      var kind = /enm|amend/i.test(v[1]) ? "amends" : "repeals", i = vr.lastIndex, pas = false, any = false, n = 0;
      while (i < t.length && n++ < 40) {
        var rest = t.slice(i), m = /^OE[\s\-–]*(\d{4})[\s\-–]+(\d{1,3})(?!\d)/i.exec(rest) || (any || /n[uú]m\w*\W*$/i.test(t.slice(0, i)) ? /^(\d{4})-(\d{1,3})(?![\d-])/.exec(rest) : null);
        if (m) { out.push({ kind: kind, passive: pas, key: m[1] + "-" + (+m[2]) }); any = true; i += m[0].length; continue; }
        var g = gap.exec(rest); if (!g) break;
        if (/^(por|mediante|by)$/i.test(g[0].trim())) { if (any) break; pas = true; }
        i += g[0].length;
      }
    }
    return out;
  }
  // Devuelve { "2026-35": { amendedBy: [...], amends: [...], repealedBy: [...], repeals: [...] } }, cada
  // entrada { number, gov, signed } de la otra orden. Se descarta un enlace si las fechas no cuadran
  // (una orden no enmienda a otra firmada después).
  // rows: órdenes con título que menciona enmienda o derogación; all: número, fecha y gobernante de todas.
  function buildOrderLinks(rows, all) {
    var by = {}, L = {};
    (all || rows).forEach(function (r) { var k = eoKey(r.number); if (k && !by[k]) by[k] = r; });
    function add(k, f, o) { var x = L[k] || (L[k] = { amendedBy: [], amends: [], repealedBy: [], repeals: [] }); if (!x[f].some(function (y) { return y.number === o.number; })) x[f].push({ number: o.number, gov: o.governor_id, signed: o.signed_on }); }
    rows.forEach(function (r) {
      var me = eoKey(r.number); if (!me || by[me].number !== r.number) return;
      orderRefs(r.title).forEach(function (x) {
        var o = by[x.key]; if (!o || x.key === me) return;
        // activa: «r enmienda a o»; pasiva: «r fue enmendada por o»
        var src = x.passive ? o : r, dst = x.passive ? r : o;
        if (src.signed_on && dst.signed_on && src.signed_on < dst.signed_on) return;
        var sk = eoKey(src.number), dk = eoKey(dst.number);
        add(sk, x.kind, dst); add(dk, x.kind === "amends" ? "amendedBy" : "repealedBy", src);
      });
    });
    return L;
  }
  var linksCache = null;
  function orderLinks(fetchImpl) {
    if (linksCache) return linksCache;
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    function pages(q) { return getAll("executive_orders?select=" + q + "&order=signed_on,number", fetchImpl); }
    linksCache = Promise.all([
      pages("number,title,signed_on,governor_id&title=imatch." + encodeURIComponent(LINK_RE)),
      pages("number,signed_on,governor_id")
    ]).then(function (res) { return buildOrderLinks(res[0], res[1]); }).catch(function (e) { linksCache = null; throw e; });
    return linksCache;
  }

  // Calendario de la Cámara y el Senado: eventos desde hace `dias` días en adelante y el PDF de
  // cada sesión de esas fechas (Orden de los Asuntos, Calendario de Órdenes). Hora de Puerto Rico.
  var calCache = {};
  function hoyPR(menos) { return new Date(Date.now() - 4 * 3600e3 - (menos || 0) * 864e5).toISOString().slice(0, 10); }
  function calendar(fetchImpl, dias) { return calRange(fetchImpl, hoyPR(dias == null ? 21 : dias)); }
  // Un mes completo («2026-10»), para el calendario de mes de cada cuerpo
  function calMonth(ym, fetchImpl) { return calRange(fetchImpl, ym + "-01", new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5), 1)).toISOString().slice(0, 10)); }
  function calRange(fetchImpl, desde, antes) {
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var k = desde + "|" + (antes || "");
    if (calCache[k]) return calCache[k];
    calCache[k] = Promise.all([
      get("legislative_events?select=chamber,source_event_id,starts_on,starts_at,session_name,title,category,committee,place,chair,description,measure_codes,status,sources(url)" +
        "&starts_on=gte." + desde + (antes ? "&starts_on=lt." + antes : "") + "&order=starts_on,starts_at,source_event_id&limit=1000", fetchImpl),
      get("session_documents?select=chamber,kind,session_on,title,storage_path,file_name,bytes,sources(url)&session_on=gte." + desde + (antes ? "&session_on=lt." + antes : "") + "&order=session_on,kind,id", fetchImpl)
        .catch(function () { return []; })
    ]).then(function (res) {
      var docs = res[1].map(function (r) { var d = docObj({ doc_type: r.kind, title_es: r.title, title_en: r.title, event_on: r.session_on, storage_path: r.storage_path, file_name: r.file_name, bytes: r.bytes, sources: r.sources }); d.chamber = r.chamber; return d; });
      return {
        since: desde, today: hoyPR(0), docs: docs,
        events: res[0].map(function (r) {
          return { chamber: r.chamber, id: r.source_event_id, date: r.starts_on, time: r.starts_at ? r.starts_at.slice(0, 5) : null, session: r.session_name,
            title: r.title, category: r.category, committee: r.committee, place: r.place, chair: r.chair, description: r.description,
            measures: r.measure_codes || [], withdrawn: r.status === "withdrawn", url: r.sources && r.sources.url };
        })
      };
    }).catch(function (e) { delete calCache[k]; throw e; });
    return calCache[k];
  }

  // Repertorio de fuentes (agencia → producto → archivo): de la base de datos; si aún no responde
  // (p. ej., antes de que la migración llegue a main), del inventario publicado con la página,
  // data/fuentes/repertorio-fuentes.json, que es exactamente lo que carga la migración.
  var repCache = null;
  // Supabase entrega a lo sumo 1,000 filas por pedido: las tablas grandes se piden por páginas (orden único). La primera
  // trae el total y las demás se piden a la vez: una tras otra, el repertorio tardaba de 2.5 a 5.6 s (29 dic. 2026).
  function getAll(path, fetchImpl) {
    var page = function (off) { return again(function () { return get(path + "&limit=1000&offset=" + off, fetchImpl); }); };
    // Sin el total, una tras otra hasta la que venga incompleta
    var rest = function (out) { return page(out.length).then(function (r) { out = out.concat(r); return r.length === 1000 ? rest(out) : out; }); };
    return again(function () {
      return fetchImpl(CONFIG.url + "/rest/v1/" + path + "&limit=1000&offset=0", { headers: { apikey: CONFIG.key, Accept: "application/json", Prefer: "count=exact" } }).then(function (r) {
        if (!r.ok) throw new Error("Supabase " + r.status + " en " + path.split("?")[0]);
        return r.json().then(function (first) { return { first: first, total: rowsTotal(r) }; });
      });
    }).then(function (x) {
      if (x.first.length < 1000) return x.first;
      if (x.total == null) return rest(x.first);
      var P = []; for (var off = 1000; off < x.total; off += 1000) P.push(page(off));
      return Promise.all(P).then(function (L) { return x.first.concat.apply(x.first, L); });
    });
  }
  function rowsTotal(r) { var m = r.headers && r.headers.get && /\/(\d+)$/.exec(r.headers.get("Content-Range") || ""); return m ? +m[1] : null; }
  var REP_SEL = "id,title,category,product_type,agency_id,agency_listed,agency_note,proposed_agency_id,proposed_rule,frequency,frequency_from_calendar," +
    "last_period,last_upload,files_on_site,formats,url,external_urls,placement,law_citation,law_locator,law_url,origin,cited_in,sources(title,url,accessed_on,notes)";
  function repFromJson(R) {
    var inv = R.fuentes.inventario, cal = R.fuentes.calendario;
    var SI = { title: "Instituto de Estadísticas de Puerto Rico – productos estadísticos (inventario del sitio)", url: inv.sitio, accessed_on: inv.consultado, notes: "Archivo: " + inv.archivo };
    var SC = { title: "Instituto de Estadísticas de Puerto Rico – Calendario de Publicación de Estadísticas 2026", url: cal.url, accessed_on: cal.consultado, notes: "Página: " + cal.pagina + ". sha256 del .zip " + cal.sha256_zip + "; del .ics " + cal.sha256_ics + "." };
    var A = R.agencias.map(function (a) { return { id: a.id, name: a.nombre, kind: a.tipo, org_node: a.nodo, relation: a.relacion, note: a.nota }; });
    var rel = [], P = R.productos.map(function (p) {
      (p.calendario ? p.calendario.fechas : []).forEach(function (f) { rel.push({ product_id: p.id, scheduled_on: f[0], period_label: f[1], series: f[2], sources: SC }); });
      return { id: p.id, title: p.titulo, category: p.categoria || null, product_type: p.tipo || null, agency_id: p.agencia, agency_listed: p.agencia_listada || null,
        agency_note: p.agencia_nota || null, proposed_agency_id: p.propuesta ? p.propuesta.agencia : null, proposed_rule: p.propuesta ? p.propuesta.regla : null,
        frequency: p.frecuencia, frequency_from_calendar: !!p.frecuencia_calendario, last_period: p.ultimo_periodo, last_upload: p.ultima_subida,
        files_on_site: p.archivos, formats: p.formatos || null, url: p.url, external_urls: p.externos || [], placement: p.lugar === "estructura" ? "structure" : "archive",
        law_citation: p.ley ? p.ley.cita : null, law_locator: p.ley ? p.ley.lugar : null, law_url: p.ley ? p.ley.url : null, origin: "instituto", cited_in: [], sources: p.url ? SI : SC };
    });
    return { agencies: A, products: P, releases: rel, files: [], from: "json" };
  }
  // Fuentes que cita la app (data/fuentes/fuentes-citadas.json) sobre el repertorio leído del JSON
  function citadasFromJson(D0, C) {
    var have = {}, SB = { title: "Borinquen – fuentes que cita la app (data/data.js)", url: "https://github.com/edgaar37-maker/Batey/blob/main/data/fuentes/fuentes-citadas.json", accessed_on: C.generado };
    D0.agencies.forEach(function (a) { have[a.id] = 1; });
    C.entidades.forEach(function (a) { if (!have[a.id]) D0.agencies.push({ id: a.id, name: a.nombre, kind: a.tipo, org_node: a.nodo, relation: a.relacion, note: null }); });
    C.fuentes.forEach(function (f) {
      D0.products.push({ id: f.id, title: f.titulo, category: "Fuente citada", product_type: f.tipo, agency_id: f.entidad, url: f.url, external_urls: [], placement: "archive",
        files_on_site: 0, origin: "citada", cited_in: f.lugares, sources: SB });
      if (f.sha256) D0.files.push({ product_id: f.id, original_url: f.url, storage_path: f.ruta, file_name: f.url.split("/").pop(), sha256: f.sha256, bytes: f.bytes, format: f.formato, period_start: null, period_end: null, published_on: null, copied_at: f.copiado, note: null });
    });
    return D0;
  }
  function repertorio(fetchImpl) {
    if (repCache) return repCache;
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var json = function () {
      return Promise.all([
        fetchImpl("data/fuentes/repertorio-fuentes.json").then(function (r) { if (!r.ok) throw new Error("repertorio " + r.status); return r.json(); }),
        fetchImpl("data/fuentes/estadisticas-archivos.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
        fetchImpl("data/fuentes/estadisticas-inconsistencias.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
        fetchImpl("data/fuentes/fuentes-citadas.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
      ]).then(function (res) {
        var D0 = repFromJson(res[0]), A = res[1], NT = (res[2] && res[2].archivos) || {};
        if (A) Object.keys(A.productos).forEach(function (pid) {
          A.productos[pid].archivos.forEach(function (f) {
            if (f.sha256) D0.files.push({ product_id: pid, original_url: f.url, storage_path: f.ruta, file_name: f.archivo, sha256: f.sha256, bytes: f.bytes, format: f.formato, period_start: null, period_end: f.fecha, published_on: null, copied_at: f.copiado, note: NT[f.url] || null });
          });
        });
        if (res[3]) citadasFromJson(D0, res[3]);
        D0.files.sort(function (a, b) { return (b.period_end || "") < (a.period_end || "") ? -1 : 1; });
        return D0;
      });
    };
    repCache = Promise.all([
      again(function () { return get("source_agencies?select=id,name,kind,org_node,relation,note&order=id", fetchImpl); }),
      getAll("source_products?select=" + REP_SEL + "&or=(agency_id.is.null,agency_id.neq.osl,url.is.null,url.not.like." + MED_URL + ")&order=title,id", fetchImpl),
      getAll("source_releases?select=product_id,series,scheduled_on,period_label,sources(title,url,accessed_on,notes)&order=scheduled_on,product_id,series", fetchImpl),
      count("source_products?select=id&" + MED_Q, fetchImpl)
    ]).then(function (res) {
      if (!res[1].length) throw new Error("repertorio vacío");
      // Los archivos (miles) se piden al abrir la ficha de cada informe: repFiles(id).
      return { agencies: res[0], products: res[1], releases: res[2], files: null, from: "db", medN: res[3] };
    }).catch(function () { return json(); }).catch(function (e) { repCache = null; throw e; });
    return repCache;
  }

  // Las páginas de medidas en SUTRA (unas 6,000 de las 7,300 fuentes) van plegadas en «Fuentes»: el repertorio solo
  // trae cuántas son (medN) y se piden aquí cuando alguien las abre, las busca o llega a una por un ⓘ.
  var MED_URL = "*sutra.oslpr.org/medidas/*", MED_Q = "agency_id=eq.osl&url=like." + MED_URL, medRepCache = null;
  function repMedidas(fetchImpl) {
    if (medRepCache) return medRepCache;
    medRepCache = getAll("source_products?select=" + REP_SEL + "&" + MED_Q + "&order=title,id", fetchImpl || (root.fetch && root.fetch.bind(root)))
      .catch(function (e) { medRepCache = null; throw e; });
    return medRepCache;
  }

  // Archivos copiados de un informe. Supabase entrega a lo sumo 1,000 filas por pedido: se pide por páginas.
  var FILE_SEL = "product_id,original_url,storage_path,file_name,sha256,bytes,format,period_start,period_end,published_on,copied_at,note";
  function repFiles(id, fetchImpl) {
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    return getAll("source_files?select=" + FILE_SEL + "&product_id=eq." + encodeURIComponent(id) + "&order=period_end.desc.nullslast,file_name,original_url", fetchImpl);
  }

  // Datos extraídos de los informes con las recetas de extracción (solo los publicados): de la base;
  // si no responde, de data/fuentes/datos-extraidos.json (lo mismo que carga la migración).
  var datosCache = null;
  var DATO_SEL = "id,recipe_id,field,org_node,value_num,period,product_id,original_url,page,locator,quote,method,model,note,reviewed,extraction_recipes(title,note),source_files(storage_path,sha256,file_name)";
  function datos(fetchImpl) {
    if (datosCache) return datosCache;
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var json = function () {
      return Promise.all([
        fetchImpl("data/fuentes/datos-extraidos.json").then(function (r) { if (!r.ok) throw new Error("datos " + r.status); return r.json(); }),
        fetchImpl("data/fuentes/recetas-extraccion.json").then(function (r) { return r.ok ? r.json() : { recetas: [] }; })
      ]).then(function (res) {
        var R = {}; res[1].recetas.forEach(function (r) { R[r.id] = { title: r.titulo, note: r.nota }; });
        return res[0].valores.filter(function (v) { return v.estado === "publicado"; }).map(function (v) {
          return { id: v.id, recipe_id: v.receta, field: v.campo, org_node: v.entidad, value_num: v.valor, period: v.periodo, product_id: v.producto, original_url: v.url,
            page: v.pagina, locator: v.ubicacion, quote: v.cita, method: v.metodo, model: v.modelo, note: v.nota, reviewed: v.revisado || null, extraction_recipes: R[v.receta] || null,
            source_files: v.ruta ? { storage_path: v.ruta, sha256: v.sha256, file_name: v.archivo } : null };
        });
      });
    };
    datosCache = getAll("extracted_values?select=" + DATO_SEL + "&status=eq.publicado&order=id", fetchImpl)
      .then(function (r) { if (!r.length) throw new Error("sin datos"); return r; })
      .catch(function () { return json(); })
      .then(function (L) { L.forEach(function (v) { v.value_num = Number(v.value_num); }); return L; })
      .catch(function (e) { datosCache = null; throw e; });
    return datosCache;
  }

  // Series de la pestaña Economía (tablas economic_series y economic_values): solo fuentes oficiales, cada cifra
  // con su documento y su lugar. Si la base no responde en 5 s, se leen de data/fuentes/economia-series.json.
  var econCache = null;
  function econ(fetchImpl) {
    if (econCache) return econCache;
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var json = function () {
      return fetchImpl("data/fuentes/economia-series.json").then(function (r) { if (!r.ok) throw new Error("series " + r.status); return r.json(); }).then(function (E) {
        var out = [];
        Object.keys(E.series).forEach(function (k) { E.series[k].puntos.forEach(function (p) {
          out.push({ series_id: k, year: p.a, value_num: p.v, status: p.e, product_id: p.producto, original_url: p.url, storage_path: p.ruta, sha256: p.sha256, page: p.pagina, locator: p.lugar }); }); });
        return out;
      });
    };
    var late = new Promise(function (_, no) { setTimeout(function () { no(new Error("sin respuesta")); }, CONFIG.timeoutMs); });
    econCache = Promise.race([getAll("economic_values?select=series_id,year,value_num,status,product_id,original_url,storage_path,sha256,page,locator&org_node=is.null&series_id=not.like.presupuesto*&order=id", fetchImpl), late])
      .then(function (r) { if (!r.length) throw new Error("sin datos"); return r; })
      .catch(json)
      .then(function (L) { L.forEach(function (v) { v.value_num = Number(v.value_num); }); return L; })
      .catch(function (e) { econCache = null; throw e; });
    return econCache;
  }

  // Reglamentos de las agencias (Registro de Reglamentos del Departamento de Estado; tabla regulations).
  // o = { q: texto (número, agencia o título; sin importar acentos), status: "active" | "amended" | "repealed" | "all",
  //       org: id de la entidad del organigrama, limit, offset }. Devuelve { rows, total, from }.
  // Si la base no responde, lee data/fuentes/reglamentos-estado.json (y su inventario de PDF) y filtra aquí.
  var REG_SEL = "number,agency,org_node,title,filed_on,filed_text,status,status_es,pdf_url,pdf_en_url,regulation_documents(language,storage_path,bytes,sources(url))";
  var REG_ST = { activo: "active", enmendado: "amended", derogado: "repealed" };
  var REG_URL = "http://app.estado.gobierno.pr/ReglamentosOnLine/ReglOnLine.aspx";
  function regFold(s) { return String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function regDoc(r, d) {
    var file = d.storage_path.split("/").pop();
    return { type: "regulation", title_es: "Reglamento " + r.number + (d.language === "en" ? " (en inglés)" : ""), title_en: "Regulation " + r.number + (d.language === "en" ? " (English)" : " (Spanish)"),
      date: r.filed_on, file: file, bytes: d.bytes, path: d.storage_path, lang: d.language,
      url: CONFIG.docs + "/" + d.storage_path.split("/").map(encodeURIComponent).join("/"), original: d.sources && d.sources.url };
  }
  function regObj(r) {
    var docs = (r.regulation_documents || []).map(function (d) { return regDoc(r, d); });
    return { number: r.number, agency: r.agency, org: r.org_node, title: r.title, filed: r.filed_on, filedText: r.filed_text, status: r.status, statusEs: r.status_es,
      pdf: r.pdf_url, pdfEn: r.pdf_en_url, doc: docs.filter(function (d) { return d.lang === "es"; })[0] || null, docEn: docs.filter(function (d) { return d.lang === "en"; })[0] || null, source: REG_URL };
  }
  var regJson = null;
  function regFromJson(o, fetchImpl) {
    if (!regJson) regJson = Promise.all([
      fetchImpl("data/fuentes/reglamentos-estado.json").then(function (r) { if (!r.ok) throw new Error("reglamentos " + r.status); return r.json(); }),
      fetchImpl("data/fuentes/documentos-reglamentos-estado.json").then(function (r) { return r.ok ? r.json() : { documentos: [] }; }, function () { return { documentos: [] }; }),
      fetchImpl("data/fuentes/reglamentos-agencias.json").then(function (r) { return r.ok ? r.json() : { revisadas: {} }; }, function () { return { revisadas: {} }; })
    ]).then(function (res) {
      var docs = {}, igual = {}, rev = res[2].revisadas || {};
      ((root.PR_DATA && root.PR_DATA.org && root.PR_DATA.org.nodes) || []).forEach(function (n) { igual[regFold(n.es)] = n.id; });
      res[1].documentos.forEach(function (d) { (docs[d.reglamento + "|" + d.agencia] = docs[d.reglamento + "|" + d.agencia] || []).push({ language: d.idioma, storage_path: d.ruta, bytes: d.bytes, sources: { url: d.url } }); });
      return res[0].reglamentos.filter(function (r) { return !r.retirado; }).map(function (r) {
        var x = regObj({ number: r.numero, agency: r.agencia, org_node: rev[r.agencia] || igual[regFold(r.agencia)] || null, title: r.titulo, filed_on: r.radicado, filed_text: r.radicado_texto,
          status: REG_ST[(r.estatus || "").toLowerCase()] || null, status_es: r.estatus || null, pdf_url: r.pdf, pdf_en_url: r.pdf_ingles, regulation_documents: docs[r.numero + "|" + r.agencia] || [] });
        x.search = regFold(r.numero + " " + r.agencia + " " + r.titulo); return x;
      }).sort(function (a, b) { return (b.filed || "") < (a.filed || "") ? -1 : (b.filed || "") > (a.filed || "") ? 1 : 0; });
    }).catch(function (e) { regJson = null; throw e; });
    return regJson.then(function (all) {
      var w = regFold(o.q).split(" ").filter(Boolean);
      var list = all.filter(function (r) {
        return (!o.status || o.status === "all" || r.status === o.status) && (!o.org || r.org === o.org) && w.every(function (x) { return r.search.indexOf(x) >= 0; });
      });
      var off = o.offset || 0;
      return { rows: list.slice(off, off + (o.limit || 20)), total: list.length, from: "json" };
    });
  }
  function regulations(o, fetchImpl) {
    o = o || {}; fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var p = ["select=" + REG_SEL, "removed_on=is.null", "order=filed_on.desc.nullslast,id.desc", "limit=" + (o.limit || 20), "offset=" + (o.offset || 0)];
    if (o.status && o.status !== "all") p.push("status=eq." + encodeURIComponent(o.status));
    if (o.org) p.push("org_node=eq." + encodeURIComponent(o.org));
    var w = regFold(o.q).split(" ").filter(Boolean);
    if (w.length) p.push("and=(" + w.map(function (x) { return "search.ilike.*" + encodeURIComponent(x) + "*"; }).join(",") + ")");
    return fetchImpl(CONFIG.url + "/rest/v1/regulations?" + p.join("&"), { headers: { apikey: CONFIG.key, Accept: "application/json", Prefer: "count=exact" } })
      .then(function (r) {
        if (!r.ok) throw new Error("Supabase " + r.status + " en regulations");
        var cr = /\/(\d+)$/.exec(r.headers.get("Content-Range") || "");
        return r.json().then(function (rows) { return { rows: rows.map(regObj), total: cr ? +cr[1] : rows.length, from: "db" }; });
      })
      .catch(function (e) { if (o.soloBase) throw e; return regFromJson(o, fetchImpl); });
  }

  // Leyes de los cuatrienios anteriores (1993 a 2024, SUTRA; tabla past_laws). Son miles: se piden por partes.
  // o = { from, to: fechas de firma [from, to), q: texto (número, medida o título; sin importar acentos), law: número exacto,
  //       nature: naturaleza o "pend", subject: título de las LPRA, limit, offset }. Devuelve { rows, total }.
  var PAST_SEL = "sutra_id,law_number,measure_code,title_es,signed_on,nature,nature_pending,subject,doc_path,doc_url,doc_file,doc_bytes,votes,notes";
  var PAST_FICHA = "https://sutra.oslpr.org/prontuarios/leyes-aprobadas/";
  function pastObj(r) {
    var ficha = PAST_FICHA + r.sutra_id, d = r.doc_path && { type: "law", title_es: "Ley firmada", title_en: "Signed law", date: r.signed_on, file: r.doc_file, bytes: r.doc_bytes, path: r.doc_path,
      url: CONFIG.docs + "/" + r.doc_path.split("/").map(encodeURIComponent).join("/"), original: r.doc_url };
    var pdf = d && /\.pdf$/.test(r.doc_path) ? d : null;
    return { past: true, sutra: r.sutra_id, code: r.measure_code || "", law: r.law_number, title: r.title_es, signed: r.signed_on, ficha: ficha, pdf: pdf, word: pdf ? null : d,
      cl: { n: r.nature || [], m: r.subject, pend: r.nature_pending ? ["naturaleza"] : [] }, votes: r.votes || [], note: r.notes };
  }
  function pastLaws(o, fetchImpl) {
    o = o || {}; fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var p = ["select=" + PAST_SEL, "order=signed_on.desc,law_seq.desc,sutra_id.desc", "limit=" + (o.limit || 50), "offset=" + (o.offset || 0)];
    if (o.from) p.push("signed_on=gte." + o.from);
    if (o.to) p.push("signed_on=lt." + o.to);
    if (o.law) p.push("law_number=eq." + encodeURIComponent(o.law));
    if (o.nature === "pend") p.push("nature_pending=is.true"); else if (o.nature) p.push("nature=cs.{" + encodeURIComponent(o.nature) + "}");
    if (o.subject) p.push("subject=eq." + encodeURIComponent(o.subject));
    var w = regFold(o.q).split(" ").filter(Boolean);
    if (w.length) p.push("and=(" + w.map(function (x) { return "search.ilike.*" + encodeURIComponent(x) + "*"; }).join(",") + ")");
    return fetchImpl(CONFIG.url + "/rest/v1/past_laws?" + p.join("&"), { headers: { apikey: CONFIG.key, Accept: "application/json", Prefer: "count=exact" } }).then(function (r) {
      if (!r.ok) throw new Error("Supabase " + r.status + " en past_laws");
      var cr = /\/(\d+)$/.exec(r.headers.get("Content-Range") || "");
      return r.json().then(function (rows) { return { rows: rows.map(pastObj), total: cr ? +cr[1] : rows.length }; });
    });
  }
  // Totales de un cuatrienio por naturaleza y materia, para los filtros: { total, pending, nature: {k: n}, subject: {t: n} }
  var facetCache = {};
  function pastFacets(from, to, fetchImpl) {
    var k = from + to; fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    if (!facetCache[k]) facetCache[k] = get("rpc/past_laws_facets?desde=" + from + "&hasta=" + to, fetchImpl).catch(function (e) { delete facetCache[k]; throw e; });
    return facetCache[k];
  }

  // Proyectos de ley en trámite (función tramite de la base): los que todavía no son ley y siguen vivos según SUTRA,
  // los más avanzados primero. o = { step: paso o "", q, limit, offset } → { all, total, steps: {paso: n}, rows }.
  // Si la base no responde (o aún no tiene la función), se leen los dos archivos de medidas y se filtra aquí con la misma regla.
  var TRAM_STEPS = ["fortaleza", "ambos", "conferencia", "devuelto", "cuerpo", "comision", "sin_accion", "radicada", "negativo"], tramFile = null;
  function tramStep(stage, last, com) {
    if (stage === "comision" && (com === "sin_accion" || com === "negativo")) return com;
    if (stage === "gobernador") return /^Enviado /i.test(last || "") ? "fortaleza" : "devuelto";
    if (stage === "aprobada_ambos") return /^(Se accede a Conferenciar|Se solicita Comité de Conferencia)/i.test(last || "") ? "conferencia" : "ambos";
    if (stage === "aprobada_senado" || stage === "aprobada_camara") return "cuerpo";
    return stage === "comision" || stage === "radicada" ? stage : null;
  }
  function tramite(o, fetchImpl) {
    o = o || {}; fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var lim = o.limit || 50, off = o.offset || 0;
    function fromFile() {
      if (!tramFile) tramFile = Promise.all(["senado", "camara"].map(function (c) {
        return fetchImpl("data/fuentes/medidas-" + c + "-2025.json").then(function (r) { if (!r.ok) throw new Error("medidas " + r.status); return r.json(); });
      })).then(function (F) {
        var by = {};
        F.forEach(function (f) { f.medidas.forEach(function (m) {
          if (!/^Proyecto (del Senado|de la Cámara)$/.test(m.tipo) || m.ley) return;
          var e = m.ultimo_evento || {}, s = tramStep(m.etapa, e.evento, m.comision); if (!s) return;
          by[m.sutra] = { id: null, sutra: m.sutra, code: m.medida, title: m.titulo, filed: m.radicada, stage: m.etapa, step: s, last: e.evento, lastOn: e.fecha, source: m.ficha_medida, find: regFold(m.medida + " " + m.titulo) };
        }); });
        return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) {
          return TRAM_STEPS.indexOf(a.step) - TRAM_STEPS.indexOf(b.step) || (a.lastOn === b.lastOn ? b.sutra - a.sutra : (a.lastOn || "") < (b.lastOn || "") ? 1 : -1);
        });
      }).catch(function (e) { tramFile = null; throw e; });
      return tramFile.then(function (L) {
        var w = regFold(o.q).split(" ").filter(Boolean), steps = {};
        var f = L.filter(function (m) { return w.every(function (x) { return m.find.indexOf(x) >= 0; }); });
        f.forEach(function (m) { steps[m.step] = (steps[m.step] || 0) + 1; });
        if (o.step) f = f.filter(function (m) { return o.step.split(",").indexOf(m.step) >= 0; });
        return { all: L.length, total: f.length, steps: steps, rows: f.slice(off, off + lim) };
      });
    }
    return get("rpc/tramite?" + (o.step ? "paso=" + o.step + "&" : "") + "q=" + encodeURIComponent(o.q || "") + "&lim=" + lim + "&desde=" + off, fetchImpl).then(function (r) { if (!r || !r.rows) throw new Error("tramite"); return r; }).catch(fromFile);
  }

  // Informes de comisión y entirillados de un proyecto en trámite (fila de tramite()), los más recientes primero.
  // Si la base no responde, el inventario data/fuentes/documentos-informes-2025.json.
  var infCache = {}, infFile = null;
  function billReports(b, fetchImpl) {
    if (infCache[b.sutra]) return infCache[b.sutra];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    function fromFile() {
      if (!infFile) infFile = fetchImpl("data/fuentes/documentos-informes-2025.json").then(function (r) { if (!r.ok) throw new Error("informes " + r.status); return r.json(); }).catch(function (e) { infFile = null; throw e; });
      return infFile.then(function (j) {
        return j.documentos.filter(function (d) { return d.sutra_id === b.sutra; }).map(function (d) {
          return docObj({ doc_type: d.tipo, title_es: d.evento, title_en: d.titulo_en, event_on: d.fecha, file_name: d.archivo, bytes: d.bytes, storage_path: d.ruta, sources: { url: d.url } });
        });
      });
    }
    var p = b.id ? get("measure_documents?select=doc_type,title_es,title_en,event_on,storage_path,file_name,bytes,sources(url)&doc_type=eq.committee_report&measure_id=eq." + b.id + "&order=event_on.desc,id", fetchImpl)
      .then(function (R) { return R.map(docObj); }).catch(fromFile) : fromFile();
    infCache[b.sutra] = p.catch(function (e) { delete infCache[b.sutra]; throw e; });
    return infCache[b.sutra];
  }

  // Informes de auditoría de la Oficina del Contralor (búsqueda oficial de informes de la OCPR; tabla audit_reports).
  // o = { q: texto (número, entidad o título; sin importar acentos), kind: tipo literal de la OCPR o "all",
  //       org: id de la entidad del organigrama, limit, offset }. Devuelve { rows, total, from }.
  // Si la base no responde, lee data/fuentes/contralor-informes.json (y su inventario de PDF) y filtra aquí.
  var AUD_SEL = "ocpr_id,number,title,kind,entity,branch,org_node,published_on,published_text,period_from,period_to,pdf_url,audit_report_documents(storage_path,bytes,sources(url))";
  var AUD_URL = "https://iapconsulta.ocpr.gov.pr/";
  function audObj(r) {
    var d = (r.audit_report_documents || [])[0] || null;
    return { id: r.ocpr_id, number: r.number, title: r.title, kind: r.kind, entity: r.entity, branch: r.branch, org: r.org_node, published: r.published_on, publishedText: r.published_text,
      from: r.period_from, to: r.period_to, pdf: r.pdf_url, source: AUD_URL,
      doc: d ? { type: "audit", title_es: "Informe " + r.number + " del Contralor", title_en: "Comptroller report " + r.number, date: r.published_on, file: d.storage_path.split("/").pop(), bytes: d.bytes, path: d.storage_path,
        url: CONFIG.docs + "/" + d.storage_path.split("/").map(encodeURIComponent).join("/"), original: d.sources && d.sources.url } : null };
  }
  var audJson = null;
  function audFromJson(o, fetchImpl) {
    if (!audJson) audJson = Promise.all([
      fetchImpl("data/fuentes/contralor-informes.json").then(function (r) { if (!r.ok) throw new Error("informes " + r.status); return r.json(); }),
      fetchImpl("data/fuentes/documentos-contralor-informes.json").then(function (r) { return r.ok ? r.json() : { documentos: [] }; }, function () { return { documentos: [] }; }),
      fetchImpl("data/fuentes/contralor-entidades.json").then(function (r) { return r.ok ? r.json() : { revisadas: {} }; }, function () { return { revisadas: {} }; })
    ]).then(function (res) {
      var docs = {}, igual = {}, rev = res[2].revisadas || {};
      ((root.PR_DATA && root.PR_DATA.org && root.PR_DATA.org.nodes) || []).forEach(function (n) { igual[regFold(n.es)] = n.id; });
      res[1].documentos.forEach(function (d) { docs[d.id] = [{ storage_path: d.ruta, bytes: d.bytes, sources: { url: d.url } }]; });
      return res[0].informes.filter(function (r) { return !r.retirado; }).map(function (r) {
        var x = audObj({ ocpr_id: r.id, number: r.numero, title: r.titulo, kind: r.tipo, entity: r.entidad, branch: r.rama, org_node: rev[r.entidad] || igual[regFold(r.entidad)] || null,
          published_on: r.publicado, published_text: r.publicado_texto, period_from: r.desde, period_to: r.hasta, pdf_url: r.url, audit_report_documents: docs[r.id] || [] });
        x.search = regFold(r.numero + " " + r.entidad + " " + r.titulo); return x;
      });
    }).catch(function (e) { audJson = null; throw e; });
    return audJson.then(function (all) {
      var w = regFold(o.q).split(" ").filter(Boolean);
      var list = all.filter(function (r) {
        return (!o.kind || o.kind === "all" || r.kind === o.kind) && (!o.org || r.org === o.org) && (!o.entity || r.entity === o.entity) && w.every(function (x) { return r.search.indexOf(x) >= 0; });
      });
      var off = o.offset || 0;
      return { rows: list.slice(off, off + (o.limit || 20)), total: list.length, from: "json" };
    });
  }
  function audits(o, fetchImpl) {
    o = o || {}; fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var p = ["select=" + AUD_SEL, "removed_on=is.null", "order=published_on.desc.nullslast,number.desc", "limit=" + (o.limit || 20), "offset=" + (o.offset || 0)];
    if (o.kind && o.kind !== "all") p.push("kind=eq." + encodeURIComponent(o.kind));
    if (o.org) p.push("org_node=eq." + encodeURIComponent(o.org));
    // Entidad exacta tal como la escribe la OCPR (p. ej., «MUNICIPIO DE PONCE», en la ficha de cada alcalde)
    if (o.entity) p.push("entity=eq." + encodeURIComponent(o.entity));
    var w = regFold(o.q).split(" ").filter(Boolean);
    if (w.length) p.push("and=(" + w.map(function (x) { return "search.ilike.*" + encodeURIComponent(x) + "*"; }).join(",") + ")");
    return fetchImpl(CONFIG.url + "/rest/v1/audit_reports?" + p.join("&"), { headers: { apikey: CONFIG.key, Accept: "application/json", Prefer: "count=exact" } })
      .then(function (r) {
        if (!r.ok) throw new Error("Supabase " + r.status + " en audit_reports");
        var cr = /\/(\d+)$/.exec(r.headers.get("Content-Range") || "");
        return r.json().then(function (rows) { return { rows: rows.map(audObj), total: cr ? +cr[1] : rows.length, from: "db" }; });
      })
      .catch(function (e) { if (o.soloBase) throw e; return audFromJson(o, fetchImpl); });
  }

  // Documentos de la Junta de Supervisión Fiscal (biblioteca oficial; tablas oversight_documents y oversight_files).
  // o = { list: "biblioteca" | "presupuesto" | "contratos" | "leyes", q: texto (sin importar acentos ni idioma),
  //       type: [tipo en español, tipo en inglés] (biblioteca), org: id de la entidad del organigrama, date: AAAA-MM-DD, limit, offset }.
  // Devuelve { rows, total, from }; cada fila trae sus archivos (copia en R2 si ya está; si no, el enlace de la Junta).
  // Si la base no responde, lee data/fuentes/jsf-documentos.json (y su inventario de copias) y filtra aquí.
  var JSF_SEL = "list,fomb_key,doc_date,title_es,title_en,category_es,category_en,type_es,type_en,entity,org_node,counterpart,fiscal_year,amount,status,law,urls,response_urls,detail";
  var JSF_URL = "https://juntasupervision.pr.gov/documentos/";
  function jsfFile(u, role, F) {
    var c = F[u];
    return { role: role, original: u, path: c ? c.storage_path : null, bytes: c ? c.bytes : null, name: c ? c.file_name : null,
      url: c ? CONFIG.docs + "/" + c.storage_path.split("/").map(encodeURIComponent).join("/") : null };
  }
  function jsfObj(r, F) {
    var files = (r.urls || []).map(function (u) { return jsfFile(u, r.list === "presupuesto" ? "solicitud" : "documento", F); })
      .concat((r.response_urls || []).map(function (u) { return jsfFile(u, "respuesta", F); }));
    return { list: r.list, key: r.fomb_key, date: r.doc_date, title_es: r.title_es, title_en: r.title_en, cat_es: r.category_es, cat_en: r.category_en,
      type_es: r.type_es, type_en: r.type_en, entity: r.entity, org: r.org_node, counterpart: r.counterpart, fy: r.fiscal_year, amount: r.amount == null ? null : +r.amount,
      status: r.status, law: r.law, detail: r.detail || null, files: files, source: JSF_URL };
  }
  var jsfJson = null;
  function jsfFromJson(o, fetchImpl) {
    if (!jsfJson) jsfJson = Promise.all([
      fetchImpl("data/fuentes/jsf-documentos.json").then(function (r) { if (!r.ok) throw new Error("jsf " + r.status); return r.json(); }),
      fetchImpl("data/fuentes/documentos-jsf.json").then(function (r) { return r.ok ? r.json() : { documentos: [] }; }, function () { return { documentos: [] }; }),
      fetchImpl("data/fuentes/jsf-entidades.json").then(function (r) { return r.ok ? r.json() : { revisadas: {} }; }, function () { return { revisadas: {} }; })
    ]).then(function (res) {
      var F = {}, igual = {}, rev = res[2].revisadas || {}, out = [];
      ((root.PR_DATA && root.PR_DATA.org && root.PR_DATA.org.nodes) || []).forEach(function (n) { igual[regFold(n.en)] = n.id; igual[regFold(n.es)] = n.id; });
      res[1].documentos.forEach(function (d) { F[d.fuente] = { storage_path: d.ruta, bytes: d.bytes, file_name: d.archivo }; });
      ["biblioteca", "presupuesto", "contratos", "leyes"].forEach(function (l) {
        (res[0][l] || []).forEach(function (r) {
          if (r.retirado) return;
          var x = jsfObj({ list: l, fomb_key: r.id, doc_date: r.fecha, title_es: r.titulo_es || null, title_en: l === "leyes" ? r.ley + " – " + (r.tipo_en || "Review") : r.titulo_en || null,
            category_es: r.categoria_es || null, category_en: r.categoria_en || null, type_es: r.tipo_es || null, type_en: r.tipo_en || null, entity: r.entidad || null,
            org_node: r.entidad ? rev[r.entidad] || igual[regFold(r.entidad)] || null : null, counterpart: r.contraparte || null, fiscal_year: r.ano_fiscal || null,
            amount: r.monto, status: r.estatus || null, law: r.ley || null, urls: l === "presupuesto" ? r.solicitud : r.url ? [r.url] : [], response_urls: l === "presupuesto" ? r.respuesta : [],
            detail: l === "leyes" ? { aprobada: r.aprobada, certificada: r.certificada, revisada: r.revisada, impacto: r.impacto, evaluacion: r.evaluacion } : null }, F);
          x.search = regFold([r.titulo_es, r.titulo_en, r.tipo_es, r.tipo_en, r.categoria_es, r.categoria_en, r.entidad, r.contraparte, r.ano_fiscal, r.ley, r.estatus].filter(Boolean).join(" "));
          out.push(x);
        });
      });
      return out;
    }).catch(function (e) { jsfJson = null; throw e; });
    return jsfJson.then(function (all) {
      var w = regFold(o.q).split(" ").filter(Boolean);
      var list = all.filter(function (r) {
        return (!o.list || r.list === o.list) && (!o.date || r.date === o.date) && (!o.org || r.org === o.org) && (!o.type || r.type_es === o.type[0] || r.type_en === o.type[1]) && w.every(function (x) { return r.search.indexOf(x) >= 0; });
      });
      list.sort(function (a, b) { return (b.date || "") < (a.date || "") ? -1 : (b.date || "") > (a.date || "") ? 1 : 0; });
      var off = o.offset || 0;
      return { rows: list.slice(off, off + (o.limit || 20)), total: list.length, from: "json" };
    });
  }
  function jsf(o, fetchImpl) {
    o = o || {}; fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var p = ["select=" + JSF_SEL, "removed_on=is.null", "order=doc_date.desc.nullslast,id.desc", "limit=" + (o.limit || 20), "offset=" + (o.offset || 0)];
    if (o.list) p.push("list=eq." + encodeURIComponent(o.list));
    if (o.date) p.push("doc_date=eq." + encodeURIComponent(o.date));
    if (o.org) p.push("org_node=eq." + encodeURIComponent(o.org));
    if (o.type) p.push("or=(type_es.eq." + encodeURIComponent('"' + o.type[0] + '"') + ",type_en.eq." + encodeURIComponent('"' + o.type[1] + '"') + ")");
    var w = regFold(o.q).split(" ").filter(Boolean);
    if (w.length) p.push("and=(" + w.map(function (x) { return "search.ilike.*" + encodeURIComponent(x) + "*"; }).join(",") + ")");
    var H = { headers: { apikey: CONFIG.key, Accept: "application/json" } };
    return fetchImpl(CONFIG.url + "/rest/v1/oversight_documents?" + p.join("&"), { headers: { apikey: CONFIG.key, Accept: "application/json", Prefer: "count=exact" } })
      .then(function (r) {
        if (!r.ok) throw new Error("Supabase " + r.status + " en oversight_documents");
        var cr = /\/(\d+)$/.exec(r.headers.get("Content-Range") || "");
        return r.json().then(function (rows) {
          var U = []; rows.forEach(function (x) { (x.urls || []).concat(x.response_urls || []).forEach(function (u) { if (U.indexOf(u) < 0) U.push(u); }); });
          var fp = U.length ? fetchImpl(CONFIG.url + "/rest/v1/oversight_files?select=original_url,storage_path,bytes,file_name&original_url=in.(" +
            U.map(function (u) { return encodeURIComponent('"' + u.replace(/"/g, '\\"') + '"'); }).join(",") + ")", H).then(function (r2) { return r2.ok ? r2.json() : []; }, function () { return []; }) : Promise.resolve([]);
          return fp.then(function (fs) {
            var F = {}; fs.forEach(function (f) { F[f.original_url] = f; });
            return { rows: rows.map(function (x) { return jsfObj(x, F); }), total: cr ? +cr[1] : rows.length, from: "db" };
          });
        });
      })
      .catch(function (e) { if (o.soloBase) throw e; return jsfFromJson(o, fetchImpl); });
  }

  // Búsqueda del encabezado: medidas sin número de ley y órdenes ejecutivas (función buscar, en español y sin acentos)
  var buscarCache = {};
  function buscar(q, n, fetchImpl) {
    var k = q + "|" + (n || 10);
    if (buscarCache[k]) return buscarCache[k];
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    return (buscarCache[k] = get("rpc/buscar?q=" + encodeURIComponent(q) + "&n=" + (n || 10), fetchImpl).catch(function (e) { delete buscarCache[k]; throw e; }));
  }

  // Cuántos registros tiene hoy cada base del repertorio (pantalla «Fuentes»). Solo el total; si una no responde, va sin número.
  var basesP = null;
  function basesN(fetchImpl) {
    if (basesP) return basesP;
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var T = { reglamentos: "regulations?", auditorias: "audit_reports?", "jsf-biblioteca": "oversight_documents?list=eq.biblioteca&", "jsf-presupuesto": "oversight_documents?list=eq.presupuesto&", "jsf-contratos": "oversight_documents?list=eq.contratos&", "jsf-leyes": "oversight_documents?list=eq.leyes&" }, out = {};
    return (basesP = Promise.all(Object.keys(T).map(function (k) {
      return count(T[k] + "removed_on=is.null&select=id", fetchImpl).then(function (n) { out[k] = n; }, function () { basesP = null; });
    })).then(function () { return out; }));
  }
  // Una orden ejecutiva por su número (p. ej., «OE-2025-042»), con su documento
  function order(num, fetchImpl) {
    return get("executive_orders?select=" + ORDER_SEL + "&number=eq." + encodeURIComponent(num) + "&limit=1", fetchImpl || (root.fetch && root.fetch.bind(root))).then(function (r) { return r[0] ? orderObj(r[0]) : null; });
  }

  // En qué gasta una agencia (agency_spending): por concepto y por programa, tres años. Sin entidad (null), las que no
  // tienen una propia en el organigrama. Si la base no responde, se lee de data/fuentes/gasto-agencias.json.
  var gastoC = {};
  function gasto(id, fetchImpl) {
    if (gastoC[id]) return gastoC[id];
    var cod = /^x(\d{3})$/.exec(id || ""); // «x040»: una agencia sin entidad propia, por su código de la OGP
    fetchImpl = fetchImpl || (root.fetch && root.fetch.bind(root));
    var json = function () {
      return fetchImpl("data/fuentes/gasto-agencias.json").then(function (r) { if (!r.ok) throw new Error("gasto " + r.status); return r.json(); }).then(function (G) {
        var out = [], d = G.documento;
        G.entidades.filter(function (e) { return cod ? e.codigo === cod[1] : id ? e.nodos.indexOf(id) >= 0 : !e.nodos.length; }).forEach(function (e) {
          var pon = function (kind, code, name, V, n) { V.forEach(function (v, i) { out.push({ agency_code: e.codigo, agency_name: e.nombre, org_nodes: e.nodos, kind: kind, code: code, name: name, year: G.anios[i], amount_k: v, lines: n, product_id: d.producto, original_url: d.url, locator: "Hoja «" + d.hoja.trim() + "», agencia " + e.codigo + ", filas " + e.filas[0] + " a " + e.filas[1] }); }); };
          pon("total", "TOTAL", "Total", e.total, null);
          if (id) { e.conceptos.forEach(function (c) { pon("concepto", c[0], c[1], c.slice(2, 5), c[5]); }); e.programas.forEach(function (c) { pon("programa", c[0], c[1], c.slice(2, 5), c[5]); }); }
        });
        return out;
      });
    };
    var late = new Promise(function (_, no) { setTimeout(function () { no(new Error("sin respuesta")); }, CONFIG.timeoutMs); });
    gastoC[id] = Promise.race([getAll("agency_spending?select=agency_code,agency_name,org_nodes,kind,code,name,year,amount_k,lines,product_id,original_url,locator&" + (cod ? "agency_code=eq." + cod[1] : id ? "org_nodes=cs.{" + encodeURIComponent(id) + "}" : "org_nodes=eq.{}&kind=eq.total") + "&order=id", fetchImpl), late])
      .then(function (r) { if (!r.length) throw new Error("sin datos"); return r; }).catch(json)
      .catch(function (e) { delete gastoC[id]; throw e; });
    return gastoC[id];
  }

  root.BateySupabase = { basesN: basesN, order: order, buscar: buscar, appointments: appointments, repFiles: repFiles, repMedidas: repMedidas, datos: datos, econ: econ, gasto: gasto, load: load, gov: gov, orders: orders, orderLinks: orderLinks, buildOrderLinks: buildOrderLinks, orderRefs: orderRefs, eoKey: eoKey, calendar: calendar, calMonth: calMonth, hoyPR: hoyPR, orderObj: orderObj, ORDER_SEL: ORDER_SEL, votes: votes, authors: authors, authored: authored, filed: filed, memberVotes: memberVotes, docObj: docObj, repertorio: repertorio, pastLaws: pastLaws, pastFacets: pastFacets, tramite: tramite, billReports: billReports, tramStep: tramStep, regulations: regulations, regFold: regFold, audits: audits, jsf: jsf, config: CONFIG };
  if (root.PR_DATA && !root.BATEY_NO_AUTOLOAD) root.BATEY_READY = load(root.PR_DATA);
})(typeof window !== "undefined" ? window : globalThis);
