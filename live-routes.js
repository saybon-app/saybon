// SayBon Control Room (server side).
//   POST /api/live/beat    (signed-in user)  { sid, ev: "enter"|"nav"|"beat"|"leave"|"hitch", path, dev, detail?, token? }
//   GET  /api/adminLive    (admin)           -> everything the Control Room page shows
// Stores, per signed-in person: name, email, city and country (from the connection, never the IP itself),
// the pages they open in order, how long they stay, and the problems (hitches) they run into.
// Mounted once from server.js: require("./live-routes")(app, { admin, db, express })
module.exports = function mountLive(app, deps) {
  var admin = deps.admin, db = deps.db, express = deps.express;
  var FV = admin.firestore.FieldValue, TS = admin.firestore.Timestamp;

  var ONLINE_MS = 75000;            // no beat for this long = gone
  var MAX_TRAIL = 60;
  var hits = {};
  function limited(key, max) {
    var now = Date.now(), e = hits[key];
    if (!e || now > e.reset) e = hits[key] = { n: 0, reset: now + 60000 };
    return ++e.n > max;
  }
  setInterval(function () { var n = Date.now(); for (var k in hits) if (hits[k].reset < n) delete hits[k]; }, 300000).unref();

  function clean(s, n) { return String(s == null ? "" : s).replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n || 200); }
  function safeId(s) { return String(s).replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 100); }
  function ms(v) { try { if (!v) return 0; if (v.toMillis) return v.toMillis(); if (typeof v === "number") return v; if (v._seconds) return v._seconds * 1000; return new Date(v).getTime() || 0; } catch (e) { return 0; } }

  // ---- which part of the platform a page belongs to ----
  var AREAS = [
    [/^\/levels\/A0\/les-petits|^\/les-petits/i, "Les Petits"],
    [/^\/levels|^\/placement|^\/onboarding/i, "Lessons"],
    [/^\/delf/i, "DELF"],
    [/^\/translation|^\/translators/i, "Translation"],
    [/^\/music/i, "Music"],
    [/^\/la-pause/i, "La Pause"],
    [/^\/chat/i, "Chat"],
    [/^\/schools/i, "French for Schools"],
    [/^\/library/i, "Library"],
    [/^\/talkletics/i, "Talkletics"],
    [/^\/professional/i, "Professionals"],
    [/^\/dashboard/i, "Dashboard"],
    [/^\/(feedback|support)/i, "Help and feedback"],
    [/^\/(features\/admin|admin)/i, "Admin"]
  ];
  function areaOf(p) { p = String(p || ""); for (var i = 0; i < AREAS.length; i++) if (AREAS[i][0].test(p)) return AREAS[i][1]; return "Other"; }

  // ---- who is it ----
  var nameCache = {};
  async function whoIs(decoded) {
    var uid = decoded.uid;
    var c = nameCache[uid];
    if (c && Date.now() - c.at < 3600000) return c;
    var name = clean(decoded.name, 80), email = clean(decoded.email, 120);
    if (!name || !email) {
      try { var u = await admin.auth().getUser(uid); name = name || clean(u.displayName, 80); email = email || clean(u.email, 120); } catch (e) { /* keep what we have */ }
    }
    if (!name) name = email ? email.split("@")[0] : "Learner";
    c = nameCache[uid] = { name: name, email: email, at: Date.now() };
    return c;
  }
  async function decode(req) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t && req.body && typeof req.body.token === "string") t = req.body.token;   // sendBeacon cannot set headers
    if (!t) return null;
    try { return await admin.auth().verifyIdToken(t); } catch (e) { return null; }
  }

  // ---- where from: city and country, worked out from the connection. Approximate; the address itself is not kept. ----
  var geoCache = {};
  async function whereFrom(req) {
    var ip = String((req.headers["x-forwarded-for"] || req.ip || "").split(",")[0]).trim();
    var cc = String(req.headers["cf-ipcountry"] || "").toUpperCase();
    if (!ip) return { country: cc && cc !== "XX" ? cc : "", city: "" };
    var g = geoCache[ip];
    if (g && Date.now() - g.at < 86400000) return g.v;
    var v = { country: cc && cc !== "XX" ? cc : "", city: "" };
    try {
      var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 2500);
      var r = await fetch("https://ipwho.is/" + encodeURIComponent(ip) + "?fields=success,country,city", { signal: ctl.signal });
      clearTimeout(tm);
      var j = await r.json();
      if (j && j.success) v = { country: clean(j.country, 60), city: clean(j.city, 60) };
    } catch (e) { /* approximate or empty is fine */ }
    geoCache[ip] = { v: v, at: Date.now() };
    var keys = Object.keys(geoCache); if (keys.length > 3000) delete geoCache[keys[0]];
    return v;
  }

  // ---- hitches: grouped, so one broken thing is one line with a count ----
  var BLOCKERS = /(paystack|stripe|payment|checkout|verifyPaystack|levelProgress|acceptJob|submitTranslation|gradeDelf|\/api\/level\b)/i;
  async function recordHitch(who, sid, path, d) {
    var type = ["js", "api", "resource", "mic", "slow"].indexOf(d.type) >= 0 ? d.type : "js";
    var msg = clean(d.msg, 220), page = clean(path, 160), where = clean(d.url, 200);
    if (!msg) return;
    var key = safeId(type + "|" + page + "|" + msg.slice(0, 80) + "|" + where.slice(0, 60));
    var now = FV.serverTimestamp();
    var blocker = type === "api" && BLOCKERS.test(where + " " + msg);
    await db.collection("liveHitches").doc(key).set({
      type: type, msg: msg, page: page, url: where, blocker: blocker, count: FV.increment(1),
      lastAt: now, lastWho: who.name, lastEmail: who.email, lastUid: who.uid
    }, { merge: true });
    try { var ref = db.collection("liveHitches").doc(key); var s = await ref.get(); if (s.exists && !s.data().firstAt) await ref.update({ firstAt: now }); } catch (e) {}
    await db.collection("liveUsers").doc(who.uid).set({ lastHitch: { msg: msg, type: type, page: page, at: Date.now() }, hitches: FV.increment(1) }, { merge: true });
    await db.collection("liveSessions").doc(sid).set({ hitches: FV.increment(1) }, { merge: true });
  }

  app.post("/api/live/beat", express.json({ limit: "4kb" }), async function (req, res) {
    try {
      var dec = await decode(req);
      if (!dec) return res.status(204).end();                      // not signed in: nothing to record
      if (limited("lb:" + dec.uid, 50)) return res.status(429).json({ error: "slow down" });
      var b = req.body || {}, ev = String(b.ev || "beat");
      var sid = safeId(b.sid || ""); if (sid.length < 8) return res.status(400).json({ error: "bad session" });
      sid = safeId(dec.uid.slice(0, 8) + "_" + sid);               // a session id can never collide with someone else's
      var path = clean(b.path, 160) || "/";
      var who = await whoIs(dec); who.uid = dec.uid;
      var ref = db.collection("liveSessions").doc(sid), now = Date.now();

      if (ev === "hitch") {
        if (limited("lh:" + dec.uid, 12)) return res.json({ ok: true });
        await recordHitch(who, sid, path, b.detail || {});
        return res.json({ ok: true });
      }

      var snap = await ref.get(), s = snap.exists ? snap.data() : null;

      if (!s) {                                                    // first time we hear from this tab: a new visit
        var loc = await whereFrom(req);
        var uref = db.collection("liveUsers").doc(dec.uid), us = await uref.get(), u = us.exists ? us.data() : {};
        await ref.set({
          uid: dec.uid, name: who.name, email: who.email, country: loc.country, city: loc.city, device: clean(b.dev, 60),
          startedAt: TS.fromMillis(now), lastSeen: TS.fromMillis(now), path: path, area: areaOf(path),
          trail: [{ p: path, t: now }], pages: 1, sec: 0, hitches: 0
        });
        await uref.set({
          name: who.name, email: who.email, visits: FV.increment(1), firstSeen: u.firstSeen || TS.fromMillis(now),
          prevEnter: u.lastEnter || null, lastEnter: TS.fromMillis(now), lastSeen: TS.fromMillis(now), lastEnd: null, lastSid: sid,
          country: loc.country, city: loc.city, device: clean(b.dev, 60)
        }, { merge: true });
        if (ev === "leave") await ref.update({ endedAt: TS.fromMillis(now) });
        return res.json({ ok: true });
      }

      var dt = Math.max(0, Math.min(60, Math.round((now - ms(s.lastSeen)) / 1000)));
      var upd = { lastSeen: TS.fromMillis(now) };
      var uupd = { lastSeen: TS.fromMillis(now), name: who.name, email: who.email };
      var area = s.area || areaOf(s.path);
      if (ev !== "leave" && dt > 0) {
        upd.sec = FV.increment(dt);
        uupd.totalSec = FV.increment(dt);
        uupd.areaSec = {}; uupd.areaSec[area] = FV.increment(dt);
      }
      if (path !== s.path && ev !== "leave") {
        upd.path = path; upd.area = areaOf(path); upd.pages = FV.increment(1);
        var trail = (s.trail || []).concat([{ p: path, t: now }]).slice(-MAX_TRAIL);
        upd.trail = trail;
      }
      if (ev === "leave") { upd.endedAt = TS.fromMillis(now); uupd.lastEnd = TS.fromMillis(now); }
      else if (s.endedAt) { upd.endedAt = FV.delete(); uupd.lastEnd = null; }   // came back to the tab
      await ref.update(upd);
      await db.collection("liveUsers").doc(dec.uid).set(uupd, { merge: true });
      res.json({ ok: true });
    } catch (e) { console.error("live beat", e.message); res.status(500).json({ error: "not recorded" }); }
  });

  // ================= the Control Room feed =================
  async function isAdmin(req) {
    var h = req.headers.authorization || "", t = h.indexOf("Bearer ") === 0 ? h.slice(7) : null;
    if (!t) return 401;
    try {
      var dec = await admin.auth().verifyIdToken(t);
      var s = await db.collection("accessControl").where("email", "==", (dec.email || "").toLowerCase()).limit(1).get();
      return s.empty ? 403 : 200;
    } catch (e) { return 401; }
  }
  function dayStartMs() { var d = new Date(); d.setUTCHours(0, 0, 0, 0); return d.getTime(); }

  var lightCache = { at: 0, v: null }, heavyCache = { at: 0, v: null };

  function sessionOut(id, s, users) {
    var u = users[s.uid] || {};
    return {
      sid: id, uid: s.uid, name: s.name || u.name || "Learner", email: s.email || u.email || "", city: s.city || "", country: s.country || "",
      device: s.device || "", startedAt: ms(s.startedAt), lastSeen: ms(s.lastSeen), endedAt: ms(s.endedAt), path: s.path || "", area: s.area || areaOf(s.path),
      trail: (s.trail || []).map(function (x) { return { p: x.p, t: x.t }; }), sec: s.sec || 0, hitches: s.hitches || 0
    };
  }

  async function buildLight() {
    var now = Date.now();
    var snap = await db.collection("liveSessions").where("lastSeen", ">", TS.fromMillis(now - ONLINE_MS)).get();
    var uids = {}; snap.forEach(function (d) { uids[d.data().uid] = 1; });
    var users = {};
    var ids = Object.keys(uids);
    if (ids.length) {
      var got = await db.getAll.apply(db, ids.slice(0, 100).map(function (u) { return db.collection("liveUsers").doc(u); }));
      got.forEach(function (g) { if (g.exists) users[g.id] = g.data(); });
    }
    var lessons = await lessonsByUser(ids);
    var online = [];
    snap.forEach(function (d) {
      var s = d.data(); if (ms(s.endedAt) && now - ms(s.endedAt) > 12000) return;   // a few seconds of grace while a page changes
      var o = sessionOut(d.id, s, users), u = users[s.uid] || {};
      o.visits = u.visits || 1; o.lessons = lessons[s.uid] || [];
      online.push(o);
    });
    online.sort(function (a, b) { return b.lastSeen - a.lastSeen; });
    return { online: online };
  }

  var lcCache = { at: 0, v: {} };
  async function lessonsByUser(uids) {          // who completed what (read from the existing lesson-completion log)
    if (Date.now() - lcCache.at > 60000) {
      var snap = await db.collection("usageEvents").where("type", "==", "lc").get();
      var m = {}; snap.forEach(function (d) { var x = d.data(); (m[x.uid] = m[x.uid] || []).push({ level: x.level, lesson: x.lesson, at: ms(x.ts) }); });
      lcCache = { at: Date.now(), v: m };
    }
    var out = {}; uids.forEach(function (u) { if (lcCache.v[u]) out[u] = lcCache.v[u].sort(function (a, b) { return b.at - a.at; }); });
    return out;
  }

  async function buildHeavy() {
    var day0 = dayStartMs(), now = Date.now();

    // everyone, live first then most recent
    var usnap = await db.collection("liveUsers").orderBy("lastSeen", "desc").limit(120).get();
    var users = {}, ulist = [];
    usnap.forEach(function (d) { users[d.id] = d.data(); ulist.push({ id: d.id, d: d.data() }); });
    var sids = ulist.map(function (x) { return x.d.lastSid; }).filter(Boolean);
    var sess = {};
    if (sids.length) {
      var got = await db.getAll.apply(db, sids.map(function (s) { return db.collection("liveSessions").doc(s); }));
      got.forEach(function (g) { if (g.exists) sess[g.id] = g.data(); });
    }
    var lc = await lessonsByUser(ulist.map(function (x) { return x.id; }));
    var people = ulist.map(function (x) {
      var d = x.d, s = sess[d.lastSid] || {}, last = ms(d.lastSeen), live = (!ms(s.endedAt) || now - ms(s.endedAt) < 12000) && now - last < ONLINE_MS;
      return {
        uid: x.id, name: d.name || "Learner", email: d.email || "", visits: d.visits || 1, firstSeen: ms(d.firstSeen),
        lastEnter: ms(d.lastEnter), prevEnter: ms(d.prevEnter), lastSeen: last, lastEnd: live ? 0 : (ms(d.lastEnd) || last),
        live: live, city: d.city || "", country: d.country || "", device: d.device || "", totalSec: d.totalSec || 0,
        areaSec: d.areaSec || {}, trail: (s.trail || []).map(function (t) { return { p: t.p, t: t.t }; }), hitches: d.hitches || 0,
        lessons: (lc[x.id] || []).slice(0, 40), lessonCount: (lc[x.id] || []).length
      };
    });
    people.sort(function (a, b) { return (b.live - a.live) || (b.lastSeen - a.lastSeen); });

    // today
    var tsnap = await db.collection("liveSessions").where("startedAt", ">=", TS.fromMillis(day0)).limit(1500).get();
    var visitsToday = 0, uniqToday = {}, areaToday = {}, feed = [], pagesToday = {};
    tsnap.forEach(function (d) {
      var s = d.data(); visitsToday++; uniqToday[s.uid] = 1;
      var a = s.area || areaOf(s.path); areaToday[a] = (areaToday[a] || 0) + (s.sec || 0);
      (s.trail || []).forEach(function (t, i) {
        pagesToday[t.p] = (pagesToday[t.p] || 0) + 1;
        if (t.t >= day0) feed.push({ k: i === 0 ? "in" : "page", t: t.t, name: s.name, email: s.email, page: t.p, city: s.city, country: s.country });
      });
      if (ms(s.endedAt) >= day0) feed.push({ k: "out", t: ms(s.endedAt), name: s.name, email: s.email, page: s.path });
    });

    // lessons completed today, and who
    var lcSnap = await db.collection("usageEvents").where("type", "==", "lc").where("day", "==", new Date().toISOString().slice(0, 10)).get();
    var lessonsToday = 0;
    lcSnap.forEach(function (d) { lessonsToday++; var x = d.data(), u = users[x.uid] || {}; feed.push({ k: "lesson", t: ms(x.ts), name: u.name || "A learner", email: u.email || "", page: (x.level || "") + " lesson " + (x.lesson || "") }); });

    // new sign-ups today
    var signups = 0;
    try { var ls = await admin.auth().listUsers(1000); ls.users.forEach(function (u) { if (new Date(u.metadata.creationTime).getTime() >= day0) { signups++; feed.push({ k: "signup", t: new Date(u.metadata.creationTime).getTime(), name: u.displayName || (u.email || "").split("@")[0], email: u.email || "" }); } }); } catch (e) {}

    // orders: translation, DELF, schools, professional
    var orders = [], since = TS.fromMillis(now - 14 * 86400000);
    async function grab(col, fieldTime, map, filter) {
      try {
        var s = await db.collection(col).orderBy(fieldTime, "desc").limit(25).get();
        s.forEach(function (d) { var x = d.data(); if (filter && !filter(x)) return; var o = map(d.id, x); if (o) orders.push(o); });
      } catch (e) { console.error("live orders " + col, e.message); }
    }
    await grab("translationJobs", "createdAt", function (id, x) { return { src: "Translation", t: ms(x.createdAt), who: x.email ? x.email.replace(/^(.).*(@.*)$/, "$1***$2") : "", what: (x.plan || "order") + ", " + (x.wordCount || 0) + " words", amount: "$" + Number(x.price || 0).toFixed(2), paid: x.paid === true }; });
    await grab("delfPayments", "createdAt", function (id, x) { var u = users[x.uid] || {}; return { src: "DELF", t: ms(x.createdAt), who: u.name || "", what: String(x.exam || "mock exam"), amount: (x.amount || "") + " " + (x.currency || ""), paid: x.status === "paid" }; });
    await grab("schoolPayments", "createdAt", function (id, x) { return { src: "French for Schools", t: ms(x.createdAt || x.paidAt), who: x.schoolName || "", what: (x.students || 0) + " learner(s)", amount: x.total != null ? String(x.total) : "", paid: x.status === "paid" }; });
    try {
      var pr = await db.collection("professionalSelections").orderBy("updatedAt", "desc").limit(15).get();
      pr.forEach(function (d) { var x = d.data(); orders.push({ src: "Professionals", t: ms(x.updatedAt), who: "", what: (x.field === "__other" ? x.other : x.field) + " " + (x.level || ""), amount: "", paid: false, kind: "enrolment" }); });
    } catch (e) {}
    orders = orders.filter(function (o) { return o.t > 0; }).sort(function (a, b) { return b.t - a.t; }).slice(0, 40);
    var ordersToday = orders.filter(function (o) { return o.t >= day0 && o.kind !== "enrolment"; }).length;
    orders.forEach(function (o) { feed.push({ k: "order", t: o.t, name: o.src, page: o.what + (o.paid ? " (paid)" : " (not paid yet)") }); });

    // feedback
    var fb = [];
    async function grabFb(col, tf, map) {
      try { var s = await db.collection(col).orderBy(tf, "desc").limit(20).get(); s.forEach(function (d) { var o = map(d.data()); if (o) fb.push(o); }); }
      catch (e) { try { var s2 = await db.collection(col).limit(20).get(); s2.forEach(function (d) { var o = map(d.data()); if (o) fb.push(o); }); } catch (e2) {} }
    }
    function fbMap(x) { return { t: ms(x.created || x.createdAt || x.ts), name: x.name || "", email: x.email || "", type: x.type || x.category || "", page: x.page || x.path || "", message: clean(x.message || x.text || x.comment || x.feedback, 500) }; }
    await grabFb("feedbackSubmissions", "createdAt", fbMap);
    await grabFb("testerFeedback", "created", fbMap);
    fb = fb.filter(function (f) { return f.message; }).sort(function (a, b) { return b.t - a.t; }).slice(0, 25);
    var byEmail = {}; people.forEach(function (p) { if (p.email) byEmail[p.email.toLowerCase()] = p; });
    var lu = {}; ulist.forEach(function (x) { if (x.d.email) lu[x.d.email.toLowerCase()] = x.d; });
    fb.forEach(function (f) { var u = lu[String(f.email).toLowerCase()]; if (u && u.lastHitch && f.t && Math.abs(f.t - u.lastHitch.at) < 30 * 60000) f.hitchBefore = u.lastHitch.msg; if (f.t >= day0) feed.push({ k: "feedback", t: f.t, name: f.name || f.email, page: f.message.slice(0, 90) }); });

    // hitches
    var hits2 = [], hitchesToday = 0;
    try {
      var hs = await db.collection("liveHitches").orderBy("lastAt", "desc").limit(40).get();
      hs.forEach(function (d) { var x = d.data(); var h = { type: x.type, msg: x.msg, page: x.page, url: x.url, blocker: !!x.blocker, count: x.count || 1, lastAt: ms(x.lastAt), firstAt: ms(x.firstAt), who: x.lastWho || "", email: x.lastEmail || "" }; hits2.push(h); if (h.lastAt >= day0) { hitchesToday += 1; feed.push({ k: "hitch", t: h.lastAt, name: h.who || "Someone", page: h.msg, blocker: h.blocker }); } });
    } catch (e) { console.error("live hitches", e.message); }

    // rankings
    var topVisits = people.slice().sort(function (a, b) { return b.visits - a.visits; }).slice(0, 5).map(function (p) { return { name: p.name, email: p.email, n: p.visits }; });
    var topTime = people.slice().sort(function (a, b) { return b.totalSec - a.totalSec; }).slice(0, 5).map(function (p) { return { name: p.name, email: p.email, n: p.totalSec }; });
    function topArea(area) { return people.filter(function (p) { return (p.areaSec || {})[area] > 0; }).sort(function (a, b) { return b.areaSec[area] - a.areaSec[area]; }).slice(0, 5).map(function (p) { return { name: p.name, email: p.email, n: p.areaSec[area] }; }); }
    var allArea = {}; people.forEach(function (p) { for (var k in (p.areaSec || {})) allArea[k] = (allArea[k] || 0) + p.areaSec[k]; });
    var areas = Object.keys(allArea).map(function (k) { return { area: k, sec: allArea[k], today: areaToday[k] || 0 }; }).sort(function (a, b) { return b.sec - a.sec; });
    var pages = Object.keys(pagesToday).map(function (k) { return { page: k, n: pagesToday[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 8);

    feed.sort(function (a, b) { return b.t - a.t; });
    return {
      people: people, tally: { visitsToday: visitsToday, visitorsToday: Object.keys(uniqToday).length, signupsToday: signups, lessonsToday: lessonsToday, ordersToday: ordersToday, hitchesToday: hitchesToday },
      feed: feed.slice(0, 80), orders: orders, feedback: fb, hitches: hits2,
      rank: { visits: topVisits, time: topTime, music: topArea("Music"), games: topArea("La Pause"), areas: areas, pages: pages }
    };
  }

  app.get("/api/adminLive", async function (req, res) {
    try {
      var st = await isAdmin(req); if (st !== 200) return res.status(st).json({ error: st === 401 ? "authentication required" : "not authorized" });
      var now = Date.now();
      if (!lightCache.v || now - lightCache.at > 4000) { lightCache = { at: now, v: await buildLight() }; }
      if (!heavyCache.v || now - heavyCache.at > 45000) { try { heavyCache = { at: now, v: await buildHeavy() }; } catch (e) { console.error("live heavy", e); if (!heavyCache.v) throw e; } }
      res.set("Cache-Control", "no-store");
      res.json(Object.assign({ now: now, heavyAt: heavyCache.at, trackingSince: null }, lightCache.v, heavyCache.v));
    } catch (e) { console.error("adminLive", e); res.status(500).json({ error: "could not build the live view" }); }
  });

  // Firestore: both collections are written and read only by the server.
};
