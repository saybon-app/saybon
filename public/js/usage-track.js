// SayBon usage tracker (browser). Sends anonymous counts only: one "active" per day, plus "placement_open".
// First-touch source comes from ?src=name in the link (for example saybonapp.com/?src=school1).
import { auth, onAuthStateChanged } from "./firebase-core.js";
var API = "https://saybonapp-server.onrender.com";
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
try {
  var q = new URLSearchParams(location.search).get("src");
  if (q && /^[a-z0-9_-]{1,24}$/i.test(q) && !ls("sb_src")) ls("sb_src", q.toLowerCase());
} catch (e) {}
function send(user, event) {
  user.getIdToken().then(function (t) {
    return fetch(API + "/api/usageEvent", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify({ event: event, src: ls("sb_src") || "direct" }), keepalive: true });
  }).catch(function () {});
}
onAuthStateChanged(auth, function (user) {
  if (!user || /^(stu|sch)_/.test(user.uid)) return;
  var day = new Date().toISOString().slice(0, 10);
  if (ls("sb_act") !== day + user.uid) { ls("sb_act", day + user.uid); send(user, "active"); }
  if (/\/placement\//.test(location.pathname) && ls("sb_po") !== user.uid) { ls("sb_po", user.uid); send(user, "placement_open"); }
});



// ---- live presence: which page, how long, sessions, emails typed. Sends a small beat every 20 s while the page is visible. ----
(function () {
  var sid; try { sid = sessionStorage.getItem("sb_sid"); if (!sid) { sid = "s" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); sessionStorage.setItem("sb_sid", sid); } } catch (e) { sid = "s" + Math.random().toString(36).slice(2, 10); }
  var did; try { did = localStorage.getItem("sb_did"); if (!did) { did = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem("sb_did", did); } } catch (e) { did = "nostore"; }
  var user = null, opened = false;
  onAuthStateChanged(auth, function (u) { user = u; beat(opened ? "beat" : "open"); opened = true; });
  function beat(t, extra) {
    var go = function (tok) {
      var h = { "Content-Type": "application/json" }; if (tok) h.Authorization = "Bearer " + tok;
      var b = { sid: sid, did: did, t: t, page: location.pathname, title: (document.title || "").slice(0, 80) };
      if (extra) for (var k in extra) b[k] = extra[k];
      fetch(API + "/api/live/beat", { method: "POST", headers: h, body: JSON.stringify(b), keepalive: true }).catch(function () {});
    };
    if (user) user.getIdToken().then(go).catch(function () { go(null); }); else go(null);
  }
  setInterval(function () { if (!document.hidden) beat("beat"); }, 20000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) beat("beat"); });
  document.addEventListener("change", function (e) {
    var el = e.target; if (el && el.tagName === "INPUT" && (el.type === "email" || /email/i.test(el.id + el.name)) && /\S+@\S+\.\S+/.test(el.value)) beat("email", { email: el.value.trim().toLowerCase().slice(0, 80) });
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f || !f.querySelector) return; var el = f.querySelector('input[type="email"]');
    if (el && /\S+@\S+\.\S+/.test(el.value)) beat("email", { email: el.value.trim().toLowerCase().slice(0, 80) });
  }, true);
})();

// ---- bug detector: script errors, failed loads, server errors, very slow pages. Reports are small, capped and de-duplicated. ----
(function () {
  var sent = 0, seen = {}, leaving = false;
  addEventListener("pagehide", function () { leaving = true; });
  addEventListener("beforeunload", function () { leaving = true; });
  function report(kind, msg, extra) {
    try {
      msg = String(msg || "").slice(0, 300); if (!msg || sent >= 5 || leaving) return;
      var k = kind + msg; if (seen[k]) return; seen[k] = 1; sent++;
      var sid = ""; try { sid = sessionStorage.getItem("sb_sid") || ""; } catch (e) {}
      var did = ""; try { did = localStorage.getItem("sb_did") || ""; } catch (e) {}
      var body = { sid: sid, did: did, kind: kind, msg: msg, page: location.pathname, extra: String(extra || "").slice(0, 200) };
      var go = function (tok) { var h = { "Content-Type": "application/json" }; if (tok) h.Authorization = "Bearer " + tok; (window.__sbRawFetch || fetch)(API + "/api/live/bug", { method: "POST", headers: h, body: JSON.stringify(body), keepalive: true }).catch(function () {}); };
      var u = auth.currentUser; if (u) u.getIdToken().then(go).catch(function () { go(null); }); else go(null);
    } catch (e) {}
  }
  addEventListener("error", function (e) {
    if (e.target && e.target !== window && e.target.tagName) { var t = e.target; report("load failed", (t.tagName || "").toLowerCase() + " " + (t.src || t.href || ""), ""); return; }
    report("script error", e.message, (e.filename || "").split("/").pop() + ":" + e.lineno);
  }, true);
  addEventListener("unhandledrejection", function (e) { var r = e.reason; report("promise error", (r && (r.message || r)) || "rejected", ""); });
  var of = window.fetch; window.__sbRawFetch = of.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var p = of.apply(window, arguments);
    if (url.indexOf("/api/live/") >= 0) return p;
    return p.then(function (r) { if (r && r.status >= 500) report("server error", r.status + " " + url.replace(/^https?:\/\/[^/]+/, "").split("?")[0], ""); return r; },
      function (err) { if (!document.hidden && !leaving) report("network failed", url.replace(/^https?:\/\/[^/]+/, "").split("?")[0], err && err.message); throw err; });
  };
  addEventListener("load", function () { setTimeout(function () { try { var n = performance.getEntriesByType("navigation")[0]; if (n && n.loadEventEnd > 9000) report("slow page", Math.round(n.loadEventEnd / 1000) + " seconds to load", ""); } catch (e) {} }, 500); });
})();
