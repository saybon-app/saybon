/* SayBon Challenge: "You have been invited" banner for the home page and the dashboard.
   An invite link saves the invitation in this browser; this shows it wherever the person lands. */
(function(){
  if(window.__sbInviteBanner)return;window.__sbInviteBanner=1;
  var inv=null;try{inv=JSON.parse(localStorage.getItem('sb_invite')||'null')}catch(e){}
  if(!inv||!inv.room||Date.now()-inv.t>3*864e5)return;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function show(){
    if(document.getElementById('sbInv'))return;
    if(!document.getElementById('sbInvFont')){var l=document.createElement('link');l.id='sbInvFont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&display=swap';document.head.appendChild(l)}
    var st=document.createElement('style');st.textContent=
      '#sbInv{position:fixed;left:0;right:0;margin:0 auto;width:fit-content;bottom:18px;z-index:99999;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:10px 12px 10px 16px;border-radius:999px;border:1px solid rgba(245,197,66,.75);background:rgba(18,12,30,.9);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 8px 30px rgba(0,0,0,.4),0 0 26px rgba(245,197,66,.25);color:#fff;font-family:Nunito,system-ui,sans-serif;animation:sbInvIn .5s cubic-bezier(.2,.9,.3,1)}'+
      '@keyframes sbInvIn{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}'+
      '#sbInv svg{width:22px;height:22px;flex:0 0 22px;fill:none;stroke:#f5c542;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
      '#sbInv .t{font-size:14px;line-height:1.25;min-width:0}#sbInv .t b{color:#f5c542;font-weight:700}'+
      '#sbInv .j{flex:0 0 auto;height:34px;padding:0 18px;border-radius:999px;border:1px solid #f5c542;background:rgba(245,197,66,.2);color:#f5c542;font:700 14px Nunito,system-ui,sans-serif;cursor:pointer}'+
      '#sbInv .x{flex:0 0 auto;width:26px;height:26px;border:0;background:none;color:rgba(255,255,255,.55);font-size:18px;line-height:1;cursor:pointer;padding:0}'+
      '@media (max-width:520px){#sbInv{bottom:12px;gap:9px;border-radius:22px;padding:9px 10px 9px 13px}#sbInv .t{font-size:13px}}';
    document.head.appendChild(st);
    var d=document.createElement('div');d.id='sbInv';
    d.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 21V3.5"/><path d="M5 4.5h13l-2.6 3.8L18 12H5"/></svg><div class="t">You have been invited to '+(inv.name?'<b>'+esc(inv.name)+'</b>':'a <b>challenge</b>')+(inv.host?' by '+esc(inv.host):'')+'</div><button class="j">Join</button><button class="x" aria-label="Dismiss">×</button>';
    document.body.appendChild(d);
    d.querySelector('.j').onclick=function(){location.href='/challenge/index.html?room='+encodeURIComponent(inv.room)};
    d.querySelector('.x').onclick=function(){d.remove();try{localStorage.removeItem('sb_invite')}catch(e){}};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
})();
