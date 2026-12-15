/* Put this one line of script at the top of the home page (public/index.html, inside <head>).
   After someone logs in from the Challenge page, the login page sends them to "/".
   This sends them straight back to the Challenge page (only within 10 minutes of pressing the login icon). */
(function(){try{var r=JSON.parse(localStorage.getItem('sb_after_login')||'null');localStorage.removeItem('sb_after_login');
if(r&&r.url&&r.url.indexOf('/challenge/')===0&&Date.now()-r.t<6e5)location.replace(r.url)}catch(e){}})();
/* the "You have been invited" banner (only shows if this browser opened an invite link) */
(function(){try{if(localStorage.getItem('sb_invite')){var s=document.createElement('script');s.src='/challenge/invite-banner.js';s.defer=true;document.head.appendChild(s)}}catch(e){}})();
