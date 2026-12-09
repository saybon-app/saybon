// French for Schools: school keys, student registration and school sessions.
//   PUBLIC     POST /api/schools/redeem            { key }                  -> { token, role, ... }   (master key or student key)
//   ANY SCHOOL GET  /api/schools/me                (Bearer)                 -> who you are + the school's term status
//   SCHOOL     GET  /api/schools/students          (Bearer, school admin)   -> every student of that school, with keys
//   SCHOOL     POST /api/schools/students/register { students:[{name,className}] }  -> creates the students and their unique keys
//   SCHOOL     POST /api/schools/students/revoke   { id }   |  /replace { id }
//   SAYBON     POST /api/schools/admin/create | /master | /update ;  GET /api/schools/admin/list   (saybon.fr / adlaideduah only)
// All data lives in Firestore (schools, schools/{id}/students, schoolKeys, schoolLogs). The browser never reads those collections:
// the default-deny rules stay as they are, only this server (Admin SDK) touches them.
var crypto = require("crypto");
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db;
  var ADMINS = ["saybon.fr@gmail.com", "adlaideduah@gmail.com"];
  var PEPPER = process.env.SCHOOL_KEY_PEPPER || "saybon-schools-v1";
  var ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // no 0/O/1/I so keys can be read out and typed
  var TS = function () { return admin.firestore.FieldValue.serverTimestamp(); };
  var json = ctx.express.json ? ctx.express.json({ limit: "1mb" }) : function (q, r, n) { n(); };

  function clean(k) { return String(k || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function hash(k) { return crypto.createHash("sha256").update(PEPPER + ":" + clean(k)).digest("hex"); }
  function rand(n) { var s = "", i; for (i = 0; i < n; i++) s += ALPHA[crypto.randomInt(ALPHA.length)]; return s; }
  function dash(s) { return s.replace(/(.{4})/g, "$1-").replace(/-$/, ""); }
  function masterKey() { return "SCH-" + dash(rand(12)); }
  function studentKey() { return "STU-" + dash(rand(8)); }
  function squash(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function nameKey(s) { return squash(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var LEVELS = ["a0", "a1", "a2", "b1", "b2"], FREE_LESSONS = 10, PACK_LESSONS = 25, PACK_PRICE = 5, BALANCE_PRICE = 3;   // 10 lessons free; $3 unlocks the other 15; each further level of 25 lessons is $5
  function lvl(x) { x = String(x || "").toLowerCase().replace(/[^a-z0-9]/g, ""); return LEVELS.indexOf(x) >= 0 ? x : "a0"; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function termStatus(s) { return "active"; }   // no terms any more: access does not expire; it is unlocked by payment per student
  function accessOf(st) { return { start: st.startLevel || st.level || "a0", unlocked: st.unlocked || [] }; }
  function canLesson(st, lv, n) { var a = accessOf(st); return a.unlocked.indexOf(lv) >= 0 || (lv === a.start && n <= FREE_LESSONS); }
  function nextPack(st) { var a = accessOf(st), u = a.unlocked; if (!u.length) return { level: a.start, price: BALANCE_PRICE, kind: "balance" }; var hi = -1; u.forEach(function (x) { hi = Math.max(hi, LEVELS.indexOf(x)); }); if (hi >= LEVELS.length - 1) return null; return { level: LEVELS[hi + 1], price: PACK_PRICE, kind: "level" }; }
  function pubSchool(id, s) {
    return { id: id, name: s.name, billingEmail: s.billingEmail || "", plan: s.plan || "basic", termName: s.termName || "", termStart: s.termStart || "", termEnd: s.termEnd || "", status: termStatus(s) };
  }
  async function log(schoolId, actor, action, detail) {
    try { await db.collection("schoolLogs").add({ schoolId: schoolId, actor: actor, action: action, detail: detail || "", at: TS() }); } catch (e) { console.error("schoolLog", e && e.message); }
  }
  async function uniqueKey(make) {
    for (var i = 0; i < 8; i++) { var k = make(), d = await db.collection("schoolKeys").doc(hash(k)).get(); if (!d.exists) return k; }
    throw new Error("could not make a unique key");
  }

  // ---- who is calling ----
  async function who(req, res) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) { res.status(401).json({ error: "sign in first" }); return null; }
    try {
      var d = await admin.auth().verifyIdToken(t), email = String(d.email || "").toLowerCase();
      if (email && ADMINS.indexOf(email) >= 0) return { uid: d.uid, role: "saybon_admin", email: email };
      if (d.school && (d.role === "school_admin" || d.role === "student")) return { uid: d.uid, role: d.role, school: d.school, student: d.student || null };
      res.status(403).json({ error: "not a school account" }); return null;
    } catch (e) { res.status(401).json({ error: "sign in again" }); return null; }
  }
  // the school a request is about: a school admin only ever gets their own; SayBon staff pass ?school=
  async function schoolOf(req, res, me, needAdmin) {
    var id = me.role === "saybon_admin" ? (req.query.school || (req.body && req.body.schoolId)) : me.school;
    if (needAdmin && me.role === "student") { res.status(403).json({ error: "school administrators only" }); return null; }
    if (!id) { res.status(400).json({ error: "school missing" }); return null; }
    var d = await db.collection("schools").doc(String(id)).get();
    if (!d.exists) { res.status(404).json({ error: "school not found" }); return null; }
    return { id: d.id, data: d.data(), ref: db.collection("schools").doc(d.id) };
  }

  // ---- the gate: a master key or a student key becomes a sign-in ----
  var fails = {};
  function limited(ip) { var f = fails[ip]; return !!(f && f.n >= 10 && Date.now() - f.t < 10 * 60 * 1000); }
  function fail(ip) { var f = fails[ip]; if (!f || Date.now() - f.t > 10 * 60 * 1000) f = fails[ip] = { n: 0, t: Date.now() }; f.n++; }

  app.post("/api/schools/redeem", json, async function (req, res) {
    var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim();
    try {
      if (limited(ip)) return res.status(429).json({ error: "too many tries, wait a few minutes" });
      var raw = clean(req.body && req.body.key);
      if (raw.length < 11) { fail(ip); return res.status(400).json({ error: "That key is not valid." }); }
      var kd = await db.collection("schoolKeys").doc(hash(raw)).get();
      if (!kd.exists || kd.data().revoked) { fail(ip); return res.status(404).json({ error: "That key is not valid." }); }
      var k = kd.data(), sref = db.collection("schools").doc(k.schoolId), sd = await sref.get();
      if (!sd.exists || sd.data().disabled) return res.status(403).json({ error: "This school's access is not active." });
      var school = sd.data(), st = termStatus(school);
      if (k.type === "master") {
        var token = await admin.auth().createCustomToken("sch_" + k.schoolId, { school: k.schoolId, role: "school_admin" });
        await log(k.schoolId, "master key", "sign-in", "");
        return res.json({ token: token, role: "school_admin", school: pubSchool(k.schoolId, school) });
      }
      var stRef = sref.collection("students").doc(k.studentId), s = await stRef.get();
      if (!s.exists || s.data().status !== "active") return res.status(403).json({ error: "This key has been switched off. Ask your school." });
      var sdata = s.data();
      if (!sdata.activated) await stRef.update({ activated: true, activatedAt: TS() });
      var tok = await admin.auth().createCustomToken("stu_" + k.schoolId + "_" + k.studentId, { school: k.schoolId, role: "student", student: k.studentId });
      return res.json({ token: tok, role: "student", name: sdata.name, level: sdata.level || "a0", access: accessOf(sdata), school: pubSchool(k.schoolId, school), locked: st !== "active" });
    } catch (e) { console.error("schools redeem", e); res.status(500).json({ error: "Something went wrong. Try again." }); }
  });

  app.get("/api/schools/me", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      if (me.role === "saybon_admin") return res.json({ role: "saybon_admin", email: me.email });
      var sd = await db.collection("schools").doc(me.school).get();
      if (!sd.exists || sd.data().disabled) return res.status(403).json({ error: "school not active", code: "disabled" });
      var out = { role: me.role, school: pubSchool(sd.id, sd.data()) };
      if (me.role === "student") {
        var s = await db.collection("schools").doc(me.school).collection("students").doc(me.student).get();
        if (!s.exists || s.data().status !== "active") return res.status(403).json({ error: "key switched off", code: "revoked" });
        out.name = s.data().name; out.className = s.data().className || ""; out.level = s.data().level || "a0"; out.access = accessOf(s.data());
        out.placement = { open: !!sd.data().placementOpen, taken: !!s.data().placement };
      }
      res.json(out);
    } catch (e) { console.error("schools me", e); res.status(500).json({ error: "failed" }); }
  });

  // ---- the school's students ----
  app.get("/api/schools/students", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var snap = await sc.ref.collection("students").get(), out = [];
      snap.forEach(function (d) { var s = d.data(); out.push({ id: d.id, name: s.name, className: s.className || "", level: s.level || "a0", unlocked: s.unlocked || [], status: s.status, activated: !!s.activated, key: s.status === "active" ? s.key : null, lessons: Object.keys(s.done || {}).length, last: s.lastActive || null }); });
      out.sort(function (a, b) { return (a.className + a.name).localeCompare(b.className + b.name); });
      res.json({ school: pubSchool(sc.id, sc.data), students: out });
    } catch (e) { console.error("schools list", e); res.status(500).json({ error: "failed" }); }
  });

  app.post("/api/schools/students/register", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var list = (req.body && req.body.students) || [];
      if (!Array.isArray(list) || !list.length) return res.status(400).json({ error: "no students sent" });
      if (list.length > 600) return res.status(400).json({ error: "send at most 600 students at a time" });
      var snap = await sc.ref.collection("students").get(), seen = {};
      snap.forEach(function (d) { var s = d.data(); if (s.status === "active") seen[s.nameKey + "|" + nameKey(s.className)] = 1; });
      var created = [], skipped = [], i;
      for (i = 0; i < list.length; i++) {
        var name = squash(list[i] && list[i].name).slice(0, 80), cls = squash(list[i] && list[i].className).slice(0, 30), lv = lvl(list[i] && list[i].level);
        if (name.length < 2) { skipped.push({ name: name, className: cls, reason: "empty name" }); continue; }
        var dk = nameKey(name) + "|" + nameKey(cls);
        if (seen[dk]) { skipped.push({ name: name, className: cls, reason: "already registered" }); continue; }
        seen[dk] = 1;
        var key = await uniqueKey(studentKey), ref = sc.ref.collection("students").doc();
        await ref.set({ name: name, nameKey: nameKey(name), className: cls, level: lv, startLevel: lv, unlocked: [], key: key, keyHash: hash(key), status: "active", activated: false, createdAt: TS() });
        await db.collection("schoolKeys").doc(hash(key)).set({ type: "student", schoolId: sc.id, studentId: ref.id, revoked: false });
        created.push({ id: ref.id, name: name, className: cls, level: lv, key: key });
      }
      await log(sc.id, me.role === "saybon_admin" ? me.email : "school admin", "registered students", created.length + " created, " + skipped.length + " skipped");
      res.json({ created: created, skipped: skipped });
    } catch (e) { console.error("schools register", e); res.status(500).json({ error: "failed" }); }
  });

  async function loadStudent(req, res, me) {
    var sc = await schoolOf(req, res, me, true); if (!sc) return null;
    var id = String((req.body && req.body.id) || ""), d = id ? await sc.ref.collection("students").doc(id).get() : null;
    if (!d || !d.exists) { res.status(404).json({ error: "student not found" }); return null; }
    return { sc: sc, ref: sc.ref.collection("students").doc(id), s: d.data(), id: id };
  }
  app.post("/api/schools/students/level", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStudent(req, res, me); if (!x) return;
      await x.ref.update({ level: lvl(req.body.level) });
      await log(x.sc.id, me.role === "saybon_admin" ? me.email : "school admin", "level changed", x.s.name + " -> " + lvl(req.body.level));
      res.json({ ok: true });
    } catch (e) { console.error("schools level", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/students/revoke", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStudent(req, res, me); if (!x) return;
      await x.ref.update({ status: "revoked", revokedAt: TS() });
      await db.collection("schoolKeys").doc(x.s.keyHash).set({ type: "student", schoolId: x.sc.id, studentId: x.id, revoked: true });
      await log(x.sc.id, me.role === "saybon_admin" ? me.email : "school admin", "revoked key", x.s.name);
      res.json({ ok: true });
    } catch (e) { console.error("schools revoke", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/students/replace", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStudent(req, res, me); if (!x) return;
      var key = await uniqueKey(studentKey);
      await db.collection("schoolKeys").doc(x.s.keyHash).set({ type: "student", schoolId: x.sc.id, studentId: x.id, revoked: true });
      await x.ref.update({ key: key, keyHash: hash(key), status: "active", activated: false });
      await db.collection("schoolKeys").doc(hash(key)).set({ type: "student", schoolId: x.sc.id, studentId: x.id, revoked: false });
      await log(x.sc.id, me.role === "saybon_admin" ? me.email : "school admin", "replaced key", x.s.name);
      res.json({ ok: true, key: key });
    } catch (e) { console.error("schools replace", e); res.status(500).json({ error: "failed" }); }
  });

  // ---- SayBon staff: set schools up ----
  async function staff(req, res) { var me = await who(req, res); if (!me) return null; if (me.role !== "saybon_admin") { res.status(403).json({ error: "SayBon staff only" }); return null; } return me; }
  function dateOk(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || "")); }

  async function createSchool(nameIn, billingEmail, by, termName) {
    var name = squash(nameIn).slice(0, 90);
    if (name.length < 3) throw new Error("school name is needed");
    var id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) + "-" + rand(4).toLowerCase(), key = await uniqueKey(masterKey);
    await db.collection("schools").doc(id).set({ name: name, billingEmail: squash(billingEmail).slice(0, 120), plan: "basic", termName: squash(termName || "Free introductory term").slice(0, 60), masterHash: hash(key), masterLast4: clean(key).slice(-4), createdAt: TS(), createdBy: by });
    await db.collection("schoolKeys").doc(hash(key)).set({ type: "master", schoolId: id, revoked: false });
    await log(id, by, "school created", name);
    return { schoolId: id, masterKey: key };
  }
  app.locals.createSchool = createSchool;   // used by register-routes when SayBon countersigns a school's agreement
  app.post("/api/schools/admin/create", json, async function (req, res) {
    var me = await staff(req, res); if (!me) return;
    try {
      var b = req.body || {};
      if (squash(b.name).length < 3) return res.status(400).json({ error: "school name is needed" });
      res.json(await createSchool(b.name, b.billingEmail, me.email, b.termName));
    } catch (e) { console.error("schools create", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/admin/master", json, async function (req, res) {
    var me = await staff(req, res); if (!me) return;
    try {
      var id = String((req.body && req.body.schoolId) || ""), sd = id ? await db.collection("schools").doc(id).get() : null;
      if (!sd || !sd.exists) return res.status(404).json({ error: "school not found" });
      var key = await uniqueKey(masterKey);
      await db.collection("schoolKeys").doc(sd.data().masterHash).set({ type: "master", schoolId: id, revoked: true });
      await db.collection("schools").doc(id).update({ masterHash: hash(key), masterLast4: clean(key).slice(-4) });
      await db.collection("schoolKeys").doc(hash(key)).set({ type: "master", schoolId: id, revoked: false });
      await log(id, me.email, "master key replaced", "");
      res.json({ masterKey: key });
    } catch (e) { console.error("schools master", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/admin/update", json, async function (req, res) {
    var me = await staff(req, res); if (!me) return;
    try {
      var b = req.body || {}, id = String(b.schoolId || ""), sd = id ? await db.collection("schools").doc(id).get() : null;
      if (!sd || !sd.exists) return res.status(404).json({ error: "school not found" });
      var up = {};
      if (b.termName != null) up.termName = squash(b.termName).slice(0, 60);
      if (b.termStart != null) { if (!dateOk(b.termStart)) return res.status(400).json({ error: "bad start date" }); up.termStart = b.termStart; }
      if (b.termEnd != null) { if (!dateOk(b.termEnd)) return res.status(400).json({ error: "bad end date" }); up.termEnd = b.termEnd; }
      if (b.plan === "basic" || b.plan === "premium") up.plan = b.plan;
      if (b.disabled != null) up.disabled = !!b.disabled;
      await db.collection("schools").doc(id).update(up);
      await log(id, me.email, "school updated", JSON.stringify(up));
      res.json({ ok: true });
    } catch (e) { console.error("schools update", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/schools/admin/list", async function (req, res) {
    var me = await staff(req, res); if (!me) return;
    try {
      var snap = await db.collection("schools").get(), out = [], jobs = [];
      snap.forEach(function (d) { var s = d.data(); jobs.push(d.ref.collection("students").get().then(function (ss) { var o = pubSchool(d.id, s); o.students = ss.size; o.masterLast4 = s.masterLast4 || ""; o.disabled = !!s.disabled; out.push(o); })); });
      await Promise.all(jobs);
      out.sort(function (a, b) { return a.name.localeCompare(b.name); });
      res.json({ schools: out });
    } catch (e) { console.error("schools list", e); res.status(500).json({ error: "failed" }); }
  });

  // ---- progress ----
  var order = LEVELS;
  app.post("/api/schools/progress", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    if (me.role !== "student") return res.status(403).json({ error: "students only" });
    try {
      var b = req.body || {}, lv = String(b.level || ""), n = parseInt(b.lesson, 10), stars = parseInt(b.stars, 10);
      if (order.indexOf(lv) < 0 || !(n >= 1 && n <= 25) || !(stars >= 1 && stars <= 3)) return res.status(400).json({ error: "bad progress" });
      var sref = db.collection("schools").doc(me.school), sd = await sref.get();
      if (!sd.exists || sd.data().disabled) return res.status(403).json({ error: "school not active", code: "disabled" });
      var stRef = sref.collection("students").doc(me.student), st = await stRef.get();
      if (!st.exists || st.data().status !== "active") return res.status(403).json({ error: "key switched off" });
      if (!canLesson(st.data(), lv, n)) return res.status(402).json({ error: "this lesson is locked until your school unlocks it", code: "locked" });
      var done = st.data().done || {}, key = lv + "_" + n, prev = done[key] || { stars: 0, tries: 0 }, sk = b.skills || {};
      var cur = { speaking: +sk.speaking || null, reading: +sk.reading || null, building: +sk.building || null, writing: +sk.writing || null }, bestSk = prev.skills || {}, best = {};
      ["speaking", "reading", "building", "writing"].forEach(function (k) { best[k] = Math.max(bestSk[k] || 0, cur[k] || 0) || null; });
      done[key] = { stars: Math.max(prev.stars, stars), tries: prev.tries + 1, skills: best, lastSkills: cur, lastStars: stars, at: today() };
      var log = (st.data().log || []).concat([{ l: lv, n: n, stars: stars, sk: cur, at: new Date().toISOString() }]).slice(-80);
      await stRef.update({ done: done, log: log, lastActive: today() });
      res.json({ ok: true, stars: done[key].stars });
    } catch (e) { console.error("schools progress", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/schools/progress", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      if (me.role === "student") { var st = await db.collection("schools").doc(me.school).collection("students").doc(me.student).get(); return res.json({ done: st.exists ? (st.data().done || {}) : {} }); }
      var sc = await schoolOf(req, res, me, true); if (!sc) return;
      var snap = await sc.ref.collection("students").get(), rows = [], tot = { students: 0, active: 0, lessons: 0 }, sum = { speaking: [0, 0], reading: [0, 0], building: [0, 0], writing: [0, 0] }, weeks = {};
      function weekOf(iso) { var d = new Date(iso); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
      snap.forEach(function (d) {
        var s = d.data(); if (s.status !== "active") return;
        var dn = s.done || {}, k = Object.keys(dn), stars = 0, avg = { speaking: [0, 0], reading: [0, 0], building: [0, 0], writing: [0, 0] }, lessons = [], tries = 0;
        k.forEach(function (x) {
          var e = dn[x]; stars += e.stars || 0; tries += e.tries || 0;
          Object.keys(avg).forEach(function (m) { var v = e.skills && e.skills[m]; if (v) { avg[m][0] += v; avg[m][1]++; sum[m][0] += v; sum[m][1]++; } });
          var p = x.split("_"); lessons.push({ level: p[0], lesson: +p[1], stars: e.stars || 0, tries: e.tries || 0, skills: e.skills || {}, last: e.at || null });
        });
        lessons.sort(function (a, b) { return a.level === b.level ? a.lesson - b.lesson : order.indexOf(a.level) - order.indexOf(b.level); });
        var skills = {}, all = [];
        Object.keys(avg).forEach(function (m) { skills[m] = avg[m][1] ? Math.round(avg[m][0] / avg[m][1]) : null; if (skills[m] != null) all.push(skills[m]); });
        var overall = all.length ? Math.round(all.reduce(function (a, b) { return a + b; }, 0) / all.length) : null;
        var lg = (s.log || []).map(function (e) { var v = [e.sk && e.sk.speaking, e.sk && e.sk.reading, e.sk && e.sk.building, e.sk && e.sk.writing].filter(function (x) { return x; }); return { at: e.at, score: v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : null }; }).filter(function (e) { return e.score != null; });
        lg.forEach(function (e) { var wk = weekOf(e.at); weeks[wk] = weeks[wk] || { n: 0, sum: 0 }; weeks[wk].n++; weeks[wk].sum += e.score; });
        var avgOf = function (a) { return a.length ? a.reduce(function (x, y) { return x + y.score; }, 0) / a.length : null; }, recent = lg.slice(-3), before = lg.slice(-6, -3), dropping = recent.length >= 2 && before.length >= 2 && avgOf(before) - avgOf(recent) >= 10;
        rows.push({ id: d.id, name: s.name, className: s.className || "", level: s.level || "a0", lessons: k.length, stars: stars, tries: tries, skills: skills, overall: overall, detail: lessons, trend: lg.slice(-20).map(function (e) { return e.score; }), dropping: dropping, last: s.lastActive || null });
        tot.students++; tot.lessons += k.length; if (s.lastActive) tot.active++;
      });
      tot.skills = {}; Object.keys(sum).forEach(function (m) { tot.skills[m] = sum[m][1] ? Math.round(sum[m][0] / sum[m][1]) : null; });
      rows.sort(function (a, b) { return (a.className + a.name).localeCompare(b.className + b.name); });
      tot.weekly = Object.keys(weeks).sort().slice(-10).map(function (w) { return { week: w, attempts: weeks[w].n, avg: Math.round(weeks[w].sum / weeks[w].n) }; });
      res.json({ students: rows, totals: tot });
    } catch (e) { console.error("schools progress get", e); res.status(500).json({ error: "failed" }); }
  });


  // ---- placement test: a short check of speaking, reading, listening and writing, so a school knows where each learner should start ----
  var SKILLS = ["speaking", "reading", "listening", "writing"];
  function startFromPasses(p, sk) {   // strict: the mean number of levels passed, but never more than one above the weakest skill (a skill that could not be tested, e.g. no microphone, is left out)
    var v = SKILLS.filter(function (k) { return sk[k] != null; }).map(function (k) { return Math.max(0, Math.min(5, parseInt(p && p[k], 10) || 0)); });
    if (!v.length) v = [0];
    var mean = Math.floor(v.reduce(function (a, b) { return a + b; }, 0) / v.length), weakest = Math.min.apply(null, v);
    return LEVELS[Math.max(0, Math.min(4, mean, weakest + 1))];
  }
  app.get("/api/schools/placement", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      if (me.role === "student") {
        var sd = await db.collection("schools").doc(me.school).get(), st = await db.collection("schools").doc(me.school).collection("students").doc(me.student).get();
        if (!sd.exists || !st.exists) return res.status(404).json({ error: "not found" });
        var pl = st.data().placement || null;
        return res.json({ open: !!sd.data().placementOpen, taken: !!pl, level: pl ? pl.level : null });
      }
      var sc = await schoolOf(req, res, me, true); if (!sc) return;
      var snap = await sc.ref.collection("students").get(), rows = [];
      snap.forEach(function (d) { var x = d.data(); if (x.status !== "active") return; rows.push({ id: d.id, name: x.name, className: x.className || "", level: x.level || "a0", placement: x.placement || null }); });
      rows.sort(function (a, b) { return (a.className + a.name).localeCompare(b.className + b.name); });
      res.json({ open: !!sc.data.placementOpen, students: rows });
    } catch (e) { console.error("placement get", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/placement", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    if (me.role !== "student") return res.status(403).json({ error: "learners only" });
    try {
      var sref = db.collection("schools").doc(me.school), sd = await sref.get();
      if (!sd.exists || sd.data().disabled) return res.status(403).json({ error: "school not active", code: "disabled" });
      if (!sd.data().placementOpen) return res.status(403).json({ error: "the placement test is not open", code: "closed" });
      var stRef = sref.collection("students").doc(me.student), st = await stRef.get();
      if (!st.exists || st.data().status !== "active") return res.status(403).json({ error: "key switched off" });
      if (st.data().placement) return res.status(409).json({ error: "already taken", code: "taken" });
      var b = req.body || {}, pass = {}, sk = {}, det = [];
      SKILLS.forEach(function (k) {
        pass[k] = Math.max(0, Math.min(5, parseInt(b.passes && b.passes[k], 10) || 0));
        var v = b.skills && b.skills[k]; sk[k] = (v == null || v === "") ? null : Math.max(0, Math.min(100, Math.round(+v) || 0));
      });
      (Array.isArray(b.detail) ? b.detail : []).slice(0, 40).forEach(function (d) {
        det.push({ part: String(d.part || "").slice(0, 12), lv: lvl(d.lv), ok: d.ok ? 1 : 0, tries: Math.max(1, Math.min(5, parseInt(d.tries, 10) || 1)), score: Math.max(0, Math.min(100, Math.round(+d.score || 0))), said: String(d.said || "").slice(0, 120) });
      });
      var pl = { at: new Date().toISOString(), level: startFromPasses(pass, sk), passes: pass, skills: sk, detail: det, applied: false };
      await stRef.update({ placement: pl });
      res.json({ ok: true, level: pl.level });
    } catch (e) { console.error("placement post", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/placement/open", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var open = !!(req.body && req.body.open);
      await sc.ref.update({ placementOpen: open });
      await log(sc.id, me.role === "saybon_admin" ? me.email : "school admin", "placement test", open ? "opened" : "closed");
      res.json({ ok: true, open: open });
    } catch (e) { console.error("placement open", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/placement/reset", json, async function (req, res) {   // lets a learner take it again
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStudent(req, res, me); if (!x) return;
      await x.ref.update({ placement: admin.firestore.FieldValue.delete() });
      await log(x.sc.id, me.role === "saybon_admin" ? me.email : "school admin", "placement reset", x.s.name);
      res.json({ ok: true });
    } catch (e) { console.error("placement reset", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/placement/apply", json, async function (req, res) {   // one tap: start this learner at the level the test found
    var me = await who(req, res); if (!me) return;
    try {
      var x = await loadStudent(req, res, me); if (!x) return;
      var pl = x.s.placement; if (!pl) return res.status(400).json({ error: "no placement yet" });
      var lv = req.body && req.body.level ? lvl(req.body.level) : pl.level;
      await x.ref.update({ level: lv, "placement.applied": true });
      await log(x.sc.id, me.role === "saybon_admin" ? me.email : "school admin", "placement applied", x.s.name + " -> " + lv);
      res.json({ ok: true, level: lv });
    } catch (e) { console.error("placement apply", e); res.status(500).json({ error: "failed" }); }
  });

  // the school administrator updates their own billing email
  app.post("/api/schools/settings", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var email = squash((req.body || {}).billingEmail).toLowerCase();
      if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: "That email does not look right." });
      await sc.ref.update({ billingEmail: email });
      await log(sc.id, me.role === "saybon_admin" ? me.email : "school admin", "settings", "billing email");
      res.json({ ok: true, billingEmail: email });
    } catch (e) { console.error("schools settings", e); res.status(500).json({ error: "failed" }); }
  });

  // ---- payment: per student, per pack. $3 unlocks the other 15 lessons of the starting level; $5 unlocks each further level of 25 lessons ----
  var SITE = process.env.SITE_URL || "https://saybonapp.com";
  async function plan(ref) {
    var snap = await ref.collection("students").get(), groups = {}, unlocks = [], n = 0, total = 0, maxed = 0;
    snap.forEach(function (d) {
      var st = d.data(); if (st.status !== "active") return; n++;
      var p = nextPack(st); if (!p) { maxed++; return; }
      var g = p.level + "_" + p.price; groups[g] = groups[g] || { level: p.level, unit: p.price, kind: p.kind, count: 0, subtotal: 0 };
      groups[g].count++; groups[g].subtotal += p.price; total += p.price; unlocks.push({ id: d.id, level: p.level });
    });
    var items = Object.keys(groups).map(function (k) { return groups[k]; }).sort(function (a, b) { return LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.unit - b.unit; });
    return { students: n, items: items, total: total, unlocks: unlocks, maxed: maxed };
  }
  async function mailReceipt(to, r) {
    try {
      var nm = require("nodemailer"); if (!process.env.SMTP_HOST || !to) return false;
      var tr = nm.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, secure: +process.env.SMTP_PORT === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined });
      var lines = (r.items || []).map(function (i) { return i.count + " x " + i.label + " @ $"  + i.unit + " = $" + i.subtotal; }).join("\n");
      await tr.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: to, subject: "SayBon French for Schools: receipt " + r.number,
        text: "Thank you. Receipt " + r.number + "\nSchool: " + r.school + "\n" + lines + "\nTotal: $" + r.amount + "\nReference: " + r.reference });
      return true;
    } catch (e) { console.error("receipt mail", e && e.message); return false; }
  }
  function label(i) { return i.kind === "balance" ? i.level.toUpperCase() + ": lessons 11 to 25" : i.level.toUpperCase() + ": all 25 lessons"; }
  app.get("/api/schools/pay/quote", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try { var p = await plan(sc.ref); res.json({ students: p.students, items: p.items.map(function (i) { return { level: i.level, kind: i.kind, label: label(i), count: i.count, unit: i.unit, subtotal: i.subtotal }; }), total: p.total, maxed: p.maxed, currency: "USD", billingEmail: sc.data.billingEmail || "" }); }
    catch (e) { console.error("schools quote", e); res.status(500).json({ error: "failed" }); }
  });
  app.post("/api/schools/pay/init", json, async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "payments are not configured yet" });
      var p = await plan(sc.ref); if (p.students < 1) return res.status(400).json({ error: "Register your students before paying." }); if (p.total < 1) return res.status(400).json({ error: "Everything is already unlocked for your students." });
      var email = squash((req.body && req.body.email) || sc.data.billingEmail).toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: "A billing email is needed for the receipt." });
      if (email !== (sc.data.billingEmail || "")) await sc.ref.update({ billingEmail: email });
      var ref = "sch_" + sc.id.slice(0, 14) + "_" + Date.now().toString(36) + rand(4).toLowerCase(), amount = p.total;
      var rate = await ctx.ghsRate(), ghs = Math.ceil(p.total * rate);   // prices are shown in dollars; Paystack charges the cedi equivalent, rounded up
      var r = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, amount: ghs * 100, currency: "GHS", reference: ref, callback_url: SITE + "/schools/pay-success.html", metadata: { schoolId: sc.id, students: p.unlocks.length } }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data || !d.data.authorization_url) { console.error("schools paystack init", r.status, JSON.stringify(d).slice(0, 200)); return res.status(502).json({ error: "Could not start the payment. Try again." }); }
      await db.collection("schoolPayments").doc(ref).set({ schoolId: sc.id, students: p.unlocks.length, items: p.items.map(function (i) { return { level: i.level, kind: i.kind, label: label(i), count: i.count, unit: i.unit, subtotal: i.subtotal }; }), unlocks: p.unlocks, amount: amount, currency: "USD", ghs: ghs, rate: rate, email: email, status: "pending", createdAt: TS() });
      await log(sc.id, me.role === "saybon_admin" ? me.email : "school admin", "payment started", "$" + amount + " for " + p.unlocks.length + " students");
      res.json({ url: d.data.authorization_url, reference: ref });
    } catch (e) { console.error("schools pay init", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/schools/pay/verify", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    try {
      var ref = String(req.query.reference || ""), pd = ref ? await db.collection("schoolPayments").doc(ref).get() : null;
      if (!pd || !pd.exists) return res.status(404).json({ error: "payment not found" });
      var p = pd.data(); if (me.role !== "saybon_admin" && p.schoolId !== me.school) return res.status(403).json({ error: "not your payment" });
      var sref = db.collection("schools").doc(p.schoolId), sd = await sref.get();
      if (p.status === "paid") return res.json({ paid: true, receipt: p.receipt });
      var key = process.env.PAYSTACK_SECRET_KEY; if (!key) return res.status(500).json({ error: "payments are not configured yet" });
      var r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(ref), { headers: { Authorization: "Bearer " + key } });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.status || !d.data) return res.status(502).json({ error: "Could not check the payment yet. Try again in a moment." });
      if (d.data.status !== "success") return res.json({ paid: false, status: d.data.status });
      if (d.data.currency !== "GHS" || d.data.amount < (p.ghs || 0) * 100) { console.error("schools pay mismatch", ref); return res.status(409).json({ error: "The amount paid does not match. Contact SayBon." }); }
      var ul = p.unlocks || [];
      for (var i = 0; i < ul.length; i += 400) { var batch = db.batch(); ul.slice(i, i + 400).forEach(function (u) { batch.update(sref.collection("students").doc(u.id), { unlocked: admin.firestore.FieldValue.arrayUnion(u.level) }); }); await batch.commit(); }
      var receipt = { number: "SB-" + new Date().getFullYear() + "-" + ref.slice(-6).toUpperCase(), reference: ref, school: sd.data().name, students: p.students, items: p.items || [], amount: p.amount, currency: "USD", ghs: p.ghs, rate: p.rate, paidOn: today(), email: p.email };
      receipt.emailed = await mailReceipt(p.email, receipt);
      await db.collection("schoolPayments").doc(ref).update({ status: "paid", paidAt: TS(), receipt: receipt });
      await log(p.schoolId, "payment", "paid", "$" + p.amount + " unlocked for " + ul.length + " students");
      res.json({ paid: true, receipt: receipt });
    } catch (e) { console.error("schools pay verify", e); res.status(500).json({ error: "failed" }); }
  });
  // Owner only: unlock for the school without taking payment, so the whole flow can be tested. Logs no income. Checked on the server.
  app.post("/api/schools/pay/ownerSkip", json, async function (req, res) {
    if (!(app.locals.ownerOf && await app.locals.ownerOf(req))) return res.status(403).json({ error: "owner only" });
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var p = await plan(sc.ref); if (p.students < 1) return res.status(400).json({ error: "Register your students first." }); if (p.total < 1) return res.status(400).json({ error: "Everything is already unlocked for your students." });
      var ul = p.unlocks || [], ref = "owner_" + sc.id.slice(0, 14) + "_" + Date.now().toString(36);
      for (var i = 0; i < ul.length; i += 400) { var batch = db.batch(); ul.slice(i, i + 400).forEach(function (u) { batch.update(sc.ref.collection("students").doc(u.id), { unlocked: admin.firestore.FieldValue.arrayUnion(u.level) }); }); await batch.commit(); }
      var items = p.items.map(function (i) { return { level: i.level, kind: i.kind, label: label(i), count: i.count, unit: i.unit, subtotal: i.subtotal }; });
      var receipt = { number: "TEST-" + ref.slice(-6).toUpperCase(), reference: ref, school: sc.data.name, students: p.students, items: items, amount: 0, currency: "USD", paidOn: today(), test: true };
      await db.collection("schoolPayments").doc(ref).set({ schoolId: sc.id, students: p.students, items: items, unlocks: ul, amount: 0, currency: "USD", ghs: 0, status: "paid", ownerSkip: true, createdAt: TS(), paidAt: TS(), receipt: receipt });
      await log(sc.id, "owner", "unlocked without payment (test)", ul.length + " student unlocks");
      res.json({ paid: true, test: true, receipt: receipt });
    } catch (e) { console.error("schools owner skip", e); res.status(500).json({ error: "failed" }); }
  });
  app.get("/api/schools/pay/history", async function (req, res) {
    var me = await who(req, res); if (!me) return;
    var sc = await schoolOf(req, res, me, true); if (!sc) return;
    try {
      var snap = await db.collection("schoolPayments").get(), out = [];
      snap.forEach(function (d) { var p = d.data(); if (p.schoolId === sc.id && p.status === "paid") out.push(p.receipt); });
      out.sort(function (a, b) { return String(b.paidOn).localeCompare(String(a.paidOn)); });
      res.json({ receipts: out });
    } catch (e) { console.error("schools history", e); res.status(500).json({ error: "failed" }); }
  });
};


