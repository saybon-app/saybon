// SayBon live monitoring (admin only to read).
//   POST /api/live/beat       { sid, did, t:"open|beat|email", page, title, email? }   (any visitor; Bearer optional)
//   GET  /api/live/snapshot   (Bearer, SayBon admin)  -> everything the live page shows
//   POST /api/live/ack        { id }  (admin)        -> dismiss a key alert
// Collections: liveSessions, liveVisitors, liveDaily, schoolKeyUse, schoolKeyEvents. Only this server touches them.
// Key sign-ins are recorded and FLAGGED here; nothing is blocked yet.
module.exports = function (app, ctx) {
  var admin = ctx.admin, db = ctx.db, FV = admin.firestore.FieldValue;
  function admins() { return app.locals.adminEmails || ["saybon.fr@gmail.com", "adlaideduah@gmail.com"]; }   // set by school-routes.js
  var DEVICE_CAP = 3, ONLINE_MS = 75 * 1000;
  var json = ctx.express.json ? ctx.express.json({ limit: "20kb" }) : function (q, r, n) { n(); };
  var day = function (t) { return new Date(t || Date.now()).toISOString().slice(0, 10); };
  var s = function (x, n) { return String(x == null ? "" : x).slice(0, n || 120); };

  async function tokenOf(req) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) return null;
    try { return await admin.auth().verifyIdToken(t); } catch (e) { return null; }
  }
  async function adminOnly(req, res) {
    var d = await tokenOf(req), email = d && String(d.email || "").toLowerCase();
    if (!d || admins().indexOf(email) < 0) { res.status(403).json({ error: "admin only" }); return null; }
    return d;
  }
  function areaOf(p) {
    p = String(p || "");
    var m = [["/schools/", "schools"], ["/translation/", "translation"], ["/features/translation", "translation"], ["/talkletics/", "talkletics"], ["/professional/", "professional"], ["/delf", "delf"], ["/features/delf", "delf"],
      ["/levels/", "lessons"], ["/placement", "lessons"], ["/dashboard", "hub"], ["/library", "library"], ["/music", "music"], ["/chat", "chat"], ["/la-pause", "lapause"],
      ["/auth/", "front"], ["/admin", "admin"], ["/features/admin", "admin"]];
    if (p === "/" || p === "/index.html") return "front";
    for (var k = 0; k < m.length; k++) if (p.indexOf(m[k][0]) === 0) return m[k][1];
    return "other";
  }


  function pkey(p) { return "k_" + String(p).replace(/[^a-z0-9]/gi, "_").slice(0, 60); }
  // ---------- presence ----------
  app.post("/api/live/beat", json, async function (req, res) {
    res.json({ ok: true });
    try {
      var b = req.body || {}, sid = s(b.sid, 40).replace(/[^\w-]/g, ""); if (!sid) return;
      var tk = await tokenOf(req), now = Date.now(), page = s(b.page, 140), uid = tk ? tk.uid : "", did = s(b.did, 40);
      var email = s((tk && tk.email) || "", 80).toLowerCase();
      var kind = uid.indexOf("stu_") === 0 ? "student" : uid.indexOf("sch_") === 0 ? "school admin" : uid ? "member" : "visitor";
      var ref = db.collection("liveSessions").doc(sid), snap = await ref.get(), key = (uid || did || sid).replace(/\//g, "_");
      var vref = db.collection("liveVisitors").doc(key), dref = db.collection("liveDaily").doc(day(now));
      if (b.t === "email" && b.email) {
        await vref.set({ emailEntries: FV.increment(1), lastEmailTyped: s(b.email, 80).toLowerCase(), lastSeen: now }, { merge: true });
        await dref.set({ emails: FV.increment(1) }, { merge: true });
        return;
      }
      var data = { uid: uid, did: did, kind: kind, page: page, area: areaOf(page), title: s(b.title, 80), lastSeen: now };
      if (email) data.email = email;
      if (!snap.exists) {
        data.firstSeen = now; data.pageSince = now; data.pages = 1; data.ua = s(req.headers["user-agent"], 120);
        await ref.set(data);
        var v = { logins: FV.increment(1), uid: uid, did: did, kind: kind, lastSeen: now }; if (email) v.email = email;
        await vref.set(v, { merge: true });
        await dref.set({ opens: FV.increment(1), av: { [areaOf(page)]: FV.increment(1) }, ah: { ["h" + new Date().getUTCHours()]: { [areaOf(page)]: FV.increment(1) } } }, { merge: true });
        if (areaOf(page) === "talkletics") { var pv0 = {}; pv0[pkey(page)] = { p: page, n: FV.increment(1) }; await dref.set({ pv: pv0 }, { merge: true }); }
      } else {
        var old = snap.data();
        if (old.page !== page) {
          data.pageSince = now; data.pages = (old.pages || 1) + 1; data.prevPage = old.page;
          if (areaOf(old.page) !== areaOf(page)) await dref.set({ av: { [areaOf(page)]: FV.increment(1) }, ah: { ["h" + new Date().getUTCHours()]: { [areaOf(page)]: FV.increment(1) } } }, { merge: true });
          var spent = Math.min(1800, Math.max(0, Math.round((now - (old.pageSince || now)) / 1000)));
          if (areaOf(page) === "talkletics") { var pv1 = {}; pv1[pkey(page)] = { p: page, n: FV.increment(1) }; await dref.set({ pv: pv1 }, { merge: true }); }
          if (String(old.page || "").indexOf("/talkletics/") === 0) { var ok = pkey(old.page); var upd1 = {}; upd1[ok] = { p: s(old.page, 100), secs: FV.increment(spent) }; await dref.set({ pt: upd1 }, { merge: true }); }
        }
        await ref.set(data, { merge: true });
        if (email && email !== old.email) await vref.set({ email: email }, { merge: true });
      }
    } catch (e) { console.error("live beat", e && e.message); }
  });

  // ---------- key sign-ins (called by school-routes) ----------
  app.locals.liveKeyEvent = async function (o) {
    var id = o.schoolId + "_" + o.studentId, ref = db.collection("schoolKeyUse").doc(id), flags = [], now = Date.now();
    var did = o.deviceId || "unknown", email = o.email || "";
    var out = await db.runTransaction(async function (t) {
      var d = await t.get(ref), u = d.exists ? d.data() : { devices: [], emails: [], count: 0 };
      flags = [];
      var dev = (u.devices || []).slice(), dv = dev.filter(function (x) { return x.id === did; })[0], newDev = false;
      if (!dv) { dev.push({ id: did, first: now, last: now, ua: o.ua }); newDev = dev.length > 1; } else { dv.last = now; dv.ua = o.ua; }
      var ems = (u.emails || []).slice(), newEmail = false;
      if (email && ems.indexOf(email) < 0) { newEmail = ems.length > 0; ems.push(email); }
      if (newDev) flags.push(dev.length > DEVICE_CAP ? "device #" + dev.length + " (over the limit of " + DEVICE_CAP + ")" : "new device (#" + dev.length + ")");
      if (newEmail) flags.push("different email: " + email + " (first was " + ems[0] + ")");
      var upd = { schoolId: o.schoolId, schoolName: o.schoolName, studentId: o.studentId, name: o.name, className: o.className, keyLast4: o.keyLast4, devices: dev, emails: ems,
        count: (u.count || 0) + 1, firstAt: u.firstAt || now, firstEmail: u.firstEmail || email || "", lastAt: now };
      if (flags.length) { upd.flagCount = (u.flagCount || 0) + 1; upd.lastFlag = flags.join("; "); upd.lastFlagAt = now; }
      t.set(ref, upd, { merge: true });
      return upd;
    });
    await db.collection("schoolKeyEvents").add({ useId: id, schoolId: o.schoolId, schoolName: o.schoolName, studentId: o.studentId, name: o.name, className: o.className,
      keyLast4: o.keyLast4, deviceId: did, email: email, ua: o.ua, flags: flags, deviceNo: out.devices.length, at: now, ack: false });
    return flags;
  };
  app.post("/api/live/ack", json, async function (req, res) {
    if (!(await adminOnly(req, res))) return;
    try { await db.collection("schoolKeyEvents").doc(s(req.body && req.body.id, 60)).set({ ack: true }, { merge: true }); res.json({ ok: true }); }
    catch (e) { res.status(500).json({ error: "failed" }); }
  });


  // ---------- bug reports from pages ----------
  var bugHits = {};
  app.post("/api/live/bug", json, async function (req, res) {
    res.json({ ok: true });
    try {
      var ip = String(req.headers["x-forwarded-for"] || req.ip || "").split(",")[0].trim(), n = Date.now(), h = bugHits[ip] = (bugHits[ip] || []).filter(function (t) { return n - t < 60000; });
      if (h.length >= 12) return; h.push(n);
      var b = req.body || {}, tk = await tokenOf(req), kind = s(b.kind, 30), msg = s(b.msg, 300), page = s(b.page, 140); if (!kind || !msg) return;
      var fp = require("crypto").createHash("md5").update(kind + "|" + msg.replace(/\d+/g, "#") + "|" + areaOf(page)).digest("hex").slice(0, 16);
      var who = (tk && (tk.email || tk.uid)) || s(b.did, 20) || "unknown", ref = db.collection("liveBugs").doc(fp), now = Date.now();
      await db.runTransaction(async function (t) {
        var d = await t.get(ref), x = d.exists ? d.data() : { first: now, count: 0, users: [] };
        var users = (x.users || []).slice(); if (users.indexOf(who) < 0 && users.length < 30) users.push(who);
        t.set(ref, { kind: kind, msg: msg, page: page, area: areaOf(page), extra: s(b.extra, 200), count: (x.count || 0) + 1, users: users, first: x.first || now, last: now, lastWho: who, ua: s(req.headers["user-agent"], 140), ack: x.ack && now - (x.last || 0) < 6 * 3600 * 1000 ? true : false });
      });
    } catch (e) { console.error("live bug", e && e.message); }
  });
  app.post("/api/live/bugack", json, async function (req, res) {
    if (!(await adminOnly(req, res))) return;
    try { await db.collection("liveBugs").doc(s(req.body && req.body.id, 40)).set({ ack: true }, { merge: true }); res.json({ ok: true }); } catch (e) { res.status(500).json({ error: "failed" }); }
  });
  async function bugs(now) {
    var sn = await db.collection("liveBugs").where("last", ">", now - 3 * 24 * 3600 * 1000).get(), rows = [];
    sn.forEach(function (d) { var x = d.data(); rows.push({ id: d.id, kind: x.kind, msg: x.msg, page: x.page, area: x.area, extra: x.extra || "", count: x.count || 0, users: (x.users || []).length, who: (x.users || []).slice(0, 6), first: x.first, last: x.last, ua: x.ua || "", ack: !!x.ack }); });
    rows.sort(function (a, b) { return (a.ack - b.ack) || (b.last - a.last); });
    var open = rows.filter(function (r) { return !r.ack; });
    return { open: open.length, hits: open.reduce(function (a, r) { return a + r.count; }, 0), rows: rows.slice(0, 60) };
  }

  // ---------- the snapshot ----------
  function ms(v) { if (!v) return 0; if (typeof v === "number") return v; if (v.toMillis) return v.toMillis(); if (v._seconds) return v._seconds * 1000; var t = Date.parse(v); return isNaN(t) ? 0 : t; }

  async function platform(now) {
    var dayStart = Date.parse(day(now) + "T00:00:00Z");
    var snap = await db.collection("liveSessions").where("lastSeen", ">", dayStart).get(), online = [], today = 0;
    snap.forEach(function (d) { var x = d.data(); x.id = d.id; today++; if (now - x.lastSeen <= ONLINE_MS) online.push(x); });
    var keys = {}; online.forEach(function (x) { keys[(x.uid || x.did || x.id).replace(/\//g, "_")] = 1; });
    var refs = Object.keys(keys).map(function (k) { return db.collection("liveVisitors").doc(k); }), vis = {};
    if (refs.length) (await db.getAll.apply(db, refs)).forEach(function (d) { if (d.exists) vis[d.id] = d.data(); });
    var rows = online.map(function (x) {
      var v = vis[(x.uid || x.did || x.id).replace(/\//g, "_")] || {};
      return { id: x.id, kind: x.kind, email: x.email || v.lastEmailTyped || v.email || "", page: x.page, title: x.title, area: x.area,
        onPageSec: Math.round((now - (x.pageSince || x.firstSeen)) / 1000), onlineSec: Math.round((now - x.firstSeen) / 1000), firstSeen: x.firstSeen,
        pagesViewed: x.pages || 1, logins: v.logins || 1, emailEntries: v.emailEntries || 0, ua: x.ua || "" };
    }).sort(function (a, b) { return b.onlineSec - a.onlineSec; });
    var dd = await db.collection("liveDaily").doc(day(now)).get(), dv = dd.exists ? dd.data() : {};
    var areas = {}; Object.keys(dv.av || {}).forEach(function (k) { areas[k] = { now: 0, today: dv.av[k] || 0 }; });
    rows.forEach(function (r) { areas[r.area] = areas[r.area] || { now: 0, today: 0 }; areas[r.area].now++; if (areas[r.area].today < areas[r.area].now) areas[r.area].today = areas[r.area].now; });
    var hours = [], hh; for (hh = 0; hh < 24; hh++) { var hb = (dv.ah || {})["h" + hh] || {}; var o = { all: 0 }; Object.keys(hb).forEach(function (a) { o[a] = hb[a]; o.all += hb[a]; }); hours.push(o); }
    return { online: rows, areas: areas, hours: hours, sessionsToday: today, opensToday: dv.opens || 0, emailsToday: dv.emails || 0 };
  }

  async function talkletics(now, plat) {
    var dd = await db.collection("liveDaily").doc(day(now)).get(), x = dd.exists ? dd.data() : {}, pv = x.pv || {}, pt = x.pt || {}, places = [], total = 0;
    Object.keys(pv).forEach(function (k) { var n = pv[k].n || 0, secs = (pt[k] && pt[k].secs) || 0; total += n; places.push({ page: pv[k].p, visits: n, avgSec: n ? Math.round(secs / n) : 0 }); });
    places.sort(function (a, b) { return b.visits - a.visits; });
    var players = plat ? plat.online.filter(function (r) { return r.area === "talkletics"; }) : [];
    return { players: players, places: places, visitsToday: total };
  }

  async function cnt(col) { try { var r = await db.collection(col).count().get(); return r.data().count; } catch (e) { try { return (await db.collection(col).limit(5000).get()).size; } catch (e2) { return 0; } } }
  async function products(now, plat) {
    var A = (plat && plat.areas) || {}, pr = A.professional || { now: 0, today: 0 }, ge = A.lessons || { now: 0, today: 0 }, out = { pro: { now: pr.now, today: pr.today, withAccess: 0, paid: 0 }, general: { now: ge.now, today: ge.today, learners: 0, placed: 0 } };
    var r = await Promise.all([cnt("proAccess"), db.collection("proPayments").where("status", "==", "paid").limit(2000).get().then(function (x) { return x.size; }).catch(function () { return 0; }), cnt("levelProgress"), cnt("learnerLevels")]);
    out.pro.withAccess = r[0]; out.pro.paid = r[1]; out.general.learners = r[2]; out.general.placed = r[3];
    return out;
  }

  async function translation() {
    var jobsS = await db.collection("translationJobs").limit(600).get(), jobs = [], c = { total: 0, open: 0, inProgress: 0, full: 0, done: 0, paid: 0, revenue: 0 };
    jobsS.forEach(function (d) {
      var j = d.data(); j.id = d.id; c.total++;
      var n = (j.participants || []).length, st = String(j.status || "open");
      if (st === "completed" || st === "done") c.done++; else if (n >= 3 || st === "closed") { c.full++; c.inProgress++; } else if (n > 0) c.inProgress++; else c.open++;
      if (j.paid === true) { c.paid++; c.revenue += Number(j.price || 0); }
      jobs.push(j);
    });
    var subsS = await db.collection("jobSubmissions").orderBy("submitted", "desc").limit(400).get(), subs = {}, awaiting = 0;
    subsS.forEach(function (d) { var x = d.data(); (subs[x.jobId] = subs[x.jobId] || []).push({ translator: x.translator, reviewed: !!x.reviewed }); if (!x.reviewed) awaiting++; });
    var appsS = await db.collection("translatorApplications").limit(500).get(), byKey = {}, tr = { total: 0, approved: 0 };
    appsS.forEach(function (d) { var x = d.data(); tr.total++; if (x.passed === true) tr.approved++; if (x.passkey) byKey[x.passkey] = { email: x.email || "" }; });
    var pend = 0; try { var ps = await db.collection("translation_jobs").where("status", "==", "pending_payment").limit(300).get(); pend = ps.size; } catch (e) {}
    jobs.sort(function (a, b) { return ms(b.created) - ms(a.created); });
    var rows = jobs.slice(0, 60).map(function (j) {
      var sb = subs[j.id] || [];
      return { id: j.id, status: j.status || "open", plan: j.plan || "", words: j.wordCount || j.words || 0, price: j.price || 0, paid: j.paid === true, created: ms(j.created), slots: (j.participants || []).length,
        translators: (j.participants || []).map(function (p) { var mine = sb.filter(function (x) { return x.translator === p; })[0]; return { key: "…" + String(p).slice(-4), email: (byKey[p] || {}).email || "unknown", submitted: !!mine, reviewed: !!(mine && mine.reviewed) }; }) };
    });
    var work = {};
    jobs.forEach(function (j) {
      (j.participants || []).forEach(function (p) {
        var w = work[p] = work[p] || { key: "…" + String(p).slice(-4), email: (byKey[p] || {}).email || "unknown", working: 0, submitted: 0 };
        var mine = (subs[j.id] || []).some(function (x) { return x.translator === p; });
        if (mine) w.submitted++; else if (!(j.status === "completed" || j.status === "done")) w.working++;
      });
    });
    var workers = Object.keys(work).map(function (k) { return work[k]; }).sort(function (a, b) { return b.working - a.working; });
    return { counts: c, awaitingReview: awaiting, awaitingPayment: pend, translators: tr, jobs: rows, workers: workers };
  }

  async function schools() {
    var sc = await db.collection("schools").limit(100).get(), out = [], uses = {}, totals = { students: 0, active: 0, nearEnd: 0, finished: 0, flagged: 0 };
    var us = await db.collection("schoolKeyUse").limit(3000).get(); us.forEach(function (d) { uses[d.id] = d.data(); });
    for (var i = 0; i < sc.docs.length; i++) {
      var sd = sc.docs[i], s0 = sd.data(), st = await sd.ref.collection("students").get(), rows = [];
      st.forEach(function (d) {
        var x = d.data(), done = x.done || {}, tries = 0, stars = 0, byLv = {};
        Object.keys(done).forEach(function (k) { var p = k.split("_"); byLv[p[0]] = (byLv[p[0]] || 0) + 1; tries += done[k].tries || 0; stars += done[k].stars || 0; });
        var total = Object.keys(done).length, inLevel = byLv[x.level || x.startLevel || "a0"] || 0, u = uses[sd.id + "_" + d.id] || {}, free = (x.unlocked || []).length === 0;
        var stage = x.status !== "active" ? "switched off" : inLevel >= 25 ? "finished level" : inLevel >= 20 ? "nearing the end" : (free && inLevel >= 8 ? "reaching the free limit" : "");
        totals.students++; if (x.activated) totals.active++; if (stage === "nearing the end") totals.nearEnd++; if (stage === "finished level") totals.finished++; if (u.flagCount) totals.flagged++;
        rows.push({ id: d.id, name: x.name, className: x.className || "", level: x.level || "a0", key: x.key || "", status: x.status || "active", activated: !!x.activated, lastActive: x.lastActive || "",
          lessonsDone: total, inLevel: inLevel, left: Math.max(0, 25 - inLevel), tries: tries, stars: stars, stage: stage, unlocked: x.unlocked || [],
          signIns: u.count || 0, devices: (u.devices || []).map(function (v) { return { id: "…" + String(v.id).slice(-4), last: v.last, ua: v.ua || "" }; }),
          emails: u.emails || [], firstEmail: u.firstEmail || "", flagCount: u.flagCount || 0, lastFlag: u.lastFlag || "", lastFlagAt: u.lastFlagAt || 0, lastSignIn: u.lastAt || 0 });
      });
      rows.sort(function (a, b) { return (b.inLevel - a.inLevel) || String(a.name).localeCompare(String(b.name)); });
      out.push({ id: sd.id, name: s0.name || sd.id, disabled: !!s0.disabled, students: rows });
    }
    var evS = await db.collection("schoolKeyEvents").orderBy("at", "desc").limit(60).get(), events = [], byId = {};
    out.forEach(function (s1) { s1.students.forEach(function (r) { byId[s1.id + "_" + r.id] = r; }); });
    evS.forEach(function (d) { var e = d.data(), r = byId[e.useId]; e.id = d.id; e.stage = r ? r.stage : ""; e.inLevel = r ? r.inLevel : 0; e.key = r ? r.key : ""; e.device = "…" + String(e.deviceId || "").slice(-4); delete e.deviceId; events.push(e); });
    return { totals: totals, schools: out, events: events, deviceCap: DEVICE_CAP };
  }

  // New school / organisation registrations (from /partner/register.html). They are NOT schools yet: a school only exists after you countersign.
  async function registrations() {
    var sn = await db.collection("partnerRequests").orderBy("createdAt", "desc").limit(100).get(), rows = [], waiting = 0, noMail = 0;
    sn.forEach(function (d) {
      var x = d.data(), done = x.status === "countersigned", m = x.mail || null, mailOk = !!(m && m.owner && m.owner.ok && m.client && m.client.ok);
      if (!done) waiting++; if (!mailOk) noMail++;
      rows.push({ id: d.id, kind: x.kind, org: x.org, adminName: x.adminName, adminRole: x.adminRole || "", email: x.email, phone: x.phone || "", whatsapp: x.whatsapp || "", count: x.count, city: x.city || "", country: x.country || "",
        status: done ? "countersigned" : "needs countersigning", at: ms(x.createdAt), signedDate: x.signedDate || "", mailOk: mailOk, mailWhy: m ? ((m.owner && !m.owner.ok ? "to you: " + m.owner.why : "") + (m.client && !m.client.ok ? " to them: " + m.client.why : "")).trim() : "no record of any email being sent" });
    });
    return { waiting: waiting, noMail: noMail, rows: rows };
  }

  app.get("/api/live/snapshot", async function (req, res) {
    if (!(await adminOnly(req, res))) return;
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.set("Pragma", "no-cache");
    var now = Date.now(), r = { now: now }, errs = [];
    async function part(k, fn) { try { r[k] = await fn(now); } catch (e) { console.error("live " + k, e); errs.push(k + ": " + (e && e.message || e)); r[k] = null; } }
    await Promise.all([part("platform", platform), part("translation", translation), part("schools", schools)]);
    await part("registrations", registrations);
    await part("bugs", bugs);
    await part("products", function (n) { return products(n, r.platform); });
    await part("talkletics", function (n) { return talkletics(n, r.platform); });
    r.errors = errs; res.json(r);
  });
};




