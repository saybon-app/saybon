// Personal referral links: everyone gets their own link; people who join through it are counted automatically;
// the first one earns the referrer a thank-you certificate (by email when a mail key is set, and always on /refer/).
// Does not touch login.js or auth-guard.js. Safe to run again. Run from the project folder.
import fs from "fs"; import path from "path";
const root = process.cwd(); let bad = 0;
const rd = f => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");

/* 1. pages that should catch a ?ref= link or remember the person's own link */
const TAG = '<script type="module" src="/js/ref-claim.js?v=1"></script>';
const pages = ["public/index.html", "public/auth/login.html", "public/start.html", "public/dashboard/index.html"];
function walk(d, out) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); const st = fs.statSync(p); if (st.isDirectory()) walk(p, out); else if (/\.html$/.test(n)) out.push(p); } return out; }
const orbPages = [];
for (const p of walk(path.join(root, "public", "levels"), []).concat(fs.existsSync(path.join(root, "public", "professional")) ? walk(path.join(root, "public", "professional"), []) : [])) { const t = rd(p); if (t.indexOf("support-orb.js") >= 0) orbPages.push(path.relative(root, p)); }
let added = 0;
for (const rel of pages.concat(orbPages)) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) continue;
  let t = fs.readFileSync(f, "utf8"); if (t.indexOf("ref-claim.js") >= 0) continue;
  const crlf = t.indexOf("\r\n") >= 0; const i = t.lastIndexOf("</body>"); if (i < 0) continue;
  t = t.slice(0, i) + TAG + (crlf ? "\r\n" : "\n") + t.slice(i); fs.writeFileSync(f, t); added++;
}
console.log("Referral link catcher added to " + added + " pages.");

/* 2. the Firebase functions */
const ff = path.join(root, "functions", "index.js");
if (!fs.existsSync(ff)) { console.error("Missing file: functions/index.js"); bad++; }
else {
  let t = rd(ff);
  if (t.indexOf("exports.refClaim") >= 0) console.log("Already done: functions/index.js");
  else {
    t += `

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
`;
    fs.writeFileSync(ff, t); console.log("Added: referral functions");
  }
}
process.exit(bad ? 1 : 0);
