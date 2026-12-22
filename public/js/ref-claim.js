/* Personal referral links. Keeps ?ref=CODE from a shared link, and once the new person is signed in, tells SayBon who invited them.
   Also remembers the signed-in person's own link so the Share button can use it. */
(function () {
  try { var m = location.search.match(/[?&]ref=([a-f0-9]{10})\b/i); if (m) localStorage.setItem("sb_ref", m[1].toLowerCase()); } catch (e) { }
})();
import("/js/firebase-core.js").then(function (core) {
  var FN = "https://us-central1-saybon-3e3c2.cloudfunctions.net/";
  var done = false;
  core.onAuthStateChanged(core.auth, function (u) {
    if (!u || done) return; done = true;
    u.getIdToken().then(function (tok) {
      var post = function (n, b) { return fetch(FN + n, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: JSON.stringify(b || {}) }).then(function (r) { return r.json().then(function (j) { j.__s = r.status; return j; }); }); };
      var ref = ""; try { ref = localStorage.getItem("sb_ref") || ""; } catch (e) { }
      var go = ref ? post("refClaim", { ref: ref }).then(function (j) { if (j.ok || (j.__s >= 400 && j.__s < 500)) { try { localStorage.removeItem("sb_ref"); } catch (e) { } } }).catch(function () { }) : Promise.resolve();
      go.then(function () { return post("refMine"); }).then(function (j) { if (j && j.link) { try { localStorage.setItem("sb_mylink", j.link); } catch (e) { } window.__sbMyLink = j.link; } }).catch(function () { });
    }).catch(function () { });
  });
}).catch(function () { });
