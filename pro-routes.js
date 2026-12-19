// French for Professionals paywall (individuals).
//   Lessons are numbered 1..N across the learner's whole path. Lessons 1-10 are free.
//   Pack 1 unlocks lessons 11-25, pack 2 lessons 26-50, pack 3 lessons 51-75, pack 4 lessons 76-100. Packs unlock in order.
//   Prices are shown in dollars; Paystack charges the cedi equivalent (live rate, rounded up).
//   GET  /api/pro/access            (Bearer)  -> { packs, free, limit, next }
//   POST /api/pro/pay/init          (Bearer)  -> { url, reference }
//   GET  /api/pro/pay/verify?reference=...    -> { paid, packs }
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db;
  var ADMINS = ["saybon.fr@gmail.com", "adlaideduah@gmail.com"];
  var FREE = 10, LIMITS = [10, 25, 50, 75, 100], PACK_PRICE = 10;   // dollars per pack: change here
  var SITE = process.env.SITE_URL || "https://saybonapp.com";
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "100kb" }) : function (q, r, n) { n(); };

  async function who(req, res) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) { res.status(401).json({ error: "sign in first" }); return null; }
    try { var d = await admin.auth().verifyIdToken(t); return { uid: d.uid, email: String(d.email || "").toLowerCase(), company: d.company || null, role: d.role || null, staff: d.staff || null }; }
    catch (e) { res.status(401).json({ error: "sign in again" }); return null; }
  }
  function describe(packs, isAdmin) {
    if (isAdmin) return { packs: 4, free: FREE, limit: 9999, admin: true, next: null };
    var p = Math.max(0, Math.min(4, packs | 0)), next = p < 4 ? { pack: p + 1, from: LIMITS[p] + 1, to: LIMITS[p + 1], price: PACK_PRICE } : null;
    return { packs: p, free: FREE, limit: LIMITS[p], next: next };
  }
  async function packsOf(uid) { var d = await db.collection("proAccess").doc(uid).get(); return d.exists ? (d.data().packs | 0) : 0; }

  app.get("/api/pro/access", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      if (me.company && app.locals.companyAccess) return res.json(await app.locals.companyAccess(me));   // organisation members: the organisation's payments decide
      res.json(describe(await packsOf(me.uid), ADMINS.indexOf(me.email) >= 0));
    }
    catch (e) { console.error("pro access", e); if (app.locals.reportBug) app.locals.reportBug("pro access: " + (e && e.message), "server", e && e.stack); res.status(500).json({ error: "failed" }); }
  });

  app.post("/api/pro/pay/init", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    if (me.company) return res.status(403).json({ error: "Your organisation's administrator unlocks lessons for you." });
    try {
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "payments are not configured yet" });
      var a = describe(await packsOf(me.uid), false); if (!a.next) return res.status(400).json({ error: "Everything is already unlocked." });
      if (!me.email) return res.status(400).json({ error: "Your account needs an email address to pay." });
      var rate = await ctx.ghsRate(), ghs = Math.ceil(a.next.price * rate);
      var ref = "pro_" + me.uid.slice(0, 10) + "_" + Date.now().toString(36);
      var r = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: me.email, amount: ghs * 100, currency: "GHS", reference: ref, callback_url: SITE + "/professional/pay-success.html", metadata: { uid: me.uid, pack: a.next.pack } }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data || !d.data.authorization_url) { console.error("pro paystack init", r.status, JSON.stringify(d).slice(0, 200)); return res.status(502).json({ error: "Could not start the payment. Try again." }); }
      await db.collection("proPayments").doc(ref).set({ uid: me.uid, email: me.email, pack: a.next.pack, usd: a.next.price, ghs: ghs, rate: rate, status: "pending", createdAt: TS() });
      res.json({ url: d.data.authorization_url, reference: ref });
    } catch (e) { console.error("pro pay init", e); if (app.locals.reportBug) app.locals.reportBug("pro pay init: " + (e && e.message), "server", e && e.stack); res.status(500).json({ error: "failed" }); }
  });

  app.get("/api/pro/pay/verify", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var ref = String(req.query.reference || ""), pd = ref ? await db.collection("proPayments").doc(ref).get() : null;
      if (!pd || !pd.exists) return res.status(404).json({ error: "payment not found" });
      var p = pd.data(); if (p.uid !== me.uid) return res.status(403).json({ error: "not your payment" });
      if (p.status === "paid") return res.json({ paid: true, packs: await packsOf(me.uid), usd: p.usd });
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "payments are not configured yet" });
      var r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(ref), { headers: { Authorization: "Bearer " + key } });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data) return res.status(502).json({ error: "Could not check the payment yet. Try again in a moment." });
      if (d.data.status !== "success") return res.json({ paid: false, status: d.data.status });
      if (d.data.currency !== "GHS" || d.data.amount < p.ghs * 100) { console.error("pro pay mismatch", ref); return res.status(409).json({ error: "The amount paid does not match. Contact SayBon." }); }
      var aref = db.collection("proAccess").doc(me.uid);
      await db.runTransaction(async function (tx) {
        var cur = await tx.get(aref), have = cur.exists ? (cur.data().packs | 0) : 0;
        tx.set(aref, { packs: Math.max(have, p.pack), email: me.email, updatedAt: TS() }, { merge: true });
        tx.update(pd.ref, { status: "paid", paidAt: TS() });
      });
      if (ctx.logIncome) { try { await ctx.logIncome("pro_" + ref, d.data.amount / 100, "GHS", "French for Professionals", "Auto-logged professional payment from " + (me.email || "unknown"), "Paystack"); } catch (e) { console.error("pro income log", e); } }
      res.json({ paid: true, packs: await packsOf(me.uid), usd: p.usd });
    } catch (e) { console.error("pro pay verify", e); if (app.locals.reportBug) app.locals.reportBug("pro pay verify: " + (e && e.message), "server", e && e.stack); res.status(500).json({ error: "failed" }); }
  });
};
