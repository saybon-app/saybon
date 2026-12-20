
import { auth } from "/js/firebase-core.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

(function(){try{if(!window.SayBonActivity){var t=document.createElement("script");t.src="/js/activity-tracker.js?v=1";t.setAttribute("data-type","lesson");document.head.appendChild(t);}}catch(e){}})();
window.lsCurrentUid = null;
onAuthStateChanged(auth, function(user){
  window.lsCurrentUid = user ? user.uid : null;
});
const API_BASE = "https://saybonapp-server.onrender.com";
document.addEventListener("play", function(e){
  if(e.target && (e.target.tagName === "AUDIO" || e.target.tagName === "VIDEO")){
    if(window.pauseAppBgMusicForRecording){ window.pauseAppBgMusicForRecording(); }
  }
}, true);
document.addEventListener("pause", function(e){
  if(e.target && (e.target.tagName === "AUDIO" || e.target.tagName === "VIDEO")){
    if(window.resumeAppBgMusicAfterRecording){ window.resumeAppBgMusicAfterRecording(); }
  }
}, true);
document.addEventListener("ended", function(e){
  if(e.target && (e.target.tagName === "AUDIO" || e.target.tagName === "VIDEO")){
    if(window.resumeAppBgMusicAfterRecording){ window.resumeAppBgMusicAfterRecording(); }
  }
}, true);
const LEVEL = "a0-les-petits";
const LESSON = parseInt((location.pathname.match(/lesson(\d+)\.html/) || [null, "1"])[1]);

var root = document.getElementById("lsRoot");
var allAssets = [];
var currentPart = 1;
var recordedBlob = null;
var mediaRecorder = null;
var recordedChunks = [];
var currentStream = null;
var lsAudioCtx = null;
var lsWaveAnimId = null;/*PSB*/var psScene=null;(function(){var N=LESSON||1,OFF={"a0-tout-public":0,"a0-les-petits":1,"a1":2,"a2":0,"b1":1,"b2":2,"c1":0}[LEVEL]||0;var lv=LEVEL==="a0-les-petits"?"Les Petits":String(LEVEL).split("-")[0].toUpperCase();window.__psMeta={level:lv,lesson:N,title:(LEVEL==="a0-tout-public"&&N===1)?"Les salutations":""};window.__psTitle=function(){try{for(var i=0;i<allAssets.length;i++){var a=allAssets[i],t=a.lessonTitle||a.title||a.topic;if(t)return t;}}catch(e){}return "";};var th=(N-1+OFF)%3,st=(N-1+Math.floor((N-1)/3)+OFF)%3;document.body.classList.add("ps-wait");window.psRender=function(p,b,c){return window.__psUI?window.__psUI(p,b,c):false;};function go(){document.body.classList.remove("ps-wait");}var l=document.createElement("link");l.rel="stylesheet";l.href="/levels/scene-paris/scene-paris.css?v=48";document.head.appendChild(l);var s=document.createElement("script");s.src="/levels/scene-paris/scene-paris.js?v=48";s.onerror=go;s.onload=function(){try{document.body.classList.add("ps-on");psScene=(LEVEL==="a0-les-petits"&&window.PetitsScene)?PetitsScene.mount({lesson:N}):ParisScene.mount({mic:false,overlay:true,theme:th,start:st});window.__psScene=psScene;var u=document.createElement("script");u.src="/levels/scene-paris/scene-ui.js?v=66";u.onerror=go;u.onload=function(){go();if(allAssets.length){renderPart(currentPart,getPartLabel(currentPart));}};document.head.appendChild(u);}catch(e){console.error("scene",e);go();}};if(LEVEL==="a0-les-petits"){var pc=document.createElement("link");pc.rel="stylesheet";pc.href="/levels/scene-petits/scene-petits.css?v=3";document.head.appendChild(pc);var pj=document.createElement("script");pj.src="/levels/scene-petits/scene-petits.js?v=4";pj.onload=pj.onerror=function(){document.head.appendChild(s);};document.head.appendChild(pj);}else{document.head.appendChild(s);}setTimeout(go,6000);})();window.__psLevel=LEVEL;window.__psMax=function(){try{return getMaxPart();}catch(e){return 0;}};window.psHook=function(){};/*PSE*/

