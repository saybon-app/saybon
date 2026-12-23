import { SCHOOLS_API } from "/schools/schools-config.js";
import "/schools/bridge.js";
import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
/* French for Schools reading lesson, rebuilt (Dec 2026). The same standard teacher card as every other lesson: the topic at the top,
   the teacher speaking (no transcript), then one phrase at a time with a timer. The microphone opens by itself, the standard wave
   shows while the child reads, and what needs fixing is pointed out on the screen (never with audio). No meanings, no names. */
var API = "https://saybonapp-server.onrender.com", AU = "/assets/audio/lp/", AW = "/assets/audio/writing/";
var LESSON = window.__LS_KEY || parseInt((location.pathname.match(/lesson(\d+)\.html/) || [null, "13"])[1]);
var DATA = {
  13: [["Bonjour ! Ça va ?", "Hello! How are you?"], ["Ça va bien. Et toi ?", "I'm fine. And you?"], ["Je suis content. Merci, maman !", "I'm happy. Thank you, mom!"], ["De rien. Au revoir !", "You're welcome. Goodbye!"]],
  19: [["Bonjour ! Je m'appelle Sam. Et toi ?", "Hello! My name is Sam. And you?"], ["Enchanté, Sam ! La banane, s'il te plaît.", "Nice to meet you, Sam! The banana, please."], ["Oui ! Un, deux, trois ! Merci !", "Yes! One, two, three! Thank you!"], ["De rien ! La vache, le cheval ! Au revoir !", "You're welcome! The cow, the horse! Goodbye!"]],
  25: [["Bonjour ! Il fait chaud. Je danse !", "Hello! It is hot. I dance!"], ["Je saute ! Je chante ! Je suis content !", "I jump! I sing! I'm happy!"], ["J'ai sommeil. Merci, maman !", "I'm sleepy. Thank you, mom!"], ["Bonne nuit ! À demain !", "Good night! See you tomorrow!"]]
};
var LINES = window.__LS_LINES || DATA[LESSON] || DATA[13], ALLFR = LINES.map(function (l) { return l[0]; }).join(" ");
var PASS = 45, uid = null; onAuthStateChanged(auth, function (u) { uid = u ? u.uid : null; });
var root = document.getElementById("lsRoot");

