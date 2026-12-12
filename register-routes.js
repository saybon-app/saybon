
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
  // Designed to match SayBon's official receipt: deep green header with a gold stripe, serif title,
  // small-caps labels, a gold seal, and a green footer on every page.
  async function buildPdf(r, counter) {
    var L = require("pdf-lib"), K = AG.KINDS[r.kind], pdf = await L.PDFDocument.create();
    var F = await pdf.embedFont(L.StandardFonts.Helvetica), B = await pdf.embedFont(L.StandardFonts.HelveticaBold);
    var S = await pdf.embedFont(L.StandardFonts.TimesRomanBold);
    var W = 595, H = 842, M = 50, FOOT = 30, TOPBAR = 30;
    function rgb(h) { return L.rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255); }
    var GREEN = rgb("#0a4430"), GREEN2 = rgb("#0e5a3f"), GOLD = rgb("#c9a227"), GOLDTXT = rgb("#a98318"), MINT = rgb("#bfe6d2"), KICK = rgb("#1b7a52"),
        TITLE = rgb("#0a3a29"), ink = rgb("#17261f"), grey = rgb("#6a8478"), body = rgb("#41564b"), RULE = rgb("#e3ece6"), PANEL = rgb("#eef7f1"), WHITE = L.rgb(1, 1, 1);
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function hexa(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
    function band(page, x, y, w, h, c1, c2, c3) {
      var n = 48, sw = w / n, a = hexa(c1), b = hexa(c2), c = c3 ? hexa(c3) : null;
      for (var i = 0; i < n; i++) {
        var t = i / (n - 1), col = c ? (t < .5 ? mix(a, b, t * 2) : mix(b, c, (t - .5) * 2)) : mix(a, b, t);
        page.drawRectangle({ x: x + i * sw, y: y, width: sw + .6, height: h, color: L.rgb(col[0], col[1], col[2]) });
      }
    }
    function safe(f, s) { var o = ""; String(s).split("").forEach(function (ch) { try { f.encodeText(ch); o += ch; } catch (e) { o += "?"; } }); return o; }
    function spaced(t) { return safe(B, t).toUpperCase(); }
    function caps(page, t, x, y, size, color, sp) { // letter-spaced small caps
      var s = spaced(t), cx = x; for (var i = 0; i < s.length; i++) { page.drawText(s[i], { x: cx, y: y, size: size, font: B, color: color }); cx += B.widthOfTextAtSize(s[i], size) + (sp || 1.2); } return cx - x;
    }
    var page, y, first = true;
    function np() {
      page = pdf.addPage([W, H]);
      if (first) {
        first = false;
        var hh = 112; band(page, 0, H - hh, W, hh, "#0a4430", "#0e5a3f");
        band(page, 0, H - hh - 6, W, 6, "#c9a227", "#e8cf7a", "#c9a227");
        page.drawText("SayBon", { x: M, y: H - 58, size: 34, font: S, color: WHITE });
        caps(page, K.label || "French for Schools", M, H - 78, 8.5, MINT, 2.2);
        page.drawText("Easy · Fun · French".replace("·", "."), { x: M, y: H - 96, size: 8.5, font: F, color: MINT });
        var rt = ["saybonapp.com", "saybon.fr@gmail.com", "Ghana"];
        rt.forEach(function (t, i) { var w = F.widthOfTextAtSize(t, 9.5); page.drawText(t, { x: W - M - w, y: H - 50 - i * 14, size: 9.5, font: F, color: rgb("#d7efe2") }); });
        y = H - hh - 6 - 30;
      } else {
        band(page, 0, H - TOPBAR, W, TOPBAR - 3, "#0a4430", "#0e5a3f");
        band(page, 0, H - TOPBAR - 3, W, 3, "#c9a227", "#e8cf7a", "#c9a227");
        page.drawText("SayBon", { x: M, y: H - 20, size: 13, font: S, color: WHITE });
        var tt = safe(F, K.label || ""), tw = F.widthOfTextAtSize(tt, 9); page.drawText(tt, { x: W - M - tw, y: H - 19, size: 9, font: F, color: MINT });
        y = H - TOPBAR - 3 - 26;
      }
    }
    function need(h) { if (y - h < FOOT + 30) np(); }
    function wrap(t, f, s, w) { var words = safe(f, t).split(/\s+/), lines = [], cur = ""; words.forEach(function (x) { var tt = cur ? cur + " " + x : x; if (f.widthOfTextAtSize(tt, s) > w && cur) { lines.push(cur); cur = x; } else cur = tt; }); if (cur) lines.push(cur); return lines; }
    function para(t, o) { o = o || {}; var f = o.bold ? B : (o.serif ? S : F), s = o.size || 10, ind = o.indent || 0, lh = s * 1.5, ls = wrap(t, f, s, W - 2 * M - ind); need(ls.length * lh + (o.after == null ? 4 : o.after)); ls.forEach(function (l) { page.drawText(l, { x: M + ind, y: y - s, size: s, font: f, color: o.color || body }); y -= lh; }); y -= (o.after == null ? 4 : o.after); }
    function field(label, val) {
      if (val == null || val === "") return; var ls = wrap(String(val), F, 10, W - 2 * M - 128), hgt = Math.max(24, ls.length * 14 + 12); need(hgt);
      caps(page, label, M, y - 14, 7.2, grey, 1);
      ls.forEach(function (l, i) { page.drawText(l, { x: M + 128, y: y - 14 - i * 14, size: 10, font: F, color: ink }); });
      page.drawLine({ start: { x: M, y: y - hgt + 3 }, end: { x: W - M, y: y - hgt + 3 }, thickness: .6, color: RULE }); y -= hgt;
    }
    np();
    var signedBoth = !!counter, today = (counter && counter.date) || r.signedDate || "";
    caps(page, "Partnership agreement", M, y - 8, 8.5, KICK, 2); y -= 18;
    var tl = wrap(K.title, S, 22, W - 2 * M); tl.forEach(function (l) { page.drawText(l, { x: M, y: y - 22, size: 22, font: S, color: TITLE }); y -= 27; }); y -= 2;
    page.drawText(safe(F, "SayBon and " + r.org), { x: M, y: y - 11, size: 11.5, font: F, color: grey }); y -= 28;
    // meta: two columns like the receipt
    var cw = (W - 2 * M - 30) / 2, top = y;
    caps(page, "Registered by", M, top - 8, 7.2, grey, 1.2);
    page.drawText(safe(B, r.org || ""), { x: M, y: top - 25, size: 12.5, font: B, color: rgb("#0a1a12") });
    page.drawText(safe(F, r.email || ""), { x: M, y: top - 40, size: 9.5, font: F, color: body });
    caps(page, "Agreement date", M + cw + 30, top - 8, 7.2, grey, 1.2);
    page.drawText(safe(B, today || "Pending"), { x: M + cw + 30, y: top - 25, size: 12.5, font: B, color: rgb("#0a1a12") });
    page.drawText(signedBoth ? "Signed by both parties" : "Awaiting SayBon's countersignature", { x: M + cw + 30, y: top - 40, size: 9.5, font: F, color: body });
    y = top - 62;
    caps(page, "The " + K.party.toLowerCase() + "'s registration", M, y - 8, 8, KICK, 1.8); y -= 14;
    page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 1.2, color: GREEN }); y -= 2;
    field("Name", r.org); field("Type", r.orgType); field("Address", [r.address, r.city, r.country].filter(Boolean).join(", "));
    field("Administrator", (r.adminName || "") + (r.adminRole ? ", " + r.adminRole : "")); field("Email", r.email); field("Phone", r.phone); field("WhatsApp", r.whatsapp);
    field(K.units.charAt(0).toUpperCase() + K.units.slice(1), r.count); field("Levels", r.levels);
    (r.rows || []).forEach(function (x, i) { field(i ? "" : "Departments", x.dept + ": " + x.field + ", " + x.n + " " + K.units + (x.level ? ", from " + x.level : "")); });
    field("Notes", r.notes);
    y -= 14;
    need(60); caps(page, "The agreement", M, y - 8, 8, KICK, 1.8); y -= 14;
    page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 1.2, color: GREEN }); y -= 12;
    K.blocks.forEach(function (b) {
      if (b.k === "h") { need(70); y -= 4; para(b.t, { bold: true, size: 10.5, after: 2, color: TITLE }); }
      else if (b.k === "li") {
        var ls = wrap(b.t, F, 10, W - 2 * M - 16); need(ls.length * 15 + 3);
        page.drawCircle({ x: M + 4, y: y - 7, size: 1.8, color: GOLD });
        ls.forEach(function (l) { page.drawText(l, { x: M + 16, y: y - 10, size: 10, font: F, color: body }); y -= 15; }); y -= 3;
      } else para(b.t, { after: 6 });
    });
    y -= 8;
    if (K.prices) {
      need(70); caps(page, "Prices", M, y - 8, 8, KICK, 1.8); y -= 16;
      var rows = [K.prices.head].concat(K.prices.rows), nc = rows[0].length, c0 = (W - 2 * M) * (nc > 2 ? .4 : .62), cr = ((W - 2 * M) - c0) / Math.max(1, nc - 1);
      rows.forEach(function (row, i) {
        need(24);
        row.forEach(function (cell, j) {
          var t = safe(i === 0 ? B : F, i === 0 ? String(cell).toUpperCase() : cell), sz = i === 0 ? 7.4 : 10, f = i === 0 ? B : F, col = i === 0 ? grey : ink;
          if (j === 0) page.drawText(t, { x: M, y: y - 15, size: sz, font: f, color: col });
          else { var w = f.widthOfTextAtSize(t, sz); page.drawText(t, { x: M + c0 + j * cr - w, y: y - 15, size: sz, font: f, color: col }); }
        });
        page.drawLine({ start: { x: M, y: y - 22 }, end: { x: W - M, y: y - 22 }, thickness: i === 0 ? 1.4 : .6, color: i === 0 ? GREEN : RULE }); y -= 24;
      });
      y -= 14;
    }
    // ---------- signatures ----------
    need(210);
    caps(page, "Signatures", M, y - 8, 8, KICK, 1.8); y -= 14;
    page.drawLine({ start: { x: M, y: y }, end: { x: W - M, y: y }, thickness: 1.2, color: GREEN }); y -= 8;
    var half = (W - 2 * M - 40) / 2; top = y;
    async function sigCol(x, who, sigBytes, name, title, date) {
      caps(page, who, x, top - 12, 7.6, GOLDTXT, 1.6);
      if (sigBytes) { try { var im = await pdf.embedPng(sigBytes), d = im.scaleToFit(half - 10, 54); page.drawImage(im, { x: x, y: top - 24 - d.height, width: d.width, height: d.height }); } catch (e) { console.error("sig embed", e.message); } }
      page.drawLine({ start: { x: x, y: top - 84 }, end: { x: x + half, y: top - 84 }, thickness: 1.1, color: GREEN });
      function lab(t, yy, v) { page.drawText(safe(B, v || ""), { x: x, y: yy, size: 10.5, font: B, color: rgb("#0a1a12") }); page.drawText(t, { x: x, y: yy - 11, size: 8, font: F, color: grey }); }
      page.drawText("Signature", { x: x, y: top - 95, size: 8, font: F, color: grey });
      lab("Name", top - 114, name); lab("Title", top - 144, title); lab("Date", top - 174, date);
    }
    var orgSig = r.signature ? Buffer.from(String(r.signature).split(",")[1], "base64") : null, sbSig = null;
    if (counter) { try { sbSig = fs.readFileSync(SIGFILE); } catch (e) { console.error("saybon signature file missing"); } }
    await sigCol(M, "For SayBon", sbSig, counter ? "Adelaide Duah Amponsah" : "", counter ? "Founder, SayBon" : "", counter ? counter.date : "");
    await sigCol(M + half + 40, "For " + r.org, orgSig, r.signerName, r.signerTitle, r.signedDate);
    if (counter) { // gold seal, like the receipt
      var cx = W - M - 38, cy = top - 150;
      page.drawCircle({ x: cx, y: cy, size: 34, borderColor: GOLD, borderWidth: 1.4 });
      var sl = ["SAYBON", "SIGNED", String(counter.date || "").slice(0, 4)];
      sl.forEach(function (t, i) { var w = B.widthOfTextAtSize(t, 8); page.drawText(t, { x: cx - w / 2 - 1, y: cy + 9 - i * 11, size: 8, font: B, color: GOLDTXT, rotate: L.degrees(0) }); });
    }
    y = top - 196;
    if (!counter) {
      need(46); page.drawRectangle({ x: M, y: y - 34, width: W - 2 * M, height: 34, color: PANEL });
      page.drawText("Awaiting SayBon's countersignature. You will receive the fully signed copy by email.", { x: M + 14, y: y - 21, size: 9.5, font: B, color: KICK }); y -= 44;
    }
    if (counter && counter.passkey) {
      np();
      caps(page, r.kind === "company" ? "Administrator access" : "Administrator access", M, y - 8, 8.5, KICK, 2); y -= 20;
      page.drawText(r.kind === "company" ? "Your access key" : "Your administrator passkey", { x: M, y: y - 22, size: 22, font: S, color: TITLE }); y -= 40;
      page.drawRectangle({ x: M, y: y - 62, width: W - 2 * M, height: 62, color: PANEL });
      page.drawRectangle({ x: M, y: y - 62, width: 4, height: 62, color: GOLD });
      page.drawText(safe(S, counter.passkey), { x: M + 24, y: y - 40, size: 26, font: S, color: TITLE }); y -= 82;
      para(r.kind === "company" ? "Open saybonapp.com/professional, choose \"For my organisation\" and type this key in the access key box. Keep it private: it opens your organisation's hub, where you add employees, give each an individual key, and pay. If it is ever lost or shared by mistake, ask SayBon and it will be replaced." : "Open saybonapp.com/schools, choose \"My school has a passkey\" and type this key. Keep it private: it opens your school's hub. If it is ever lost or shared by mistake, ask SayBon and it will be replaced.", { size: 10.5 });
    }
    // footer + page numbers on every page, like the receipt
    var pages = pdf.getPages();
    pages.forEach(function (pg, i) {
      pg.drawRectangle({ x: 0, y: 0, width: W, height: FOOT, color: GREEN });
      pg.drawText(safe(F, "SayBon · " + (K.label || "")).replace("·", "-"), { x: M, y: 11, size: 8.5, font: F, color: MINT });
      var mid = "saybonapp.com", mw = F.widthOfTextAtSize(mid, 8.5); pg.drawText(mid, { x: W / 2 - mw / 2, y: 11, size: 8.5, font: F, color: MINT });
      var pn = "Page " + (i + 1) + " of " + pages.length, pw = F.widthOfTextAtSize(pn, 8.5); pg.drawText(pn, { x: W - M - pw, y: 11, size: 8.5, font: F, color: MINT });
    });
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




