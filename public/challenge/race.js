/* SayBon Challenge – race scene (front-end prototype, demo players).
   Progress = score / TARGET. Perspective: smaller as they go further, vanishing at the horizon.
   Backgrounds roll in as the leader advances. Everything is positioned by one function: posOf(). */
(function(){
var BG=[
 {n:'open',vx:.50,vy:.36},{n:'paris',vx:.57,vy:.44},{n:'london',vx:.57,vy:.43},{n:'rome',vx:.57,vy:.43},
 {n:'accra',vx:.62,vy:.385},{n:'cairo',vx:.53,vy:.45},{n:'newyork',vx:.56,vy:.43},{n:'tokyo',vx:.55,vy:.44},{n:'alps',vx:.54,vy:.45}];
var IW=1600,IH=902,ITEMS=33,PASS=55,TARGET=1000,SMIN=0.10,LINE_P=0.05,NPOST=7;
var Q=new URLSearchParams(location.search);
var WATCH=Q.get('watch')==='1';if(WATCH)document.body.classList.add('watch');
var $=function(id){return document.getElementById(id)};
var stage=$('stage'),bgsEl=$('bgs'),carsEl=$('cars'),padsEl=$('pads'),postsEl=$('posts'),startEl=$('startline'),gateEl=$('finishgate'),gridEl=$('gridlayer');
var AV=window.SB_AVATARS;
var roomSize=Q.get('room')&&!Q.get('watch')&&!Q.get('state')?8:Math.max(2,Math.min(8,parseInt(Q.get('size')||'6',10)));
var S={state:'lobby',players:[],finish:[],w:0,vp:{x:0,y:0},host:Q.get('host')!=='0',t0:0};
var LIVE=!!Q.get('room')&&!WATCH&&!Q.get('state')&&!!window.SBRooms;
var G={}; // geometry
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t)}
function sOf(p){return Math.pow(SMIN,clamp(p,-.2,1))}

/* ---------- geometry ---------- */
function layout(){
  var W=stage.clientWidth,H=stage.clientHeight,mob=W<760;
  G.W=W;G.H=H;G.mob=mob;G.yN=H*(mob?.80:.85);G.laneSpan=W*(mob?.86:.76);G.nearCx=W/2;
  G.carW0=Math.min(G.laneSpan/roomSize*.68,W*(mob?.19:.135));
  var sc=Math.max(W/IW,H/IH);G.Wi=IW*sc;G.Hi=IH*sc;
  BG.forEach(function(b){
    b.offX=clamp(W/2-b.vx*G.Wi,W-G.Wi,0);b.offY=(H-G.Hi)*.55;
    b.vp={x:b.offX+b.vx*G.Wi,y:b.offY+b.vy*G.Hi};
    if(!b.el){b.el=document.createElement('div');b.el.className='bg';b.el.style.backgroundImage='url(img/bg/'+b.n+'.webp)';bgsEl.appendChild(b.el)}
    var e=b.el.style;e.left=b.offX+'px';e.top=b.offY+'px';e.width=G.Wi+'px';e.height=G.Hi+'px';e.transformOrigin=(b.vx*100)+'% '+(b.vy*100)+'%';
  });
  buildPads();
}
function slotX(i){return((i+.5)/roomSize-.5)*G.laneSpan}
function posOf(p,slot){
  var s=sOf(p),vp=S.vp;
  return{x:vp.x+(G.nearCx-vp.x+slotX(slot))*s,y:vp.y+(G.yN-vp.y)*s,w:G.carW0*s,s:s};
}
function edgeX(sign,p){var s=sOf(p),vp=S.vp,half=G.laneSpan/2+G.W*.075;return vp.x+(G.nearCx-vp.x+sign*half)*s}

