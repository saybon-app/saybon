// SayBon monthly costs (admin only). Subscriptions and other running costs, kept in USD.
//   GET  /api/financeCosts        -> { items, monthlyUSD, yearlyUSD, ghsRate }
//   POST /api/financeCostSave     { id?, name, amount, period:"month"|"year", note? }
//   POST /api/financeCostDelete   { id }
// A yearly cost (like the domain) is divided by 12 to give its monthly share.
// Collection: financeCosts. First visit adds the costs Adelaide listed on 9 Dec 2026.
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db, FV = admin.firestore.FieldValue;
  var ADMINS = ["saybon.fr@gmail.com", "adlaideduah@gmail.com"];
  var json = ctx.express.json({ limit: "20kb" });
  async function adminOnly(req, res) {
    try {
      var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
      if (!t) { res.status(401).json({ error: "sign in required" }); return null; }
      var d = await admin.auth().verifyIdToken(t), email = String(d.email || "").toLowerCase();
      if (ADMINS.indexOf(email) < 0) {
        var a = await db.collection("accessControl").where("email", "==", email).limit(1).get();
        if (a.empty) { res.status(403).json({ error: "admin only" }); return null; }
      }
      return d;
    } catch (e) { res.status(401).json({ error: "sign in failed" }); return null; }
  }
  // next date this cost is taken (UTC = Ghana time). day 1-31; yearly costs also have a month 1-12.
  function nextDue(c, now) {
    var d = Number(c.day); if (!(d >= 1 && d <= 31)) return null;
    var y = now.getUTCFullYear(), mo = now.getUTCMonth(), today = Date.UTC(y, mo, now.getUTCDate());
    function mk(yy, mm) { var last = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate(); return Date.UTC(yy, mm, Math.min(d, last)); }
    var t;
    if (c.period === "year") { var m0 = (Number(c.month) || 1) - 1; t = mk(y, m0); if (t < today) t = mk(y + 1, m0); }
    else { t = mk(y, mo); if (t < today) t = mk(y, mo + 1); }
    return { date: new Date(t).toISOString().slice(0, 10), days: Math.round((t - today) / 86400000) };
  }
  var monthly = function (c) { var a = Number(c.amount) || 0; return c.period === "year" ? a / 12 : a; };
  var SEED = [["ChatGPT Go", 6, 1], ["ElevenLabs Creator", 22, null], ["Claude Pro", 22, null], ["Render (server)", 14, 3]];   // [name, dollars, day of month taken]

  async function seedOnce() {
    var m = db.collection("financeMeta").doc("costsSeeded");
    if ((await m.get()).exists) return;
    var b = db.batch();
    SEED.forEach(function (s) { b.set(db.collection("financeCosts").doc(), { name: s[0], amount: s[1], period: "month", day: s[2], month: null, note: "", created: FV.serverTimestamp() }); });
    b.set(m, { at: FV.serverTimestamp() });
    await b.commit();
  }

  app.get("/api/financeCosts", async function (req, res) {
    if (!(await adminOnly(req, res))) return;
    try {
      await seedOnce();
      var snap = await db.collection("financeCosts").get();
      var items = snap.docs.map(function (d) { var x = d.data(); var nd = nextDue(x, new Date()); return { id: d.id, name: x.name, amount: x.amount, period: x.period || "month", day: x.day || null, month: x.month || null, note: x.note || "", monthly: monthly(x), nextDue: nd ? nd.date : null, daysUntil: nd ? nd.days : null }; });
      items.sort(function (a, b) { return b.monthly - a.monthly; });
      var total = items.reduce(function (s, i) { return s + i.monthly; }, 0);
      var rate = null; try { rate = ctx.ghsRate ? Number(ctx.ghsRate()) || null : null; } catch (e) {}
      var soon = items.filter(function (i) { return i.daysUntil !== null && i.daysUntil <= 3; });
      res.json({ dueSoon: soon.length, dueSoonNames: soon.map(function (i) { return i.name; }), items: items, monthlyUSD: total, yearlyUSD: total * 12, ghsRate: rate });
    } catch (e) { console.error(e); res.status(500).json({ error: "could not load costs" }); }
  });

  app.post("/api/financeCostSave", json, async function (req, res) {
    if (!(await adminOnly(req, res))) return;
    try {
      var b = req.body || {}, name = String(b.name || "").trim().slice(0, 80), amount = Number(b.amount);
      if (!name || !(amount >= 0)) return res.status(400).json({ error: "name and amount needed" });
      var doc = { name: name, amount: amount, period: b.period === "year" ? "year" : "month", note: String(b.note || "").slice(0, 160), day: (Number(b.day) >= 1 && Number(b.day) <= 31) ? Math.floor(Number(b.day)) : null, month: (Number(b.month) >= 1 && Number(b.month) <= 12) ? Math.floor(Number(b.month)) : null, updated: FV.serverTimestamp() };
      if (b.id) await db.collection("financeCosts").doc(String(b.id)).set(doc, { merge: true });
      else { doc.created = FV.serverTimestamp(); await db.collection("financeCosts").add(doc); }
      res.json({ ok: true });
    } catch (e) { console.error(e); res.status(500).json({ error: "could not save" }); }
  });

  app.post("/api/financeCostDelete", json, async function (req, res) {
    if (!(await adminOnly(req, res))) return;
    try { if (!req.body || !req.body.id) return res.status(400).json({ error: "id needed" }); await db.collection("financeCosts").doc(String(req.body.id)).delete(); res.json({ ok: true }); }
    catch (e) { console.error(e); res.status(500).json({ error: "could not delete" }); }
  });
};
