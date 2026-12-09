// Investor side of SayBon: saves enquiries and confidentiality (NDA) acceptances, shows them to SayBon staff, and serves the public figures
// that the investor pages display (edited by SayBon staff, no code needed).
//   POST /api/invest/inquiry   (public)  an investor's enquiry               -> { ok }
//   POST /api/invest/nda       (public)  someone accepts the confidentiality agreement before reading the plan -> { ok }
//   GET  /api/invest/config    (public)  figures shown on the investor pages
//   GET  /api/invest/inquiries (staff)   enquiries and NDA records
//   POST /api/invest/status    (staff)   { id, status }  new | contacted | closed
//   POST /api/invest/config    (staff)   save the figures
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db;
  var ADMINS = ["saybon.fr@gmail.com", "adlaideduah@gmail.com"];
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "40kb" }) : function (q, r, n) { n(); };
  var NDA_VERSION = "2026-12";
  function c(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n); }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var TIERS = { angel: "Angel investor", seed: "Seed investor", strategic: "Strategic investor" };

  async function staffOnly(req, res) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) { res.status(401).json({ error: "sign in first" }); return null; }
    try { var d = await admin.auth().verifyIdToken(t), e = String(d.email || "").toLowerCase(); if (ADMINS.indexOf(e) >= 0) return { email: e }; }
    catch (x) { res.status(401).json({ error: "sign in again" }); return null; }
    res.status(403).json({ error: "SayBon staff only" }); return null;
  }
  async function mail(to, subject, text) {
    try {
      var nm = require("nodemailer"); if (!process.env.SMTP_HOST || !to) return false;
      var tr = nm.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: +process.env.SMTP_PORT === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
      await tr.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: to, subject: subject, text: text });
      return true;
    } catch (e) { console.error("invest mail", e && e.message); return false; }
  }
  var hits = {};
  function limited(req, res, per) {
    var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim(), now = Date.now();
    hits[ip] = (hits[ip] || []).filter(function (t) { return now - t < 3600000; });
    if (hits[ip].length >= per) { res.status(429).json({ error: "Too many attempts. Please try again later." }); return null; }
    hits[ip].push(now); return ip;
  }

  app.post("/api/invest/inquiry", json, async function (req, res) {
    try {
      var ip = limited(req, res, 6); if (!ip) return;
      var b = req.body || {};
      if (b.website) return res.json({ ok: true });                       // hidden trap field: real people leave it empty
      var tier = TIERS[b.tier] ? b.tier : "";
      if (!tier) return res.status(400).json({ error: "Something went wrong. Please reload the page." });
      var r = { tier: tier, tierLabel: TIERS[tier], name: c(b.name, 120), org: c(b.org, 120), email: c(b.email, 120).toLowerCase(), country: c(b.country, 60), range: c(b.range, 40), message: c(b.message, 1500), phone: c(b.phone, 40), status: "new", ip: ip, createdAt: TS() };
      if (!r.name) return res.status(400).json({ error: "Please type your name." });
      if (!EMAIL.test(r.email)) return res.status(400).json({ error: "Please enter a valid email address." });
      if (!r.country) return res.status(400).json({ error: "Please choose your country." });
      if (!r.range) return res.status(400).json({ error: "Please choose an investment range." });
      var ref = await db.collection("investorInquiries").add(r);
      await mail("saybon.fr@gmail.com", "New " + r.tierLabel + " enquiry: " + r.name, r.name + (r.org ? " (" + r.org + ")" : "") + "\n" + r.email + (r.phone ? "  " + r.phone : "") + "\nCountry: " + r.country + "\nRange: " + r.range + "\n\n" + r.message + "\n\nSee it in the admin: saybonapp.com/features/admin/investors/inquiries.html");
      await mail(r.email, "SayBon: thank you for your interest", "Dear " + r.name + ",\n\nThank you for your interest in SayBon. We have received your enquiry (" + r.tierLabel + ", " + r.range + ") and the founder, Adelaide Duah Amponsah, will reply to you personally by email.\n\nSayBon · Easy · Fun · French\nsaybonapp.com");
      res.json({ ok: true, id: ref.id });
    } catch (e) { console.error("invest inquiry", e); if (app.locals.reportBug) app.locals.reportBug("invest inquiry: " + (e && e.message), "server", e && e.stack); res.status(500).json({ error: "Could not send. Please try again." }); }
  });

  app.post("/api/invest/nda", json, async function (req, res) {
    try {
      var ip = limited(req, res, 12); if (!ip) return;
      var b = req.body || {}, r = { name: c(b.name, 120), email: c(b.email, 120).toLowerCase(), version: NDA_VERSION, agreed: true, ip: ip, createdAt: TS() };
      if (!r.name) return res.status(400).json({ error: "Please type your full name." });
      if (!EMAIL.test(r.email)) return res.status(400).json({ error: "Please enter a valid email address." });
      if (!b.agreed) return res.status(400).json({ error: "Please tick the box to agree." });
      await db.collection("investorNda").add(r);
      res.json({ ok: true });
    } catch (e) { console.error("invest nda", e); res.status(500).json({ error: "Could not save. Please try again." }); }
  });

  var FIELDS = ["learners", "lessonsCompleted", "countries", "institutions", "askAmount", "askNote", "useOfFunds", "updatedNote"];
  app.get("/api/invest/config", async function (req, res) {
    try {
      var d = await db.collection("siteConfig").doc("investor").get(), x = d.exists ? d.data() : {}, o = {};
      FIELDS.forEach(function (k) { o[k] = x[k] || ""; });
      res.setHeader("Cache-Control", "public, max-age=120"); res.json(o);
    } catch (e) { console.error("invest config", e); res.json({}); }
  });
  app.post("/api/invest/config", json, async function (req, res) {
    var me = await staffOnly(req, res); if (!me) return;
    try {
      var b = req.body || {}, o = { updatedAt: TS(), updatedBy: me.email };
      FIELDS.forEach(function (k) { o[k] = c(b[k], k === "useOfFunds" ? 900 : 300); });
      await db.collection("siteConfig").doc("investor").set(o, { merge: true });
      res.json({ ok: true });
    } catch (e) { console.error("invest config save", e); res.status(500).json({ error: "failed" }); }
  });

  function plain(snap, fix) { var out = []; snap.forEach(function (d) { var x = d.data(); delete x.ip; x.id = d.id; x.createdAt = x.createdAt && x.createdAt.toDate ? x.createdAt.toDate().toISOString() : ""; out.push(x); }); return out; }
  app.get("/api/invest/inquiries", async function (req, res) {
    if (!(await staffOnly(req, res))) return;
    try {
      var a = await db.collection("investorInquiries").orderBy("createdAt", "desc").limit(300).get(), n = await db.collection("investorNda").orderBy("createdAt", "desc").limit(300).get();
      res.json({ inquiries: plain(a), ndas: plain(n) });
    } catch (e) { console.error("invest list", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/invest/status", json, async function (req, res) {
    if (!(await staffOnly(req, res))) return;
    try {
      var b = req.body || {}, st = ["new", "contacted", "closed"].indexOf(b.status) >= 0 ? b.status : "";
      if (!st || !b.id) return res.status(400).json({ error: "bad request" });
      await db.collection("investorInquiries").doc(String(b.id)).update({ status: st });
      res.json({ ok: true });
    } catch (e) { console.error("invest status", e); res.status(500).json({ error: "failed" }); }
  });
};