/* ---------- players ---------- */
function addPlayer(o){
  var pl=Object.assign({score:0,item:0,part:0,p:0,tp:0,fin:false,moving:0,stall:0,amp:1},o);
  pl.slot=S.players.length;S.players.push(pl);
  var el=document.createElement('div');el.className='car'+(pl.me?' me':'');
  el.innerHTML='<div class="ring" style="display:'+(pl.me?'block':'none')+'"></div><div class="shadow"></div><div class="dust"><i></i><i></i><i></i></div><div class="bob"><img alt="" src="'+AV[pl.av-1].car+'"></div><div class="tag"></div>';
  el.querySelector('.tag').textContent=(pl.me&&pl.name!=='You')?pl.name+' (you)':pl.name;
  carsEl.appendChild(el);pl.el=el;buildPads();renderCenter();renderLB();return pl;
}
var ME;
function init(){
  var av=parseInt(localStorage.getItem('sb_challenge_avatar')||'1',10)||1;
  var nm=(localStorage.getItem('sb_nick')||'You');
  if(WATCH){av=1+Math.floor(Math.random()*20);ME=addPlayer({id:'w0',name:AV[av-1].name,av:av,bot:true,skill:.85+Math.random()*.3})}
  else ME=addPlayer({id:'me',name:nm,av:av,me:true});
}
var BOTNAMES=null;
function addBot(){
  if(S.players.length>=roomSize||S.state!=='lobby')return;
  var used={};S.players.forEach(function(p){used[p.av]=1});
  var av;do{av=1+Math.floor(Math.random()*20)}while(used[av]);
  addPlayer({id:'b'+Date.now()+Math.random(),name:AV[av-1].name,av:av,bot:true,skill:.75+Math.random()*.4});
}

/* ---------- start pads & start line ---------- */
function buildPads(){
  padsEl.innerHTML='';
  var vp=S.vp&&S.vp.x?S.vp:null;if(!vp)return;
  for(var i=0;i<roomSize;i++){
    var q=posOf(0,i),taken=S.players.some(function(p){return p.slot===i});
    var d=document.createElement('div');d.className='pad'+(taken?' taken':'');
    d.style.left=q.x+'px';d.style.top=(q.y-G.carW0*.05)+'px';d.style.width=(G.carW0*1.08)+'px';d.style.height=(G.carW0*.26)+'px';
    d.innerHTML='<span>'+(taken?'':'waiting')+'</span>';padsEl.appendChild(d);
  }
}
function placeStartLine(){
  var lp=leaderP(),fade=1-smooth((lp-.10)/.2);
  startEl.style.opacity=fade*.96;padsEl.style.opacity=(S.state==='lobby'||S.state==='countdown')?1:Math.min(fade,S.state==='racing'?1:0);
  if(fade<=0){startEl.style.display='none';return}
  var q=posOf(LINE_P,0),s=q.s,L=edgeX(-1,LINE_P),R=edgeX(1,LINE_P),h=Math.max(8,G.H*.03*s*1.6);
  var e=startEl.style;e.display='block';e.left=L+'px';e.width=(R-L)+'px';e.top=(q.y-h)+'px';e.height=h+'px';e.setProperty('--cell',(h/2)+'px');
}

