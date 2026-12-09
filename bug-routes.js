// Automatic bug watching.
//  - Pages report errors quietly (POST /api/bugs/report).
//  - A daily investigator (a scheduled Claude task) reads new ones, decides one-off vs real, writes a plain-language report,
//    and for real bugs emails the owner a report with one-tap YES / NO links. Nothing goes live without YES.
//  Investigator routes need the header x-bug-key = env BUG_AGENT_KEY.
//  The owner's address comes from env BUG_OWNER_EMAIL (reports are sent there, and that account may open the list).
var crypto = require("crypto");
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db, SITE = process.env.API_URL || "https://saybonapp-server.onrender.com";
  var OWNER = String(process.env.BUG_OWNER_EMAIL || "").toLowerCase();
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var text = ctx.express.text ? ctx.express.text({ type: "*/*", limit: "20kb" }) : function (q, r, n) { n(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "100kb" }) : function (q, r, n) { n(); };
  function c(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n); }
  function key() { return process.env.BUG_AGENT_KEY || ""; }
  function tok(id, d) { return crypto.createHmac("sha256", key() || "none").update(id + ":" + d).digest("hex").slice(0, 32); }
  function agent(req, res) { var k = key(); if (!k || req.headers["x-bug-key"] !== k) { res.status(401).json({ error: "no" }); return false; } return true; }
  async function staffOnly(req, res) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) { res.status(401).json({ error: "sign in first" }); return null; }
    try { var d = await admin.auth().verifyIdToken(t), e = String(d.email || "").toLowerCase(); if (OWNER && e === OWNER) return e; } catch (x) { res.status(401).json({ error: "sign in again" }); return null; }
    res.status(403).json({ error: "SayBon staff only" }); return null;
  }
  async function mail(to, subject, body) {
    try {
      var nm = require("nodemailer"); if (!process.env.SMTP_HOST || !to) return false;
      var tr = nm.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: +process.env.SMTP_PORT === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
      await tr.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: to, subject: subject, text: body }); return true;
    } catch (e) { console.error("bug mail", e && e.message); return false; }
  }

  // ---- GitHub: every new bug becomes an issue the investigator can read (its workspace reaches GitHub, not this server) ----
  var REPO = process.env.GITHUB_BUG_REPO || "saybon-app/saybon";
  async function gh(method, path, body) {
    var t = process.env.GITHUB_BUG_TOKEN; if (!t) return null;
    try {
      var r = await fetch("https://api.github.com/repos/" + REPO + path, { method: method, headers: { Authorization: "Bearer " + t, Accept: "application/vnd.github+json", "Content-Type": "application/json", "User-Agent": "saybon-bugs" }, body: body ? JSON.stringify(body) : undefined });
      return r.ok ? await r.json().catch(function () { return {}; }) : (console.error("bug github", method, path, r.status), null);
    } catch (e) { console.error("bug github", e && e.message); return null; }
  }
  async function openIssue(id, b) {
    var drill = /^TEST:/.test(b.message) ? "\n\n**THIS IS A PRACTICE RUN.** Treat it as a REAL bug so the full chain is tested: post a report with verdict \"real\", touches \"nothing sensitive\", branch empty, and do NOT change any code. If it is later labelled approved, just post a verdict \"fixed\" report saying this was only a practice run.\n" : "";
    var body = drill + "Bug id: `" + id + "`\n\n**Message:** " + b.message + "\n**Page:** " + b.page + "\n**Seen:** " + b.count + " time(s), on " + (b.devices || []).join(", ") + "\n**Where in the code:** " + (b.source || "unknown") + "\n\n```\n" + (b.stack || "") + "\n```\n\n_Opened automatically by SayBon. The investigator reads this, decides if it is a one-off or real, and reports back._";
    var i = await gh("POST", "/issues", { title: "Bug: " + b.message.slice(0, 80), body: body, labels: ["bug-new"] });
    if (i && i.number) await db.collection("bugReports").doc(id).update({ issue: i.number });
  }

  // ---- record a bug (from the site, or from the server itself) ----
  async function record(b) {
    var msg = c(b.message, 300), page = c(b.page, 160); if (!msg) return;
    var id = crypto.createHash("sha1").update(msg + "|" + page + "|" + c(b.source, 120)).digest("hex").slice(0, 20), ref = db.collection("bugReports").doc(id), fresh = false, snap = null;
    await db.runTransaction(async function (tx) {
      var d = await tx.get(ref), dev = c(b.device, 20) || "unknown";
      if (!d.exists) { fresh = true; snap = { message: msg, stack: c(b.stack, 1200), source: c(b.source, 200), page: page, count: 1, devices: [dev] }; tx.set(ref, { message: msg, stack: c(b.stack, 1200), source: c(b.source, 200), page: page, count: 1, devices: [dev], browsers: [c(b.browser, 160)], status: "new", origin: b.origin || "site", firstSeen: TS(), lastSeen: TS() }); }
      else { var x = d.data(), dv = x.devices || []; if (dv.indexOf(dev) < 0) dv.push(dev); var back = x.status === "fixed" || x.status === "one-off"; if (back) { fresh = true; snap = { message: x.message, stack: x.stack, source: x.source, page: x.page, count: (x.count | 0) + 1, devices: dv }; } tx.update(ref, { count: (x.count | 0) + 1, devices: dv, lastSeen: TS(), status: back ? "new" : x.status }); }
    });
    if (fresh && snap) await openIssue(id, snap);
  }
  app.locals.reportBug = function (message, page, extra) { return record({ message: message, page: page || "server", stack: extra || "", origin: "server", device: "server" }).catch(function () {}); };
  var hits = {};
  app.post("/api/bugs/report", text, async function (req, res) {
    try {
      var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim(), now = Date.now();
      hits[ip] = (hits[ip] || []).filter(function (t) { return now - t < 3600000; });
      if (hits[ip].length >= 30) return res.status(204).end();
      hits[ip].push(now);
      var b = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
      await record(b); res.status(204).end();
    } catch (e) { res.status(204).end(); }
  });

  // ---- one-tap practice bug, to check the whole chain end to end ----
  app.get("/api/bugs/selftest", async function (req, res) {
    try {
      if (!key() || req.query.t !== tok("selftest", "go")) return res.status(403).send("not valid");
      await record({ message: "TEST: this is a practice bug, please ignore (" + new Date().toISOString().slice(0, 16) + ")", page: "/practice", source: "practice", device: "phone", browser: "practice", stack: "practice run" });
      res.send('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:18px/1.5 system-ui;background:#0f1a14;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;text-align:center"><div><h1>Practice bug sent</h1><p>Check your email in a few minutes.</p></div>');
    } catch (e) { res.status(500).send("failed"); }
  });

  // ---- the investigator ----
  app.get("/api/bugs/agent/open", async function (req, res) {
    if (!agent(req, res)) return;
    try {
      var snap = await db.collection("bugReports").where("status", "in", ["new", "approved"]).limit(40).get(), out = [];
      snap.forEach(function (d) { var x = d.data(); x.id = d.id; ["firstSeen", "lastSeen"].forEach(function (k) { x[k] = x[k] && x[k].toDate ? x[k].toDate().toISOString() : ""; }); out.push(x); });
      res.json({ bugs: out });
    } catch (e) { console.error("bugs open", e); res.status(500).json({ error: "failed" }); }
  });
  // verdict: "one-off" (logged quietly), "real" (needs the owner's YES), "fixed" (an approved fix is live)
  app.post("/api/bugs/agent/report", json, async function (req, res) {
    if (!agent(req, res)) return;
    try {
      var b = req.body || {}, ref = db.collection("bugReports").doc(String(b.id || "")), d = await ref.get(); if (!d.exists) return res.status(404).json({ error: "not found" });
      var verdict = ["one-off", "real", "fixed"].indexOf(b.verdict) >= 0 ? b.verdict : "one-off", r = b.report || {};
      var rep = { happened: c(r.happened, 600), who: c(r.who, 300), realOrOneOff: c(r.realOrOneOff, 300), found: c(r.found, 800), change: c(r.change, 800), affects: c(r.affects, 600), risk: c(r.risk, 300), touches: c(r.touches, 60) || "nothing sensitive", branch: c(b.branch, 120) };
      var status = verdict === "one-off" ? "one-off" : (verdict === "fixed" ? "fixed" : "awaiting-approval");
      await ref.update({ status: status, report: rep, reportedAt: TS() });
      var inum = d.data().issue; if (inum && (verdict === "one-off" || verdict === "fixed")) await gh("PATCH", "/issues/" + inum, { state: "closed" });
      if (verdict === "real") {
        var id = d.id, yes = SITE + "/api/bugs/decide?id=" + id + "&d=yes&t=" + tok(id, "yes"), no = SITE + "/api/bugs/decide?id=" + id + "&d=no&t=" + tok(id, "no");
        var sens = /payment|student|login|passkey|money/i.test(rep.touches) ? "\n*** THIS TOUCHES: " + rep.touches.toUpperCase() + " ***\n" : "";
        await mail(OWNER, "SayBon bug report: " + (rep.happened || "something needs your decision").slice(0, 70),
          "BUG REPORT\n" + sens + "\nWhat happened:\n" + rep.happened + "\n\nWho it affected:\n" + rep.who + "\n\nReal problem or one-off?\n" + rep.realOrOneOff + "\n\nWhat I found:\n" + rep.found + "\n\nWhat I would change:\n" + rep.change + "\n\nWill this affect anything already there?\n" + rep.affects + "\n\nRisk:\n" + rep.risk +
          "\n\nWHAT I NEED FROM YOU: one tap.\n\nYES, put the fix live:\n" + yes + "\n\nNO, leave it as it is:\n" + no + "\n\nNothing changes on the live site until you tap YES.");
      } else if (verdict === "fixed") {
        await mail(OWNER, "SayBon: the fix is live", "The fix is live.\n\nWhat was wrong:\n" + rep.happened + "\n\nWhat changed:\n" + rep.change + "\n\nWhat it touched:\n" + rep.affects);
      }
      res.json({ ok: true, status: status });
    } catch (e) { console.error("bugs report", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/bugs/agent/digest", json, async function (req, res) {
    if (!agent(req, res)) return;
    try {
      var since = new Date(Date.now() - 7 * 86400000), snap = await db.collection("bugReports").where("status", "==", "one-off").get(), lines = [];
      snap.forEach(function (d) { var x = d.data(), t = x.reportedAt && x.reportedAt.toDate ? x.reportedAt.toDate() : null; if (t && t > since) lines.push("- " + ((x.report && x.report.happened) || x.message) + " (seen " + (x.count | 0) + " time(s); looked at, no action needed)"); });
      if (lines.length) await mail(OWNER, "SayBon weekly summary: small things I looked at", "Small things this week that happened and did not need your attention:\n\n" + lines.join("\n"));
      res.json({ ok: true, items: lines.length });
    } catch (e) { res.status(500).json({ error: "failed" }); }
  });

  // ---- the owner's one-tap decision ----
  function page(t, p) { return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:18px/1.5 system-ui;background:#0f1a14;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px;text-align:center"><div><h1 style="margin:0 0 8px">' + t + '</h1><p style="opacity:.85">' + p + "</p></div>"; }
  app.get("/api/bugs/decide", async function (req, res) {
    try {
      var id = String(req.query.id || ""), dd = req.query.d === "yes" ? "yes" : "no";
      if (!key() || req.query.t !== tok(id, dd)) return res.status(403).send(page("This link is not valid", "Please use the link from the latest email."));
      var ref = db.collection("bugReports").doc(id), d = await ref.get(); if (!d.exists) return res.status(404).send(page("Not found", "This report no longer exists."));
      if (d.data().status !== "awaiting-approval") return res.send(page("Already handled", "You have already answered this one."));
      await ref.update({ status: dd === "yes" ? "approved" : "declined", decidedAt: TS() });
      var n = d.data().issue; if (n) { await gh("POST", "/issues/" + n + "/labels", { labels: [dd === "yes" ? "approved" : "declined"] }); await gh("POST", "/issues/" + n + "/comments", { body: dd === "yes" ? "The owner tapped YES. Please put the fix live." : "The owner tapped NO. Leave it as it is." }); if (dd === "no") await gh("PATCH", "/issues/" + n, { state: "closed" }); }
      res.send(dd === "yes" ? page("Thank you: YES", "The fix will be put live at the next check. You will get an email when it is done.") : page("Thank you: NO", "Nothing will be changed. The site stays as it is."));
    } catch (e) { res.status(500).send(page("Something went wrong", "Please try the link again.")); }
  });
  app.get("/api/bugs/list", async function (req, res) {
    if (!(await staffOnly(req, res))) return;
    try {
      var snap = await db.collection("bugReports").orderBy("lastSeen", "desc").limit(100).get(), out = [];
      snap.forEach(function (d) { var x = d.data(); x.id = d.id; ["firstSeen", "lastSeen"].forEach(function (k) { x[k] = x[k] && x[k].toDate ? x[k].toDate().toISOString() : ""; }); delete x.stack; out.push(x); });
      res.json({ bugs: out });
    } catch (e) { res.status(500).json({ error: "failed" }); }
  });
};
