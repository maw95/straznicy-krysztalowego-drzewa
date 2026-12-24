// Service worker of the game (PWA): the game opens offline after one visit (against the computer; online play needs the network anyway).
// - the page and its scripts (index.html, hashed /assets/*.js|css): network first, the cached copy only when the network fails, so a new release
//   shows at once when online and an old one never sticks;
// - pictures, sounds, music, models: cache first, filled as they are used, in a cache of their own that outlives a release: asset-hashes.json (made by the
//   build, vite.config.ts) tells which files changed since the version before, and only those are forgotten and downloaded again.
// The code's cache carries the game version (the page passes it in the registration URL): a new release starts a new one and drops the old.
const VERSION = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = `skd-${VERSION}`;
const ASSETS = 'skd-assets';
const HASHES = new URL('./asset-hashes.json', self.location.href).href;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('skd-') && n !== CACHE && n !== ASSETS).map((n) => caches.delete(n))))
      .then(forgetChanged)
      .then(() => self.clients.claim()),
  );
});

/** Drops the stored files that this release changed or removed. Without both lists nothing can be trusted: everything goes, as before. */
async function forgetChanged() {
  try {
    const cache = await caches.open(ASSETS);
    const before = await cache.match(HASHES).then((r) => (r ? r.json() : null));
    const res = await fetch(HASHES, { cache: 'no-store' });
    if (!res.ok) throw new Error(`asset-hashes.json: ${res.status}`);
    const copy = res.clone();
    const now = await res.json();
    if (!before) {
      await caches.delete(ASSETS);
    } else {
      const root = new URL('./', self.location.href).href;
      for (const req of await cache.keys()) {
        const path = decodeURIComponent(req.url.split('?')[0].slice(root.length));
        if (req.url !== HASHES && (!now[path] || now[path] !== before[path])) await cache.delete(req);
      }
    }
    await (await caches.open(ASSETS)).put(HASHES, copy);
  } catch {
    await caches.delete(ASSETS);
  }
}

// The page tells what it had loaded before this worker took over (src/pwa.ts): without it the first visit would leave neither the page nor the code in the
// caches, and the game installed on that visit would not open without the internet. The files come from the browser's own cache, so nothing is downloaded twice.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'loaded' && Array.isArray(event.data.urls)) event.waitUntil(storeLoaded(event.data.urls));
});

async function storeLoaded(urls) {
  const code = await caches.open(CACHE);
  const assets = await caches.open(ASSETS);
  await Promise.all(
    urls.map(async (address) => {
      const url = new URL(address, self.location.href);
      if (url.origin !== self.location.origin || /\.(mp3|ogg|mp4|webm)$/.test(url.pathname)) return;
      const cache = isCode(url) ? code : assets;
      try {
        if (await cache.match(url.href)) return;
        const res = await fetch(url.href);
        if (res.ok) await cache.put(url.href, res);
      } catch {
        // offline already, or no room left: the file is stored when it is next used
      }
    }),
  );
}

const isCode = (url) => url.pathname.endsWith('/') || /\.(html|js|css|webmanifest)$/.test(url.pathname);

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // The game server (another origin: API and WebSocket) and the bug report endpoint are never cached.
  if (url.origin !== self.location.origin || url.pathname.endsWith('/__bug-report')) return;
  // Audio and video are fetched in ranges: a partial answer cannot be cached, so let the browser handle them.
  if (req.headers.has('range')) return;
  event.respondWith(isCode(url) || req.mode === 'navigate' ? networkFirst(req) : cacheFirst(req));
});

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) keep(cache, req, res.clone());
    return res;
  } catch (error) {
    // ignoreVary: the same file whether the page or this worker asked for it.
    const hit = (await cache.match(req, { ignoreVary: true })) || (req.mode === 'navigate' ? await cache.match('./') : undefined);
    if (hit) return hit;
    throw error;
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  // Asked for anew, not from the browser's own cache: a file kept for good must be this release's one.
  const res = await fetch(req, { cache: 'no-cache' });
  if (res.ok) keep(cache, req, res.clone());
  return res;
}

/** The device may be out of room: the game goes on without the copy. */
function keep(cache, req, res) {
  cache.put(req, res).catch(() => undefined);
}
