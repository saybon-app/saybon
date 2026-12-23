// Writing, redesigned (Dec 2026): the simple landing (Read > Type > From Memory > Start), a light card with progress bar,
// big answer box, on-screen French keyboard, green Check / grey Skip. Used by every writing lesson except the Schools game,
// which only gets the same landing (on the Schools picture background). Replaces the earlier spoken-intro screens. Safe to run again.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."); let problems = 0;
function load(rel) { const f = path.join(root, "public", ...rel.split("/")); if (!fs.existsSync(f)) { console.log("Not found, skipped: " + rel); return null; } let s = fs.readFileSync(f, "utf8"); const crlf = s.includes("\r\n"); return { f, crlf, s: s.replace(/\r\n/g, "\n") }; }
function save(o) { fs.writeFileSync(o.f, o.crlf ? o.s.replace(/\n/g, "\r\n") : o.s); }
const DESIGN_CSS = String.raw`
.wr2.v3{max-width:1000px;padding:58px 14px 14px;color:#14224f;font-family:'Nunito',Manrope,system-ui,sans-serif}
.wr2.v3 .card{background:rgba(250,251,255,.97);border:1.5px solid rgba(255,255,255,.9);border-radius:38px;padding:18px 30px 22px;box-shadow:0 22px 60px rgba(8,20,60,.38)}
.wr2.v3 .hd{display:flex;align-items:center;gap:16px;margin:0 0 6px}
.wr2.v3 .pill{flex:none;padding:10px 22px;border-radius:999px;background:#15306b;color:#fff;font:800 1.05rem Nunito,sans-serif;white-space:nowrap}
.wr2.v3 .pbar{flex:1;height:16px;border-radius:10px;background:#d9dbe8;overflow:hidden}.wr2.v3 .pbar i{display:block;height:100%;border-radius:10px;background:#2c9b34;transition:width .5s}
.wr2.v3 .pn{flex:none;font:800 1.15rem Nunito,sans-serif;color:#15306b}
.wr2.v3 .brand{flex:none;display:flex;align-items:center;gap:9px;padding:9px 20px 9px 12px;border-radius:999px;background:#15306b;color:#fff;font:800 1.15rem Nunito,sans-serif}
.wr2.v3 .brand i{width:28px;height:28px;border-radius:50%;background:linear-gradient(90deg,#1f4fd8 33%,#fff 33% 66%,#e23a2e 66%);border:2px solid #fff;display:inline-block}
.wr2.v3 .tag,.wr2.v3 .dots{display:none}
.wr2.v3 h2{font:800 clamp(1.5rem,3.6vw,2.2rem) Nunito,sans-serif;color:#14224f;margin:10px 0 4px}
.wr2.v3 .sub{font-size:1.02rem;color:#3a4a78;margin:0 auto 8px;opacity:1}
.wr2.v3 .model{display:inline-flex;align-items:center;gap:14px;font:800 clamp(1.15rem,2.8vw,1.6rem) Nunito,sans-serif;background:#cfeccb;color:#0d5a1c;padding:10px 26px 10px 12px;border-radius:999px;margin:6px 0 8px}
.wr2.v3 .model:before{content:"\2713";flex:none;width:46px;height:46px;border-radius:50%;background:#2c9b34;color:#fff;display:grid;place-items:center;font-size:1.6rem}
.wr2.v3 .model i{font-weight:700}
.wr2.v3 .en{color:#3a4a78;opacity:1}
.wr2.v3 .q{color:#14224f;font:800 clamp(1.25rem,3.2vw,1.9rem) Nunito,sans-serif;margin:8px 0}
.wr2.v3 input.t,.wr2.v3 textarea.t{background:#e8efff;border:3px solid #8fb0e8;border-radius:26px;color:#14224f;text-align:center;font:800 clamp(1.8rem,5vw,3rem) Nunito,sans-serif;padding:8px 18px;margin:6px 0 4px;caret-color:#1f4fd8}
.wr2.v3 textarea.t{text-align:left;font-size:clamp(1.2rem,3vw,1.7rem);min-height:96px}
.wr2.v3 input.t:focus,.wr2.v3 textarea.t:focus{border-color:#5a86e0;box-shadow:0 0 0 5px rgba(90,134,224,.25)}
.wr2.v3 .msg{color:#14224f;min-height:1.2em;margin:6px 0 4px}.wr2.v3 .msg b{color:#15306b}.wr2.v3 .msg .bad{color:#c2362b}.wr2.v3 .msg .good{color:#1f7a2b;font-weight:800}
.wr2.v3 .kb{display:flex;flex-direction:column;gap:7px;margin:8px auto 8px;max-width:820px;user-select:none;-webkit-user-select:none}
.wr2.v3 .kb .r{display:flex;gap:7px;justify-content:center}
.wr2.v3 .kb button{flex:1 1 0;max-width:86px;height:clamp(42px,6.6vh,60px);border-radius:14px;border:1.5px solid #cfd4e6;border-bottom-width:4px;background:#fff;color:#15306b;font:800 clamp(1.2rem,3vw,1.9rem) Nunito,sans-serif;cursor:pointer;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.wr2.v3 .kb button:active{transform:translateY(2px);border-bottom-width:2px;background:#eef2ff}
.wr2.v3 .kb button.fn{background:#dfe3f0;max-width:112px;flex-grow:1.4}.wr2.v3 .kb button.fn.on{background:#15306b;color:#fff}
.wr2.v3 .kb button.fn svg{width:44%;height:44%}
.wr2.v3 .kb .r.ac button{height:clamp(38px,6vh,48px);font-size:clamp(1rem,2.4vw,1.35rem);background:#f3f5fc}
.wr2.v3 .kb .r.ac button.sp{flex-grow:3.2;max-width:230px;background:#dfe3f0;font-size:.95rem}
.wr2.v3 .btns{gap:18px;margin-top:8px;align-items:center}
.wr2.v3 button.pri,.wr2.v3 button.sec{font:800 clamp(1.2rem,3vw,1.8rem) Nunito,sans-serif;border-radius:999px;border-width:0;padding:12px 40px;min-width:min(44%,330px)}
.wr2.v3 button.pri{background:linear-gradient(180deg,#2f9a37,#1f7a2b);color:#fff;box-shadow:0 5px 0 #165a20,0 12px 22px rgba(20,90,30,.3)}
.wr2.v3 #wChk:not(:disabled):after,.wr2.v3 #wNext:after{content:" \2713"}
.wr2.v3 button.sec{background:#dfe3f0;color:#15306b;box-shadow:0 5px 0 #c3c8da;min-width:min(26%,190px)}
.wr2.v3 .tray,.wr2.v3 .tl.dis{background:#e8efff;border-color:#8fb0e8}.wr2.v3 .tray .tl{background:#fff;border:1.5px solid #cfd4e6}
.wr2.v3 .tl{background:#e9e2ff;color:#14224f;box-shadow:0 3px 0 #c9c0ea}.wr2.v3 .tl.ok{background:#b9f0cf}.wr2.v3 .tl.no{background:#ffc9bf}
.wr2.v3 .cz{color:#14224f}.wr2.v3 .cz input{background:#e8efff;color:#14224f;border-bottom-color:#8fb0e8;font-weight:800}
.wr2.v3 .big{color:#1f7a2b}.wr2.v3 .box{background:#eef2fb;border-color:#d4dbef;color:#14224f}.wr2.v3 .box h4{color:#15306b}.wr2.v3 .row{border-top-color:#d4dbef}
.wr2.v3 .ptr div{background:#eef2fb;border-color:#d4dbef;color:#14224f}.wr2.v3 .ptr b{color:#15306b}
@media(max-width:600px){.wr2.v3{padding:58px 8px 14px}.wr2.v3 .card{padding:12px 12px 14px;border-radius:26px}.wr2.v3 .brand{display:none}.wr2.v3 .pill{padding:7px 14px;font-size:.9rem}.wr2.v3 .kb{gap:5px}.wr2.v3 .kb .r{gap:4px}.wr2.v3 .kb button{border-radius:10px;height:clamp(40px,6.2vh,50px);font-size:1.15rem}.wr2.v3 .btns{gap:10px}.wr2.v3 button.pri,.wr2.v3 button.sec{padding:10px 20px}}
`;
const KB_JS = String.raw`  /*SBWD*/
  var KB_ROWS = [["a","z","e","r","t","y","u","i","o","p"],["q","s","d","f","g","h","j","k","l","m"],["w","x","c","v","b","n",";","'"]], KB_AC = ["é","è","ê","à","â","ç","î","ô","ù","û","œ","ë","ï"];
  var SHIFT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 4l8 9h-5v6H9v-6H4z"/></svg>', BACK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z"/><path d="M12 9l5 6M17 9l-5 6"/></svg>';
  function accBar() {
    var r = function(a) { return '<div class="r">' + a + "</div>"; }, k = function(c) { return '<button type="button" data-a="' + c + '">' + c + "</button>"; };
    return '<div class="kb">' + r(KB_ROWS[0].map(k).join("")) + r(KB_ROWS[1].map(k).join("")) + r('<button type="button" class="fn" data-f="shift" aria-label="Shift">' + SHIFT_SVG + "</button>" + KB_ROWS[2].map(k).join("") + '<button type="button" class="fn" data-f="back" aria-label="Delete">' + BACK_SVG + "</button>") +
      '<div class="r ac">' + KB_AC.map(k).join("") + '<button type="button" class="sp" data-a=" ">' + (opts.lang === "fr" ? "espace" : "space") + "</button></div></div>";
  }
  function bindAcc(getEl) {
    var up = false, sh = root.querySelector('.kb [data-f="shift"]');
    root.querySelectorAll(".wr2 input.t,.wr2 textarea.t,.cz input").forEach(function(e) { e.setAttribute("inputmode", "none"); });
    function put(txt) { var el = getEl(); if (!el || el.disabled) return; var s = el.selectionStart == null ? el.value.length : el.selectionStart, e2 = el.selectionEnd == null ? s : el.selectionEnd; el.setRangeText(txt, s, e2, "end"); el.focus(); el.dispatchEvent(new Event("input", { bubbles: true })); }
    function back() { var el = getEl(); if (!el || el.disabled) return; var s = el.selectionStart == null ? el.value.length : el.selectionStart, e2 = el.selectionEnd == null ? s : el.selectionEnd; if (s !== e2) el.setRangeText("", s, e2, "end"); else if (s > 0) el.setRangeText("", s - 1, s, "end"); el.focus(); }
    root.querySelectorAll(".kb button").forEach(function(b) {
      b.addEventListener("pointerdown", function(e) { e.preventDefault(); });
      b.onclick = function() { var f = b.getAttribute("data-f"); if (f === "shift") { up = !up; sh.classList.toggle("on", up); return; } if (f === "back") { back(); return; } var a = b.getAttribute("data-a"); put(up ? a.toUpperCase() : a); if (up) { up = false; sh.classList.remove("on"); } };
    });
  }
`;
function fixEngine(o) {
  let s = o.s;
  if (s.includes("/*SBWD*/")) { console.log("Already done: levels/writing-engine.js"); return false; }
  const edits = [];
  // 1. extra style
  edits.push([/  document\.head\.appendChild\(s\);\n\}\nvar S = \{/, () => "  document.head.appendChild(s);\n  var s3 = document.createElement(\"style\"); s3.id = \"wr3-style\"; s3.textContent = " + JSON.stringify(DESIGN_CSS) + "; document.head.appendChild(s3);\n}\nvar S = {"]);
  // 2. frame with header
  edits.push([/root\.innerHTML = '<div class="wr2"><div class="card"><p class="tag">' \+ esc\(tag \|\| L\.tag\) \+ '<\/p>' \+ \(idx >= 0 \? '<div class="dots">' \+ dots \+ "<\/div>" : ""\) \+ inner \+ "<\/div><\/div>";/, () =>
    "var lvT = String(key).split(\"-\")[0].toUpperCase(), pct = idx >= 0 ? Math.round((idx + 1) / Math.max(1, total) * 100) : 100;\n    root.innerHTML = '<div class=\"wr2 v3\"><div class=\"card\"><div class=\"hd\"><span class=\"pill\">' + esc(lvT) + ' \\u00b7 ' + (opts.lang === \"fr\" ? \"\\u00c9criture\" : \"Writing\") + '</span>' + (idx >= 0 ? '<span class=\"pbar\"><i style=\"width:' + pct + '%\"></i></span><span class=\"pn\">' + (idx + 1) + ' / ' + total + '</span>' : '<span class=\"pbar\"><i style=\"width:100%\"></i></span>') + '<span class=\"brand\"><i></i>SayBon</span></div><p class=\"tag\">' + esc(tag || L.tag) + '</p>' + inner + \"</div></div>\";"]);
  // 3. keyboard replaces accBar + bindAcc
  edits.push([/  function accBar\(\) \{[^\n]*\n  function bindAcc\(getEl\) \{[^\n]*\n/, () => KB_JS]);
  // 4. copy model pill
  edits.push([/'<div class="model">' \+ esc\(it\.fr\) \+ "<\/div>" \+ \(it\.en \? '<div class="en">' \+ esc\(it\.en\) \+ "<\/div>" : ""\)/, () => "'<div class=\"model\"><span>' + esc(it.fr) + (it.en ? ' \\u2013 <i>' + esc(it.en) + '</i>' : '') + '</span></div>'"]);
  // 5. landing instead of the old introductions
  edits.push([/  \/\* ---- intro with pointers ---- \*\/\n[\s\S]*?await waitClick\(\[\["#wGo", 1\]\]\);\n(  try \{ window\.SBWI && window\.SBWI\.stop\(\); \} catch \(e\) \{\}\n)?/, () => "  /* ---- the one simple landing ---- */\n  try { var WL = await import(\"/js/write-landing.js?v=1\"); await WL.show({ root: root, kind: \"reg\", lang: opts.lang === \"fr\" ? \"fr\" : \"en\", tag: String(key).split(\"-\")[0].toUpperCase() + \" \\u00b7 \" + (opts.lang === \"fr\" ? \"\\u00c9criture\" : \"Writing\"), lesson: String(key).split(\"-\").pop() }); } catch (e) {}\n"]);
  // old spoken-intro variant begins with the SBWA line instead of the comment
  const spoken = /  \/\*SBWA\*\/ try \{ if \(!window\.SBWI\)[\s\S]*?await waitClick\(\[\["#wGo", 1\]\]\);\n  try \{ window\.SBWI && window\.SBWI\.stop\(\); \} catch \(e\) \{\}\n/;
  if (spoken.test(s)) s = s.replace(spoken, "  /* ---- intro with pointers ---- */\n  frame('x');\n  await waitClick([[\"#wGo\", 1]]);\n");
  for (const [re, fn] of edits) { if (!re.test(s)) { console.log("PROBLEM in writing-engine.js: step not found: " + String(re).slice(0, 60)); problems++; return false; } s = s.replace(re, fn); }
  o.s = s; return true;
}
const E = load("levels/writing-engine.js");
if (E && fixEngine(E)) { save(E); console.log("New writing design added: levels/writing-engine.js"); }
const W = load("schools/write-lesson.js");
if (W) {
  if (W.s.includes("/*SBWD*/")) console.log("Already done: schools/write-lesson.js");
  else {
    const re = /function welcome\(\) \{[\s\S]*?\n\}\n(?=function begin\()/;
    if (!re.test(W.s)) { console.log("PROBLEM in write-lesson.js: welcome not found"); problems++; }
    else {
      W.s = W.s.replace(re, () => "/*SBWD*/ function welcome() { import(\"/js/write-landing.js?v=1\").then(function (WL) { return WL.show({ root: root, kind: \"sch\", lang: \"en\", tag: LV.toUpperCase() + \" \\u00b7 Writing\", bg: true, lesson: N }); }).then(function () { begin(); }).catch(function () { begin(); }); }\n");
      save(W); console.log("New writing landing added: schools/write-lesson.js");
    }
  }
}
if (problems) process.exit(1);
