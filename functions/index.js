const functions = require("firebase-functions");
const admin = require("firebase-admin");
const OpenAI = require("openai");

admin.initializeApp();

const db = admin.firestore();

const openai = new OpenAI({
  apiKey: functions.config().openai.key
});


exports.evaluateTranslator = functions.firestore
.document("translatorApplications/{applicantId}")
.onCreate(async (snap, context) => {

const data = snap.data();

const english = data.englishTranslation || "";
const french = data.frenchTranslation || "";

try{

const prompt = `
You are evaluating a professional translator application.

Evaluate the following translations and return a score from 0 to 100.

English translation:
${english}

French translation:
${french}

Return JSON only:

{
 "accuracy": number,
 "grammar": number,
 "terminology": number,
 "fluency": number
}
`;

const response = await openai.chat.completions.create({

model:"gpt-4o-mini",

messages:[
{role:"system",content:"You are a professional translation evaluator."},
{role:"user",content:prompt}
]

});

const result = JSON.parse(response.choices[0].message.content);

const finalScore = Math.round(
(result.accuracy * 0.4) +
(result.grammar * 0.25) +
(result.terminology * 0.2) +
(result.fluency * 0.15)
);

let status = "rejected";

if(finalScore >= 80){
status = "approved";
}

await snap.ref.update({

accuracyScore: result.accuracy,
grammarScore: result.grammar,
terminologyScore: result.terminology,
fluencyScore: result.fluency,

finalScore: finalScore,
status: status,

evaluatedAt: Date.now()

});

}catch(err){

console.error("Evaluation error:",err);

await snap.ref.update({

status:"evaluation_failed"

});

}

});

