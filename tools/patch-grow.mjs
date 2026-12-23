// "Grow with SayBon": adds the referral panel to both admin hubs, carries the referral link through registration, and adds the two tracking functions.
// Safe to run again. Run from the project folder:  node tools/patch-grow.mjs
import fs from "fs"; import path from "path";
const root = process.cwd(); let bad = 0;
function patch(rel, pairs, marker) {
  const f = path.join(root, rel); if (!fs.existsSync(f)) { console.error("Missing file: " + rel); bad++; return; }
  let t = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n"); if (t.indexOf(marker) >= 0) { console.log("Already done: " + rel); return; }
  for (const [a, b, last] of pairs) { if (t.indexOf(a) < 0) { console.error("Could not find the right place in " + rel + ": " + a.slice(0, 60)); bad++; return; } if (last) { const k = t.lastIndexOf(a); t = t.slice(0, k) + b + t.slice(k + a.length); } else t = t.replace(a, () => b); }
  fs.writeFileSync(f, t); console.log("Updated: " + rel);
}
const TAG = '<script src="/partner/grow.js?v=1"></script>\n';
patch("public/schools/admin.html", [["const s = data.school; $(\"schoolName\").textContent = s.name;", "const s = data.school; window.SBGrowCtx = { kind: \"school\", id: s.id, name: s.name }; /*SBGROW*/ $(\"schoolName\").textContent = s.name;"], ["</body></html>", TAG + "</body></html>", true]], "/*SBGROW*/");
patch("public/professional/company/index.html", [["function render(){\n var S=D.staff.filter(", "function render(){\n window.SBGrowCtx={kind:\"company\",id:D.company.id||CO,name:D.company.name};/*SBGROW*/\n var S=D.staff.filter("], ["</body></html>", TAG + "</body></html>", true]], "/*SBGROW*/");
patch("public/partner/register.html", [
  ["KIND=Q.get(\"kind\")===\"school\"?\"school\":\"company\";", "KIND=Q.get(\"kind\")===\"school\"?\"school\":\"company\";/*SBGROW*/var REF=(function(){var r=String(Q.get(\"ref\")||\"\").toLowerCase();try{if(/^[a-f0-9]{10}$/.test(r))localStorage.setItem(\"sb_ref\",r);else r=localStorage.getItem(\"sb_ref\")||\"\";}catch(e){}return /^[a-f0-9]{10}$/.test(r)?r:\"\"})();"],
  ["pdf64=d.pdf||\"\";EMAILED=d.emailed!==false;done()", "if(REF&&d.id){try{fetch(\"https://us-central1-saybon-3e3c2.cloudfunctions.net/referralTrack\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({regId:d.id,ref:REF}),keepalive:true}).catch(function(){});localStorage.removeItem(\"sb_ref\")}catch(e){}}\n  pdf64=d.pdf||\"\";EMAILED=d.emailed!==false;done()"]], "/*SBGROW*/");
/* the two functions */
const ff = path.join(root, "functions", "index.js");
if (!fs.existsSync(ff)) { console.error("Missing file: functions/index.js"); bad++; }
else {
  let t = fs.readFileSync(ff, "utf8").replace(/\r\n/g, "\n");
  if (t.indexOf("exports.referralTrack") >= 0) console.log("Already done: functions/index.js");
  else {
    t += `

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
`;
    fs.writeFileSync(ff, t); console.log("Updated: functions/index.js");
  }
}
if (bad) { console.error("\\nGrow with SayBon was not fully added. Send me the lines above."); process.exit(1); }
console.log("Grow with SayBon is in place.");