function render(html){ root.innerHTML = html; }

var lsTeacherAudioCounter = 0;
document.addEventListener("play", function(e){
  if(e.target && e.target.classList && e.target.classList.contains("ls-teacher-audio-el")){
    var wrapper = e.target.previousElementSibling;
    if(wrapper){
      var img = wrapper.querySelector(".ls-teacher-audio-img");
      var overlay = wrapper.querySelector(".ls-teacher-tap-overlay");
      if(img){ img.classList.add("ls-teacher-bouncing"); }
      if(overlay){ overlay.classList.add("ls-teacher-tap-hidden"); }
    }
  }
}, true);
document.addEventListener("click", function(e){
  if(e.target && e.target.classList && e.target.classList.contains("ls-teacher-tap-overlay")){
    var wrapper = e.target.parentElement;
    var audioEl = wrapper ? wrapper.nextElementSibling : null;
    if(audioEl && audioEl.classList.contains("ls-teacher-audio-el")){
      audioEl.play().catch(function(err){ console.error("TEACHER AUDIO TAP PLAY FAILED:", err); });
    }
  }
});
document.addEventListener("pause", function(e){
  if(e.target && e.target.classList && e.target.classList.contains("ls-teacher-audio-el")){
    var wrapper = e.target.previousElementSibling;
    if(wrapper){
      var img = wrapper.querySelector(".ls-teacher-audio-img");
      if(img){ img.classList.remove("ls-teacher-bouncing"); }
    }
  }
}, true);
document.addEventListener("ended", function(e){
  if(e.target && e.target.classList && e.target.classList.contains("ls-teacher-audio-el")){
    var wrapper = e.target.previousElementSibling;
    if(wrapper){
      var img = wrapper.querySelector(".ls-teacher-audio-img");
      if(img){ img.classList.remove("ls-teacher-bouncing"); }
    }
  }
}, true);
var lsPendingTeacherAudioSetups = [];
function injectTeacherAudioStyles(){
  if(document.getElementById("lsTeacherAudioStyles")) return;
  var style = document.createElement("style");
  style.id = "lsTeacherAudioStyles";
  style.textContent = ".ls-teacher-audio-img{ max-width: 260px; display: block; margin: 0 auto; border-radius: 16px; } .ls-teacher-tap-overlay{ position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(20,16,10,.4); border-radius: 16px; cursor: pointer; color: #fff; font-weight: 700; font-size: .9rem; text-align: center; padding: 20px; opacity: 1; transition: opacity .3s ease; } .ls-teacher-tap-overlay.ls-teacher-tap-hidden{ opacity: 0; pointer-events: none; } .ls-teacher-audio-img.ls-teacher-bouncing{ animation: lsTeacherBounce 2.4s cubic-bezier(.45,0,.55,1) infinite; filter: drop-shadow(0 0 26px rgba(255,215,106,.9)) drop-shadow(0 12px 20px rgba(0,0,0,.4)); } @keyframes lsTeacherBounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }";
  document.head.appendChild(style);
}
async function setupTeacherAudioAnimation(imgId, audioId, btnId){
  injectTeacherAudioStyles();
  var img = document.getElementById(imgId);
  var audioEl = document.getElementById(audioId);
  var playBtn = btnId ? document.getElementById(btnId) : null;
  if(!img || !audioEl) return;
  img.style.opacity = "0";
  img.style.transition = "opacity .5s ease-in";
  if(img.complete){
    img.style.opacity = "1";
  } else {
    img.addEventListener("load", function(){ img.style.opacity = "1"; });
  }
  function showPlayButton(){
    if(playBtn){ playBtn.style.display = "inline-block"; }
  }
  if(playBtn){
    playBtn.addEventListener("click", function(){
      audioEl.play().then(function(){
        playBtn.style.display = "none";
      }).catch(function(err){
        console.error("TEACHER AUDIO MANUAL PLAY FAILED:", err);
      });
    });
  }
  try{
    var audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === "suspended"){
      await audioCtx.resume();
    }
    var source = audioCtx.createMediaElementSource(audioEl);
    var analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    try{
      await audioEl.play();
      setTimeout(function(){
        if(audioEl.paused){ showPlayButton(); }
      }, 400);
    }catch(playErr){
      console.error("TEACHER AUDIO PLAY BLOCKED:", playErr);
      showPlayButton();
    }
    var dataArray = new Uint8Array(analyser.frequencyBinCount);
    function animate(){
      if(!img.isConnected || !audioEl.isConnected){ return; }
      if(audioEl.paused || audioEl.ended){
        img.style.transform = "scale(1)";
        img.style.filter = "none";
        return;
      }
      analyser.getByteFrequencyData(dataArray);
      var avg = dataArray.reduce(function(a,b){ return a+b; }, 0) / dataArray.length;
      var intensity = Math.min(avg / 80, 1);
      var scale = 1 + (intensity * 0.06);
      var bounce = intensity * 8;
      var glow = 10 + (intensity * 30);
      img.style.transform = "scale(" + scale.toFixed(3) + ") translateY(-" + bounce.toFixed(2) + "px)";
      img.style.filter = "drop-shadow(0 0 " + glow.toFixed(0) + "px rgba(212,175,106," + (0.3 + intensity * 0.5).toFixed(2) + "))";
      requestAnimationFrame(animate);
    }
    audioEl.addEventListener("play", function(){ requestAnimationFrame(animate); });
    audioEl.addEventListener("playing", function(){ requestAnimationFrame(animate); });
    animate();
  }catch(err){
    console.error("TEACHER AUDIO ANIMATION ERROR:", err);
  }
}
function renderBlock(block){
  var sizeClass = block.size ? "ls-size-" + block.size : "ls-size-large";
  if(block.type === "text") return '<div class="ls-block ls-block-text">' + block.content + '</div>';
  if(block.type === "image") return '<div class="ls-block ' + sizeClass + '"><img src="' + block.url + '"></div>';
  if(block.type === "audio") return '<div class="ls-block"><audio controls controlsList="nodownload" oncontextmenu="return false;" src="' + block.url + '"></audio></div>';
  if(block.type === "video") return '<div class="ls-block ' + sizeClass + '"><video controls controlsList="nodownload" oncontextmenu="return false;" src="' + block.url + '"></video></div>';
  if(block.type === "teacher-audio"){
    injectTeacherAudioStyles();
    return '<div class="ls-block" style="text-align:center;">' +
      '<div style="position:relative;display:inline-block;min-width:220px;min-height:280px;">' +
      '<img class="ls-teacher-audio-img" src="' + block.imageUrl + '">' +
      '<div class="ls-teacher-tap-overlay ls-teacher-tap-hidden">Tap to hear the teacher</div>' +
      '</div>' +
      '<audio class="ls-teacher-audio-el" controlsList="nodownload" oncontextmenu="return false;" style="display:none;" autoplay src="' + block.url + '"></audio>' +
      '</div>';
  }
  return "";
}

