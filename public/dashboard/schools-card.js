// "French for Schools" card: opens the school gate. The gate asks for a school key or student key;
// SayBon staff (saybon.fr@gmail.com) are recognised there and go straight in.
const card = document.getElementById("schoolsCard");
window.goSchools = function(){ location.href = "/schools/"; };
if (card) {
  card.classList.remove("is-locked");
  card.classList.add("is-open");
  card.removeAttribute("aria-disabled");
  card.setAttribute("aria-label", "French for Schools");
  card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); window.goSchools(); } });
}
