/* Support SayBon: a small, always-turning "two people and arrows" icon beside the dashboard icon on every lesson page.
   Hover (or tap on a phone) opens a warm note with the two ways to help: share SayBon, or give a little. */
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
    + ".sbo-card{position:fixed;top:96px;right:12px;width:min(310px,calc(100vw - 24px));z-index:52;padding:18px 18px 16px;border-radius:20px;border:1px solid rgba(255,255,255,.22);background:rgba(10,24,20,.9);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);color:#fff;font-family:Nunito,Inter,sans-serif;box-shadow:0 14px 40px rgba(0,0,0,.45);opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .2s,transform .2s}"
    + ".sbo-card.on{opacity:1;transform:none;pointer-events:auto}"
    + ".sbo-card b{display:block;font-weight:700;font-size:1rem;color:#f4d98a;margin-bottom:6px}"
    + ".sbo-card p{margin:0 0 14px;font-weight:300;font-size:.88rem;line-height:1.5;color:rgba(255,255,255,.86)}"
    + ".sbo-row{display:flex;gap:8px}"
    + ".sbo-row a,.sbo-row button{flex:1;text-align:center;text-decoration:none;cursor:pointer;padding:10px 8px;border-radius:12px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;font:600 .82rem Nunito,Inter,sans-serif}"
    + ".sbo-row a{border-color:rgba(244,217,138,.6);color:#f4d98a}"
    + ".sbo-row a:hover,.sbo-row button:hover{background:rgba(255,255,255,.16)}";
  var ICON = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<circle cx="29.5" cy="17.5" r="3.4"/><path d="M23 28.5c0-4.2 2.9-6.4 6.5-6.4s6.5 2.2 6.5 6.4z"/>'
    + '<circle cx="18.5" cy="27.5" r="3.4"/><path d="M12 38.5c0-4.2 2.9-6.4 6.5-6.4s6.5 2.2 6.5 6.4z"/>'
    + '<g class="sbo-spin"><g id="sboA"><path d="M7.55 14.5A19 19 0 0 1 40.45 14.5"/><polyline points="40.9,9.5 40.45,14.5 35.9,12.4"/></g>'
    + '<use href="#sboA" transform="rotate(180 24 24)"/></g></svg>';
  var btn, card, hideT, pinned = false;
  function show() { clearTimeout(hideT); card.classList.add("on"); }
  function hide() { if (pinned) return; hideT = setTimeout(function () { card.classList.remove("on"); }, 220); }
  function note(t) { var n = card.querySelector("#sboN"); if (!n) return; n.textContent = t; setTimeout(function () { n.textContent = ""; }, 2400); }
  function mine() { try { return window.__sbMyLink || localStorage.getItem("sb_mylink") || SITE; } catch (e) { return SITE; } }
  function share() {
    var msg = "I am learning French with SayBon and enjoying it. Have a look:";
    if (navigator.share) { navigator.share({ title: "SayBon", text: msg, url: mine() }).catch(function () { }); return; }
    var done = function () { note("Link copied. Thank you for sharing!"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mine()).then(done, function () { note(mine()); }); else note(mine());
  }
  function build() {
    if (document.querySelector(".sbo-btn")) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    btn = document.createElement("button"); btn.type = "button"; btn.className = "sbo-btn";
    btn.setAttribute("aria-label", "Support SayBon: share it or give"); btn.innerHTML = ICON;
    card = document.createElement("div"); card.className = "sbo-card"; card.setAttribute("role", "dialog");
    card.innerHTML = "<b>Enjoying SayBon?</b><p>If SayBon is helping you, there are two lovely ways to help it grow: share it with someone who would enjoy it, or support us with a gift. Every bit keeps SayBon going.</p>"
      + '<div class="sbo-row"><button type="button" id="sboS">Share SayBon</button><a href="' + GIVE + '">Support SayBon</a></div><div id="sboN" style="margin-top:10px;font-size:.78rem;color:#f4d98a;min-height:1em"></div>';
    document.body.appendChild(btn); document.body.appendChild(card);
    btn.addEventListener("mouseenter", show); btn.addEventListener("mouseleave", hide);
    card.addEventListener("mouseenter", show); card.addEventListener("mouseleave", hide);
    btn.addEventListener("focus", show);
    btn.addEventListener("click", function (e) { e.stopPropagation(); pinned = !pinned; if (pinned) show(); else card.classList.remove("on"); });
    document.addEventListener("click", function (e) { if (pinned && !card.contains(e.target)) { pinned = false; card.classList.remove("on"); } });
    card.querySelector("#sboS").addEventListener("click", share);
  }
  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