var st = document.createElement("style");
st.textContent = `
.rl{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:64px 0 18px;box-sizing:border-box;position:relative;z-index:2}
.rl .pc-b{height:auto;min-height:300px}.rl .pc-pn{position:relative;inset:auto;min-height:300px;padding-top:6px}
.rl .pc-wv{visibility:hidden}.rl .pc.is-rec .pc-wv{visibility:visible}
.rl .pc-ph{min-height:3.6rem;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 .32em;font-size:clamp(1.3rem,4.6vw,1.9rem)}
.rl .w{position:relative;display:inline-block;transition:color .3s}
.rl .w.bad{color:#ffb4a2;text-decoration:underline wavy rgba(255,150,130,.95);text-underline-offset:7px}
.rl .w.bad:after{content:"\\25B2";position:absolute;left:50%;top:100%;transform:translateX(-50%);font:700 .55rem/1 Manrope,sans-serif;color:#ffb4a2;margin-top:6px;animation:rlPt 1s ease-in-out infinite}
@keyframes rlPt{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-4px)}}
.rl .pc-ph.ok{color:#9ff0b8}
.rl .rl-tm{width:min(78%,300px);height:7px;border-radius:7px;background:rgba(255,255,255,.2);overflow:hidden;margin:4px 0 2px}
.rl .rl-tm i{display:block;height:100%;width:100%;border-radius:7px;background:linear-gradient(90deg,#ffe29a,#ffb85c);transform-origin:left}
.rl .rl-tm.low i{background:linear-gradient(90deg,#ffb4a2,#ff7a5c)}
.rl .pc-mic{cursor:default}.rl .pc-mic.rec{animation:pcBeat 1.6s ease-in-out infinite}
.rl .rl-act{min-height:44px;display:flex;gap:12px;justify-content:center;align-items:center;margin-top:4px}
.rl .stars{font-size:2.2rem;letter-spacing:6px;color:#ffd666}.rl .stars .off{opacity:.25}
.rl .pc-lnk{background:none;border:0;color:rgba(255,236,200,.8);font:600 .78rem Manrope,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:6px 10px;text-decoration:underline}
`;
document.head.appendChild(st);
/* the same painted kids' background as the other Les Petits lessons */
(function () {
  document.body.classList.add("ps-wait"); function go() { document.body.classList.remove("ps-wait"); }
  try {
    function css(h) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = h; document.head.appendChild(l); }
    css("/levels/scene-paris/scene-paris.css?v=48"); css("/levels/scene-petits/scene-petits.css?v=3");
    function js(src, cb) { var s = document.createElement("script"); s.src = src; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
    js("/levels/scene-petits/scene-petits.js?v=4", function () { js("/levels/scene-paris/scene-paris.js?v=48", function () { try { document.body.classList.add("ps-on"); window.__psScene = (window.PetitsScene ? PetitsScene.mount({ lesson: LESSON }) : (window.ParisScene ? ParisScene.mount({ mic: false, overlay: true, theme: 0, start: 0 }) : null)); } catch (e) {} go(); }); });
  } catch (e) { go(); }
  setTimeout(go, 6000);
})();
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function sceneDo(m) { try { var sc = window.__psScene; if (sc && sc[m]) sc[m](); } catch (e) {} }
function musicOff() { try { if (window.pauseAppBgMusicForRecording) window.pauseAppBgMusicForRecording(); } catch (e) {} }
function musicOn() { try { if (window.resumeAppBgMusicAfterRecording) window.resumeAppBgMusicAfterRecording(); } catch (e) {} }
function getStream() { if (stream && stream.active) return Promise.resolve(stream); return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (s) { stream = s; return s; }); }
function stopStream() { try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} stream = null; }
/* ---- grading (very kind): mean of the per-word scores the speech service measured ---- */
function decode16(blob) { return blob.arrayBuffer().then(function (ab) { var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); return new Promise(function (res, rej) { ac.decodeAudioData(ab, res, rej); }).then(function (buf) { try { ac.close(); } catch (e) {} var len = Math.max(1, Math.ceil(buf.duration * 16000)), oc = new OfflineAudioContext(1, len, 16000), src = oc.createBufferSource(); src.buffer = buf; src.connect(oc.destination); src.start(); return oc.startRendering(); }); }).then(function (o) { return o.getChannelData(0); }); }
function pcmToWav(d) { var n = d.length, pk = 0, i; for (i = 0; i < n; i++) { var a = Math.abs(d[i]); if (a > pk) pk = a; } var gain = (pk > 0.005 && pk < 0.7) ? 0.85 / pk : 1; var bf = new ArrayBuffer(44 + n * 2), v = new DataView(bf); function w(o, t) { for (var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); } w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true); for (i = 0; i < n; i++) { var x = Math.max(-1, Math.min(1, d[i] * gain)); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7FFF, true); } var wb = new Blob([bf], { type: "audio/wav" }); wb.pk = pk; return wb; }
function acc(x) { return typeof x.AccuracyScore === "number" ? x.AccuracyScore : (x.PronunciationAssessment && typeof x.PronunciationAssessment.AccuracyScore === "number" ? x.PronunciationAssessment.AccuracyScore : (typeof x.accuracyScore === "number" ? x.accuracyScore : 0)); }
function errOf(x) { return x.ErrorType || (x.PronunciationAssessment && x.PronunciationAssessment.ErrorType) || x.errorType || ""; }
function pickScore(d) { var keys = ["finalScore", "score", "AccuracyScore", "accuracyScore", "pronunciationScore", "overallScore", "overall"]; for (var i = 0; i < keys.length; i++) { var v = d && d[keys[i]]; if (typeof v === "number" && isFinite(v)) return v; } return null; }
/* -> {quiet} | {err} | {mean, words:[score per reference word] or null} */
function grade(blob, ref) {
  return decode16(blob).then(pcmToWav).then(function (wb) {
    if (wb.pk < 0.012) return { quiet: true };
    return fetch(API + "/api/assessPronunciation?referenceText=" + encodeURIComponent(ref), { method: "POST", body: wb }).then(function (r) { return r.json(); }).then(function (j) {
      var rw = ref.split(/\s+/).filter(Boolean), raw = j && (j.detail || (j._debugRawAzureResponse && j._debugRawAzureResponse.NBest && j._debugRawAzureResponse.NBest[0] && j._debugRawAzureResponse.NBest[0].Words)),
        items = (raw || j.wordFeedback || j.words || []).filter(function (x) { return x && errOf(x) !== "Insertion"; }), words = null, mean;
      if (items.length && items.length === rw.length) { words = items.map(function (x) { return errOf(x) === "Omission" ? 0 : acc(x); }); mean = words.reduce(function (a, b) { return a + b; }, 0) / words.length; }
      else { mean = pickScore(j); if (mean === null) mean = items.length ? items.reduce(function (a, x) { return a + acc(x); }, 0) / items.length : 0; }
      if (mean < 8) return { quiet: true };
      return { mean: mean, words: words };
    });
  }).catch(function () { return { err: true }; });
}

