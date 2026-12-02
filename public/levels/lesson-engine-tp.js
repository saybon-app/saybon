window.lsCurrentUid = null;
/* loaded on the side so the lesson request below is not held up by Firebase */
import("/js/firebase-core.js").then(function(m){
  m.onAuthStateChanged(m.auth, function(user){ window.lsCurrentUid = user ? user.uid : null; });
}).catch(function(){});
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

var pathParts = location.pathname.split("/").filter(Boolean);
var LEVEL;
if(window.__LS_LEVEL){ LEVEL = window.__LS_LEVEL; }
else if(pathParts.indexOf("tout-public") !== -1){ LEVEL = "a0-tout-public"; }
else { LEVEL = pathParts[1].toLowerCase(); }
const LESSON = window.__LS_LESSON ? parseInt(window.__LS_LESSON) : parseInt((location.pathname.match(/lesson(\d+)\.html/) || [null, "1"])[1]);

var root = document.getElementById("lsRoot");
var allAssets = [];
var currentPart = 1;
var recordedBlob = null;
var mediaRecorder = null;
var recordedChunks = [];
var currentStream = null;
var lsAudioCtx = null;
var lsWaveAnimId = null;/*PSB*/var psScene=null;(function(){var N=LESSON||1,OFF={"a0-tout-public":0,"a0-les-petits":1,"a1":2,"a2":0,"b1":1,"b2":2,"c1":0}[LEVEL]||0;var lv=LEVEL==="a0-les-petits"?"Les Petits":String(LEVEL).split("-")[0].toUpperCase();window.__psLevel=LEVEL;window.__psMeta={level:lv,lesson:N,displayLesson:window.__LS_DISPLAY_LESSON||N,title:(LEVEL==="a0-tout-public"&&N===1)?"Les salutations":(LEVEL==="a0-tout-public"&&N===2)?"Je m'appelle":(LEVEL==="a0-tout-public"&&N===3)?"Comment ça va ?":""};window.__psTitle=function(){try{for(var i=0;i<allAssets.length;i++){var a=allAssets[i],t=a.lessonTitle||a.title||a.topic;if(t)return t;}}catch(e){}return "";};var th=(N-1+OFF)%3,st=(Math.floor(Math.random()*3)/*rnd*/);document.body.classList.add("ps-wait");window.__PS_UI_READY=false;window.psRender=function(p,b,c){if(window.__PRO_L1&&!window.__PS_UI_READY)return true;return window.__psUI?window.__psUI(p,b,c):false;};function go(){document.body.classList.remove("ps-wait");}function boot(){var l=document.createElement("link");l.rel="stylesheet";l.href="/levels/scene-paris/scene-paris.css?v=26";document.head.appendChild(l);var s=document.createElement("script");s.src="/levels/scene-paris/scene-paris.js?v=27";s.onerror=function(){go();if(window.__PRO_L1)renderProPlayerError("The Professional lesson scene could not be loaded. Please reload this lesson.");};s.onload=function(){try{document.body.classList.add("ps-on");psScene=ParisScene.mount({mic:false,overlay:true,theme:th,start:st});window.__psScene=psScene;var u=document.createElement("script");u.src="/levels/scene-paris/scene-ui.js?v=sf7";u.onerror=function(){window.__PS_UI_READY=true;go();if(window.__PRO_L1)renderProPlayerError("The Professional lesson player could not be loaded. Please reload this lesson.");};u.onload=function(){window.__PS_UI_READY=true;go();if(window.__PRO_L1&&!allAssets.length)allAssets=[{part:1,type:"text",content:" "}];if(allAssets.length){renderPart(currentPart,getPartLabel(currentPart));}};document.head.appendChild(u);}catch(e){console.error("scene",e);go();if(window.__PRO_L1)renderProPlayerError("The Professional lesson scene could not be started. Please reload this lesson.");}};document.head.appendChild(s);setTimeout(go,6000);}var REV=false;if(REV){var rs=document.createElement("script");rs.src="/levels/scene-paris/scene-revision.js?v=18";rs.onerror=boot;rs.onload=function(){try{SayBonRevision.start({level:"A0",onDone:boot});}catch(e){console.error("rev",e);boot();}};document.head.appendChild(rs);}else{boot();}})();window.psHook=function(){};/*PSE*/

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

