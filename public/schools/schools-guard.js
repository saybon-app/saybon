// Every lesson / level page in /schools/ imports this.
//   SayBon staff           -> always in, every level.
//   School student         -> in while the school's term is active; their own level and the ones below it (the next levels need Premium).
//   School administrator   -> sent to their own management page (they manage, they do not take lessons).
//   Anyone else            -> back to the key gate.
// Free: lessons 1 to 10 of the starting level. Paying unlocks the rest of it (25 lessons), then each further level.
// The levels a package includes are checked here for the pages, and on the server for the data (progress, keys, students).
import "/js/usage-track.js";
import { whoAmI } from "/schools/schools-session.js";

document.documentElement.style.visibility = "hidden";

export const schoolsReady = whoAmI().then(function(w){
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
  if (w.kind === "school_admin") { location.replace("/schools/admin.html"); return new Promise(function(){}); }
  location.replace("/schools/");
  return new Promise(function(){});
});
