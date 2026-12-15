/* SayBon Challenge: group chat, live voice jabs, votes. Works with race.js (window.SBLive + 'sblive' event). */
(function(){
var RM=window.SBRooms,L=window.SBLive;
if(!RM||!L||!L.code)return; /* only in a live room */
var css=document.createElement('style');
css.textContent='#soc{position:fixed;left:14px;bottom:14px;z-index:30;font-family:Nunito,system-ui,sans-serif;color:#fff}'+
'#socBtn{display:flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(20,12,34,.62);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;font:700 14px Nunito,system-ui,sans-serif;cursor:pointer}'+
'#socBtn svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
'#socBtn b{background:#f5c542;color:#201400;border-radius:999px;min-width:20px;height:20px;display:none;align-items:center;justify-content:center;font-size:12px;padding:0 6px}'+
'#socBox{display:none;width:min(360px,92vw);height:min(440px,56vh);margin-bottom:10px;flex-direction:column;border-radius:18px;border:1px solid rgba(255,255,255,.22);background:rgba(20,12,34,.78);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);overflow:hidden}'+
'#soc.open #socBox{display:flex}'+
'#socHead{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;font-weight:800;font-size:15px;border-bottom:1px solid rgba(255,255,255,.12)}'+
'#socHead button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1}'+
'#socFeed{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}'+
'.sm{font-size:14px;line-height:1.35;font-weight:400;max-width:92%}.sm small{display:block;color:rgba(255,255,255,.6);font-size:11px;margin-bottom:1px}'+
'.sm.me{align-self:flex-end;text-align:right}.sm .tx{display:inline-block;padding:7px 11px;border-radius:14px;background:rgba(255,255,255,.12)}.sm.me .tx{background:rgba(245,197,66,.25)}'+
'.card{border:1px solid rgba(245,197,66,.55);border-radius:14px;padding:10px 12px;background:rgba(245,197,66,.08);font-size:14px}'+
'.card .row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center}'+
'.sb{border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:6px 14px;font:700 13px Nunito,system-ui,sans-serif;cursor:pointer}.sb.g{background:#f5c542;color:#201400;border-color:#f5c542}.sb:disabled{opacity:.45;cursor:default}'+
'#socBar{display:flex;gap:6px;padding:8px 10px;border-top:1px solid rgba(255,255,255,.12);align-items:center}'+
'#socBar select,#socBar input{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:999px;color:#fff;padding:7px 10px;font:400 13px Nunito,system-ui,sans-serif;min-width:0}#socBar select option{color:#000}'+
'#socBar input{flex:1}'+
'#socBar .sb.rec.on{background:#ff5d5d;border-color:#ff5d5d}'+
'#socTools{display:flex;gap:6px;padding:0 10px 8px}'+
'#socOff{padding:10px 14px;font-size:13px;color:rgba(255,255,255,.75);border-top:1px solid rgba(255,255,255,.12)}';
document.head.appendChild(css);
var el=document.createElement('div');el.id='soc';
el.innerHTML='<div id="socBox"><div id="socHead"><span>Race chat</span><button id="socX" aria-label="Close">×</button></div><div id="socFeed"></div><div id="socTools"></div><div id="socBar"></div><div id="socOff" style="display:none"></div></div>'+
'<button id="socBtn"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>Chat<b id="socN"></b></button>';
document.body.appendChild(el);
var $=function(i){return document.getElementById(i)};
var feed=$('socFeed'),bar=$('socBar'),tools=$('socTools'),off=$('socOff');
var unread=0,muted={},votes={},ballots={},decided={},rec=null,recTimer=null,evts={};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function name(uid){var p=L.players().filter(function(d){return d.id===uid})[0];return p?p.name:'Someone'}
function me(){return L.uid()}
function open(){el.classList.add('open');unread=0;badge();feed.scrollTop=feed.scrollHeight}
function badge(){var n=$('socN');n.style.display=unread?'flex':'none';n.textContent=unread}
$('socBtn').onclick=function(){el.classList.contains('open')?el.classList.remove('open'):open()};
$('socX').onclick=function(){el.classList.remove('open')};
function bar_(){
  var on=L.voiceOn();
  var sel='<option value="all">Everyone</option>'+L.players().filter(function(d){return d.id!==me()}).map(function(d){return '<option value="'+esc(d.id)+'">'+esc(d.name)+'</option>'}).join('');
  var cur=bar.querySelector('select');var keep=cur?cur.value:'all';
  if(!on){bar.style.display='none';tools.style.display='none';off.style.display='block';off.textContent=L.room()&&L.room().kids?'Chat and voice are off in a children’s room.':'Chat and voice are off because a child is in this race.';return}
  off.style.display='none';bar.style.display='flex';tools.style.display='flex';
  if(!bar.dataset.ready||!cur||cur.innerHTML!==sel){var ti=bar.querySelector('input'),tv=ti?ti.value:'';
    bar.innerHTML='<select id="socTo">'+sel+'</select><input id="socTx" placeholder="Message" maxlength="200"><button class="sb g" id="socSend">Send</button><button class="sb rec" id="socRec" title="Hold or tap to record a jab (5 seconds)">🎙 Jab</button>';
    bar.dataset.ready='1';if(tv)$('socTx').value=tv;try{$('socTo').value=keep}catch(e){}
    $('socSend').onclick=sendText;$('socTx').onkeydown=function(e){if(e.key==='Enter')sendText()};$('socRec').onclick=toggleRec}
  if(!tools.innerHTML){tools.innerHTML='<button class="sb" id="voteMove">Vote: move on without them?</button><button class="sb" id="voteWait">Vote: wait for everyone?</button>';
    $('voteMove').onclick=function(){propose('Move on without the others?')};$('voteWait').onclick=function(){propose('Wait for everyone?')}}
}
function send(e){e.from=me();e.fromName=L.meDoc()?L.meDoc().name:'Me';e.t=Date.now();return RM.addEvent(L.code,e)}
function sendText(){var i=$('socTx'),v=(i.value||'').trim();if(!v)return;i.value='';send({kind:'chat',to:$('socTo').value,text:v.slice(0,200)})}
function propose(q){send({kind:'vote',to:'all',text:q})}
function toggleRec(){
  var b=$('socRec');
  if(rec){stopRec();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){alert('Recording is not available on this device.');return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    var chunks=[],t0=Date.now(),to=$('socTo').value,replyTo=bar.dataset.reply||'';
    var mr=new MediaRecorder(st,{audioBitsPerSecond:24000});rec=mr;
    mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
    mr.onstop=function(){st.getTracks().forEach(function(t){t.stop()});clearTimeout(recTimer);rec=null;b.classList.remove('on');b.textContent='🎙 Jab';
      var blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});if(!blob.size||blob.size>90000)return;
      var fr=new FileReader();fr.onload=function(){var d=String(fr.result);send({kind:'jab',to:to,audio:d,dur:Math.round((Date.now()-t0)/100)/10,replyTo:replyTo});bar.dataset.reply=''};fr.readAsDataURL(blob)};
    mr.start();b.classList.add('on');b.textContent='■ Send';recTimer=setTimeout(stopRec,5000);
  }).catch(function(){alert('Please allow the microphone to record a jab.')});
}
function stopRec(){if(rec&&rec.state!=='inactive')rec.stop()}
function play(id){var e=evts[id];if(!e||!e.audio)return;var a=new Audio(e.audio);a.play().catch(function(){})}
function tally(id){var b=ballots[id]||{},y=0,n=0;for(var k in b){b[k]==='yes'?y++:n++}return{y:y,n:n,mine:b[me()]}}
function voteHTML(e){var t=tally(e.id),dec=decided[e.id],tot=L.players().length;
  var h='<div class="card"><b>'+esc(e.fromName)+' asks:</b> '+esc(e.text)+'<div style="margin-top:4px;font-weight:400">Yes '+t.y+' · No '+t.n+' · of '+tot+' players</div><div class="row">';
  if(dec)h+='<span>Host decided: <b>'+esc(dec)+'</b></span>';
  else{h+='<button class="sb" data-a="yes" data-v="'+e.id+'"'+(t.mine?' disabled':'')+'>Yes</button><button class="sb" data-a="no" data-v="'+e.id+'"'+(t.mine?' disabled':'')+'>No</button>';
    if(L.isHost())h+='<button class="sb g" data-a="move" data-v="'+e.id+'">Move on</button><button class="sb g" data-a="stay" data-v="'+e.id+'">Keep waiting</button>'}
  return h+'</div></div>'}