function renderProPlayerError(message){root.innerHTML="<div class=\"ls-card\" style=\"text-align:center;padding:28px 22px;\"><p style=\"color:#fff;margin-bottom:16px;\">"+message+"</p><button type=\"button\" id=\"proPlayerReload\" style=\"padding:12px 22px;border-radius:999px;border:0;cursor:pointer;\">Reload lesson</button></div>";var b=document.getElementById("proPlayerReload");if(b)b.onclick=function(){location.reload();};}
function renderPart(partNum, label){if(window.psRender&&window.psRender(partNum,getPartAssets(partNum),{root:root,api:API_BASE})){return;}if(window.__PRO_L1){renderProPlayerError("The Professional lesson player is not ready. Please reload this lesson.");return;}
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
      ctx.fillStyle = "#d4af6a";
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

window.lsGoNext = function(){
  recordedBlob = null;
  var nextPart = currentPart + 1;
  if(getPartAssets(nextPart).length > 0){
    currentPart = nextPart;
    renderPart(nextPart, getPartLabel(nextPart));
  }
  else {
    try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('psResume:')===0)localStorage.removeItem(k);});}catch(e){}markLessonComplete();
    render(
      '<div class="ls-card" style="text-align:center;padding:36px 22px;">' +
      '<div style="width:76px;height:76px;margin:0 auto 18px;border-radius:50%;border:2px solid #ffd68c;display:flex;align-items:center;justify-content:center;font-size:2.2rem;color:#ffd68c;box-shadow:0 0 0 8px rgba(255,214,140,.12);">\u2713</div>' +
      '<p class="ls-part-label" style="letter-spacing:.14em;">LESSON COMPLETE</p>' +
      '<p style="color:#fff;font:600 1.7rem Cormorant Garamond,Georgia,serif;margin:6px 0 24px;">Bravo ! Well done.</p>' +
      '<button class="ls-btn ls-btn-primary" id="lsBackBtn" style="display:block;width:100%;max-width:300px;margin:10px auto 0;padding:14px 20px;border-radius:999px;font:600 1rem Poppins,system-ui,sans-serif;cursor:pointer;border:0;background:linear-gradient(135deg,#ffd68c,#f0a94a);color:#2b1a05;box-shadow:0 8px 24px rgba(240,169,74,.35);">Back to lessons</button>' +
      '<button class="ls-btn" id="lsRedoBtn" style="display:block;width:100%;max-width:300px;margin:10px auto 0;padding:14px 20px;border-radius:999px;font:600 1rem Poppins,system-ui,sans-serif;cursor:pointer;border:1.5px solid rgba(255,214,140,.7);background:transparent;color:#ffd68c;">Redo lesson</button>' +
      '</div>'
    );
    setTimeout(function(){var b=document.getElementById('lsBackBtn'),r=document.getElementById('lsRedoBtn');if(b)b.onclick=function(){location.href='./';};if(r)r.onclick=function(){try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('psL1:')===0||k.indexOf('psResume:')===0)localStorage.removeItem(k);});}catch(e){}location.reload();};},0);
  }
};

function markLessonComplete(){
  var uid = window.lsCurrentUid;
  if(!uid) return;
  fetch(API_BASE + "/api/levelProgressComplete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ uid: uid, level: LEVEL, lesson: LESSON })
  }).catch(function(err){ console.error("Could not save progress:", err); });
}

function sbLoadAssets(){
  var K = "sb_la_" + LEVEL + "_" + LESSON, cached = null;
  try{ cached = JSON.parse(localStorage.getItem(K) || "null"); }catch(e){}
  var net = fetch(API_BASE + "/api/levelAssets?level=" + LEVEL + "&lesson=" + LESSON)
    .then(function(res){ return res.json(); })
    .then(function(a){ try{ if(Array.isArray(a) && a.length){ localStorage.setItem(K, JSON.stringify(a)); } }catch(e){} return a; });
  if(cached && cached.length){ net.catch(function(){}); return Promise.resolve(cached); }   /* saved copy now, refreshed for next time */
  return net;
}
sbLoadAssets()
  .then(function(assets){
    allAssets = assets || [];if(window.__PRO_L1&&!allAssets.length){allAssets=[{part:1,type:"text",content:" "}];}if(LEVEL==="a0-les-petits"&&LESSON>=2&&LESSON<=12){allAssets=[1,2,3,4,5].map(function(p){return {part:p,type:"text",content:" "};});} /*UL*/ if(allAssets.length === 0 && LESSON <= 25 && /^(a1|a2|b1|b2|c1|c2)$/.test(LEVEL)){ allAssets = [{part:1,type:"text",content:" "}]; }
    if(allAssets.length === 0 && (LESSON === 1 || LESSON === 2) && /^(a1|a2|b1|b2|c1|c2)$/.test(LEVEL)){ allAssets = [{part:1,type:"text",content:" "},{part:2,type:"text",content:" "}]; }
    if(allAssets.length === 0){
      render('<div class="ls-card" style="text-align:center;"><p style="color:#fff;">This lesson\'s content hasn\'t been added yet.</p></div>');
      return;
    }
    renderPart(1, getPartLabel(1));
  })
  .catch(function(err){
    console.error(err);
    if(window.__PRO_L1){allAssets=[{part:1,type:"text",content:" "}];renderPart(1,getPartLabel(1));return;}
    render('<div class="ls-card" style="text-align:center;"><p style="color:#ff8a8a;">Could not load this lesson.</p></div>');
  });





































