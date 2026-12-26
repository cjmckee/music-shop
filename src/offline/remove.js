// The way back, should worker.js ever break the game: `REMOVE_WORKER=1 npm run build` puts this in its place as sw.js.
// It deletes the kept files and then itself, and the next time the game opens it comes from the internet again.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('music-alley-')) await caches.delete(name);
  await self.registration.unregister();
})()));
