'use strict';
// Keep access checks on the server. The private site is never copied into offline storage.
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method==='GET'&&request.mode==='navigate'&&new URL(request.url).origin===self.location.origin){
    event.respondWith(fetch(request));
  }
});
