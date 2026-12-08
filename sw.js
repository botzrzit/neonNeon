const C='neon-orbit-v18',F=['./','index.html','css/style.css','js/i18n.js','js/audio.js','js/pi.js','js/game.js','js/extras.js','js/worlds.js','images/icon.png','images/logo.png','images/ship.png','images/enemy-drone.png','images/enemy-comet.png','images/enemy-boss.png','images/enemy-fighter.png','images/factory/bit.png','images/factory/guard.png','images/factory/saw.png','images/factory/mecha.png','images/shop/aqua.png','images/shop/gold.png','images/shop/pink.png','images/shop/white.png','images/shop/rainbow.png','images/shop/shield.png','images/shop/life.png','images/shop/coins.png','images/icon.svg','images/logo.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
e.respondWith(fetch(e.request).then(n=>{const k=n.clone();caches.open(C).then(c=>c.put(e.request,k));return n}).catch(()=>caches.match(e.request)))});
self.addEventListener('install',()=>self.skipWaiting());
