import { toast } from '../store.ts';

// The page's side of the service worker. A new version is fetched while the player plays, and takes over the next time the
// game opens, before anything is drawn. Never in the middle of play, unless the player taps Update.

/** Playtest builds run inside another page and must not leave anything behind. */
const ON = import.meta.env.PROD && !import.meta.env.VITE_PLAYTEST && 'serviceWorker' in navigator;
/** Seconds: the longest the game waits for a version that is ready, and for one that is still being fetched. */
const SWAP = 3, FETCH = 30;

const registered = async () => { try { return ON ? await navigator.serviceWorker.getRegistration() : undefined; } catch { return undefined; } };
const event = (on: EventTarget, name: string, seconds: number) => new Promise<boolean>(done => { on.addEventListener(name, () => done(true), { once: true }); setTimeout(() => done(false), seconds * 1000); });

/** Lets the version that is ready take over. True once it has, and then the page must reload. */
async function swap(r: ServiceWorkerRegistration): Promise<boolean> {
  if (!r.waiting || !navigator.serviceWorker.controller) return false;
  const swapped = event(navigator.serviceWorker, 'controllerchange', SWAP); r.waiting.postMessage('now'); return swapped;
}

/** Starts the game, or the newer version of it when there is one ready. */
export async function open(start: () => void) {
  const r = await registered();
  if (r && await swap(r)) return location.reload();
  start(); if (!ON) return;
  try {
    const now = r ?? await navigator.serviceWorker.register('./sw.js'), look = () => { now.update().catch(() => {}); };
    if (r) look();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
  } catch { /* the game works without it */ }
}

/** Gets the newest version now and starts it. */
export async function update() {
  const r = await registered();
  if (r) {
    try { await r.update(); } catch { if (!r.waiting) return toast('No connection.'); }
    if (r.installing) await event(r.installing, 'statechange', FETCH);
    await swap(r);
  } else {
    // a plain reload may be given the old page from the browser's own cache, so that is refreshed first
    try { await fetch(location.href, { cache: 'reload' }); } catch { if (!navigator.onLine) return toast('No connection.'); }
  }
  location.reload();
}
