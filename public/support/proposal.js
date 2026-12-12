(function(){
  var over=document.getElementById("ppOver"), openBtn=document.getElementById("ppOpen"), closeBtn=document.getElementById("ppClose"), scroll=document.getElementById("ppScroll");
  if(!over||!openBtn) return;
  var last=null;
  function setOpen(o){
    if(o){ last=document.activeElement; scroll.scrollTop=0; }
    over.classList.toggle("open",o); over.setAttribute("aria-hidden",o?"false":"true");
    document.body.classList.toggle("pp-lock",o);
    if(o){ setTimeout(function(){ try{ closeBtn.focus({preventScroll:true}); }catch(e){} },80); }
    else if(last){ try{ last.focus({preventScroll:true}); }catch(e){} }
    try{ if(o){ history.replaceState(null,"","#proposal"); } else if(location.hash==="#proposal"){ history.replaceState(null,"",location.pathname+location.search); } }catch(e){}
  }
  openBtn.addEventListener("click",function(){ setOpen(true); });
  closeBtn.addEventListener("click",function(){ setOpen(false); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&over.classList.contains("open")) setOpen(false); });
  Array.prototype.forEach.call(over.querySelectorAll(".ps-h"),function(h){
    h.addEventListener("click",function(){
      var s=h.parentNode, o=!s.classList.contains("open");
      s.classList.toggle("open",o); h.setAttribute("aria-expanded",o?"true":"false");
    });
  });
  if(location.hash==="#proposal") setOpen(true);
})();
