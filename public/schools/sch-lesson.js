// French for Schools: the content side of the Les Petits lesson.
// The look and the flow are the real Les Petits ones (painted scene, teacher intro, Teacher / Record / Replay, stars).
// This file only (1) turns a school lesson into the parts that engine understands, (2) draws the few parts Les Petits
// does not have (read the text, break it, build it, write it) inside the same card, and (3) saves the result.
import { schoolsReady } from "/schools/schools-guard.js";
import { api, auth } from "/schools/schools-session.js";
import { SCHOOLS_API } from "/schools/schools-config.js";
import { createPad } from "/schools/writing-pad.js";

/*SBPOLITE: a praise clip waits for the teacher to finish, and the teacher waits for a praise clip, so the two never talk over each other*/
(function(){if(window.__sbPolite)return;var act=new Set(),FB=/\/audio\/feedback\//,SKIP=/bg_music|jazz|music|\/assets\/audio\/bg/i,P=HTMLMediaElement.prototype.play;
 function live(e){return e&&!e.paused&&!e.ended;}
 function isFb(e){return FB.test(e.currentSrc||e.src||"");}
 function talking(ex){var b=false;act.forEach(function(e){if(e===ex||!live(e)||isFb(e)||e.muted||e.volume===0)return;var s=e.currentSrc||e.src||"";if(SKIP.test(s))return;if(e.__tts||!e.loop)b=true;});try{if(window.speechSynthesis&&speechSynthesis.speaking)b=true;}catch(x){}return b;}
 function praising(ex){var f=null;act.forEach(function(e){if(e!==ex&&live(e)&&isFb(e))f=e;});return f;}
 HTMLMediaElement.prototype.play=function(){var a=this,args=arguments,s=a.currentSrc||a.src||"";
  if(!a.__sbp){a.__sbp=1;var d=function(){act.delete(a);};a.addEventListener("ended",d);a.addEventListener("pause",d);a.addEventListener("error",d);}
  if(!isFb(a)&&!SKIP.test(s)&&!a.loop){var f=praising(a);if(f){return new Promise(function(res,rej){var go=function(){act.add(a);P.apply(a,args).then(res,rej);},t=setTimeout(go,4000);f.addEventListener("ended",function(){clearTimeout(t);go();},{once:true});});}}
  act.add(a);return P.apply(a,args);};
 window.__sbPolite=function(cb){var t0=Date.now();(function go(){if(talking(null)&&Date.now()-t0<15000)setTimeout(go,120);else cb();})();};
})();

export const LEVEL = (location.pathname.match(/\/schools\/(a0|a1|a2|b1|b2)\//) || [])[1] || "a0";
export const N = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [])[1] || "1", 10);
const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const S = { ctx: null, L: null, meta: {}, say: {}, read: [], build: [], write: [] };

