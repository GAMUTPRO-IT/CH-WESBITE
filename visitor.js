(()=>{
 const page=({'':'home','index.html':'home','Home.html':'home','our-care.html':'care','stories.html':'stories','moments.html':'moments','faq.html':'faq','get-involved.html':'involved'})[location.pathname.split('/').pop()];
 if(!page||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.top!==window.self)return;
 let start=null,first=true,clicks=0;
 function send(views,ms){
   if(!views&&!ms&&!clicks)return;
   const body=JSON.stringify({page,views,ms,clicks});clicks=0;
   fetch('visitor-report.php',{method:'POST',credentials:'omit',mode:'same-origin',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body}).catch(()=>{});
 }
 function show(){if(document.hidden||start!==null)return;start=performance.now();if(first){first=false;send(1,0)}}
 function flush(stop=false){if(start===null)return;const now=performance.now();send(0,Math.min(60000,Math.round(now-start)));start=stop?null:now}
 document.addEventListener('click',e=>{if(start!==null&&e.isTrusted&&e.target.closest?.('a,button,[role="button"],input[type="submit"],input[type="button"]')){if(++clicks>=100)flush()}},true);
 document.addEventListener('visibilitychange',()=>document.hidden?flush(true):show());
 window.addEventListener('pagehide',()=>flush(true));window.addEventListener('pageshow',show);
 setInterval(()=>flush(),15000);show();
})();
