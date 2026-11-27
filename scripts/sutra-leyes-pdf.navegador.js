// Localiza y verifica el PDF de cada ley firmada en SUTRA (se ejecuta en la consola del
// navegador con una página de https://sutra.oslpr.org abierta: SUTRA no responde desde
// servidores en la nube). Para cada ley de data/fuentes/leyes-2025-2028-sutra.json abre su
// ficha (/prontuarios/leyes-aprobadas/<id>), toma el PDF del trámite «Ley Núm.», lo descarga
// y calcula su SHA-256. Resultado: TSV (ley, id, fecha, trámite, archivo, sha256, bytes) que
// se convierte en inventario con scripts/manifiesto_leyes.py.
// Uso: definir `IDS = [["1-2025", 153232], ...]` (ley, id de la ficha) y pegar este archivo.
(async (IDS) => {
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
  async function intentar(fn) { for (let i = 1; ; i++) { try { return await fn(); } catch (e) { if (i >= 3) throw e; await pausa(2000 * i); } } }
  async function ficha(id) {
    const h = await intentar(async () => { const r = await fetch("/prontuarios/leyes-aprobadas/" + id); if (!r.ok) throw new Error(r.status); return r.text(); });
    const doc = new DOMParser().parseFromString(h, "text/html");
    const h2 = [...doc.querySelectorAll("h2")].find((x) => x.textContent.trim() === "Trámites");
    const ev = [];
    if (h2) h2.closest("div.divide-y").querySelectorAll("dt").forEach((dt) => {
      const dd = dt.nextElementSibling;
      ev.push([dt.textContent.trim(), dd.textContent.replace(/\s+/g, " ").trim(), [...dd.querySelectorAll("a")].map((a) => a.getAttribute("href"))]);
    });
    return ev;
  }
  async function huella(u) {
    const b = new Uint8Array(await intentar(async () => { const r = await fetch(encodeURI(u)); if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }));
    if (String.fromCharCode(...b.slice(0, 4)) !== "%PDF") throw new Error("no es un PDF: " + u);
    const d = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
    return [[...d].map((x) => x.toString(16).padStart(2, "0")).join(""), b.length];
  }
  const filas = [], cola = [...IDS];
  async function trabajador() {
    while (cola.length) {
      const [ley, id] = cola.shift();
      for (const [fecha, tramite, enlaces] of (await ficha(id)).filter((e) => /^Ley N/.test(e[1])))
        for (const h of enlaces.filter((x) => /\.pdf$/i.test(x))) {
          const [sha, bytes] = await huella(h);
          filas.push([ley, id, fecha, tramite, h.replace(`/SutraFilesGen/${id}/`, ""), sha, bytes].join("\t"));
        }
    }
  }
  await Promise.all([1, 2, 3, 4].map(trabajador));
  return filas.join("\n");
})(IDS);
