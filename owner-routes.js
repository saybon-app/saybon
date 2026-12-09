// Owner-only tools. Only the verified SayBon owner sign-in (saybon.fr@gmail.com, email confirmed with Google/Firebase) is accepted, checked here on the server.
//   GET  /api/owner/check                 -> { owner: true|false }   (the pages use this only to decide whether to show the owner button)
//   POST /api/owner/translation/skip      { jobId }  -> marks a translation job as paid for testing; logs NO income
// The schools and organisation "unlock without paying" endpoints live in school-routes.js and company-routes.js and call app.locals.ownerOf.
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db, OWNER = "saybon.fr@gmail.com";
  var json = ctx.express.json({ limit: "20kb" });
  async function ownerOf(req) {
    try {
      var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null; if (!t) return null;
      var d = await admin.auth().verifyIdToken(t);
      if (String(d.email || "").toLowerCase() === OWNER && d.email_verified === true) return { uid: d.uid, email: OWNER };
    } catch (e) {}
    return null;
  }
  app.locals.ownerOf = ownerOf;
  app.get("/api/owner/check", async function (req, res) { res.json({ owner: !!(await ownerOf(req)) }); });
  app.post("/api/owner/translation/skip", json, async function (req, res) {
    if (!(await ownerOf(req))) return res.status(403).json({ error: "owner only" });
    try {
      var jobId = String((req.body && req.body.jobId) || ""); if (!jobId) return res.status(400).json({ error: "jobId needed" });
      var ref = db.collection("translationJobs").doc(jobId), d = await ref.get(); if (!d.exists) return res.status(404).json({ error: "job not found" });
      if (d.data().paid === true) return res.json({ paid: true, test: true });
      await ctx.confirmTranslation(jobId, "owner_test_" + jobId, 0, "USD", true);
      await ref.update({ ownerTest: true });
      res.json({ paid: true, test: true });
    } catch (e) { console.error("owner translation skip", e); res.status(500).json({ error: "failed" }); }
  });
};
