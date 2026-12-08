const cacheName = 'life-meal-v3.14-r2';
const scope = self.registration.scope;
const assets = ['./','./app.js?v=3.14','./storage.js?v=3.14','./meal-records.js?v=3.14','./meal-records.css?v=3.14','./manifest.webmanifest?v=3.14','./app-icon.svg','./apple-touch-icon.png?v=2'];
const assetURLs = new Set(assets.map(path => new URL(path,scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assetURLs].map(url => new Request(url, {cache:'reload'})));
    // This cache revision uses the same versioned application assets.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('life-meal-v') && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function loadMealPage(request) {
  try {
    // Preserve hosting redirects and authentication on the online path.
    const response = await fetch(request);
    if (response.status < 500) return response;
  } catch {
    // Use the installed shell when offline.
  }
  const cached = await caches.match(scope, {cacheName});
  if (!cached) return Response.error();
  // Redirected responses cannot be returned directly to a manual navigation.
  return cached.redirected ? new Response(cached.body, {status:cached.status, headers:cached.headers}) : cached;
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(scope) || url.searchParams.has('update')) return;
  const entry = new URL('index.html',scope).href;
  const navigation = event.request.mode === 'navigate' && [scope,entry].includes(url.origin+url.pathname);
  if (navigation) {
    event.respondWith(loadMealPage(event.request));
  } else if (assetURLs.has(url.href)) {
    event.respondWith(caches.match(url.href,{cacheName}).then(response => response || fetch(event.request), () => fetch(event.request)));
  }
});
