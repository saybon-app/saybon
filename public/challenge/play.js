/* SayBon Challenge: play the Talkletics items of the current location.
   Every score moves your car in the race. Your normal Talkletics record is not used here. */
(function(){
var Q=new URLSearchParams(location.search),CODE=Q.get('room'),RM=window.SBRooms,AV=window.SB_AVATARS,C=window.TK_CURRICULUM;
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var API='https://saybonapp-server.onrender.com',tk=null,assets={};
var ROOM=null,DOCS=[],ME=null,uid=null,LOC=-1,ITEMS=[],PASS=55,idx=0,fails=0,busy=false,rec=null,chunks=[],stream=null,timer=null,startedAt=0,wired=false;
var raceUrl='race.html?room='+encodeURIComponent(CODE)+(RM&&RM.LOCAL?'&local=1':'');
$('back').onclick=function(){location.href=raceUrl};

/* ---- audio helpers (same recording method as Talkletics) ---- */
function encodeWAV(samples,rate){var b=new ArrayBuffer(44+samples.length*2),v=new DataView(b);function w(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  w(0,'RIFF');v.setUint32(4,36+samples.length*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,samples.length*2,true);
  for(var i=0,o=44;i<samples.length;i++,o+=2){var s=Math.max(-1,Math.min(1,samples[i]));v.setInt16(o,s<0?s*0x8000:s*0x7fff,true)}return b}
async function toWav(blob){var ctx=new(window.AudioContext||window.webkitAudioContext)();var dec=await ctx.decodeAudioData(await blob.arrayBuffer());var off=new OfflineAudioContext(1,Math.ceil(dec.duration*16000),16000);var src=off.createBufferSource();src.buffer=dec;src.connect(off.destination);src.start(0);var out=await off.startRendering();ctx.close();return encodeWAV(out.getChannelData(0),16000)}
function speak(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=.9;speechSynthesis.speak(u)}

/* ---- location items ---- */
function itemsOf(l){var lv=C.levels[l],gs=lv.games.slice();if(lv.graduation&&gs.indexOf(lv.graduation)<0)gs.push(lv.graduation);var out=[];gs.forEach(function(g){g.items.forEach(function(it){out.push({game:g,item:it})})});return out}

/* ---- mini race strip ---- */
function paintMini(){
  var lv=C.levels[LOC]||{place:''};
  $('mplace').innerHTML='<b>'+esc(lv.place)+'</b> · location '+(LOC+1)+' of 7';
  var tr=$('mtrack');tr.querySelectorAll('i').forEach(function(e){e.remove()});
  var list=DOCS.slice().sort(function(a,b){return a.joinedAt-b.joinedAt}),N=ITEMS.length||1;
  var rank=list.map(function(d){return{d:d,p:(d.loc===LOC?(d.prog||0):0)/N}}).sort(function(a,b){return b.p-a.p});
  list.forEach(function(d){var p=(d.loc===LOC?(d.prog||0):0)/N;var e=document.createElement('i');e.style.left=(p*100)+'%';e.style.backgroundImage='url('+AV[(d.av||1)-1].face+')';if(d.id===uid)e.className='me';e.title=d.name;tr.insertBefore(e,tr.firstChild)});
  var r=rank.findIndex(function(x){return x.d.id===uid})+1;
  $('mrank').innerHTML=r?'You are <b>'+r+(r===1?'st':r===2?'nd':r===3?'rd':'th')+'</b> of '+rank.length:'';
}

/* ---- item screen ---- */
function mediaHTML(it){var m=it.media;if(!m)return'';var a=assets[m.key],url=a&&a.url;
  if(m.type==='audio')return'<div class="pl-media"><button class="pl-play" data-say="'+esc(m.transcript)+'"'+(url?' data-url="'+esc(url)+'"':'')+'>🔊 Écouter</button></div>';
  if(m.type==='image')return url?'<div class="pl-media"><img src="'+esc(url)+'" alt=""></div>':'<div class="pl-media"><div class="pl-ph"><span class="ic">'+esc(m.icon||'🖼️')+'</span><small>'+esc(m.description)+'</small></div></div>';
  if(m.type==='video')return'<div class="pl-media">'+(url?'<video src="'+esc(url)+'" controls playsinline style="max-width:100%;max-height:200px"></video>':'<div class="pl-ph"><span class="ic">'+esc(m.icon||'🎬')+'</span><small>'+esc(m.description||'')+'</small></div>')+(m.transcript?'<button class="pl-play" data-say="'+esc(m.transcript)+'">🔊 Écouter</button>':'')+'</div>';
  return''}
var who=null;try{who=sessionStorage.getItem('sb_ch_who_'+CODE)}catch(e){}
function showPick(){
  var P=$('pickp');if(!P||P.classList.contains('on'))return;
  var lv=C&&C.levels[LOC];if(lv&&$('pkPlace'))$('pkPlace').textContent=lv.place;
  P.classList.add('on');
  var bs=P.querySelectorAll('.ch'),pick=null;
  bs.forEach(function(b){b.onclick=function(){pick=b.getAttribute('data-who');bs.forEach(function(x){x.classList.toggle('on',x===b)});$('pkGo').disabled=false}});
  $('pkGo').onclick=function(){who=pick||'girl';try{sessionStorage.setItem('sb_ch_who_'+CODE,who)}catch(e){}P.classList.remove('on');render()};
}
function render(){
  if(!who){showPick();return}
  if(idx>=ITEMS.length){doneScreen();return}
  var cur=ITEMS[idx],it=cur.item,h='<div class="pl-top"><span>'+esc(cur.game.title)+'</span><span>'+(idx+1)+' / '+ITEMS.length+'</span></div>'+mediaHTML(it);
  if(it.mode==='ref'){h+='<p class="pl-fr">'+(it.showText!==false?esc(it.expected):'🎧')+'</p><p class="pl-en">'+esc(it.en)+'</p>';if(it.media&&it.media.type==='image')h+='<p class="pl-task">Dites ce que vous voyez.</p>'}
  else{h+='<p class="pl-task">'+esc(it.task)+'</p>';if(it.en&&it.media&&it.media.type!=='image')h+='<p class="pl-en">'+esc(it.en)+'</p>';if(it.must&&it.must.length)h+='<div class="pl-must">'+it.must.map(function(m){return'<span>'+esc(m)+'</span>'}).join('')+'</div>'}
  h+='<button class="mic" id="mic" aria-label="Record">🎤</button><div id="st">Appuyez pour parler</div><div id="res"></div>';
  $('main').innerHTML=h;
  document.querySelectorAll('.pl-play').forEach(function(b){b.onclick=function(){if(b.dataset.url){var au=new Audio(b.dataset.url);au.play().catch(function(){speak(b.dataset.say)})}else speak(b.dataset.say)}});
  $('mic').onclick=toggleRec;
  if(it.media&&it.media.type==='audio'&&!(assets[it.media.key]))setTimeout(function(){speak(it.media.transcript)},400);
}
async function toggleRec(){
  if(busy)return;var mic=$('mic'),st=$('st');
  if(rec&&rec.state==='recording'){stopRec();return}
  if(RM&&RM.LOCAL){fakeAttempt();return}
  try{speechSynthesis&&speechSynthesis.cancel();stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){st.textContent='Microphone bloqué. Autorisez-le dans le navigateur.';return}
  chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data)};rec.onstop=onStopped;rec.start();startedAt=Date.now();
  mic.classList.add('rec');mic.textContent='⏹';
  var max=ITEMS[idx].item.mode==='free'?ITEMS[idx].item.max:15;
  var tick=function(){var s=Math.round((Date.now()-startedAt)/1000);st.textContent='Enregistrement… '+s+' s';if(s>=max)stopRec()};tick();timer=setInterval(tick,500);
}
function stopRec(){clearInterval(timer);if(rec&&rec.state==='recording')rec.stop()}
async function onStopped(){
  stream&&stream.getTracks().forEach(function(t){t.stop()});var mic=$('mic'),st=$('st');mic.classList.remove('rec');mic.textContent='🎤';
  if(Date.now()-startedAt<600){st.textContent='Trop court. Réessayez.';return}
  busy=true;st.textContent='Analyse en cours…';
  try{
    var wav=await toWav(new Blob(chunks)),cur=ITEMS[idx];
    // challenge=1 tells the server this is a challenge round (the server keeps it out of the normal record once updated)
    var r=await fetch(API+'/api/talkleticsGradeSpeaking?challenge=1&gameId='+encodeURIComponent(cur.game.id)+'&itemId='+encodeURIComponent(cur.item.id),{method:'POST',headers:{'Content-Type':'audio/wav',Authorization:'Bearer '+await tk.token()},body:wav});
    var d=await r.json();
    if(!r.ok){st.textContent=d.error||'Erreur. Réessayez.';busy=false;return}
    st.textContent='';scored(d);
  }catch(e){console.error(e);st.textContent='Quelque chose a mal tourné. Réessayez.'}
  busy=false;
}
function fakeAttempt(){ // local test only: no microphone, no server
  var r=Math.random(),sc=r<.6?60+Math.round(Math.random()*35):(r<.85?40+Math.round(Math.random()*14):10+Math.round(Math.random()*20));
  scored({score:sc,recognizedText:'(test)',tip:''});
}

/* ---- scoring -> room ---- */
function scored(d){
  var sc=Math.round(d.score),pass=sc>=PASS,mine=ME||{},prog=mine.loc===LOC?(mine.prog||0):0,tot=mine.tot||0,patch;
  if(pass){fails=0;prog=idx+1}else{fails++;if(sc>=35)prog=Math.max(prog,idx+sc/100*.8)}
  patch={loc:LOC,prog:prog,tot:tot+sc,last:{sc:sc,t:Date.now(),i:idx},seen:Date.now()};
  var finished=pass&&idx+1>=ITEMS.length;if(finished){patch.fin={};patch.fin[LOC]=Date.now()}
  RM.setPlayer(CODE,uid,patch);
  var h='<div class="score '+(pass?'pass':sc>=35?'mid':'fail')+'">'+sc+'%</div>'+(d.recognizedText?'<p class="said">« '+esc(d.recognizedText)+' »</p>':'');
  if(d.tip)h+='<p class="fb">💡 '+esc(d.tip)+'</p>';
  if(d.missing&&d.missing.length)h+='<p class="fb">À ajouter : '+d.missing.map(esc).join(' · ')+'</p>';
  h+='<p class="fb">'+(pass?'Your car moves ahead!':sc>=35?'Almost! Your car moves a little.':'Your car stalls. Try again!')+'</p><div class="acts">';
  if(pass)h+='<button class="gbtn fill" id="nx" style="padding:10px 26px;font-size:16px">'+(finished?'Finish':'Next')+'</button>';
  else{h+='<button class="gbtn fill" id="rt" style="padding:10px 26px;font-size:16px">Try again</button>';if(fails>=4)h+='<button class="gbtn" id="sk" style="padding:10px 22px;font-size:14px">Skip this one</button>'}
  $('res').innerHTML=h+'</div>';
  if($('nx'))$('nx').onclick=function(){idx++;fails=0;render()};
  if($('rt'))$('rt').onclick=function(){$('res').innerHTML='';$('st').textContent='Appuyez pour parler'};
  if($('sk'))$('sk').onclick=function(){var pp={loc:LOC,prog:idx+1,seen:Date.now()};if(idx+1>=ITEMS.length){pp.fin={};pp.fin[LOC]=Date.now()}RM.setPlayer(CODE,uid,pp);idx++;fails=0;render()};
}
function doneScreen(){
  $('main').innerHTML='<div class="score pass">🏁</div><p class="pl-task">You finished '+esc(C.levels[LOC].place)+'!</p><p class="pl-en">Watch the others in the race, and send a jab or a cheer.</p><div class="acts"><button class="gbtn fill" id="go" style="padding:10px 26px;font-size:16px">Back to the race</button></div>';
  $('go').onclick=function(){location.href=raceUrl};
}

/* ---- start ---- */
function setLoc(l){
  if(l===LOC)return;LOC=l;ITEMS=itemsOf(l);PASS=C.levels[l].games[0].passMark||55;
  var d=ME&&ME.loc===l?ME:null;idx=d?Math.min(ITEMS.length,Math.floor(d.prog||0)):0;
  if(d&&d.fin&&d.fin[l])idx=ITEMS.length;
  fails=0;render();
}
function sync(){if(!ROOM||!ME)return;setLoc(ROOM.loc||0);paintMini()}
function begin(){
  RM.watchRoom(CODE,function(r){
    if(!r){location.href='index.html';return}
    ROOM=r;$('ttl').textContent=r.name||'Challenge';
    if(r.state==='lobby'||r.state==='finished'){location.href=raceUrl;return}
    if(r.state==='between'){/* round is over: go and see the results */location.href=raceUrl;return}
    if(!wired){wired=true}
    if(r.state==='racing'&&Date.now()<r.startAt-300){location.href=raceUrl;return}
    sync();
  });
  RM.watchPlayers(CODE,function(l){DOCS=l;ME=l.find(function(d){return d.id===uid})||null;if(!ME&&uid&&l.length){location.href='index.html?room='+encodeURIComponent(CODE)+(RM.LOCAL?'&local=1':'');return}sync()});
}
RM.me().then(function(u){
  if(!u){location.href='index.html?room='+encodeURIComponent(CODE)+(RM.LOCAL?'&local=1':'');return}
  uid=u.uid;
  if(RM.LOCAL){begin();return}
  return import('/talkletics/tk-common.js').then(function(m){tk=m;return m.loadAssets()}).then(function(a){assets=a||{};begin()});
}).catch(function(e){console.error(e);$('main').textContent='Could not start. Please go back and try again.'});
})();
