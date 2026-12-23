/* SayBon writing practice (typed). Runs after a reading lesson: copy it, remember it (or complete it), write it yourself.
   Learners TYPE, with an on-screen row of French letters; nothing is drawn with a finger.
   Data: /levels/writing-data.json, key "<level>-<lesson>" (built by tools/writing/build-writing.mjs from the lessons that came before).
   Usage: const ok = await runWriting({ root, key, lang: "en"|"fr" })  ->  true when finished, false when this lesson has no set. */
var STYLE_ID = "wr2-style";
function css() {
  if (document.getElementById(STYLE_ID)) return;
  if (!document.getElementById("rd-fonts") && !document.getElementById("wr-fonts")) { var l = document.createElement("link"); l.id = "wr-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&family=Nunito:wght@500;600;700&display=swap"; document.head.appendChild(l); }
  var s = document.createElement("style"); s.id = STYLE_ID;
  s.textContent = `
.wr2{max-width:720px;margin:0 auto;padding:78px 16px 40px;color:#fff;font-family:'Nunito',system-ui,sans-serif;text-align:center}
.wr2 *{box-sizing:border-box}
.wr2 .tag{font:600 .8rem 'Fredoka','Nunito',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#f3d48a;margin:0 0 6px}
.wr2 h2{font:600 clamp(1.5rem,5vw,2.1rem) 'Fredoka','Nunito',sans-serif;margin:0 0 6px;letter-spacing:.01em}
.wr2 .sub{font-size:1.02rem;line-height:1.5;opacity:.92;margin:0 auto 14px;max-width:560px}
.wr2 .card{background:rgba(14,18,48,.62);border:1px solid rgba(255,255,255,.2);border-radius:26px;padding:22px 18px 20px;box-shadow:0 16px 44px rgba(0,0,0,.32)}
.wr2 .dots{display:flex;gap:6px;justify-content:center;margin:0 0 14px;flex-wrap:wrap}
.wr2 .dots i{width:22px;height:6px;border-radius:6px;background:rgba(255,255,255,.22)}
.wr2 .dots i.on{background:#f3d48a}.wr2 .dots i.done{background:#8fe3b0}
.wr2 .model{font:500 clamp(1.4rem,4.4vw,1.9rem) 'Fredoka','Nunito',sans-serif;line-height:1.35;margin:8px 0 2px;padding:12px 14px;border-radius:18px;background:#fbf8ef;color:#2a2347}
.wr2 .en{font-size:.98rem;opacity:.85;margin:6px 0 12px}
.wr2 .q{font:500 clamp(1.25rem,4vw,1.7rem) 'Fredoka','Nunito',sans-serif;line-height:1.4;margin:6px 0 4px}
.wr2 input.t,.wr2 textarea.t{width:100%;font:600 clamp(1.15rem,3.6vw,1.45rem) 'Nunito',sans-serif;color:#2a2347;background:#fffdf7;border:3px solid #f3d48a;border-radius:16px;padding:12px 14px;outline:none;margin-top:6px}
.wr2 textarea.t{min-height:112px;resize:vertical;text-align:left}
.wr2 input.t:focus,.wr2 textarea.t:focus{border-color:#ffe9a8;box-shadow:0 0 0 4px rgba(243,212,138,.3)}
.wr2 .acc{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0 4px}
.wr2 .acc button{min-width:42px;height:42px;border-radius:13px;border:1.5px solid rgba(243,212,138,.7);background:rgba(255,255,255,.08);color:#fff;font:600 1.15rem 'Nunito',sans-serif;cursor:pointer;padding:0 8px}
.wr2 .acc button:active{background:rgba(243,212,138,.35)}
.wr2 .msg{min-height:1.6em;font-size:1.02rem;line-height:1.5;margin:10px 0 2px}
.wr2 .msg b{color:#f3d48a}.wr2 .msg .bad{color:#ffb4a8}.wr2 .msg .good{color:#8fe3b0}
.wr2 .btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px}
.wr2 button.pri,.wr2 button.sec{font:600 1rem 'Fredoka','Nunito',sans-serif;border-radius:999px;padding:12px 26px;cursor:pointer;border:1.5px solid #f3d48a}
.wr2 button.pri{background:#f3d48a;color:#2a2347}.wr2 button.sec{background:transparent;color:#fff}
.wr2 button:disabled{opacity:.45;cursor:default}.wr2 .tl:disabled{opacity:1;color:#2a2347}
.wr2 .tray,.wr2 .bank{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0;min-height:54px}
.wr2 .tray{padding:10px;border-radius:16px;background:#fffdf7;border:3px solid #f3d48a;min-height:64px}
.wr2 .tl{min-width:46px;height:46px;border-radius:14px;border:0;background:#f3d48a;color:#2a2347;font:600 1.25rem 'Fredoka','Nunito',sans-serif;cursor:pointer;padding:0 12px;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.wr2 .tray .tl{background:#e8def7}.wr2 .tl.ok{background:#b9f0cf}.wr2 .tl.no{background:#ffc9bf}
.wr2 .gap{width:16px}
.wr2 .cz{font:500 clamp(1.2rem,3.8vw,1.6rem) 'Fredoka','Nunito',sans-serif;line-height:2.1;margin:8px 0}
.wr2 .cz input{width:7.5em;max-width:40vw;font:600 1.1rem 'Nunito',sans-serif;border:0;border-bottom:3px solid #f3d48a;background:rgba(255,255,255,.12);color:#fff;text-align:center;border-radius:8px 8px 0 0;padding:2px 4px;outline:none}
.wr2 .cz input.bad{border-color:#ff9e8e}.wr2 .cz input.ok{border-color:#8fe3b0}
.wr2 .big{font:600 3rem 'Fredoka','Nunito',sans-serif;color:#f3d48a;margin:4px 0}
.wr2 .row{display:flex;justify-content:space-between;gap:10px;text-align:left;padding:8px 2px;border-top:1px solid rgba(255,255,255,.14);font-size:.98rem}
.wr2 .row b{font-weight:700}.wr2 .row s{opacity:.6}
.wr2 .box{text-align:left;margin:14px 0 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:.98rem;line-height:1.55}
.wr2 .box h4{margin:0 0 6px;font:600 .8rem 'Fredoka','Nunito',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#f3d48a}
.wr2 .box ol,.wr2 .box ul{margin:4px 0 0 18px;padding:0}
.wr2 .ptr{display:grid;gap:8px;text-align:left;margin:12px 0}
.wr2 .ptr div{padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.14);font-size:.98rem;line-height:1.45}
.wr2 .ptr b{color:#f3d48a}
@media(max-width:560px){.wr2{padding:70px 10px 30px}.wr2 .card{padding:18px 12px}.wr2 .acc{gap:5px}.wr2 .acc button{min-width:38px;height:38px;font-size:1.05rem}}
`;
  document.head.appendChild(s);
  var s3 = document.createElement("style"); s3.id = "wr3-style"; s3.textContent = "\n.wr2.v3{max-width:1000px;padding:58px 14px 14px;color:#14224f;font-family:'Nunito',Manrope,system-ui,sans-serif}\n.wr2.v3 .card{background:rgba(250,251,255,.97);border:1.5px solid rgba(255,255,255,.9);border-radius:38px;padding:18px 30px 22px;box-shadow:0 22px 60px rgba(8,20,60,.38)}\n.wr2.v3 .hd{display:flex;align-items:center;gap:16px;margin:0 0 6px}\n.wr2.v3 .pill{flex:none;padding:10px 22px;border-radius:999px;background:#15306b;color:#fff;font:800 1.05rem Nunito,sans-serif;white-space:nowrap}\n.wr2.v3 .pbar{flex:1;height:16px;border-radius:10px;background:#d9dbe8;overflow:hidden}.wr2.v3 .pbar i{display:block;height:100%;border-radius:10px;background:#2c9b34;transition:width .5s}\n.wr2.v3 .pn{flex:none;font:800 1.15rem Nunito,sans-serif;color:#15306b}\n.wr2.v3 .brand{flex:none;display:flex;align-items:center;gap:9px;padding:9px 20px 9px 12px;border-radius:999px;background:#15306b;color:#fff;font:800 1.15rem Nunito,sans-serif}\n.wr2.v3 .brand i{width:28px;height:28px;border-radius:50%;background:linear-gradient(90deg,#1f4fd8 33%,#fff 33% 66%,#e23a2e 66%);border:2px solid #fff;display:inline-block}\n.wr2.v3 .tag,.wr2.v3 .dots{display:none}\n.wr2.v3 h2{font:800 clamp(1.5rem,3.6vw,2.2rem) Nunito,sans-serif;color:#14224f;margin:10px 0 4px}\n.wr2.v3 .sub{font-size:1.02rem;color:#3a4a78;margin:0 auto 8px;opacity:1}\n.wr2.v3 .model{display:inline-flex;align-items:center;gap:14px;font:800 clamp(1.15rem,2.8vw,1.6rem) Nunito,sans-serif;background:#cfeccb;color:#0d5a1c;padding:10px 26px 10px 12px;border-radius:999px;margin:6px 0 8px}\n.wr2.v3 .model:before{content:\"\\2713\";flex:none;width:46px;height:46px;border-radius:50%;background:#2c9b34;color:#fff;display:grid;place-items:center;font-size:1.6rem}\n.wr2.v3 .model i{font-weight:700}\n.wr2.v3 .en{color:#3a4a78;opacity:1}\n.wr2.v3 .q{color:#14224f;font:800 clamp(1.25rem,3.2vw,1.9rem) Nunito,sans-serif;margin:8px 0}\n.wr2.v3 input.t,.wr2.v3 textarea.t{background:#e8efff;border:3px solid #8fb0e8;border-radius:26px;color:#14224f;text-align:center;font:800 clamp(1.8rem,5vw,3rem) Nunito,sans-serif;padding:8px 18px;margin:6px 0 4px;caret-color:#1f4fd8}\n.wr2.v3 textarea.t{text-align:left;font-size:clamp(1.2rem,3vw,1.7rem);min-height:96px}\n.wr2.v3 input.t:focus,.wr2.v3 textarea.t:focus{border-color:#5a86e0;box-shadow:0 0 0 5px rgba(90,134,224,.25)}\n.wr2.v3 .msg{color:#14224f;min-height:1.2em;margin:6px 0 4px}.wr2.v3 .msg b{color:#15306b}.wr2.v3 .msg .bad{color:#c2362b}.wr2.v3 .msg .good{color:#1f7a2b;font-weight:800}\n.wr2.v3 .kb{display:flex;flex-direction:column;gap:7px;margin:8px auto 8px;max-width:820px;user-select:none;-webkit-user-select:none}\n.wr2.v3 .kb .r{display:flex;gap:7px;justify-content:center}\n.wr2.v3 .kb button{flex:1 1 0;max-width:86px;height:clamp(42px,6.6vh,60px);border-radius:14px;border:1.5px solid #cfd4e6;border-bottom-width:4px;background:#fff;color:#15306b;font:800 clamp(1.2rem,3vw,1.9rem) Nunito,sans-serif;cursor:pointer;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}\n.wr2.v3 .kb button:active{transform:translateY(2px);border-bottom-width:2px;background:#eef2ff}\n.wr2.v3 .kb button.fn{background:#dfe3f0;max-width:112px;flex-grow:1.4}.wr2.v3 .kb button.fn.on{background:#15306b;color:#fff}\n.wr2.v3 .kb button.fn svg{width:44%;height:44%}\n.wr2.v3 .kb .r.ac button{height:clamp(38px,6vh,48px);font-size:clamp(1rem,2.4vw,1.35rem);background:#f3f5fc}\n.wr2.v3 .kb .r.ac button.sp{flex-grow:3.2;max-width:230px;background:#dfe3f0;font-size:.95rem}\n.wr2.v3 .btns{gap:18px;margin-top:8px;align-items:center}\n.wr2.v3 button.pri,.wr2.v3 button.sec{font:800 clamp(1.2rem,3vw,1.8rem) Nunito,sans-serif;border-radius:999px;border-width:0;padding:12px 40px;min-width:min(44%,330px)}\n.wr2.v3 button.pri{background:linear-gradient(180deg,#2f9a37,#1f7a2b);color:#fff;box-shadow:0 5px 0 #165a20,0 12px 22px rgba(20,90,30,.3)}\n.wr2.v3 #wChk:not(:disabled):after,.wr2.v3 #wNext:after{content:\" \\2713\"}\n.wr2.v3 button.sec{background:#dfe3f0;color:#15306b;box-shadow:0 5px 0 #c3c8da;min-width:min(26%,190px)}\n.wr2.v3 .tray,.wr2.v3 .tl.dis{background:#e8efff;border-color:#8fb0e8}.wr2.v3 .tray .tl{background:#fff;border:1.5px solid #cfd4e6}\n.wr2.v3 .tl{background:#e9e2ff;color:#14224f;box-shadow:0 3px 0 #c9c0ea}.wr2.v3 .tl.ok{background:#b9f0cf}.wr2.v3 .tl.no{background:#ffc9bf}\n.wr2.v3 .cz{color:#14224f}.wr2.v3 .cz input{background:#e8efff;color:#14224f;border-bottom-color:#8fb0e8;font-weight:800}\n.wr2.v3 .big{color:#1f7a2b}.wr2.v3 .box{background:#eef2fb;border-color:#d4dbef;color:#14224f}.wr2.v3 .box h4{color:#15306b}.wr2.v3 .row{border-top-color:#d4dbef}\n.wr2.v3 .ptr div{background:#eef2fb;border-color:#d4dbef;color:#14224f}.wr2.v3 .ptr b{color:#15306b}\n@media(max-width:600px){.wr2.v3{padding:58px 8px 14px}.wr2.v3 .card{padding:12px 12px 14px;border-radius:26px}.wr2.v3 .brand{display:none}.wr2.v3 .pill{padding:7px 14px;font-size:.9rem}.wr2.v3 .kb{gap:5px}.wr2.v3 .kb .r{gap:4px}.wr2.v3 .kb button{border-radius:10px;height:clamp(40px,6.2vh,50px);font-size:1.15rem}.wr2.v3 .btns{gap:10px}.wr2.v3 button.pri,.wr2.v3 button.sec{padding:10px 20px}}\n"; document.head.appendChild(s3);
}
var S = {
  en: {
    tag: "Writing practice", title: "Now let's write it", sub: "You just read it. Now type it, so your eyes and your fingers learn the spelling too.",
    pT: "Before you type", p1: "<b>Accents matter.</b> é, è, à, ç change the word. Use the letter row under the box. A missing accent counts as a small slip, not a failure.",
    p2: "<b>Apostrophes and spaces.</b> j'ai, l'eau, s'il vous plaît: the apostrophe has no space after it.", p3: "<b>Silent endings.</b> Many French words end in letters you do not hear (s, t, ent). Write them anyway.",
    go: "Let's write", copy: "Copy it", copyH: "Look at it, then type it exactly.", rec: "Remember it", recH: "Type this in French, from memory.", clz: "Complete it", clzH: "Type the missing words.", free: "Write it yourself", freeH: "In your own words.",
    check: "Check", next: "Next", hint: "Show me the first word", reveal: "Here it is", type: "Type here", gapPh: "…",
    ok: "Très bien !", almost: "So close! Check the accents.", wrong1: "Not quite. Check the words marked.", wrong2: "Almost there. Look at the model once more.", tooShort: "Write a little more: try {n} words or more.", empty: "Type something first.",
    aim: "Aim for “{w}”.", typed: "You typed", freeOk: "Lovely. Here is one way to say it:", freeThin: "Good try. Here is one way to say it, compare it with yours:", tryAgain: "Try again",
    doneT: "Writing done", score: "Your writing score", fixedT: "Corrected on your own", stillT: "Still to work on", model: "Model",
    workT: "What to work on", howT: "How to work on it", how1: "1. Look at the word, then cover it and type it again.", how2: "2. Say the word out loud as you type each letter.", how3: "3. Write the whole sentence once more from memory.",
    accW: "Accents: {l}. Say the vowel, then pick the right letter from the row.", spW: "Spelling: {w}", noneW: "Nothing to fix. Your spelling was spot on.",
    cont: "Continue", again: "Write again", all: "All your accents were right."
  },
  fr: {
    tag: "Pratique de l'écriture", title: "À vous d'écrire", sub: "Vous venez de le lire. Maintenant, tapez-le : l'œil et la main apprennent aussi l'orthographe.",
    pT: "Avant d'écrire", p1: "<b>Les accents comptent.</b> é, è, à, ç changent le mot. Utilisez la rangée de lettres sous la zone. Un accent oublié est une petite étourderie.",
    p2: "<b>Apostrophes et espaces.</b> j'ai, l'eau, s'il vous plaît : pas d'espace après l'apostrophe.", p3: "<b>Terminaisons muettes.</b> Beaucoup de mots finissent par des lettres qu'on n'entend pas (s, t, ent). Écrivez-les.",
    go: "J'écris", copy: "Copiez", copyH: "Regardez, puis tapez exactement.", rec: "De mémoire", recH: "Tapez cette phrase de mémoire.", clz: "Complétez", clzH: "Tapez les mots manquants.", free: "Écrivez vous-même", freeH: "Avec vos propres mots.",
    check: "Vérifier", next: "Suivant", hint: "Montrer le premier mot", reveal: "Voici la réponse", type: "Tapez ici", gapPh: "…",
    ok: "Très bien !", almost: "Presque ! Vérifiez les accents.", wrong1: "Pas tout à fait. Regardez les mots signalés.", wrong2: "Presque. Regardez encore le modèle.", tooShort: "Écrivez un peu plus : essayez {n} mots ou plus.", empty: "Tapez d'abord quelque chose.",
    aim: "Visez « {w} ».", typed: "Vous avez tapé", freeOk: "Très bien. Voici une façon de le dire :", freeThin: "Bon essai. Voici une façon de le dire, comparez avec la vôtre :", tryAgain: "Réessayer",
    doneT: "Écriture terminée", score: "Votre score d'écriture", fixedT: "Corrigé par vous-même", stillT: "À travailler encore", model: "Modèle",
    workT: "À travailler", howT: "Comment le travailler", how1: "1. Regardez le mot, puis cachez-le et retapez-le.", how2: "2. Dites le mot à voix haute en tapant chaque lettre.", how3: "3. Réécrivez toute la phrase de mémoire.",
    accW: "Accents : {l}. Dites la voyelle, puis choisissez la bonne lettre dans la rangée.", spW: "Orthographe : {w}", noneW: "Rien à corriger. Votre orthographe était parfaite.",
    cont: "Continuer", again: "Écrire encore", all: "Tous vos accents étaient justes."
  }
};
var ACC = ["é", "è", "ê", "ë", "à", "â", "î", "ï", "ô", "ù", "û", "ü", "ç", "œ", "æ", "’", "«", "»"];
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function(c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function norm(s) { return String(s).replace(/[’‘`´]/g, "'").replace(/ /g, " ").replace(/\s+/g, " ").trim(); }
function core(s) { return norm(s).replace(/\s*(\.{2,}|…)\s*$/, "").replace(/\s*[?!.,;:]+\s*$/, "").replace(/\s+([?!:;,.])/g, "$1").toLowerCase(); }
function bare(s) { return core(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae"); }
function toks(s) { return core(s).split(/\s+/).filter(Boolean); }
/* word-by-word comparison (longest common run), so one wrong word does not mark everything after it */
function diff(got, want) {
  var g = toks(got), w = toks(want), n = g.length, m = w.length, i, j, T = [];
  for (i = 0; i <= n; i++) { T.push(new Array(m + 1).fill(0)); }
  for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) T[i][j] = g[i] === w[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  var res = [], bad = [], extra = []; i = 0; j = 0;
  while (i < n && j < m) { if (g[i] === w[j]) { res.push({ t: g[i], ok: true }); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) { extra.push(g[i]); res.push({ t: g[i], ok: false }); i++; } else { bad.push({ want: w[j], got: "" }); j++; } }
  while (i < n) { extra.push(g[i]); res.push({ t: g[i], ok: false }); i++; } while (j < m) { bad.push({ want: w[j], got: "" }); j++; }
  /* pair each stray typed word with a missing one that looks the same (spelling or accent slip) */
  var pairs = [], accOnly = true, left = bad.slice(), ex = extra.slice();
  ex.forEach(function(e) { var k = left.findIndex(function(b) { return bare(b.want) === bare(e) || sim(b.want, e) >= .6; }); if (k >= 0) { var b = left.splice(k, 1)[0]; pairs.push({ want: b.want, got: e, accent: bare(b.want) === bare(e) }); } });
  pairs.forEach(function(p) { if (!p.accent) accOnly = false; });
  var exact = core(got) === core(want);
  var accentOnly = !exact && bare(got) === bare(want);
  return { exact: exact, accentOnly: accentOnly, res: res, pairs: pairs, missing: left, extra: ex.filter(function(e) { return !pairs.some(function(p) { return p.got === e; }); }) };
}
function sim(a, b) { var n = Math.max(a.length, b.length); if (!n) return 1; var d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; } for (var j = 1; j <= b.length; j++) d[0][j] = j; for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return 1 - d[a.length][b.length] / n; }
function accentLetters(got, want) { var out = {}; var a = want.toLowerCase(), b = got.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); for (var i = 0; i < a.length; i++) { var c = a[i]; if (/[àâäçéèêëîïôöùûüœæ]/.test(c)) { out[c] = (out[c] || 0) + 1; } } return Object.keys(out); }

export async function runWriting(opts) {
  var root = opts.root, key = opts.key, L = S[opts.lang === "fr" ? "fr" : "en"], D = null, C = null;
  try { D = await (await fetch("/levels/writing-data.json?t=" + Date.now())).json(); C = D[key]; } catch (e) {}
  if (!C) return false;
  css();
  if (C.lang && S[C.lang]) L = S[C.lang];
  var items = [];
  (C.copy || []).forEach(function(x) { items.push({ k: "copy", fr: x.fr, en: x.en }); });
  (C.recall || []).forEach(function(x) { items.push({ k: "rec", fr: x.fr, en: x.en }); });
  (C.cloze || []).forEach(function(x) { items.push({ k: "clz", fr: x.text, hide: x.hide, en: x.en }); });
  (C.tiles || []).forEach(function(x) { items.push({ k: "tile", fr: x.fr, en: x.en, em: x.em, kind: x.k }); });
  if (C.free) items.push({ k: "free", prompt: C.free.prompt, hint: C.free.hint, model: C.free.model, keys: C.free.keys || [], summary: C.free.summary });
  var total = items.length, scores = [], weak = { acc: {}, words: [], fixed: [], still: [] };

  function frame(inner, idx, tag) {
    var dots = ""; for (var i = 0; i < total; i++) dots += '<i class="' + (i < idx ? "done" : i === idx ? "on" : "") + '"></i>';
    var lvT = String(key).split("-")[0].toUpperCase(), pct = idx >= 0 ? Math.round((idx + 1) / Math.max(1, total) * 100) : 100;
    root.innerHTML = '<div class="wr2 v3"><div class="card"><div class="hd"><span class="pill">' + esc(lvT) + ' \u00b7 ' + (opts.lang === "fr" ? "\u00c9criture" : "Writing") + '</span>' + (idx >= 0 ? '<span class="pbar"><i style="width:' + pct + '%"></i></span><span class="pn">' + (idx + 1) + ' / ' + total + '</span>' : '<span class="pbar"><i style="width:100%"></i></span>') + '<span class="brand"><i></i>SayBon</span></div><p class="tag">' + esc(tag || L.tag) + '</p>' + inner + "</div></div>";
    try { window.scrollTo({ top: 0 }); } catch (e) {}
  }
  /*SBWD*/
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
  function waitClick(btns) { return new Promise(function(res) { btns.forEach(function(p) { var el = root.querySelector(p[0]); if (el) el.onclick = function() { res(p[1]); }; }); }); }
  function note(g, want) { /* remember which accents slipped */
    if (bare(g) !== bare(want)) return; var a = core(g), b = core(want), i;
    if (a.length === b.length) { for (i = 0; i < b.length; i++) if (a[i] !== b[i] && /[àâäçéèêëîïôöùûüœæ]/.test(b[i])) weak.acc[b[i]] = (weak.acc[b[i]] || 0) + 1; }
    else accentLetters(g, want).forEach(function(c) { weak.acc[c] = (weak.acc[c] || 0) + 1; });
  }
  function feedbackHtml(d) {
    var h = '<div class="msg">';
    if (d.accentOnly) h += '<span class="bad">' + L.almost + "</span>"; else if (d.pairs.length || d.missing.length || d.extra.length) { var bits = d.pairs.map(function(p) { return L.aim.replace("{w}", "<b>" + esc(p.want) + "</b>"); }).concat(d.missing.map(function(m) { return L.aim.replace("{w}", "<b>" + esc(m.want) + "</b>"); })); h += '<span class="bad">' + L.wrong1 + "</span> " + bits.slice(0, 3).join(" "); }
    return h + "</div>";
  }

  /* ---- the one simple landing ---- */
  try { var WL = await import("/js/write-landing.js?v=1"); await WL.show({ root: root, kind: "reg", lang: opts.lang === "fr" ? "fr" : "en", tag: String(key).split("-")[0].toUpperCase() + " \u00b7 " + (opts.lang === "fr" ? "\u00c9criture" : "Writing"), lesson: String(key).split("-").pop() }); } catch (e) {}

  /* ---- one item at a time ---- */
  async function itemTyped(it, idx) {
    var isCopy = it.k === "copy", head = isCopy ? L.copy : L.rec, sub = isCopy ? L.copyH : L.recH, tries = 0, hinted = false, firstWrong = null;
    frame('<h2>' + head + '</h2><p class="sub">' + sub + "</p>" + (isCopy ? '<div class="model"><span>' + esc(it.fr) + (it.en ? ' \u2013 <i>' + esc(it.en) + '</i>' : '') + '</span></div>' : '<div class="q">' + esc(it.en || it.fr) + "</div>") +
      '<input class="t" id="wIn" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + L.type + '">' + accBar() + '<div id="wMsg"></div><div class="btns"><button class="pri" id="wChk">' + L.check + "</button>" + (isCopy ? "" : '<button class="sec" id="wHint">' + L.hint + "</button>") + '<button class="sec" id="wNext" style="display:none">' + L.next + "</button></div>", idx);
    var inp = root.querySelector("#wIn"), msg = root.querySelector("#wMsg"); inp.focus(); bindAcc(function() { return inp; });
    var hb = root.querySelector("#wHint"); if (hb) hb.onclick = function() { hinted = true; msg.innerHTML = '<div class="msg">' + esc(it.fr.split(" ")[0]) + " …</div>"; hb.disabled = true; inp.focus(); };
    return new Promise(function(res) {
      function finish(sc, how) { scores.push(sc); root.querySelector("#wChk").style.display = "none"; if (hb) hb.style.display = "none"; inp.disabled = true; root.querySelector("#wNext").style.display = ""; root.querySelector("#wNext").onclick = res; try { root.querySelector("#wNext").focus(); } catch (e) {} }
      function go() {
        if (!norm(inp.value)) { msg.innerHTML = '<div class="msg">' + L.empty + "</div>"; return; }
        tries++; var d = diff(inp.value, it.fr);
        if (d.exact) { var sc = tries === 1 ? (hinted ? 85 : 100) : tries === 2 ? 75 : 55; if (tries > 1) weak.fixed.push(it.fr); msg.innerHTML = '<div class="msg"><span class="good">' + L.ok + "</span> " + (tries > 1 ? "" : "") + "</div>"; finish(sc); return; }
        if (firstWrong == null) { firstWrong = inp.value; note(inp.value, it.fr, tries); (d.pairs.filter(function(p) { return !p.accent; }).map(function(p) { return p.want; }).concat(d.missing.map(function(m) { return m.want; }))).slice(0, 3).forEach(function(w) { if (weak.words.indexOf(w) < 0) weak.words.push(w); }); }
        if (tries >= 3) { msg.innerHTML = '<div class="msg">' + L.reveal + ': <b>' + esc(it.fr) + "</b></div>"; weak.still.push(it.fr); finish(30); return; }
        msg.innerHTML = feedbackHtml(d); inp.focus();
      }
      root.querySelector("#wChk").onclick = go; inp.addEventListener("keydown", function(e) { if (e.key === "Enter") { e.preventDefault(); if (root.querySelector("#wChk").style.display !== "none") go(); } });
    });
  }
  async function itemCloze(it, idx) {
    var parts = it.fr.split(/\s+/), tries = 0, hide = it.hide;
    var html = parts.map(function(w, i) { var p = hide.indexOf(i); if (p < 0) return esc(w); var pre = (w.match(/^[«"(]+/) || [""])[0], post = (w.match(/[.,;:!?»")…]+$/) || [""])[0]; return esc(pre) + '<input data-g="' + p + '" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + L.gapPh + '">' + esc(post); }).join(" ");
    frame('<h2>' + L.clz + '</h2><p class="sub">' + L.clzH + '</p><div class="cz">' + html + "</div>" + accBar() + '<div id="wMsg"></div><div class="btns"><button class="pri" id="wChk">' + L.check + '</button><button class="sec" id="wNext" style="display:none">' + L.next + "</button></div>", idx);
    var ins = [].slice.call(root.querySelectorAll(".cz input")), last = ins[0], msg = root.querySelector("#wMsg"); ins.forEach(function(i) { i.addEventListener("focus", function() { last = i; }); }); ins[0].focus(); bindAcc(function() { return last; });
    var want = hide.map(function(i) { return parts[i].replace(/^[«"(]+/, "").replace(/[.,;:!?»")…]+$/, ""); });
    return new Promise(function(res) {
      function finish(sc) { scores.push(sc); root.querySelector("#wChk").style.display = "none"; ins.forEach(function(i) { i.disabled = true; }); root.querySelector("#wNext").style.display = ""; root.querySelector("#wNext").onclick = res; }
      root.querySelector("#wChk").onclick = function() {
        if (ins.some(function(i) { return !norm(i.value); })) { msg.innerHTML = '<div class="msg">' + L.empty + "</div>"; return; }
        tries++; var allOk = true, accSlip = false, badW = [];
        ins.forEach(function(inp, k) { var ok = core(inp.value) === core(want[k]), ac = !ok && bare(inp.value) === bare(want[k]); inp.className = ok ? "ok" : "bad"; if (!ok) { allOk = false; if (ac) { accSlip = true; note(inp.value, want[k], tries); } else badW.push(want[k]); } });
        if (allOk) { if (tries > 1) weak.fixed.push(want.join(" ")); msg.innerHTML = '<div class="msg"><span class="good">' + L.ok + "</span></div>"; finish(tries === 1 ? 100 : tries === 2 ? 75 : 55); return; }
        if (tries >= 3) { badW.forEach(function(w) { if (weak.words.indexOf(w) < 0) weak.words.push(w); }); ins.forEach(function(inp, k) { inp.value = want[k]; inp.className = "ok"; }); weak.still.push(want.join(" ")); msg.innerHTML = '<div class="msg">' + L.reveal + "</div>"; finish(30); return; }
        if (tries === 1) badW.forEach(function(w) { if (weak.words.indexOf(w) < 0) weak.words.push(w); });
        msg.innerHTML = '<div class="msg"><span class="bad">' + (accSlip && !badW.length ? L.almost : L.wrong1) + "</span></div>";
      };
    });
  }
  async function itemTile(it, idx) {
    var kind = it.kind, tries = 0, want = it.fr, units, shown;
    if (kind === "words") { units = norm(want).split(" "); shown = function(a) { return a.join(" "); }; } else { units = [].concat.apply([], norm(want).split(" ").map(function(w) { return w.split(""); })); shown = null; }
    var nsp = []; if (kind !== "words") { var c = 0; norm(want).split(" ").forEach(function(w, i, a) { c += w.length; if (i < a.length - 1) nsp.push(c); }); }
    var bank = units.map(function(t, i) { return { t: t, id: i }; }), sh = bank.slice().sort(function() { return Math.random() - .5; }); if (sh.length > 1 && sh.every(function(x, i) { return x.id === i; })) sh.reverse(); bank = sh; var tray = [];
    function draw() {
      var tr = tray.map(function(x, i) { return (kind !== "words" && nsp.indexOf(i) >= 0 ? '<span class="gap"></span>' : "") + '<button type="button" class="tl' + (x.s || "") + '" data-t="' + i + '">' + esc(x.t) + "</button>"; }).join("");
      var bk = bank.map(function(x, i) { return '<button type="button" class="tl" data-b="' + i + '">' + esc(x.t) + "</button>"; }).join("");
      var sp = (it.em ? '<div class="big">' + it.em + "</div>" : "");
      frame('<h2>' + L.rec + '</h2><p class="sub">' + (opts.lang === "fr" ? "" : "Tap the letters to write it in French.") + "</p>" + sp + '<div class="q">' + esc(it.en) + '</div><div class="tray" id="tray">' + tr + '</div><div class="bank">' + bk + '</div><div id="wMsg"></div><div class="btns"><button class="pri" id="wChk">' + L.check + '</button><button class="sec" id="wClr">' + (opts.lang === "fr" ? "Effacer" : "Clear") + '</button><button class="sec" id="wNext" style="display:none">' + L.next + "</button></div>", idx);
      root.querySelectorAll("[data-b]").forEach(function(b) { b.onclick = function() { tray.push(bank.splice(+b.dataset.b, 1)[0]); tray.forEach(function(x) { x.s = ""; }); draw(); }; });
      root.querySelectorAll("[data-t]").forEach(function(b) { b.onclick = function() { bank.push(tray.splice(+b.dataset.t, 1)[0]); tray.forEach(function(x) { x.s = ""; }); draw(); }; });
      root.querySelector("#wClr").onclick = function() { bank = bank.concat(tray.splice(0)); draw(); };
      root.querySelector("#wChk").onclick = check;
    }
    var resolver; function finish(sc) { scores.push(sc); root.querySelector("#wChk").style.display = "none"; root.querySelector("#wClr").style.display = "none"; root.querySelectorAll(".tl").forEach(function(b) { b.disabled = true; }); var n = root.querySelector("#wNext"); n.style.display = ""; n.onclick = function() { resolver(); }; }
    function check() {
      var got = tray.map(function(x) { return x.t; }), msg = root.querySelector("#wMsg");
      if (!got.length) { msg.innerHTML = '<div class="msg">' + (opts.lang === "fr" ? "Touchez les lettres." : "Tap the letters first.") + "</div>"; return; }
      tries++; var okN = 0; while (okN < got.length && got[okN] === units[okN]) okN++;
      if (got.length === units.length && okN === units.length) { msg.innerHTML = '<div class="msg"><span class="good">' + L.ok + " " + esc(want) + "</span></div>"; tray.forEach(function(x) { x.s = " ok"; }); root.querySelectorAll("#tray .tl").forEach(function(b) { b.classList.add("ok"); }); if (tries > 1) weak.fixed.push(want); finish(tries === 1 ? 100 : tries === 2 ? 75 : 55); return; }
      if (tries >= 3) { msg.innerHTML = '<div class="msg">' + L.reveal + ": <b>" + esc(want) + "</b></div>"; weak.still.push(want); if (weak.words.indexOf(want) < 0) weak.words.push(want); finish(30); return; }
      root.querySelectorAll("#tray .tl").forEach(function(b, i) { b.classList.add(i < okN ? "ok" : (i === okN ? "no" : "")); });
      msg.innerHTML = '<div class="msg"><span class="bad">' + (got.length < units.length && okN === got.length ? (opts.lang === "fr" ? "Bien parti, continuez." : "So far so good. Keep going.") : (opts.lang === "fr" ? "Presque. Regardez la tuile rouge." : "Almost. Look at the red tile.")) + "</span></div>";
    }
    return new Promise(function(res) { resolver = res; draw(); });
  }
  async function itemFree(it, idx) {
    var need = Math.max(4, Math.round(it.model.split(/\s+/).length * .6)); if (it.summary) need = 12;
    frame('<h2>' + L.free + '</h2><p class="sub">' + L.freeH + '</p><div class="q">' + esc(it.prompt) + "</div>" + (it.hint ? '<div class="en">' + esc(it.hint) + "</div>" : "") +
      '<textarea class="t" id="wIn" lang="fr" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="' + L.type + '"></textarea>' + accBar() + '<div id="wMsg"></div><div class="btns"><button class="pri" id="wChk">' + L.check + '</button><button class="sec" id="wNext" style="display:none">' + L.next + "</button></div>", idx);
    var inp = root.querySelector("#wIn"), msg = root.querySelector("#wMsg"); inp.focus(); bindAcc(function() { return inp; }); var tries = 0;
    return new Promise(function(res) {
      root.querySelector("#wChk").onclick = function() {
        var v = norm(inp.value), n = v ? v.split(/\s+/).length : 0;
        if (!n) { msg.innerHTML = '<div class="msg">' + L.empty + "</div>"; return; }
        if (n < need && tries < 1) { tries++; msg.innerHTML = '<div class="msg">' + L.tooShort.replace("{n}", need) + "</div>"; return; }
        var low = bare(v), hit = it.keys.filter(function(k) { return low.indexOf(bare(k)) >= 0; }).length, enough = it.keys.length ? hit >= Math.min(2, it.keys.length) : true;
        var sc = n >= need && enough ? 100 : n >= need ? 80 : 65; scores.push(sc);
        msg.innerHTML = '<div class="msg"><span class="good">' + (sc >= 80 ? L.freeOk : L.freeThin) + '</span></div><div class="model">' + esc(it.model) + "</div>";
        inp.disabled = true; root.querySelector("#wChk").style.display = "none"; var nx = root.querySelector("#wNext"); nx.style.display = ""; nx.onclick = res;
      };
    });
  }
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (it.k === "copy" || it.k === "rec") await itemTyped(it, i); else if (it.k === "clz") await itemCloze(it, i); else if (it.k === "tile") await itemTile(it, i); else await itemFree(it, i);
  }

  /* ---- final card ---- */
  var avg = Math.round(scores.reduce(function(a, b) { return a + b; }, 0) / Math.max(1, scores.length));
  var accL = Object.keys(weak.acc), h = '<h2>' + L.doneT + '</h2><div class="big">' + avg + '%</div><p class="sub">' + L.score + "</p>";
  var fixed = weak.fixed.slice(0, 5), still = weak.still.slice(0, 5);
  if (fixed.length) h += '<div class="box"><h4>' + L.fixedT + "</h4>" + fixed.map(function(f) { return '<div class="row"><b>' + esc(f) + '</b><span class="good">✓</span></div>'; }).join("") + "</div>";
  if (still.length || accL.length || weak.words.length) {
    h += '<div class="box"><h4>' + L.workT + "</h4>";
    if (still.length) h += "<div><b>" + L.stillT + "</b></div>" + still.map(function(f) { return '<div class="row"><b>' + esc(f) + "</b></div>"; }).join("");
    if (accL.length) h += '<div class="row"><span>' + L.accW.replace("{l}", "<b>" + accL.join(" ") + "</b>") + "</span></div>";
    var sw = weak.words.filter(function(w) { return !still.some(function(s) { return s === w; }); }).slice(0, 4);
    if (sw.length) h += '<div class="row"><span>' + L.spW.replace("{w}", "<b>" + sw.map(esc).join(", ") + "</b>") + "</span></div>";
    h += '<h4 style="margin-top:12px">' + L.howT + "</h4><div>" + L.how1 + "<br>" + L.how2 + "<br>" + L.how3 + "</div></div>";
  } else h += '<div class="box">' + L.noneW + "</div>";
  h += '<div class="btns"><button class="sec" id="wAgain">' + L.again + '</button><button class="pri" id="wDone">' + L.cont + "</button></div>";
  frame(h, -1, L.tag);
  var c = await waitClick([["#wAgain", "again"], ["#wDone", "done"]]);
  if (c === "again") return runWriting(opts);
  return true;
}
