// Admin API. Checks the PIN, then returns every lead in this site's Blobs store.
// Env vars: ADMIN_PIN (what the coach types to sign in), COACH_SLUG, optional COACH_NAME.
const { getStore, connectLambda } = require("@netlify/blobs");
const json = (status, body) => ({ statusCode: status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) });

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  connectLambda(event);   // required for classic (Lambda-style) functions to reach Netlify Blobs
  const { ADMIN_PIN, COACH_SLUG, COACH_NAME } = process.env;
  if (!ADMIN_PIN) return json(500, { error: "Admin is not configured. Set ADMIN_PIN." });
  let p; try { p = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { error: "Bad JSON" }); }
  const pin = String(p.pin || "").trim();
  if (!pin || pin !== String(ADMIN_PIN)) {
    await new Promise(r => setTimeout(r, 600)); // slow down guessing
    return json(401, { error: "That PIN isn\u2019t right." });
  }
  /* Delete one lead (admin only, behind the same PIN). Removes it from the store for good. */
  if (p.action === "followed") {   // Kayla marks that she has messaged this lead (on true) or undoes it (on false)
    const id = String(p.id || ""); if (!/^[\w-]{10,60}$/.test(id)) return json(400, { error: "Bad lead id" });
    try { const store = getStore("leads"); const row = await store.get(id, { type: "json" }); if (!row) return json(404, { error: "That lead is gone." });
      const VIA = ["text", "email", "whatsapp", "instagram", "call"];   // how Kayla reached her
      if (p.round !== undefined) {   // text list: tick (or untick) her for one text campaign without losing older follow-up notes
        const r = String(p.round); if (!/^[\w-]{2,24}$/.test(r)) return json(400, { error: "Bad round" });
        row.rounds = Object.assign({}, row.rounds || {});
        if (p.on) { const now = new Date().toISOString(); row.rounds[r] = now; row.followed_at = row.followed_at || now;
          row.followed_via = [...new Set([...(row.followed_via || []), ...(Array.isArray(p.via) ? p.via.filter(v => VIA.includes(v)) : [])])]; }
        else { if (row.followed_at && row.followed_at === row.rounds[r]) { delete row.followed_at; delete row.followed_via; } delete row.rounds[r]; }
        await store.setJSON(id, row); return json(200, { lead: row });
      }
      if (p.on) { row.followed_at = row.followed_at || new Date().toISOString(); if (Array.isArray(p.via)) row.followed_via = p.via.filter(v => VIA.includes(v)); }
      else { delete row.followed_at; delete row.followed_via; }
      await store.setJSON(id, row); return json(200, { lead: row });
    } catch (e) { return json(502, { error: "Could not update the lead", detail: String(e.message || e) }); }
  }
  if (p.action === "sale") {   // the 48-hour sale switch: on = 48 hours from now (never past the day doors close), off = back to the normal price
    try { const store = getStore("settings"); const cap = Date.parse("2026-12-31T23:59:59-05:00"), now = Date.now();
      if (!p.on) { await store.setJSON("sale", { ends: null, off_at: new Date().toISOString() }); return json(200, { sale: null }); }
      if (now >= cap) return json(400, { error: "Doors have closed for this group." });
      const old = await store.get("sale", { type: "json" });
      if (old && Date.parse(old.ends) > now) return json(200, { sale: old });   // already running: a second tap never adds time
      const sale = { started: new Date(now).toISOString(), ends: new Date(Math.min(now + 48 * 36e5, cap)).toISOString() };
      await store.setJSON("sale", sale); return json(200, { sale });
    } catch (e) { return json(502, { error: "Could not change the sale", detail: String(e.message || e) }); }
  }
  if (p.action === "paid") {   // Kayla closed her in the DMs, or she paid on a different phone: mark (or unmark) by hand
    const id = String(p.id || ""); if (!/^[\w-]{10,60}$/.test(id)) return json(400, { error: "Bad lead id" });
    try { const store = getStore("leads"); const row = await store.get(id, { type: "json" }); if (!row) return json(404, { error: "That lead is gone." });
      row.events = row.events || {};
      const TIERS = ["earlyaccess", "bf", "holiday", "xmas", "last"];
      if (p.on) {
        if (!row.events.paid) { row.events.paid = new Date().toISOString(); row.paid_by_hand = true; }
        if (p.purchase && typeof p.purchase === "object") {   // package she bought and payments received so far (set or corrected in the admin)
          const q = p.purchase, prev = row.purchase || {};
          row.purchase = { tier: TIERS.includes(q.tier) ? q.tier : (prev.tier || ""), plan: !!q.plan, payments: Math.max(1, Math.min(3, parseInt(q.payments, 10) || 1)), by: prev.by === "welcome" ? "welcome" : "hand", at: prev.at || new Date().toISOString(), edited: new Date().toISOString() };
        }
      }
      else { delete row.events.paid; delete row.paid_by_hand; delete row.purchase; }
      await store.setJSON(id, row); return json(200, { lead: row });
    } catch (e) { return json(502, { error: "Could not update the lead", detail: String(e.message || e) }); }
  }
  if (p.action === "delete") {
    const id = String(p.id || "");
    if (!/^[\w-]{10,60}$/.test(id)) return json(400, { error: "Bad lead id" });
    try {
      const store = getStore("leads");
      const row = await store.get(id, { type: "json" });
      if (!row) return json(404, { error: "That lead is already gone." });
      await store.delete(id);
      return json(200, { deleted: id });
    } catch (e) { return json(502, { error: "Could not delete the lead", detail: String(e.message || e) }); }
  }
  try {
    const store = getStore("leads");   // default consistency: classic functions cannot do strong reads
    const { blobs } = await store.list();
    const keys = blobs.map(b => b.key).sort().reverse().slice(0, 2000);   // newest first (keys start with the timestamp)
    const leads = (await Promise.all(keys.map(k => store.get(k, { type: "json" }).catch(() => null)))).filter(Boolean);
    const sale = await getStore("settings").get("sale", { type: "json" }).catch(() => null);
    return json(200, { sale, coach: { slug: COACH_SLUG || "coach", name: COACH_NAME || COACH_SLUG || "Leads" }, leads });
  } catch (e) { return json(502, { error: "Could not read the leads store", detail: String(e.message || e) }); }
};
