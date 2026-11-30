(function(){
  var content = document.getElementById("dfContent");
  var heroBtn = document.getElementById("dfToggleBtn");
  var label = heroBtn.querySelector("span");

  function setOpen(isOpen){
    content.classList.toggle("df-open", isOpen);
    heroBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    heroBtn.classList.toggle("is-open", isOpen);
    if(label) label.textContent = isOpen ? "Close" : "Learn more and register";
    if(isOpen){
      setTimeout(function(){ content.scrollIntoView({ behavior: "smooth", block: "start" }); }, 150);
    }else{
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  heroBtn.addEventListener("click", function(e){
    e.stopPropagation();
    setOpen(!content.classList.contains("df-open"));
  });

  /* clicking anywhere outside the document closes it */
  document.addEventListener("click", function(e){
    if(!content.classList.contains("df-open")) return;
    if(content.contains(e.target) || heroBtn.contains(e.target)) return;
    if(e.target.closest && e.target.closest(".df-corner-icon")) return;
    setOpen(false);
  });

  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && content.classList.contains("df-open")) setOpen(false);
  });
})();
