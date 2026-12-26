/*SBOW*/(function(){try{if(/[?&]audiocheck=/.test(location.search)||localStorage.getItem("sb_audiocheck")==="1"){var s=document.createElement("script");s.src="/js/audio-overlap-watch.js?v=1";document.head.appendChild(s)}}catch(e){}})();
/* SayBon: tiny hover notes for every icon (and every title) on the platform. */
(function () {
  if (window.__sbTips) return; window.__sbTips = 1;
  var css = ".sbt{position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;max-width:230px;padding:6px 11px 6px 10px;border-radius:11px;font:600 11.5px/1.25 Nunito,system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:.012em;color:#eef0f8;background:rgba(17,19,34,.80);-webkit-backdrop-filter:blur(14px) saturate(1.35);backdrop-filter:blur(14px) saturate(1.35);border:1px solid rgba(255,255,255,.17);box-shadow:0 10px 26px -10px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.08);opacity:0;transform:translateY(4px) scale(.96);transition:opacity .16s ease,transform .16s ease;white-space:nowrap;text-align:left}" +
    ".sbt.on{opacity:1;transform:none}" +
    ".sbt b{display:inline-block;width:4px;height:4px;border-radius:50%;background:#d9bd72;margin:0 7px 1px 0;vertical-align:middle;box-shadow:0 0 6px rgba(217,189,114,.7)}" +
    ".sbt i{position:absolute;width:8px;height:8px;background:rgba(17,19,34,.92);border:1px solid rgba(255,255,255,.17);transform:rotate(45deg);border-radius:2px}" +
    ".sbt.up i{bottom:-5px;border-top:0;border-left:0}.sbt.dn i{top:-5px;border-bottom:0;border-right:0}" +
    "@media (prefers-reduced-motion:reduce){.sbt{transition:none}}";
  var st = document.createElement("style"); st.setAttribute("data-sbt", "1"); st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  var tip = document.createElement("div"); tip.className = "sbt"; tip.setAttribute("role", "tooltip");
  tip.innerHTML = "<b></b><span></span><i></i>";
  var txt = tip.querySelector("span"), arrow = tip.querySelector("i");
  function mount() { if (!tip.parentNode) (document.body || document.documentElement).appendChild(tip); }
  var KEYS = [["close", "Close"], ["cls", "Close"], ["back", "Back"], ["prev", "Previous"], ["next", "Next"], ["play", "Play"], ["pause", "Pause"], ["stop", "Stop"], ["mute", "Mute"], ["volume", "Volume"], ["vol", "Volume"], ["search", "Search"], ["setting", "Settings"], ["gear", "Settings"], ["home", "Home"], ["menu", "Menu"], ["share", "Share"], ["save", "Save"], ["bookmark", "Save"], ["like", "Like"], ["heart", "Favourite"], ["delete", "Delete"], ["trash", "Delete"], ["remove", "Remove"], ["edit", "Edit"], ["add", "Add"], ["plus", "Add"], ["download", "Download"], ["upload", "Upload"], ["mic", "Speak"], ["record", "Record"], ["login", "Log in"], ["logout", "Log out"], ["start", "Start"], ["library", "Library"], ["profile", "Profile"], ["help", "Help"], ["info", "Information"], ["full", "Full screen"], ["zoom", "Zoom"], ["refresh", "Refresh"], ["reload", "Refresh"], ["copy", "Copy"], ["send", "Send"], ["filter", "Filter"], ["sort", "Sort"], ["lang", "Language"], ["bell", "Notifications"], ["notif", "Notifications"]];
  var DENY = { IFRAME: 1, VIDEO: 1, AUDIO: 1, CANVAS: 1, EMBED: 1, OBJECT: 1, HTML: 1, BODY: 1 };
  function hasWords(s) { try { return /[\p{L}\p{N}]/u.test(s); } catch (e) { return /[A-Za-z0-9\u00C0-\u024F]/.test(s); } }
  function isIconOnly(el) {
    if (!el.matches || !el.matches("button,a,[role=button],[role=tab],[role=menuitem],summary,label,input[type=button],input[type=submit]")) return false;
    var t = (el.textContent || "").replace(/\s+/g, "");
    return !hasWords(t) && !!(el.querySelector("svg,img,i,span") || t.length || el.tagName === "INPUT");
  }
  function guess(el) {
    var s = el.querySelector("svg title"); if (s && s.textContent.trim()) return s.textContent.trim();
    var im = el.querySelector("img[alt]"); if (im && im.alt.trim()) return im.alt.trim();
    var bag = ((el.id || "") + " " + (typeof el.className === "string" ? el.className : "") + " " + (el.getAttribute("href") || "").replace(/[\/\-_.]+/g, " ")).toLowerCase();
    for (var i = 0; i < KEYS.length; i++) if (bag.indexOf(KEYS[i][0]) > -1) return KEYS[i][1];
    return "";
  }
  function labelOf(el) { // returns {el,label} or null
    if (!el || el.nodeType !== 1 || DENY[el.tagName]) return null;
    var t = el.getAttribute("title");
    if (t && t.trim()) return { el: el, label: t.trim(), stash: t };
    var d = el.getAttribute("data-tip"); if (d && d.trim()) return { el: el, label: d.trim() };
    if (isIconOnly(el)) {
      var a = el.getAttribute("aria-label"); if (a && a.trim()) return { el: el, label: a.trim() };
      var g = guess(el); if (g) { if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", g); return { el: el, label: g }; }
    }
    return null;
  }
  function find(start) {
    var el = start && start.nodeType === 3 ? start.parentElement : start;
    for (var n = 0; el && n < 5 && el !== document.body; n++, el = el.parentElement) { var r = labelOf(el); if (r) return r; }
    return null;
  }
  var cur = null, timer = 0, stashed = null;
  function place(el) {
    var r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    var w = tip.offsetWidth, h = tip.offsetHeight, gap = 11;
    var x = r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(x, vw - w - 8));
    var up = r.top - h - gap >= 8, y = up ? r.top - h - gap : Math.min(r.bottom + gap, vh - h - 8);
    tip.style.left = Math.round(x) + "px"; tip.style.top = Math.round(y) + "px";
    tip.className = "sbt " + (up ? "up" : "dn");
    var ax = r.left + r.width / 2 - x - 4; arrow.style.left = Math.max(10, Math.min(ax, w - 18)) + "px";
  }
  function stash(el, title) { el.__sbTitle = title; el.setAttribute("data-tip", title); el.removeAttribute("title"); stashed = el; }
  function unstash() { if (stashed && stashed.__sbTitle != null) { if (!stashed.hasAttribute("title")) stashed.setAttribute("title", stashed.__sbTitle); stashed.__sbTitle = null; } stashed = null; }
  function show(hit) {
    cur = hit; mount(); txt.textContent = hit.label; tip.className = "sbt"; place(hit.el);
    void tip.offsetWidth; tip.classList.add("on");
  }
  function hide() { clearTimeout(timer); tip.classList.remove("on"); unstash(); cur = null; }
  function start(hit, delay) {
    if ((cur && cur.el === hit.el) || stashed === hit.el) return;
    hide();
    if (hit.stash != null) { stash(hit.el, hit.stash); if (!hit.el.getAttribute("aria-label") && isIconOnly(hit.el)) hit.el.setAttribute("aria-label", hit.label); }
    if (delay) timer = setTimeout(function () { if (document.contains(hit.el)) show(hit); }, delay); else show(hit);
  }
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    var hit = find(e.target);
    if (!hit) { if (cur || stashed) hide(); return; }
    start(hit, 260);
  }, true);
  document.addEventListener("pointerout", function (e) {
    if (e.pointerType === "touch") return;
    var h = find(e.relatedTarget);
    if (!h || !((cur && h.el === cur.el) || h.el === stashed)) hide();
  }, true);
  document.addEventListener("focusin", function (e) { var t = e.target; try { if (!t.matches(":focus-visible")) return; } catch (x) { return; } var hit = find(t); if (hit) start(hit, 0); }, true);
  document.addEventListener("focusout", hide, true);
  ["pointerdown", "keydown", "scroll", "wheel", "resize", "blur"].forEach(function (n) { window.addEventListener(n, hide, true); });
})();
try{var _ww=document.createElement("script");_ww.src="/js/warm-wait.js?v=2";(document.head||document.documentElement).appendChild(_ww);}catch(e){}