// ------------------------------------------------------------------ the teacher's voice
function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
export function clipId(text) {
  const t = norm(text); let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return t.replace(/ /g, "-").slice(0, 48) + "-" + h.toString(36);
}
let manifest = new Set(), petits = {};
async function loadAudioMaps() {
  try { const r = await fetch("/schools/audio/manifest.json?v=" + Date.now()); if (r.ok) manifest = new Set(await r.json()); } catch (e) {}
  // the words of a writing lesson come from the lessons it follows, so their recordings are the ones already made for those lessons
  await Promise.all(((S.L && S.L.from) || []).map(async f => {
    try {
      const c = new AbortController(); setTimeout(() => c.abort(), 2500);
      const r = await fetch(SCHOOLS_API + "/api/levelAssets?level=" + (f.t === "lp" ? "a0-les-petits" : "a0-tout-public") + "&lesson=" + f.l, { signal: c.signal });
      (await r.json()).forEach(a => { if (a && a.url && a.expectedText) petits[norm(a.expectedText)] = a.url; });
    } catch (e) {}
  }));
}
// A recorded clip when there is one (the Les Petits teacher, or the Eryn clips); otherwise a silent clip that the browser's French voice talks over.
// The engine just plays "an audio file", so it behaves the same either way.
const SILENT = "/schools/audio/silence.mp3?tts=";
export function urlFor(text) {
  const k = norm(text);
  if (petits[k]) return petits[k];
  const id = clipId(text);
  if (manifest.has(id)) return "/schools/audio/" + id + ".mp3";
  return SILENT + encodeURIComponent(text);
}
// The same French neural voice the DELF placement uses (Azure Denise), asked for from the server and kept in memory,
// so a line is fetched once. The browser's own voice is only the last resort (no connection, or the server says no).
const neural = new Map(); let neuralEl = null;
const NEURAL_LEVEL = { a0: "a1", a1: "a1", a2: "a2", b1: "b1", b2: "b2" }[LEVEL] || "a1";
function neuralUrl(text) {
  if (neural.has(text)) return neural.get(text);
  const p = (async () => {
    const u = auth.currentUser; if (!u) throw new Error("not signed in");
    const tok = await u.getIdToken();
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 7000);
    try {
      const r = await fetch(SCHOOLS_API + "/api/delf/tts", { method: "POST", signal: c.signal, headers: { "Authorization": "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ text: text, level: NEURAL_LEVEL, voice: "f" }) });
      if (!r.ok) throw new Error("tts " + r.status);
      const b = await r.blob(); if (!b || b.size < 1000) throw new Error("empty");
      return URL.createObjectURL(b);
    } finally { clearTimeout(tm); }
  })();
  neural.set(text, p); p.catch(() => neural.delete(text));
  if (neural.size > 120) neural.delete(neural.keys().next().value);
  return p;
}
export function prefetchVoice(text) { try { if (text && !manifest.has(clipId(text)) && !petits[norm(text)]) neuralUrl(text).catch(() => {}); } catch (e) {} }
function speakBrowser(text, fin) {
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = "fr-FR"; u.rate = 0.85;
    const vs = speechSynthesis.getVoices(), v = vs.find(v => /^fr/i.test(v.lang) && /(natural|neural|online|google|denise|amelie|thomas|audrey)/i.test(v.name)) || vs.find(v => /^fr/i.test(v.lang));
    if (v) u.voice = v;
    u.onend = fin; u.onerror = fin; speechSynthesis.cancel(); speechSynthesis.speak(u);
    setTimeout(fin, Math.max(1800, text.length * 150));
  } catch (e) { fin(); }
}
function speak(text) {
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    neuralUrl(text).then(url => {
      if (done) return;
      const el = new Audio(url); neuralEl = el;
      el.onended = fin; el.onerror = () => speakBrowser(text, fin);
      el.play().catch(() => speakBrowser(text, fin));
    }).catch(() => speakBrowser(text, fin));
  });
}
function installVoice() {
  const play = HTMLMediaElement.prototype.play, pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.play = function () {
    const src = this.currentSrc || this.src || "", i = src.indexOf("silence.mp3?tts=");
    if (i > -1 && !this.__tts) {
      const a = this, text = decodeURIComponent(src.slice(i + 16).split("&")[0]);
      a.__tts = true; a.loop = true;
      speak(text).then(() => { if (!a.__tts) return; a.__tts = false; a.loop = false; try { pause.call(a); } catch (e) {} a.dispatchEvent(new Event("ended")); });
    }
    return play.apply(this, arguments);
  };
  HTMLMediaElement.prototype.pause = function () {
    if (this.__tts) { this.__tts = false; try { speechSynthesis.cancel(); if (neuralEl) neuralEl.pause(); } catch (e) {} }
    return pause.apply(this, arguments);
  };
}
let cur = null;
export function stopAudio() { try { if (cur) { cur.pause(); cur = null; } if (neuralEl) neuralEl.pause(); speechSynthesis.cancel(); } catch (e) {} }
function playText(text) {
  stopAudio(); const u = urlFor(text);
  if (u.indexOf(SILENT) === 0) return speak(text);
  return new Promise(res => { const a = new Audio(u); cur = a; a.onended = () => res(); a.onerror = () => res(); a.play().catch(() => res()); });
}
function cheer(k) { try { const a = new Audio("/audio/feedback/kids-" + (k || "k3") + "-" + (1 + Math.floor(Math.random() * 4)) + ".mp3"); (window.__sbPolite || (f => f()))(() => a.play().catch(() => {})); } catch (e) {} }

