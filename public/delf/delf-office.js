/* DELF pages: a different office / building picture (same family as the level backgrounds) behind each page, panning slowly under a dark neutral overlay. */
(function(){
  var P="/assets/levels/bg/bg-";
  var M={
    "/delf/":"b1","/delf/index.html":"b1",
    "/delf/dashboard.html":"o1",
    "/delf/payment.html":"o2",
    "/delf/payment-success.html":"b2",
    "/delf/placement.html":"o3",
    "/delf/journey.html":"o4",
    "/delf/lesson.html":"o5",
    "/delf/mocks.html":"b3",
    "/delf/mock.html":"o6",
    "/delf/tout-public/":"o4","/delf/tout-public/index.html":"o4",
    "/delf/les-petits/":"o2","/delf/les-petits/index.html":"o2",
    "/delf/les-petits/junior/":"o3","/delf/les-petits/junior/index.html":"o3",
    "/delf/les-petits/prim/":"o6","/delf/les-petits/prim/index.html":"o6"
  };
  var e=M[location.pathname]; if(!e) return;
  var src=P+e+".webp";
  /* Prim and Junior (and their pages) get the children's paintings; everything else keeps the office pictures. */
  var q=new URLSearchParams(location.search),lv=(q.get("l")||(q.get("id")||"").split("-")[0]||"").toLowerCase(),ln=parseInt((q.get("id")||"").split("-")[2],10)||1;
  var kid=/^\/delf\/les-petits\//.test(location.pathname)||/^(pa11|pa1|pa2|ja1|ja2|jb1|jb2)$/.test(lv);
  if(kid){var SEQ=[7,5,8,3,4,2,9,1,6];var off=({pa11:0,pa1:2,pa2:4,ja1:1,ja2:3,jb1:5,jb2:7})[lv]||0;if(/^\/delf\/les-petits\/prim/.test(location.pathname))off=0;else if(/^\/delf\/les-petits\/junior/.test(location.pathname))off=1;src="/levels/scene-petits/img/p"+SEQ[(ln-1+off)%9]+".webp";}
  var s=document.createElement("style");
  s.textContent="html body{background:#0b0b0d!important}"+
    ".dfo-bg{position:fixed;top:0;bottom:0;left:-7%;right:-7%;z-index:-2;pointer-events:none;background:#0b0b0d url("+src+") center/cover no-repeat;animation:dfoPan 80s ease-in-out infinite alternate;will-change:transform}"+
    ".dfo-shade{position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(8,8,10,.55) 0%,rgba(8,8,10,.68) 55%,rgba(8,8,10,.84) 100%)}"+
    ".pm-stage,.tp-stage,.dx-root{background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.02)) !important;background-color:rgba(14,12,10,.52) !important;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.15);border-radius:26px;box-shadow:0 26px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);padding:clamp(24px,4vw,40px) clamp(18px,4vw,36px) !important;margin-top:clamp(60px,9vh,84px) !important;margin-bottom:34px !important}"+
    "h1,h2,h3,[class*=\"-title\"],[class*=\"-h1\"]{font-style:normal !important}"+
    "@keyframes dfoPan{from{transform:translate3d(-3.5%,0,0) scale(1.06)}to{transform:translate3d(3.5%,0,0) scale(1.12)}}"+
    "@media (prefers-reduced-motion:reduce){.dfo-bg{animation:none}}";
  document.head.appendChild(s);
  function add(){var a=document.createElement("div");a.className="dfo-bg";var b=document.createElement("div");b.className="dfo-shade";document.body.insertBefore(b,document.body.firstChild);document.body.insertBefore(a,document.body.firstChild);}
  if(document.body)add();else document.addEventListener("DOMContentLoaded",add);
})();
