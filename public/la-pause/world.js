/* La Pause world: the four hubs as a little town seen from above. Tap one: the camera swoops in, the roof lifts off and you look
   down into the busy rooms. Everything moves; tap a department sign to go in. Art: /assets/la-pause/ (cut from your sheets). */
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
  function img(k) { return '<img src="' + src(k) + '" alt="" draggable="false">'; }
  function bb(x, y, h, k, cls, inner) {
    var d = el("div", "lw-bb"), anim = "", w = el("div", "lw-w"); (cls || "").split(" ").forEach(function (c) { if (/^lw-(bob|sway|work|float|spin)$/.test(c)) anim = c; else if (c) d.classList.add(c); });
    d.style.left = x + "px"; d.style.top = y + "px"; d.style.height = h + "px"; if (anim) w.classList.add(anim);
    w.innerHTML = inner != null && inner !== "" ? inner : (inner === "" ? "" : img(k)); d.appendChild(w); return d;
  }
  function person(x, y, H, cls, id) { id = id || R(ADULT.concat(ADULT, KIDS, OLD)); var d = bb(x, y, ph(id, H), "", cls || "", ""); d.firstChild.appendChild(pnode(id, H)); return d; }
  function walker(x0, x1, y, H, dur, delay, inner, cls) {
    var d = el("div", "lw-bb lw-walk " + (cls || "")); d.style.cssText = "top:" + y + "px;height:" + H + "px;--x0:" + x0 + "px;--x1:" + x1 + "px;--d:" + dur + "s;--dl:" + (-delay) + "s;left:" + x0 + "px";
    var bob = el("div", "lw-bob"); [].concat(inner).forEach(function (n) { if (typeof n === "string") bob.insertAdjacentHTML("beforeend", n); else bob.appendChild(n); });
    var fl = el("div", "lw-flip"); fl.appendChild(bob); d.appendChild(fl); return d;
  }
  function walkP(x0, x1, y, H, dur, delay, id) { id = id || R(ADULT.concat(ADULT, KIDS, OLD)); return walker(x0, x1, y, ph(id, H), dur, delay, pnode(id, H)); }
  function cartImg(k) { var i = el("img", "cart"); i.src = src(k); i.alt = ""; return i; }

  /* ---------- the town ---------- */
  var WALL = { shopping: "#f3d3dc", engineering: "#f5e1bb", "home-garden": "#d8efde", "mind-games": "#dde0f7" };
  var FLOOR = { shopping: "s10-002", engineering: "s10-007", "home-garden": "s10-001", "mind-games": "s10-012" };
  function layout(portrait) {
    if (!portrait) return { W: 1400, H: 900, roads: [{ x: 0, y: 405, w: 1400, h: 120 }, { x: 665, y: 0, w: 70, h: 900, v: 1 }], lanes: [440, 466, 494],
      hubs: { shopping: [150, 60, 420, 290], engineering: [800, 60, 440, 290], "home-garden": [140, 570, 430, 270], "mind-games": [810, 570, 430, 270] } };
    return { W: 580, H: 2100, roads: [0, 1, 2].map(function (i) { return { x: 0, y: 372 + i * 500, w: 580, h: 130 }; }), lanes: null,
      hubs: { shopping: [70, 60, 440, 290], engineering: [70, 560, 440, 290], "home-garden": [70, 1060, 440, 290], "mind-games": [70, 1560, 440, 290] } };
  }
  var ROOFTOP = {
    shopping: '<div class="sk" style="left:34px;top:34px;width:110px;height:64px"></div><div class="sk" style="left:276px;top:34px;width:110px;height:64px"></div><div class="ac" style="left:40px;top:200px"></div><div class="vent" style="left:350px;top:210px"></div>',
    engineering: '<div class="ac" style="left:40px;top:40px"></div><div class="ac" style="left:110px;top:40px"></div><div class="vent" style="left:330px;top:50px"></div><div class="vent" style="left:376px;top:50px"></div>',
    "home-garden": '<div class="sk" style="left:44px;top:40px;width:96px;height:70px"></div><div class="vent" style="left:380px;top:50px"></div><div class="ac" style="left:300px;top:200px"></div>',
    "mind-games": '<div class="sk" style="left:40px;top:40px;width:300px;height:50px"></div><div class="vent" style="left:50px;top:200px"></div><div class="ac" style="left:310px;top:200px"></div>'
  };
  function tiles(a, b) { return "repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 3px,transparent 3px 22px),repeating-linear-gradient(90deg,rgba(255,255,255,.09) 0 2px,transparent 2px 36px),linear-gradient(135deg," + a + "," + b + ")"; }

  /* ---------- what is inside each hub: [x, y, height, sheet-item, class] ---------- */
  var ZONE_Y = 22;   /* the sign stands this far in front of its things */
  function inside(h, w, hh, add, zone) {
    var id = h.id;
    function z(act, x, y) { zone(act, x, y + ZONE_Y); }
    if (id === "shopping") {
      add(24, 214, 62, "s4-008"); add(62, 178, 80, "s4-003"); add(104, 200, 66, "s4-004"); z("fashion", 62, 214);
      add(142, 172, 90, "m:shelf"); add(194, 172, 90, "m:shelf"); add(168, 212, 58, "m:fruitstand"); add(228, 190, 70, "m:dairy-fridge", "", 1); z("supermarket", 178, 214);
      add(292, 170, 74, "s4-014"); add(300, 214, 56, "s4-011"); add(342, 192, 70, "s4-013"); z("salon", 310, 214);
      add(384, 170, 52, "s4-045"); add(396, 214, 44, "s4-047"); add(366, 230, 26, "s4-043"); z("beauty", 384, 214);
      add(26, 270, 40, "m:till"); add(96, 270, 56, "m:selfcheckout");
    } else if (id === "engineering") {
      add(30, 178, 70, "s5-021"); add(62, 218, 46, "s5-001"); add(92, 190, 40, "s5-022"); z("car", 60, 222);
      add(152, 172, 126, "s5-053", "lw-sway"); add(140, 222, 58, "s5-034"); add(188, 226, 16, "s5-035"); add(176, 238, 12, "s5-040"); z("construction", 154, 224);
      add(236, 176, 50, "s6-001"); add(238, 226, 46, "s6-002"); add(264, 200, 22, "s6-004"); z("bridges", 240, 226);
      add(330, 214, 72, "s6-016", "lw-work"); add(366, 184, 58, "s6-038"); add(306, 150, 26, "s6-039", "lw-float"); z("robotics", 336, 226);
      add(406, 210, 78, "s6-050", "lw-float"); add(386, 172, 40, "s6-041", "lw-float"); add(430, 184, 54, "s6-051"); z("inventions", 408, 226);
    } else if (id === "home-garden") {
      add(30, 172, 40, "s7-006"); add(54, 214, 42, "s7-002"); add(92, 182, 56, "s7-009"); add(94, 228, 36, "s7-015"); z("interior", 60, 224);
      [["s8-001", 124], ["s8-002", 138], ["s8-003", 152], ["s8-004", 166], ["s8-006", 180]].forEach(function (f, i) { add(f[1], 220 + (i % 2) * 8, 26, f[0], "lw-sway"); });
      add(150, 172, 70, "s8-014"); add(196, 244, 28, "s8-032"); add(124, 246, 22, "s8-026"); z("garden", 158, 250);
      add(244, 176, 44, "s7-047"); add(274, 196, 54, "s7-050"); add(244, 222, 24, "s7-048"); add(222, 218, 46, "s7-052"); z("house", 250, 226);
      add(318, 214, 32, "s8-039"); add(368, 176, 60, "s8-048"); add(322, 178, 42, "s8-049"); add(404, 214, 50, "s8-041", "lw-sway"); z("outdoor", 358, 226);
      add(300, 246, 26, "s8-070", "lw-bob"); add(216, 150, 14, "s8-065", "lw-float"); add(330, 150, 12, "s8-066", "lw-float");
    } else {
      add(60, 214, 58, "s9-009"); [["s9-001", 20, 160], ["s9-003", 104, 168], ["s9-007", 34, 236], ["s9-005", 100, 240]].forEach(function (p) { add(p[1], p[2], 22, p[0], "lw-float"); }); z("puzzles", 60, 214);
      for (var i = 0; i < 6; i++) add(122 + i * 21, 196 + (i % 2) * 8, 30, "s9-card0" + [1, 2, 3, 4, 5, 6][i]);
      add(150, 236, 34, "s9-011"); add(184, 236, 34, "s9-012"); z("memory", 168, 228);
      add(228, 196, 22, "s9-040"); add(250, 196, 22, "s9-019"); add(272, 196, 22, "s9-029"); add(294, 196, 22, "s9-027"); add(262, 218, 18, "s9-042", "", 1); z("words", 262, 214);
      add(352, 198, 46, "s9-087"); add(322, 226, 34, "s9-082"); add(388, 226, 22, "s9-080", "lw-bob"); add(340, 158, 32, "s9-084", "lw-float"); add(412, 190, 30, "s9-085", "lw-float"); z("logic", 356, 226);
    }
  }
  function folk(id, root, w, hh) {
    var P = function (a) { root.appendChild(a); };
    if (id === "shopping") {
      P(walker(20, 380, 262, 52, 26, 0, [pnode(null, 52), cartImg("m:cart-mid")]));
      P(walker(40, 400, 252, 52, 31, 11, [pnode(R(ADULT), 52), cartImg("m:cart-big")]));
      P(walker(30, 390, 274, 46, 22, 5, [pnode(R(KIDS), 46), cartImg("m:basket-red")]));
      P(walkP(60, 340, 244, 56, 18, 8)); P(person(86, 232, 54, "lw-bob")); P(person(318, 236, 54, "lw-bob"));
    } else if (id === "engineering") {
      P(walker(20, 400, 270, 38, 20, 0, img("s5-055"), "")); P(walker(60, 330, 254, 52, 24, 4, img("s5-054"), "lw-work"));
      P(walkP(120, 380, 244, 50, 14, 3)); P(person(120, 236, 50, "lw-work")); P(person(176, 246, 50, "lw-work")); P(person(52, 252, 50, "lw-work"));
      P(bb(204, 262, 22, "s5-030")); P(bb(300, 262, 22, "s5-030"));
    } else if (id === "home-garden") {
      P(walkP(30, 400, 266, 52, 22, 2)); P(walkP(50, 380, 250, 50, 26, 12)); P(walker(40, 360, 276, 28, 16, 6, img("s8-071")));
      P(person(142, 242, 52, "lw-work")); P(person(268, 240, 52, "lw-work")); P(person(84, 246, 52, "lw-bob"));
    } else {
      P(walkP(30, 400, 266, 52, 24, 0)); P(walkP(60, 370, 252, 50, 19, 9));
      P(person(122, 262, 48, "lw-bob")); P(person(238, 236, 52, "lw-bob")); P(person(330, 250, 40, "lw-bob", R(KIDS)));
    }
  }

  var board, rig, root, cur = null, busy = false, L = null, portrait = false, base = { s: 1, cx: 0, cy: 0 }, mounted = false;
  function put(x, st) { if (st) x.classList.add("st"); board.appendChild(x); return x; }
  function camTo(s, cx, cy) { board.style.transform = "rotateX(var(--t)) scale(" + s + ") translate3d(" + (-cx) + "px," + (-cy) + "px,0)"; }
  function homeCam() { var vw = root.clientWidth, vh = root.clientHeight; var s = portrait ? Math.min(vw / (L.W * 1.06), vh / (L.H * .53 + 150)) : Math.min(vw / (L.W * 1.06), vh / (L.H * .53 + 170)); base = { s: s, cx: L.W / 2, cy: L.H / 2 + (portrait ? 40 : 30) }; camTo(s, base.cx, base.cy); }

  function build() {
    var host = document.getElementById("home"); if (!host) return;
    host.classList.add("world"); host.innerHTML = "";
    portrait = window.innerWidth / window.innerHeight < .9; L = layout(portrait);
    root = el("div", "lw"); root.innerHTML = '<div class="lw-cam"><div class="lw-rig"><div class="lw-board" id="lwBoard"></div></div></div><div class="lw-title"><b>La Pause</b><small>Choose where to go</small></div><div class="lw-name" id="lwName"></div>';
    host.appendChild(root); board = root.querySelector("#lwBoard");
    var g = el("div", "lw-ground"); g.style.cssText = "width:" + L.W + "px;height:" + L.H + "px"; board.appendChild(g);
    L.roads.forEach(function (r) { var d = el("div", "lw-road" + (r.v ? " v" : "")); d.style.cssText = "left:" + r.x + "px;top:" + r.y + "px;width:" + r.w + "px;height:" + r.h + "px"; d.innerHTML = "<i></i>"; board.appendChild(d); });
    D.hubs.forEach(function (h) { put(hubEl(h)); });
    street();
    homeCam();
    mounted = true;
  }

  var DECOR = {
    shopping: [["s10-037", 20, 4, 70], ["s10-038", 92, 4, 70], ["s10-039", 164, 4, 70], ["s10-040", 236, 4, 70], ["s10-041", 308, 4, 70], ["s10-042", 380, 4, 40], ["s10-019", 150, 44, 120]],
    engineering: [["s10-018", 30, 22, 52], ["s10-018", 110, 22, 52], ["s6-057", 190, 26, 70], ["s6-042", 280, 26, 56], ["s10-018", 360, 22, 52], ["s5-030", 420, 56, 18]],
    "home-garden": [["s7-020", 20, 8, 84], ["s7-011", 130, 24, 56], ["s7-014", 200, 22, 44], ["s7-012", 262, 24, 40], ["s10-018", 322, 20, 56], ["s7-013", 390, 24, 40]],
    "mind-games": [["s10-043", 30, 10, 50], ["s10-047", 120, 20, 34], ["s9-009", 170, 20, 90], ["s10-047", 290, 30, 26], ["s10-043", 340, 10, 50], ["s9-084", 400, 30, 24]]
  };
  function hubEl(h) {
    var p = L.hubs[h.id], x = p[0], y = p[1], w = p[2], hh = p[3], z = 100;
    var b = el("div", "lw-b"); b.id = "lw-" + h.id; b.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + hh + "px;--h:" + z + "px;--c1:" + h.tone.a + ";--tone:" + h.tone.a;
    b.innerHTML = '<div class="lw-shadowbox"></div><div class="f floor"></div>' +
      '<div class="lw-in"><div class="lw-tilefl" style="background-image:url(' + src(FLOOR[h.id]) + ')"></div><div class="lw-wallB" style="--wall:' + WALL[h.id] + '"></div><div class="lw-wallL" style="--wall:' + WALL[h.id] + '"></div></div>' +
      '<div class="f lw-front" style="height:' + z + 'px"><div class="lw-wf"><div class="lw-awn"></div><div class="lw-sign">' + h.fr + '</div><i class="lw-win" style="left:7%"></i><i class="lw-win" style="right:7%"></i><div class="lw-door"></div></div></div>' +
      '<div class="lw-roofpiv"><div class="f lw-roof" style="transform:translateZ(' + z + 'px)"><div class="tiles" style="background:' + tiles(h.tone.a, h.tone.b) + '"></div><div class="ridge"></div><div class="emb">' + LP.icon(h.emblem) + "</div>" + ROOFTOP[h.id] + "</div></div>";
    var wb = b.querySelector(".lw-wallB");
    (DECOR[h.id] || []).forEach(function (d) { var i = el("img"); i.src = src(d[0]); i.alt = ""; i.draggable = false; i.style.cssText = "position:absolute;left:" + d[1] + "px;top:" + d[2] + "px;width:" + d[3] + "px;height:auto;filter:drop-shadow(0 3px 2px rgba(0,0,0,.2))"; wb.appendChild(i); });
    var inn = b.querySelector(".lw-in");
    function add(x2, y2, H, k, cls, hot) { inn.appendChild(bb(x2, y2, H, k, cls || "")); }
    function zone(act, x2, y2) {
      var a = h.activities.filter(function (q) { return q.id === act; })[0]; if (!a) return;
      var d = el("div", "lw-zone"); d.style.cssText = "left:" + x2 + "px;top:" + y2 + "px;--tone:" + h.tone.a;
      d.innerHTML = '<div class="lw-tag"><i>' + LP.icon(a.emblem) + "</i><span><b></b><em></em></span></div>";
      d.querySelector("b").textContent = a.fr; d.querySelector("em").textContent = a.en;
      d.onclick = function (e) { e.stopPropagation(); if (ctx && ctx.say) ctx.say(a); setTimeout(function () { if (ctx && ctx.start) ctx.start(h, a); }, 380); };
      inn.appendChild(d);
    }
    inside(h, w, hh, add, zone); folk(h.id, inn, w, hh);
    b.addEventListener("click", function () { if (!cur && !busy) enter(h); });
    return b;
  }

  function street() {
    var cars = ["s5-001", "s5-002", "s5-003"], i;
    function st(x) { return put(x, 1); }
    if (!portrait) {
      for (i = 0; i < 6; i++) st(walker(-60, 1460, 428 + (i % 3) * 30, 36, 15 + i * 3, i * 5, img(cars[i % 3]), "")).style.zIndex = 1;
      for (i = 0; i < 6; i++) st(walkP(10, 1390, 422 + (i % 3) * 36, 50, 40 + i * 6, i * 9));
      [[70, 392], [104, 560], [612, 392], [640, 560], [772, 392], [1268, 392], [1322, 560], [772, 560], [1290, 868], [96, 868], [612, 868]].forEach(function (t, k) { st(bb(t[0], t[1], 52 + (k % 3) * 6, ["s8-014", "s8-015", "s8-013"][k % 3])); });
      st(bb(700, 40, 60, "s10-030")); st(bb(110, 388, 30, "s10-027")); st(bb(1290, 388, 46, "s10-026")); st(bb(1180, 536, 46, "s10-034")); st(bb(600, 536, 46, "s10-026"));
      st(bb(670, 868, 48, "s8-049", "lw-bob")); st(bb(1330, 868, 24, "s10-032"));
    } else {
      for (i = 0; i < 3; i++) { var yy = 372 + i * 500; st(walker(-60, 640, yy + 14, 32, 16 + i * 3, i * 4, img(cars[i]), "")); st(walker(640, -60, yy + 44, 32, 18 + i * 3, i * 7, img(cars[(i + 1) % 3]), "")); st(walkP(10, 570, yy + 30, 44, 36 + i * 4, i * 6)); }
      for (i = 0; i < 8; i++) st(bb(24 + (i % 2) * 532, 130 + i * 260, 50, ["s8-014", "s8-015", "s8-013"][i % 3]));
    }
  }

  function enter(h) {
    busy = true; cur = h; root.classList.add("inside");
    var p = L.hubs[h.id], cx = p[0] + p[2] / 2, cy = p[1] + p[3] / 2 + 8, vw = root.clientWidth, vh = root.clientHeight;
    var s = Math.min(vw * .94 / p[2], vh * .84 / (p[3] * .55 + 120));
    camTo(s, cx, cy);
    var nm = root.querySelector("#lwName"); nm.innerHTML = "<span></span><i></i>"; nm.firstChild.textContent = h.fr; nm.lastChild.textContent = h.en;
    var lbl = document.getElementById("backBtnLbl"); if (lbl) { backLbl = backLbl || lbl.textContent; lbl.textContent = "La Pause"; }
    if (ctx && ctx.say) ctx.say(h);
    setTimeout(function () { document.getElementById("lw-" + h.id).classList.add("open"); busy = false; }, 950);
  }
  function leave() {
    if (!cur || busy) return; busy = true;
    var b = document.getElementById("lw-" + cur.id); b.classList.remove("open");
    var lbl = document.getElementById("backBtnLbl"); if (lbl && backLbl) lbl.textContent = backLbl;
    setTimeout(function () { root.classList.remove("inside"); homeCam(); cur = null; busy = false; }, 700);
  }

  window.LP_WORLD = {
    build: function (c) { ctx = c; var go = function () { S.ok = !!(LP.kit && LP.kit.avatar); build(); }; try { (LP.kit && LP.kit.avatarBoot ? LP.kit.avatarBoot() : Promise.resolve()).then(go, go); } catch (e) { go(); } var rs; window.addEventListener("resize", function () { clearTimeout(rs); rs = setTimeout(function () { if (!mounted) return; var pt = window.innerWidth / window.innerHeight < .9; if (pt !== portrait && !cur) build(); else if (!cur) homeCam(); }, 200); }); },
    inside: function () { return !!cur; }, leave: leave, back: function () {}
  };
})();