// ------------------------------------------------------------------ school lesson -> the parts the Les Petits engine plays
const ID = () => ({ a0: 1000, a1: 2000, a2: 3000, b1: 4000, b2: 5000 }[LEVEL] || 1000) + N;
const AUD = "/assets/audio/lp/lesson";
async function exists(url, kind) {
  try { const c = new AbortController(); setTimeout(() => c.abort(), 4000); const r = await fetch(url, { signal: c.signal, cache: "no-store" }); const t = (r.headers.get("content-type") || "").toLowerCase(); return r.ok && t.indexOf(kind) > -1; } catch (e) { return false; }
}
export async function buildAssets() {
  S.ctx = await schoolsReady;
  let data = null;
  try { const r = await fetch("/schools/data/lessons-" + LEVEL + ".json?v=1"); if (r.ok) data = await r.json(); } catch (e) {}
  const L = data && data.lessons.find(x => x.n === N);
  if (!L) return [];
  S.L = L; await loadAudioMaps();
  document.title = "Lesson " + N + " - " + LEVEL.toUpperCase() + " - French for Schools";
  // Eryn's recorded lesson, when it has been built; otherwise the browser voice carries the same lesson
  const id = ID(), base = AUD + id;
  const hasIntro = false, d1 = false, d2 = false, d3 = false, dlg = false;
  const drill = [d1, d2, d3], A = [], t = L.title; let p = 1;
  const add = (kind, extra, blocks) => { S.meta[p] = Object.assign({ kind: kind }, extra || {}); (blocks || [{ type: "text", content: " " }]).forEach(b => A.push(Object.assign({ part: p, lessonTitle: t }, b))); p++; };
  S.drillMap = {};
  add("intro", {}, [{ type: "audio", url: hasIntro ? base + "_part1.mp3?v=1" : urlFor(introText(L)) }]);
  L.say.forEach((it, i) => {
    if (i < 3 && drill[i]) { const k = "d" + (i + 1); S.drillMap[p] = [k, it.fr]; add("drill", { fr: it.fr, en: it.en, dk: k }, [{ type: "text", content: " " }]); }
    else add("say", { fr: it.fr, en: it.en }, [{ type: "audio", url: urlFor(it.fr) }, { type: "text", content: " ", recordPrompt: it.fr, expectedText: it.fr }]);
    if (i === 2 && dlg) { S.drillMap[p] = ["dialogue", "Conversation"]; add("drill", { dk: "dialogue" }, [{ type: "text", content: " " }]); }
  });
  (L.snd || []).forEach(s => add("snd", { fr: s, en: "" }, [{ type: "audio", url: urlFor(s) }, { type: "text", content: " ", recordPrompt: s, expectedText: s }]));
  if (L.txt) L.q.forEach((q, i) => add("readq", { qi: i }, [{ type: "text", content: " ", _sch: 1 }]));
  if (L.bld && L.bld.length) add("break", {}, [{ type: "text", content: " ", _sch: 1 }]);
  (L.bld || []).forEach((b, k) => add("build", { k: k }, [{ type: "text", content: " ", _sch: 1 }]));
  (L.wr || []).forEach((w, k) => add("write", { k: k }, [{ type: "text", content: " ", _sch: 1 }]));
  // warm up the teacher's voice for the first lines, so there is no wait when they are pressed
  if (!hasIntro) prefetchVoice(introText(L));
  L.say.slice(0, 5).forEach(it => prefetchVoice(it.fr));
  return A;
}
export function introText(L) { return L.type === "write" ? "Bonjour ! Aujourd'hui, on écrit. Regarde, écoute, puis écris !" : "Bonjour ! Aujourd'hui : " + L.title + ". Écoute, puis répète !"; }

