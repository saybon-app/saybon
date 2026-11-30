const level = sessionStorage.getItem("saybon_level") || "A0";

const levelText = document.getElementById("levelText");
levelText.textContent = level;
if (level.length > 3) levelText.classList.add("long");

const levelFriendlyLabels = {
  "A0": "Absolute Beginner",
  "A1": "Beginner",
  "A2": "Elementary",
  "B1": "Intermediate",
  "B2": "Upper Intermediate",
  "C1": "Advanced",
  "C2": "Proficient"
};

const friendlyLabelEl = document.getElementById("levelFriendlyLabel");
if (friendlyLabelEl && levelFriendlyLabels[level]) {
  friendlyLabelEl.textContent = levelFriendlyLabels[level];
}

document.getElementById("startJourney").onclick = () => {
  sessionStorage.setItem("saybon_next", "/auth/login.html");
  window.location.href = "/loader.html";
};

document.getElementById("backHome").onclick = () => {
  if (window.stopAppBgMusic) { window.stopAppBgMusic(); }
  window.location.href = "/";
};

// curtains open, then the content rises
(function(){
  var b=document.body;
  setTimeout(function(){ b.classList.add("open"); }, 700);
  setTimeout(function(){ b.classList.add("show"); }, 1700);
})();