function getPartAssets(partNum){
  return allAssets.filter(function(a){ return a.part === partNum; });
}
function getMaxPart(){ var max = 1; allAssets.forEach(function(a){ if(a.part > max) max = a.part; }); return max; }
function getPartLabel(partNum){ var match = allAssets.find(function(a){ return a.part === partNum; }); return (match && match.partTitle) ? ("Part " + partNum + " - " + match.partTitle) : ("Part " + partNum); }
function getPartTransitionMode(partNum){ var match = allAssets.find(function(a){ return a.part === partNum; }); return (match && match.transitionMode) ? match.transitionMode : "button"; }
window.lsGoToPart1 = function(){ recordedBlob = null; currentPart = 1; renderPart(1, getPartLabel(1)); };

function renderPart(partNum, label){if(window.psRender&&window.psRender(partNum,getPartAssets(partNum),{root:root,api:API_BASE})){return;}
  var blocks = getPartAssets(partNum);
  var promptBlock = blocks.find(function(b){ return b.recordPrompt; });
  var needsRecording = !!promptBlock;
  var transitionMode = getPartTransitionMode(partNum);

  var blocksHtml = blocks.map(renderBlock).join("");

  var recordSection = "";
  if(needsRecording){
    var promptText = promptBlock ? promptBlock.recordPrompt : "Record your answer";
    recordSection =
      '<div class="ls-prompt-bubble">' + promptText + '</div>' +
      '<canvas id="lsWaveCanvas" class="ls-wave-canvas" width="280" height="56" style="display:none;"></canvas>' +
      '<div class="ls-record-row">' +
      '<button class="ls-record-btn" id="lsRecordBtn">● Record</button>' +
      '<span class="ls-record-status" id="lsRecordStatus">' + (recordedBlob ? "Recorded" : "Not recorded yet") + '</span>' +
      '</div>' +
      '<div class="ls-playback-row" id="lsPlaybackRow" style="display:none;">' +
      '<button class="ls-btn ls-btn-secondary" id="lsPlayBtn">&#9658; Play My Recording</button>' +
      '<button class="ls-btn ls-btn-secondary" id="lsRerecordBtn">&#8635; Re-record</button>' +
      '</div>' +
      '<audio id="lsPlaybackAudio" controlsList="nodownload" style="display:none;"></audio>' +
      '<div id="lsScoreDisplay"></div>' +
      '<div class="ls-btn-row"><button class="ls-btn ls-btn-primary" id="lsSubmitBtn" disabled>Submit</button></div>';
  }

  var continueBtn = (needsRecording || transitionMode === "auto") ? "" :
    '<div class="ls-btn-row"><button class="ls-btn ls-btn-primary" onclick="window.lsGoNext()">Continue</button></div>';

  var back1Btn = partNum > 1 ?
    '<div style="text-align:center;margin-top:10px;"><button class="ls-btn ls-btn-secondary" onclick="window.lsGoToPart1()">&#8634; Back to Part 1</button></div>' : '';

  render(
    '<p class="ls-part-label">' + label + '</p>' +
    '<div class="ls-card">' + blocksHtml + recordSection + '</div>' +
    continueBtn + back1Btn
  );

  root.querySelectorAll(".ls-teacher-audio-el").forEach(function(audioEl){
    setTimeout(function(){
      if(audioEl.paused){
        var wrapper = audioEl.previousElementSibling;
        var overlay = wrapper ? wrapper.querySelector(".ls-teacher-tap-overlay") : null;
        if(overlay){ overlay.classList.remove("ls-teacher-tap-hidden"); }
      }
    }, 500);
  });

  if(!needsRecording && transitionMode === "auto"){
    var autoMedia = root.querySelector("video, audio");
    if(autoMedia){
      autoMedia.addEventListener("ended", function(){ window.lsGoNext(); });
    } else {
      setTimeout(function(){ window.lsGoNext(); }, 2500);
    }
  }

  if(needsRecording){
    document.getElementById("lsRecordBtn").addEventListener("click", toggleRecording);
    document.getElementById("lsPlayBtn").addEventListener("click", playRecording);
    document.getElementById("lsRerecordBtn").addEventListener("click", reRecord);
    var expectedText = promptBlock ? promptBlock.expectedText : "";
    document.getElementById("lsSubmitBtn").addEventListener("click", function(){ submitRecording(expectedText, partNum); });
  }
}

