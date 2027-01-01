// The service worker: keeps the game on the phone, so it opens without a connection. The build fills in VERSION and FILES
// (see vite.config.ts) and puts it beside the page as sw.js. Songs are kept by the page, see songs.ts, in a cache that lasts
// through updates. Only those that the page knows are here are answered, at an address of their own. All others are left to the
// browser: it asks for songs in pieces, and passing that on wrongly breaks them even online.
const OURS = 'music-alley-', CACHE = OURS + VERSION, MUSIC = OURS + 'music', PAGE = './';

async function fill() {
  // the names of the files change with their content, so only the page itself could be an old copy
  const get = async file => { const r = await fetch(file, file == PAGE ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(`${file}: ${r.status}`); return [file, r]; };
  const all = await Promise.all([PAGE, ...FILES].map(get)), page = await all[0][1].clone().text();
  // while a release is going out, the page can still be the one before. Failing here means trying again later
  if (!FILES.filter(f => /\.(js|css)$/.test(f)).every(f => page.includes(f))) throw new Error('The page is from another version.');
  const cache = await caches.open(CACHE); await Promise.all(all.map(([file, r]) => cache.put(file, r)));
}
// other games can live at the same address, so only our own files are cleared
async function clear() { for (const name of await caches.keys()) if (name.startsWith(OURS) && name != CACHE && name != MUSIC) await caches.delete(name); }

/** A kept song, or the piece of it that was asked for. iPhones play nothing without the right piece. */
async function song({ url, headers }) {
  const kept = await caches.match(url, { cacheName: MUSIC, ignoreVary: true });
  // the phone has cleared it, and the page then goes to the internet by itself
  if (!kept) return Response.error();
  const all = await kept.blob(), size = all.size, type = { 'content-type': 'audio/mpeg', 'accept-ranges': 'bytes' }, [, a, b] = /^bytes=(\d*)-(\d*)$/.exec(headers.get('range') ?? '') ?? [];
  if (!a && !b) return new Response(all, { headers: { ...type, 'content-length': size } });
  // "-500" is the last 500 bytes, and "500-" is all from there
  const from = a ? +a : Math.max(0, size - b), to = a && b ? Math.min(+b, size - 1) : size - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  return new Response(all.slice(from, to + 1, 'audio/mpeg'), { status: 206, headers: { ...type, 'content-length': to - from + 1, 'content-range': `bytes ${from}-${to}/${size}` } });
}

self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => e.waitUntil(clear()));
// a new version waits until a page asks for it, which src/offline/update.ts only does before play starts or on Update
self.addEventListener('message', e => { if (e.data == 'now') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url), here = new URL(self.registration.scope);
  if (request.method != 'GET' || url.origin != here.origin || !url.pathname.startsWith(here.pathname)) return;
  const path = url.pathname.slice(here.pathname.length); if (path.startsWith('music/') && url.searchParams.has('kept')) return e.respondWith(song(request));
  const file = request.mode == 'navigate' ? (path == '' || path == 'index.html') && PAGE : FILES.includes(path) && path;
  if (file) e.respondWith(caches.open(CACHE).then(c => c.match(file, { ignoreVary: true })).then(kept => kept ?? fetch(request)));
});
