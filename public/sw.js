// Offline support for the installed app. The app shell and its built assets
// are cached so the app opens without a connection and saved missions stay
// readable. /api/ is never cached: a scan or a new mission always needs the
// network, and the app's own storage decides when a result is reused.

const CACHE = 'culturespy-shell-v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

// The shell is precached without an Origin header, while the page asks for its
// module script with one. A server that answers `Vary: Origin` would otherwise
// make the cached copy miss.
const fromCache = (request) => caches.match(request, { ignoreVary: true });

const shellAssets = (html) =>
  [...html.matchAll(/(?:src|href)="(\/(?:assets|icons)\/[^"]+|\/manifest\.webmanifest)"/g)].map((match) => match[1]);

const precacheShell = async () => {
  const cache = await caches.open(CACHE);
  const response = await fetch('/', { cache: 'reload' });
  const html = await response.clone().text();
  await cache.put('/', response);
  await cache.addAll(shellAssets(html));
};

const removeOldCaches = async () => {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
};

const store = async (request, response) => {
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

// A new deploy ships new hashed files; drop the ones the fresh shell no longer uses.
const pruneAssets = async (html) => {
  const current = shellAssets(html);
  const cache = await caches.open(CACHE);
  const stale = (await cache.keys()).filter((cached) => {
    const { pathname } = new URL(cached.url);
    return pathname.startsWith('/assets/') && !current.includes(pathname);
  });
  await Promise.all(stale.map((cached) => cache.delete(cached)));
};

const networkFirstShell = async (request) => {
  try {
    const response = await store('/', await fetch(request));
    if (response.ok) await pruneAssets(await response.clone().text());
    return response;
  } catch {
    const cached = await fromCache('/');
    return cached ?? Response.error();
  }
};

const cacheFirst = async (request) => {
  const cached = await fromCache(request);
  return cached ?? store(request, await fetch(request));
};

const staleWhileRevalidate = async (request) => {
  const cached = await fromCache(request);
  const fresh = fetch(request).then((response) => store(request, response));
  if (!cached) return fresh;
  fresh.catch(() => undefined);
  return cached;
};

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(removeOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin && (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/'))) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstShell(request));
    return;
  }
  if (sameOrigin && url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (sameOrigin || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