function startWave(streamOrElement, isElement){
  var canvas = document.getElementById("lsWaveCanvas");
  var ctx = canvas.getContext("2d");
  canvas.style.display = "block";
  if(!lsAudioCtx){
    lsAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  var analyser = lsAudioCtx.createAnalyser();
  analyser.fftSize = 64;

  if(isElement){
    if(!streamOrElement._lsWaveSource){
      streamOrElement._lsWaveSource = lsAudioCtx.createMediaElementSource(streamOrElement);
      streamOrElement._lsWaveSource.connect(lsAudioCtx.destination);
    }
    streamOrElement._lsWaveSource.connect(analyser);
  } else {
    var source = lsAudioCtx.createMediaStreamSource(streamOrElement);
    source.connect(analyser);
  }

  var bufferLength = analyser.frequencyBinCount;
  var dataArray = new Uint8Array(bufferLength);

  function draw(){
    lsWaveAnimId = requestAnimationFrame(draw);
    analyser.getByteFrequencyData(dataArray);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var barWidth = (canvas.width / bufferLength) * 1.8;
    var x = 0;
    for(var i = 0; i < bufferLength; i++){
      var barHeight = (dataArray[i] / 255) * canvas.height;
      ctx.fillStyle = "#ffd93d";
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
      x += barWidth + 2;
    }
  }
  draw();
}

function stopWave(){
  if(lsWaveAnimId){
    cancelAnimationFrame(lsWaveAnimId);
    lsWaveAnimId = null;
  }
  var canvas = document.getElementById("lsWaveCanvas");
  if(canvas){
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = "none";
  }
}

function toggleRecording(){
  var btn = document.getElementById("lsRecordBtn");
  var status = document.getElementById("lsRecordStatus");

  if(!mediaRecorder || mediaRecorder.state === "inactive"){
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream){
      currentStream = stream;
      recordedChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = function(e){ recordedChunks.push(e.data); };
      mediaRecorder.onstop = function(){ if(window.resumeAppBgMusicAfterRecording){ window.resumeAppBgMusicAfterRecording(); }
        recordedBlob = new Blob(recordedChunks, { type: "audio/webm" });
        stopWave();
        document.getElementById("lsRecordBtn").style.display = "none";
        document.getElementById("lsPlaybackRow").style.display = "flex";
        document.getElementById("lsSubmitBtn").disabled = false;
        currentStream.getTracks().forEach(function(t){ t.stop(); });
      };
      if(window.pauseAppBgMusicForRecording){ window.pauseAppBgMusicForRecording(); } mediaRecorder.start();
      startWave(stream, false);
      btn.textContent = "■ Stop";
      btn.classList.add("ls-recording");
      status.textContent = "Recording...";
    }).catch(function(err){
      status.textContent = "Microphone access denied";
      console.error(err);
    });
  } else {
    mediaRecorder.stop();
  }
}

