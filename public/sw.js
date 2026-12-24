/* Service Worker: полноценная работа офлайн после первого посещения.
   При установке кэшируются index.html и все файлы, которые он (и CSS) использует.
   Если выпускаете обновление с изменением этого файла — поднимите версию CACHE. */
const CACHE_PREFIX = 'kasibi-kazak-tili-cache-';
const CACHE = CACHE_PREFIX + 'v2';
const SCOPE = self.registration.scope;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const res = await fetch(SCOPE, { cache: 'reload' });
      const html = await res.clone().text();
      await cache.put(SCOPE, res.clone());
      await cache.put(new URL('index.html', SCOPE).href, res);

      const urls = new Set(['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png']
        .map((p) => new URL(p, SCOPE).href));
      for (const m of html.matchAll(/(?:src|href)="(\.\/[^"#?]+)"/g)) urls.add(new URL(m[1], SCOPE).href);

      // шрифты и другие ресурсы, на которые ссылается CSS
      for (const u of [...urls].filter((u) => u.endsWith('.css'))) {
        try {
          const css = await (await fetch(u)).text();
          for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
            if (!m[1].startsWith('data:')) urls.add(new URL(m[1], u).href);
          }
        } catch (e) { /* не критично */ }
      }
      await Promise.all([...urls].map((u) => cache.add(u).catch(() => {})));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => null);
      if (cached) { event.waitUntil(network); return cached; }       // stale-while-revalidate
      const res = await network;
      if (res) return res;
      if (req.mode === 'navigate') return (await cache.match(SCOPE)) || Response.error();
      return Response.error();
    })()
  );
});
