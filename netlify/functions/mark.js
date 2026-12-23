// Marks a quiz lead when she clicks through to the 40-Day Family Table, reaches checkout, or pays.
// Called by the quiz results page, the sales page and the welcome page with the lead id the submit function returned.
// Env: COACH_SLUG. Only the events in EVENTS are accepted, and only for a lead that already exists.
const { getStore, connectLambda } = require("@netlify/blobs");
const EVENTS = new Set(["results_click", "checkout_click", "paid", "dm_click", "vsl_play", "seen", "seen2", "watch", "watchtime", "products_click", "guide_click"]);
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
    if (ev === "products_click") {   // not-a-fit page: which smaller product she opened (ebook, academy, bundle)
      const k = ["ebook", "academy", "bundle"].includes(p.product) ? p.product : "other";
      row.products = Object.assign({}, row.products || {}); if (!row.products[k]) row.products[k] = new Date().toISOString();
      row.events = row.events || {}; if (!row.events.products_click) row.events.products_click = row.products[k];
      await store.setJSON(id, row); return res(200, { ok: true });
    }
    if (ev === "guide_click" && /^[a-z0-9-]{2,30}$/.test(String(p.guide || ""))) {   // one of the free guides in assets/kayla/guides.js
      row.guides = Object.assign({}, row.guides || {}); if (!row.guides[p.guide]) { row.guides[p.guide] = new Date().toISOString(); await store.setJSON(id, row); }
      return res(200, { ok: true });
    }
    row.events = row.events || {};
    /* price step (bf, holiday, last, earlyaccess) and pay-in-full vs plan, for "package" and "cash collected" in the admin */
    const TIERS = ["earlyaccess", "bf", "holiday", "xmas", "last"];
    const tier = TIERS.includes(String(p.tier || "")) ? String(p.tier) : "", plan = +p.plan === 1;
    let changed = false;
    if (ev === "checkout_click" && (tier || "plan" in p)) { row.checkout = { tier: tier || (row.checkout || {}).tier || "", plan, at: new Date().toISOString() }; changed = true; }
    if (ev === "paid" && !row.purchase) { row.purchase = { tier: tier || (row.checkout || {}).tier || "", plan: "plan" in p ? plan : !!(row.checkout || {}).plan, payments: 1, by: "welcome", at: new Date().toISOString() }; changed = true; }
    if (!row.events[ev]) { row.events[ev] = new Date().toISOString(); changed = true; }
    if (changed) await store.setJSON(id, row);
    return res(200, { ok: true });
  } catch (e) { return res(502, { error: "Could not update" }); }
};
