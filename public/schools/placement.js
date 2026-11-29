// French for Schools: the placement test. Speaking (audio only), reading aloud, then typed gap questions.
// Scoring is strict; the learner only ever sees a friendly result. The teacher sees the four skills in the admin page.
import { schoolsReady } from "/schools/schools-guard.js";
import { api } from "/schools/schools-session.js";
import { SCHOOLS_API } from "/schools/schools-config.js";
import { auth } from "/js/firebase-core.js";

const API = "https://saybonapp-server.onrender.com";
const T = window.__ptTest || {};            // tests can swap the microphone, the voice and the scoring; real use never sets this
const LV = ["A0", "A1", "A2", "B1", "B2"];
const PASS = 55;                            // after the level curve below; stricter than the main app's 50
const root = document.getElementById("w"), qa = document.getElementById("qa");
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s == null ? "" : s).replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim();
const heard = s => norm(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[.,!?;:"]/g, "").replace(/\s+/g, " ").trim();

/* ---- the questions ---- */
const SPEAK = [
  { lv: 0, say: "Bonjour ! Tu t'appelles comment ?", ref: "Je m'appelle Léa.", rx: /(je m'appelle|moi,? c'est|mon nom est|mon prenom est)\s+\S+/ },
  { lv: 1, say: "Tu as quel âge ?", ref: "J'ai dix ans.", rx: /j'ai\s+\S+\s+ans?/ },
  { lv: 2, say: "Qu'est-ce que tu aimes manger ?", ref: "J'aime le riz.", rx: /(j'aime|j'adore|je mange|je prefere)\s+\S+/ },
  { lv: 3, say: "Qu'est-ce que tu dois faire ce soir ?", ref: "Il faut que je finisse mes devoirs.", rx: /(il faut que|je dois|je vais|j'ai besoin de|je voudrais)\s+\S+/ },
  { lv: 4, say: "Que penses-tu de la technologie ?", ref: "À mon avis, elle aide beaucoup, mais il faut faire attention.", rx: /(a mon avis|selon moi|pour moi|je pense que|je trouve que|je crois que)\s+\S+(\s+\S+){2,}/ }
];
const READ = [
  "Bonjour ! J'ai un chat. Il est petit.",
  "Aujourd'hui, il fait beau. Je vois mon chat dans un arbre.",
  "Après l'école, nous allons au parc, qui est tout près d'ici.",
  "Hier, quand je suis arrivé au parc, mon chat était déjà parti.",
  "Même s'il fait nuit, je veux le retrouver avant que ma famille s'inquiète."
];
// a: answers that show this level; low: correct French that only shows a lower level (not counted here, but the teacher sees it)
const GAPS = [
  [{ q: "Tu t'appelles comment ?", s: "Je ___ Léa.", en: "I am called Léa.", a: ["m'appelle"] }, { q: "Comment ça va ?", s: "Ça ___ bien.", en: "I am fine.", a: ["va"] }],
  [{ q: "Tu as quel âge ?", s: "___ dix ans.", en: "I am ten years old.", a: ["j'ai"] }, { q: "D'où viens-tu ?", s: "Je ___ du Ghana.", en: "I come from Ghana.", a: ["viens"] }],
  [{ q: "Vous désirez ? (Be polite!)", s: "Je ___ un café, s'il vous plaît.", en: "I would like a coffee, please.", a: ["voudrais"], low: ["veux"] }, { q: "Qu'est-ce que tu manges ?", s: "Je mange ___ riz.", en: "I eat rice.", a: ["du"] }],
  [{ q: "Il est tard.", s: "Il faut que je ___ maintenant.", a: ["parte"] }, { q: "Pourquoi es-tu en retard ?", s: "Le train ___ déjà parti.", a: ["était"] }],
  [{ q: "", s: "___ il soit tard, je reste.", a: ["bien qu'"] }, { q: "", s: "Je travaille pour que ma famille ___ heureuse.", a: ["soit"] }]
];

/* ---- state ---- */
let role = "student", who = "", micOn = true, stream = null, music = null;
const R = { passes: { speaking: 0, reading: 0, listening: 0, writing: 0 }, sc: { speaking: [], reading: [], writing: [], listening: [] }, detail: [] };

/* ---- marking curve: kind at A0, stricter as the levels climb (the same one the main placement test uses) ---- */
const LENP = { 0: { g: .66, f: 38 }, 1: { g: .77, f: 28 }, 2: { g: .86, f: 17 }, 3: { g: .93, f: 5 }, 4: { g: .98, f: 0 } };
function curve(raw, lv) { const L = LENP[lv] || LENP[1]; raw = +raw || 0; if (raw < 8) return { v: 0, heard: false }; const v = Math.round(100 * Math.pow(Math.min(100, raw) / 100, L.g)); return { v: Math.min(100, Math.max(v, L.f)), heard: true }; }

/* ---- microphone ---- */
function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext)); }
function getStream() { if (stream && stream.active) return Promise.resolve(stream); return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(s => (stream = s)); }
function recordOne(orb) {
  if (T.record) return T.record();
  return getStream().then(s => new Promise(resolve => {
    const mr = new MediaRecorder(s), chunks = []; let done = false, spoke = false, last = 0, floor = null, calib = [], iv = null, ac = null;
    const t0 = Date.now();
    function finish() { if (done) return; done = true; clearInterval(iv); try { ac && ac.close(); } catch (e) {} try { mr.state === "recording" && mr.stop(); } catch (e) {} }
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = () => resolve(spoke ? new Blob(chunks, { type: mr.mimeType || "audio/mp4" }) : null);
    mr.start();
    try {
      const AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(s).connect(an);
      const buf = new Uint8Array(an.fftSize);
      iv = setInterval(() => {
        an.getByteTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
        const rms = Math.sqrt(sum / buf.length), now = Date.now();
        if (now - t0 < 400) { calib.push(rms); return; }
        if (floor === null) { const c = calib.slice().sort((a, b) => a - b); floor = c.length ? c[Math.floor(c.length * 0.3)] : 0; }
        const thr = Math.min(0.05, Math.max(0.012, floor * 2.4));
        if (rms > thr) { spoke = true; last = now; }
        if (orb) orb.style.transform = "scale(" + (1 + Math.min(.5, rms * 6)).toFixed(2) + ")";
        if (spoke && now - last > 1500) finish(); else if (!spoke && now - t0 > 12000) finish(); else if (now - t0 > 40000) finish();
      }, 60);
    } catch (e) { setTimeout(finish, 8000); }
  }));
}
function toWav16(blob) {
  return blob.arrayBuffer().then(ab => {
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    return new Promise((res, rej) => ac.decodeAudioData(ab, res, rej)).then(buf => {
      try { ac.close(); } catch (e) {}
      const len = Math.max(1, Math.ceil(buf.duration * 16000)), oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, len, 16000), src = oc.createBufferSource();
      src.buffer = buf; src.connect(oc.destination); src.start(0);
      return new Promise((res, rej) => { const r = oc.startRendering(); if (r && r.then) r.then(res, rej); oc.oncomplete = ev => res(ev.renderedBuffer); });
    });
  }).then(out => {
    const d = out.getChannelData(0), n = d.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b); let pk = 0; for (let j = 0; j < n; j++) { const q = Math.abs(d[j]); if (q > pk) pk = q; }
    const G = (pk > 0.004 && pk < 0.7) ? Math.min(40, 0.85 / pk) : 1, s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, d[i] * G)); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7FFF, true); }
    return new Blob([b], { type: "audio/wav" });
  });
}
async function assess(blob, ref) {
  if (T.assess) return T.assess(blob, ref);
  const wav = await toWav16(blob), ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000);
  try { const r = await fetch(API + "/api/assessPronunciation?referenceText=" + encodeURIComponent(ref), { method: "POST", headers: { "Content-Type": "audio/wav" }, body: wav, signal: ctl.signal }); const j = await r.json().catch(() => ({})); return { ok: r.ok, status: r.status, j }; } finally { clearTimeout(to); }
}

