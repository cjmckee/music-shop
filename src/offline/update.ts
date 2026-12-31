import { notify, toast, ui } from '../store.ts';

// The page's side of the service worker. A new version is fetched while the player plays, and takes over the next time the
// game opens, before anything is drawn. Never in the middle of play, unless the player taps Update. A page can stay open for
// days on a phone, so it says when there is a new version. The save is in localStorage, and none of this touches it.

/** Playtest builds run inside another page and must not leave anything behind. */
const ON = import.meta.env.PROD && !import.meta.env.VITE_PLAYTEST && 'serviceWorker' in navigator;
/** Seconds: the longest the game waits for a version that is ready, and for one that is still being fetched. */
const SWAP = 3, FETCH = 30;
/** How often a game that stays open looks for a new version. It also looks whenever the player comes back to it. */
const LOOK = 30 * 60_000;

const registered = async () => { try { return ON ? await navigator.serviceWorker.getRegistration() : undefined; } catch { return undefined; } };
const event = (on: EventTarget, name: string, seconds: number) => new Promise<boolean>(done => { on.addEventListener(name, () => done(true), { once: true }); setTimeout(() => done(false), seconds * 1000); });

/** Lets the version that is ready take over. True once it has, and then the page must reload. */
async function swap(r: ServiceWorkerRegistration): Promise<boolean> {
  if (!r.waiting || !navigator.serviceWorker.controller) return false;
  const swapped = event(navigator.serviceWorker, 'controllerchange', SWAP); r.waiting.postMessage('now'); return swapped;
}

/** Tells the player that a newer version than this page is ready. */
function tell() { ui.fresh = true; ui.later = false; notify(); }

/** Waits for the version that is being fetched. False when there is none. The very first version on this phone is not news. */
async function arrival(r: ServiceWorkerRegistration) {
  const worker = r.installing; if (!worker || !r.active) return false;
  await event(worker, 'statechange', FETCH);
  // a fetch that failed is thrown away, and tried again at the next look
  if (worker.state != 'installing' && worker.state != 'redundant') tell();
  return true;
}

/** Without a worker, as in the browsers inside some other apps, the page on the internet names the newest files. Fetching it also refreshes the browser's own copy, so that a reload gets it. */
async function pageChanged(): Promise<boolean> {
  const answer = await fetch(location.href, { cache: 'reload' }), script = (page: string) => /assets\/index-[\w-]+\.js/.exec(page)?.[0];
  const newest = answer.ok ? script(await answer.text()) : undefined, mine = script(document.querySelector<HTMLScriptElement>('script[type=module][src]')?.src ?? '');
  return !!newest && !!mine && newest != mine;
}

/** Starts the game, or the newer version of it when there is one ready. */
export async function open(start: () => void) {
  const r = await registered();
  if (r && await swap(r)) return location.reload();
  start(); if (!import.meta.env.PROD || import.meta.env.VITE_PLAYTEST) return;
  let now = r;
  try { if (ON) now ??= await navigator.serviceWorker.register('./sw.js'); } catch { /* the game works without it */ }
  const look = async () => { if (document.hidden) return; try { if (now) await now.update(); else if (!ui.fresh && await pageChanged()) tell(); } catch { /* no connection */ } };
  if (now) {
    const kept = now; if (r?.waiting) tell();
    kept.addEventListener('updatefound', () => arrival(kept)); arrival(kept);
    // another tab went on to the new version, and this one is still the old
    navigator.serviceWorker.addEventListener('controllerchange', tell);
  }
  if (r || !now) look();
  document.addEventListener('visibilitychange', look); setInterval(look, LOOK);
}

/** Gets the newest version now and starts it. */
export async function update() {
  const r = await registered();
  if (r) {
    // one that is ready needs no connection
    if (!ui.fresh) {
      try { await r.update(); } catch { if (!r.waiting) return toast('No connection.'); }
      if (r.installing) await event(r.installing, 'statechange', FETCH);
    }
    await swap(r);
  } else {
    // a plain reload may be given the old page from the browser's own cache, so that is refreshed first
    try { await fetch(location.href, { cache: 'reload' }); } catch { if (!navigator.onLine) return toast('No connection.'); }
  }
  location.reload();
}

/** For Settings: starts the newest version, or says that this is it. */
export async function check() {
  const r = await registered(); let coming = false;
  if (!ui.fresh) {
    try {
      if (r) { await r.update(); coming = await arrival(r); } else if (await pageChanged()) tell();
    } catch { return toast('No connection.'); }
  }
  if (ui.fresh) return update();
  toast(coming ? 'A new version is on its way.' : 'You have the newest version.');
}
