'use strict';
(() => {
 if(location.hostname==='appassets.androidplatform.net')return;
 if('serviceWorker' in navigator && window.isSecureContext)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
 const button=document.getElementById('install-pd3');
 if(!button)return;
 let promptEvent;
 window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault();promptEvent=event;button.hidden=false;
 });
 const hide=()=>{button.hidden=true;promptEvent=null};
 window.addEventListener('appinstalled',hide);
 button.addEventListener('click',async()=>{
   if(!promptEvent)return;
   const ready=promptEvent;hide();
   try {await ready.prompt()} catch {}
 });
})();