/* ---- the voice (computer voice we already use for the DELF listening) ---- */
const tcache = {};
async function token() { for (let i = 0; i < 30 && !auth.currentUser; i++) await wait(100); return auth.currentUser ? auth.currentUser.getIdToken() : null; }
async function tts(text) {
  if (T.tts) return T.tts(text);
  if (tcache[text]) return tcache[text];
  const tok = await token(); if (!tok) throw 0;
  const r = await fetch(SCHOOLS_API + "/api/delf/tts", { method: "POST", headers: { "Authorization": "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ text, level: "a1", voice: "f" }) });
  if (!r.ok) throw 0; return (tcache[text] = URL.createObjectURL(await r.blob()));
}
function play(url) { return new Promise(res => { qa.onended = qa.onerror = () => res(); qa.src = url; const p = qa.play(); if (p && p.catch) p.catch(() => res()); }); }

/* ---- screens ---- */
const chip = (t) => '<span class="chip">' + t + '</span>';
function dots(n, cur, okMask) { let h = '<div class="dots">'; for (let i = 0; i < n; i++) h += '<i class="' + (okMask && okMask[i] ? "d" : i === cur ? "c" : "") + '"></i>'; return h + "</div>"; }
function shell(inner) { root.innerHTML = '<div class="pt" style="display:contents">' + inner + "</div>"; }
function card(inner, cls) { shell('<div class="card ' + (cls || "") + '">' + inner + "</div>"); }
function msg(t) { const m = document.getElementById("hint"); if (m) m.textContent = t; }
function say(t) { const m = document.getElementById("say"); if (m) m.innerHTML = "<span>" + E(t) + "</span>"; }

function intro() {
  const nm = who ? ", " + E(who) : "";
  document.body.classList.add("pi-on");
  const A = "/assets/schools/placement/";
  root.innerHTML = '<div class="pi"><img class="pi-girl" src="' + A + 'girl.webp" alt="" />' +
    '<div class="pi-main"><span class="pi-chip">Placement</span>' +
    '<h1 class="pi-h">Bonjour' + nm + ' !</h1><svg class="pi-sw" viewBox="0 0 160 14" aria-hidden="true"><path d="M3 4C40 14 100 14 157 3" fill="none" stroke="#ffc928" stroke-width="4" stroke-linecap="round"/></svg>' +
    '<p class="pi-sub">Let\'s find your <b>French level.</b></p>' +
    '<p class="pi-p">Listen and speak, read out loud and type a few words.<br>It takes about <b class="pi-u">10 minutes.</b></p>' +
    '<div class="pi-f"><div><img src="' + A + 'head.png" alt="" /><span>Listen &amp; Speak</span></div><div><img src="' + A + 'book.png" alt="" /><span>Read Aloud</span></div><div><img src="' + A + 'kbd.png" alt="" /><span>Type Words</span></div></div>' +
    '<div class="pi-ok"><img src="' + A + 'check.png" alt="" /><i></i><span>It only helps us <b>place you accurately</b> at the right level.</span></div>' +
    (role !== "student" ? '<p class="pi-pv">Preview only: nothing is saved.</p>' : "") +
    '<button class="pi-go" id="go">Start <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button>' +
    '<button class="skip pi-later" id="later">Not now</button></div></div>';
  document.getElementById("later").onclick = () => { try { sessionStorage.setItem("sfs_skip_pl", "1"); } catch (e) {} location.href = "/schools/home.html"; };
  document.getElementById("go").onclick = async () => {
    document.body.classList.remove("pi-on");
    if (!canRecord() && !T.record) micOn = false;
    else { try { if (!T.record) await getStream(); } catch (e) { micOn = false; } }
    startMusic();
    if (!micOn) { card('<div class="top">' + chip("PLACEMENT") + '</div><div class="stage"><p class="note">We could not use the microphone. Allow it in your browser and try again, or continue with the typing part only.</p></div><div class="btns"><button class="go" id="retry">Try again</button><button class="ghost" id="cont">Continue with typing</button></div>');
      document.getElementById("retry").onclick = () => location.reload(); document.getElementById("cont").onclick = () => writing(); return; }
    speaking();
  };
}
function startMusic() { /* the test is silent on purpose: voices only */ }

/* ---- the round button: the same speaker and microphone icons the lessons use ---- */
const ICON = {
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h4l5 4v-13l-5 4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/></svg>'
};
function rbtn() { return '<button type="button" class="rbtn" id="rb" aria-label="Voice"></button>'; }
function setBtn(mode) { const b = document.getElementById("rb"); if (!b) return; b.className = "rbtn " + mode; b.innerHTML = mode.indexOf("spk") === 0 ? ICON.spk : ICON.mic; }
// after a try: the score, then retake or move on. Resolves "retake" or "next".
function scored(pct, canRetake, extra) {
  return new Promise(res => {
    const st = document.getElementById("stage"); if (!st) return res("next"); say("Here is your score");
    st.innerHTML = '<div class="pct">' + pct + '%</div><p class="sub">' + (extra || "Your score") + '</p>' +
      '<div class="btns" style="margin:14px 0 0">' + (canRetake ? '<button class="ghost" id="rt">Retake</button>' : "") + '<button class="go" id="nx">Move on</button></div>';
    const rt = document.getElementById("rt"); if (rt) rt.onclick = () => res("retake"); document.getElementById("nx").onclick = () => res("next");
  });
}
const MAXRETAKE = 2;      // the best of up to three tries counts

/* ---- 1. speaking (audio only) ---- */
async function speaking() {
  const ok = [];
  for (let i = 0; i < SPEAK.length; i++) {
    const it = SPEAK[i];
    card('<div class="top">' + chip("SPEAKING") + dots(5, i, ok) + '<span class="streak">Question ' + (i + 1) + '</span></div><p class="say" id="say"><span>Listen attentively</span></p><div id="stage" class="stage">' + rbtn() + '<p class="hint" id="hint">Listen attentively, then respond when prompted.</p></div><div class="btns" style="margin:0"><button class="skip" id="sk">I can\'t speak now</button></div>');
    let skipped = false; document.getElementById("sk").onclick = () => { skipped = true; try { qa.pause(); qa.onended && qa.onended(); } catch (e) {} };
    let understood = false, passed = false, best = 0, said = "", tries = 0;
    for (let a = 0; a <= MAXRETAKE && !skipped; a++) {
      const stage = document.getElementById("stage"); if (a) { stage.innerHTML = rbtn() + '<p class="hint" id="hint"></p>'; }
      setBtn("spk talk"); say("Listen attentively"); msg("Listen attentively, then respond when prompted.");
      let url = null; try { url = await tts(it.say); } catch (e) {}
      if (url) await play(url); else { msg("Voice unavailable: " + it.say); await wait(1500); }
      if (skipped) break;
      setBtn("mic rec"); say("Respond now!"); msg("Say your answer");
      const blob = await recordOne(document.getElementById("rb")); const rb = document.getElementById("rb"); if (rb) rb.style.transform = "";
      if (skipped) break;
      tries++; let pct = 0, m = false, got = "";
      if (blob) {
        setBtn("mic"); say("Checking…"); msg("");
        let r1; try { r1 = await assess(blob, it.ref); } catch (e) { r1 = { ok: false }; }
        if (r1.ok && typeof r1.j.finalScore === "number") {
          got = r1.j.recognizedText || ""; const h = heard(got); m = it.rx.test(h); let score = r1.j.finalScore;
          if (m && heard(it.ref) !== h) { const ref2 = norm(got).replace(/[.!?]+$/, "") + "."; try { const r2 = await assess(blob, ref2); if (r2.ok && typeof r2.j.finalScore === "number") score = r2.j.finalScore; } catch (e) {} }
          const cv = curve(score, it.lv); pct = (m && cv.heard) ? cv.v : 0;
        }
      }
      if (pct >= best) said = got || said; best = Math.max(best, pct); understood = understood || m;
      const what = !blob ? "I could not hear you" : !m ? "I did not catch the answer" : "Your score";
      const act = await scored(pct, a < MAXRETAKE, what);
      if (act === "next") break;
    }
    passed = understood && best >= PASS;
    R.detail.push({ part: "speak", lv: it.lv, ok: passed, score: best, said, tries });
    R.sc.speaking.push(best); R.sc.listening.push(understood ? 100 : 0);
    if (!R.stopL && understood) R.passes.listening++; else R.stopL = true;
    if (!R.stopS && passed) R.passes.speaking++; else R.stopS = true;
    ok[i] = passed;
    if (!understood) break;       // they did not follow the question: no point going higher
  }
  reading();
}

/* ---- 2. reading aloud ---- */
async function reading() {
  const ok = [];
  for (let i = 0; i < READ.length; i++) {
    const text = READ[i];
    card('<div class="top">' + chip("READING") + dots(5, i, ok) + '<span class="streak">Sentence ' + (i + 1) + '</span></div><p class="say" id="say"><span>Read it out loud</span></p><div id="stage" class="stage"><div class="read ' + (text.length > 60 ? "long" : "") + '">' + E(text) + '</div>' + rbtn() + '<p class="hint" id="hint">Tap the microphone, then read.</p></div><div class="btns" style="margin:0"><button class="skip" id="sk">I can\'t read now</button></div>');
    let skipped = false, best = 0, said = "", tries = 0; const first = document.getElementById("rb");
    document.getElementById("sk").onclick = () => { skipped = true; const b = document.getElementById("rb"); b && b.onclick && b.onclick(); };
    for (let a = 0; a <= MAXRETAKE && !skipped; a++) {
      const stage = document.getElementById("stage"); if (a) stage.innerHTML = '<div class="read ' + (text.length > 60 ? "long" : "") + '">' + E(text) + "</div>" + rbtn() + '<p class="hint" id="hint"></p>';
      setBtn("mic ready"); say(a ? "Try once more" : "Read it out loud"); msg("Tap the microphone, then read.");
      await new Promise(res => { const b = document.getElementById("rb"); b.onclick = () => { b.onclick = null; res(); }; });
      if (skipped) break;
      setBtn("mic rec"); say("Respond now!"); msg("Read the sentence");
      const blob = await recordOne(document.getElementById("rb")); const rb = document.getElementById("rb"); if (rb) rb.style.transform = "";
      if (skipped) break;
      tries++; let pct = 0, got = "";
      if (blob) {
        setBtn("mic"); say("Checking…"); msg("");
        let r; try { r = await assess(blob, text); } catch (e) { r = { ok: false }; }
        if (r.ok && typeof r.j.finalScore === "number") { got = r.j.recognizedText || ""; const cv = curve(r.j.finalScore, i); pct = cv.heard ? cv.v : 0; }
      }
      if (pct >= best) said = got || said; best = Math.max(best, pct);
      const act = await scored(pct, a < MAXRETAKE, blob ? "Your score" : "I could not hear you");
      if (act === "next") break;
    }
    const passed = best >= PASS;
    R.detail.push({ part: "read", lv: i, ok: passed, score: best, said, tries });
    R.sc.reading.push(best); ok[i] = passed;
    if (passed) R.passes.reading++; else break;
  }
  writing();
}

/* ---- 3. writing: typed gap questions, one level at a time ---- */
const keyRows = ["azertyuiopé".split(""), "qsdfghjklmèà".split(""), ["⇧"].concat("wxcvbnm".split(""), ["'", "ç", "⌫"])];
const extra = "ê â î ô û ù ë ï œ , . ? !".split(" ");
let shift = false, typed = "", locked = false, onSubmit = null;
function kbHtml() {
  const k = c => '<button type="button" class="k' + (c === "⇧" ? " sh" + (shift ? " on" : "") : "") + '" data-k="' + E(c) + '">' + E(shift && c.length === 1 && c !== "⇧" ? c.toUpperCase() : c) + "</button>";
  return keyRows.map(r => '<div class="kr">' + r.map(k).join("") + "</div>").join("") + '<div class="kr acc">' + extra.map(k).join("") + "</div>" +
    '<div class="kr"><button type="button" class="k space" data-k=" " aria-label="Space"></button></div><div class="kr"><button type="button" class="k go2" data-k="↵">Check ✓</button></div>';
}
function slots(t) { let h = ""; for (let k = 0; k < t.length; k++) h += t[k] === " " ? '<span class="t sp"></span>' : '<span class="t">' + E(t[k]) + "</span>"; return h + '<span class="cur"></span>'; }
function press(c) {
  if (locked || !onSubmit) return;
  if (c === "⇧") { shift = !shift; const kb = document.getElementById("kb"); if (kb) kb.innerHTML = kbHtml(); return; }
  if (c === "⌫") typed = typed.slice(0, -1);
  else if (c === "↵") return onSubmit();
  else if (typed.length < 40) { typed += shift && c.length === 1 ? c.toUpperCase() : c; if (shift) { shift = false; const kb = document.getElementById("kb"); if (kb) kb.innerHTML = kbHtml(); } }
  const l = document.getElementById("line"); if (l) l.innerHTML = slots(typed);
}
document.addEventListener("keydown", e => {
  if (!onSubmit || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Backspace") { e.preventDefault(); press("⌫"); } else if (e.key === "Enter") { e.preventDefault(); press("↵"); } else if (e.key.length === 1) { e.preventDefault(); press(e.key); }
});
const gnorm = s => norm(s).toLowerCase();
async function writing() {
  const ok = [];
  for (let lv = 0; lv < 5; lv++) {
    const g = GAPS[lv][0]; let best = 0, tries = 0, said = "", right = false;
    for (let a = 0; a <= MAXRETAKE; a++) {
      typed = ""; locked = false;
      card('<div class="top">' + chip("WRITING") + dots(5, lv, ok) + '<span class="streak">Question ' + (lv + 1) + '</span></div><p class="say" id="say"><span>Fill the gap</span></p>' +
        '<div class="stage" id="stage">' + (g.q ? '<div class="ask">' + E(g.q) + "</div>" : "") + '<div class="ask">' + E(g.s).replace("___", '<span class="gap">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>') + "</div>" + (g.en && lv < 3 ? '<div class="sub">' + E(g.en) + "</div>" : "") + "</div>" +
        '<div class="line" id="line">' + slots("") + '</div><div class="kb" id="kb">' + kbHtml() + "</div>");
      document.getElementById("kb").onclick = e => { const b = e.target.closest(".k"); if (b) press(b.dataset.k); };
      const got = await new Promise(res => { onSubmit = () => { if (!typed.trim()) return; locked = true; res(typed); }; });
      onSubmit = null; tries++;
      const g1 = gnorm(got), isRight = g.a.some(x => gnorm(x) === g1), near = (g.low || []).some(x => gnorm(x) === g1), pct = isRight ? (a === 0 ? 100 : 60) : 0;
      if (pct >= best) said = got + (near ? " (right, but a lower level)" : ""); best = Math.max(best, pct); right = right || isRight;
      const kb = document.getElementById("kb"), ln = document.getElementById("line"); if (kb) kb.style.display = "none"; if (ln) ln.style.display = "none";
      const st = document.getElementById("stage"); if (st) st.insertAdjacentHTML("afterbegin", "");
      const act = await scored(pct, a < MAXRETAKE, isRight ? "Correct!" : "Not quite");
      if (act === "next") break;
    }
    R.detail.push({ part: "write", lv, ok: right, score: best, said, tries });
    R.sc.writing.push(best); ok[lv] = right;
    if (right) R.passes.writing++; else break;
  }
  finish();
}

/* ---- the end ---- */
const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
async function finish() {
  const skills = { speaking: micOn ? avg(R.sc.speaking) : null, reading: micOn ? avg(R.sc.reading) : null, listening: micOn ? avg(R.sc.listening) : null, writing: avg(R.sc.writing) };
  card('<div class="top">' + chip("PLACEMENT") + '</div><div class="stage"><div class="big">Saving…</div></div>');
  let level = null, err = "";
  if (role === "student") {
    try { const r = await api("/api/schools/placement", { method: "POST", body: { passes: R.passes, skills, detail: R.detail } }); level = r.level; }
    catch (e) { err = e && e.message ? e.message : "Could not save"; }
  } else { const v = Object.values(R.passes), mean = Math.floor(v.reduce((a, b) => a + b, 0) / 4), wk = Math.min.apply(null, v); level = ["a0", "a1", "a2", "b1", "b2"][Math.max(0, Math.min(4, mean, wk + 1))]; }
  window.__ptResult = { level, skills, passes: R.passes, detail: R.detail, err };
  if (err && !level) { card('<div class="top">' + chip("PLACEMENT") + '</div><div class="stage"><div class="big">Almost done</div><p class="note">' + E(err) + '</p></div><div class="btns"><button class="go" id="again">Try saving again</button></div>'); document.getElementById("again").onclick = finish; return; }
  card('<div class="fin" style="display:contents"><div class="top">' + chip("PLACEMENT") + '</div><div class="stage"><div class="big">Bravo' + (who ? ", " + E(who) : "") + " !</div>" +
    '<p class="note">Your French journey starts here:</p><div class="lvbadge">' + E((level || "a0").toUpperCase()) + '</div><p class="note">Your teacher has your results.</p></div><div class="btns"><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button></div></div>');
}

/* ---- start ---- */
async function boot() {
  const S = await schoolsReady; role = (S && S.role) || "student"; who = String((S && S.name) || "").trim().split(/\s+/)[0] || "";
  document.documentElement.style.visibility = "visible";
  document.querySelector(".bg").style.backgroundImage = "url(/levels/scene-petits/img/p4.webp)";
  if (role === "student") {
    let st = null; try { st = await api("/api/schools/placement"); } catch (e) {}
    if (st && st.taken) { card('<div class="top">' + chip("PLACEMENT") + '</div><div class="stage"><div class="big">All done!</div><p class="note">You have already taken the placement test. Your teacher has your results.</p></div><div class="btns"><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button></div>'); return; }
    if (st && !st.open) { card('<div class="top">' + chip("PLACEMENT") + '</div><div class="stage"><div class="big">Not open yet</div><p class="note">Your teacher will tell you when the placement test is ready.</p></div><div class="btns"><button class="go" onclick="location.href=\'/schools/home.html\'">Back to lessons</button></div>'); return; }
  }
  intro();
}
boot();
