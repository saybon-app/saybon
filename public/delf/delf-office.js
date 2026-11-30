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
  var s=document.createElement("style");
  s.textContent="html body{background:#0b0b0d!important}.df-hero{background:transparent!important;border-bottom-color:rgba(255,255,255,.08)!important}"+
    ".dfo-bg{position:fixed;top:0;bottom:0;left:-7%;right:-7%;z-index:-2;pointer-events:none;background:#0b0b0d url("+src+") center/cover no-repeat;animation:dfoPan 80s ease-in-out infinite alternate;will-change:transform}"+
    ".dfo-shade{position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(8,8,10,.55) 0%,rgba(8,8,10,.68) 55%,rgba(8,8,10,.84) 100%)}"+
    "@keyframes dfoPan{from{transform:translate3d(-3.5%,0,0) scale(1.06)}to{transform:translate3d(3.5%,0,0) scale(1.12)}}"+
    "@media (prefers-reduced-motion:reduce){.dfo-bg{animation:none}}";
  document.head.appendChild(s);
  function add(){var a=document.createElement("div");a.className="dfo-bg";var b=document.createElement("div");b.className="dfo-shade";document.body.insertBefore(b,document.body.firstChild);document.body.insertBefore(a,document.body.firstChild);}
  if(document.body)add();else document.addEventListener("DOMContentLoaded",add);
})();
