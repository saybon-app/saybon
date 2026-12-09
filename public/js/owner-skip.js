// Owner-only helper. The button is shown only when the server confirms the signed-in account is the verified owner.
// The server checks the owner again on every skip request, so hiding the button is a convenience, not the protection.
import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
const API = "https://saybonapp-server.onrender.com";
const ready = new Promise(r => onAuthStateChanged(auth, u => r(u)));
export async function isOwner() {
  try { const u = await ready; if (!u) return false; const t = await u.getIdToken(); const r = await fetch(API + "/api/owner/check", { headers: { Authorization: "Bearer " + t } }); return !!(await r.json()).owner; } catch (e) { return false; }
}
export async function ownerPost(path, body) {
  const u = await ready; if (!u) throw new Error("Sign in as the owner first."); const t = await u.getIdToken();
  const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify(body || {}) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "Could not do that."); return d;
}
