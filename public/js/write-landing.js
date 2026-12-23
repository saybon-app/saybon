/* SayBon: the one simple landing for every writing lesson (Dec 2026).
   First time a learner meets writing: the three steps (Read, Type, From memory) and Start.
   Every later lesson: just the title and Start, so it never feels like the same introduction again.
   SBWL.show({root, kind:"reg"|"sch", lang:"en"|"fr", tag:"A1 · Writing", bg:true|false, lesson:n}) -> Promise, resolves on Start. */
var ICONS = {
  read: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 13c-4-3-9-4-15-3v26c6-1 11 0 15 3 4-3 9-4 15-3V10c-6-1-11 0-15 3z"/><path d="M24 13v26M13 17h6M13 22h6M29 17h6M29 22h6" stroke-width="1.8"/></svg>',
  type: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="13" width="36" height="22" rx="4"/><path d="M12 20h2M18 20h2M24 20h2M30 20h2M36 20h0M12 26h2M18 26h2M24 26h2M30 26h2M36 26h0M16 31h16" stroke-width="2.6"/></svg>',
  mem: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 9l7 7-21 21-10 3 3-10z"/><path d="M28 13l7 7"/></svg>'
};
var TXT = {
  en: { title: "Writing Practice", steps: ["Read", "Type", "From Memory"], start: "Start", sub: "Writing" },
  fr: { title: "Pratique de l'écriture", steps: ["Lire", "Taper", "De mémoire"], start: "Commencer", sub: "Écriture" }
};
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function css() {
  if (document.getElementById("wl-css")) return;
  var s = document.createElement("style"); s.id = "wl-css";
  s.textContent =
    ".wl-bg{position:fixed;inset:0;z-index:0;background:#12204a center/cover no-repeat;background-image:url(/assets/schools/kids-desktop.webp);transition:opacity .5s}" +
    "@media(max-width:700px),(max-aspect-ratio:9/10){.wl-bg{background-image:url(/assets/schools/kids-mobile.webp)}}" +
    ".wl-wrap{position:relative;z-index:2;min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:70px 14px 24px;box-sizing:border-box}" +
    ".wl{position:relative;width:min(94vw,820px);box-sizing:border-box;padding:26px 34px 36px;border-radius:38px;text-align:center;color:#fff;font-family:Manrope,Nunito,system-ui,sans-serif;" +
    "background:radial-gradient(120% 90% at 50% 0%,rgba(46,92,160,.92),rgba(14,40,84,.95) 70%);border:1.5px solid rgba(255,255,255,.55);box-shadow:0 24px 70px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);animation:wlIn .7s cubic-bezier(.2,.8,.2,1) both}" +
    "@keyframes wlIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}" +
    ".wl-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}" +
    ".wl-pill{padding:9px 20px;border-radius:999px;border:1.5px solid rgba(255,255,255,.5);background:rgba(255,255,255,.08);font:700 .95rem Manrope,sans-serif;letter-spacing:.02em}" +
    ".wl-brand{display:flex;align-items:center;gap:8px;font:800 1.35rem Manrope,sans-serif}.wl-brand i{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#2f6bff 50%,#ff3b30 50%);display:inline-block;transform:rotate(-20deg)}" +
    ".wl h1{margin:6px 0 0;font:600 clamp(2rem,6.4vw,3.6rem)/1.1 Fraunces,Georgia,serif;letter-spacing:.005em}" +
    ".wl-ln{display:block;width:min(34%,230px);height:3px;border-radius:3px;margin:16px auto 22px;background:linear-gradient(90deg,#f6d27a,#e3a93c)}" +
    ".wl-steps{display:flex;align-items:flex-start;justify-content:center;gap:clamp(8px,3vw,34px);margin:0 0 26px}" +
    ".wl-st{display:flex;flex-direction:column;align-items:center;gap:12px;font:700 clamp(.95rem,2.6vw,1.4rem) Manrope,sans-serif;max-width:30vw}" +
    ".wl-st span{width:clamp(64px,13vw,118px);height:clamp(64px,13vw,118px);border-radius:50%;border:2px solid rgba(255,255,255,.6);display:grid;place-items:center;background:rgba(255,255,255,.05)}" +
    ".wl-st svg{width:48%;height:48%}.wl-ar{align-self:center;margin-top:-26px;font-size:2rem;opacity:.7;line-height:1}" +
    ".wl-go{display:inline-flex;align-items:center;justify-content:center;gap:14px;min-width:min(70%,330px);padding:16px 34px;border:0;border-radius:999px;cursor:pointer;font:800 clamp(1.3rem,3.6vw,1.9rem) Manrope,sans-serif;color:#1d1608;background:linear-gradient(180deg,#ffe28f,#f2b640);box-shadow:0 10px 26px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.55)}" +
    ".wl-go:active{transform:translateY(2px)}" +
    ".wl.compact{padding:24px 30px 32px}.wl.compact h1{margin-top:20px}.wl.compact .wl-ln{margin:14px auto 26px}.wl-ls{font:600 1.05rem Manrope,sans-serif;opacity:.85;margin:10px 0 0}" +
    ".wl.out,.wl-bg.out{opacity:0;transition:opacity .4s}" +
    "@media(max-width:560px){.wl{padding:18px 16px 26px;border-radius:28px}.wl-brand{font-size:1.05rem}.wl-pill{font-size:.8rem;padding:7px 14px}}";
  document.head.appendChild(s);
}
export function show(o) {
  css();
  var L = TXT[o.lang === "fr" ? "fr" : "en"], key = "sb_wl_" + (o.kind || "reg"), seen = false;
  try { seen = localStorage.getItem(key) === "1"; } catch (e) {}
  var root = o.root, bg = null;
  if (o.bg) { bg = document.createElement("div"); bg.className = "wl-bg"; document.body.appendChild(bg); }
  var steps = "";
  if (!seen) steps = '<div class="wl-steps">' + ["read", "type", "mem"].map(function (k, i) { return '<div class="wl-st"><span>' + ICONS[k] + "</span>" + esc(L.steps[i]) + "</div>" + (i < 2 ? '<div class="wl-ar">&rsaquo;</div>' : ""); }).join("") + "</div>";
  root.innerHTML = '<div class="wl-wrap"><div class="wl' + (seen ? " compact" : "") + '"><div class="wl-top"><span class="wl-pill">' + esc(o.tag || L.sub) + '</span><span class="wl-brand"><i></i>SayBon</span></div>' +
    "<h1>" + L.title + '</h1><i class="wl-ln"></i>' + (seen && o.lesson ? '<p class="wl-ls">' + (o.lang === "fr" ? "Leçon " : "Lesson ") + esc(o.lesson) + "</p>" : "") + steps +
    '<button type="button" class="wl-go" id="wlGo">' + L.start + " <span aria-hidden=\"true\">&rarr;</span></button></div></div>";
  try { window.scrollTo({ top: 0 }); } catch (e) {}
  return new Promise(function (res) {
    root.querySelector("#wlGo").onclick = function () {
      try { localStorage.setItem(key, "1"); } catch (e) {}
      var c = root.querySelector(".wl"); if (c) c.classList.add("out"); if (bg) bg.classList.add("out");
      setTimeout(function () { if (bg && bg.parentNode) bg.parentNode.removeChild(bg); res(); }, 420);
    };
  });
}