function playRecording(){
  var playBtn = document.getElementById("lsPlayBtn");
  var audioEl = document.getElementById("lsPlaybackAudio");
  var originalLabel = playBtn.innerHTML;
  playBtn.innerHTML = '<span class="ls-loading-pulse"></span>Loading...';
  playBtn.disabled = true;

  audioEl.src = URL.createObjectURL(recordedBlob);

  var onReady = function(){
    playBtn.innerHTML = originalLabel;
    playBtn.disabled = false;
    startWave(audioEl, true);
    audioEl.currentTime = 0;
    audioEl.play();
  };

  audioEl.addEventListener("canplay", onReady, { once: true });
  audioEl.addEventListener("ended", stopWave, { once: true });
}

function reRecord(){
  recordedBlob = null;
  document.getElementById("lsPlaybackRow").style.display = "none";
  var btn = document.getElementById("lsRecordBtn");
  btn.style.display = "inline-block";
  btn.textContent = "● Record";
  btn.classList.remove("ls-recording");
  document.getElementById("lsRecordStatus").textContent = "Not recorded yet";
  document.getElementById("lsSubmitBtn").disabled = true;
  document.getElementById("lsScoreDisplay").innerHTML = "";
}

function submitRecording(expectedText, partNum){
  var scoreDisplay = document.getElementById("lsScoreDisplay");
  scoreDisplay.innerHTML = '<p style="text-align:center;color:rgba(255,255,255,.7);">Scoring...</p>';

  fetch(API_BASE + "/api/assessPronunciation?referenceText=" + encodeURIComponent(expectedText || ""), {
    method: "POST",
    body: recordedBlob
  }).then(function(res){ return res.json(); }).then(function(data){
    var score = data.finalScore ?? data.score ?? data.AccuracyScore ?? data.accuracyScore ?? 0;
    score = Math.round(score);
    scoreDisplay.innerHTML =
      '<div class="ls-score">' + score + '%</div>' +
      '<div class="ls-btn-row">' +
      '<button class="ls-btn ls-btn-secondary" onclick="window.lsRetryRecording()">Try Again</button>' +
      '<button class="ls-btn ls-btn-primary" onclick="window.lsGoNext()">Continue</button>' +
      '</div>';
  }).catch(function(err){
    console.error(err);
    scoreDisplay.innerHTML = '<p style="text-align:center;color:#ff8a8a;">Could not score - please try again.</p>' +
      '<div class="ls-btn-row"><button class="ls-btn ls-btn-secondary" onclick="window.lsRetryRecording()">Try Again</button></div>';
  });
}

