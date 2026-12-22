// Shared by every French for Schools page: sign-in with a key, "who am I", and authorised calls to the server.
import { auth } from "/js/firebase-core.js";
import "/js/usage-track.js";
import { onAuthStateChanged, signInWithCustomToken, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { SCHOOLS_API, isSchoolsAllowed } from "/schools/schools-config.js";

export { auth, signOut };
export function whenUser(){ return new Promise(function(res){ var off = onAuthStateChanged(auth, function(u){ off(); res(u); }); }); }

export function deviceId(){ try { var d = localStorage.getItem("sb_did"); if (!d) { d = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem("sb_did", d); } return d; } catch (e) { return "nostore"; } }
export async function redeem(key, email){
  email = String(email || "").trim().toLowerCase(); try { if (email) localStorage.setItem("sb_email", email); else email = localStorage.getItem("sb_email") || ""; } catch (e) {}
  var r = await fetch(SCHOOLS_API + "/api/schools/redeem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: key, deviceId: deviceId(), email: email }) });
  var d = await r.json().catch(function(){ return {}; });
  if (!r.ok) { var e = new Error(d.error || "That key is not valid."); e.status = r.status; throw e; }
  await signInWithCustomToken(auth, d.token);
  return d;
}

export async function api(path, opts){
  opts = opts || {};
  var u = auth.currentUser; if (!u) throw Object.assign(new Error("not signed in"), { status: 401 });
  var tok = await u.getIdToken();
  var base = SCHOOLS_API; /*SBPROG100*/ if (path === "/api/schools/progress" && opts.method === "POST" && opts.body && +opts.body.lesson > 25) { base = "https://us-central1-saybon-3e3c2.cloudfunctions.net"; path = "/schoolsProgress"; }
  var r = await fetch(base + path, { method: opts.method || "GET", headers: { "Authorization": "Bearer " + tok, "Content-Type": "application/json" }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  var d = await r.json().catch(function(){ return {}; });
  if (!r.ok) { var e = new Error(d.error || "Something went wrong."); e.status = r.status; e.code = d.code; throw e; }
  return d;
}

// What this browser is signed in as: { kind: "none" | "saybon" | "school_admin" | "student" | "other", user, me }
export async function whoAmI(){
  var user = await whenUser();
  if (!user) return { kind: "none" };
  if (isSchoolsAllowed(user)) return { kind: "saybon", user: user };
  var t = await user.getIdTokenResult();
  if (t.claims && t.claims.school && (t.claims.role === "school_admin" || t.claims.role === "student")) {
    try { var me = await api("/api/schools/me"); return { kind: t.claims.role, user: user, me: me }; }
    catch (e) { return { kind: "other", user: user, error: e }; }
  }
  return { kind: "other", user: user };
}


