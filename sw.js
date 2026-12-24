// Keeps the game openable from the home screen. The page itself is always taken fresh when there is a connection.
const C='q84-13',F=['./','index.html','game.css?v=13','mqtt.min.js?v=13','nostr.min.js?v=13','art.js?v=13','game.js?v=13','questions.json?v=13','lalezar-ar.woff2','lalezar-la.woff2','alex-ar.woff2','alex-la.woff2',...Array.from({length:15},(_,i)=>`d${i}.webp?v=13`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('q84-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate')e.respondWith(fetch(r).catch(()=>caches.match('./')));
  else e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