/* ---------- frame ---------- */
function leaderP(){var m=0;S.players.forEach(function(p){if(p.p>m)m=p.p});return m}
var stage=document.getElementById('stage'),roadEl=document.getElementById('road'),carsEl=document.getElementById('cars');
function world(){
  var w=(LIVE?((S.loc||0)+leaderP())/7:leaderP())*9;S.w=w;
  var i=Math.min(8,Math.floor(w)),frac=i>=8?clamp(w-8,0,1):w-i;
  var t=(i<8)?smooth((frac-.7)/.3):0,z=.03*frac;
  var a=BG[i],b=BG[Math.min(8,i+1)];
  S.vp={x:a.vp.x+(b.vp.x-a.vp.x)*t,y:a.vp.y+(b.vp.y-a.vp.y)*t};
  /* gentle ambient camera drift: the scene keeps panning slowly even when every car is standing still */
  var tt=performance.now()/1000,W0=stage.clientWidth||innerWidth,dx=Math.sin(tt*.24)*.022*W0,az=1.075+.015*Math.sin(tt*.13+1);
  var tr='translate3d('+dx.toFixed(2)+'px,0,0)';
  roadEl.style.transform=tr;carsEl.style.transform=tr;
  BG.forEach(function(g,j){
    var e=g.el.style;
    if(j===i){e.opacity=1-t;e.transform=tr+' scale('+((1+z+.42*t)*az).toFixed(4)+')';e.zIndex=2;e.display='block'}
    else if(j===i+1&&i<8){e.opacity=t;e.transform=tr+' scale('+((1.12-.12*t)*az).toFixed(4)+')';e.zIndex=3;e.display=t>0?'block':'none'}
    else{e.display='none'}
  });
}
function drawPosts(){
  var html='';
  for(var side=-1;side<=1;side+=2)for(var k=0;k<NPOST;k++){
    var f=(S.w*6+k/NPOST)%1,p=.8*(1-f),s=sOf(p),vp=S.vp;
    var x=edgeX(side,p),y=vp.y+(G.yN-vp.y)*s;
    var op=clamp((1-p/.8)*2.2,0,1)*clamp((p)*8,0,1);
    html+='<i class="post" style="left:'+x.toFixed(1)+'px;top:'+y.toFixed(1)+'px;--pw:'+(7*s+1).toFixed(1)+'px;--ph:'+(50*s+4).toFixed(1)+'px;--po:'+(op*.9).toFixed(2)+'"></i>';
  }
  postsEl.innerHTML=html;
}
function drawGate(){
  var lp=leaderP();var q=posOf(1,Math.floor(roomSize/2)),vp=S.vp;
  if(lp<.68){gateEl.style.display='none';return}
  var w=G.laneSpan*sOf(1)*1.45,h=w*.5,bar=Math.max(4,h*.26),post=Math.max(2,w*.035);var e=gateEl.style;
  e.display='block';e.opacity=clamp((lp-.68)/.15,0,1);e.left=(vp.x+(G.nearCx-vp.x)*sOf(1))+'px';e.top=(vp.y+(G.yN-vp.y)*sOf(1))+'px';e.width=w+'px';e.height=h+'px';
  if(!gateEl.firstChild)gateEl.innerHTML='<i class="gp l"></i><i class="gp r"></i><i class="gb"></i>';
  gateEl.style.setProperty('--bar',bar+'px');gateEl.style.setProperty('--post',post+'px');
}
function drawCars(){
  S.players.forEach(function(p){
    var q=posOf(p.p,p.slot),e=p.el.style;
    e.left=q.x+'px';e.top=q.y+'px';e.width=q.w+'px';e.zIndex=100-Math.round(p.p*90)+(p.me?1:0);
    var tg=p.el.firstChild;
    bounce(p,q);
    var top=ranked()[0]===p;
    p.el.querySelector('.tag').style.display=(q.s>.34||p.me||(top&&S.state==='racing'))?'block':'none';
    p.el.classList.toggle('moving',p.moving>0);
  });
}
/* Smooth idle bounce. One slow wave travels along the line: this car rises, then the next, then the next,
   then they settle in the same order. The phase is shifted per lane so no two neighbours move together. */
var BT=1.9,PH=.115;
function bounce(p,q){
  var t=performance.now()/1000,ph=(t/BT-p.slot*PH);
  var w=Math.sin(ph*6.2832);
  var up=Math.max(0,w),dn=Math.min(0,w);
  var shape=up*up*(3-2*up)*1.0+dn*.55;            // eased rise, softer fall
  var target=p.moving>0?1.9:(p.stall>0?1.25:1);
  p.amp+=(target-p.amp)*.06;
  var a=q.w*.016*p.amp;
  var b=p.el.querySelector('.bob');
  b.style.transform='translateY('+(-shape*a).toFixed(2)+'px) rotate('+(w*.35*p.amp).toFixed(2)+'deg)';
  var sh=p.el.querySelector('.shadow');sh.style.transform='scale('+(1-.05*shape)+')';sh.style.opacity=(1-.18*shape).toFixed(2);
  p.el.classList.toggle('stall',p.stall>0);
}
var last=0;
function step(dt){
  S.players.forEach(function(p){
    p.tp=Math.min(1,(p.item+p.part)/ITEMS);
    var d=p.tp-p.p;p.p+=d*Math.min(1,dt*1.8);if(Math.abs(d)<1e-4)p.p=p.tp;
    p.moving=Math.max(0,p.moving-dt);
    p.stall=Math.max(0,p.stall-dt);if(!LIVE&&!p.fin&&p.p>=.999&&p.tp>=1){p.fin=true;S.finish.push(p);checkEnd()}
  });
  world();placeStartLine();drawPosts();drawGate();drawCars();updProg();if(document.body.classList.contains('grid'))drawGrid();
}
function resetWatch(){
  S.players.forEach(function(p){p.item=0;p.part=0;p.score=0;p.p=0;p.tp=0;p.fin=false;p.moving=0;p.stall=0;p.nt=undefined});
  S.finish=[];S.endT=null;S.rs=null;renderLB();
}
function loop(ts){var dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(LIVE)liveTick();botTick(dt);step(dt);
  if(WATCH&&S.state==='racing'&&!S.rs&&leaderP()>=.999)S.rs=setTimeout(resetWatch,3500);
  requestAnimationFrame(loop)}

