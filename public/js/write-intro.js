/* Spoken introduction for the writing steps (so the screen can stay light).
   SBWI.start("W_en_intro", listenButton) plays /assets/audio/writing/W_en_intro.mp3 once and wires a Listen button.
   If the clip is not recorded yet, or the browser blocks autoplay, nothing breaks: the button just waits or stays hidden. */
(function () {
  "use strict";
  if (window.SBWI) return;
  var cur = null;
  var CSS = ".wr2 .wr-intro{text-align:center;padding:10px 6px 4px}\n.wr2 .wr-intro h2{font-weight:300;font-size:1.9rem;margin:6px 0 8px}\n.wr2 .wr-intro .sub{max-width:480px;margin:0 auto 22px}\n.wr2 .wr-hero{display:flex;flex-direction:column;align-items:center;gap:10px;margin:6px 0 20px}\n.wr2 .wr-listen{position:relative;width:92px;height:92px;border-radius:50%;border:0;background:none;padding:0;cursor:pointer;color:#f4d98a;align-items:center;justify-content:center}\n.wr2 .wr-listen:not([style*=\"none\"]){display:flex}\n.wr2 .wr-listen i{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(244,217,138,.5);animation:wrRip 3.8s ease-out infinite;opacity:0}\n.wr2 .wr-listen i+i{animation-delay:1.9s}\n@keyframes wrRip{0%{transform:scale(.62);opacity:.8}100%{transform:scale(1.5);opacity:0}}\n.wr2 .wr-listen span{position:relative;width:70px;height:70px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid rgba(244,217,138,.65);background:radial-gradient(circle at 35% 30%,rgba(244,217,138,.3),rgba(244,217,138,.04) 72%);box-shadow:0 0 30px rgba(244,217,138,.25);transition:transform .3s}\n.wr2 .wr-listen:hover span{transform:scale(1.07)}\n.wr2 .wr-listen svg{width:32px;height:32px}\n.wr2 .wr-cap{font:600 .72rem Nunito,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,255,255,.55)}\n.wr2 details.wr-tips{max-width:460px;margin:0 auto 20px;text-align:left}\n.wr2 details.wr-tips summary{cursor:pointer;text-align:center;list-style:none;color:#f4d98a;font:600 .86rem Nunito,sans-serif;letter-spacing:.04em;padding:6px 0}\n.wr2 details.wr-tips summary::-webkit-details-marker{display:none}\n@media (prefers-reduced-motion:reduce){.wr2 .wr-listen i{animation:none}}";
  try { var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); } catch (e) { }
  window.SBWI = {
    start: function (name, btn) {
      try { if (cur) cur.pause(); } catch (e) { }
      var a = new Audio("/assets/audio/writing/" + name + ".mp3?v=1"); cur = a;
      a.addEventListener("canplay", function () { if (btn) btn.style.removeProperty("display"); });
      a.addEventListener("error", function () { if (btn) btn.style.setProperty("display","none","important"); });
      if (btn) btn.onclick = function () { try { a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } };
      try { var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
      return a;
    },
    stop: function () { try { if (cur) cur.pause(); } catch (e) { } }
  };
})();
