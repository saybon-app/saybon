(function(){
  var API="https://saybonapp-server.onrender.com";
  var f=document.getElementById("monthlyForm"); if(!f) return;
  var amt=document.getElementById("amt"), chips=document.getElementById("chips"), sum=document.getElementById("sum"), err=document.getElementById("err"), btn=document.getElementById("payBtn"), consent=document.getElementById("consent"), ctx=document.getElementById("consentTx");
  function val(){ var n=Number(amt.value); return isFinite(n)?n:0; }
  function refresh(){
    var a=val();
    Array.prototype.forEach.call(chips.children,function(b){ b.classList.toggle("on",Number(b.getAttribute("data-a"))===a); });
    if(a>=5){ var t=(a%1===0?a:a.toFixed(2)); sum.textContent="You will be charged $"+t+" every month."; ctx.textContent="I understand that my card will be charged $"+t+" every month until I cancel."; }
    else { sum.textContent=""; ctx.textContent="I understand that my card will be charged this amount every month until I cancel."; }
  }
  chips.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; amt.value=b.getAttribute("data-a"); err.textContent=""; refresh(); });
  amt.addEventListener("input",function(){ err.textContent=""; refresh(); });
  btn.addEventListener("click",async function(){
    err.textContent="";
    var a=val(), firstName=f.firstName.value.trim(), lastName=f.lastName.value.trim(), email=f.email.value.trim(), message=f.message.value.trim();
    if(!(a>=5)){ err.textContent="Please choose or enter a monthly amount of at least $5."; return; }
    if(a>10000){ err.textContent="For amounts above $10,000 a month, please email us."; return; }
    if(!firstName||!lastName){ err.textContent="Please enter your first and last name."; return; }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent="Please enter a valid email address."; return; }
    if(!consent.checked){ err.textContent="Please tick the box to confirm the monthly charge."; return; }
    btn.disabled=true; btn.textContent="Opening secure payment...";
    try{
      var r=await fetch(API+"/api/createMonthlyDonation",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({firstName:firstName,lastName:lastName,email:email,amount:a,message:message,consent:true})});
      var j=await r.json().catch(function(){return {};});
      if(!r.ok||!j.url){ err.textContent=(j&&j.error&&r.status<500)?j.error:"We could not start the payment. Please try again in a moment."; btn.disabled=false; btn.textContent="Continue to secure payment"; return; }
      try{ sessionStorage.setItem("donorName",firstName||"friend"); }catch(e){}
      window.location.href=j.url;
    }catch(e){ err.textContent="We could not reach the payment service. Please check your connection and try again."; btn.disabled=false; btn.textContent="Continue to secure payment"; }
  });
  refresh();
})();