window.lsRetryRecording = function(){
  recordedBlob = null;
  renderPart(currentPart, getPartLabel(currentPart));
};

window.__sbKidsEnd=function(){
  try{
    if(LEVEL!=="a0-les-petits"||!window.__kdrExpected)return;
    var exp=window.__kdrExpected(LESSON)||0,sc={};
    try{sc=JSON.parse(localStorage.getItem("psK:"+LESSON)||"{}")||{};}catch(e){}
    var mem=window.__kScores||{};Object.keys(mem).forEach(function(k){sc[k]=mem[k];});
    var keys=Object.keys(sc);if(!exp||!keys.length)return;
    var pts={0:0,1:50,2:75,3:100},tot=0;keys.forEach(function(k){tot+=pts[sc[k]]||0;});
    var pct=Math.round(tot/Math.max(exp,keys.length));
    try{localStorage.removeItem("psK:"+LESSON);}catch(e){}
    var next=LESSON<25?"lesson"+(LESSON+1)+".html":"";
    var go=function(){var show=function(p){if(window.SBCelebrate)window.SBCelebrate.show({pct:p,lesson:LESSON,next:next});};if(LESSON===1){var runSc=function(){window.SBScenario.run("lp01-s1",function(r){show(r?r.pct:pct);});};if(window.SBScenario){runSc();}else{var q=document.createElement("script");q.src="/levels/scene-petits/scenario.js?v=4";q.onload=runSc;q.onerror=function(){show(pct);};document.head.appendChild(q);}}else{show(pct);}};
    if(window.SBCelebrate){go();}else{var s=document.createElement("script");s.src="/levels/scene-petits/celebrate.js?v=2";s.onload=go;document.head.appendChild(s);}
  }catch(e){console.error("celebration",e);}
};
window.lsGoNext = function(){
  recordedBlob = null;
  var nextPart = currentPart + 1;
  if(getPartAssets(nextPart).length > 0){
    currentPart = nextPart;
    renderPart(nextPart, getPartLabel(nextPart));
  }
  else {
    markLessonComplete();
    render('<div class="ls-card" style="text-align:center;padding:34px 22px 28px;"><div style="font-size:2.4rem;letter-spacing:.22em;color:#ffd24a;text-shadow:0 0 18px rgba(255,200,60,.55);margin-bottom:10px;">&#9733;&#9733;&#9733;</div><p class="ls-part-label" style="letter-spacing:.16em;">LESSON COMPLETE</p><p style="color:#fff;font:700 1.9rem Poppins,system-ui,sans-serif;margin:6px 0 4px;">Bravo !</p><p style="color:rgba(255,255,255,.86);font:500 1rem Poppins,system-ui,sans-serif;margin:0 0 22px;">You did it!</p><button class="ls-btn ls-btn-primary" id="lsBackBtn" style="display:block;width:100%;max-width:300px;margin:10px auto 0;padding:14px 20px;border-radius:999px;font:600 1rem Poppins,system-ui,sans-serif;cursor:pointer;border:0;background:linear-gradient(135deg,#ffd68c,#f0a94a);color:#2b1a05;box-shadow:0 8px 24px rgba(240,169,74,.35);">Back to lessons</button><button class="ls-btn" id="lsRedoBtn" style="display:block;width:100%;max-width:300px;margin:10px auto 0;padding:14px 20px;border-radius:999px;font:600 1rem Poppins,system-ui,sans-serif;cursor:pointer;border:1.5px solid rgba(255,214,140,.7);background:transparent;color:#ffd68c;">Redo lesson</button></div>');setTimeout(function(){var b=document.getElementById('lsBackBtn'),r=document.getElementById('lsRedoBtn');if(b)b.onclick=function(){location.href='./';};if(r)r.onclick=function(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('psL1:')===0||k.indexOf('psResume:')===0)localStorage.removeItem(k);});}catch(e){}location.reload();};},0); window.__sbKidsEnd();
  }
};

