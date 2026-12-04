// Serve os ficheiros guardados no telemóvel; o que não estiver lá vem da rede.
const C='treinos-ficheiros';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?self.registration.scope:u.origin+u.pathname;
  e.respondWith(caches.open(C).then(c=>c.match(key)).then(r=>r||fetch(e.request)));
});
