const CACHE='visitor-navigation-v7';
const FILES=['./','./index.html','./style.css?v=7','./app.js?v=7','./core.mjs?v=4','./i18n.mjs?v=7','./vendor/qrcode.js?v=4','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest','./locations.json','./assets/company-logo.svg','./assets/company-mark.svg','./assets/NotoSans-Variable.ttf'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('visitor-navigation-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data?.type==='CHECK_READY')e.waitUntil(caches.open(CACHE).then(async c=>{const ready=(await Promise.all(FILES.map(f=>c.match(new URL(f,self.registration.scope).href)))).every(Boolean);e.ports[0]?.postMessage({ready});}));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(u.pathname.endsWith('/locations.json')){e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(!r.ok)throw Error();const d=await r.clone().json();if(d.version!==1||!Array.isArray(d.locations))throw Error();await c.put(e.request,r.clone());return r;}catch{const saved=await c.match(e.request);return saved||Response.error();}})());return;}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error())));
});
