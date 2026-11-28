/* La Pause invitation for Talkletics (v4).
   - A small La Pause icon at the side, ONLY once the game has started (the #pick screen is gone).
   - Every few minutes (config.minutes, default 3), active or idle, a small card slides in on top of the game.
   - "Not now" just closes the card. "Let's go" zooms the learner into the world, which opens as an overlay. */
(function () {
  "use strict";
  if (window.laPause) return;
  var DEF = { minutes: 3, retryMinutes: 3, headline: "You're doing so well!", sub: "Fancy a fun break? Je te présente La Pause.", french: "Je te présente La Pause",
    accept: "Cool, let's check it out", decline: "Nah, maybe later",
    audio: "/assets/audio/la-pause/invitation/invite_welcome.mp3" };
  var CFG = DEF;
  var cfgReady = fetch("/la-pause/config.json?v=4").then(function (r) { return r.json(); })
    .then(function (j) { CFG = Object.assign({}, DEF, j && j.invite); }).catch(function () {});
  var busy = false, started = false, timer = null, card = null;
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function css() {
    if (document.querySelector('link[href^="/la-pause/invite.css"]')) return Promise.resolve();
    var c = el("link"); c.rel = "stylesheet"; c.href = "/la-pause/invite.css?v=1128";
    document.head.appendChild(c);
    return new Promise(function (res) { c.onload = c.onerror = res; setTimeout(res, 1500); });
  }
  var voice = new Audio(), unlocked = false,
      SIL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  function unlock() {
    if (unlocked) return; unlocked = true;
    try { voice.src = SIL; var p = voice.play(); if (p && p.catch) p.catch(function () { unlocked = false; }); } catch (e) {}
    document.removeEventListener("pointerdown", unlock, true);
  }
  document.addEventListener("pointerdown", unlock, true);

  /* ---------- the scene: a lit pavilion at dusk, drawn entirely in vector ---------- */
  function scene() {
    var i, stripes = "", scal = "", bulbs = "", cobbles = "", motes = "", pend = "";
    for (i = 0; i < 12; i++) {
      var x = 130 + i * 45, f = i % 2 ? "url(#lpiCream)" : "url(#lpiTeal2)";
      stripes += '<rect x="' + x + '" y="214" width="45.5" height="44" fill="' + f + '"/>';
      scal += '<path d="M' + x + ' 258 a22.5 22.5 0 0 0 45 0 Z" fill="' + f + '"/>';
      bulbs += '<circle class="lpi-bulb" style="animation-delay:' + (-(i * 0.37) % 2.6).toFixed(2) + 's" cx="' + (x + 22.5) +
        '" cy="287" r="4.2" fill="#ffe9a6"/><circle cx="' + (x + 22.5) + '" cy="287" r="11" fill="url(#lpiBulbGlow)"/>';
    }
    for (i = 0; i < 7; i++) {
      cobbles += '<path d="M' + (292 + i * 31) + ' 652 L' + (192 + i * 69) + ' 750" stroke="#8b6d44" stroke-opacity=".28" stroke-width="1.2" fill="none"/>';
    }
    for (i = 0; i < 5; i++) {
      var yy = 668 + i * 20;
      cobbles += '<path d="M' + (284 - (yy - 652) * 1.01) + ' ' + yy + ' H' + (516 + (yy - 652) * 1.01) + '" stroke="#8b6d44" stroke-opacity=".26" stroke-width="1.2"/>';
    }
    for (i = 0; i < 12; i++) {
      motes += '<circle class="lpi-mote" style="animation-delay:' + (-(i * 0.6)).toFixed(1) + 's;animation-duration:' + (5 + (i % 4)) +
        's" cx="' + (330 + (i * 37) % 140) + '" cy="' + (560 - (i * 23) % 90) + '" r="' + (1.4 + (i % 3) * 0.5) + '" fill="#fff3c4"/>';
    }
    pend = '<g stroke="#caa24a" stroke-width="2"><line x1="352" y1="372" x2="352" y2="408"/><line x1="448" y1="372" x2="448" y2="396"/></g>' +
      '<g><path d="M334 408 a18 15 0 0 1 36 0 Z" fill="url(#lpiGold)"/><circle cx="352" cy="410" r="9" fill="#fffbe6"/><circle cx="352" cy="412" r="26" fill="url(#lpiBulbGlow)"/>' +
      '<path d="M430 396 a18 15 0 0 1 36 0 Z" fill="url(#lpiGold)"/><circle cx="448" cy="398" r="9" fill="#fffbe6"/><circle cx="448" cy="400" r="26" fill="url(#lpiBulbGlow)"/></g>';

    function lantern(cx, delay, rope) {
      return '<g>' + (rope ? '<path d="M' + cx + ' 452 V474" stroke="#caa24a" stroke-width="2" stroke-dasharray="2 2"/><circle cx="' + cx + '" cy="474" r="3" fill="#d9a940"/>' : '') +
        '<line x1="' + cx + '" y1="360" x2="' + cx + '" y2="392" stroke="#caa24a" stroke-width="3"/>' +
        '<path d="M' + (cx - 14) + ' 392 h28 l-4 54 h-20 Z" fill="url(#lpiGold)"/>' +
        '<rect x="' + (cx - 10) + '" y="398" width="20" height="42" rx="3" fill="#fff3c9" opacity=".95"/>' +
        '<ellipse class="lpi-flame" style="animation-delay:' + delay + 's" cx="' + cx + '" cy="420" rx="5" ry="9" fill="#ffb347"/>' +
        '<circle cx="' + cx + '" cy="420" r="40" fill="url(#lpiBulbGlow)"/>' +
        '<path d="M' + (cx - 16) + ' 446 h32 l-3 6 h-26 Z" fill="#8f6a1c"/></g>';
    }
    function planter(cx) {
      return '<g><ellipse cx="' + cx + '" cy="650" rx="40" ry="7" fill="#000" opacity=".25"/>' +
        '<circle cx="' + cx + '" cy="590" r="36" fill="url(#lpiBush)"/>' +
        '<ellipse cx="' + (cx - 12) + '" cy="578" rx="9" ry="13" fill="#fff" opacity=".18" transform="rotate(-25 ' + (cx - 12) + ' 578)"/>' +
        '<rect x="' + (cx - 6) + '" y="620" width="12" height="14" fill="#6b4a2a"/>' +
        '<path d="M' + (cx - 30) + ' 630 h60 l-8 22 h-44 Z" fill="url(#lpiPot)"/>' +
        '<rect x="' + (cx - 34) + '" y="624" width="68" height="10" rx="4" fill="url(#lpiPot)"/></g>';
    }

    var defs =
      '<radialGradient id="lpiAura" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#ffd890" stop-opacity=".75"/><stop offset=".6" stop-color="#ffb866" stop-opacity=".22"/><stop offset="1" stop-color="#ffb866" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="lpiTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b6b80"/><stop offset="1" stop-color="#0a3a4a"/></linearGradient>' +
      '<linearGradient id="lpiTeal2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a8aa1"/><stop offset="1" stop-color="#145a6e"/></linearGradient>' +
      '<linearGradient id="lpiCream" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e8dcc4"/></linearGradient>' +
      '<linearGradient id="lpiStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8cbb0"/><stop offset=".35" stop-color="#fbf4e4"/><stop offset="1" stop-color="#cdbf9f"/></linearGradient>' +
      '<linearGradient id="lpiGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#d9a940"/><stop offset="1" stop-color="#8f6a1c"/></linearGradient>' +
      '<linearGradient id="lpiRib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#f1e5c8"/></linearGradient>' +
      '<linearGradient id="lpiInside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".45" stop-color="#ffcf7e"/><stop offset="1" stop-color="#f09a4a"/></linearGradient>' +
      '<linearGradient id="lpiFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7b0"/><stop offset="1" stop-color="#e9a65a"/></linearGradient>' +
      '<linearGradient id="lpiPath" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a0"/><stop offset="1" stop-color="#b89560"/></linearGradient>' +
      '<radialGradient id="lpiBulbGlow"><stop offset="0" stop-color="#ffe9a6" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a6" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="lpiBush" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#8fd36c"/><stop offset=".6" stop-color="#3b8f45"/><stop offset="1" stop-color="#1c5a2e"/></radialGradient>' +
      '<linearGradient id="lpiPot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1eadf"/><stop offset=".6" stop-color="#d4c9b5"/><stop offset="1" stop-color="#a99c86"/></linearGradient>' +
      '<radialGradient id="lpiSpill" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="lpiArch"><path d="M290 650 V440 A110 110 0 0 1 510 440 V650 Z"/></clipPath>';

    return '<svg class="lpi-svg" viewBox="0 0 800 760" role="img" aria-label="The entrance to La Pause" preserveAspectRatio="xMidYMax meet"><defs>' + defs + '</defs>' +
      '<ellipse cx="400" cy="420" rx="420" ry="360" fill="url(#lpiAura)"/>' +
      '<ellipse cx="400" cy="746" rx="360" ry="16" fill="#000" opacity=".28"/>' +
      '<path d="M270 650 L530 650 L650 756 L150 756 Z" fill="url(#lpiPath)"/>' + cobbles +
      '<ellipse cx="400" cy="668" rx="210" ry="70" fill="url(#lpiSpill)" opacity=".85"/>' +
      '<rect x="112" y="150" width="576" height="500" rx="10" fill="url(#lpiTeal)"/>' +
      '<g opacity=".16" stroke="#fff" stroke-width="1"><path d="M112 300 H688M112 380 H688M112 460 H688M112 540 H688M112 620 H688"/></g>' +
      '<rect x="104" y="140" width="592" height="16" rx="6" fill="url(#lpiStone)"/>' +
      '<g><rect x="104" y="156" width="34" height="494" fill="url(#lpiStone)"/><rect x="662" y="156" width="34" height="494" fill="url(#lpiStone)"/>' +
      '<g stroke="#b9a981" stroke-opacity=".55" stroke-width="1.2"><path d="M114 160V648M124 160V648M132 160V648M668 160V648M676 160V648M686 160V648"/></g>' +
      '<rect x="98" y="640" width="46" height="14" rx="3" fill="url(#lpiStone)"/><rect x="656" y="640" width="46" height="14" rx="3" fill="url(#lpiStone)"/></g>' +
      '<g><rect x="262" y="160" width="276" height="46" rx="9" fill="url(#lpiGold)"/><rect x="267" y="165" width="266" height="36" rx="6" fill="#0d4254"/>' +
      '<text x="400" y="192" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-style="italic" font-weight="600" font-size="30" letter-spacing="6" fill="#f8dc8a">La Pause</text></g>' +
      '<g class="lpi-awn">' + stripes + scal +
      '<rect x="130" y="214" width="540" height="6" fill="#fff" opacity=".35"/><ellipse cx="400" cy="284" rx="290" ry="9" fill="#000" opacity=".16"/>' + bulbs + '</g>' +
      '<path d="M272 650 V440 A128 128 0 0 1 528 440 V650" fill="none" stroke="url(#lpiStone)" stroke-width="22"/>' +
      '<path d="M283 650 V440 A117 117 0 0 1 517 440 V650" fill="none" stroke="url(#lpiGold)" stroke-width="3"/>' +
      '<g clip-path="url(#lpiArch)"><g class="lpi-door"><path d="M290 650 V440 A110 110 0 0 1 510 440 V650 Z" fill="url(#lpiInside)"/>' +
      '<polygon points="400,330 250,650 330,650" fill="#fff" opacity=".13"/><polygon points="400,330 470,650 560,650" fill="#fff" opacity=".1"/><polygon points="400,330 380,650 420,650" fill="#fff" opacity=".12"/>' +
      '<rect x="290" y="574" width="220" height="76" fill="url(#lpiFloor)"/><ellipse cx="400" cy="602" rx="90" ry="12" fill="#fff" opacity=".4"/></g>' + pend +
      '<g opacity=".9"><path d="M300 610 q-14 -40 8 -62 q10 18 4 62 Z" fill="#2c7a45"/><path d="M312 612 q6 -44 30 -58 q2 28 -14 58 Z" fill="#3b9055"/><rect x="302" y="606" width="24" height="26" rx="4" fill="#d9cdb6"/></g>' +
      '<g opacity=".82"><rect x="440" y="548" width="62" height="64" rx="5" fill="#8d5b32" opacity=".5"/><rect x="448" y="556" width="46" height="9" rx="2" fill="#fff4cf" opacity=".7"/><rect x="448" y="574" width="46" height="9" rx="2" fill="#fff4cf" opacity=".55"/></g>' +
      motes + '<g stroke="#f4e6c1" stroke-width="3" fill="none" opacity=".75"><path d="M400 330 V650"/><path d="M290 450 H510"/><path d="M290 560 H510"/></g></g>' +
      lantern(174, 0, false) + lantern(626, -0.8, true) + planter(176) + planter(624) +
      '<g class="lpi-ribbon"><path d="M92 26 H708 L688 70 L708 114 H92 L112 70 Z" fill="#0a2f3c" opacity=".35" transform="translate(0 5)"/>' +
      '<path d="M92 24 H708 L688 68 L708 112 H92 L112 68 Z" fill="url(#lpiRib)" stroke="url(#lpiGold)" stroke-width="3"/>' +
      '<path d="M92 24 L64 40 L92 56 Z M708 24 L736 40 L708 56 Z" fill="#d9c9a0"/><path d="M112 34 H688 M112 102 H688" stroke="#d9a940" stroke-width="1" opacity=".7"/></g>' +
      '</svg>';
  }


  /* ---------- game state ---------- */
  function gameStarted() {
    var p = document.getElementById("pick");
    if (p) return p.hidden || getComputedStyle(p).display === "none";
    return !!document.getElementById("gateBox") || document.body.classList.contains("playing");
  }
  function gateOpen() { var g = document.getElementById("gateBox"); return g && !g.hidden; }

  /* media that must stop while the learner is in La Pause, and come back after */
  var paused = [];
  function pauseGame() {
    paused = [];
    document.querySelectorAll("audio,video").forEach(function (m) {
      if (!m.paused && !m.ended) { paused.push(m); try { m.pause(); } catch (e) {} }
    });
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
  }
  function resumeGame() { paused.forEach(function (m) { try { var p = m.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }); paused = []; }

  /* ---------- the side icon (appears only inside the game) ---------- */
  function sideButton() {
    if (document.getElementById("lpiSide")) return;
    var b = el("button", "lpi-side"); b.id = "lpiSide"; b.type = "button"; b.hidden = true;
    b.setAttribute("aria-label", "La Pause"); b.title = "La Pause";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l2-5h14l2 5M3 9h18M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v8h14v-8M10 20v-5h4v5"/></svg>';
    b.onclick = function () { if (!busy) { closeCard(); showCard(true); } };
    document.body.appendChild(b);
  }
  function sync() {
    var b = document.getElementById("lpiSide");
    var on = gameStarted();
    if (b) b.hidden = !on || busy;
    if (on && !started) { started = true; schedule(CFG.minutes); }
    if (!on && started) { started = false; clearTimeout(timer); closeCard(); }
  }

  /* ---------- timing: every N minutes, active or idle ---------- */
  function schedule(min) { clearTimeout(timer); timer = setTimeout(tick, Math.max(0.1, min) * 60000); }
  function tick() {
    if (!started) return;
    if (busy || document.hidden || gateOpen()) { schedule(0.25); return; }
    showCard();
  }

  /* ---------- the small invitation card ---------- */
  function closeCard() { if (card) { var c = card; card = null; c.classList.remove("in"); setTimeout(function () { c.remove(); }, 500); } }
  function showCard(manual) {
    if (card || busy) return;
    css().then(function () {
      if ((!started && !manual) || card || busy) return;
      var c = el("div", "lpx"), pic = el("div", "lpx-pic"), pill = el("div", "lpx-pill", "<i></i><span>La Pause</span><i></i>"),
          go = el("button", "lpx-go"), no = el("button", "lpx-x");
      c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "La Pause");
      pic.innerHTML = '<img src="/assets/la-pause/scenes/town.webp" alt="">';
      go.type = no.type = "button"; go.innerHTML = 'Explore <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
      no.setAttribute("aria-label", "Not now"); no.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      c.insertAdjacentHTML("beforeend", '<svg class="lpx-wave" viewBox="0 0 400 90" preserveAspectRatio="none"><path d="M0 40 C90 6 170 24 250 56 S360 70 400 30 V90 H0Z" fill="#0c4a37" opacity=".85"/><path d="M0 62 C100 30 190 80 280 70 S370 44 400 34" fill="none" stroke="#e9c566" stroke-width="2" opacity=".7"/></svg>');
      /* the picture opens up on each building in turn, quickly, to draw the eye */
      var im = pic.firstChild, pts = [[.27, .26], [.76, .24], [.76, .74], [.25, .74]], pi = 0, SC = 2.2;
      function glide() {
        if (card !== c) return;
        var p = pts[pi++ % pts.length], lim = (SC - 1) / 2,
            tx = Math.max(-lim, Math.min(lim, -SC * (p[0] - .5))) * 100 / SC, ty = Math.max(-lim, Math.min(lim, -SC * (p[1] - .5))) * 100 / SC;
        im.style.transform = "scale(" + SC + ") translate(" + tx + "%," + ty + "%)";
        setTimeout(glide, 3400);
      }
      im.style.transition = "transform 1.9s cubic-bezier(.45,0,.25,1)"; im.style.transformOrigin = "50% 50%";
      c.appendChild(pic); c.appendChild(pill); c.appendChild(go); c.appendChild(no); document.body.appendChild(c); card = c;
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add("in"); }); });
      setTimeout(glide, 500);
      go.onclick = function () { var rc = pic.getBoundingClientRect(); if (card) { card.remove(); card = null; } summon(false, rc); };
      no.onclick = function () { closeCard(); if (!manual) schedule(CFG.retryMinutes); };
      /* if nobody answers, the card tucks itself away and tries again at the next beat */
      setTimeout(function () { if (card === c) { closeCard(); if (!manual) schedule(CFG.retryMinutes); } }, 60000);
    });
  }

  /* ---------- the town page pulls the learner in; La Pause stays alive behind the game ---------- */
  var worldEl = null, worldFrame = null, worldReady = false;
  function summon(ask, from) {
    if (busy) return Promise.resolve(false);
    busy = true; clearTimeout(timer); sync();
    return css().then(function () {
      pauseGame();
      var pull = el("div", "lpi-pull"); pull.innerHTML = '<img src="/assets/la-pause/scenes/town.webp" alt="">';
      var im = pull.firstChild;
      if (from) { pull.classList.add("fromcard"); im.style.cssText = "left:" + from.left + "px;top:" + from.top + "px;width:" + from.width + "px;height:" + from.height + "px;border-radius:16px"; }
      document.body.appendChild(pull);
      document.body.classList.add("lpi-zoom");
      requestAnimationFrame(function () { requestAnimationFrame(function () { pull.classList.add("on"); if (from) im.style.cssText = "left:0;top:0;width:100%;height:100%;border-radius:0"; }); });
      if (!worldEl) preload();
      return sleep(1250).then(function () {
        if (!ask) return openWorld(pull);
        return new Promise(function (resolve) {
          var q = el("div", "lpi-ask"), go = el("button", "lpc-go"), no = el("button", "lpc-no");
          q.innerHTML = "<b></b><i></i>"; q.firstChild.textContent = CFG.headline; q.lastChild.textContent = "Step inside La Pause?";
          go.type = no.type = "button"; go.textContent = CFG.accept; no.textContent = "Back to the game";
          var row = el("div", "lpc-row"); row.appendChild(go); row.appendChild(no); q.appendChild(row); pull.appendChild(q);
          requestAnimationFrame(function () { q.classList.add("in"); });
          go.onclick = function () { q.remove(); openWorld(pull).then(resolve); };
          no.onclick = function () {
            document.body.classList.remove("lpi-zoom"); pull.classList.remove("on");
            sleep(600).then(function () { pull.remove(); resolve(); });
          };
        });
      });
    }).then(function () {
      document.body.classList.remove("lpi-zoom");
      busy = false; resumeGame(); sync(); if (started) schedule(CFG.minutes);
      return true;
    });
  }
  function enter() { return summon(false); }

  function preload() {
    worldEl = el("div", "lpi-world"); worldFrame = el("iframe"); var back = el("button", "lpi-back");
    back.type = "button"; back.textContent = "Back to the game";
    worldFrame.title = "La Pause"; worldFrame.setAttribute("allow", "autoplay"); worldFrame.src = "/la-pause/?embed=1&v=1128";
    worldEl.appendChild(worldFrame); worldEl.appendChild(back); document.body.appendChild(worldEl);
    back.onclick = function () { worldEl._close && worldEl._close(); };
    window.addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.lapause === "ready") worldReady = true;
      if (e.data.lapause === "exit" && worldEl._close) worldEl._close();
    });
  }
  function tell(m) { try { worldFrame.contentWindow.postMessage({ lapauseCmd: m }, location.origin); } catch (e) {} }

  /* shows the world (first time it loads, after that it simply comes back exactly as it was left) */
  function openWorld(pull) {
    return new Promise(function (resolve) {
      var w = worldEl, first = !worldReady, closed = false; try { sessionStorage.setItem('lpOpen', '1'); } catch (e) {}
      w.classList.remove("away"); w.classList.remove("slow");
      var first_auto = !w._played; w._played = true;
      function show() { w.classList.add("on"); if (first_auto) setTimeout(function () { tell("music"); }, 600); setTimeout(function () { pull.style.visibility = "hidden"; }, 700); }
      if (worldReady) show(); else { var iv = setInterval(function () { if (worldReady) { clearInterval(iv); show(); } }, 100); setTimeout(function () { clearInterval(iv); if (!closed) show(); }, 9000); }
      setTimeout(function () { if (!closed && !worldReady) w.classList.add("slow"); }, 4000);
      w._close = function () {
        if (closed) return; closed = true; w._close = null;
        tell("pause"); try { sessionStorage.removeItem('lpOpen'); sessionStorage.removeItem('lpHub'); } catch (e) {}
        w.classList.add("leaving"); w.classList.remove("on");
        document.body.classList.remove("lpi-zoom");
        sleep(700).then(function () { w.classList.remove("leaving"); w.classList.add("away"); pull.remove(); resolve(); });
      };
    });
  }

  function restore() {
    busy = true;
    css().then(function () {
      preload(); worldEl._played = true; var dummy = el("div"); dummy.style.display = "none"; document.body.appendChild(dummy);
      return openWorld(dummy);
    }).then(function () { busy = false; sync(); });
  }
  function init() {
    css(); sideButton(); sync();
    var was = false; try { was = sessionStorage.getItem("lpOpen") === "1"; } catch (e) {}
    if (was) restore();
    var p = document.getElementById("pick");
    if (p) new MutationObserver(sync).observe(p, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
    setInterval(sync, 2000);
  }
  if (document.body) init(); else document.addEventListener("DOMContentLoaded", init);

  /* kept so existing game code can still call it: the timer now does the inviting */
  window.laPause = { safeMoment: function () { return Promise.resolve(false); }, open: enter, show: function () { return summon(true); }, _card: showCard };
})();
