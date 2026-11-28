// Marks a quiz lead when she clicks through to the 40-Day Family Table, reaches checkout, or pays.
// Called by the quiz results page, the sales page and the welcome page with the lead id the submit function returned.
// Env: COACH_SLUG. Only these three events are accepted, and only for a lead that already exists.
const { getStore, connectLambda } = require("@netlify/blobs");
const EVENTS = new Set(["results_click", "checkout_click", "paid", "dm_click", "vsl_play", "seen", "seen2", "watch", "watchtime"]);
const res = (c, b) => ({ statusCode: c, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(b) });
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return res(405, { error: "POST only" });
  connectLambda(event);
  let p; try { p = JSON.parse(event.body || "{}"); } catch (e) { return res(400, { error: "Bad JSON" }); }
  const { COACH_SLUG } = process.env;
  if (COACH_SLUG && p.coach && p.coach !== COACH_SLUG) return res(403, { error: "Wrong site" });
  const id = String(p.id || ""), ev = String(p.ev || "");
  if (!/^[\w-]{10,60}$/.test(id) || !EVENTS.has(ev)) return res(400, { error: "Bad request" });
  try {
    const store = getStore("leads");
    const row = await store.get(id, { type: "json" });
    if (!row) return res(404, { error: "No such lead" });
    if (ev === "watch") {   // how much of the video she watched: 25, 50, 75 or 100 (percent)
      const w = [25, 50, 75, 100].includes(+p.p) ? +p.p : 0;
      if (w && (!row.watched || w > row.watched.p)) { row.watched = { p: w, at: new Date().toISOString() }; await store.setJSON(id, row); }
      return res(200, { ok: true });
    }
    if (ev === "watchtime") {   // seconds she actually had the video playing (s), furthest point reached (to), video length (len)
      const n = v => Math.max(0, Math.min(36000, Math.round(+v || 0)));
      const s = n(p.s), to = n(p.to), len = n(p.len), w = row.watchtime || {};
      if (s > (w.s || 0) || to > (w.to || 0)) { row.watchtime = { s: Math.max(s, w.s || 0), to: Math.max(to, w.to || 0), len: len || w.len || 0, at: new Date().toISOString() }; await store.setJSON(id, row); }
      return res(200, { ok: true });
    }
    if (ev === "seen2") {   // furthest section, current list of 16 (see SECTIONS in admin/index.html)
      const i = Math.max(0, Math.min(40, parseInt(p.i, 10) || 0));
      if (i && (!row.furthest2 || i > row.furthest2.i)) { row.furthest2 = { i, at: new Date().toISOString() }; await store.setJSON(id, row); }
      return res(200, { ok: true });
    }
    if (ev === "seen") {   // first version (14 sections, Nov 28 only); kept so older pages still save   // furthest section of the sales page she reached (1 = her result ... 14 = free guide at the bottom)
      const i = Math.max(0, Math.min(30, parseInt(p.i, 10) || 0));
      if (i && (!row.furthest || i > row.furthest.i)) { row.furthest = { i, at: new Date().toISOString() }; await store.setJSON(id, row); }
      return res(200, { ok: true });
    }
    row.events = row.events || {};
    if (!row.events[ev]) { row.events[ev] = new Date().toISOString(); await store.setJSON(id, row); }
    return res(200, { ok: true });
  } catch (e) { return res(502, { error: "Could not update" }); }
};
