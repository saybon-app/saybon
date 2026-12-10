// Registration and signed partnership agreements, for schools and for organisations (companies, military, etc.).
//   GET  /api/register/content?kind=school|company   (public) -> summary, prices, agreement text
//   POST /api/register/submit                        (public) -> { ok, id, pdf }  the organisation signs on screen
//   GET  /api/register/list                          (SayBon staff)
//   POST /api/register/countersign {id}              (SayBon staff) -> adds SayBon's signature, makes a school's passkey, emails the signed contract
var fs = require("fs"), path = require("path");
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db, AG = require("./org-agreement.js");
  var ADMINS = ["saybon.fr@gmail.com", "adlaideduah@gmail.com"];
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "600kb" }) : function (q, r, n) { n(); };
  var SIGFILE = path.join(__dirname, "public", "assets", "schools", "signature.png");

  function c(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n); }
  async function staffOnly(req, res) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) { res.status(401).json({ error: "sign in first" }); return null; }
    try { var d = await admin.auth().verifyIdToken(t), e = String(d.email || "").toLowerCase(); if (ADMINS.indexOf(e) >= 0) return { email: e }; }
    catch (x) { res.status(401).json({ error: "sign in again" }); return null; }
    res.status(403).json({ error: "SayBon staff only" }); return null;
  }

  // ---------- the PDF ----------
  async function buildPdf(r, counter) {
    var L = require("pdf-lib"), K = AG.KINDS[r.kind], pdf = await L.PDFDocument.create();
    var F = await pdf.embedFont(L.StandardFonts.Helvetica), B = await pdf.embedFont(L.StandardFonts.HelveticaBold);
    var W = 595, H = 842, M = 56, ink = L.rgb(.07, .14, .1), gold = L.rgb(.72, .56, .18), grey = L.rgb(.42, .45, .43);
    function safe(f, s) { var o = ""; String(s).split("").forEach(function (ch) { try { f.encodeText(ch); o += ch; } catch (e) { o += "?"; } }); return o; }
    var page, y;
    function np() { page = pdf.addPage([W, H]); y = H - M; page.drawText("SayBon  ·  Easy · Fun · French", { x: M, y: H - 30, size: 8, font: F, color: grey }); page.drawText("saybonapp.com", { x: W - M - 60, y: H - 30, size: 8, font: F, color: grey }); }
    function need(h) { if (y - h < M + 20) np(); }
    function wrap(t, f, s, w) { var words = safe(f, t).split(/\s+/), lines = [], cur = ""; words.forEach(function (x) { var tt = cur ? cur + " " + x : x; if (f.widthOfTextAtSize(tt, s) > w && cur) { lines.push(cur); cur = x; } else cur = tt; }); if (cur) lines.push(cur); return lines; }
    function para(t, o) { o = o || {}; var f = o.bold ? B : F, s = o.size || 10, ind = o.indent || 0, lh = s * 1.45, ls = wrap(t, f, s, W - 2 * M - ind); need(ls.length * lh + (o.after == null ? 4 : o.after)); ls.forEach(function (l) { page.drawText(l, { x: M + ind, y: y - s, size: s, font: f, color: o.color || ink }); y -= lh; }); y -= (o.after == null ? 4 : o.after); }
    function field(label, val) { if (!val) return; need(16); page.drawText(safe(B, label), { x: M, y: y - 9, size: 8.5, font: B, color: grey }); var ls = wrap(val, F, 10, W - 2 * M - 120); ls.forEach(function (l, i) { page.drawText(l, { x: M + 120, y: y - 9 - i * 13, size: 10, font: F, color: ink }); }); y -= Math.max(16, ls.length * 13 + 3); }
    np();
    page.drawText("SayBon", { x: M, y: y - 22, size: 24, font: B, color: ink }); y -= 34;
    page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 1.5, color: gold }); y -= 20;
    para(K.title, { bold: true, size: 17, after: 2 });
    para("SayBon and " + r.org, { size: 11, color: grey, after: 10 });
    para("The " + K.party.toLowerCase() + "'s registration", { bold: true, size: 11, after: 4 });
    field("Name", r.org); field("Type", r.orgType); field("Address", [r.address, r.city, r.country].filter(Boolean).join(", "));
    field("Administrator", r.adminName + (r.adminRole ? ", " + r.adminRole : "")); field("Email", r.email); field("Phone", r.phone); field("WhatsApp", r.whatsapp);
    field(K.units.charAt(0).toUpperCase() + K.units.slice(1), r.count); field("Levels", r.levels);
    (r.rows || []).forEach(function (x, i) { field(i ? "" : "Departments", x.dept + ": " + x.field + ", " + x.n + " " + K.units + (x.level ? ", from " + x.level : "")); });
    field("Notes", r.notes);
    y -= 8;
    para("The agreement", { bold: true, size: 12, after: 5 });
    K.blocks.forEach(function (b) { if (b.k === "h") para(b.t, { bold: true, size: 10.5, after: 2 }); else if (b.k === "li") para("•  " + b.t, { indent: 10, after: 2 }); else para(b.t, { after: 5 }); });
    y -= 6;
    if (K.prices) { para("Prices", { bold: true, size: 10.5, after: 3 }); [K.prices.head].concat(K.prices.rows).forEach(function (row, i) { para(row.join("   |   "), { bold: i === 0, size: 9.5, after: 1 }); }); y -= 6; }
    need(150);
    var half = (W - 2 * M - 30) / 2, top = y;
    async function sigCol(x, who, sigBytes, name, title, date) {
      page.drawText(safe(B, who), { x: x, y: top - 10, size: 8.5, font: B, color: gold });
      if (sigBytes) { try { var im = await pdf.embedPng(sigBytes), d = im.scaleToFit(half - 10, 52); page.drawImage(im, { x: x, y: top - 22 - d.height, width: d.width, height: d.height }); } catch (e) { console.error("sig embed", e.message); } }
      page.drawLine({ start: { x: x, y: top - 80 }, end: { x: x + half, y: top - 80 }, thickness: .8, color: grey });
      page.drawText("Signature", { x: x, y: top - 91, size: 7.5, font: F, color: grey });
      page.drawText(safe(F, name || ""), { x: x, y: top - 108, size: 10, font: F, color: ink }); page.drawText("Name", { x: x, y: top - 118, size: 7.5, font: F, color: grey });
      page.drawText(safe(F, title || ""), { x: x, y: top - 134, size: 10, font: F, color: ink }); page.drawText("Title", { x: x, y: top - 144, size: 7.5, font: F, color: grey });
      page.drawText(safe(F, date || ""), { x: x, y: top - 160, size: 10, font: F, color: ink }); page.drawText("Date", { x: x, y: top - 170, size: 7.5, font: F, color: grey });
    }
    need(190);
    top = y;
    var orgSig = r.signature ? Buffer.from(String(r.signature).split(",")[1], "base64") : null, sbSig = null;
    if (counter) { try { sbSig = fs.readFileSync(SIGFILE); } catch (e) { console.error("saybon signature file missing"); } }
    await sigCol(M, "For SayBon", sbSig, counter ? "Adelaide Duah Amponsah" : "", counter ? "Founder" : "", counter ? counter.date : "");
    await sigCol(M + half + 30, "For " + r.org, orgSig, r.signerName, r.signerTitle, r.signedDate);
    y = top - 190;
    if (!counter) para("Awaiting SayBon's countersignature.", { size: 9, color: grey });
    if (counter && counter.passkey) {
      np(); para(r.kind === "company" ? "Your administrator access key" : "Your administrator passkey", { bold: true, size: 13, after: 6 });
      para(counter.passkey, { bold: true, size: 20, after: 8 });
      para(r.kind === "company" ? "Open saybonapp.com/professional, choose \"For my organisation\" and type this key in the access key box. Keep it private: it opens your organisation's hub, where you add employees, give each an individual key, and pay. If it is ever lost or shared by mistake, ask SayBon and it will be replaced." : "Open saybonapp.com/schools, choose \"My school has a passkey\" and type this key. Keep it private: it opens your school's hub. If it is ever lost or shared by mistake, ask SayBon and it will be replaced.", { size: 10 });
    }
    return Buffer.from(await pdf.save());
  }

  app.locals.buildAgreementPdf = buildPdf;

  // ---------- email ----------
  // Goes through ./mailer.js (HTTPS, not SMTP). Returns { ok, via, why } and never throws; failures are logged loudly and kept on the request.
  var sendMail = require("./mailer.js");
  async function mail(to, subject, text, att) {
    var r = await sendMail({ to: to, subject: subject, text: text, attachments: att ? [att] : [] });
    if (!r.ok) console.error("REGISTER MAIL FAILED to " + to + " (" + subject + "): " + r.why);
    return r;
  }
  function brief(r) { return { ok: !!r.ok, via: r.via || "", why: r.why || "" }; }
  var REGISTRATION_NOTIFY_EMAILS = String(process.env.REGISTRATION_NOTIFY_EMAILS || ADMINS.join(","))
    .split(",").map(function (x) { return x.trim().toLowerCase(); })
    .filter(function (x, i, a) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) && a.indexOf(x) === i; });
  async function notifyOwner(subject, text, att) {
    if (!REGISTRATION_NOTIFY_EMAILS.length) return { ok: false, via: "none", why: "REGISTRATION_NOTIFY_EMAILS is empty" };
    var results = await Promise.all(REGISTRATION_NOTIFY_EMAILS.map(function (to) { return mail(to, subject, text, att); }));
    var failures = results.map(function (x, i) { return x.ok ? "" : REGISTRATION_NOTIFY_EMAILS[i] + ": " + (x.why || "send failed"); }).filter(Boolean);
    return {
      ok: results.length > 0 && results.every(function (x) { return !!x.ok; }),
      via: results.map(function (x) { return x.via || "none"; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(","),
      why: failures.join("; "),
      recipients: REGISTRATION_NOTIFY_EMAILS.map(function (email, i) {
        return { email: email, ok: !!results[i].ok, via: results[i].via || "", why: results[i].why || "" };
      })
    };
  }

  app.get("/api/register/content", function (req, res) {
    var K = AG.KINDS[String(req.query.kind || "")]; if (!K) return res.status(400).json({ error: "unknown kind" });
    res.json({ version: AG.VERSION, label: K.label, party: K.party, units: K.units, summary: K.summary, prices: K.prices, need: K.need, blocks: K.blocks });
  });

  var hits = {};
  app.post("/api/register/submit", json, async function (req, res) {
    try {
      var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim(), now = Date.now();
      hits[ip] = (hits[ip] || []).filter(function (t) { return now - t < 3600000; });
      if (hits[ip].length >= 5) return res.status(429).json({ error: "Too many submissions. Please try again later." });
      var b = req.body || {}, kind = b.kind === "school" ? "school" : (b.kind === "company" ? "company" : "");
      if (!kind) return res.status(400).json({ error: "Something went wrong. Please reload the page." });
      var r = { kind: kind, org: c(b.org, 120), orgType: c(b.orgType, 60), address: c(b.address, 160), city: c(b.city, 60), country: c(b.country, 60), adminName: c(b.adminName, 80), adminRole: c(b.adminRole, 80), email: c(b.email, 120).toLowerCase(), phone: c(b.phone, 40), whatsapp: c(b.whatsapp, 40), count: c(b.count, 20), levels: c(b.levels, 160), notes: c(b.notes, 800), signerName: c(b.signerName, 80), signerTitle: c(b.signerTitle, 80) };
      r.rows = (Array.isArray(b.rows) ? b.rows : []).slice(0, 12).map(function (x) { return { dept: c(x && x.dept, 60), field: c(x && x.field, 80), n: c(x && x.n, 10), level: c(x && x.level, 6) }; }).filter(function (x) { return x.dept || x.field; });
      if (!r.org || !r.adminName || !r.count) return res.status(400).json({ error: "Please fill in the name, the administrator and the number of " + AG.KINDS[kind].units + "." });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) return res.status(400).json({ error: "Please enter a valid email address." });
      if (!r.phone && !r.whatsapp) return res.status(400).json({ error: "Please give a phone or WhatsApp number." });
      if (!b.agreed) return res.status(400).json({ error: "Please tick the box to confirm you have read and agree to the agreement." });
      if (!r.signerName || !r.signerTitle) return res.status(400).json({ error: "Please type the name and position of the person signing." });
      var sig = String(b.signature || ""); if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(sig) || sig.length > 400000 || sig.length < 1500) return res.status(400).json({ error: "Please sign in the box." });
      hits[ip].push(now);
      r.signature = sig; r.signedDate = new Date().toISOString().slice(0, 10); r.version = AG.VERSION; r.status = "signed"; r.ip = ip; r.createdAt = TS();
      var ref = await db.collection("partnerRequests").add(r), pdf = null;
      try { pdf = await buildPdf(r, null); } catch (pe) { console.error("register pdf failed", pe); if (app.locals.reportBug) app.locals.reportBug("register pdf: " + (pe && pe.message), "server", pe && pe.stack); }
      var K = AG.KINDS[kind], att = pdf ? { filename: "SayBon-" + kind + "-agreement-signed-by-" + r.org.replace(/[^A-Za-z0-9]+/g, "-").slice(0, 30) + ".pdf", content: pdf } : null;
      var ownerText = r.org + " (" + kind + ") has registered and signed.\nAdministrator: " + r.adminName + "\nEmail: " + r.email + "\nPhone: " + r.phone + "  WhatsApp: " + r.whatsapp + "\nCount: " + r.count + (pdf ? "" : "\n\n(The PDF could not be built. The registration is saved.)") + "\n\nCountersign in the admin: saybonapp.com/partner/admin.html";
      var clientText = "Thank you, " + r.adminName + ".\n\nYour registration and signed agreement for " + K.label + " are " + (pdf ? "attached" : "received") + ". SayBon will be in touch very soon: we countersign and email you the fully signed agreement.\n\nSayBon · Easy · Fun · French";
      var sent = await Promise.all([notifyOwner("New " + K.label + " registration: " + r.org, ownerText, att), mail(r.email, "SayBon: we have received your signed agreement", clientText, att)]);
      try { await ref.update({ mail: { owner: sent[0], client: brief(sent[1]), at: Date.now() }, pdfOk: !!pdf }); } catch (ue) { console.error("register mail status", ue && ue.message); }
      res.json({ ok: true, id: ref.id, pdf: pdf ? pdf.toString("base64") : "", emailed: !!sent[1].ok });
    } catch (e) { console.error("register submit", e); if (app.locals.reportBug) app.locals.reportBug("register submit: " + (e && e.message), "server", e && e.stack); res.status(500).json({ error: "Could not send. Please try again." }); }
  });

  app.get("/api/register/list", async function (req, res) {
    if (!(await staffOnly(req, res))) return;
    try {
      var snap = await db.collection("partnerRequests").orderBy("createdAt", "desc").limit(200).get(), out = [];
      snap.forEach(function (d) { var x = d.data(); delete x.signature; delete x.ip; x.id = d.id; x.createdAt = x.createdAt && x.createdAt.toDate ? x.createdAt.toDate().toISOString() : ""; x.countersignedAt = x.countersignedAt && x.countersignedAt.toDate ? x.countersignedAt.toDate().toISOString() : ""; out.push(x); });
      res.json({ requests: out });
    } catch (e) { console.error("register list", e); res.status(500).json({ error: "failed" }); }
  });

  // Re-send the two "signed" emails for a registration whose emails failed (not for countersigned ones: the passkey is only shown once).
  app.post("/api/register/resend", json, async function (req, res) {
    if (!(await staffOnly(req, res))) return;
    try {
      var ref = db.collection("partnerRequests").doc(String((req.body && req.body.id) || "")), d = await ref.get();
      if (!d.exists) return res.status(404).json({ error: "not found" });
      var r = d.data(); if (r.status === "countersigned") return res.status(400).json({ error: "Already countersigned." });
      var K = AG.KINDS[r.kind], pdf = null; try { pdf = await buildPdf(r, null); } catch (pe) { console.error("resend pdf", pe); }
      var att = pdf ? { filename: "SayBon-" + r.kind + "-agreement-signed-by-" + String(r.org).replace(/[^A-Za-z0-9]+/g, "-").slice(0, 30) + ".pdf", content: pdf } : null;
      var sent = await Promise.all([
        notifyOwner("New " + K.label + " registration: " + r.org, r.org + " (" + r.kind + ") has registered and signed.\nAdministrator: " + r.adminName + "\nEmail: " + r.email + "\nPhone: " + r.phone + "  WhatsApp: " + r.whatsapp + "\nCount: " + r.count + "\n\nCountersign in the admin: saybonapp.com/partner/admin.html", att),
        mail(r.email, "SayBon: we have received your signed agreement", "Thank you, " + r.adminName + ".\n\nYour registration and signed agreement for " + K.label + " are " + (pdf ? "attached" : "received") + ". SayBon will be in touch very soon: we countersign and email you the fully signed agreement.\n\nSayBon · Easy · Fun · French", att)]);
      await ref.update({ mail: { owner: sent[0], client: brief(sent[1]), at: Date.now() }, pdfOk: !!pdf });
      res.json({ ok: true, owner: brief(sent[0]), client: brief(sent[1]) });
    } catch (e) { console.error("register resend", e); res.status(500).json({ error: "failed" }); }
  });

  // Sends a test email to the signed-in staff member and says exactly what is (not) configured.
  app.post("/api/register/mailtest", json, async function (req, res) {
    var me = await staffOnly(req, res); if (!me) return;
    var cfg = { brevo: !!process.env.BREVO_API_KEY, resend: !!process.env.RESEND_API_KEY, smtp: !!process.env.SMTP_HOST, from: !!(process.env.MAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER), notify: REGISTRATION_NOTIFY_EMAILS };
    var r = await sendMail({ to: me.email, subject: "SayBon email test", text: "If you can read this, the SayBon server can send email. Sent " + new Date().toISOString() });
    res.json({ configured: cfg, sentTo: me.email, result: brief(r) });
  });

  app.post("/api/register/countersign", json, async function (req, res) {
    var me = await staffOnly(req, res); if (!me) return;
    try {
      var ref = db.collection("partnerRequests").doc(String((req.body && req.body.id) || "")), d = await ref.get();
      if (!d.exists) return res.status(404).json({ error: "not found" });
      var r = d.data(), K = AG.KINDS[r.kind], passkey = null, schoolId = r.schoolId || null;
      if (r.status === "countersigned") return res.status(400).json({ error: "Already countersigned." });
      if (r.kind === "company") {
        if (!app.locals.createCompany) return res.status(500).json({ error: "Organisation setup is not available." });
        var madeC = await app.locals.createCompany(r.org, r.email, me.email); passkey = madeC.masterKey; schoolId = madeC.companyId;
      }
      if (r.kind === "school") {
        if (!app.locals.createSchool) return res.status(500).json({ error: "School setup is not available." });
        var made = await app.locals.createSchool(r.org, r.email, me.email); passkey = made.masterKey; schoolId = made.schoolId;
      }
      var pdf = await buildPdf(r, { date: new Date().toISOString().slice(0, 10), passkey: passkey });
      await ref.update({ status: "countersigned", countersignedAt: TS(), countersignedBy: me.email, schoolId: schoolId || null });
      var att = { filename: "SayBon-" + r.kind + "-agreement-fully-signed.pdf", content: pdf };
      var body = "Dear " + r.adminName + ",\n\nThank you for partnering with SayBon. Your fully signed agreement is attached." + (passkey ? "\n\nYour administrator " + (r.kind === "company" ? "access key" : "passkey") + " is in the attached agreement (last page). " + (r.kind === "company" ? "Open saybonapp.com/professional, choose \"For my organisation\" and enter it in the access key box." : "Open saybonapp.com/schools, choose \"My school has a passkey\" and enter it.") : "\n\nYour hub and administrator access key will follow within 48 hours.") + "\n\nSayBon · Easy · Fun · French";
      var sent = await mail(r.email, "SayBon: your signed partnership agreement", body, att);
      var sentOwn = await notifyOwner("Countersigned: " + r.org, "You countersigned the " + r.kind + " agreement for " + r.org + ". The fully signed copy is attached" + (passkey ? "; the administrator passkey is on its last page." : "."), att);
      await ref.update({ mailCountersign: { client: brief(sent), owner: sentOwn, at: Date.now() } }).catch(function () {});
      res.json({ ok: true, emailed: !!sent.ok, emailError: sent.ok ? "" : sent.why, passkey: passkey, pdf: pdf.toString("base64") });
    } catch (e) { console.error("register countersign", e); if (app.locals.reportBug) app.locals.reportBug("register countersign: " + (e && e.message), "server", e && e.stack); res.status(500).json({ error: "failed" }); }
  });
};