/* SayBon Challenge: invite preview with the friend's name (WhatsApp, Facebook, etc.) */
exports.challengeInvite = functions.https.onRequest((req, res) => {
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const by = String(req.query.by || "").replace(/[\r\n]+/g, " ").trim().slice(0, 30);
  const title = by ? by + " says: think you're up for a challenge?" : "Think you're up for a challenge?";
  const desc = "Join me on the SayBon Challenge! Race me in French. May the best accent win.";
  const img = "https://saybonapp.com/challenge/share/referee.jpg";
  res.set("Cache-Control", "public, max-age=300");
  res.status(200).send('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + "</title>" +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="SayBon">' +
    '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:image" content="' + img + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + img + '">' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<style>html,body{margin:0;height:100%;background:#120c1e;color:#fff;font-family:Nunito,system-ui,sans-serif;display:grid;place-items:center}</style>' +
    "<script>location.replace('/challenge/index.html'+location.search);</script></head>" +
    '<body><p>Opening your invitation…</p><noscript><a style="color:#f5c542" href="/challenge/index.html">Open the SayBon Challenge</a></noscript></body></html>');
});


/* ---- Grow with SayBon: referral tracking ---- */
const growCrypto = require("crypto");
const growCode = (kind, id) => growCrypto.createHash("sha256").update(String(kind) + ":" + String(id) + ":saybon-grow").digest("hex").slice(0, 10);
function growCors(req, res) {
  res.set("Access-Control-Allow-Origin", "*"); res.set("Access-Control-Allow-Headers", "Content-Type"); res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") { res.status(204).send(""); return true; }
  return false;
}
/* called by the registration page right after an organisation signs up through someone's link */
exports.referralTrack = functions.https.onRequest(async (req, res) => {
  if (growCors(req, res)) return;
  try {
    const b = req.body || {}, regId = String(b.regId || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60), code = String(b.ref || "").toLowerCase();
    if (!/^[a-f0-9]{10}$/.test(code) || !regId) return res.status(400).json({ ok: false });
    const pr = await db.collection("partnerRequests").doc(regId).get();
    if (!pr.exists) return res.status(404).json({ ok: false });
    const d = pr.data(), made = d.createdAt && d.createdAt.toMillis ? d.createdAt.toMillis() : 0;
    if (!made || Date.now() - made > 6 * 3600 * 1000) return res.status(400).json({ ok: false });
    const rr = db.collection("referrals").doc(regId);
    if ((await rr.get()).exists) return res.json({ ok: true, dup: true });
    await rr.set({ code: code, regId: regId, kind: d.kind === "school" ? "school" : "company", org: String(d.org || "").slice(0, 120), at: admin.firestore.FieldValue.serverTimestamp() });
    res.json({ ok: true });
  } catch (e) { console.error("referralTrack", e); res.status(500).json({ ok: false }); }
});
/* the hub asks: who joined through my link? */
exports.referralList = functions.https.onRequest(async (req, res) => {
  if (growCors(req, res)) return;
  try {
    const b = req.body || {}, kind = b.kind === "school" ? "school" : (b.kind === "company" ? "company" : ""), id = String(b.id || "").slice(0, 80);
    if (!kind || !id) return res.status(400).json({ error: "bad request" });
    const code = growCode(kind, id), snap = await db.collection("referrals").where("code", "==", code).get(), out = [];
    for (const doc of snap.docs) {
      const r = doc.data(), pr = await db.collection("partnerRequests").doc(doc.id).get(), st = pr.exists ? pr.data().status : "signed";
      const ms = r.at && r.at.toMillis ? r.at.toMillis() : 0;
      out.push({ org: r.org || "An organisation", kind: r.kind, at: ms, date: ms ? new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "", status: st === "countersigned" ? "joined" : "registered" });
    }
    out.sort((a, c) => c.at - a.at);
    res.json({ code: code, total: out.length, joined: out.filter(x => x.status === "joined").length, referrals: out });
  } catch (e) { console.error("referralList", e); res.status(500).json({ error: "failed" }); }
});


/* ---- French for Schools: save progress for lessons 26 to 100 (the server only takes 1 to 25) ---- */
exports.schoolsProgress = functions.https.onRequest(async (req, res) => {
  res.set("Access-Control-Allow-Origin", "*"); res.set("Access-Control-Allow-Headers", "Content-Type, Authorization"); res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method !== "POST") return res.status(405).json({ error: "not allowed" });
  try {
    const h = req.headers.authorization || "", tok = h.indexOf("Bearer ") === 0 ? h.slice(7) : "";
    if (!tok) return res.status(401).json({ error: "sign in first" });
    let d; try { d = await admin.auth().verifyIdToken(tok); } catch (e) { return res.status(401).json({ error: "sign in again" }); }
    if (!(d.school && d.role === "student" && d.student)) return res.status(403).json({ error: "students only" });
    const b = req.body || {}, lv = String(b.level || ""), n = parseInt(b.lesson, 10), stars = parseInt(b.stars, 10);
    const LEVELS = ["a0", "a1", "a2", "b1", "b2"];
    if (LEVELS.indexOf(lv) < 0 || !(n >= 1 && n <= 100) || !(stars >= 1 && stars <= 3)) return res.status(400).json({ error: "bad progress" });
    const sref = db.collection("schools").doc(d.school), sd = await sref.get();
    if (!sd.exists || sd.data().disabled) return res.status(403).json({ error: "school not active", code: "disabled" });
    const stRef = sref.collection("students").doc(d.student), st = await stRef.get();
    if (!st.exists || st.data().status !== "active") return res.status(403).json({ error: "key switched off" });
    const s = st.data(), start = s.startLevel || s.level || "a0", unlocked = s.unlocked || [];
    if (!(unlocked.indexOf(lv) >= 0 || (lv === start && n <= 10))) return res.status(402).json({ error: "this lesson is locked until your school unlocks it", code: "locked" });
    const done = s.done || {}, key = lv + "_" + n, prev = done[key] || { stars: 0, tries: 0 }, sk = b.skills || {};
    const cur = { speaking: +sk.speaking || null, reading: +sk.reading || null, building: +sk.building || null, writing: +sk.writing || null }, bestSk = prev.skills || {}, best = {};
    ["speaking", "reading", "building", "writing"].forEach((k) => { best[k] = Math.max(bestSk[k] || 0, cur[k] || 0) || null; });
    const day = new Date().toISOString().slice(0, 10);
    done[key] = { stars: Math.max(prev.stars, stars), tries: prev.tries + 1, skills: best, lastSkills: cur, lastStars: stars, at: day };
    const log = (s.log || []).concat([{ l: lv, n: n, stars: stars, sk: cur, at: new Date().toISOString() }]).slice(-80);
    await stRef.update({ done: done, log: log, lastActive: day });
    res.json({ ok: true, stars: done[key].stars });
  } catch (e) { console.error("schoolsProgress", e); res.status(500).json({ error: "failed" }); }
});