/* ---- small helpers ---- */
var MIC = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="10.5" y="2.5" width="11" height="17" rx="5.5" fill="currentColor" stroke="none"/><path d="M11.6 7.2h8.8M11 10.4h10M11 13.6h10M11.6 16.6h8.8" stroke="rgba(40,14,0,.55)" stroke-width="1.15"/><path d="M6.6 14v1.2a9.4 9.4 0 0 0 18.8 0V14"/><path d="M16 24.6v3.4M11.2 28.4h9.6"/></svg>';
var ui = {}, stream = null, bars = [], level = 0;
for (var q0 = 0; q0 < 56; q0++) bars.push(0);
var TAG = (window.__LS_TAG || ("French for Schools \u00b7 Lesson " + LESSON)).toUpperCase();
function card(inner) { root.innerHTML = '<div class="rl"><div class="pc"><div class="pc-h"><div class="pc-lv">' + esc(TAG) + '</div><h2 class="pc-t">Reading</h2><i class="pc-ln"></i></div><div class="pc-b">' + inner + '</div></div></div>'; ui.card = root.querySelector(".pc"); ui.b = root.querySelector(".pc-b"); }
function words(txt, weak) { return txt.split(/\s+/).filter(Boolean).map(function (w, k) { return '<span class="w' + (weak && weak[k] ? " bad" : "") + '">' + esc(w) + "</span>"; }).join(" "); }
/* ---- the standard intro: the teacher speaks, nothing is written out ---- */
function intro() {
  return new Promise(function (resolve) {
    card('<div class="pc-pn"><button type="button" class="pc-teach" aria-label="Teacher">' + MIC + '</button><div class="pc-st" id="rlS"></div><div class="rl-act"><button type="button" class="pc-go" id="rlGo">Start <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>');
    var btn = root.querySelector(".pc-teach"), stt = root.querySelector("#rlS"), media = new Audio(), done = false;
    function end() { if (done) return; done = true; try { media.pause(); } catch (e) {} btn.classList.remove("on"); sceneDo("calm"); musicOn(); resolve(); }
    root.querySelector("#rlGo").onclick = end;
    media.preload = "auto"; media.src = AW + "R_sch_intro.mp3?v=1";
    media.addEventListener("play", function () { stt.textContent = ""; btn.classList.add("on"); sceneDo("listen"); musicOff(); });
    media.addEventListener("pause", function () { if (!media.ended) btn.classList.remove("on"); });
    media.addEventListener("ended", function () { btn.classList.remove("on"); sceneDo("calm"); musicOn(); }); media.addEventListener("error", function () { btn.classList.remove("on"); });
    var pp = media.play(); if (pp && pp.catch) pp.catch(function () { stt.textContent = "Tap to listen"; });
    btn.onclick = function () { if (media.paused) { var q = media.play(); if (q && q.catch) q.catch(function () {}); } else media.pause(); };
  });
}
/* ---- one phrase at a time ---- */
function practicePanel(i) {
  var dots = LINES.map(function (l, k) { return "<i" + (k < i ? ' class="done"' : (k === i ? ' class="cur"' : "")) + "></i>"; }).join("");
  ui.b.innerHTML = '<div class="pc-pn"><div class="pc-dots">' + dots + '</div><div class="pc-ph" id="rlP"></div><div class="rl-tm" id="rlT"><i></i></div><button type="button" class="pc-mic" disabled aria-label="Microphone">' + MIC + '</button><canvas class="pc-wv" width="560" height="88"></canvas><div class="pc-st" id="rlS"></div><div class="rl-act" id="rlA"></div></div>';
  ui.ph = ui.b.querySelector("#rlP"); ui.tm = ui.b.querySelector("#rlT"); ui.mic = ui.b.querySelector(".pc-mic"); ui.cv = ui.b.querySelector(".pc-wv"); ui.stt = ui.b.querySelector("#rlS"); ui.act = ui.b.querySelector("#rlA"); ui.g = ui.cv.getContext("2d");
}
function drawWave() {
  if (!ui.g || !ui.cv.isConnected) return; var g = ui.g; bars.push(level); bars.shift(); g.clearRect(0, 0, 560, 88);
  for (var j = 0; j < bars.length; j++) { var h = 3 + bars[j] * 70, x = j * 10 + 3, y = 44 - h / 2; g.fillStyle = "rgba(255,214,140," + (0.35 + 0.65 * bars[j]) + ")"; g.beginPath(); if (g.roundRect) g.roundRect(x, y, 5, h, 2.5); else g.rect(x, y, 5, h); g.fill(); }
}
var waveRaf = 0; function waveLoop() { drawWave(); waveRaf = requestAnimationFrame(waveLoop); }
function setRec(on) { ui.card.classList.toggle("is-rec", on); ui.mic.classList.toggle("rec", on); }
function nextBtn(label) { return new Promise(function (res) { ui.act.innerHTML = '<button type="button" class="pc-go">' + label + "</button>"; ui.act.firstChild.onclick = function () { ui.act.innerHTML = ""; res(); }; }); }
/* the microphone is already open: no record button. Resolves a Blob, "quiet" (nothing said before the clock ran out) or "skip" */
function autoRecord(limit) {
  return new Promise(function (resolve) {
    var done = false, mr = null, chunks = [], ac = null, raf = 0, spoke = false, lastVoice = 0, t0 = Date.now(), floor = 0, nf = 0, bar = ui.tm.firstChild;
    setRec(true); ui.tm.classList.remove("low"); bar.style.transform = "scaleX(1)"; musicOff(); sceneDo("micState");
    ui.act.innerHTML = '<button type="button" class="pc-lnk" id="rlSk">Skip</button>';
    function fin(v) { if (done) return; done = true; cancelAnimationFrame(raf); try { ac && ac.close(); } catch (e) {} setRec(false); level = 0; ui.act.innerHTML = ""; musicOn(); resolve(v); }
    ui.act.querySelector("#rlSk").onclick = function () { try { if (mr && mr.state === "recording") { mr.onstop = null; mr.stop(); } } catch (e) {} fin("skip"); };
    getStream().then(function (s) {
      var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); var an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(s).connect(an);
      var buf = new Float32Array(an.fftSize);
      mr = new MediaRecorder(s); mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () { fin(spoke ? new Blob(chunks, { type: mr.mimeType || "audio/webm" }) : "quiet"); };
      mr.start(); t0 = Date.now();
      (function tick() {
        if (done) return; an.getFloatTimeDomainData(buf); var sum = 0, i; for (i = 0; i < buf.length; i++) sum += buf[i] * buf[i]; var rms = Math.sqrt(sum / buf.length), now = Date.now(), el = now - t0;
        level = Math.min(1, rms * 9); var left = Math.max(0, 1 - el / limit); bar.style.transform = "scaleX(" + left.toFixed(3) + ")"; if (left < 0.25) ui.tm.classList.add("low");
        if (el < 600) { floor = nf ? Math.min(floor, rms) : rms; nf++; } else { var th = Math.min(0.045, Math.max(0.015, floor * 3)); if (rms > th) { spoke = true; lastVoice = now; } }
        if (spoke && now - lastVoice > 1500 && el > 1200) { try { mr.stop(); } catch (e) {} return; }
        if (el > limit) { try { mr.stop(); } catch (e) {} return; }
        raf = requestAnimationFrame(tick);
      })();
    }).catch(function () { ui.stt.textContent = "Please allow the microphone, then try again."; fin("quiet"); });
  });
}
async function lineGame(i) {
  var txt = LINES[i][0], nw = txt.split(/\s+/).filter(Boolean).length, limit = Math.min(30000, Math.max(10000, 6000 + nw * 2400)), tries = 0, timeouts = 0, best = 0;
  practicePanel(i); ui.ph.innerHTML = words(txt); ui.ph.classList.remove("ok"); ui.stt.textContent = "Read it out loud";
  while (true) {
    var rec = await autoRecord(limit);
    if (rec === "skip") return best;
    var g = null;
    if (rec !== "quiet") { ui.stt.textContent = "Checking\u2026"; g = await grade(rec, txt); }
    if (rec === "quiet" || (g && g.quiet)) {
      timeouts++; ui.ph.innerHTML = words(txt); ui.stt.textContent = "Time\u2019s up. Can you do it again?";
      if (timeouts >= 3) { await nextBtn("Next"); return best; }
      await wait(1700); ui.stt.textContent = "Read it out loud"; continue;
    }
    if (g.err) { ui.stt.textContent = "That didn\u2019t work. Let\u2019s try again."; await wait(1200); ui.stt.textContent = "Read it out loud"; continue; }
    best = Math.max(best, g.mean);
    if (g.mean >= PASS) { ui.ph.classList.add("ok"); ui.ph.innerHTML = words(txt); ui.stt.textContent = "Well read!"; sceneDo("cheer"); await wait(1300); return best; }
    tries++; var weak = {}; if (g.words) g.words.forEach(function (s, k) { if (s < PASS) weak[k] = true; });
    ui.ph.innerHTML = words(txt, weak);
    if (tries >= 3) { ui.stt.textContent = "Good effort. Look at the marked words."; await nextBtn("Next"); return best; }
    ui.stt.textContent = g.words ? "Look at the marked words, then read it again." : "Almost! Read it again, a little slower."; await wait(3200); ui.stt.textContent = "Read it out loud";
  }
}
function markComplete() { if (!uid) return; fetch(API + "/api/levelProgressComplete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uid: uid, level: "a0-les-petits", lesson: LESSON }) }).catch(function () {}); }
async function main() {
  cancelAnimationFrame(waveRaf); card(""); await intro();
  waveRaf = requestAnimationFrame(waveLoop);
  var tot = 0; for (var i = 0; i < LINES.length; i++) tot += await lineGame(i);
  cancelAnimationFrame(waveRaf); stopStream();
  var avg = Math.round(tot / LINES.length), n = avg >= 60 ? 3 : (avg >= PASS ? 2 : 1), h = ""; for (var q = 0; q < 3; q++) h += '<span class="' + (q < n ? "" : "off") + '">\u2605</span>';
  ui.b.innerHTML = '<div class="pc-pn"><div class="pc-msg">' + (n === 3 ? "Bravo !" : (n === 2 ? "Tr\u00e8s bien !" : "Bon effort !")) + '</div><div class="stars">' + h + '</div><div class="rl-act"><button type="button" class="pc-go" id="rlBk">Back to lessons</button><button type="button" class="pc-lnk" id="rlAg">Read again</button></div></div>';
  sceneDo("cheer"); markComplete();
  ui.b.querySelector("#rlBk").onclick = function () { location.href = "./"; }; ui.b.querySelector("#rlAg").onclick = function () { main(); };
}
main();
