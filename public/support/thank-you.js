(function(){
  var qs=new URLSearchParams(window.location.search);
  var API="https://saybonapp-server.onrender.com";
  var sessionId=qs.get("session_id");
  var reference=qs.get("reference")||qs.get("trxref")||sessionStorage.getItem("donationRef")||"";
  var monthly=qs.get("monthly")==="1";
  var title=document.getElementById("thankYouTitle");
  var msg=document.getElementById("tyMsg");
  var names=document.querySelectorAll(".cert-name");
  var btn=document.getElementById("mailBtn"), tx=document.getElementById("mailTx"), st=document.getElementById("mailStatus");

  function nice(s){ return String(s||"").replace(/\s+/g," ").trim().toLowerCase().replace(/(^|[\s\-'])([a-z\u00e0-\u00ff])/g,function(m,a,b){return a+b.toUpperCase();}); }
  function fit(){
    Array.prototype.forEach.call(names,function(el){
      var box=el.parentNode; if(!box.offsetWidth) return;
      el.style.fontSize=""; var max=box.offsetWidth*(el.getAttribute("data-fit")==="tall"?0.80:0.70);
      var fs=parseFloat(getComputedStyle(el).fontSize), n=0;
      while(el.scrollWidth>max && fs>10 && n<60){ fs-=1; el.style.fontSize=fs+"px"; n++; }
    });
  }
  function setName(full){
    var f=nice(full)||"Friend of SayBon";
    Array.prototype.forEach.call(names,function(el){ el.textContent=f; });
    var first=nice(full).split(" ")[0];
    title.textContent="Thank you"+(first?", "+first:", friend");
    fit();
  }
  var stored=sessionStorage.getItem("donorFullName")||sessionStorage.getItem("donorName")||"";
  setName(stored);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("resize",fit);

  if(monthly) msg.textContent="Thank you for becoming a monthly supporter. Your steady support helps SayBon plan ahead, improve and reach more learners. To change or cancel at any time, email saybon.fr@gmail.com.";

  // The name on the certificate comes from the payment itself when we can get it.
  if(sessionId||reference){
    fetch(API+"/api/donationCertInfo?"+(sessionId?"session_id="+encodeURIComponent(sessionId):"reference="+encodeURIComponent(reference)))
      .then(function(r){return r.json();}).then(function(d){ if(d&&d.paid&&d.name) setName(d.name); }).catch(function(){});
  }

  btn.addEventListener("click",function(){
    if(!sessionId&&!reference){ st.className="ty-status err"; st.textContent="We cannot find your payment on this page. Please check your email receipt."; return; }
    btn.disabled=true; tx.textContent="Sending..."; st.className="ty-status"; st.textContent="";
    fetch(API+"/api/sendDonationCertificate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(sessionId?{session_id:sessionId}:{reference:reference})})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok,j:j};});})
      .then(function(x){
        if(x.ok&&x.j&&x.j.ok){ tx.textContent="Sent"; st.textContent="A copy is on its way to "+x.j.hint+". Please check your spam folder if you do not see it."; }
        else { btn.disabled=false; tx.textContent="Send a copy to my email"; st.className="ty-status err"; st.textContent=(x.j&&x.j.error)||"We could not send the email just now. Please try again."; }
      })
      .catch(function(){ btn.disabled=false; tx.textContent="Send a copy to my email"; st.className="ty-status err"; st.textContent="We could not reach the server. Please try again in a moment."; });
  });
})();

// Verify and log the real payment - Stripe via session_id in URL,
// Paystack via the reference already stored during checkout.
(function verifyDonationPayment(){
  const API_BASE = "https://saybonapp-server.onrender.com";
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get("session_id");
  const paystackRef = params.get("reference") || params.get("trxref") || sessionStorage.getItem("donationRef");

  if(sessionId){
    fetch(API_BASE + "/api/verifyDonationSession?session_id=" + encodeURIComponent(sessionId))
      .catch(function(err){ console.error("Stripe donation verification failed:", err); });
  } else if(paystackRef){
    fetch(API_BASE + "/api/verifyPaystackDonation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: paystackRef })
    }).catch(function(err){ console.error("Paystack donation verification failed:", err); });
  }
})();

function goDashboard() {
  window.location.href = "/dashboard/";
}
