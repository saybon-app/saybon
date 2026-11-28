/* La Pause world (v2): the town picture is the menu; tap a building and you zoom into its open-roof picture; tap a room to play. */
(function () {
  "use strict";
  var A = "/assets/la-pause/", LP = window.LP, D = window.LP_DATA, ctx = null, S = {}, backLbl = "";
  var ADULT = ["w-slim-1", "w-slim-2", "w-slim-3", "w-slim-4", "w-avg-1", "w-avg-2", "w-avg-3", "w-avg-4", "w-full-1", "w-full-2", "w-full-3", "w-full-4", "m-slim-1", "m-slim-2", "m-slim-3", "m-slim-4", "m-avg-1", "m-avg-2", "m-avg-3", "m-avg-4", "m-full-1", "m-full-2", "m-full-3", "m-full-4"];
  var KIDS = ["kid-girl-1", "kid-girl-2", "kid-girl-3", "kid-girl-4", "kid-boy-1", "kid-boy-2", "kid-boy-3", "kid-boy-4"], OLD = ["old-w-1", "old-w-2", "old-m-1", "old-m-2"];
  function R(a) { return a[Math.floor(Math.random() * a.length)]; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function src(k) { /* "s5-053" -> object sheet, "m:cart-mid" -> supermarket, "p:id" -> person */
    if (k.indexOf("m:") === 0) return A + "mart/" + k.slice(2) + ".webp";
    if (k.indexOf("p:") === 0) return A + "people/" + k.slice(2) + ".webp";
    return A + "obj/" + k + ".webp";
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var HAIRS = { m: ["short-black", "short-brown", "short-blonde", "short-red", "curly-black", "curly-brown", "afro-black", "afro-brown"], w: ["long-black", "long-brown", "long-blonde", "pony-black", "pony-brown", "pony-blonde", "pony-red", "bun-black", "bun-brown", "bun-blonde", "bun-red", "curly-black", "curly-brown", "curly-red", "afro-black", "afro-brown", "afro-red", "braids-black", "braids-brown", "braids-red"],
    k: ["short-black", "short-brown", "afro-black", "afro-brown", "pony-black", "pony-brown", "braids-black", "braids-brown", "curly-black", "curly-brown"], o: ["short-grey", "bun-grey", "short-grey2"] };
  var T = ["tee-yellow", "tee-blue", "tee-red", "tee-green", "shirt-blue", "shirt-white", "sweater-cream", "sweater-navy", "hoodie-yellow", "hoodie-blue"], TW = T.concat(["blouse-pink", "blouse-white", "blouse-pink"]);
  var BOT = ["jeans-light", "jeans-dark", "pants-beige", "pants-black"], BW = BOT.concat(["skirt-pink", "skirt-navy", "skirt-pink"]), DR = ["dress-yellow", "dress-pink", "dress-purple", "dress-green"];
  var SH = ["shoes-white", "shoes-blue", "shoes-red", "shoes-green", "boots-brown", "boots-black", "sandals-brown", "oxford-black"], SHW = SH.concat(["heels-black", "heels-red", "maryjane-black", "sandals-pink"]);
  function outfit(id) {
    var kid = /^kid/.test(id), old = /^old/.test(id), wom = /^(w-|kid-girl|old-w)/.test(id), o = {};
    o.hair = pick(old ? HAIRS.o : kid ? HAIRS.k : wom ? HAIRS.w : HAIRS.m);
    if (/^kid-boy/.test(id) && /pony|braids/.test(o.hair)) o.hair = "short-black";
    if (wom && Math.random() < (old ? .4 : .5)) o.dress = pick(DR); else { o.top = pick(wom ? TW : T); o.bottom = pick(wom ? BW : (kid ? BOT.concat(["shorts-khaki", "shorts-blue"]) : BOT)); }
    o.shoes = pick(wom ? SHW : SH);
    if (Math.random() < .14) o.hat = pick(["cap-blue", "cap-red", "beret-yellow", "hat-straw", "beanie-blue"]);
    if (Math.random() < .12) o.glasses = pick(["glasses", "sunglasses"]);
    if (wom && Math.random() < .25) o.bag = pick(["bag-cream", "bag-red"]);
    if (!kid && Math.random() < .12) o.scarf = pick(["scarf-red", "scarf-plaid", "scarf-yellow"]);
    return o;
  }
  function pnode(id, H) {
    var K = LP.kit; id = id || R(ADULT.concat(ADULT, KIDS, OLD)); var h = ph(id, H);
    if (K && K.avatar && S.ok) { try { return K.avatar(id, outfit(id), h); } catch (e) {} }
    var i = el("img"); i.src = src("p:" + id); i.alt = ""; i.style.height = h + "px"; return i;
  }
  function ph(id, H) { return Math.round(/^kid/.test(id) ? H * .74 : /^old/.test(id) ? H * .9 : H); }

  /* ---------- the five pictures. Rects are [x, y, w, h] in % of each picture ---------- */
  var SC = A + "scenes/";
  var TOWN = { img: "town", ar: 1672 / 941, hubs: { shopping: [1, 1, 48, 45], engineering: [57, 1, 42, 47], "home-garden": [1, 48, 45, 50], "mind-games": [54, 50, 45, 48] } };
  var HUB = {
    shopping: { img: "mall", ar: 1752 / 897, zones: { fashion: [0, 8, 27, 64], supermarket: [29, 6, 23, 66], salon: [53, 8, 21, 62], beauty: [75, 8, 25, 62] },
      ppl: [[30, 86], [66, 88], [47, 58], [14, 60], [84, 62]] },
    engineering: { img: "eng", ar: 1672 / 941, zones: { car: [1, 6, 34, 38], construction: [35, 4, 32, 40], bridges: [67, 4, 33, 40], robotics: [3, 46, 47, 34], inventions: [51, 46, 47, 34] },
      ppl: [[22, 36], [50, 38], [80, 36], [38, 72], [70, 72]] },
    "home-garden": { img: "home", ar: 1671 / 941, zones: { interior: [3, 2, 62, 31], house: [3, 34, 29, 42], outdoor: [33, 46, 28, 32], garden: [62, 6, 36, 70] },
      ppl: [[30, 28], [18, 60], [48, 70], [70, 62], [86, 40]] },
    "mind-games": { img: "games", ar: 1670 / 941, zones: { puzzles: [3, 5, 47, 33], memory: [51, 5, 46, 33], words: [3, 40, 47, 35], logic: [51, 40, 46, 35] },
      ppl: [[22, 36], [74, 36], [24, 72], [78, 72]] }
  };
  var root, scroll, town, hubs = {}, cur = null, busy = false, mounted = false, backLbl = "";

  function fit(layer, ar) {
    var vw = root.clientWidth, vh = root.clientHeight, w = Math.max(vw, vh * ar), h = w / ar, sh = layer.firstChild;
    sh.style.width = w + "px"; sh.style.height = h + "px"; layer.style.setProperty("--k", (h / 941).toFixed(4));
    layer.scrollLeft = (w - vw) / 2; layer.scrollTop = (h - vh) / 2;
  }
  function fitAll() { if (!mounted) return; fit(town, TOWN.ar); Object.keys(hubs).forEach(function (k) { fit(hubs[k], HUB[k].ar); }); }
  /* drag to pan with the mouse (touch scrolls natively); a drag never counts as a tap */
  function pan(layer) {
    var d = null;
    layer.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") return; d = { x: e.clientX, y: e.clientY, l: layer.scrollLeft, t: layer.scrollTop, m: false }; });
    window.addEventListener("pointermove", function (e) { if (!d || d.layer === false) return; var dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.m && Math.abs(dx) + Math.abs(dy) > 6) { d.m = true; layer.classList.add("drag"); } if (d.m) { layer.scrollLeft = d.l - dx; layer.scrollTop = d.t - dy; } });
    window.addEventListener("pointerup", function () { if (d && d.m) { layer._moved = Date.now(); } d = null; layer.classList.remove("drag"); });
    layer.addEventListener("click", function (e) { if (layer._moved && Date.now() - layer._moved < 250) { e.stopPropagation(); e.preventDefault(); } }, true);
  }

  /* ---------- the camera tour: zoom in on a building, glide to the next, zoom in, and on and on ---------- */
  var tour = { on: false, i: -1, t: null, idle: null }, ORDER = ["shopping", "engineering", "mind-games", "home-garden"];
  function tourTo(hid) {
    var sh = town.firstChild, r = hid ? TOWN.hubs[hid] : null, vw = root.clientWidth, vh = root.clientHeight, W = sh.offsetWidth, H = sh.offsetHeight;
    sh.style.transformOrigin = "0 0";
    if (!r) { sh.style.transform = "none"; return; }
    var sc = 2.1, px = W * (r[0] + r[2] / 2) / 100, py = H * (r[1] + r[3] / 2) / 100;
    var tx = Math.min(0, Math.max(vw - sc * W, vw / 2 - sc * px)) + town.scrollLeft, ty = Math.min(0, Math.max(vh - sc * H, vh / 2 - sc * py)) + town.scrollTop;
    sh.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + sc + ")";
  }
  function tourStep() {
    if (!tour.on || cur) return;
    tour.i = (tour.i + 1) % ORDER.length; tourTo(ORDER[tour.i]);
    tour.t = setTimeout(tourStep, 7200);
  }
  function tourStart() {
    if (tour.on || cur || !mounted) return; tour.on = true; town.classList.add("touring"); town.style.overflow = "hidden";
    tour.t = setTimeout(tourStep, 900);
  }
  function tourStop(instant) {
    clearTimeout(tour.t); clearTimeout(tour.idle);
    if (!tour.on) return; tour.on = false;
    var sh = town.firstChild; if (instant) sh.style.transition = "none";
    tourTo(null); town.style.overflow = ""; town.classList.remove("touring");
    if (instant) { void sh.offsetWidth; sh.style.transition = ""; }
  }
  function tourLater() { clearTimeout(tour.idle); tour.idle = setTimeout(function () { if (!cur) tourStart(); }, 14000); }

  function spot(r, cls) { var d = el("button", cls); d.type = "button"; d.style.cssText = "left:" + r[0] + "%;top:" + r[1] + "%;width:" + r[2] + "%;height:" + r[3] + "%"; return d; }
  function pill(fr, en, icon) { var t = el("div", "lw2-tag"); t.innerHTML = (icon ? "<i>" + icon + "</i>" : "") + "<span><b></b><em></em></span>"; t.querySelector("b").textContent = fr; t.querySelector("em").textContent = en; return t; }

  function folk(layer, list) {
    list.forEach(function (p, i) {
      var id = R(ADULT.concat(ADULT, OLD, KIDS)), d = el("div", "lw2-p"), b = el("div", "lw2-pb");
      d.style.cssText = "left:" + p[0] + "%;top:" + p[1] + "%;z-index:" + Math.round(p[1]) + ";--dl:" + (-(i * 1.3)).toFixed(1) + "s;--sp:" + (3.2 + (i % 3) * .7).toFixed(1) + "s";
      var av = pnode(id, 200); b.appendChild(av); d.appendChild(b); layer.appendChild(d);
      d.dataset.h = ph(id, 200);
      b.style.height = d.dataset.h + "px";
    });
  }

  function build() {
    var host = document.getElementById("home"); if (!host) return;
    host.classList.add("world"); host.innerHTML = "";
    root = el("div", "lw2"); root.innerHTML = '<div class="lw2-scroll"></div><div class="lw2-title">La Pause</div>';
    host.appendChild(root); scroll = root.querySelector(".lw2-scroll");
    /* the town */
    town = el("div", "lw2-layer lw2-town"); var tsh = el("div", "lw2-sheet"); tsh.innerHTML = '<img src="' + SC + TOWN.img + '.webp" alt="" draggable="false">'; town.appendChild(tsh); pan(town); ['pointerdown','wheel','touchstart'].forEach(function (ev) { town.addEventListener(ev, function () { if (tour.on) { tourStop(false); } tourLater(); }, { passive: true }); });
    D.hubs.forEach(function (h) {
      var r = TOWN.hubs[h.id]; if (!r) return;
      var b = spot(r, "lw2-hot"); b.setAttribute("aria-label", h.fr);
      var t = pill(h.fr, h.en, LP.icon ? LP.icon(h.emblem || (h.activities[0] && h.activities[0].emblem)) : ""); t.style.setProperty("--tone", h.tone ? h.tone.a : "#d9a940"); b.appendChild(t);
      b.onclick = function () { enter(h, r); };
      tsh.appendChild(b);
    });
    scroll.appendChild(town);
    /* the hubs */
    D.hubs.forEach(function (h) {
      var def = HUB[h.id]; if (!def) return;
      var L = el("div", "lw2-layer lw2-hub"), sh = el("div", "lw2-sheet"); sh.innerHTML = '<img src="' + SC + def.img + '.webp" alt="" draggable="false">'; L.appendChild(sh); pan(L);
      Object.keys(def.zones).forEach(function (zid) {
        var a = h.activities.filter(function (q) { return q.id === zid; })[0]; if (!a) return;
        var b = spot(def.zones[zid], "lw2-hot lw2-room"); b.setAttribute("aria-label", a.fr);
        b.appendChild(pill(a.fr, a.en, LP.icon ? LP.icon(a.emblem) : ""));
        b.onclick = function (e) { e.stopPropagation(); if (busy) return; if (ctx && ctx.say) ctx.say(a); setTimeout(function () { if (ctx && ctx.start) ctx.start(h, a); }, 380); };
        sh.appendChild(b);
      });
      folk(sh, def.ppl);
      hubs[h.id] = L; scroll.appendChild(L);
    });
    mounted = true; fitAll();
    var rh = null; try { rh = sessionStorage.getItem('lpHub'); } catch (e) {}
    var hh = rh && D.hubs.filter(function (q) { return q.id === rh; })[0];
    if (hh && HUB[rh]) enter(hh, TOWN.hubs[rh], true); else setTimeout(tourStart, 700);
  }

  function enter(h, r, quick) {
    if (busy || cur) return; busy = true; cur = h; tourStop(true); try { sessionStorage.setItem('lpHub', h.id); } catch (e) {}
    var sh = town.firstChild, ox = sh.offsetLeft + sh.offsetWidth * (r[0] + r[2] / 2) / 100 - town.scrollLeft, oy = sh.offsetTop + sh.offsetHeight * (r[1] + r[3] / 2) / 100 - town.scrollTop;
    town.style.setProperty("--ox", ox + "px"); town.style.setProperty("--oy", oy + "px");
    root.classList.add("inside"); hubs[h.id].classList.add("on");
    var lbl = document.getElementById("backBtnLbl"); if (lbl) { backLbl = backLbl || lbl.textContent; lbl.textContent = "La Pause"; }
    if (ctx && ctx.say && !quick) ctx.say(h);
    setTimeout(function () { busy = false; }, quick ? 100 : 1000);
  }
  function leave() {
    if (!cur || busy) return; busy = true;
    var lbl = document.getElementById("backBtnLbl"); if (lbl && backLbl) lbl.textContent = backLbl;
    hubs[cur.id].classList.remove("on"); root.classList.remove("inside");
    try { sessionStorage.removeItem('lpHub'); } catch (e) {}
    setTimeout(function () { cur = null; busy = false; tourLater(); }, 800);
  }

  window.LP_WORLD = {
    build: function (c) {
      ctx = c; var go = function () { S.ok = !!(LP.kit && LP.kit.avatar); build(); };
      try { (LP.kit && LP.kit.avatarBoot ? LP.kit.avatarBoot() : Promise.resolve()).then(go, go); } catch (e) { go(); }
      var rs; window.addEventListener("resize", function () { clearTimeout(rs); rs = setTimeout(fitAll, 150); });
    },
    inside: function () { return !!cur; }, leave: leave, back: function () {}
  };
})();