function draw(){
  var html='',list=Object.keys(evts).map(function(k){return evts[k]}).sort(function(a,b){return (a.t||0)-(b.t||0)});
  list.forEach(function(e){
    if(muted[e.from]&&e.from!==me())return;
    var mine=e.from===me();
    if(e.kind==='chat'){if(e.to!=='all'&&!mine&&e.to!==me())return;html+='<div class="sm'+(mine?' me':'')+'"><small>'+esc(mine?'You':e.fromName)+(e.to!=='all'?' → '+esc(mine?name(e.to):'you'):'')+'</small><span class="tx">'+esc(e.text)+'</span></div>'}
    else if(e.kind==='jab'){if(e.to!=='all'&&!mine&&e.to!==me())return;
      html+='<div class="card"><b>'+esc(mine?'You sent a jab':e.fromName+' sent you a jab')+'</b>'+(e.to==='all'?' to the group':'')+'<div class="row"><button class="sb g" data-a="play" data-v="'+e.id+'">▶ Play ('+(e.dur||'?')+'s)</button>'+(mine?'':'<button class="sb" data-a="reply" data-v="'+e.from+'">Reply</button><button class="sb" data-a="mute" data-v="'+e.from+'">Mute</button><button class="sb" data-a="report" data-v="'+e.id+'">Report</button>')+'</div></div>'}
    else if(e.kind==='vote')html+=voteHTML(e);
  });
  var atEnd=feed.scrollTop+feed.clientHeight>=feed.scrollHeight-40;
  feed.innerHTML=html||'<div class="sm" style="color:rgba(255,255,255,.6)">Say hello, or send a voice jab to a friend. Anyone can start a vote; the host decides.</div>';
  if(atEnd)feed.scrollTop=feed.scrollHeight;
}
feed.onclick=function(ev){var b=ev.target.closest('[data-a]');if(!b)return;var a=b.dataset.a,v=b.dataset.v;
  if(a==='play')play(v);
  else if(a==='reply'){$('socTo').value=v;bar.dataset.reply=v;toggleRec()}
  else if(a==='mute'){muted[v]=1;draw()}
  else if(a==='report'){send({kind:'report',to:'host',ref:v});muted[evts[v]&&evts[v].from]=1;draw()}
  else if(a==='yes'||a==='no')send({kind:'ballot',to:'all',ref:v,choice:a});
  else if(a==='move'){send({kind:'decision',to:'all',ref:v,text:'Moved on'});L.advance()}
  else if(a==='stay')send({kind:'decision',to:'all',ref:v,text:'Keep waiting'})};
RM.watchEvents(L.code,function(e){
  if(evts[e.id])return;evts[e.id]=e;
  if(e.kind==='ballot'){(ballots[e.ref]=ballots[e.ref]||{})[e.from]=e.choice}
  else if(e.kind==='decision'){decided[e.ref]=e.text}
  else if(e.kind==='report'||e.kind==='leave'){}
  else if(e.from!==me()&&(e.to==='all'||e.to===me()||e.kind==='vote')&&!el.classList.contains('open')){unread++;badge()}
  draw()});
window.addEventListener('sblive',bar_);bar_();draw();
})();