function markLessonComplete(){
  try{ if(window.SayBonActivity) window.SayBonActivity.complete("lesson_complete"); }catch(e){}
  var uid = window.lsCurrentUid;
  if(!uid) return;
  fetch(API_BASE + "/api/levelProgressComplete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ uid: uid, level: LEVEL, lesson: LESSON })
  }).catch(function(err){ console.error("Could not save progress:", err); });
}

fetch(API_BASE + "/api/levelAssets?level=" + LEVEL + "&lesson=" + LESSON)
  .then(function(res){ return res.json(); })
  .then(function(assets){
    allAssets = assets || [];/*L1INTRO*/if(LEVEL==="a0-les-petits"&&LESSON===1){allAssets=allAssets.map(function(a){return(String(a.part)==="1"&&a.type==="text")?Object.assign({},a,{content:'<div style="text-align:center;"><div style="font-size:46px;line-height:1;">\uD83D\uDC4B</div><p style="font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;opacity:.7;margin:6px 0;">Teacher intro</p><p style="font-size:.95rem;line-height:1.45;text-align:left;margin:6px 0;"><b>Coucou, mon petit !</b> Are you ready for some French fun?</p><p style="font-size:.95rem;line-height:1.45;text-align:left;margin:6px 0;">Today, we\'re learning three ways to greet people and say goodbye in French: <b>Bonjour</b>, <b>Salut</b> and <b>Au revoir</b>!</p><p style="font-size:.95rem;line-height:1.45;text-align:left;margin:6px 0;">Here\'s how it works: I\'ll say a little question and its answer. Listen carefully, then say both after me. We\'ll practise together, one pair at a time.</p><p style="font-size:.95rem;line-height:1.45;text-align:left;margin:6px 0;">We\'ll do this for all three expressions. And when we\'re done, it\'ll be your turn to step into a little French world, where you\'ll meet people and have your own conversation using everything you\'ve just learned!</p><p style="font-size:.95rem;line-height:1.45;text-align:left;margin:6px 0;">Are you ready? <b>On y va !</b> \uD83C\uDDEB\uD83C\uDDF7</p></div>'}):a;});}if(LEVEL==="a0-les-petits"&&allAssets.length===0&&[2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,20,21,22,23,24].indexOf(LESSON)>-1){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});}/*LPALL*/if(LEVEL==="a0-les-petits"&&allAssets.length===0&&[2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,20,21,22,23,24].indexOf(LESSON)>-1){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});}/*LPALL*/if(LEVEL==="a0-les-petits"&&allAssets.length===0&&[2,3,4,5,6,7,8,9,10,11,12].indexOf(LESSON)>-1){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});}/*LPALL*/if(LEVEL==="a0-les-petits"&&allAssets.length===0&&[2,3,4,5,6,7,8,9,10,11,12].indexOf(LESSON)>-1){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});}/*LPALL*/if(LEVEL==="a0-les-petits"&&allAssets.length===0&&[2,3,4,5,6,7,8,9,10,11,12].indexOf(LESSON)>-1){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});}/*LPALL*/if(LEVEL==="a0-les-petits"&&allAssets.length===0&&[2,3,4,5,6,7,8,9,10,11,12].indexOf(LESSON)>-1){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});}/*LPALL*/
    if(allAssets.length === 0){
      render('<div class="ls-card" style="text-align:center;"><p style="color:#fff;">This lesson\'s content hasn\'t been added yet.</p></div>');
      return;
    }
    renderPart(1, getPartLabel(1));
  })
  .catch(function(err){
    console.error(err);
    render('<div class="ls-card" style="text-align:center;"><p style="color:#ff8a8a;">Could not load this lesson.</p></div>');
  });
































;(function(){try{if(!window.__sbXLoad){window.__sbXLoad=1;window.__sbCueVoice='mira';['lesson-cue.js'].forEach(function(n){var s=document.createElement('script');s.src='/levels/'+n+'?v=1';document.head.appendChild(s);});}}catch(e){}})();
try{import("/js/admin-reset.js?v=2");}catch(e){}
