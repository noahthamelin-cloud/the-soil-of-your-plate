/* =====================================================================
   THE 40-DAY FAMILY TABLE: PRICES AND DATES (one place for every page)
   Used by the sales page (/family-table), the application (/apply) and the
   admin (package and cash collected). Change a price, date, Stripe link or
   promo code here and all three follow. Dates are US Eastern (-05:00).
   planPay x planCount = the payment-plan total. Rules: no em dashes.
   ===================================================================== */
window.OFFER = {
  fullPrice: 697,
  start: "January 1, 2027",
  cap: 20,                       // families in the founding group (shown as text, never a fake counter). Set null to hide.
  steps: [
    { id: "bf",      label: "Black Friday week",   off: 29, price: 497, ends: "2026-12-03T23:59:59-05:00",
      url: "https://buy.stripe.com/00w7sK0TD9Xv5BK04u9AA06", promo: "BLACKFRIDAY", planUrl: "https://buy.stripe.com/cNi8wO8m53z7ggocRg9AA0a", plan: "3 payments of $169, every 2 weeks",
      planPay: 169, planCount: 3, bonus: "ebook" },
    { id: "holiday", label: "Holiday pricing",      off: 20, price: 558, ends: "2026-12-25T23:59:59-05:00",
      url: "https://buy.stripe.com/00w7sK0TD9Xv5BK04u9AA06", promo: "HOLIDAY", planUrl: "https://buy.stripe.com/aFa28qdGp9Xv5BK7wW9AA09", plan: "3 payments of $187, every 2 weeks",
      planPay: 187, planCount: 3 },
    { id: "last",    label: "Final days",           off: 0,  price: 697, ends: "2026-12-31T23:59:59-05:00",
      url: "https://buy.stripe.com/00w7sK0TD9Xv5BK04u9AA06", promo: "", planUrl: "https://buy.stripe.com/eVqbJ07i17Pn3tCcRg9AA0b", plan: "3 payments of $233, every 2 weeks",
      planPay: 233, planCount: 3 }
  ],
  /* Early access: 50% off for the women who voted for early access or commented the keyword.
     Send them a page with ?access=early (it is remembered on their phone). Not shown to anyone else. */
  early: { code: "early", id: "earlyaccess", label: "Early access", off: 50, price: 349, ends: "2026-12-03T23:59:59-05:00",
           url: "https://buy.stripe.com/00w7sK0TD9Xv5BK04u9AA06", promo: "EARLYACCESS", planUrl: "https://buy.stripe.com/aFa3cu8m55Hf4xG7wW9AA08", plan: "3 payments of $119, every 2 weeks",
           planPay: 119, planCount: 3, bonus: "ebook" },
  closed: { title: "Doors are closed for the January group.",
            body: "Message me the word TABLE on Instagram and you'll be first to hear when the next group opens.",
            button: "DM me on Instagram", url: "https://ig.me/m/kaylabundyofficial" }
};
