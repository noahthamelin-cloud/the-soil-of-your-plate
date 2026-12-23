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
  /* The 48-hour sale. Off until Kayla taps "Start the 48-hour sale" in the admin, then it runs 48 hours from that tap and
     turns itself off. The date comes from the server (/.netlify/functions/sale), so there is no date to edit here. */
  sale: { id: "xmas", label: "48-hour sale", off: 43, price: 397,
          url: "https://buy.stripe.com/00w7sK0TD9Xv5BK04u9AA06", promo: "CHRISTMAS", planUrl: "https://buy.stripe.com/5kQ3cuaud3z7e8g9F49AA0c", plan: "3 payments of $135, every 2 weeks",
          planPay: 135, planCount: 3 },
  /* Early access: 50% off for the women who voted for early access or commented the keyword.
     Send them a page with ?access=early (it is remembered on their phone). Not shown to anyone else. */
  early: { code: "early", id: "earlyaccess", label: "Early access", off: 50, price: 349, ends: "2026-12-03T23:59:59-05:00",
           url: "https://buy.stripe.com/00w7sK0TD9Xv5BK04u9AA06", promo: "EARLYACCESS", planUrl: "https://buy.stripe.com/aFa3cu8m55Hf4xG7wW9AA08", plan: "3 payments of $119, every 2 weeks",
           planPay: 119, planCount: 3, bonus: "ebook" },
  /* Kayla's smaller products (same links as the free guide's last page). Sold on the soil quiz result page,
     the application's not-a-fit pages, and named in the admin. Order on the quiz page: bundle, ebook, academy. */
  products: {
    ebook:   { title: "Eat Like the Bible", tag: "The ebook", price: "$27", note: "Instant download", url: "https://kayla-bundy.vercel.app/eat-like-the-bible", button: "Get the ebook",
               body: "My guide to the foods God calls good. You'll know exactly what to put on your plate and why He made it, so you stop second guessing every bite." },
    academy: { title: "The Biblical Eating Academy", tag: "My private community", price: "$50 a month", note: "Your first 7 days are free", url: "https://www.skool.com/understanding-the-bible-8591/about", button: "Start my free week",
               body: "Daily encouragement and women walking the same road, inside my community on Skool. It's where biblical eating stops being something you try and becomes your normal." },
    bundle:  { title: "The Masterclass Bundle", tag: "Best value", price: "$147", note: "Eat Like the Bible ($27) included free", url: "https://buy.stripe.com/7sY7sK59TfhP2py5oO9AA04", button: "Get the bundle",
               body: "My Biblical Eating Mastermind plus the ebook. Go from knowing the foods to living the whole framework, so the change actually lasts." }
  },
  closed: { title: "Doors are closed for the January group.",
            body: "Message me the word TABLE on Instagram and you'll be first to hear when the next group opens.",
            button: "DM me on Instagram", url: "https://ig.me/m/kaylabundyofficial" }
};
/* Sale is on: put it in front of whatever price is running now. window.SALE comes from the server, loaded just before this file. */
(function (O, S) {
  var now = Date.now(), end = S && S.ends ? Date.parse(S.ends) : 0;
  if (!(end > now)) return;
  O.steps = O.steps.filter(function (s) { return Date.parse(s.ends) <= now; })
    .concat([Object.assign({}, O.sale, { ends: S.ends })], O.steps.filter(function (s) { return Date.parse(s.ends) > end; }));
})(window.OFFER, window.SALE);
