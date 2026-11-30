(function(){
  var content = document.getElementById("dfContent");
  var heroBtn = document.getElementById("dfToggleBtn");

  function toggle(){
    var isOpen = content.classList.toggle("df-open");
    var lb = heroBtn.querySelector("span"); if(lb) lb.textContent = isOpen ? "Show less" : "Learn everything about this service"; else heroBtn.textContent = isOpen ? "Show less" : "Learn everything about this service";
    heroBtn.classList.toggle("is-open", isOpen);
    if(isOpen){
      setTimeout(function(){
        content.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }

  heroBtn.addEventListener("click", toggle);
})();
