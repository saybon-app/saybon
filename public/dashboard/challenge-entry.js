/* SayBon: Challenge entry on the dashboard.
   Adds a Challenge link at the top of the sidebar (desktop and the mobile menu drawer)
   and a Challenge icon at the top of the mobile screen. Touches nothing else. */
(function(){
  if(window.__sbChallengeEntry)return;window.__sbChallengeEntry=1;
  var URL_='/challenge/';
  var FLAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V3.5"/><path d="M5 4.5h13l-2.6 3.8L18 12H5"/><path d="M9 4.5v7.5M13 4.5v7.5" stroke-width="1.2"/></svg>';
  var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap';document.head.appendChild(fl);
  var css=document.createElement('style');
  css.textContent=
   '.dash-sidebar,.dash-sidebar *,.dm-drawer,.dm-drawer *{font-family:"Nunito",system-ui,sans-serif !important}'+
   '.sb-ch-link{position:relative}'+
   '.sb-ch-link svg{color:#f5c542;filter:drop-shadow(0 0 4px rgba(245,197,66,.55));animation:sbChGlow 2.8s ease-in-out infinite}'+
   '.sb-ch-link span{font-weight:700}'+
   '.sb-ch-top{position:relative;color:#f5c542}'+
   '.sb-ch-top svg{width:22px;height:22px;stroke:#f5c542;filter:drop-shadow(0 0 5px rgba(245,197,66,.6));animation:sbChGlow 2.8s ease-in-out infinite}'+
   '@keyframes sbChGlow{0%,100%{opacity:.8;filter:drop-shadow(0 0 2px rgba(245,197,66,.35))}50%{opacity:1;filter:drop-shadow(0 0 7px rgba(245,197,66,.85))}}'+
   '@media (prefers-reduced-motion:reduce){.sb-ch-link svg,.sb-ch-top svg{animation:none}}';
  document.head.appendChild(css);
  function go(e){if(e)e.preventDefault();location.href=URL_}
  function add(){
    document.querySelectorAll('.dm-nav').forEach(function(nav){
      if(nav.querySelector('.sb-ch-link'))return;
      var a=document.createElement('a');a.href=URL_;a.className='dm-nav-link sb-ch-link';a.setAttribute('data-sb-challenge','1');
      a.innerHTML=FLAG+'<span>Challenge</span>';
      nav.insertBefore(a,nav.firstChild);
    });
    var top=document.querySelector('.dm-top');
    if(top&&!top.querySelector('.sb-ch-top')){
      var b=document.createElement('button');b.type='button';b.className='dm-top-btn sb-ch-top';b.setAttribute('aria-label','Challenge');b.title='Challenge';
      b.innerHTML=FLAG;b.addEventListener('click',go);
      var btns=top.querySelectorAll('.dm-top-btn'),last=btns[btns.length-1];
      if(last&&last.parentNode===top)top.insertBefore(b,last);else top.appendChild(b);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
  setTimeout(add,800);
})();
