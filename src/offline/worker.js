// The service worker: keeps the game on the phone, so it opens without a connection. The build fills in VERSION and FILES
// (see vite.config.ts) and puts it beside the page as sw.js. Songs are left to the browser: it asks for them in pieces,
// and answering that wrongly breaks them even online.
const OURS = 'music-alley-', CACHE = OURS + VERSION, PAGE = './';

async function fill() {
  // the names of the files change with their content, so only the page itself could be an old copy
  const get = async file => { const r = await fetch(file, file == PAGE ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(`${file}: ${r.status}`); return [file, r]; };
  const all = await Promise.all([PAGE, ...FILES].map(get)), page = await all[0][1].clone().text();
  // while a release is going out, the page can still be the one before. Failing here means trying again later
  if (!FILES.filter(f => /\.(js|css)$/.test(f)).every(f => page.includes(f))) throw new Error('The page is from another version.');
  const cache = await caches.open(CACHE); await Promise.all(all.map(([file, r]) => cache.put(file, r)));
}
// other games can live at the same address, so only our own files are cleared
async function clear() { for (const name of await caches.keys()) if (name.startsWith(OURS) && name != CACHE) await caches.delete(name); }

self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => e.waitUntil(clear()));
// a new version waits until a page asks for it, which src/offline/update.ts only does before play starts or on Update
self.addEventListener('message', e => { if (e.data == 'now') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url), here = new URL(self.registration.scope);
  if (request.method != 'GET' || url.origin != here.origin || !url.pathname.startsWith(here.pathname)) return;
  const path = url.pathname.slice(here.pathname.length), file = request.mode == 'navigate' ? (path == '' || path == 'index.html') && PAGE : FILES.includes(path) && path;
  if (file) e.respondWith(caches.open(CACHE).then(c => c.match(file, { ignoreVary: true })).then(kept => kept ?? fetch(request)));
});