// ------------------------------------------------------------------ extra parts, drawn in the Les Petits card
const ACCENTS = ["é", "è", "ê", "ë", "à", "â", "î", "ï", "ô", "ù", "û", "ç", "œ", "É", "À", "Ç"];
const ICON = {
  spk: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.2h4.6l6.9-5.6a.9.9 0 0 1 1.5.7v17.4a.9.9 0 0 1-1.5.7l-6.9-5.6H5a1.2 1.2 0 0 1-1.2-1.2v-5.2A1.2 1.2 0 0 1 5 12.2z" fill="currentColor"/><path d="M21.6 11.4a6.4 6.4 0 0 1 0 9.2"/><path d="M25.2 7.6a11.4 11.4 0 0 1 0 16.8"/></svg>',
  next: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16h18M18 9l7 7-7 7"/></svg>',
  ok: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16.8l6.2 6.2L25 10.6"/></svg>'
};
let pad = null;
export function cleanupCustom() { stopAudio(); if (pad) { try { pad.destroy && pad.destroy(); } catch (e) {} pad = null; } }
const go = () => { cleanupCustom(); window.lsGoNext(); };
const head = (label, hint) => '<div class="pc-top"><div class="pc-hn">' + label + '</div>' + (hint ? '<div class="pc-hi">' + hint + "</div>" : "") + "</div>";
const nextBtn = (id, label) => '<button type="button" class="pc-go" id="' + id + '" style="display:none">' + (label || "Next") + " " + ICON.next + "</button>";
const colourOf = tokens => { let w = 0; return tokens.map(t => /^[.,?!;:]$/.test(t) ? "" : "c" + Math.min(w++, 2)); };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function renderCustom(box, partNum) {
  const m = S.meta[partNum], L = S.L, $ = id => box.querySelector("#" + id);
  box.classList.add("sch-pn", "pc-pr");
  if (m.kind === "readq") {
    const q = L.q[m.qi]; let wrong = 0, answered = false;
    box.innerHTML = head("Read it · " + (m.qi + 1) + " of " + L.q.length, "Read the text, then choose the answer.") +
      '<div class="sch-text">' + E(L.txt) + '</div><button type="button" class="pc-rb sch-hear" id="hear" aria-label="Listen to the text">' + ICON.spk + "</button>" +
      '<div class="sch-q"><b>' + E(q.q) + "</b>" + q.o.map((o, i) => '<button type="button" class="sch-opt" data-i="' + i + '">' + E(o) + "</button>").join("") + '</div><div class="pc-st" id="msg"></div>' + nextBtn("next");
    $("hear").onclick = () => playText(L.txt);
    box.querySelectorAll(".sch-opt").forEach(b => b.onclick = () => {
      if (answered) return; const i = +b.dataset.i;
      if (i === q.a) { b.classList.add("ok"); answered = true; S.read.push(wrong ? 50 : 100); $("msg").textContent = wrong ? "Yes, that is right" : "Très bien !"; cheer(wrong ? "k2" : "k3"); $("next").style.display = ""; }
      else { b.classList.add("no"); b.disabled = true; wrong++; $("msg").textContent = "Not quite. Read it again."; }
    });
    $("next").onclick = go; return;
  }
  if (m.kind === "break") {
    const b = L.bld[0], cl = colourOf(b.blocks);
    box.innerHTML = head("Break it", "Tap a block to hear it.") + '<div class="sch-fr">' + E(b.fr) + '</div><div class="sch-en">' + E(b.en) + '</div><div class="sch-blocks">' +
      b.blocks.map((t, i) => '<button type="button" class="blk ' + cl[i] + '" data-i="' + i + '">' + E(t) + "</button>").join("") + '</div><div class="sch-tip">' + E(L.tip || "") + '</div>' +
      '<div class="pc-acts"><button type="button" class="pc-rb" id="hear" aria-label="Listen">' + ICON.spk + '</button><button type="button" class="pc-go" id="next">Next ' + ICON.next + "</button></div>";
    box.querySelectorAll(".blk").forEach(el => el.onclick = () => playText(b.blocks[+el.dataset.i].replace(/'$/, "")));
    $("hear").onclick = () => playText(b.fr); $("next").onclick = go; setTimeout(() => playText(b.fr), 350); return;
  }
  if (m.kind === "build") {
    const b = L.bld[m.k];
    let bank = shuffle(b.blocks.map((t, i) => ({ t: t, id: i })).concat((b.extra || []).map((t, i) => ({ t: t, id: 100 + i })))), tray = [], wrong = 0, first = true;
    if (bank.length > 1 && bank.every((x, i) => x.id === i)) bank.reverse();
    const draw = () => {
      box.innerHTML = head("Build it · " + (m.k + 1) + " of " + L.bld.length, E(b.en)) + '<div class="sch-tray" id="tray">' + tray.map((x, i) => '<button type="button" class="blk" data-t="' + i + '">' + E(x.t) + "</button>").join("") + '</div><div class="sch-blocks" id="bank">' +
        bank.map((x, i) => '<button type="button" class="blk" data-b="' + i + '">' + E(x.t) + "</button>").join("") + '</div><div class="pc-st" id="msg">Put the blocks in order</div>' +
        '<div class="pc-acts"><button type="button" class="pc-rb" id="hear" aria-label="Listen">' + ICON.spk + '</button><button type="button" class="pc-go" id="check">Check ' + ICON.ok + "</button>" + nextBtn("next") + "</div>";
      box.querySelectorAll("[data-b]").forEach(el => el.onclick = () => { tray.push(bank.splice(+el.dataset.b, 1)[0]); draw(); });
      box.querySelectorAll("[data-t]").forEach(el => el.onclick = () => { bank.push(tray.splice(+el.dataset.t, 1)[0]); draw(); });
      $("hear").onclick = () => playText(b.fr);
      $("check").onclick = () => {
        const got = tray.map(x => x.t), want = b.blocks;
        if (got.length === want.length && got.every((t, i) => t === want[i])) {
          $("msg").textContent = "Très bien ! " + b.fr; S.build.push(first ? 100 : wrong < 2 ? 60 : 30); cheer(first ? "k3" : "k2");
          $("check").style.display = "none"; $("next").style.display = ""; box.querySelectorAll("[data-t],[data-b]").forEach(e => e.disabled = true); playText(b.fr);
        } else {
          first = false; wrong++; let bad = 0; while (bad < got.length && got[bad] === want[bad]) bad++;
          const sameSet = got.slice().sort().join("|") === want.slice().sort().join("|");
          $("msg").textContent = !got.length ? "Tap the blocks to build the sentence" : got.length < want.length && bad === got.length ? "So far so good. Keep going" : sameSet ? "Right blocks. Check the order" : "One block does not belong";
          const tr = $("tray").children; if (tr[bad] && bad < got.length && !(got.length < want.length && bad === got.length)) tr[bad].classList.add("bad");
          if (wrong >= 3) { $("msg").textContent = b.fr; S.build.push(30); $("check").style.display = "none"; $("next").style.display = ""; playText(b.fr); }
        }
      };
      $("next").onclick = go;
    };
    draw(); return;
  }
  if (m.kind === "write") {
    const w = L.wr[m.k], label = "Write it · " + (m.k + 1) + " of " + L.wr.length;
    if (w.k === "trace" || w.k === "copy") {
      const trace = w.k === "trace";
      box.innerHTML = head(label, trace ? "Trace the letter with your finger." : "Write it by hand. Look at the model first.") + (trace ? "" : '<div class="sch-fr">' + E(w.fr) + "</div>") +
        '<div id="padhost" class="sch-pad"></div><div class="pc-st" id="msg"></div><div class="pc-acts"><button type="button" class="pc-rb" id="clear" aria-label="Clear">&#8634;</button><button type="button" class="pc-go" id="check">' + (trace ? "Check" : "Done") + " " + ICON.ok + "</button>" + nextBtn("next") + "</div>";
      pad = createPad($("padhost"), { guide: w.fr, mode: trace ? "trace" : "free", font: "Poppins, sans-serif" });
      let tries = 0; const fin = () => { $("check").style.display = "none"; $("next").style.display = ""; };
      $("clear").onclick = () => { pad.clear(); $("msg").textContent = ""; };
      $("check").onclick = () => {
        if (pad.isEmpty()) { $("msg").textContent = "Write on the pad first"; return; }
        if (!trace) { S.write.push(100); $("msg").textContent = "Très bien !"; cheer("k3"); fin(); return; }
        const r = pad.check(); tries++;
        if (r.pass) { S.write.push(tries === 1 ? 100 : 70); $("msg").textContent = "Très bien !"; cheer(tries === 1 ? "k3" : "k2"); fin(); }
        else if (tries >= 3) { S.write.push(40); $("msg").textContent = "Good effort. Let us move on"; fin(); }
        else { $("msg").textContent = r.coverage < 0.6 ? "Follow the whole letter" : "Stay close to the letter"; pad.clear(); }
      };
      $("next").onclick = go; return;
    }
    let tries = 0;
    box.innerHTML = head(label, "How do you write this in French?") + '<div class="sch-fr">' + E(w.en) + '</div><input id="ans" class="sch-type" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div class="sch-acc">' + ACCENTS.map(a => '<button type="button" data-a="' + a + '">' + a + "</button>").join("") + '</div><div class="pc-st" id="msg"></div>' +
      '<div class="pc-acts"><button type="button" class="pc-rb" id="hear" aria-label="Hear it">' + ICON.spk + '</button><button type="button" class="pc-go" id="check">Check ' + ICON.ok + "</button>" + nextBtn("next") + "</div>";
    const inp = $("ans"); inp.focus();
    box.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { const s = inp.selectionStart || inp.value.length; inp.value = inp.value.slice(0, s) + b.dataset.a + inp.value.slice(inp.selectionEnd || s); inp.focus(); inp.setSelectionRange(s + 1, s + 1); });
    $("hear").onclick = () => playText(w.fr);
    const check = () => {
      const r = compareWriting(inp.value, w.fr); tries++;
      if (r.ok) { S.write.push(tries === 1 ? 100 : tries === 2 ? 75 : 50); $("msg").textContent = "Très bien ! " + w.fr; cheer(tries === 1 ? "k3" : "k2"); $("check").style.display = "none"; $("next").style.display = ""; inp.disabled = true; playText(w.fr); }
      else if (tries >= 3) { S.write.push(30); $("msg").textContent = w.fr; $("check").style.display = "none"; $("next").style.display = ""; inp.disabled = true; playText(w.fr); }
      else $("msg").textContent = r.msg || "Try again";
    };
    $("check").onclick = check; inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    $("next").onclick = go;
  }
}
export function compareWriting(got, want) {
  const clean = s => String(s).replace(/\s+/g, " ").trim(); got = clean(got); want = clean(want);
  if (got === want) return { ok: true };
  const plain = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (plain(got).toLowerCase() === plain(want).toLowerCase()) return { ok: false, msg: got.toLowerCase().normalize("NFC") !== want.toLowerCase().normalize("NFC") ? "Almost. Check your accents" : "Almost. Check the capital letters" };
  const gw = got.split(" "), ww = want.split(" ");
  if (gw.slice().sort().join("|") === ww.slice().sort().join("|")) return { ok: false, msg: "Right words. Check the order" };
  if (/[.?!]$/.test(want) && !/[.?!]$/.test(got) && plain(got + want.slice(-1)).toLowerCase() === plain(want).toLowerCase()) return { ok: false, msg: "Almost. Add the punctuation" };
  let i = 0; while (i < gw.length && i < ww.length && gw[i] === ww[i]) i++;
  if (gw.length < ww.length && i === gw.length) return { ok: false, msg: "Good start. Something is missing" };
  if (gw.length > ww.length && i === ww.length) return { ok: false, msg: "One word too many" };
  return { ok: false, msg: "Look again at word " + (i + 1) };
}

// ------------------------------------------------------------------ hooks into the engine (without touching the shared Les Petits files)
export function install() {
  installVoice();
  // speaking scores: the engine's own call to the pronunciation service, read on the way past
  const of = window.fetch;
  window.fetch = function (u) {
    const r = of.apply(this, arguments);
    try {
      if (String(u).indexOf("/api/assessPronunciation") > -1) r.then(x => x.clone().json()).then(d => {
        const s = Math.round(d.finalScore ?? d.score ?? d.AccuracyScore ?? d.accuracyScore ?? 0), p = window.__schCur;
        if (p) S.say[p] = Math.max(S.say[p] || 0, s);
      }).catch(() => {});
    } catch (e) {}
    return r;
  };
  // the card's top line says "A0 · Lesson 3" and each phrase is shown, instead of "Les Petits · Lesson 1003" / "Phrase un"
  const fix = n => {
    if (!n.querySelectorAll) return;
    n.querySelectorAll(".pc-lv").forEach(e => { e.textContent = LEVEL.toUpperCase() + " · Lesson " + N; });
    const m = S.meta[window.__schCur];
    if (m && (m.kind === "say" || m.kind === "snd")) n.querySelectorAll(".pc-pr:not(.sch-say) .pc-hn").forEach(h => {
      const pn = h.closest(".pc-pn"); if (!pn) return; pn.classList.add("sch-say"); h.textContent = m.fr;
      const hi = pn.querySelector(".pc-hi"); if (hi) hi.textContent = (m.en ? m.en + " · " : "") + "Listen, then say it!";
    });
  };
  new MutationObserver(ms => ms.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1) fix(n); }))).observe(document.documentElement, { childList: true, subtree: true });
  const orig = window.__psUI;
  window.__psUI = function (p, b, c) {
    cleanupCustom();
    try { const T = window.__schTabs && window.__schTabs(); if (T) { const id = ID(); Object.keys(S.drillMap || {}).forEach(k => { T[0][id + "-" + k] = S.drillMap[k][0]; T[1][S.drillMap[k][0]] = S.drillMap[k][1]; }); } } catch (e) {}
    const card = c && c.root && c.root.querySelector(".pc");
    if (!(b && b[0] && b[0]._sch)) { if (card) card.classList.remove("sch-tall"); return orig.apply(this, arguments); }
    // a part Les Petits does not have: let the engine open a fresh panel (it also tidies the previous part), then fill it
    if (card) { card.classList.add("sch-tall"); card.querySelectorAll(".pc-b > .pc-pn").forEach(x => x.dataset.old = "1"); }
    const r = orig.call(this, p, [{ type: "text", text: "x" }], c);
    const fresh = c.root.querySelectorAll(".pc-b > .pc-pn:not([data-old]):not(.out)"), box = fresh[fresh.length - 1];
    if (box) renderCustom(box, p);
    return r;
  };
}

// ------------------------------------------------------------------ results
const mean = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
export function results() {
  const sk = { speaking: mean(Object.values(S.say)), reading: mean(S.read), building: mean(S.build), writing: mean(S.write) };
  const vals = Object.values(sk).filter(v => v != null), avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  return { skills: sk, stars: avg >= 80 ? 3 : avg >= 55 ? 2 : 1 };
}
let saved = false;
export async function finish() {
  const r = results(); window.__schResult = r;
  if (saved) return r; saved = true;
  if (S.ctx && S.ctx.role === "student") { try { await api("/api/schools/progress", { method: "POST", body: { level: LEVEL, lesson: N, stars: r.stars, skills: r.skills } }); } catch (e) { saved = false; console.error("Could not save progress", e); } }
  return r;
}
