// French for Professionals: paywall, payments, receipts and access.
// Same set-up as French for Schools and Translation: Paystack, a server-side verify, an official SB-YYYY-XXXXXX receipt
// that is e-mailed and can be printed, and the income is logged to financeIncome for the admin financials.
//   USER   GET  /api/pro/access                      (Bearer = Firebase ID token) -> { levels: { A0: { sets:[1], full:false } } }
//   USER   POST /api/pro/pay/init   { level, plan, set }  -> { url, reference }   plan = "set" | "full"
//   USER   GET  /api/pro/pay/verify?reference=...         -> { paid, receipt }    (unlocks on success)
//   ADMIN  POST /api/pro/pay/admin-skip { level, plan, set } -> { ok, levels }    ONLY saybon.fr@gmail.com, no charge, no receipt
// All data lives in Firestore (proAccess/{uid}, proPayments/{ref}). The browser never touches those collections:
// the default-deny rules stay as they are, only this server (Admin SDK) does.
var crypto = require("crypto");
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db;
  var SKIP_EMAIL = "saybon.fr@gmail.com";                       // the only account that gets the "skip payment" button
  var SITE = process.env.SITE_URL || "https://saybonapp.com";
  var LEVELS = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
  var FREE = 15, SET = 25, FIRST_BALANCE_USD = 4, SET_USD = 10, FULL_USD = 30;
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "100kb" }) : function (q, r, n) { n(); };
  var ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function rand(n) { var s = "", i; for (i = 0; i < n; i++) s += ALPHA[crypto.randomInt(ALPHA.length)]; return s; }
  function today() { return new Date().toISOString().slice(0, 10); }

  async function who(req, res) {
    try {
      var h = String(req.headers.authorization || ""); if (h.indexOf("Bearer ") !== 0) { res.status(401).json({ error: "Please sign in." }); return null; }
      var t = await admin.auth().verifyIdToken(h.slice(7));
      return { uid: t.uid, email: String(t.email || "").toLowerCase(), name: t.name || "" };
    } catch (e) { res.status(401).json({ error: "Please sign in again." }); return null; }
  }
  function pick(body) {
    var level = String((body && body.level) || "").toUpperCase(), plan = (body && body.plan) === "full" ? "full" : "set";
    var set = Math.floor(Number(body && body.set));
    if (LEVELS.indexOf(level) < 0) return { error: "Unknown level." };
    if (plan === "set" && !(set >= 1 && set <= 4)) return { error: "Unknown set of lessons." };
    var usd = plan === "full" ? FULL_USD : (set === 1 ? FIRST_BALANCE_USD : SET_USD);
    var from = set === 1 ? FREE + 1 : (set - 1) * SET + 1, to = set * SET;
    var label = plan === "full" ? level + ": all 100 lessons, unlocked upfront" : level + ": lessons " + from + " to " + to;
    return { level: level, plan: plan, set: plan === "set" ? set : 0, usd: usd, label: label };
  }
  async function accessOf(uid) { var d = await db.collection("proAccess").doc(uid).get(); return (d.exists && d.data().levels) || {}; }
  function owns(levels, p) { var l = levels[p.level] || {}; return l.full === true || (p.plan === "set" && (l.sets || []).indexOf(p.set) >= 0); }
  async function grant(uid, p, how) {
    var patch = {}; patch[p.level] = p.plan === "full" ? { full: true } : { sets: admin.firestore.FieldValue.arrayUnion(p.set) };
    await db.collection("proAccess").doc(uid).set({ levels: patch, updatedAt: TS(), lastGrant: { level: p.level, plan: p.plan, set: p.set, how: how, at: new Date().toISOString() } }, { merge: true });
    return accessOf(uid);
  }
  var _rate = { at: 0, v: 0 };
  async function usdToGhs() {
    if (+process.env.PRO_USD_GHS > 0) return +process.env.PRO_USD_GHS;
    if (_rate.v && Date.now() - _rate.at < 6 * 3600 * 1000) return _rate.v;
    try { var r = await fetch("https://open.er-api.com/v6/latest/USD"), d = await r.json(); if (d && d.rates && d.rates.GHS > 0) { _rate = { at: Date.now(), v: d.rates.GHS }; return _rate.v; } } catch (e) { console.error("pro rate lookup", e && e.message); }
    return _rate.v || 0;
  }
  async function mailReceipt(to, r) {
    try {
      var nm = require("nodemailer"); if (!process.env.SMTP_HOST || !to) return false;
      var tr = nm.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: +process.env.SMTP_PORT === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
      var lines = (r.items || []).map(function (i) { return i.label + " = USD " + i.usd; }).join("\n");
      await tr.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: to, subject: "SayBon French for Professionals: receipt " + r.number,
        text: "Thank you. Receipt " + r.number + "\n" + lines + "\nPrice: USD " + r.amountUsd + "\nCharged by Paystack: GHS " + r.amountGhs + (r.rate ? " (1 USD = GHS " + Number(r.rate).toFixed(2) + ")" : "") + "\nReference: " + r.reference });
      return true;
    } catch (e) { console.error("pro receipt mail", e && e.message); return false; }
  }

  app.get("/api/pro/access", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try { res.json({ levels: await accessOf(me.uid), canSkip: me.email === SKIP_EMAIL }); }
    catch (e) { console.error("pro access", e); res.status(500).json({ error: "failed" }); }
  });

  app.post("/api/pro/pay/init", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "payments are not configured yet" });
      var p = pick(req.body); if (p.error) return res.status(400).json({ error: p.error });
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(me.email)) return res.status(400).json({ error: "Your account needs an email address for the receipt." });
      if (owns(await accessOf(me.uid), p)) return res.status(400).json({ error: "These lessons are already unlocked." });
      var rate = await usdToGhs(); if (!rate) return res.status(502).json({ error: "Could not get today's exchange rate. Try again in a moment." });
      var ghs = Math.ceil(p.usd * rate), ref = "pro_" + me.uid.slice(0, 10) + "_" + Date.now().toString(36) + rand(4).toLowerCase();
      var r = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: me.email, amount: ghs * 100, currency: "GHS", reference: ref, callback_url: SITE + "/professional/pay-success.html", metadata: { uid: me.uid, level: p.level, plan: p.plan, set: p.set, usd: p.usd } }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data || !d.data.authorization_url) { console.error("pro paystack init", r.status, JSON.stringify(d).slice(0, 200)); return res.status(502).json({ error: "Could not start the payment. Try again." }); }
      await db.collection("proPayments").doc(ref).set({ uid: me.uid, email: me.email, name: me.name, level: p.level, plan: p.plan, set: p.set, label: p.label, usd: p.usd, ghs: ghs, rate: rate, status: "pending", createdAt: TS() });
      res.json({ url: d.data.authorization_url, reference: ref });
    } catch (e) { console.error("pro pay init", e); res.status(500).json({ error: "failed" }); }
  });

  app.get("/api/pro/pay/verify", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var ref = String(req.query.reference || ""), pd = ref ? await db.collection("proPayments").doc(ref).get() : null;
      if (!pd || !pd.exists) return res.status(404).json({ error: "payment not found" });
      var p = pd.data(); if (p.uid !== me.uid && me.email !== SKIP_EMAIL) return res.status(403).json({ error: "not your payment" });
      if (p.status === "paid") return res.json({ paid: true, receipt: p.receipt });
      if (p.status !== "pending") return res.json({ paid: false, status: p.status });
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "payments are not configured yet" });
      var r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(ref), { headers: { Authorization: "Bearer " + key } });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data) return res.status(502).json({ error: "Could not check the payment yet. Try again in a moment." });
      if (d.data.status !== "success") return res.json({ paid: false, status: d.data.status });
      if (d.data.currency !== "GHS" || d.data.amount < p.ghs * 100) { console.error("pro pay mismatch", ref); return res.status(409).json({ error: "The amount paid does not match. Contact SayBon." }); }
      await grant(p.uid, { level: p.level, plan: p.plan, set: p.set }, "paid " + ref);
      var receipt = { number: "SB-" + new Date().getFullYear() + "-" + ref.slice(-6).toUpperCase(), reference: ref, product: "French for Professionals", name: p.name || p.email, email: p.email,
        items: [{ label: p.label, usd: p.usd }], amountUsd: p.usd, amountGhs: p.ghs, rate: p.rate, currency: "GHS", paidOn: today() };
      receipt.emailed = await mailReceipt(p.email, receipt);
      await db.collection("proPayments").doc(ref).update({ status: "paid", paidAt: TS(), receipt: receipt });
      try {   // same ledger the translation payments use, so it shows in the admin financials
        var ex = await db.collection("financeIncome").where("sourceRef", "==", "pro_" + ref).limit(1).get();
        if (ex.empty) await db.collection("financeIncome").add({ date: today(), amount: p.ghs, currency: "GHS", method: "Paystack", category: "French for Professionals", note: "Auto-logged: " + p.label + " (USD " + p.usd + ") " + p.email, sourceRef: "pro_" + ref, receiptUrl: null, created: TS() });
      } catch (e) { console.error("pro income log", e && e.message); }
      res.json({ paid: true, receipt: receipt });
    } catch (e) { console.error("pro pay verify", e); res.status(500).json({ error: "failed" }); }
  });

  // The owner's own button: skips the payment for that one account so the lessons can be worked on. No charge, no receipt, no income.
  app.post("/api/pro/pay/admin-skip", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    if (me.email !== SKIP_EMAIL) return res.status(403).json({ error: "not allowed" });
    try {
      var p = pick(req.body); if (p.error) return res.status(400).json({ error: p.error });
      var levels = await grant(me.uid, p, "admin skip");
      await db.collection("proPayments").doc("skip_" + Date.now().toString(36) + rand(3).toLowerCase()).set({ uid: me.uid, email: me.email, level: p.level, plan: p.plan, set: p.set, label: p.label, status: "skipped_by_admin", createdAt: TS() });
      res.json({ ok: true, levels: levels });
    } catch (e) { console.error("pro admin skip", e); res.status(500).json({ error: "failed" }); }
  });
};