/* ---------- ranking, leaderboard, progress bar, toasts ---------- */
function ranked(){return S.players.slice().sort(function(a,b){if(LIVE){var fa=a.finAt||1e15,fb=b.finAt||1e15;if(fa!==fb)return fa-fb}return(b.item+b.part)-(a.item+a.part)||b.score-a.score||a.slot-b.slot})}
var lastRankKey='',myRank=1,toastT;
function renderLB(){
  var r=ranked(),html='';
  r.forEach(function(p,i){html+='<div class="lbrow'+(p.me?' me':'')+'"><span class="rk">'+(i+1)+'</span><span class="av" style="background-image:url('+AV[p.av-1].face+');background-size:cover;background-position:50% 50%"></span><span class="nm">'+esc(p.name)+'</span><span class="sc">'+Math.round(p.score)+'</span></div>'});
  $('lbrows').innerHTML=html;
  var rk=r.indexOf(ME)+1;
  if(!WATCH&&S.state==='racing'&&myRank&&rk!==myRank){
    if(rk>myRank){var by=r[rk-2];toast('<b>'+esc(by.name)+'</b> passed you!')}
    else{var us=r[rk];if(us)toast('You passed <b>'+esc(us.name)+'</b>!')}
  }
  myRank=rk;
}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function toast(h){var t=$('toast');t.innerHTML=h;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show')},2200)}
function updProg(){
  var dots=$('progdots');
  if(!dots.children.length||dots.children.length!==S.players.length){
    dots.innerHTML='';S.players.forEach(function(p){var i=document.createElement('i');i.style.backgroundImage='url('+AV[p.av-1].face+')';i.style.backgroundSize='cover';if(p.me)i.className='me';dots.appendChild(i)});
  }
  S.players.forEach(function(p,k){dots.children[k].style.left=(p.p*100)+'%'});
  if(ME)$('progfill').style.width=(ME.p*100)+'%';
}
/* One spoken answer was scored (0-100). The car moves right after every score:
   pass mark or better -> advances a full step; a little below -> a part step; a miss -> stalls. */
function attempt(p,sc){
  p.score+=sc;
  if(sc>=PASS){p.item=Math.min(ITEMS,p.item+1);p.part=0;p.moving=1.6;p.stall=0}
  else if(sc>=35){p.part=Math.max(p.part,sc/100*.8);p.moving=1.0;p.stall=0}
  else{p.stall=1.6;p.moving=0}
  renderLB();
}
function addScore(p,n){attempt(p,n)}

/* ---------- lobby / start / countdown / end ---------- */
function renderCenter(){
  if(LIVE){renderCenterLive();return}
  var c=$('center'),big=$('centerBig'),sm=$('centerSmall'),bt=$('centerBtns');
  if(S.state==='lobby'){
    c.style.display='block';
    var n=S.players.length;
    big.textContent=n+' of '+roomSize+' racers have joined';
    sm.textContent=S.host?(n<2?'Share the link. You can start once a friend has joined.':'Ready when you are. Everyone will be told the moment you start.'):'Waiting for the host to start the race…';
    bt.innerHTML='';
    var link=document.createElement('button');link.className='gbtn';link.style.padding='8px 18px';link.style.fontSize='14px';link.textContent='Copy invite link';
    link.onclick=function(){var u=location.origin+location.pathname.replace('race.html','')+'index.html?room='+encodeURIComponent(Q.get('room')||'demo')+'&name='+encodeURIComponent(Q.get('name')||'Challenge')+'&by='+encodeURIComponent(ME.name);try{navigator.clipboard.writeText(u)}catch(e){}link.textContent='Link copied'};
    bt.appendChild(link);
    if(S.host){var go=document.createElement('button');go.className='gbtn';go.style.padding='8px 18px';go.style.fontSize='14px';go.textContent='Start race';go.disabled=n<2;go.onclick=startRace;bt.appendChild(go)}
  }else if(S.state==='finished'){
    c.style.display='block';big.textContent='Race finished';
    var r=ranked();sm.innerHTML=r.map(function(p,i){return(i+1)+'. '+esc(p.name)+' — '+Math.round(p.score)}).join('<br>');
    bt.innerHTML='<button class="gbtn" style="padding:8px 18px;font-size:14px" onclick="location.href=\'index.html\'">Back to challenge</button>';
  }else c.style.display='none';
}
function startRace(){
  if(S.state!=='lobby'||S.players.length<2)return;
  S.state='countdown';renderCenter();
  var cEl=$('count'),n=3;cEl.classList.add('on');
  (function tick(){
    cEl.innerHTML='<span>'+(n>0?n:'GO!')+'</span>';
    if(n<0){cEl.classList.remove('on');S.state='racing';S.t0=Date.now();toast('The race has started!');return}
    n--;setTimeout(tick,n<0?700:900);
  })();
}
function checkEnd(){
  if(WATCH||LIVE)return;
  if(S.finish.length>=S.players.length||(S.finish.length&&!S.endT)){
    if(!S.endT)S.endT=setTimeout(function(){S.state='finished';renderCenter()},S.finish.length>=S.players.length?600:6000);
  }
}
function botTick(dt){
  if(S.state!=='racing')return;
  S.players.forEach(function(p){
    if(!p.bot||p.score>=TARGET)return;
    p.nt=(p.nt===undefined?1+Math.random()*3:p.nt)-dt;
    if(p.nt<=0){p.nt=1.8+Math.random()*3.0;var r=Math.random(),sk=p.skill;var sc=r<.62*sk?(62+Math.random()*38):(r<.85*sk+.1?(38+Math.random()*16):(5+Math.random()*25));attempt(p,sc)}
  });
}

/* ---------- alignment grid ---------- */
function drawGrid(){
  var h='',vp=S.vp;
  for(var k=0;k<=10;k++){var p=k/10,q=posOf(p,0);h+='<div class="gl" style="left:0;right:0;top:'+q.y+'px;height:1px"></div><div class="gt" style="left:4px;top:'+(q.y-11)+'px">depth '+(p*100)+'%  (size '+Math.round(sOf(p)*100)+'%)</div>'}
  for(var i=0;i<roomSize;i++){var a=posOf(0,i),dx=a.x-vp.x,dy=a.y-vp.y,len=Math.sqrt(dx*dx+dy*dy),ang=Math.atan2(dx,-dy)*180/Math.PI;
    h+='<div class="gv" style="left:'+vp.x+'px;top:'+vp.y+'px;height:'+len+'px;transform:rotate('+(180-ang)+'deg)"></div><div class="gt" style="left:'+(a.x-6)+'px;top:'+(a.y+8)+'px">lane '+(i+1)+'</div>'}
  [-1,1].forEach(function(sg){var xx=edgeX(sg,0),a={x:xx,y:G.yN},dx=a.x-vp.x,dy=a.y-vp.y,len=Math.sqrt(dx*dx+dy*dy),ang=Math.atan2(dx,-dy)*180/Math.PI;
    h+='<div class="gv" style="border-left:2px solid rgba(255,60,60,.9);left:'+vp.x+'px;top:'+vp.y+'px;height:'+len+'px;transform:rotate('+(180-ang)+'deg)"></div>'});
  h+='<div class="gx" style="left:'+vp.x+'px;top:'+vp.y+'px"></div><div class="gt" style="left:'+(vp.x+12)+'px;top:'+(vp.y-5)+'px">horizon point '+Math.round(vp.x)+','+Math.round(vp.y)+'</div>';
  h+='<div class="gl" style="top:0;bottom:0;left:'+vp.x+'px;width:1px"></div>';
  gridEl.innerHTML=h;
}
function setGrid(on){document.body.classList.toggle('grid',on);if(on)drawGrid()}


/* ---------- LIVE ROOM (real players) ---------- */
var CODE=Q.get('room'),RM=window.SBRooms,MEUID=null,ROOM=null,DOCS=[],LASTLOC=-1,firstSnap=true,advancing=false,goT=null;
function locCount(l){var C=window.TK_CURRICULUM;if(!C)return 33;var lv=C.levels[l];if(!lv)return 33;var gs=lv.games.slice();if(lv.graduation&&gs.indexOf(lv.graduation)<0)gs.push(lv.graduation);return gs.reduce(function(a,g){return a+g.items.length},0)}
function placeName(l){var C=window.TK_CURRICULUM;return C&&C.levels[l]?C.levels[l].place:'Location '+(l+1)}
function passOf(l){var C=window.TK_CURRICULUM;return C&&C.levels[l]?(C.levels[l].games[0].passMark||55):55}
function voiceOn(){return !!ROOM&&!ROOM.kids&&!DOCS.some(function(d){return d.child})}
function myDoc(){return DOCS.find(function(d){return d.id===MEUID})||null}
window.SBLive={code:CODE,voiceOn:voiceOn,isHost:function(){return S.host},uid:function(){return MEUID},players:function(){return DOCS},room:function(){return ROOM},meDoc:myDoc,advance:function(){advance()}};
function emit(){window.dispatchEvent(new CustomEvent('sblive'))}
function landingUrl(){return 'index.html?room='+encodeURIComponent(CODE)+(RM.LOCAL?'&local=1':'')}
function startLive(){
  roomSize=4;layout();
  $('play').href='play.html?room='+encodeURIComponent(CODE)+(RM.LOCAL?'&local=1':'');
  RM.me().then(function(u){
    if(!u){location.href=landingUrl();return}
    MEUID=u.uid;RM.watchRoom(CODE,onRoom);RM.watchPlayers(CODE,onPlayers);
  });
}
function onRoom(r){
  if(!r){toast('This challenge is no longer available.');setTimeout(function(){location.href='index.html'},1600);return}
  ROOM=r;S.host=r.hostUid===MEUID;$('roomName').textContent=r.name||'Challenge';
  try{localStorage.setItem('sb_my_race',JSON.stringify({room:CODE,name:r.name,host:S.host}))}catch(e){}
  if((r.loc||0)!==LASTLOC)newLoc(r.loc||0);
  liveTick();renderCenter();emit();hostCheck();
}
function newLoc(l){
  LASTLOC=l;S.loc=l;ITEMS=locCount(l);
  S.players.forEach(function(p){p.item=0;p.part=0;p.p=0;p.tp=0;p.fin=false;p.finAt=0;p.moving=0;p.stall=0});
  applyDocs(true);
}
function onPlayers(list){
  DOCS=list.slice().sort(function(a,b){return(a.joinedAt||0)-(b.joinedAt||0)});
  if(firstSnap){firstSnap=false;if(!DOCS.some(function(d){return d.id===MEUID})){location.href=landingUrl();return}}
  applyDocs(false);emit();hostCheck();
}
function applyDocs(silent){
  var ids={};
  DOCS.forEach(function(d,i){
    ids[d.id]=1;var p=S.players.find(function(x){return x.id===d.id});
    if(!p){p=addPlayer({id:d.id,name:d.name,av:d.av||1,me:d.id===MEUID});p.lastT=d.last?d.last.t:0;if(p.me)ME=p}
    p.name=d.name;p.slot=i;
    var pr=(d.loc===S.loc)?(d.prog||0):0;p.item=Math.floor(pr+1e-9);p.part=pr-p.item;p.score=d.tot||0;
    p.finAt=(d.fin&&d.fin[S.loc])||0;p.fin=!!p.finAt;
    if(d.last&&d.last.t!==p.lastT){p.lastT=d.last.t;if(!silent&&S.state==='racing'){var sc=d.last.sc;if(sc>=passOf(S.loc)){p.moving=1.6;p.stall=0}else if(sc>=35){p.moving=1;p.stall=0}else{p.stall=1.6;p.moving=0}}}
  });
  S.players=S.players.filter(function(p){if(ids[p.id])return true;p.el.remove();return false});
  roomSize=Math.max(4,Math.min(8,DOCS.length));layout();
  renderLB();renderCenter();
}
function liveTick(){
  if(!ROOM)return;var now=Date.now(),st=S.state,ns,cEl=$('count');
  ns=ROOM.state==='lobby'?'lobby':ROOM.state==='racing'?(now<(ROOM.startAt||0)?'countdown':'racing'):ROOM.state==='between'?'between':'finished';
  if(ns==='countdown'){var n=Math.ceil(((ROOM.startAt||0)-now)/1000);if(cEl.dataset.n!==String(n)){cEl.dataset.n=String(n);cEl.classList.add('on');cEl.innerHTML='<span>'+n+'</span>'}}
  else if(cEl.classList.contains('on')&&!goT){
    if(ns==='racing'){cEl.dataset.n='go';cEl.innerHTML='<span>GO!</span>';goT=setTimeout(function(){cEl.classList.remove('on');cEl.dataset.n='';goT=null},750)}
    else{cEl.classList.remove('on');cEl.dataset.n=''}
  }
  if(ns!==st){S.state=ns;if(ns==='racing'&&st==='countdown')toast('Go! Press Play Talkletics and say it in French.');renderCenter()}
  var meD=ME&&ME.finAt;$('play').classList.toggle('hide',!(ns==='racing'&&!meD));
}
function hostCheck(){
  if(!S.host||!ROOM||advancing||ROOM.state!=='racing'||Date.now()<(ROOM.startAt||0)||!DOCS.length)return;
  var l=ROOM.loc||0;if(DOCS.every(function(d){return d.fin&&d.fin[l]}))advance();
}
function advance(){
  if(!S.host||advancing||!ROOM||ROOM.state!=='racing')return;advancing=true;var l=ROOM.loc||0;
  RM.setRoom(CODE,{state:'between',until:Date.now()+9000,betweenLoc:l});
  setTimeout(function(){advancing=false;if(l<6)RM.setRoom(CODE,{state:'racing',loc:l+1,startAt:Date.now()+5500});else RM.setRoom(CODE,{state:'finished'})},9000);
}
function finRank(l){ // finishers first (fastest first), then the others by how far they got
  return DOCS.slice().sort(function(a,b){var fa=(a.fin&&a.fin[l])||0,fb=(b.fin&&b.fin[l])||0;if(fa&&fb)return fa-fb;if(fa)return -1;if(fb)return 1;return((b.loc===l?b.prog:0)||0)-((a.loc===l?a.prog:0)||0)});
}
function btn(t,fn,fill){var b=document.createElement('button');b.className='gbtn'+(fill?' fill':'');b.style.padding='8px 18px';b.style.fontSize='14px';b.textContent=t;b.onclick=fn;$('centerBtns').appendChild(b);return b}
function renderCenterLive(){
  var c=$('center'),big=$('centerBig'),sm=$('centerSmall');$('centerBtns').innerHTML='';
  if(!ROOM){c.style.display='none';return}
  var n=DOCS.length;
  if(S.state==='lobby'){
    c.style.display='block';big.textContent=n+' racer'+(n===1?'':'s')+' joined';
    sm.textContent=S.host?(n<2?'Share the invite link. You can start once a friend has joined.':'Ready when you are. Everyone is told the moment you start.'):'Waiting for the host to start the race…';
    var lk=btn('Copy invite link',function(){var u=location.origin+location.pathname.replace('race.html','')+'index.html?room='+encodeURIComponent(CODE);try{navigator.clipboard.writeText(u)}catch(e){}lk.textContent='Link copied'});
    if(S.host){var go=btn('Start race',function(){RM.setRoom(CODE,{state:'racing',loc:0,startAt:Date.now()+4500})},true);go.disabled=n<2}
  }else if(S.state==='racing'||S.state==='countdown'){
    if(ME&&ME.finAt&&S.state==='racing'){
      var left=DOCS.filter(function(d){return !(d.fin&&d.fin[S.loc])}).length;
      c.style.display='block';big.textContent='You finished '+placeName(S.loc)+'! 🏁';
      sm.textContent=left?('Waiting for '+left+' other racer'+(left>1?'s':'')+'. Watch the race and send a jab.'):'Everyone is done!';
      if(S.host&&left)btn('Move on to the next location',function(){advance()},true);
    }else c.style.display='none';
  }else if(S.state==='between'){
    var l=ROOM.betweenLoc!=null?ROOM.betweenLoc:(ROOM.loc||0),rk=finRank(l);
    c.style.display='block';big.textContent=placeName(l)+': results';
    sm.innerHTML=rk.map(function(d,i){var f=d.fin&&d.fin[l];return(i+1)+'. '+esc(d.name)+(f?(i===0?' 🏆':''):' (did not finish)')}).join('<br>')+'<br><br>'+(l<6?'Next: '+esc(placeName(l+1))+'…':'The challenge is complete!');
  }else if(S.state==='finished'){
    var wins={},tot={};for(var q=0;q<7;q++){var w=finRank(q)[0];if(w&&w.fin&&w.fin[q])wins[w.id]=(wins[w.id]||0)+1}
    var rank=DOCS.slice().sort(function(a,b){return(wins[b.id]||0)-(wins[a.id]||0)||(b.tot||0)-(a.tot||0)});
    c.style.display='block';big.textContent='Challenge finished! 🏆';
    sm.innerHTML=rank.map(function(d,i){return(i+1)+'. '+esc(d.name)+' · '+(wins[d.id]||0)+' location win'+((wins[d.id]||0)===1?'':'s')+' · '+Math.round(d.tot||0)+' pts'}).join('<br>');
    btn('Back to challenge',function(){location.href='index.html'},true);
  }else c.style.display='none';
}

/* ---------- wiring ---------- */
$('roomName').textContent=Q.get('name')||'Challenge room';
$('btnGrid').onclick=function(){setGrid(!document.body.classList.contains('grid'))};
$('btnBack').onclick=function(){location.href='index.html'};
$('btnHome').onclick=function(){location.href='/'};
document.addEventListener('keydown',function(e){if(e.key==='g'||e.key==='G')setGrid(!document.body.classList.contains('grid'))});
$('dAdd').onclick=addBot;
$('dRight').onclick=function(){if(S.state==='racing')attempt(ME,82)};
$('dWrong').onclick=function(){if(S.state==='racing')attempt(ME,48)};
$('dMiss').onclick=function(){if(S.state==='racing')attempt(ME,18)};
$('dSkip').onclick=function(){if(S.state==='racing'){var l=ranked()[0];l.item=Math.min(ITEMS,l.item+4);renderLB()}};
if(Q.get('demo')!=='1')document.body.classList.add('nodemo');
window.addEventListener('resize',function(){layout();world();buildPads()});

try{if(Q.get('room'))localStorage.setItem('sb_my_race',JSON.stringify({room:Q.get('room'),name:Q.get('name')||'Challenge',host:S.host}))}catch(e){}
BG.forEach(function(b){b.vp={x:0,y:0}});
layout();if(!LIVE)init();
S.vp={x:BG[0].vp.x,y:BG[0].vp.y};
layout();world();buildPads();
if(LIVE)startLive();
/* test hooks: ?state=racing&lead=0.55  (fills the room with bots and puts the leader at that point) */
var pre=Q.get('state');
if(pre){
  while(S.players.length<(parseInt(Q.get('n')||'6',10)))addBot();
  if(pre==='racing'||pre==='lobby'){}
  if(pre==='racing'){
    S.state='racing';var lead=parseFloat(Q.get('lead')||'.3');
    ranked().forEach(function(p,i){});
    S.players.forEach(function(p,i){var f=lead*(1-i*.07)*(p.me?.9:1);p.item=Math.floor(f*ITEMS);p.part=f*ITEMS-p.item;p.score=Math.round(f*ITEMS*78);p.p=Math.min(1,(p.item+p.part)/ITEMS)});
  }
  renderCenter();renderLB();
}
if(Q.get('grid')==='1')setGrid(true);
renderCenter();renderLB();
window.__sb={S:S,step:step,snap:function(){S.players.forEach(function(p){p.p=Math.min(1,(p.item+p.part)/ITEMS)});step(0)}};
requestAnimationFrame(loop);
})();
