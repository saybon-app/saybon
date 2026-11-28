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
  function im(n, cls) { var i = el("img", cls || ""); i.src = A + n + ".webp"; i.alt = ""; i.draggable = false; return i; }
  function beep() { try { var c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.value = 1180; g.gain.value = .04; o.connect(g); g.connect(c.destination); o.start(); setTimeout(function () { o.stop(); c.close(); }, 110); } catch (e) {} }

  ENG.mart = function (h, a, def, api) {
    var sh = K.shell(h, a, "market", api), body = sh.body, cartKind = null, cart = [], pos = 0, aisles = [];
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
      var cimg = im(cartKind, "lp-mt-cartimg"); cartBox.appendChild(cimg); cartBox.appendChild(cnt); cartBox.appendChild(tot);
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
          var key = ART[it.fr] || "apple", b = el("button", "lp-mt-item"); b.type = "button"; b.appendChild(im(key));
          var pr = el("span", "lp-mt-price", "€ " + (PRICE[key] || 1)); b.appendChild(pr);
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
          cnt.textContent = cart.length; tot.textContent = "€ " + cart.reduce(function (s, x) { return s + (PRICE[x.key] || 1); }, 0);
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
      (function run(n) {
        if (n >= cart.length) return done();
        var x = cart[n]; x.el.classList.add("scan"); beep(); sayW(x.it);
        sum += PRICE[x.key] || 1; var row = el("div", "lp-mt-row"); row.innerHTML = "<span></span><b></b>"; row.firstChild.textContent = x.it.fr; row.lastChild.textContent = "€ " + (PRICE[x.key] || 1);
        lst.appendChild(row); lst.scrollTop = 9999; tot.textContent = "€ " + sum;
        setTimeout(function () { x.el.classList.add("bagged"); bag.appendChild(x.el); x.el.classList.remove("scan"); run(n + 1); }, 1450);
      })(0);
      function done() {
        say("total"); tot.classList.add("big");
        setTimeout(function () {
          var card = el("button", "lp-mt-choice"), cash = el("button", "lp-mt-choice"); card.type = cash.type = "button";
          card.appendChild(im("card")); cash.appendChild(im("note-20")); cash.appendChild(im("coins"));
          card.onclick = function () { acts.innerHTML = ""; say("card"); beep(); paid(); };
          cash.onclick = function () { acts.innerHTML = ""; say("money"); paid(); };
          acts.appendChild(card); acts.appendChild(cash);
        }, 1400);
      }
      function paid() {
        setTimeout(function () {
          var rc = im("receipt", "lp-mt-receipt"); stage.appendChild(rc); say("thanks");
          bag.classList.add("full");
          setTimeout(function () { say("bye"); var again = el("button", "lp-mt-again", "Encore !"); again.type = "button"; again.onclick = pickCart; acts.appendChild(again); }, 2100);
        }, 900);
      }
    }
    pickCart();
  };
})();
