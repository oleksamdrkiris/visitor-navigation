importScripts('./validation.js?v=12');
const {validateData} = globalThis.SiteNavigatorData;
const CACHE = 'visitor-navigation-v12';
const scope = self.registration.scope;
const locationsUrl = new URL('locations.json', scope).href;
const shellUrl = new URL('index.html', scope).href;
const FILES = ['./', './index.html', './style.css?v=12', './app.js?v=12', './core.mjs?v=12',
  './validation.js?v=12', './i18n.mjs?v=12', './icon-192.png',
  './icon-512.png', './manifest.webmanifest', './assets/company-logo.svg', './assets/company-mark.svg',
  './assets/NotoSans-Variable.ttf', './qr/print.html', './qr/app.svg', './qr/app.png',
  './scene.mjs?v=12', './vendor/three.module.js', './vendor/three.core.js'];

async function loadLocations() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(locationsUrl, {cache: 'no-store', signal: controller.signal});
    if (!response.ok) throw Error('Locations unavailable');
    const data = validateData(await response.json());
    return new Response(JSON.stringify(data), {headers: {'Content-Type': 'application/json; charset=utf-8'}});
  } finally { clearTimeout(timeout); }
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(new URL(file, scope), {cache: 'reload'})));
  // A malformed publication must never replace a previously working installation.
  await cache.put(locationsUrl, await loadLocations());
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith('visitor-navigation-') && key !== CACHE).map(key => caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('message', event => {
  if (event.data?.type !== 'CHECK_READY') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const saved = await Promise.all([...FILES.map(file => new URL(file, scope).href), locationsUrl].map(url => cache.match(url)));
    event.ports[0]?.postMessage({ready: saved.every(Boolean)});
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(scope)) return;
  if (url.pathname === new URL(locationsUrl).pathname) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await loadLocations();
        await cache.put(locationsUrl, response.clone());
        return response;
      } catch { return (await cache.match(locationsUrl)) || Response.error(); }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // QR links and bookmarked query strings all use the same complete app shell.
    const appPath = new URL('./', scope).pathname;
    const isAppPage = url.pathname === appPath || ['index.html','welcome.html','visit.html'].some(path=>url.pathname===new URL(path,scope).pathname);
    if (event.request.mode === 'navigate' && isAppPage) {
      const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),1500);
      try{const response=await fetch(event.request,{cache:'no-store',signal:controller.signal});if(response.ok&&response.headers.get('content-type')?.includes('text/html'))return response;}catch{}
      finally{clearTimeout(timeout);}
      const shell = await cache.match(shellUrl);
      if (shell) return shell;
    }
    const isPrintPage = url.pathname === new URL('qr/print.html', scope).pathname;
    const saved = await cache.match(event.request, {ignoreSearch: isPrintPage});
    if (saved) return saved;
    try { return await fetch(event.request); }
    catch { return Response.error(); }
  })());
});
