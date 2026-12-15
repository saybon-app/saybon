/* SayBon Challenge: group chat, @tags, voice notes, votes, and private "incoming" messages.
   Works with race.js (window.SBLive + the 'sblive' event) and rooms.js (addEvent / watchEvents). */
(function(){
var RM=window.SBRooms,L=window.SBLive;
if(!RM||!L||!L.code)return; /* only in a live room */

/* ---------- styles (same dark glass look as the race) ---------- */
var css=document.createElement('style');
css.textContent=[
'#soc{position:fixed;left:14px;bottom:14px;z-index:30;font-family:Nunito,system-ui,sans-serif;color:#fff;display:flex;flex-direction:column;align-items:flex-start;gap:10px;max-width:calc(100vw - 28px)}',
'#soc *{box-sizing:border-box}',
'#soc button{font-family:inherit;color:inherit;cursor:pointer}',
'#soc svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}',
/* chat button */
'#socBtn{display:flex;align-items:center;gap:8px;height:42px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(18,12,30,.7);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-weight:600;font-size:14px}',
'#socN{display:none;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#f5c542;color:#201400;font-size:11px;font-weight:800;align-items:center;justify-content:center}',
/* panel */
'#socBox{display:none;width:min(350px,calc(100vw - 28px));height:min(460px,62vh);flex-direction:column;border-radius:20px;border:1px solid rgba(255,255,255,.18);background:rgba(16,11,27,.84);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:0 14px 40px rgba(0,0,0,.4);overflow:hidden}',
'#soc.open #socBox{display:flex}',
'#socHead{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(255,255,255,.1)}',
'#socHead b{font-size:15px;font-weight:700}#socHead small{color:rgba(255,255,255,.55);font-size:12px;font-weight:400}',
'#socHead .sp{flex:1}',
'#socHead button{background:none;border:0;width:30px;height:30px;border-radius:50%;display:grid;place-items:center}',
'#socHead button:hover{background:rgba(255,255,255,.08)}',
/* feed */
'#socFeed{flex:1;overflow-y:auto;padding:12px 12px 4px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}',
'#socFeed::-webkit-scrollbar{width:5px}#socFeed::-webkit-scrollbar-thumb{background:rgba(255,255,255,.22);border-radius:4px}',
'.sEmpty{margin:auto;text-align:center;color:rgba(255,255,255,.55);font-size:13px;line-height:1.5;padding:0 18px}',
'.sRow{display:flex;gap:8px;align-items:flex-end;max-width:100%}',
'.sRow.me{flex-direction:row-reverse}',
'.sFace{width:26px;height:26px;border-radius:50%;background:#2a2140 center/cover;border:1px solid rgba(255,255,255,.25);flex:0 0 26px}',
'.sCol{display:flex;flex-direction:column;gap:3px;min-width:0;max-width:calc(100% - 40px)}',
'.sRow.me .sCol{align-items:flex-end}',
'.sName{font-size:11px;font-weight:700;color:rgba(255,255,255,.6);padding:0 6px;cursor:pointer}',
'.sBub{padding:8px 13px;border-radius:16px;border-bottom-left-radius:5px;background:rgba(255,255,255,.1);font-size:14px;line-height:1.35;font-weight:400;word-break:break-word}',
'.sRow.me .sBub{border-bottom-left-radius:16px;border-bottom-right-radius:5px;background:rgba(255,255,255,.17)}',
'.sBub.tagged{border:1px solid rgba(245,197,66,.7);background:rgba(245,197,66,.1)}',
'.mn{color:#f5c542;font-weight:700}',
/* voice note */
'.sVoice{display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;background:rgba(255,255,255,.1);min-width:170px}',
'.sRow.me .sVoice{background:rgba(255,255,255,.17)}',
'.sPlay{width:32px;height:32px;border-radius:50%;border:1.5px solid #f5c542;background:rgba(245,197,66,.12);display:grid;place-items:center;color:#f5c542;padding:0}',
'.sPlay svg{width:15px;height:15px;fill:currentColor;stroke:none}',
'.sWave{display:flex;align-items:center;gap:2px;height:22px;flex:1}',
'.sWave i{display:block;width:3px;border-radius:2px;background:rgba(255,255,255,.55)}',
'.sVoice.on .sWave i{background:#f5c542;animation:sWv .9s ease-in-out infinite}',
'@keyframes sWv{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}',
'.sDur{font-size:12px;color:rgba(255,255,255,.7);font-variant-numeric:tabular-nums}',
'.sTiny{display:flex;gap:10px;padding:0 6px}.sTiny button{background:none;border:0;padding:0;font-size:11px;color:rgba(255,255,255,.45)}.sTiny button:hover{color:#fff}',
/* vote card */
'.sVote{border:1px solid rgba(255,255,255,.2);border-radius:16px;padding:12px 14px;background:rgba(255,255,255,.06)}',
'.sVote .q{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55);font-weight:700}',
'.sVote .t{font-size:15px;font-weight:700;margin:3px 0 10px}',
'.sBar{height:6px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden;display:flex}',
'.sBar i{display:block;height:100%}.sBar .y{background:#f5c542}.sBar .n{background:rgba(255,255,255,.5)}',
'.sCount{display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,.65);margin:6px 0 10px}',
'.sBtns{display:flex;gap:8px;flex-wrap:wrap}',
'.sb{height:34px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.07);font-size:13px;font-weight:600}',
'.sb.g{background:#f5c542;border-color:#f5c542;color:#201400}',
'.sb:disabled{opacity:.4;cursor:default}',
'.sHost{margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1)}',
'.sHost small{display:block;font-size:11px;color:rgba(255,255,255,.5);margin-bottom:6px}',
'.sDone{font-size:13px;color:rgba(255,255,255,.8)}.sDone b{color:#f5c542}',
/* composer */
'#socFoot{border-top:1px solid rgba(255,255,255,.1);padding:10px 12px 12px;display:flex;flex-direction:column;gap:8px;position:relative}',
'#socRow{display:flex;gap:8px;align-items:center}',
'#socTx{flex:1;min-width:0;height:40px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.07);color:#fff;padding:0 16px;font:400 14px Nunito,system-ui,sans-serif;outline:0}',
'#socTx:focus{border-color:rgba(245,197,66,.7)}',
'#socTx::placeholder{color:rgba(255,255,255,.4)}',
'.sRound{width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);display:grid;place-items:center;padding:0;flex:0 0 40px}',
'.sRound.g{background:#f5c542;border-color:#f5c542;color:#201400}',
'#socTools{display:flex;gap:8px}',
'.sPill{display:flex;align-items:center;gap:7px;height:32px;padding:0 13px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:transparent;font-size:12.5px;font-weight:600}',
'.sPill svg{width:16px;height:16px}',
'.sPill:hover{background:rgba(255,255,255,.08)}',
/* pop-ups above the composer (tag list, name picker, vote choices) */
'.sPop{position:absolute;left:10px;right:10px;bottom:calc(100% - 4px);border-radius:16px;border:1px solid rgba(255,255,255,.2);background:rgba(24,17,40,.97);padding:8px;display:flex;flex-direction:column;gap:2px;max-height:200px;overflow-y:auto;box-shadow:0 10px 30px rgba(0,0,0,.45)}',
'.sPop h6{margin:2px 8px 6px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.5);font-weight:700}',
'.sOpt{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:none;border:0;text-align:left;font-size:14px;font-weight:600;width:100%}',
'.sOpt:hover{background:rgba(255,255,255,.09)}',
'.sOpt .sFace{width:28px;height:28px;flex-basis:28px}',
/* recording bar */
'#socRec{display:flex;align-items:center;gap:8px;height:40px}#socRec .sb{height:32px;padding:0 13px}',
'#socRec .dot{width:10px;height:10px;border-radius:50%;background:#ff5d5d;animation:sBl 1s ease-in-out infinite}',
'@keyframes sBl{50%{opacity:.25}}',
'#socRec .tx{flex:1;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'#socOff{padding:14px 16px;font-size:13px;line-height:1.45;color:rgba(255,255,255,.7);border-top:1px solid rgba(255,255,255,.1)}',
/* floating private-jab microphone */
'#jab{position:fixed;right:16px;top:44%;z-index:31;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-family:Nunito,system-ui,sans-serif;color:#fff}',
'#jab *{box-sizing:border-box}',
'#jabBtn{position:relative;width:56px;height:56px;border-radius:50%;border:1.5px solid rgba(245,197,66,.85);background:rgba(18,12,30,.62);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#f5c542;display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 0 22px rgba(245,197,66,.22);animation:jabBob 2.4s ease-in-out infinite}',
'#jabBtn svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
'@keyframes jabBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}',
'#jabLbl{font-size:11px;font-weight:600;letter-spacing:.02em;color:rgba(255,255,255,.8);text-shadow:0 1px 6px rgba(0,0,0,.6);text-align:right;line-height:1.2;white-space:nowrap}',
'#jab.in #jabBtn{background:rgba(245,197,66,.2);animation-duration:1.1s;box-shadow:0 0 30px rgba(245,197,66,.55)}',
'#jab.in #jabBtn:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1.5px solid rgba(245,197,66,.65);animation:sRing 1.5s ease-out infinite}',
'#jab.rec #jabBtn{color:#ff6b6b;border-color:#ff6b6b}',
'#jabPop{position:absolute;right:72px;top:0;width:240px;padding:10px;border-radius:16px;border:1px solid rgba(255,255,255,.16);background:rgba(18,12,30,.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-size:13px;line-height:1.35;animation:sInIn .3s ease-out}',
'#jabPop h6{margin:0 0 8px;font-size:12px;font-weight:700;color:rgba(255,255,255,.75)}',
'#jabPop .nt{margin-top:8px;font-size:11px;color:#f5c542}',
'#jabPop .row{display:flex;gap:6px;margin-top:8px}',
'#jabPop button.o{display:flex;align-items:center;gap:8px;width:100%;padding:7px 8px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#fff;font:600 13px Nunito,system-ui,sans-serif;cursor:pointer;margin-bottom:5px}',
'#jabPop button.b{flex:1;white-space:nowrap;padding:0 8px;height:30px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);color:#fff;font:600 12px Nunito,system-ui,sans-serif;cursor:pointer}',
'#jabPop button.b.g{border-color:#f5c542;background:rgba(245,197,66,.18);color:#f5c542}',
'@media (max-width:760px){#jab{right:10px;top:38%}#jabBtn{width:50px;height:50px}#jabPop{width:210px}}',
/* incoming pills (above everything, on the left) */
'#socPills{display:flex;flex-direction:column;gap:8px;align-items:flex-start}',
'.sIn{display:flex;align-items:center;gap:12px;padding:8px 12px 8px 8px;border-radius:999px;border:1px solid rgba(245,197,66,.7);background:rgba(18,12,30,.88);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 0 24px rgba(245,197,66,.25);animation:sInIn .45s cubic-bezier(.2,.9,.3,1)}',
'@keyframes sInIn{from{opacity:0;transform:translateX(-30px) scale(.9)}to{opacity:1;transform:none}}',
'.sIn .spk{width:42px;height:42px;border-radius:50%;border:1.5px solid #f5c542;background:rgba(245,197,66,.14);color:#f5c542;display:grid;place-items:center;padding:0;position:relative}',
'.sIn .spk svg{width:20px;height:20px}',
'.sIn:not(.heard) .spk:after{content:"";position:absolute;inset:-5px;border-radius:50%;border:1.5px solid rgba(245,197,66,.6);animation:sRing 1.5s ease-out infinite}',
'@keyframes sRing{from{transform:scale(.85);opacity:1}to{transform:scale(1.35);opacity:0}}',
'.sIn .who{display:flex;flex-direction:column;line-height:1.2;min-width:0;cursor:pointer}',
'.sIn .who b{font-size:14px;font-weight:700}.sIn .who small{font-size:12px;color:rgba(255,255,255,.65)}',
'.sIn .acts{display:flex;gap:6px;margin-left:4px}',
'.sIn .acts button{height:28px;padding:0 11px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.07);font-size:12px;font-weight:600}',
'.sIn .x{background:none;border:0;width:26px;height:26px;color:rgba(255,255,255,.55);font-size:18px;line-height:1;padding:0}',
'.sMsgPill{max-width:300px;padding:9px 14px;border-radius:16px;border-bottom-left-radius:5px;border:1px solid rgba(245,197,66,.6);background:rgba(18,12,30,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-size:13px;line-height:1.35;cursor:pointer;animation:sInIn .4s ease-out}',
'.sMsgPill b{color:#f5c542}',
'@media (max-width:760px){#soc{left:10px;bottom:78px}#socBox{height:min(440px,58vh)}.sIn .acts{flex-wrap:wrap}}'
].join('\n');
document.head.appendChild(css);

/* ---------- skeleton ---------- */
var I={
  chat:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  send:'<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v4"/></svg>',
  spk:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  vote:'<svg viewBox="0 0 24 24"><path d="M8 12l3 3 5-6"/><rect x="3" y="3" width="18" height="18" rx="4"/></svg>',
  dm:'<svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  play:'<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>'
};
var el=document.createElement('div');el.id='soc';
el.innerHTML='<div id="socPills"></div>'+
 '<div id="socBox"><div id="socHead"><b>Race chat</b><small id="socCnt"></small><span class="sp"></span><button id="socX" aria-label="Close">'+I.x+'</button></div>'+
 '<div id="socFeed"></div><div id="socOff" style="display:none"></div><div id="socFoot"></div></div>'+
 '<button id="socBtn">'+I.chat+'<span>Chat</span><b id="socN"></b></button>';
document.body.appendChild(el);
var jab=document.createElement('div');jab.id='jab';jab.innerHTML='<button id="jabBtn" aria-label="Jab or cheer">'+I.mic+'</button><div id="jabLbl">Jab or cheer</div>';document.body.appendChild(jab);
var $=function(i){return document.getElementById(i)};
var feed=$('socFeed'),foot=$('socFoot'),off=$('socOff'),pills=$('socPills');

/* ---------- state ---------- */
var evts={},ballots={},decided={},muted={},inbox={},seenDM={};
var pending=null,unread=0,mode='idle',target=null,rec=null,recT=null,recStart=0,curAudio=null,curBtn=null;
try{seenDM=JSON.parse(sessionStorage.getItem('sb_dm_seen')||'{}')}catch(e){}
var T0=Date.now();

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function me(){return L.uid()}
function players(){return L.players()||[]}
function pOf(uid){return players().filter(function(d){return d.id===uid})[0]||null}
function nameOf(uid,fb){var p=pOf(uid);return p?p.name:(fb||'Someone')}
function faceOf(uid){var p=pOf(uid),A=window.SB_AVATARS;return p&&A&&A[(p.av||1)-1]?A[(p.av||1)-1].face:''}
function myName(){var m=L.meDoc();return m?m.name:'Me'}
function fmt(d){d=Math.round(d||0);return '0:'+(d<10?'0':'')+d}
function others(){return players().filter(function(d){return d.id!==me()})}
function byLen(){return players().slice().sort(function(a,b){return b.name.length-a.name.length})}
function mentions(text){ // which racers are tagged in this text
  var low=String(text||'').toLowerCase(),out=[];
  byLen().forEach(function(p){if(low.indexOf('@'+p.name.toLowerCase())>-1)out.push(p.id)});
  return out;
}
function rich(text){ // escape, then gold-colour the @tags
  var h=esc(text);
  byLen().forEach(function(p){
    var re=new RegExp('@'+esc(p.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi');h=h.replace(re,function(m){return '<span class="mn">'+m+'</span>'});
  });
  return h;
}
function wave(id){var h='',s=0,k;id=String(id);for(k=0;k<id.length;k++)s=(s*31+id.charCodeAt(k))%9973;for(k=0;k<18;k++){s=(s*61+17)%101;h+='<i style="height:'+(5+Math.round(s/101*15))+'px;animation-delay:'+(k*.05).toFixed(2)+'s"></i>'}return h}
function blip(){try{var C=window.AudioContext||window.webkitAudioContext,a=new C(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.type='sine';var t=a.currentTime;o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(990,t+.12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.14,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.start(t);o.stop(t+.34);setTimeout(function(){try{a.close()}catch(e){}},600)}catch(e){}}

function open(){el.classList.add('open');unread=0;badge();document.querySelectorAll('.sMsgPill').forEach(function(x){x.remove()});draw();setTimeout(function(){feed.scrollTop=feed.scrollHeight},30)}
function close(){el.classList.remove('open');cancelRec();mode='idle';buildFoot()}
function badge(){var n=$('socN');n.style.display=unread?'flex':'none';n.textContent=unread>9?'9+':unread}
$('socBtn').onclick=function(){el.classList.contains('open')?close():open()};
$('socX').onclick=close;

/* ---------- sending ---------- */
function send(e){e.from=me();e.fromName=myName();e.t=Date.now();return RM.addEvent(L.code,e)}
function sendText(){var i=$('socTx');if(!i)return;var v=(i.value||'').trim();if(!v)return;i.value='';closePop();send({kind:'chat',to:'all',text:v.slice(0,200)})}
function propose(q){closePop();send({kind:'vote',to:'all',text:q})}

/* ---------- recording (group voice note, or a private message) ---------- */
function startRec(kind,to){
  try{if(curAudio){curAudio.pause();curAudio.src='';curAudio=null;curBtn=null}}catch(e){}
  if(!navigator.mediaDevices||!window.MediaRecorder){alert('Recording is not available on this device.');return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    var chunks=[],cancelled=false;recStart=Date.now();
    var mr=new MediaRecorder(st,{audioBitsPerSecond:24000});rec={mr:mr,kind:kind,to:to,cancel:function(){cancelled=true;try{mr.stop()}catch(e){}}};
    mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
    mr.onstop=function(){
      st.getTracks().forEach(function(t){t.stop()});clearInterval(recT);var r=rec;rec=null;mode='idle';buildFoot();jabUI();
      if(cancelled||!r)return;
      var blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});
      if(!blob.size){jabFail('Nothing was recorded. Please check the microphone is allowed, then record again.',{kind:r.kind,to:r.to,redo:true});return}if(blob.size>400000){jabFail('That recording is too big to send. Please record it again.');return}
      var fr=new FileReader(),dur=Math.round((Date.now()-recStart)/100)/10;
      fr.onload=function(){
        if(r.auto){pending={kind:r.kind,to:r.to,audio:String(fr.result),dur:Math.min(dur,LIMIT)};mode='review';buildFoot();jabUI()}
        else if(r.kind==='dm')sendDM({to:r.to,audio:String(fr.result),dur:dur});
        else send({kind:r.kind,to:r.to,audio:String(fr.result),dur:dur})};fr.readAsDataURL(blob);
    };
    mr.start(250);mode=kind==='dm'?'jab':'rec';target={kind:kind,to:to};buildFoot();jabUI();
    recT=setInterval(function(){var s=Math.round((Date.now()-recStart)/1000),t=$('socRecT'),t2=$('jabT');if(t)t.textContent=fmt(s);if(t2)t2.textContent=fmt(s);if(Date.now()-recStart>=LIMIT*1000)stopRec(true)},100);
  }).catch(function(){alert('Please allow the microphone to record.')});
}
var LIMIT=5;
function stopRec(auto){if(rec&&rec.mr&&rec.mr.state!=='inactive'){if(auto===true)rec.auto=true;rec.mr.stop()}}
function rePlay(){if(pending){try{var a=new Audio(pending.audio);a.play()}catch(e){}}}
function reAgain(){var p=pending;pending=null;mode='idle';buildFoot();jabUI();if(p)startRec(p.kind,p.to)}
function reSend(){var p=pending;pending=null;mode='idle';if(p){if(p.kind==='dm')sendDM(p);else send({kind:p.kind,to:p.to,audio:p.audio,dur:p.dur})}buildFoot();if(!(p&&p.kind==='dm'))jabUI()}
function reCancel(){pending=null;mode='idle';buildFoot();jabUI()}
function cancelRec(){if(rec){rec.cancel()}}

/* ---------- composer ---------- */
function closePop(){var p=foot.querySelector('.sPop');if(p)p.remove()}
function pop(html,bind){closePop();var d=document.createElement('div');d.className='sPop';d.innerHTML=html;foot.appendChild(d);bind&&bind(d)}
function buildFoot(){
  var on=L.voiceOn();
  if(!on){foot.style.display='none';off.style.display='block';off.textContent=(L.room()&&L.room().kids)?'Chat and voice are off in a children’s room.':'Chat and voice are off because a child is in this race.';return}
  off.style.display='none';foot.style.display='flex';
  var keep=$('socTx')?$('socTx').value:'';
  if(mode==='review'&&pending&&pending.kind==='voice'){
    foot.innerHTML='<div class="sNote" style="font-size:12px;color:#f5c542;margin-bottom:6px">Time is up. 5 seconds is the limit.</div><div id="socRec"><button class="sb" id="rvP">Play</button><button class="sb" id="rvA">Record again</button><button class="sb g" id="rvS">Send</button></div>';
    $('rvP').onclick=rePlay;$('rvA').onclick=reAgain;$('rvS').onclick=reSend;return;
  }
  if(mode==='rec'){
    var who=target&&target.kind==='dm'?'Private to <b>'+esc(nameOf(target.to))+'</b>':'Voice note';
    foot.innerHTML='<div id="socRec"><i class="dot"></i><span class="tx">'+who+' · <span id="socRecT">0:00</span></span><button class="sb" id="rcX">Cancel</button><button class="sb g" id="rcS">Send</button></div>';
    $('rcX').onclick=cancelRec;$('rcS').onclick=stopRec;return;
  }
  foot.innerHTML='<div id="socRow"><input id="socTx" maxlength="200" placeholder="Message, or @ to tag" autocomplete="off"><button class="sRound" id="socMic" title="Voice note to everyone" aria-label="Voice note">'+I.mic+'</button><button class="sRound g" id="socSend" aria-label="Send">'+I.send+'</button></div>'+
    '<div id="socTools"><button class="sPill" id="socVote">'+I.vote+'<span>Start a vote</span></button></div>';
  var tx=$('socTx');tx.value=keep;
  tx.onkeydown=function(e){if(e.key==='Enter'){sendText()}};
  tx.oninput=tagSuggest;
  $('socSend').onclick=sendText;
  $('socMic').onclick=function(){startRec('voice','all')};
  $('socVote').onclick=function(){
    pop('<h6>Start a vote</h6><button class="sOpt" data-q="Move on without the others?">Move on without the others?</button><button class="sOpt" data-q="Wait for everyone?">Wait for everyone?</button>',function(p){
      p.querySelectorAll('.sOpt').forEach(function(b){b.onclick=function(){propose(b.getAttribute('data-q'))}})});
  };
}
function tagSuggest(){ // typing "@" shows the racers you can tag
  var tx=$('socTx'),v=tx.value,m=/(^|\s)@([^\s@]*)$/.exec(v);
  if(!m){closePop();return}
  var q=m[2].toLowerCase(),o=others().filter(function(d){return d.name.toLowerCase().indexOf(q)===0});
  if(!o.length){closePop();return}
  pop('<h6>Tag someone</h6>'+o.map(function(d){return '<button class="sOpt" data-n="'+esc(d.name)+'"><span class="sFace" style="background-image:url('+esc(faceOf(d.id))+')"></span>'+esc(d.name)+'</button>'}).join(''),function(p){
    p.querySelectorAll('.sOpt').forEach(function(b){b.onmousedown=b.ontouchstart=function(ev){ev.preventDefault();
      tx.value=v.replace(/@([^\s@]*)$/,'@'+b.getAttribute('data-n')+' ');closePop();tx.focus()}})});
}

/* ---------- audio playback ---------- */
function playAudio(id,btn){
  var e=evts[id];if(!e||!e.audio)return;
  var box=btn.closest('.sVoice,.sIn');
  if(curAudio){try{curAudio.pause()}catch(x){}}
  if(curBtn===btn&&curAudio&&!curAudio.paused){curAudio=null;curBtn=null;return}
  var a=new Audio(e.audio);curAudio=a;curBtn=btn;box&&box.classList.add('on');
  a.onended=a.onpause=function(){box&&box.classList.remove('on')};
  var pr=a.play();if(pr&&pr.catch)pr.catch(function(){box&&box.classList.remove('on')});
}

/* ---------- feed ---------- */
function tally(id){var b=ballots[id]||{},y=0,n=0;for(var k in b){b[k]==='yes'?y++:n++}return{y:y,n:n,mine:b[me()]}}
function voteHTML(e){
  var t=tally(e.id),dec=decided[e.id],tot=Math.max(1,players().length),yp=Math.round(t.y/tot*100),np=Math.round(t.n/tot*100);
  var h='<div class="sVote"><div class="q">Vote · '+esc(e.fromName)+' asks</div><div class="t">'+esc(e.text)+'</div>'+
    '<div class="sBar"><i class="y" style="width:'+yp+'%"></i><i class="n" style="width:'+np+'%"></i></div>'+
    '<div class="sCount"><span>Yes '+t.y+'</span><span>No '+t.n+'</span><span>'+tot+' racers</span></div>';
  if(dec)h+='<div class="sDone">The host decided: <b>'+esc(dec)+'</b></div>';
  else{
    h+='<div class="sBtns"><button class="sb'+(t.mine==='yes'?' g':'')+'" data-a="yes" data-v="'+e.id+'"'+(t.mine?' disabled':'')+'>Yes</button><button class="sb'+(t.mine==='no'?' g':'')+'" data-a="no" data-v="'+e.id+'"'+(t.mine?' disabled':'')+'>No</button></div>';
    if(L.isHost())h+='<div class="sHost"><small>You are the host. You decide.</small><div class="sBtns"><button class="sb g" data-a="move" data-v="'+e.id+'">Move on</button><button class="sb" data-a="stay" data-v="'+e.id+'">Keep waiting</button></div></div>';
  }
  return h+'</div>';
}
function draw(){
  $('socCnt').textContent=players().length+' racers';
  var list=Object.keys(evts).map(function(k){return evts[k]}).sort(function(a,b){return(a.t||0)-(b.t||0)}),html='';
  list.forEach(function(e){
    if(e.kind==='vote'){html+=voteHTML(e);return}
    if(e.kind!=='chat'&&e.kind!=='voice')return;           // private messages never appear in the chat
    var mine=e.from===me();if(muted[e.from]&&!mine)return;
    var face='<span class="sFace" style="background-image:url('+esc(faceOf(e.from))+')"></span>';
    var nm=mine?'':'<span class="sName" data-tag="'+esc(nameOf(e.from,e.fromName))+'">'+esc(nameOf(e.from,e.fromName))+'</span>';
    if(e.kind==='chat'){
      var tagged=mentions(e.text).indexOf(me())>-1&&!mine;
      html+='<div class="sRow'+(mine?' me':'')+'">'+(mine?'':face)+'<div class="sCol">'+nm+'<div class="sBub'+(tagged?' tagged':'')+'">'+rich(e.text)+'</div></div></div>';
    }else{
      html+='<div class="sRow'+(mine?' me':'')+'">'+(mine?'':face)+'<div class="sCol">'+nm+'<div class="sVoice"><button class="sPlay" data-a="play" data-v="'+e.id+'" aria-label="Play">'+I.play+'</button><div class="sWave">'+wave(e.id)+'</div><span class="sDur">'+fmt(e.dur)+'</span></div>'+
        (mine?'':'<div class="sTiny"><button data-a="mute" data-v="'+esc(e.from)+'">Mute</button><button data-a="report" data-v="'+e.id+'">Report</button></div>')+'</div></div>';
    }
  });
  var atEnd=feed.scrollTop+feed.clientHeight>=feed.scrollHeight-60;
  feed.innerHTML=html||'<div class="sEmpty">No messages yet.<br>Say hello, tag a friend with @, or start a vote.</div>';
  if(atEnd)feed.scrollTop=feed.scrollHeight;
}
feed.onclick=function(ev){
  var nmEl=ev.target.closest('.sName');
  if(nmEl){var tx=$('socTx');if(tx){tx.value=(tx.value+(tx.value&&!/\s$/.test(tx.value)?' ':'')+'@'+nmEl.getAttribute('data-tag')+' ');tx.focus()}return}
  var b=ev.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,v=b.dataset.v;
  if(a==='play')playAudio(v,b);
  else if(a==='mute'){muted[v]=1;draw()}
  else if(a==='report'){send({kind:'report',to:'host',ref:v});var ev0=evts[v];if(ev0)muted[ev0.from]=1;draw()}
  else if(a==='yes'||a==='no')send({kind:'ballot',to:'all',ref:v,choice:a});
  else if(a==='move'){send({kind:'decision',to:'all',ref:v,text:'Moved on'});L.advance()}
  else if(a==='stay')send({kind:'decision',to:'all',ref:v,text:'Keep waiting'});
};

/* ---------- private messages: a speaker pops up on the left. It never says what it is. ---------- */
var jabQ=[],jabOpen=false,jabCur=null;
function jabPop(html,bind){var o=$('jabPop');if(o)o.remove();if(!html){return}var d=document.createElement('div');d.id='jabPop';d.innerHTML=html;jab.appendChild(d);bind&&bind(d)}
function jabUI(){
  var on=L.voiceOn();jab.style.display=on?'flex':'none';
  jab.classList.toggle('rec',mode==='jab');
  jab.classList.toggle('in',!!jabCur||jabQ.length>0);
  $('jabLbl').textContent=jabCur||jabQ.length?'Incoming!':'Jab or cheer';
  if(mode==='jab'){jabPop('<h6>Private to <b>'+esc(nameOf(target.to))+'</b> · <span id="jabT">0:00</span></h6><div class="nt">Only they will hear this. Not in the chat.</div><div class="row"><button class="b" id="jbX">Cancel</button><button class="b g" id="jbS">Send</button></div>',function(){$('jbX').onclick=cancelRec;$('jbS').onclick=stopRec});return}
  if(mode==='review'&&pending&&pending.kind==='dm'){jabPop('<h6>Private to <b>'+esc(nameOf(pending.to))+'</b></h6><div class="nt">Your 5 seconds are finished. Play it, record again, or send.</div><div class="row" style="flex-wrap:wrap"><button class="b" id="jrP">Play</button><button class="b" id="jrA">Record again</button><button class="b g" id="jrS">Send</button><button class="b" id="jrX">Cancel</button></div>',function(){$('jrP').onclick=rePlay;$('jrA').onclick=reAgain;$('jrS').onclick=reSend;$('jrX').onclick=reCancel});return}
  if(!jabOpen&&!jabCur&&jabQ.length){showJab();return}
  if(!jabOpen&&!jabCur&&!(jabWait&&jabWait.show))jabPop(null);
}
var jabWait=null,jabTimer=null;
function jabStatus(to,line,tick){jabWait=jabWait||{to:to};jabWait.show=true;jabPop('<h6>To <b>'+esc(nameOf(to))+'</b></h6><div class="nt" style="color:'+(tick?'#34c38f':'rgba(255,255,255,.8)')+'">'+line+'</div>')}
function jabEnd(ms){clearTimeout(jabTimer);jabTimer=setTimeout(function(){jabWait=null;jabPop(null);jabUI()},ms)}
function jabFail(msg,p){jabWait={to:p&&p.to,show:true};jabPop('<h6>Not sent</h6><div class="nt" style="color:#ff8a8a">'+esc(msg)+'</div><div class="row">'+(p?'<button class="b g" id="jfR">'+(p.redo?'Record again':'Try again')+'</button>':'')+'<button class="b" id="jfX">Close</button></div>',function(){if(p)$('jfR').onclick=function(){if(p.redo){jabWait=null;jabPop(null);startRec(p.kind,p.to)}else sendDM(p)};$('jfX').onclick=function(){jabWait=null;jabPop(null);jabUI()}})}
function sendDM(p){
  clearTimeout(jabTimer);jabWait={to:p.to,show:true,got:false};jabStatus(p.to,'Sending…');
  var ok;try{ok=send({kind:'dm',to:p.to,audio:p.audio,dur:p.dur})}catch(e){ok=Promise.reject(e)}
  Promise.resolve(ok).then(function(){if(jabWait&&!jabWait.got)jabStatus(p.to,'Sent. Waiting for it to arrive…');jabEnd(20000)}).catch(function(){jabFail('Could not send. Check your connection and try again.',p)});
}
function jabAck(e){
  if(!jabWait||jabWait.to!==e.from)return;
  if(e.text==='heard'){jabWait.got=true;jabStatus(e.from,'Heard ✓ They listened to it.',true);jabEnd(4000)}
  else if(!jabWait.got){jabWait.got=true;jabStatus(e.from,'Delivered ✓ It arrived.',true);jabEnd(15000)}
}
function showJab(){
  var e=jabQ.shift();if(!e)return;jabCur=e;jab.classList.add('in');var heard=false;
  jabPop('<h6>You have an incoming direct message from <b>'+esc(nameOf(e.from,e.fromName))+'</b></h6><div class="nt">Private. Not in the chat.</div><div class="row"><button class="b g" id="jbP">Tap to listen</button></div>',function(){
    $('jbP').onclick=function(){
      playAudio(e.id,$('jbP'));
      if(!heard){heard=true;try{send({kind:'ack',to:e.from,ref:e.id,text:'heard'})}catch(x){}var r=document.querySelector('#jabPop .row');r.innerHTML='<button class="b g" id="jbP2">Play again</button><button class="b" id="jbR">Reply</button><button class="b" id="jbM">Mute</button><button class="b" id="jbT2">Report</button><button class="b" id="jbD">Close</button>';r.style.flexWrap='wrap';
        $('jbP2').onclick=function(){playAudio(e.id,$('jbP2'))};
        $('jbR').onclick=function(){done();startRec('dm',e.from)};
        $('jbM').onclick=function(){muted[e.from]=1;done()};
        $('jbT2').onclick=function(){send({kind:'report',to:'host',ref:e.id});muted[e.from]=1;done()};
        $('jbD').onclick=done}
    }});
  function done(){jabCur=null;jabPop(null);jabUI()}
}
function showIncoming(e){if(inbox[e.id])return;inbox[e.id]=1;blip();jabQ.push(e);jabUI()}
jab.querySelector('#jabBtn').onclick=function(){
  if(mode==='jab')return;
  if(jabCur){return}
  if(jabQ.length){showJab();return}
  if($('jabPop')){jabPop(null);return}
  var o=others();
  if(!o.length){jabPop('<h6>Jab or cheer</h6><div class="nt" style="color:rgba(255,255,255,.7)">No one else has joined yet.</div>');return}
  jabPop('<h6>Jab or cheer: who is it for?</h6>'+o.map(function(d){return '<button class="o" data-u="'+esc(d.id)+'"><span class="sFace" style="background-image:url('+esc(faceOf(d.id))+')"></span>'+esc(d.name)+'</button>'}).join('')+'<div class="nt">Only they hear it. Not in the chat.</div>',function(p){
    p.querySelectorAll('.o').forEach(function(b){b.onclick=function(){jabPop(null);startRec('dm',b.getAttribute('data-u'))}})});
};
function showMentionPill(e){
  var d=document.createElement('div');d.className='sMsgPill';d.innerHTML='<b>'+esc(nameOf(e.from,e.fromName))+'</b> tagged you: '+rich(e.text);
  d.onclick=function(){d.remove();open()};pills.appendChild(d);setTimeout(function(){d.remove()},7000);
}

/* ---------- incoming events ---------- */
RM.watchEvents(L.code,function(e){
  if(evts[e.id])return;evts[e.id]=e;
  var mine=e.from===me();
  if(e.kind==='ballot'){(ballots[e.ref]=ballots[e.ref]||{})[e.from]=e.choice;draw();return}
  if(e.kind==='decision'){decided[e.ref]=e.text;draw();return}
  if(e.kind==='report'){return}
  if(e.kind==='ack'){if(e.to===me()&&!mine)jabAck(e);return}
  if(e.kind==='dm'){
    if(mine||e.to!==me()||muted[e.from])return;
    if(seenDM[e.id]||Date.now()-(e.t||0)>1800000)return;   // old ones from before this page opened (generous, so a phone clock that is a bit off cannot lose one)
    seenDM[e.id]=1;try{sessionStorage.setItem('sb_dm_seen',JSON.stringify(seenDM))}catch(x){}
    if(L.voiceOn()){showIncoming(e);try{send({kind:'ack',to:e.from,ref:e.id,text:'got'})}catch(x){}}return;
  }
  if(!mine&&(e.kind==='chat'||e.kind==='voice'||e.kind==='vote')&&(e.t||0)>=T0-2000&&!el.classList.contains('open')){
    unread++;badge();
    if(e.kind==='chat'&&mentions(e.text).indexOf(me())>-1&&!muted[e.from])showMentionPill(e);
  }
  draw();
});
var sig='';
window.addEventListener('sblive',function(){var n=(L.voiceOn()?1:0)+'|'+players().map(function(d){return d.id}).join(',');if(n!==sig&&mode!=='rec'&&mode!=='review'){sig=n;buildFoot()}jabUI();draw()});
buildFoot();jabUI();draw();
})();
