// French for Professionals: the organisation hub (companies, institutions, the military).
//   PUBLIC      POST /api/company/redeem        { key }                       -> { token, role, ... }  (administrator key or employee key)
//   ANY MEMBER  GET  /api/company/me            (Bearer)
//   ADMIN       GET  /api/company/staff         (Bearer)                      -> employees, keys, levels, progress, sets unlocked
//   ADMIN       POST /api/company/staff/add     { people:[{name,dept,field,level}] }
//   ADMIN       POST /api/company/staff/update  { id, name?, dept?, field?, level? }
//   ADMIN       POST /api/company/staff/revoke  { id }   |  /replace { id }
//   ADMIN       GET  /api/company/pay/quote     -> what each level costs for the next set / all remaining sets
//   ADMIN       POST /api/company/pay/init      { mode:"next"|"all", levels:["A0",...] }
//   ADMIN       GET  /api/company/pay/verify?reference=...
//   ADMIN       GET  /api/company/pay/history
//   EMPLOYEE    POST /api/company/ping          { done, total }               -> last active + lessons done
//   SAYBON      POST /api/company/admin/create | /master ;  GET /api/company/admin/list
// Prices follow the signed agreement: per employee, per set of 25 lessons. 1 to 24 employees: $30 a set ($20 for the first set,
// because the first ten lessons are free). 25 or more: $15 a set ($10 first). The rate depends on how many employees are registered
// on the day the organisation pays. Paid sets unlock for every employee at that level.
var crypto = require("crypto");
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db;
  var ADMINS = ["saybon.fr@gmail.com", "adlaideduah@gmail.com"];
  var PEPPER = process.env.COMPANY_KEY_PEPPER || process.env.SCHOOL_KEY_PEPPER || "saybon-company-v1";
  var ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var SITE = process.env.SITE_URL || "https://saybonapp.com";
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "1mb" }) : function (q, r, n) { n(); };
  var LEVELS = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"], LIMITS = [10, 25, 50, 75, 100], FREE = 10;
  var SELL = { A0: 4, A1: 4 };   // levels with sets on sale, and how many sets (same rule as the individual paywall)
  var LKEY = { A0: "a0-tout-public", A1: "a1", A2: "a2", B1: "b1", B2: "b2", C1: "c1", C2: "c2" };

  function clean(k) { return String(k || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function hash(k) { return crypto.createHash("sha256").update(PEPPER + ":" + clean(k)).digest("hex"); }
  function rand(n) { var s = "", i; for (i = 0; i < n; i++) s += ALPHA[crypto.randomInt(ALPHA.length)]; return s; }
  function dash(s) { return s.replace(/(.{4})/g, "$1-").replace(/-$/, ""); }
  function masterKey() { return "ORG-" + dash(rand(12)); }
  function staffKey() { return "EMP-" + dash(rand(8)); }
  function squash(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function lvl(x) { x = String(x || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return LEVELS.indexOf(x) >= 0 ? x : "A0"; }
  function today() { return new Date().toISOString().slice(0, 10); }
  async function uniqueKey(make) {
    for (var i = 0; i < 8; i++) { var k = make(), d = await db.collection("companyKeys").doc(hash(k)).get(); if (!d.exists) return k; }
    throw new Error("could not make a unique key");
  }
  async function log(cid, actor, action, detail) {
    try { await db.collection("companyLogs").add({ companyId: cid, actor: actor, action: action, detail: detail || "", at: TS() }); } catch (e) { console.error("companyLog", e && e.message); }
  }
  function bug(msg, e) { if (app.locals.reportBug) app.locals.reportBug(msg + ": " + (e && e.message), "server", e && e.stack); }

  // ---- prices ----
  function setPrice(nStaff, k) { var hi = nStaff >= 25; return k === 1 ? (hi ? 10 : 20) : (hi ? 15 : 30); }   // dollars, per employee, for set k (1-based)
  function plan(company, staff, mode, wantLevels) {
    var packs = company.packs || {}, n = staff.length, lines = [], total = 0;
    LEVELS.forEach(function (L) {
      if (wantLevels && wantLevels.indexOf(L) < 0) return;
      var heads = staff.filter(function (s) { return s.level === L && s.status === "active"; }).length, have = packs[L] | 0, cap = SELL[L] || 0;
      var line = { level: L, employees: heads, have: have, cap: cap, sets: [], usd: 0, to: have, status: "" };
      if (!cap) line.status = "soon";
      else if (have >= cap) line.status = "full";
      else if (!heads) line.status = "empty";
      else {
        var last = mode === "all" ? cap : have + 1;
        for (var k = have + 1; k <= last; k++) { var p = setPrice(n, k); line.sets.push({ set: k, from: LIMITS[k - 1] + 1, to: LIMITS[k], each: p, usd: p * heads }); line.usd += p * heads; }
        line.to = last; line.status = "buy"; total += line.usd;
      }
      lines.push(line);
    });
    return { lines: lines, total: total, employees: n };
  }

  // ---- who is calling ----
  async function who(req, res) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) { res.status(401).json({ error: "sign in first" }); return null; }
    try {
      var d = await admin.auth().verifyIdToken(t), email = String(d.email || "").toLowerCase();
      if (email && ADMINS.indexOf(email) >= 0) return { uid: d.uid, role: "saybon_admin", email: email };
      if (d.company && (d.role === "company_admin" || d.role === "employee")) return { uid: d.uid, role: d.role, company: d.company, staff: d.staff || null };
      res.status(403).json({ error: "not an organisation account" }); return null;
    } catch (e) { res.status(401).json({ error: "sign in again" }); return null; }
  }
  async function companyOf(req, res, me, needAdmin) {
    var id = me.role === "saybon_admin" ? (req.query.company || (req.body && req.body.companyId)) : me.company;
    if (needAdmin && me.role === "employee") { res.status(403).json({ error: "administrators only" }); return null; }
    if (!id) { res.status(400).json({ error: "organisation missing" }); return null; }
    var d = await db.collection("companies").doc(String(id)).get();
    if (!d.exists) { res.status(404).json({ error: "organisation not found" }); return null; }
    if (d.data().disabled && me.role !== "saybon_admin") { res.status(403).json({ error: "This organisation's access is not active.", code: "disabled" }); return null; }
    return { id: d.id, data: d.data(), ref: db.collection("companies").doc(d.id) };
  }
  function pub(id, c) { return { id: id, name: c.name, packs: c.packs || {} }; }
  async function staffList(co) {
    var snap = await co.ref.collection("staff").get(), out = [];
    snap.forEach(function (d) { var s = d.data(); out.push(Object.assign({ id: d.id }, s)); });
    return out;
  }

  // ---- the gate ----
  var fails = {};
  function limited(ip) { var f = fails[ip]; return !!(f && f.n >= 10 && Date.now() - f.t < 10 * 60 * 1000); }
  function fail(ip) { var f = fails[ip]; if (!f || Date.now() - f.t > 10 * 60 * 1000) f = fails[ip] = { n: 0, t: Date.now() }; f.n++; }
  app.post("/api/company/redeem", json, async function (req, res) {
    var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
    try {
      if (limited(ip)) return res.status(429).json({ error: "Too many tries. Please wait a few minutes." });
      var raw = clean(req.body && req.body.key);
      if (raw.length < 11) { fail(ip); return res.status(400).json({ error: "That key is not valid." }); }
      var kd = await db.collection("companyKeys").doc(hash(raw)).get();
      if (!kd.exists || kd.data().revoked) { fail(ip); return res.status(404).json({ error: "That key is not valid." }); }
      var k = kd.data(), cref = db.collection("companies").doc(k.companyId), cd = await cref.get();
      if (!cd.exists || cd.data().disabled) return res.status(403).json({ error: "This organisation's access is not active." });
      var co = cd.data();
      if (k.type === "master") {
        var uid = "org_" + k.companyId;
        var token = await admin.auth().createCustomToken(uid, { company: k.companyId, role: "company_admin" });
        await log(k.companyId, "administrator key", "sign-in", "");
        return res.json({ token: token, role: "company_admin", uid: uid, company: pub(k.companyId, co) });
      }
      var sref = cref.collection("staff").doc(k.staffId), sd = await sref.get();
      if (!sd.exists || sd.data().status !== "active") return res.status(403).json({ error: "This key has been switched off. Please ask your administrator." });
      var s = sd.data();
      if (!s.activated) await sref.update({ activated: true, activatedAt: TS() });
      var euid = "emp_" + k.companyId + "_" + k.staffId;
      var tok = await admin.auth().createCustomToken(euid, { company: k.companyId, role: "employee", staff: k.staffId });
      return res.json({ token: tok, role: "employee", uid: euid, name: s.name, field: s.field || "", level: s.level || "A0", company: pub(k.companyId, co) });
    } catch (e) { console.error("company redeem", e); bug("company redeem", e); res.status(500).json({ error: "Something went wrong. Try again." }); }
  });

  app.get("/api/company/me", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      if (me.role === "saybon_admin") return res.json({ role: "saybon_admin", email: me.email });
      var co = await companyOf(req, res, me, false); if (!co) return;
      var out = { role: me.role, company: pub(co.id, co.data) };
      if (me.role === "employee") {
        var s = await co.ref.collection("staff").doc(me.staff).get();
        if (!s.exists || s.data().status !== "active") return res.status(403).json({ error: "key switched off", code: "revoked" });
        out.name = s.data().name; out.level = s.data().level; out.field = s.data().field || "";
      }
      res.json(out);
    } catch (e) { console.error("company me", e); res.status(500).json({ error: "failed" }); }
  });

  // used by pro-routes: how much of the path an employee may open
  app.locals.companyAccess = async function (me) {
    var cd = await db.collection("companies").doc(me.company).get();
    if (!cd.exists || cd.data().disabled) return { packs: 0, free: FREE, limit: FREE, next: null, company: true, disabled: true };
    if (me.role === "company_admin") return { packs: 0, free: FREE, limit: FREE, next: null, company: true, admin: true };
    var sd = await cd.ref.collection("staff").doc(me.staff).get();
    if (!sd.exists || sd.data().status !== "active") return { packs: 0, free: FREE, limit: FREE, next: null, company: true, disabled: true };
    var L = sd.data().level, p = Math.max(0, Math.min(4, ((cd.data().packs || {})[L]) | 0));
    return { packs: p, free: FREE, limit: LIMITS[p], next: null, company: true, level: L };
  };

  // ---- employees ----
  app.get("/api/company/staff", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var list = await staffList(co), prog = {};
      await Promise.all(list.map(async function (s) {
        try { var d = await db.collection("levelProgress").doc("emp_" + co.id + "_" + s.id).get(), x = d.exists ? d.data() : {}; prog[s.id] = (x[LKEY[s.level]] && x[LKEY[s.level]].completedLessons || []).length; } catch (e) { prog[s.id] = 0; }
      }));
      var out = list.map(function (s) {
        var p = Math.max(0, Math.min(4, ((co.data.packs || {})[s.level]) | 0));
        return { id: s.id, name: s.name, dept: s.dept || "", field: s.field || "", level: s.level, status: s.status, activated: !!s.activated, key: s.status === "active" ? s.key : null,
          lessons: Math.max(prog[s.id] || 0, s.done || 0), last: s.lastActive || null, open: LIMITS[p] };
      });
      out.sort(function (a, b) { return (a.dept + a.name).localeCompare(b.dept + b.name); });
      var pl = plan(co.data, list, "next");
      res.json({ company: pub(co.id, co.data), staff: out, plan: pl });
    } catch (e) { console.error("company staff", e); bug("company staff", e); res.status(500).json({ error: "failed" }); }
  });

  app.post("/api/company/staff/add", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var people = (req.body && req.body.people) || [], made = [], seen = {};
      if (!Array.isArray(people) || !people.length) return res.status(400).json({ error: "Add at least one person." });
      if (people.length > 200) return res.status(400).json({ error: "Add up to 200 people at a time." });
      var existing = await staffList(co);
      if (existing.length + people.length > 1000) return res.status(400).json({ error: "That is more than 1,000 employees. Please contact SayBon." });
      existing.forEach(function (s) { seen[squash(s.name).toLowerCase() + "|" + s.level] = 1; });
      for (var i = 0; i < people.length; i++) {
        var p = people[i] || {}, name = squash(p.name).slice(0, 80);
        if (name.length < 2) continue;
        var L = lvl(p.level), dk = name.toLowerCase() + "|" + L;
        if (seen[dk]) continue; seen[dk] = 1;
        var key = await uniqueKey(staffKey), ref = co.ref.collection("staff").doc();
        await ref.set({ name: name, dept: squash(p.dept).slice(0, 60), field: squash(p.field).slice(0, 60), level: L, key: key, keyHash: hash(key), status: "active", activated: false, createdAt: TS() });
        await db.collection("companyKeys").doc(hash(key)).set({ type: "staff", companyId: co.id, staffId: ref.id, revoked: false });
        made.push({ id: ref.id, name: name, level: L, key: key });
      }
      if (!made.length) return res.status(400).json({ error: "Nobody was added. Check the names (each person needs a name, and duplicates are skipped)." });
      await log(co.id, me.role === "saybon_admin" ? me.email : "administrator", "employees added", String(made.length));
      res.json({ ok: true, added: made });
    } catch (e) { console.error("company add", e); bug("company add", e); res.status(500).json({ error: "failed" }); }
  });

  async function loadStaff(req, res, me) {
    var co = await companyOf(req, res, me, true); if (!co) return null;
    var id = String((req.body && req.body.id) || ""), d = id ? await co.ref.collection("staff").doc(id).get() : null;
    if (!d || !d.exists) { res.status(404).json({ error: "employee not found" }); return null; }
    return { co: co, id: id, ref: d.ref, s: d.data() };
  }
  app.post("/api/company/staff/update", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStaff(req, res, me); if (!x) return;
      var b = req.body || {}, up = {};
      if (b.name != null && squash(b.name).length >= 2) up.name = squash(b.name).slice(0, 80);
      if (b.dept != null) up.dept = squash(b.dept).slice(0, 60);
      if (b.field != null) up.field = squash(b.field).slice(0, 60);
      if (b.level != null) up.level = lvl(b.level);
      await x.ref.update(up);
      await log(x.co.id, me.role === "saybon_admin" ? me.email : "administrator", "employee changed", x.s.name);
      res.json({ ok: true });
    } catch (e) { console.error("company update", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/company/staff/revoke", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStaff(req, res, me); if (!x) return;
      await x.ref.update({ status: "revoked", revokedAt: TS() });
      await db.collection("companyKeys").doc(x.s.keyHash).set({ type: "staff", companyId: x.co.id, staffId: x.id, revoked: true });
      await log(x.co.id, me.role === "saybon_admin" ? me.email : "administrator", "key switched off", x.s.name);
      res.json({ ok: true });
    } catch (e) { console.error("company revoke", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/company/staff/replace", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStaff(req, res, me); if (!x) return;
      var key = await uniqueKey(staffKey);
      await db.collection("companyKeys").doc(x.s.keyHash).set({ type: "staff", companyId: x.co.id, staffId: x.id, revoked: true });
      await x.ref.update({ key: key, keyHash: hash(key), status: "active", activated: false });
      await db.collection("companyKeys").doc(hash(key)).set({ type: "staff", companyId: x.co.id, staffId: x.id, revoked: false });
      await log(x.co.id, me.role === "saybon_admin" ? me.email : "administrator", "key replaced", x.s.name);
      res.json({ ok: true, key: key });
    } catch (e) { console.error("company replace", e); res.status(500).json({ error: "failed" }); }
  });

  app.post("/api/company/ping", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    if (me.role !== "employee") return res.json({ ok: true });
    try {
      var b = req.body || {}, ref = db.collection("companies").doc(me.company).collection("staff").doc(me.staff), up = { lastActive: today() };
      var d = parseInt(b.done, 10); if (d >= 0 && d <= 200) up.done = d;
      await ref.update(up); res.json({ ok: true });
    } catch (e) { res.json({ ok: false }); }
  });

  // ---- paying ----
  app.get("/api/company/pay/quote", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var list = await staffList(co), mode = req.query.mode === "all" ? "all" : "next";
      var want = String(req.query.levels || "").split(",").map(lvl).filter(function (x, i, a) { return req.query.levels && a.indexOf(x) === i; });
      var pl = plan(co.data, list, mode, want.length ? want : null), rate = await ctx.ghsRate();
      pl.ghs = Math.ceil(pl.lines.reduce(function (t, l) { return t + l.usd; }, 0) * rate);
      res.json(pl);
    } catch (e) { console.error("company quote", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/company/pay/init", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "Payments are not configured yet." });
      var b = req.body || {}, mode = b.mode === "all" ? "all" : "next", want = (b.levels || []).map(lvl).filter(function (x, i, a) { return a.indexOf(x) === i; });
      var list = await staffList(co), pl = plan(co.data, list, mode, want.length ? want : null), buy = pl.lines.filter(function (l) { return l.status === "buy"; });
      if (!buy.length || pl.total <= 0) return res.status(400).json({ error: "There is nothing to pay for." });
      var email = co.data.billingEmail || (me.role === "saybon_admin" ? me.email : "");
      if (!email) return res.status(400).json({ error: "Add a billing email for your organisation (contact SayBon)." });
      var rate = await ctx.ghsRate(), ghs = Math.ceil(pl.total * rate), ref = "org_" + co.id.slice(0, 10) + "_" + Date.now().toString(36);
      var packs = {}; buy.forEach(function (l) { packs[l.level] = l.to; });
      var r = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, amount: ghs * 100, currency: "GHS", reference: ref, callback_url: SITE + "/professional/company/?paid=" + encodeURIComponent(ref), metadata: { company: co.id } }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data || !d.data.authorization_url) { console.error("company paystack init", r.status, JSON.stringify(d).slice(0, 200)); return res.status(502).json({ error: "Could not start the payment. Try again." }); }
      await db.collection("companyPayments").doc(ref).set({ companyId: co.id, email: email, packs: packs, lines: buy.map(function (l) { return { level: l.level, employees: l.employees, from: l.have + 1, to: l.to, usd: l.usd }; }),
        usd: pl.total, ghs: ghs, rate: rate, employees: pl.employees, status: "pending", createdAt: TS() });
      res.json({ url: d.data.authorization_url, reference: ref });
    } catch (e) { console.error("company pay init", e); bug("company pay init", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/company/pay/verify", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var ref = String(req.query.reference || ""), pd = ref ? await db.collection("companyPayments").doc(ref).get() : null;
      if (!pd || !pd.exists || pd.data().companyId !== co.id) return res.status(404).json({ error: "payment not found" });
      var p = pd.data(); if (p.status === "paid") return res.json({ paid: true, usd: p.usd });
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "Payments are not configured yet." });
      var r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(ref), { headers: { Authorization: "Bearer " + key } });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data) return res.status(502).json({ error: "Could not check the payment yet. Try again in a moment." });
      if (d.data.status !== "success") return res.json({ paid: false, status: d.data.status });
      if (d.data.currency !== "GHS" || d.data.amount < p.ghs * 100) { console.error("company pay mismatch", ref); return res.status(409).json({ error: "The amount paid does not match. Please contact SayBon." }); }
      await db.runTransaction(async function (tx) {
        var cur = await tx.get(co.ref), packs = Object.assign({}, cur.data().packs || {});
        Object.keys(p.packs).forEach(function (L) { packs[L] = Math.max(packs[L] | 0, p.packs[L]); });
        tx.update(co.ref, { packs: packs, updatedAt: TS() });
        tx.update(pd.ref, { status: "paid", paidAt: TS() });
      });
      await log(co.id, "administrator", "payment", "$" + p.usd);
      if (ctx.logIncome) { try { await ctx.logIncome("company_" + ref, d.data.amount / 100, "GHS", "French for Professionals (company)", "Auto-logged company payment: " + ((co.data && co.data.name) || co.id), "Paystack"); } catch (e) { console.error("company income log", e); } }
      res.json({ paid: true, usd: p.usd });
    } catch (e) { console.error("company pay verify", e); bug("company pay verify", e); res.status(500).json({ error: "failed" }); }
  });
  // Owner only: unlock the chosen levels without taking payment, so the whole flow can be tested. Logs no income. Checked on the server.
  app.post("/api/company/pay/ownerSkip", json, async function (req, res) {
    if (!(app.locals.ownerOf && await app.locals.ownerOf(req))) return res.status(403).json({ error: "owner only" });
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var b = req.body || {}, mode = b.mode === "all" ? "all" : "next", want = (b.levels || []).map(lvl).filter(function (x, i, a) { return a.indexOf(x) === i; });
      var list = await staffList(co), pl = plan(co.data, list, mode, want.length ? want : null), buy = pl.lines.filter(function (l) { return l.status === "buy"; });
      if (!buy.length) return res.status(400).json({ error: "There is nothing to unlock." });
      var packs = {}; buy.forEach(function (l) { packs[l.level] = l.to; });
      var ref = "owner_" + co.id.slice(0, 10) + "_" + Date.now().toString(36);
      await db.runTransaction(async function (tx) {
        var cur = await tx.get(co.ref), have = Object.assign({}, cur.data().packs || {});
        Object.keys(packs).forEach(function (L) { have[L] = Math.max(have[L] | 0, packs[L]); });
        tx.update(co.ref, { packs: have, updatedAt: TS() });
      });
      await db.collection("companyPayments").doc(ref).set({ companyId: co.id, email: "owner test", packs: packs, lines: buy.map(function (l) { return { level: l.level, employees: l.employees, from: l.have + 1, to: l.to, usd: 0 }; }), usd: 0, ghs: 0, rate: 0, employees: pl.employees, status: "paid", ownerSkip: true, createdAt: TS(), paidAt: TS() });
      await log(co.id, "owner", "unlocked without payment (test)", Object.keys(packs).join(", "));
      res.json({ paid: true, usd: 0, test: true });
    } catch (e) { console.error("company owner skip", e); bug("company owner skip", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/company/pay/history", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var co = await companyOf(req, res, me, true); if (!co) return;
    try {
      var snap = await db.collection("companyPayments").where("companyId", "==", co.id).get(), out = [];
      snap.forEach(function (d) { var p = d.data(); if (p.status === "paid") out.push({ ref: d.id, usd: p.usd, ghs: p.ghs, lines: p.lines, at: p.paidAt && p.paidAt.toDate ? p.paidAt.toDate().toISOString() : "" }); });
      out.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
      res.json({ payments: out, company: co.data.name });
    } catch (e) { console.error("company history", e); res.status(500).json({ error: "failed" }); }
  });

  // ---- SayBon staff ----
  async function staffOnly(req, res) { var me = await who(req, res); if (!me) return null; if (me.role !== "saybon_admin") { res.status(403).json({ error: "SayBon staff only" }); return null; } return me; }
  async function createCompany(nameIn, billingEmail, by) {
    var name = squash(nameIn).slice(0, 90);
    if (name.length < 2) throw new Error("organisation name is needed");
    var id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) + "-" + rand(4).toLowerCase(), key = await uniqueKey(masterKey);
    await db.collection("companies").doc(id).set({ name: name, billingEmail: squash(billingEmail).slice(0, 120), packs: {}, masterHash: hash(key), masterLast4: clean(key).slice(-4), createdAt: TS(), createdBy: by });
    await db.collection("companyKeys").doc(hash(key)).set({ type: "master", companyId: id, revoked: false });
    await log(id, by, "organisation created", name);
    return { companyId: id, masterKey: key };
  }
  app.locals.createCompany = createCompany;   // used by register-routes when SayBon countersigns an organisation's agreement
  app.post("/api/company/admin/create", json, async function (req, res) {
    var me = await staffOnly(req, res); if (!me) return;
    try { var b = req.body || {}; res.json(await createCompany(b.name, b.billingEmail, me.email)); }
    catch (e) { console.error("company create", e); res.status(400).json({ error: String(e && e.message || "failed") }); }
  });
  app.post("/api/company/admin/master", json, async function (req, res) {
    var me = await staffOnly(req, res); if (!me) return;
    try {
      var id = String((req.body && req.body.companyId) || ""), cd = id ? await db.collection("companies").doc(id).get() : null;
      if (!cd || !cd.exists) return res.status(404).json({ error: "organisation not found" });
      var key = await uniqueKey(masterKey);
      if (cd.data().masterHash) await db.collection("companyKeys").doc(cd.data().masterHash).set({ type: "master", companyId: id, revoked: true });
      await cd.ref.update({ masterHash: hash(key), masterLast4: clean(key).slice(-4) });
      await db.collection("companyKeys").doc(hash(key)).set({ type: "master", companyId: id, revoked: false });
      await log(id, me.email, "administrator key replaced", "");
      res.json({ masterKey: key });
    } catch (e) { console.error("company master", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/company/admin/list", async function (req, res) {
    var me = await staffOnly(req, res); if (!me) return;
    try {
      var snap = await db.collection("companies").get(), out = [];
      snap.forEach(function (d) { var c = d.data(); out.push({ id: d.id, name: c.name, billingEmail: c.billingEmail || "", packs: c.packs || {}, disabled: !!c.disabled }); });
      res.json({ companies: out });
    } catch (e) { res.status(500).json({ error: "failed" }); }
  });
};
