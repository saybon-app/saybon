(function(){
  var content = document.getElementById("dfContent");
  var heroBtn = document.getElementById("dfToggleBtn");

  function toggle(){
    var isOpen = content.classList.toggle("df-open");
    heroBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    heroBtn.classList.toggle("is-open", isOpen);
    var lb = heroBtn.querySelector("span"); if(lb) lb.textContent = isOpen ? "Click to close" : "Click to learn everything";
    if(isOpen){
      setTimeout(function(){
        content.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }

  heroBtn.addEventListener("click", toggle);
})();
