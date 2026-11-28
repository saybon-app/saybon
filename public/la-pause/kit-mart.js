/* La Pause kit: the supermarket. Choose a cart, walk the aisles with the arrows, tap what you want (it flies into the cart and you hear the word),
   then the self-checkout: each item is scanned and named, the total appears, pay by card or cash. No scores, no timers. */
(function () {
  "use strict";
  var LP = window.LP, K = LP.kit, el = K.el, word = K.word, ENG = K.engines, A = "/assets/la-pause/mart/";
  var ART = { "la pomme": "apple", "la banane": "banana", "l'orange": "orange", "le citron": "lemon", "le raisin": "grapes", "la fraise": "strawberry",
    "la carotte": "carrot", "la tomate": "tomato", "la salade": "lettuce", "le concombre": "cucumber", "la pomme de terre": "potato", "l'oignon": "onion", "le poivron": "pepper-red",
    "le pain": "bread", "le lait": "milk", "le fromage": "cheese", "les œufs": "eggbox", "l'eau": "water", "le beurre": "butter", "le poulet": "chicken" };
  var PRICE = { apple: 1, banana: 2, orange: 1, lemon: 1, grapes: 3, strawberry: 3, carrot: 1, tomato: 2, lettuce: 2, cucumber: 2, potato: 2, onion: 1, "pepper-red": 2, bread: 2, milk: 1, cheese: 4, eggbox: 3, water: 1, butter: 2, chicken: 5 };
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function im(n, cls) {
    if (n.indexOf("svg:") === 0) { var sp = el("span", (cls || "") + " lp-mt-svg"), nm = n.slice(4); sp.innerHTML = LP.art(nm, LP.artDefault[nm]); return sp; }
    var i = el("img", cls || ""); i.src = n.charAt(0) === "/" ? n : A + n + ".webp"; i.alt = ""; i.draggable = false; return i; }
  function hp(str) { var h = 7, i; for (i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 997; return h; }
  function price(key) { return PRICE[key] || (2 + hp(key) % 8); }
  function beep() { try { var c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.value = 1180; g.gain.value = .04; o.connect(g); g.connect(c.destination); o.start(); setTimeout(function () { o.stop(); c.close(); }, 110); } catch (e) {} }

  ENG.mart = function (h, a, def, api) {
    var sh = K.shell(h, a, def.scene || "market", api), body = sh.body, cartKind = null, cart = [], pos = 0, aisles = [];
    function W(fr, en) { return word(h, a, { fr: fr, en: en || "" }); }
    var P = def.pay || {};
    function say(k) { var o = P[k]; if (o) api.say(word(h, a, o)); }
    function sayW(o) { api.say(word(h, a, o)); }

    /* ---------- 1. choose a cart ---------- */
    function pickCart() {
      body.innerHTML = ""; body.className = "lp-as-body lp-mt-pick"; cart = []; pos = 0;
      var row = el("div", "lp-mt-carts");
      [["basket-red", "basket", 70], ["cart-mid", "cart", 130], ["cart-big", "bigcart", 176]].forEach(function (c) {
        var b = el("button", "lp-mt-cart"); b.type = "button"; b.appendChild(im(c[0])); b.querySelector("img").style.height = c[2] + "px";
        b.onclick = function () { cartKind = c[0]; say(c[1]); setTimeout(shop, 750); };
        row.appendChild(b);
      });
      body.appendChild(row);
    }

    /* ---------- 2. the aisles ---------- */
    function shop() {
      body.innerHTML = ""; body.className = "lp-as-body lp-mt-shop";
      var view = el("div", "lp-mt-view"), strip = el("div", "lp-mt-strip"), hud = el("div", "lp-mt-hud");
      var cartBox = el("div", "lp-mt-cartbox"), cnt = el("b", "lp-mt-cnt", "0"), tot = el("span", "lp-mt-tot", "€ 0");
      var cimg = im(cartKind, "lp-mt-cartimg"), load = el("div", "lp-mt-load"); cartBox.appendChild(cimg); cartBox.appendChild(load); cartBox.setAttribute("data-k", cartKind); cartBox.appendChild(cnt); cartBox.appendChild(tot);
      var left = el("button", "lp-mt-arr l"), right = el("button", "lp-mt-arr r"), pay = el("button", "lp-mt-pay");
      left.type = right.type = pay.type = "button"; left.setAttribute("aria-label", "Back"); right.setAttribute("aria-label", "Next");
      left.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
      right.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>';
      pay.appendChild(im("selfcheckout")); var pl = el("span", "", "La caisse"); pay.appendChild(pl); pay.hidden = true;
      aisles = def.rows;
      aisles.forEach(function (row, ai) {
        var pan = el("section", "lp-mt-aisle"), tag = el("button", "lp-mt-aname"); tag.type = "button"; tag.innerHTML = "<b></b><i></i>";
        tag.firstChild.textContent = row.label.fr; tag.lastChild.textContent = row.label.en; tag.onclick = function () { sayW(row.label); };
        var shelf = el("div", "lp-mt-shelf");
        row.items.forEach(function (it) {
          var key = def.mode === "clothes" ? "/assets/la-pause/shop/" + it.art + ".webp" : def.mode === "art" ? "svg:" + it.art : (ART[it.fr] || "apple"), b = el("button", "lp-mt-item"); b.type = "button"; b.appendChild(im(key));
          var pr = el("span", "lp-mt-price", "€ " + price(key)); b.appendChild(pr);
          var nm = el("span", "lp-mt-nm"); nm.textContent = it.fr; b.appendChild(nm);
          b.onclick = function () { take(b, it, key); };
          shelf.appendChild(b);
        });
        pan.appendChild(tag); pan.appendChild(shelf); strip.appendChild(pan);
      });
      view.appendChild(strip); body.appendChild(view); body.appendChild(left); body.appendChild(right); body.appendChild(cartBox); body.appendChild(pay);
      function go(d) { pos = Math.max(0, Math.min(aisles.length - 1, pos + d)); strip.style.transform = "translateX(" + (-pos * 100 / aisles.length) + "%)"; left.hidden = pos === 0; right.hidden = pos === aisles.length - 1; }
      strip.style.width = aisles.length * 100 + "%"; go(0);
      left.onclick = function () { go(-1); }; right.onclick = function () { go(1); };
      function take(btn, it, key) {
        sayW(it);
        var r = btn.getBoundingClientRect(), c = cartBox.getBoundingClientRect(), f = im(key, "lp-mt-fly");
        f.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width * .8 + "px";
        document.body.appendChild(f);
        var dx = c.left + c.width / 2 - (r.left + r.width * .4), dy = c.top + c.height * .25 - r.top;
        var an = f.animate([{ transform: "translate(0,0) scale(1)", offset: 0 }, { transform: "translate(" + dx * .55 + "px," + (dy * .55 - 80) + "px) scale(.8)", offset: .55 }, { transform: "translate(" + dx + "px," + dy + "px) scale(.35)", offset: 1 }], { duration: 640, easing: "ease-in" });
        an.onfinish = function () {
          f.remove(); cart.push({ it: it, key: key });
          cnt.textContent = cart.length; var li = im(key, "lp-mt-li"); var nn = load.children.length % 15, ly = Math.floor(nn / 4), cx = (nn % 4 + (ly % 2) * .5) / 4.5; li.style.setProperty("--r", (Math.random() * 24 - 12).toFixed(0) + "deg"); li.style.left = (cx * 100).toFixed(1) + "%"; li.style.bottom = (ly * 15) + "px"; li.style.zIndex = 10 + ly; if (load.children.length >= 15) load.removeChild(load.children[nn]); load.insertBefore(li, load.children[nn] || null); tot.textContent = "€ " + cart.reduce(function (s, x) { return s + (PRICE[x.key] || 1); }, 0);
          cartBox.classList.remove("hop"); void cartBox.offsetWidth; cartBox.classList.add("hop"); pay.hidden = false;
        };
      }
      pay.onclick = function () { say("checkout"); setTimeout(checkout, 700); };
    }

    /* ---------- 3. self-checkout ---------- */
    function checkout() {
      body.innerHTML = ""; body.className = "lp-as-body lp-mt-out";
      var stage = el("div", "lp-mt-stage"), mach = el("div", "lp-mt-mach"), scr = el("div", "lp-mt-scr"), lst = el("div", "lp-mt-lst"), belt = el("div", "lp-mt-belt"), bag = el("div", "lp-mt-bag");
      mach.appendChild(im("selfcheckout")); mach.appendChild(scr); scr.appendChild(lst);
      var tot = el("div", "lp-mt-total", "€ 0"); scr.appendChild(tot);
      stage.appendChild(belt); stage.appendChild(mach); stage.appendChild(bag); body.appendChild(stage);
      var acts = el("div", "lp-mt-acts"); body.appendChild(acts);
      var sum = 0, alive = true; sh.root.addEventListener("remove", function () { alive = false; });
      cart.forEach(function (x) { var i = im(x.key, "lp-mt-bi"); x.el = i; belt.appendChild(i); });
      function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
      function sayP(o) { return Promise.resolve(o ? api.say(word(h, a, o)) : null).then(function () { return pause(250); }); }
      function sayK(k) { return sayP(P[k]); }
      (function run(n) {
        if (n >= cart.length) return done();
        var x = cart[n]; x.el.classList.add("scan"); beep();
        sum += price(x.key); var row = el("div", "lp-mt-row"); row.innerHTML = "<span></span><b></b>"; row.firstChild.textContent = x.it.fr; row.lastChild.textContent = "\u20ac " + price(x.key);
        lst.appendChild(row); lst.scrollTop = 9999; tot.textContent = "\u20ac " + sum;
        sayP(x.it).then(function () { x.el.classList.add("bagged"); bag.appendChild(x.el); x.el.classList.remove("scan"); run(n + 1); });
      })(0);
      function done() {
        tot.classList.add("big");
        sayK("total").then(function () {
          var card = el("button", "lp-mt-choice"), cash = el("button", "lp-mt-choice"), busy = false;
          card.type = cash.type = "button";
          card.innerHTML = '<span class="lp-mt-ci"></span><b></b>'; cash.innerHTML = '<span class="lp-mt-ci"></span><b></b>';
          card.firstChild.appendChild(im("card")); cash.firstChild.appendChild(im("note-20")); cash.firstChild.appendChild(im("coins"));
          card.lastChild.textContent = (P.card || {}).fr || "la carte bancaire"; cash.lastChild.textContent = (P.money || {}).fr || "l'argent";
          function go(k, beepIt) { if (busy) return; busy = true; card.classList.add("dim"); cash.classList.add("dim"); sayK(k).then(function () { if (beepIt) beep(); return pause(500); }).then(function () { acts.innerHTML = ""; paid(); }); }
          card.onclick = function () { go("card", true); }; cash.onclick = function () { go("money", false); };
          acts.appendChild(card); acts.appendChild(cash);
        });
      }
      function paid() {
        var rc = im("receipt", "lp-mt-receipt"); stage.appendChild(rc); bag.classList.add("full");
        sayK("thanks").then(function () { return sayK("bye"); }).then(function () {
          var again = el("button", "lp-mt-again", "Encore !"); again.type = "button"; again.onclick = pickCart; acts.appendChild(again);
        });
      }
    }
    pickCart();
  };
})();
