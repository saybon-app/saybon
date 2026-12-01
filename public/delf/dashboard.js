const API_BASE = "https://saybonapp-server.onrender.com";
import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

var LABEL = { a1:"A1", a2:"A2", b1:"B1", b2:"B2", c1:"C1", c2:"C2", prim:"DELF Prim", junior:"DELF Junior" };
var root = document.getElementById("dxRoot");
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function fmt(ms){ return ms ? new Date(ms).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}) : ""; }
function pc(x){ return Math.round((x || 0) * 100); }

function nameOf(user){
  if(user.displayName) return user.displayName;
  var e = user.email || "";
  var base = e.split("@")[0].replace(/[._\-+0-9]+/g, " ").trim();
  if(!base) return "Learner";
  return base.split(" ").map(function(w){ return w.charAt(0).toUpperCase() + w.slice(1); }).join(" ");
}

/* ---------- icons ---------- */
var ICON = {
  placement:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  skills:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h13"/></svg>',
  advice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
  progress:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
  mocks:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  chev:'<svg class="dx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

/* ---------- shared bits ---------- */
// marking that is still "pending" long after the test was never started (older tests): call it not marked
function effStatus(a, key){
  var s = a[key];
  if(s === "pending" && a.at && (Date.now() - a.at) > 4 * 60 * 1000) return "ungraded";
  return s;
}
function bar(name, pct, valText, note){
  return '<div><div class="dx-bar-top"><span>' + name + '</span><span><span class="dx-val">' + valText + '</span>' + (note ? ' &middot; ' + note : '') + '</span></div>' +
    '<div class="dx-track"><div class="dx-fill" data-w="' + (pct || 0) + '"></div></div></div>';
}
function animateBars(scope){
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    var fills = scope.querySelectorAll(".dx-fill");
    for(var j = 0; j < fills.length; j++){ fills[j].style.width = fills[j].getAttribute("data-w") + "%"; }
  }); });
}

