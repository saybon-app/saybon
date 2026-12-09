/* shared by the investor pages: live figures, the enquiry form and the confidentiality form */
var SB_API = "https://saybonapp-server.onrender.com";
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ivSaved(){try{return JSON.parse(localStorage.getItem("sbInvestNda")||"null")}catch(e){return null}}
function ivPost(path,body){return fetch(SB_API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return{}}).then(function(d){if(!r.ok)throw new Error(d.error||"Something went wrong. Please try again.");return d})})}
/* figures the founder fills in from the admin; any field left empty is simply not shown */
function ivConfig(cb){fetch(SB_API+"/api/invest/config").then(function(r){return r.json()}).then(cb).catch(function(){cb({})})}
function ivFigures(c){
  var items=[["learners","Learners on the platform"],["lessonsCompleted","Lessons completed"],["countries","Countries reached"],["institutions","Schools and organisations registered"]].filter(function(x){return c[x[0]]});
  var el=$("figs");if(el){if(items.length){el.innerHTML='<div class="stats">'+items.map(function(x){return'<div class="stat"><b>'+esc(c[x[0]])+'</b><span>'+x[1]+'</span></div>'}).join("")+'</div>'+(c.updatedNote?'<p class="src">'+esc(c.updatedNote)+'</p>':"");$("figsec").classList.remove("hide")}}
  var rs=$("raise");if(rs&&(c.askAmount||c.useOfFunds)){
    var h="";if(c.askAmount)h+='<div class="callout"><h3 style="margin:0 0 4px">'+esc(c.askAmount)+'</h3>'+(c.askNote?'<p style="margin:0">'+esc(c.askNote)+'</p>':"")+'</div>';
    if(c.useOfFunds){h+='<h3>Where the money goes</h3><div class="bars">'+c.useOfFunds.split(/\n|;/).map(function(l){l=l.trim();if(!l)return"";var m=/^(.*?)[|:]\s*(\d{1,3})\s*%?$/.exec(l);return m?'<div class="row"><div><span>'+esc(m[1])+'</span><b>'+m[2]+'%</b></div><div class="bar"><i style="width:'+Math.min(100,+m[2])+'%"></i></div></div>':'<div class="row"><div><span>'+esc(l)+'</span></div></div>'}).join("")+'</div>'}
    rs.innerHTML=h;$("raisesec").classList.remove("hide")}
}
document.addEventListener("DOMContentLoaded",function(){
  if($("figs")||$("raise"))ivConfig(ivFigures);
  var t=$("ivToggle");if(t)t.onclick=function(){var m=$("ivMore");m.classList.toggle("hide");t.textContent=m.classList.contains("hide")?"Read more":"Read less"};
  /* confidentiality */
  var n=$("ndaForm");if(n){n.addEventListener("submit",function(e){e.preventDefault();var b=$("go");$("err").textContent="";
    var body={name:$("nm").value,email:$("em").value,agreed:$("ag").checked};b.disabled=true;b.textContent="One moment...";
    ivPost("/api/invest/nda",body).then(function(){try{localStorage.setItem("sbInvestNda",JSON.stringify({name:body.name,email:body.email,t:Date.now()}))}catch(x){}location.href="business-plan.html"}).catch(function(x){$("err").textContent=x.message;b.disabled=false;b.textContent="Agree and continue"})})}
  /* enquiry forms */
  var f=$("invForm");if(f){var s=ivSaved();if(s){if($("nm")&&!$("nm").value)$("nm").value=s.name||"";if($("em")&&!$("em").value)$("em").value=s.email||""}
    f.addEventListener("submit",function(e){e.preventDefault();var b=$("go");$("err").textContent="";
      var body={tier:f.dataset.tier,name:$("nm").value,org:$("org").value,email:$("em").value,phone:$("ph").value,country:$("co").value,range:$("rg").value,message:$("ms").value,website:$("hp").value};
      b.disabled=true;b.textContent="Sending...";
      ivPost("/api/invest/inquiry",body).then(function(){$("card").innerHTML='<div class="done"><div class="tick"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6ef0b0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 13 10 18 19 7"/></svg></div><h2>Thank you</h2><p>Your enquiry has reached the founder. She will reply to you personally by email at <b>'+esc(body.email)+'</b>. A confirmation is on its way to you.</p><p style="margin-top:18px"><a class="btn g" href="index.html">Back to the overview</a></p></div>'}).catch(function(x){$("err").textContent=x.message;b.disabled=false;b.textContent="Send my enquiry"})})}
});