/* ---- Personal referral links ---- */
const prCrypto = require("crypto");
const prCode = uid => prCrypto.createHash("sha256").update("person:" + uid + ":saybon-ref").digest("hex").slice(0, 10);
function prCors(req, res) {
  res.set("Access-Control-Allow-Origin", "*"); res.set("Access-Control-Allow-Headers", "Content-Type, Authorization"); res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") { res.status(204).send(""); return true; }
  return false;
}
async function prUser(req) {
  const m = String(req.get("Authorization") || "").match(/^Bearer (.+)$/); if (!m) return null;
  try { return await admin.auth().verifyIdToken(m[1]); } catch (e) { return null; }
}
async function prMail(to, name, count) {
  const key = process.env.BREVO_API_KEY, from = process.env.MAIL_FROM;
  if (!key || !from || !to) return false;
  const html = '<div style="font-family:Georgia,serif;max-width:560px;margin:auto;border:3px double #b8892b;padding:34px;text-align:center;color:#2b2b2b"><h2 style="color:#8a6414;font-weight:400;letter-spacing:.08em">CERTIFICATE OF THANKS</h2><p>Presented to</p><h1 style="margin:6px 0">' + String(name || "a friend of SayBon").replace(/[<>&]/g, "") + '</h1><p>for sharing SayBon and welcoming someone new to French.<br>Thank you for supporting us. It truly means a lot.</p><p style="margin-top:28px;color:#8a6414">With gratitude, the SayBon team</p><p style="font-size:12px;color:#777">Your personal link is always at https://saybonapp.com/refer/</p></div>';
  try {
    const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ sender: { name: "SayBon", email: from }, to: [{ email: to }], subject: "Thank you for sharing SayBon", htmlContent: html }) });
    return r.ok;
  } catch (e) { console.error("prMail", e); return false; }
}
/* the signed-in person asks: what is my link, and how many joined? */
exports.refMine = functions.https.onRequest(async (req, res) => {
  if (prCors(req, res)) return;
  const u = await prUser(req); if (!u) return res.status(401).json({ error: "sign in" });
  try {
    const code = prCode(u.uid);
    await db.collection("refCodes").doc(code).set({ uid: u.uid }, { merge: true });
    const c = await db.collection("refCounts").doc(u.uid).get();
    res.json({ code: code, link: "https://saybonapp.com/?ref=" + code, count: c.exists ? (c.data().count || 0) : 0 });
  } catch (e) { console.error("refMine", e); res.status(500).json({ error: "failed" }); }
});
/* a new person who arrived through a link tells us who invited them */
exports.refClaim = functions.https.onRequest(async (req, res) => {
  if (prCors(req, res)) return;
  const u = await prUser(req); if (!u) return res.status(401).json({ error: "sign in" });
  try {
    const ref = String((req.body || {}).ref || "").toLowerCase(); if (!/^[a-f0-9]{10}$/.test(ref)) return res.status(400).json({ error: "bad link" });
    const rec = await admin.auth().getUser(u.uid), made = Date.parse(rec.metadata.creationTime) || 0;
    if (!made || Date.now() - made > 3 * 24 * 3600 * 1000) return res.status(400).json({ error: "only new accounts count" });
    const cd = await db.collection("refCodes").doc(ref).get(); if (!cd.exists) return res.status(404).json({ error: "unknown link" });
    const boss = cd.data().uid; if (boss === u.uid) return res.status(400).json({ error: "own link" });
    const mine = db.collection("refClaims").doc(u.uid);
    let first = false;
    await db.runTransaction(async tx => {
      const s = await tx.get(mine); if (s.exists) return;
      const cr = db.collection("refCounts").doc(boss), cs = await tx.get(cr), n = cs.exists ? (cs.data().count || 0) : 0;
      tx.set(mine, { by: boss, code: ref, at: admin.firestore.FieldValue.serverTimestamp() });
      tx.set(cr, { count: n + 1, last: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
      if (n === 0) first = true;
    });
    if (first) {
      let sent = false;
      try { const b = await admin.auth().getUser(boss); sent = await prMail(b.email, b.displayName, 1); await db.collection("refCerts").doc(boss).set({ at: admin.firestore.FieldValue.serverTimestamp(), emailed: sent }, { merge: true }); } catch (e) { console.error("cert", e); }
    }
    res.json({ ok: true });
  } catch (e) { console.error("refClaim", e); res.status(500).json({ error: "failed" }); }
});
