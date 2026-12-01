/* The soft instrumental bed follows the student through DELF: it picks up where it left off on every DELF page. */
(function () {
  var K = "delf_bed", ON = function () { try { return localStorage.getItem("saybon_music") !== "off" && sessionStorage.getItem(K + "_on") === "1"; } catch (e) { return false; } };
  if (!ON()) return;
  var a = new Audio("/assets/audio/lesson-jazz.mp3"); a.loop = true; a.volume = 0.05;
  try { var t = parseFloat(sessionStorage.getItem(K + "_t") || "0"); a.addEventListener("loadedmetadata", function () { if (t && t < a.duration) a.currentTime = t; }); } catch (e) { }
  var save = function () { try { sessionStorage.setItem(K + "_t", String(a.currentTime || 0)); } catch (e) { } };
  setInterval(save, 2000); window.addEventListener("pagehide", save);
  var go = function () { a.play().catch(function () { }); };
  go();
  var once = function () { if (a.paused) go(); document.removeEventListener("pointerdown", once); };
  document.addEventListener("pointerdown", once);
})();
