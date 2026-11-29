// Every lesson / level page in /schools/ imports this.
//   SayBon staff           -> always in, every level.
//   School student         -> in while the school's term is active; their own level and the ones below it (the next levels need Premium).
//   School administrator   -> sent to their own management page (they manage, they do not take lessons).
//   Anyone else            -> back to the key gate.
// Free: lessons 1 to 10 of the starting level. Paying unlocks the rest of it (25 lessons), then each further level.
// The levels a package includes are checked here for the pages, and on the server for the data (progress, keys, students).
import "/js/usage-track.js";
import { whoAmI, api } from "/schools/schools-session.js";
import { schoolAccess } from "/schools/schools-access.js";

document.documentElement.style.visibility = "hidden";

// The dashboard icon on every lesson page: a school learner or administrator has no SayBon app account, so it must take them to their own page, not to the app's login.
function fixDash(kind) {
  var target = kind === "student" ? "/schools/home.html" : kind === "school_admin" ? "/schools/admin.html" : null;
  if (!target) return;
  var run = function () { document.querySelectorAll(".lp-corner-dash,.corner.d,.corner.dash,#toApp").forEach(function (el) { el.onclick = function (e) { if (e) e.preventDefault(); location.href = target; }; if (el.tagName === "A") el.setAttribute("href", target); }); };
  run(); document.addEventListener("DOMContentLoaded", run);
}
export const schoolsReady = whoAmI().then(async function(w){
  fixDash(w.kind);
  var level = (location.pathname.match(/^\/schools\/(a0|a1|a2|b1|b2)\//) || [])[1] || null;
  var lessonNo = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "0", 10);
  if (w.kind === "saybon") { document.documentElement.style.visibility = "visible"; return { user: w.user, admin: true, role: "saybon", level: level }; }
  if (w.kind === "student") {
    var s = w.me.school;
    if (s.status !== "active") { location.replace("/schools/home.html?locked=" + s.status); return new Promise(function(){}); }
    var acc = w.me.access || { start: w.me.level || "a0", unlocked: [] };
    if (lessonNo > 0 && level && !(acc.unlocked.indexOf(level) >= 0 || (level === acc.start && lessonNo <= 10))) { location.replace("/schools/home.html?locked=lesson"); return new Promise(function(){}); }
    document.documentElement.style.visibility = "visible";
    return { user: w.user, admin: false, role: "student", name: w.me.name, school: s, level: level, myLevel: w.me.level || "a0", access: acc };
  }
  if (w.kind === "school_admin") {
    // A school administrator may preview any lesson their school has open (nothing is saved); anything else goes back to their page.
    if (level && lessonNo > 0) {
      try {
        var d = await api("/api/schools/students"), a = schoolAccess(d.students)[level];
        if (a && a.built && lessonNo <= a.open) {
          document.documentElement.style.visibility = "visible";
          var pill = document.createElement("div");
          pill.textContent = "Preview \u00b7 nothing is saved";
          pill.style.cssText = "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:60;padding:6px 16px;border-radius:999px;background:rgba(10,30,24,.78);color:#e8f6ee;font:600 12.5px Manrope,sans-serif;letter-spacing:.04em;border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(8px)";
          document.addEventListener("DOMContentLoaded", function(){ document.body.appendChild(pill); });
          if (document.body) document.body.appendChild(pill);
          return { user: w.user, admin: false, role: "school_admin", preview: true, level: level };
        }
      } catch (e) {}
    }
    location.replace("/schools/admin.html"); return new Promise(function(){});
  }
  location.replace("/schools/");
  return new Promise(function(){});
});
