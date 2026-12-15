/* SayBon Challenge: lets a racer receive a private direct message (from the floating microphone) while on the speaking page. */
(function(){
  var Q=new URLSearchParams(location.search),CODE=Q.get('room'),RM=window.SBRooms;if(!CODE||!RM)return;
  var uid=null,room=null,players=[],seen={},T0=Date.now();
  try{seen=JSON.parse(sessionStorage.getItem('sb_dm_seen')||'{}')}catch(e){}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var st=document.createElement('style');st.textContent=
   '#dmPill{position:fixed;left:12px;right:12px;top:64px;margin:0 auto;width:fit-content;max-width:calc(100vw - 24px);z-index:90;display:flex;align-items:center;gap:12px;padding:9px 14px 9px 9px;border-radius:999px;border:1px solid rgba(245,197,66,.75);background:rgba(18,12,30,.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 0 24px rgba(245,197,66,.3);color:#fff;font-family:Nunito,system-ui,sans-serif;animation:dmIn .4s ease-out}'+
   '@keyframes dmIn{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}'+
   '#dmPill .sp{width:40px;height:40px;border-radius:50%;border:1.5px solid #f5c542;background:rgba(245,197,66,.16);color:#f5c542;display:grid;place-items:center;flex:0 0 40px;cursor:pointer;padding:0;position:relative}'+
   '#dmPill .sp svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
   '#dmPill.new .sp:after{content:"";position:absolute;inset:-5px;border-radius:50%;border:1.5px solid rgba(245,197,66,.6);animation:dmR 1.4s ease-out infinite}@keyframes dmR{from{transform:scale(.85);opacity:1}to{transform:scale(1.35);opacity:0}}'+
   '#dmPill .t{font-size:13px;line-height:1.25;min-width:0}#dmPill .t b{color:#f5c542}#dmPill .t small{display:block;color:rgba(255,255,255,.65);font-size:12px}'+
   '#dmPill .x{background:none;border:0;color:rgba(255,255,255,.55);font-size:18px;width:24px;height:24px;cursor:pointer;padding:0}';
  document.head.appendChild(st);
  function beep(){try{var C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.setValueAtTime(.12,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.35);o.start();o.stop(c.currentTime+.36)}catch(e){}}
  function ack(e,t){try{RM.addEvent(CODE,{kind:'ack',to:e.from,ref:e.id,text:t,from:uid,fromName:'',t:Date.now()})}catch(x){}}
  function show(e){
    beep();var old=document.getElementById('dmPill');if(old)old.remove();
    var d=document.createElement('div');d.id='dmPill';d.className='new';
    d.innerHTML='<button class="sp" aria-label="Listen"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg></button><div class="t">You have an incoming direct message from <b>'+esc(e.fromName||'a friend')+'</b><small>Tap to listen · private, not in the chat</small></div><button class="x" aria-label="Dismiss">×</button>';
    document.body.appendChild(d);var heard=false;
    d.querySelector('.sp').onclick=function(){try{new Audio(e.audio).play()}catch(x){}d.classList.remove('new');if(!heard){heard=true;ack(e,'heard')}};
    d.querySelector('.x').onclick=function(){d.remove()};
    ack(e,'got');
  }
  RM.me().then(function(u){if(!u)return;uid=u.uid;
    RM.getRoom(CODE).then(function(r){room=r}).catch(function(){});
    RM.watchPlayers(CODE,function(l){players=l});
    RM.watchEvents(CODE,function(e){
      if(e.kind!=='dm'||e.to!==uid||e.from===uid||seen[e.id]||!e.audio)return;
      if(Date.now()-(e.t||0)>1800000)return;
      if((room&&room.kids)||players.some(function(p){return p.child}))return;
      seen[e.id]=1;try{sessionStorage.setItem('sb_dm_seen',JSON.stringify(seen))}catch(x){}
      show(e);
    });
  }).catch(function(){});
})();
