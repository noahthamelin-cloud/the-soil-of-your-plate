// Public: tells the sales page and application whether the 48-hour sale is on, and when it ends. Turned on and off in the admin (leads.js, action "sale").
const { getStore, connectLambda } = require("@netlify/blobs");
exports.handler = async (event) => {
  let ends = "";
  try { connectLambda(event); const s = await getStore("settings").get("sale", { type: "json" }); if (s && Date.parse(s.ends) > Date.now()) ends = new Date(s.ends).toISOString(); } catch (e) {}   // any trouble = normal price
  return { statusCode: 200, headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" }, body: `window.SALE = ${ends ? JSON.stringify({ ends }) : "null"};` };
};
