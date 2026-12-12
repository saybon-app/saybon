(function(){
  var API="https://saybonapp-server.onrender.com";
  var f=document.getElementById("monthlyForm"); if(!f) return;
  var conv=document.getElementById("conv"), cur=document.getElementById("cur"), amtLabel=document.getElementById("amtLabel");
  var SETS={USD:{min:5,sym:"$",chips:[5,10,20,50,100],ep:"/api/createMonthlyDonation"},GHS:{min:20,sym:"GHS ",chips:[50,100,200,500,1000],ep:"/api/createPaystackMonthlyDonation"}};
  var amt=document.getElementById("amt"), chips=document.getElementById("chips"), sum=document.getElementById("sum"), err=document.getElementById("err"), btn=document.getElementById("payBtn"), consent=document.getElementById("consent"), ctx=document.getElementById("consentTx");
  function val(){ var n=Number(amt.value); return isFinite(n)?n:0; }
  var RATE=0; // cedis per 1 US dollar, live
  (function(){
    function ok(r){ return r&&r>1&&r<1000; }
    fetch("https://open.er-api.com/v6/latest/USD").then(function(r){return r.json();}).then(function(d){
      if(d&&d.rates&&ok(d.rates.GHS)){ RATE=d.rates.GHS; refresh(); return; }
      throw 0;
    }).catch(function(){
      fetch("https://api.frankfurter.app/latest?from=USD&to=GHS").then(function(r){return r.json();}).then(function(d){ if(d&&d.rates&&ok(d.rates.GHS)){ RATE=d.rates.GHS; refresh(); } }).catch(function(){});
    });
  })();
  function approx(a){
    if(!RATE||!(a>0)) return "";
    if(cur.value==="USD"){ return "\u2248 GHS "+Math.round(a*RATE).toLocaleString("en-GH")+" a month"; }
    return "\u2248 $"+(a/RATE).toFixed(2)+" a month";
  }
  function cs(){ return SETS[cur.value]; }
  function buildChips(){
    var c=cs(); chips.innerHTML="";
    c.chips.forEach(function(n){ var b=document.createElement("button"); b.type="button"; b.setAttribute("data-a",n); b.textContent=c.sym+n; chips.appendChild(b); });
    amt.min=c.min; amt.placeholder="Or type your own amount (from "+c.sym+c.min+")";
    amtLabel.textContent="Choose your monthly amount ("+cur.value+")";
  }
  function refresh(){
    var a=val(), c=cs();
    Array.prototype.forEach.call(chips.children,function(b){ b.classList.toggle("on",Number(b.getAttribute("data-a"))===a);
      var n=Number(b.getAttribute("data-a")), s=b.querySelector("small"); if(!s){ s=document.createElement("small"); b.appendChild(s); } s.textContent=approx(n).replace(" a month","");
    });
    conv.textContent=a>0?approx(a):"";
    if(a>=c.min){ var t=c.sym+(a%1===0?a:a.toFixed(2)); sum.textContent="You will be charged "+t+" every month."; ctx.textContent="I understand that my card will be charged "+t+" every month until I cancel."; }
    else { sum.textContent=""; ctx.textContent="I understand that my card will be charged this amount every month until I cancel."; }
  }
  cur.addEventListener("change",function(){ amt.value=""; err.textContent=""; buildChips(); refresh(); });
  chips.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; amt.value=b.getAttribute("data-a"); err.textContent=""; refresh(); });
  amt.addEventListener("input",function(){ err.textContent=""; refresh(); });
  btn.addEventListener("click",async function(){
    err.textContent="";
    var a=val(), firstName=f.firstName.value.trim(), lastName=f.lastName.value.trim(), email=f.email.value.trim(), message=f.message.value.trim();
    if(!(a>=cs().min)){ err.textContent="Please choose or enter a monthly amount of at least "+cs().sym+cs().min+"."; return; }
    if(a>10000){ err.textContent="For amounts above $10,000 a month, please email us."; return; }
    if(!firstName||!lastName){ err.textContent="Please enter your first and last name."; return; }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent="Please enter a valid email address."; return; }
    if(!consent.checked){ err.textContent="Please tick the box to confirm the monthly charge."; return; }
    btn.disabled=true; btn.textContent="Opening secure payment...";
    try{
      var r=await fetch(API+cs().ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({firstName:firstName,lastName:lastName,email:email,amount:a,message:message,consent:true})});
      var j=await r.json().catch(function(){return {};});
      if(!r.ok||!j.url){ err.textContent=(j&&j.error&&r.status<500)?j.error:"We could not start the payment. Please try again in a moment."; btn.disabled=false; btn.textContent="Continue to secure payment"; return; }
      try{ sessionStorage.setItem("donorName",firstName||"friend"); sessionStorage.setItem("donorFullName",(firstName+" "+lastName).trim()); }catch(e){}
      window.location.href=j.url;
    }catch(e){ err.textContent="We could not reach the payment service. Please check your connection and try again."; btn.disabled=false; btn.textContent="Continue to secure payment"; }
  });
  buildChips(); refresh();
})();
