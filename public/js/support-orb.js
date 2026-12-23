/* Support SayBon: a small, always-turning "two people and arrows" icon beside the dashboard icon on every lesson page.
   Hover shows a small note; click (or tap) opens a calm, full panel: share your own link, or give a little. */
(function () {
  "use strict";
  if (window.__sbOrb) return; window.__sbOrb = 1;
  var SITE = "https://saybonapp.com", GIVE = "/support/";
  var CSS = ""
        + ".sbo-btn{position:fixed;top:16px;right:66px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.15);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(244,217,138,.55);color:#f4d98a;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:51;padding:0;box-shadow:0 4px 14px rgba(0,0,0,.3);transition:transform .2s,border-color .2s}"
        + ".sbo-btn:hover,.sbo-btn:focus-visible{transform:scale(1.07);border-color:#f4d98a;outline:none}"
        + ".sbo-btn svg{width:26px;height:26px;display:block}"
        + ".sbo-spin{transform-origin:24px 24px;animation:sbo-turn 9s linear infinite}"
        + "@keyframes sbo-turn{to{transform:rotate(360deg)}}"
        + "@media (max-width:700px){.sbo-btn{top:12px;right:66px;width:44px;height:44px}}"
    + ".sbo-tip{position:fixed;top:62px;right:58px;z-index:53;padding:6px 12px;border-radius:999px;background:rgba(12,14,16,.88);border:1px solid rgba(244,217,138,.4);color:#f4d98a;font:600 .74rem Nunito,sans-serif;letter-spacing:.04em;opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .25s;pointer-events:none;white-space:nowrap}"
    + ".sbo-tip.on{opacity:1;transform:none}"
    + ".sbo-ov{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px;background:radial-gradient(ellipse at 50% 45%,rgba(40,28,10,.62),rgba(4,4,6,.9));-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);opacity:0;pointer-events:none;transition:opacity .5s ease;font-family:Nunito,Inter,sans-serif}"
    + ".sbo-ov.on{opacity:1;pointer-events:auto}"
    + ".sbo-pc{position:relative;container-type:inline-size;border-radius:5.5%/8%;transform:translateY(22px) scale(.93);opacity:0;transition:transform .9s cubic-bezier(.16,.9,.2,1),opacity .6s;filter:drop-shadow(0 30px 70px rgba(0,0,0,.6)) drop-shadow(0 0 60px rgba(244,190,70,.18))}"
    + ".sbo-ov.on .sbo-pc{transform:none;opacity:1;animation:sbo-float 8s ease-in-out 1s infinite}"
    + "@keyframes sbo-float{0%,100%{translate:0 0;rotate:-.5deg}25%{translate:6px -9px;rotate:.2deg}50%{translate:0 -13px;rotate:.55deg}75%{translate:-6px -7px;rotate:.1deg}}"
    + ".sbo-lk{position:absolute;left:50%;top:100%;margin-top:14px;transform:translate(-50%,-6px);display:flex;align-items:center;gap:8px;max-width:94%;padding:7px 8px 7px 16px;border-radius:999px;background:rgba(255,255,255,.96);box-shadow:0 10px 28px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;font:700 .95rem Nunito,sans-serif;white-space:nowrap}"
    + ".sbo-lk.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)}"
    + ".sbo-lk a{color:#0b5a6b;text-decoration:underline;overflow:hidden;text-overflow:ellipsis;max-width:62vw}"
    + ".sbo-lk button{border:0;border-radius:999px;padding:8px 16px;background:linear-gradient(180deg,#ffd978,#f0a93a);color:#3a2300;font:800 .85rem Nunito,sans-serif;cursor:pointer}"
    + "@media (prefers-reduced-motion:reduce){.sbo-ov.on .sbo-pc{animation:none}}"
    + ".sbo-pc img{display:block;width:100%;height:auto;border-radius:inherit;user-select:none;-webkit-user-drag:none}"
    + ".sbo-wide{width:min(94vw,calc(78vh * 1.5),1020px);aspect-ratio:1536/1024}.sbo-tall{display:none;width:min(92vw,calc(76vh * .75),540px);aspect-ratio:1086/1448}"
    + "@media (max-width:700px),(max-aspect-ratio:9/10){.sbo-wide{display:none}.sbo-tall{display:block}}"
    + ".sbo-pc .h{position:absolute;display:flex;align-items:center;justify-content:center;gap:2.4cqw;text-decoration:none;cursor:pointer;border:0;padding:0;font:800 4.1cqw/1 Nunito,Inter,sans-serif;color:#0b2430;-webkit-tap-highlight-color:transparent;transition:transform .35s cubic-bezier(.2,.8,.2,1),filter .3s}"
    + ".sbo-pc .h svg{width:5.6cqw;height:5.6cqw;flex:none}"
    + ".sbo-pc .h:hover{transform:translateY(-.5cqw) scale(1.025);filter:brightness(1.04)}.sbo-pc .h:active{transform:scale(.98)}.sbo-pc .h:focus-visible{outline:2px solid #fff;outline-offset:3px}"
    + ".sbo-pc .sh{border-radius:999px;background:linear-gradient(180deg,#ffdf55 0%,#ffc61f 55%,#f6ad08 100%);box-shadow:0 .5cqw 1.2cqw rgba(170,100,0,.38),inset 0 .25cqw .3cqw rgba(255,255,255,.7),inset 0 -.3cqw .4cqw rgba(200,120,0,.35);outline:.18cqw solid rgba(240,170,0,.9);outline-offset:-.18cqw}"
    + ".sbo-pc .su{border-radius:999px;background:linear-gradient(180deg,#fffaf1 0%,#fbeeda 60%,#f5dfc0 100%);box-shadow:0 .5cqw 1.1cqw rgba(160,100,30,.25),inset 0 .25cqw .3cqw rgba(255,255,255,.9);outline:.18cqw solid rgba(236,190,130,.95);outline-offset:-.18cqw}"
    + ".sbo-pc .su svg{color:#b97a12}"
    + ".sbo-pc .cl{background:transparent;border-radius:50%}.sbo-pc .cl:hover{background:rgba(255,255,255,.35);transform:rotate(90deg)}"
    + ".sbo-wide .sh{left:33.07%;top:57.52%;width:29.17%;height:13.18%}.sbo-wide .su{left:64.45%;top:57.52%;width:29.1%;height:13.18%}.sbo-wide .cl{left:88.4%;top:7.4%;width:5.6%;height:8.4%}"
    + ".sbo-tall .sh{left:18.05%;top:68.85%;width:63.72%;height:8.29%;font-size:5.4cqw;gap:3cqw}.sbo-tall .su{left:18.05%;top:79.28%;width:63.72%;height:7.94%;font-size:5.4cqw;gap:3cqw}.sbo-tall .h svg{width:7cqw;height:7cqw}.sbo-tall .cl{left:80.2%;top:4.4%;width:8.6%;height:6.4%}"
    + ".sbo-n{position:absolute;left:0;right:0;bottom:2.6%;text-align:center;font:700 2.6cqw Nunito,sans-serif;color:#0b2430;opacity:0;transition:opacity .4s;pointer-events:none}.sbo-n.on{opacity:1}.sbo-tall .sbo-n{font-size:4cqw;bottom:11%}"
    + "@media (prefers-reduced-motion:reduce){.sbo-pc,.sbo-pc .h{transition:none}.sbo-spin{animation:none!important}}";
  var ICON = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<circle cx="29.5" cy="17.5" r="3.4"/><path d="M23 28.5c0-4.2 2.9-6.4 6.5-6.4s6.5 2.2 6.5 6.4z"/>'
    + '<circle cx="18.5" cy="27.5" r="3.4"/><path d="M12 38.5c0-4.2 2.9-6.4 6.5-6.4s6.5 2.2 6.5 6.4z"/>'
    + '<g class="sbo-spin"><g id="sboA"><path d="M7.55 14.5A19 19 0 0 1 40.45 14.5"/><polyline points="40.9,9.5 40.45,14.5 35.9,12.4"/></g>'
    + '<use href="#sboA" transform="rotate(180 24 24)"/></g></svg>';
  var SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.8"/><circle cx="6" cy="12" r="2.8"/><circle cx="18" cy="19" r="2.8"/><path d="M8.5 10.6l7-4.2M8.5 13.4l7 4.2"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.2C20.5 15.6 12 20.5 12 20.5z"/></svg>';
  var btn, tip, ov, lastFocus;
  function mine() { try { return window.__sbMyLink || localStorage.getItem("sb_mylink") || SITE; } catch (e) { return SITE; } }
  function note(t) { Array.prototype.forEach.call(ov.querySelectorAll(".sbo-n"), function (n) { n.textContent = t; n.classList.add("on"); }); clearTimeout(note.t); note.t = setTimeout(function () { Array.prototype.forEach.call(ov.querySelectorAll(".sbo-n"), function (n) { n.classList.remove("on"); }); }, 2600); }
  function pic() { return ov.querySelector(".sbo-wide img"); }
  function load() { Array.prototype.forEach.call(ov.querySelectorAll("img[data-src]"), function (i) { if (!i.getAttribute("src")) i.src = i.getAttribute("data-src"); }); }
  function open() { lastFocus = document.activeElement; load(); tip.classList.remove("on"); ov.classList.add("on"); setTimeout(function () { var c = ov.querySelector(".sbo-pc:not([style*=none]) .sh"); var vis = Array.prototype.filter.call(ov.querySelectorAll(".sh"), function (e) { return e.offsetParent; })[0]; if (vis) vis.focus(); }, 650); }
  function close() { ov.classList.remove("on"); Array.prototype.forEach.call(ov.querySelectorAll(".sbo-lk"), function (b) { b.classList.remove("on"); }); try { lastFocus && lastFocus.focus(); } catch (e) { } }
  function copy() {
    var v = mine(), done = function () { note("Link copied. Thank you!"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { note(v); }); else note(v);
  }
  /* Share: no other page and no share sheet. The link simply appears under the card, ready to click or copy. */
  function share() {
    Array.prototype.forEach.call(ov.querySelectorAll(".sbo-lk"), function (b) { var a = b.querySelector("a"); a.href = mine(); a.textContent = mine().replace(/^https?:\/\//, ""); b.classList.add("on"); });
  }
  function layer(cls, src, alt) {
    return '<div class="sbo-pc ' + cls + '"><img data-src="' + src + '" alt="' + alt + '" draggable="false">'
      + '<button type="button" class="h cl" aria-label="Close"></button>'
      + '<button type="button" class="h sh">' + SHARE + 'Share</button>'
      + '<a class="h su" href="' + GIVE + '">' + HEART + 'Support</a><div class="sbo-n" role="status"></div>'
      + '<div class="sbo-lk"><a href="#" target="_blank" rel="noopener"></a><button type="button" class="cp">Copy</button></div></div>';
  }
  function build() {
    if (document.querySelector(".sbo-btn")) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    btn = document.createElement("button"); btn.type = "button"; btn.className = "sbo-btn";
    btn.setAttribute("aria-label", "Support SayBon: share it or give"); btn.innerHTML = ICON;
    tip = document.createElement("div"); tip.className = "sbo-tip"; tip.textContent = "Support SayBon";
    ov = document.createElement("div"); ov.className = "sbo-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Support SayBon");
    ov.innerHTML = layer("sbo-wide", "/assets/support/support-wide.webp?v=1", "Support SayBon. If SayBon is helping you, share with someone. Every share keeps SayBon growing.")
      + layer("sbo-tall", "/assets/support/support-tall.webp?v=1", "Support SayBon. If SayBon is helping you, share with someone. Every share keeps SayBon growing.");
    document.body.appendChild(btn); document.body.appendChild(tip); document.body.appendChild(ov);
    var ex = function () { tip.classList.add("on"); load(); }, lv = function () { tip.classList.remove("on"); };
    btn.addEventListener("mouseenter", ex); btn.addEventListener("mouseleave", lv); btn.addEventListener("focus", ex); btn.addEventListener("blur", lv);
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(); });
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    Array.prototype.forEach.call(ov.querySelectorAll(".cl"), function (b) { b.addEventListener("click", close); });
    Array.prototype.forEach.call(ov.querySelectorAll(".sh"), function (b) { b.addEventListener("click", share); });
    Array.prototype.forEach.call(ov.querySelectorAll(".sbo-lk .cp"), function (b) { b.addEventListener("click", function () { var v = mine(), t = b; var d = function () { t.textContent = "Copied"; setTimeout(function () { t.textContent = "Copy"; }, 1600); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(d, function () { }); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov.classList.contains("on")) close(); });
  }
  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
