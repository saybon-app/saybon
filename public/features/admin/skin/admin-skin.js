/* SayBon admin skin loader. Hides the page until the background picture, the fonts and the page itself are ready,
   then shows everything at once. Never keeps the page hidden for more than 2.5 seconds. */
(function () {
  var BG = "/assets/levels/bg/bg-b1.webp";
  var st = document.createElement("style"); st.id = "sbboot";
  st.textContent = "html{background:#0b0f16}body{opacity:0!important}";
  (document.head || document.documentElement).appendChild(st);
  var done = false, gates = 2 + (window.__sbGate ? 1 : 0), got = 0;
  function reveal() {
    if (done) return; done = true;
    var s = document.getElementById("sbboot"); if (s) s.parentNode.removeChild(s);
    document.documentElement.classList.add("sb-in");
  }
  function one() { got++; if (got >= gates) reveal(); }
  window.__sbReveal = one;
  var img = new Image(); img.onload = img.onerror = function () { (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(one); }; img.src = BG;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", one); else one(); }); else one();
  setTimeout(reveal, 2500);
})();