// progress line chart: placement baseline, then each mock exam (diamond markers, no circles)
function diamond(cx, cy, r){ return '<path d="M' + cx + ' ' + (cy - r) + ' L' + (cx + r) + ' ' + cy + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - r) + ' ' + cy + ' Z" fill="#d9b36c"/>'; }
function chart(points){
  if(points.length < 2){
    return '<p class="dx-chart-empty">Your baseline is set. Take your first mock exam and your progress line starts here.</p>';
  }
  var W = 600, H = 210, L = 34, R = 34, T = 18, B = 34, iw = W - L - R, ih = H - T - B;
  var x = function(i){ return L + iw * i / (points.length - 1); };
  var y = function(v){ return T + ih * (1 - v / 100); };
  var grid = "";
  [0, 50, 100].forEach(function(g){
    grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="rgba(255,255,255,' + (g === 50 ? '.18' : '.06') + ')"' + (g === 50 ? ' stroke-dasharray="4 5"' : '') + '/>' +
      '<text x="' + (L - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + g + '</text>';
  });
  var line = points.map(function(p, i){ return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.v).toFixed(1); }).join(" ");
  var dots = points.map(function(p, i){
    return diamond(+x(i).toFixed(1), +y(p.v).toFixed(1), 5.5) +
      '<text class="dx-pt-l" x="' + x(i).toFixed(1) + '" y="' + (y(p.v) - 12).toFixed(1) + '" text-anchor="middle">' + Math.round(p.v) + '</text>' +
      '<text x="' + x(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(p.label) + '</text>';
  }).join("");
  return '<svg class="dx-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Your scores over time">' + grid +
    '<path d="' + line + '" fill="none" stroke="#d9b36c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' + dots + '</svg>' +
    '<p class="dx-chart-empty" style="margin-top:8px">The dashed line is the DELF pass mark, 50 out of 100.</p>';
}
function sparkline(points){
  if(points.length < 2) return "";
  var W = 200, H = 34, p = 3;
  var d = points.map(function(pt, i){
    return (i ? "L" : "M") + (p + (W - 2 * p) * i / (points.length - 1)).toFixed(1) + " " + (H - p - (H - 2 * p) * Math.max(0, Math.min(100, pt.v)) / 100).toFixed(1);
  }).join(" ");
  return '<svg class="dx-spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#d9b36c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}

/* ---------- state -> model ---------- */
function model(st){
  var has = !!(st.attempts && st.attempts.length);
  var m = { st: st, has: has };
  if(!has) return m;
  var show = st.attempts.filter(function(a){ return a.level === st.highestCleared; })[0] || st.attempts[0];
  m.show = show;
  m.placed = st.highestCleared ? LABEL[st.highestCleared] : "A1";
  m.pct = pc(show.pct);
  m.lp = show.listening && show.listening.total ? Math.round(show.listening.correct / show.listening.total * 100) : null;
  m.rp = show.reading && show.reading.total ? Math.round(show.reading.correct / show.reading.total * 100) : null;
  m.ws = effStatus(show, "writing"); m.ss = effStatus(show, "speaking");
  m.pts = [{ v: m.pct, label: "Placement", kind: "base" }];
  return m;
}

/* ---------- hero (primary action) ---------- */
function hero(m){
  var st = m.st;
  var badge = '<div class="dx-badge"><b>' + (m.has ? esc(m.placed) : "-") + '</b><span>' + (m.has ? "Placed" : "Level") + '</span></div>';
  if(st.state === "enrolled"){
    return '<div class="dx-hero">' + badge + '<div class="dx-hero-txt"><h2>Continue your preparation</h2><p>' +
      (st.mocks && st.mocks.length ? "Your next mock exam is ready when you are." : "Your first mock exam is waiting. Take it when you feel ready.") +
      '</p></div><button class="dx-btn" onclick="location.href=\'/delf/tout-public/\'">Continue</button></div>';
  }
  if(!m.has){
    return '<div class="dx-hero">' + badge + '<div class="dx-hero-txt"><h2>Start with your placement</h2><p>About ten minutes. You will see your level and your scores right here.</p></div>' +
      '<button class="dx-btn" onclick="location.href=\'/delf/placement.html\'">Start Your Placement</button></div>';
  }
  return '<div class="dx-hero">' + badge + '<div class="dx-hero-txt"><h2>Begin your preparation</h2><p>You placed at ' + esc(m.placed) + '. Next stop: DELF ' + esc(LABEL[st.targetExam] || "") +
    '. Forty structured lessons and ten full mock exams, all tracked here. <span id="dxPrice"></span></p></div>' +
    '<button class="dx-btn" onclick="location.href=\'/delf/payment.html?exam=' + encodeURIComponent(st.targetExam) + '\'">Begin Your Preparation</button></div>';
}

/* ---------- tiles: short summary on the dashboard, full detail in the sheet ---------- */
function tile(key, label, big, sub, visual){
  return '<button class="dx-tile" data-open="' + key + '" aria-haspopup="dialog">' +
    '<div class="dx-tile-top"><span class="dx-ico">' + ICON[key] + '</span>' + ICON.chev + '</div>' +
    '<div class="dx-label">' + label + '</div><div class="dx-big">' + big + '</div>' +
    (sub ? '<div class="dx-sub">' + sub + '</div>' : '') +
    '<div class="dx-tile-foot">' + (visual || '<span class="dx-more">View details</span>') + '</div></button>';
}
function miniBars(vals){
  return '<div class="dx-mini">' + vals.map(function(v){ return '<i style="--w:' + (v || 0) + '%"></i>'; }).join("") + '</div>';
}
function pips(st){
  var list = (st.mocks || []).slice().reverse(), h = "";
  for(var i = 0; i < 10; i++){
    var m = list[i];
    h += '<i class="' + (m ? (Math.round(m.total || 0) >= 50 ? 'pass' : 'on') : '') + '"></i>';
  }
  return '<div class="dx-pips">' + h + '</div>';
}

function tiles(m){
  var st = m.st, out = "";
  // placement
  out += m.has ? tile("placement", "Placement", esc(m.placed) + '<small>' + m.pct + '%</small>', st.highestCleared ? "Cleared " + esc(m.placed) + " on " + esc(fmt(m.show.at)) : "Starting at A1")
               : tile("placement", "Placement", "Not yet", "About ten minutes to take");
  // skills
  if(m.has){
    var wv = m.show.writingScore != null && m.ws === "graded" ? m.show.writingScore : 0;
    var sv = m.show.speakingScore != null && m.ss === "graded" ? m.show.speakingScore : 0;
    out += tile("skills", "Skill by skill", "4 skills", "Listening, reading, writing, speaking", miniBars([m.lp, m.rp, wv, sv]));
  } else out += tile("skills", "Skill by skill", "4 skills", "Appear after your placement");
  // advice
  if(m.has && st.advice){
    var a = st.advice;
    out += tile("advice", "Recommendation", a.foundations ? "Foundations" : "DELF " + esc(LABEL[a.recommended] || String(a.recommended).toUpperCase()), a.foundations ? "Build your base first" : "Your suggested target");
  } else out += tile("advice", "Recommendation", "Pending", "Appears after your placement");
  // progress
  var pts = progressPoints(m);
  out += tile("progress", "Your progress", pts.length ? pts.length + (pts.length === 1 ? " score" : " scores") : "No scores", pts.length > 1 ? "Placement and mock exams" : "Starts at your baseline", sparkline(pts));
  // mocks
  var done = Math.min((st.mocks || []).length, 10);
  out += tile("mocks", "Mock exams", done + '<small>of 10</small>', done ? "Scored like the real DELF" : "Ten full mock exams", pips(st));
  return '<div class="dx-tiles">' + out + '</div>';
}

function progressPoints(m){
  var pts = [];
  if(m.has) pts.push({ v: m.pct, label: "Placement", kind: "base" });
  (m.st.mocks || []).slice().reverse().forEach(function(mk, i){ pts.push({ v: Math.round(mk.total || 0), label: "Mock " + (i + 1), kind: "mock" }); });
  return pts;
}

/* ---------- detail sheets (all of the original information lives here) ---------- */
function detailPlacement(m){
  var st = m.st;
  if(!m.has) return '<p class="dx-empty">No placement result yet. It takes about ten minutes, and your level and scores will appear here.</p>' +
    '<button class="dx-btn" onclick="location.href=\'/delf/placement.html\'">Start Your Placement</button>';
  var title = st.highestCleared ? "You are placed at " + m.placed : "You are starting at A1";
  var sub = st.highestCleared ? "You cleared " + m.placed + " with " + m.pct + "%. This is your baseline, and every mock exam score lands beside it." :
    "No level cleared yet, which is a perfectly good place to begin.";
  return '<div class="dx-sec"><div class="dx-lead">' + esc(title) + '</div><p class="dx-p">' + esc(sub) + '</p><div class="dx-date">' + esc(fmt(m.show.at)) + '</div>' +
    '<div class="dx-facts"><div class="dx-fact"><b>' + esc(m.placed) + '</b><span>Your level</span></div><div class="dx-fact"><b>' + m.pct + '%</b><span>Placement score</span></div></div></div>';
}

function detailSkills(m){
  if(!m.has) return '<p class="dx-empty">Your listening, reading, writing and speaking scores will show here after your placement.</p>';
  var show = m.show;
  function open(status, score, name){
    if(status === "graded" && score != null) return bar(name, score, score + "%", "marked");
    var note = status === "pending" ? "marking now" : status === "no_speech" ? "no speech heard" : status === "ungraded" ? "not marked" : "not tried";
    return bar(name, 0, "-", note);
  }
  var h = '<div class="dx-bars">' + bar("Listening", m.lp, m.lp == null ? "-" : m.lp + "%", "") + bar("Reading", m.rp, m.rp == null ? "-" : m.rp + "%", "") +
    open(m.ws, show.writingScore, "Writing") + open(m.ss, show.speakingScore, "Speaking") + '</div>';
  var focus = (m.lp != null && m.rp != null && m.lp !== m.rp) ? "<b>First focus:</b> " + (m.lp < m.rp ? "listening" : "reading") + " is your lowest score, so it will lift your overall result fastest." :
    "<b>First focus:</b> your listening and reading are level, so mix both in your first mock exam.";
  h += '<p class="dx-note">' + focus + '</p>';
  if(show.writingFeedback) h += '<p class="dx-fbk"><b>Writing:</b> ' + esc(show.writingFeedback) + '</p>';
  if(show.speakingFeedback) h += '<p class="dx-fbk"><b>Speaking:</b> ' + esc(show.speakingFeedback) + '</p>';
  return h;
}

function detailAdvice(m){
  var a = m.st.advice;
  if(!a || !m.has) return '<p class="dx-empty">Your recommendation appears after your placement.</p>';
  var rec = LABEL[a.recommended] || String(a.recommended).toUpperCase();
  if(a.foundations){
    return '<p class="dx-p">To prepare for even A1, you need a certain level of French already. From your placement result, we do not think you are there yet, and we want to be honest with you about that.</p>' +
      '<p class="dx-p">We strongly recommend our <b>Foundations</b> track first: basic sentences, the present tense and a little past tense, built like the mock exams but gentler. When you finish it, retake the placement test, and if you have reached the level, you move on to A1.</p>' +
      '<p class="dx-p">You are free to continue to a higher level anyway, but it will be very hard, and it will not be the best use of your time.</p>' +
      '<button class="dx-btn" onclick="location.href=\'/delf/journey.html?l=f0\'">Open Foundations</button>';
  }
  return '<p class="dx-p">We recommend preparing for <b>DELF ' + esc(rec) + '</b>. You are free to choose a higher level. It will need more study and more time, and how quickly you get there depends on how regularly you work.</p>';
}

function detailProgress(m){
  return chart(progressPoints(m));
}

function detailMocks(m){
  var list = (m.st.mocks || []).slice().reverse();
  var done = Math.min(list.length, 10), cells = "";
  for(var i = 0; i < 10; i++){
    var mk = list[i];
    if(mk){ var t = Math.round(mk.total || 0); cells += '<div class="dx-mock dx-done' + (t >= 50 ? ' dx-pass' : '') + '"><b>' + t + '</b><span>Mock ' + (i + 1) + '</span></div>'; }
    else cells += '<div class="dx-mock"><b>-</b><span>Mock ' + (i + 1) + '</span></div>';
  }
  var msg = done ? "You have completed <b>" + done + " of 10</b> mock exams, scored the way the real DELF is scored." : "Ten full mock exams, scored the way the real DELF is scored. Your results will appear here one by one.";
  return '<p class="dx-p" style="margin-bottom:18px">' + msg + '</p><div class="dx-mocks">' + cells + '</div>';
}

var DETAIL = {
  placement: { title: "Your placement",   html: detailPlacement },
  skills:    { title: "Skill by skill",   html: detailSkills },
  advice:    { title: "What we recommend", html: detailAdvice },
  progress:  { title: "Your progress",    html: detailProgress },
  mocks:     { title: "Mock exams",       html: detailMocks }
};

/* ---------- sheet (created once, outside the re-painted root) ---------- */
var veil = document.createElement("div"); veil.className = "dx-veil";
var sheet = document.createElement("aside"); sheet.className = "dx-sheet";
sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-labelledby", "dxSheetTitle");
sheet.innerHTML = '<div class="dx-sheet-head"><h3 id="dxSheetTitle"></h3><button class="dx-close" aria-label="Close">' + ICON.x + '</button></div><div class="dx-sheet-body" id="dxSheetBody"></div>';
document.body.appendChild(veil); document.body.appendChild(sheet);
var sheetTitle = sheet.querySelector("#dxSheetTitle"), sheetBody = sheet.querySelector("#dxSheetBody"), closeBtn = sheet.querySelector(".dx-close");
var openKey = null, lastFocus = null, lastModel = null;

function fillSheet(key){
  var d = DETAIL[key];
  sheetTitle.textContent = d.title;
  sheetBody.innerHTML = d.html(lastModel);
  animateBars(sheetBody);
  // price line inside the hero is separate; nothing else to wire here
}
function openSheet(key){
  if(!lastModel || !DETAIL[key]) return;
  lastFocus = document.activeElement;
  openKey = key; fillSheet(key);
  sheetBody.scrollTop = 0;
  document.body.classList.add("dx-open", "dx-lock");
  setTimeout(function(){ closeBtn.focus(); }, 60);
}
function closeSheet(){
  if(!openKey) return;
  openKey = null;
  document.body.classList.remove("dx-open", "dx-lock");
  if(lastFocus && lastFocus.focus) { try{ lastFocus.focus(); }catch(e){} }
}
veil.addEventListener("click", closeSheet);
closeBtn.addEventListener("click", closeSheet);
document.addEventListener("keydown", function(e){
  if(e.key === "Escape") closeSheet();
  if(e.key === "Tab" && openKey){
    var f = sheet.querySelectorAll("button, [href]");
    if(!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
});
root.addEventListener("click", function(e){
  var t = e.target.closest ? e.target.closest("[data-open]") : null;
  if(t) openSheet(t.getAttribute("data-open"));
});

/* ---------- paint ---------- */
function profile(user){
  return '<div class="dx-head"><div class="dx-eyebrow">DELF Dashboard</div><div class="dx-name">' + esc(nameOf(user)) + '</div><div class="dx-email">' + esc(user.email || "") + '</div></div>';
}

var pollsLeft = 8;
function hasPending(st){ return (st.attempts || []).slice(0, 2).some(function(a){ return effStatus(a, "writing") === "pending" || effStatus(a, "speaking") === "pending"; }); }

function paint(user, st){
  try{ if(st && (st.state !== "new" || (st.attempts && st.attempts.length))){ localStorage.setItem("saybon_delf_returning","1"); } }catch(e){}
  if(st.state === "new" && (!st.attempts || !st.attempts.length)){ location.replace("/delf/?landing=1"); return; }
  var m = model(st);
  lastModel = m;
  root.innerHTML = profile(user) + hero(m) + tiles(m);
  if(openKey){ fillSheet(openKey); }   // keep an open panel live while marking finishes
  if(hasPending(st) && pollsLeft-- > 0){ setTimeout(function(){ refresh(user); }, 8000); }
  if(st.state !== "enrolled" && m.has && st.targetExam){
    fetch(API_BASE + "/api/delf/prices").then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ var it = d && (d.items || []).filter(function(i){ return i.exam === st.targetExam; })[0];
      var el = document.getElementById("dxPrice"); if(el && it) el.textContent = "One payment of $" + it.usd + (it.ghs ? " (about GH₵" + it.ghs + ")" : "") + ".";
    }).catch(function(){});
  }
}

function anonPrompt(){
  root.innerHTML = '<div class="dx-card"><div class="dx-label">DELF Dashboard</div><p class="dx-empty">You are not logged in to your SayBon account on this device, so we cannot show your results. Log in and your dashboard will be waiting.</p><br><button class="dx-btn" id="dxRelog">Log In</button></div>';
  document.getElementById("dxRelog").onclick = function(){ signOut(auth).catch(function(){}).then(function(){ location.href = "/auth/login.html"; }); };
}
function loginPrompt(){
  root.innerHTML = '<div class="dx-card"><div class="dx-label">DELF Dashboard</div><p class="dx-empty">Log in and your DELF dashboard will be waiting for you here.</p><br><button class="dx-btn" onclick="location.href=\'/auth/login.html\'">Log In</button></div>';
}
function warming(code){
  root.innerHTML = '<div class="dx-card"><div class="dx-label">DELF Dashboard</div><p class="dx-empty">We are warming things up. Give it a moment and refresh, and your results will be right here.' + (code ? ' <small>(Error: ' + esc(code) + ')</small>' : '') + '</p></div>';
}

// the server may be waking up (free hosting), so try a few times before giving up
function getState(token, tries){
  return fetch(API_BASE + "/api/delf/state", { headers: { Authorization: "Bearer " + token } }).then(function(r){
    if(r.ok) return r.json();
    if(tries > 1 && (r.status >= 500 || r.status === 404 || r.status === 429)){
      return new Promise(function(res){ setTimeout(res, 6000); }).then(function(){ return getState(token, tries - 1); });
    }
    var e = new Error(String(r.status)); e.code = r.status; throw e;
  }, function(err){
    if(tries > 1) return new Promise(function(res){ setTimeout(res, 6000); }).then(function(){ return getState(token, tries - 1); });
    throw err;
  });
}

function refresh(user){
  return user.getIdToken().then(function(t){ return getState(t, 9); }).then(function(st){
    st.attempts = st.attempts || []; st.mocks = st.mocks || [];
    paint(user, st);
  });
}

onAuthStateChanged(auth, function(user){
  if(!user){ loginPrompt(); return; }
  if(user.isAnonymous && !user.email){ anonPrompt(); return; }
  refresh(user).catch(function(err){
    console.error("DELF state:", err);
    warming(err && err.code);
  });
});
