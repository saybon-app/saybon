/* Grow with SayBon: each organisation's own referral link, who joined through it, and the ambassador badge.
   Used by the French for Schools hub and the French for Professionals organisation hub.
   The hub sets window.SBGrowCtx = { kind: "school" | "company", id, name } once it knows who is signed in. */
(function () {
  "use strict";
  var FN = "https://us-central1-saybon-3e3c2.cloudfunctions.net/";
  var SITE = "https://saybonapp.com";
  var data = null, mode = "school", ctxKey = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var CSS = ".sbg-btn{position:fixed;right:18px;bottom:18px;z-index:9990;display:flex;align-items:center;gap:8px;padding:11px 18px 11px 14px;border-radius:999px;border:1px solid rgba(244,217,138,.55);background:linear-gradient(135deg,rgba(10,68,48,.92),rgba(14,90,63,.92));color:#f4d98a;font:700 14px Nunito,Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.35);backdrop-filter:blur(10px)}.sbg-btn svg{width:18px;height:18px}.sbg-btn:hover{filter:brightness(1.12)}" +
    ".sbg-ov{position:fixed;inset:0;z-index:9995;background:radial-gradient(ellipse at 50% 40%,rgba(30,26,18,.55),rgba(4,6,8,.88));backdrop-filter:blur(10px);display:none;align-items:center;justify-content:center;padding:16px}.sbg-ov.on{display:flex}" +
    ".sbg-card{width:min(560px,100%);max-height:92vh;overflow:auto;border-radius:24px;border:1px solid rgba(244,217,138,.3);background:linear-gradient(165deg,rgba(34,34,32,.94),rgba(10,12,14,.97));color:#fff;padding:26px 24px 22px;font-family:Nunito,Inter,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.5)}" +
    ".sbg-x{float:right;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;font-size:18px;cursor:pointer}" +
    ".sbg-card h2{margin:0 0 4px;font:300 1.7rem/1.2 Nunito,Inter,sans-serif;letter-spacing:-.01em;color:#fff}.sbg-card p{margin:0 0 14px;font-weight:300;color:rgba(255,255,255,.82);line-height:1.5;font-size:.95rem}" +
    ".sbg-seg{display:flex;gap:6px;margin:0 0 10px}.sbg-seg button{flex:1;padding:9px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:transparent;color:#fff;font:600 .85rem Nunito,Inter,sans-serif;cursor:pointer}.sbg-seg button.on{background:rgba(244,217,138,.18);border-color:#f4d98a;color:#f4d98a}" +
    ".sbg-link{display:flex;gap:8px;margin-bottom:10px}.sbg-link input{flex:1;min-width:0;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font:500 .82rem Nunito,Inter,sans-serif}.sbg-link button,.sbg-share a{padding:11px 16px;border-radius:12px;border:0;background:linear-gradient(135deg,#f4d98a,#e9b94c);color:#2b1a05;font:700 .88rem Nunito,Inter,sans-serif;cursor:pointer;text-decoration:none;white-space:nowrap}" +
    ".sbg-share{display:flex;gap:8px;margin-bottom:18px}.sbg-share a{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.22);font-weight:600}" +
    ".sbg-badge{display:flex;align-items:center;gap:14px;padding:14px;border-radius:18px;border:1px solid rgba(244,217,138,.35);background:rgba(244,217,138,.07);margin-bottom:14px}.sbg-badge img{width:92px;height:92px;flex:none;object-fit:contain;filter:drop-shadow(0 0 14px rgba(244,217,138,.5))}.sbg-badge img.dim{filter:grayscale(1) brightness(.6);opacity:.55}.sbg-badge svg{width:58px;height:58px;flex:none;filter:drop-shadow(0 0 12px rgba(244,217,138,.55))}.sbg-badge b{display:block;font:700 1.05rem Nunito,Inter,sans-serif;color:#f4d98a}.sbg-badge span{font-weight:300;font-size:.88rem;color:rgba(255,255,255,.85)}" +
    ".sbg-stars{display:flex;gap:6px;margin:0 0 14px}.sbg-stars i{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.14)}.sbg-stars i.on{background:linear-gradient(90deg,#f4d98a,#e9b94c)}.sbg-next{font-size:.82rem;color:rgba(255,255,255,.7);margin:-6px 0 14px}" +
    ".sbg-list{border-top:1px solid rgba(255,255,255,.14);padding-top:10px}.sbg-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:.9rem}.sbg-row b{flex:1;font-weight:600}.sbg-row small{color:rgba(255,255,255,.6)}.sbg-chip{padding:3px 10px;border-radius:999px;font-size:.74rem;font-weight:700}.sbg-chip.j{background:rgba(123,245,184,.18);color:#7bf5b8}.sbg-chip.r{background:rgba(255,255,255,.12);color:rgba(255,255,255,.8)}.sbg-empty{color:rgba(255,255,255,.65);font-size:.9rem;padding:8px 0}.sbg-thanks{margin:0 0 12px;color:#7bf5b8;font-weight:600;font-size:.92rem}";
  var STAR = function (n) { return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="sbgG' + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".55" stop-color="#f4d98a"/><stop offset="1" stop-color="#d9a21f"/></linearGradient></defs><path d="M32 4l8.2 17.4 19 2.4-13.9 13.2 3.6 18.8L32 46.7 15.1 55.8l3.6-18.8L4.8 23.8l19-2.4z" fill="url(#sbgG' + n + ')" stroke="#b8860b" stroke-width="1.5" stroke-linejoin="round"/></svg>'; };
  var DIM = '<svg viewBox="0 0 64 64" aria-hidden="true" style="filter:none;opacity:.35"><path d="M32 4l8.2 17.4 19 2.4-13.9 13.2 3.6 18.8L32 46.7 15.1 55.8l3.6-18.8L4.8 23.8l19-2.4z" fill="none" stroke="#f4d98a" stroke-width="2" stroke-dasharray="4 4" stroke-linejoin="round"/></svg>';
  var IMG_ON='<img src="/partner/growth-partner.png?v=1" alt="SayBon Growth Partner">',IMG_OFF='<img class="dim" src="/partner/growth-partner.png?v=1" alt="">';
  function tier(n) {
    if (n >= 5) return { name: "Gold Ambassador", text: "You have helped five organisations join SayBon. Thank you for being such a champion.", icon: IMG_ON };
    if (n >= 3) return { name: "SayBon Ambassador", text: "Three organisations have joined because of you. Thank you for spreading the word.", icon: IMG_ON };
    if (n >= 1) return { name: "Friend of SayBon", text: "Your first referral has joined. Thank you for helping SayBon grow.", icon: IMG_ON };
    return { name: "Your first star is waiting", text: "Share your link. When an organisation you referred joins, you earn your first star.", icon: IMG_OFF };
  }
  function nextText(n) { if (n >= 5) return "You have reached the top badge. Thank you!"; var t = n >= 3 ? 5 : n >= 1 ? 3 : 1; return (t - n) + " more " + ((t - n) === 1 ? "organisation" : "organisations") + " to reach " + (t === 5 ? "Gold Ambassador" : t === 3 ? "SayBon Ambassador" : "Friend of SayBon") + "."; }
  function link() { return SITE + "/partner/register.html?kind=" + mode + "&ref=" + (data ? data.code : ""); }
  var ov, btn;
  function build() {
    if (btn) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    btn = document.createElement("button"); btn.className = "sbg-btn"; btn.type = "button";
    btn.innerHTML = STAR("b") + "Grow with SayBon"; btn.onclick = open; document.body.appendChild(btn);
    ov = document.createElement("div"); ov.className = "sbg-ov"; ov.onclick = function (e) { if (e.target === ov) close(); }; document.body.appendChild(ov);
  }
  function close() { ov.classList.remove("on"); }
  function paint() {
    var joined = data ? data.joined : 0, t = tier(joined), list = data ? data.referrals : [];
    var thresholds = [1, 3, 5];
    var h = '<button class="sbg-x" type="button" aria-label="Close" id="sbgX">&times;</button><h2>Grow with <b style="font-weight:600;color:#f4d98a">SayBon</b></h2><p>This link is yours alone. Share it, and when an organisation registers through it, we count it automatically. Nobody needs to say who sent them.</p>' +
      '<div class="sbg-seg"><button type="button" data-m="school" class="' + (mode === "school" ? "on" : "") + '">Link for a school</button><button type="button" data-m="company" class="' + (mode === "company" ? "on" : "") + '">Link for an organisation</button></div>' +
      '<div class="sbg-link"><input id="sbgL" readonly value="' + esc(link()) + '"><button type="button" id="sbgC">Copy</button></div>' +
      '<div class="sbg-share"><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("I use SayBon to teach French and I think it would be great for you too. Register here: " + link()) + '">WhatsApp</a><a href="mailto:?subject=' + encodeURIComponent("French with SayBon") + '&body=' + encodeURIComponent("I use SayBon to teach French and I think it would be great for you too. Register here: " + link()) + '">Email</a></div>' +
      (joined ? '<div class="sbg-thanks">Thank you! ' + joined + ' ' + (joined === 1 ? "organisation has" : "organisations have") + ' joined through your link.</div>' : "") +
      '<div class="sbg-badge">' + t.icon + '<div><b>' + esc(t.name) + '</b><span>' + esc(t.text) + '</span></div></div>' +
      '<div class="sbg-stars">' + thresholds.map(function (x) { return '<i class="' + (joined >= x ? "on" : "") + '"></i>'; }).join("") + '</div><div class="sbg-next">' + esc(nextText(joined)) + '</div>' +
      '<div class="sbg-list"><b style="font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.65)">Your referrals</b>' +
      (data && !data.loading ? (data.failed ? '<div class="sbg-empty">We could not load your referrals just now. Your link still works. Please check again in a little while.</div>' : list.length ? list.map(function (r) { return '<div class="sbg-row"><b>' + esc(r.org) + '<br><small>' + esc(r.kind === "school" ? "School" : "Organisation") + " &middot; " + esc(r.date) + '</small></b><span class="sbg-chip ' + (r.status === "joined" ? "j" : "r") + '">' + (r.status === "joined" ? "Joined" : "Registered") + '</span></div>'; }).join("") : '<div class="sbg-empty">No one yet. Your first referral will appear here the moment they register.</div>') : '<div class="sbg-empty">Loading...</div>') + '</div>';
    ov.innerHTML = '<div class="sbg-card">' + h + '</div>';
    document.getElementById("sbgX").onclick = close;
    Array.prototype.forEach.call(ov.querySelectorAll("[data-m]"), function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); paint(); }; });
    document.getElementById("sbgC").onclick = function () {
      var v = link(), b = this, ok = function () { b.textContent = "Copied!"; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, function () { var i = document.getElementById("sbgL"); i.select(); try { document.execCommand("copy"); ok(); } catch (e) { } });
      else { var i = document.getElementById("sbgL"); i.select(); try { document.execCommand("copy"); ok(); } catch (e) { } }
    };
  }
  /* the same one-way code the server makes, so the link always works even if the tracker is briefly unreachable */
  async function codeFor(kind, id) {
    var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(kind + ":" + id + ":saybon-grow"));
    return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").slice(0, 10);
  }
  async function load() {
    var c = window.SBGrowCtx; if (!c || !c.id) return;
    var code = ""; try { code = await codeFor(c.kind, c.id); } catch (e) { }
    data = { code: code, joined: 0, total: 0, referrals: [], loading: true }; paint();
    try {
      var r = await fetch(FN + "referralList", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: c.kind, id: c.id }) });
      var d = await r.json(); if (!r.ok) throw new Error("x"); d.code = code || d.code; data = d;
    } catch (e) { data = { code: code, joined: 0, total: 0, referrals: [], failed: true }; }
    paint();
  }
  function open() { var c = window.SBGrowCtx; if (!c) return; var k = c.kind + ":" + c.id; if (k !== ctxKey) { ctxKey = k; data = null; mode = c.kind; } paint(); ov.classList.add("on"); load(); }
  function start() { build(); }
  var iv = setInterval(function () { if (window.SBGrowCtx && window.SBGrowCtx.id) { clearInterval(iv); start(); } }, 400);
  window.SBGrow = { open: function () { build(); open(); } };
})();
