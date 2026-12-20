/* SayBon: "Reset all lessons" button. Appears ONLY when signed in as saybon.fr@gmail.com.
   Clears the lesson progress, resume points and scores saved on this device, so every lesson starts from scratch. */
import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
var OWNER = "saybon.fr@gmail.com";
var KEEP = /(upgrade|paid|payment|admin_unlocked|sb_auth|sb_uid|sb_bg)/i;
var MINE = /^(ps[A-Za-z0-9]*:|saybon_[A-Za-z0-9]+_lesson|lessonbed_t|.*lesson.*(complete|progress|resume|score|done))/i;
function wipe(store) { var n = 0; try { Object.keys(store).forEach(function (k) { if (MINE.test(k) && !KEEP.test(k)) { store.removeItem(k); n++; } }); } catch (e) { } return n; }
function addButton() {
  if (document.getElementById("sbResetAll")) return;
  var onLesson = /\/lesson[-_]?\d*\.html/i.test(location.pathname);
  var b = document.createElement("button"); b.id = "sbResetAll"; b.type = "button"; b.textContent = onLesson ? "Reset and start afresh" : "Reset all lessons";
  b.style.cssText = (onLesson ? "position:fixed;left:50%;top:12px;transform:translateX(-50%);" : "position:fixed;left:14px;bottom:14px;") + "z-index:9998;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(14,18,28,.55);color:rgba(255,255,255,.8);font:600 .74rem/1 Nunito,Poppins,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)";
  b.onclick = function () {
    if (!confirm("Reset all lessons on this device so everything starts from scratch?")) return;
    var n = wipe(localStorage) + wipe(sessionStorage);
    b.textContent = "Done (" + n + " cleared)"; setTimeout(function () { location.reload(); }, 700);
  };
  document.body.appendChild(b);
}
onAuthStateChanged(auth, function (u) { if (u && String(u.email || "").toLowerCase() === OWNER) addButton(); });
