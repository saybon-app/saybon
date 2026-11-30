(function(){
  var content = document.getElementById("dfContent");
  var heroBtn = document.getElementById("dfToggleBtn");

  function toggle(){
    var isOpen = content.classList.toggle("df-open");
    heroBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    heroBtn.classList.toggle("is-open", isOpen);
    if(isOpen){
      setTimeout(function(){
        content.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }

  heroBtn.addEventListener("click", toggle);
})();
