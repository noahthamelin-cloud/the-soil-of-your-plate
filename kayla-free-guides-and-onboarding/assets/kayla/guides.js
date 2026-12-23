/* =====================================================================
   FREE GUIDES: one entry per PDF. This list runs everything:
     the sign-up page   quiz.kaylabundy.com/free/<key>
     the admin          Free value tab, Links tab and follow-up messages
     the quiz result    shows a guide there until its quizUntil date
   To add a guide: put the PDF in /assets/pdfs and a cover in /assets/kayla,
   copy the christmas block, change the key and the words, then raise the
   ?v= number on guides.js in free/, family-table/ and admin/.
   Copy rules: Kayla's voice, no em dashes, no invented claims.
   ===================================================================== */
window.GUIDES = {
  christmas: {
    title: "A Biblical Christmas Table",
    short: "Christmas guide",                      // used in messages: "my Christmas guide"
    keyword: "CHRISTMAS",                          // the word people DM Kayla
    lead: "My quick guide to eating God's way at Christmas, without cooking a second dinner.",
    points: ["Easy swaps for the meal your family already loves", "A simple Christmas dinner menu", "What to do when someone else is cooking"],
    pdf: "/assets/pdfs/Biblical-Christmas-Table-Guide.pdf",
    cover: "/assets/kayla/free-christmas-cover.webp",
    question: "Do you need any help eating biblically over Christmas?",   // ends Kayla's first text and email
    quizBody: "Easy swaps, a simple dinner menu, and what to do when someone else is cooking.",
    quizUntil: "2026-12-26T23:59:59-05:00"         // leaves the quiz result page after this
  }
};
