// French for Schools: lets lessons 26 to 100 save their scores and stars.
// The old server only accepts lessons 1 to 25 and cannot be updated right now, so lessons above 25 are saved by a small Firebase function instead.
// Lessons 1 to 25 keep using the server exactly as before. Safe to run again. Run from the project folder.
import fs from "fs"; import path from "path";
const root = process.cwd(); let bad = 0;
const ss = path.join(root, "public", "schools", "schools-session.js");
if (!fs.existsSync(ss)) { console.error("Missing file: public/schools/schools-session.js"); bad++; }
else {
  let t = fs.readFileSync(ss, "utf8").replace(/\r\n/g, "\n");
  if (t.indexOf("SBPROG100") >= 0) console.log("Already done: schools-session.js");
  else {
    const a = 'var r = await fetch(SCHOOLS_API + path, {';
    if (t.indexOf(a) < 0) { console.error("Could not find the right place in schools-session.js"); bad++; }
    else { t = t.replace(a, 'var base = SCHOOLS_API; /*SBPROG100*/ if (path === "/api/schools/progress" && opts.method === "POST" && opts.body && +opts.body.lesson > 25) { base = "https://us-central1-saybon-3e3c2.cloudfunctions.net"; path = "/schoolsProgress"; }\n  var r = await fetch(base + path, {'); fs.writeFileSync(ss, t); console.log("Updated: schools-session.js"); }
  }
}
const ff = path.join(root, "functions", "index.js");
if (!fs.existsSync(ff)) { console.error("Missing file: functions/index.js"); bad++; }
else {
  let t = fs.readFileSync(ff, "utf8").replace(/\r\n/g, "\n");
  if (t.indexOf("exports.schoolsProgress") >= 0) console.log("Already done: functions/index.js");
  else {
    t += `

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
`;
    fs.writeFileSync(ff, t); console.log("Updated: functions/index.js");
  }
}
if (bad) { console.error("\nLessons 26 to 100 saving was not fully added. Send me the lines above."); process.exit(1); }
console.log("Lessons 26 to 100 can now save progress.");
