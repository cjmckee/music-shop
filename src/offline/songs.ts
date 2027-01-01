import { TRACKS } from '../content/music.ts';

// Keeps the songs on the phone, so that music plays without a connection. They have a cache of their own, which game
// updates leave alone. A song that is kept has an address of its own, and the worker answers only that one. Any other song
// comes straight from the internet, as if none of this was here.

/** By file: a code that changes with its content, and its size. Filled in by vite.config.ts. */
declare const __SONGS__: Record<string, [code: string, bytes: number]>;
/** worker.js has to know this name too. */
const CACHE = 'music-alley-music';
/** Playtest builds must not leave anything behind. */
const ON = import.meta.env.PROD && !import.meta.env.VITE_PLAYTEST;
/** Seconds after opening before songs are fetched, so that they don't hold up the game or the song that is starting. */
const WAIT = 4;
/** Minutes before trying again when a song would not come. Twice as long each time, so that a bad connection doesn't use up someone's data. */
const AGAIN = 1;
const FILES = TRACKS.map(t => t.file), plain = (file: string) => `${import.meta.env.BASE_URL}music/${file}`, own = (file: string) => `${plain(file)}?kept=${__SONGS__[file]![0]}`;

/** Songs on this phone, and those among them that would not play. */
const kept = new Set<string>(), odd = new Set<string>();
/** What the player chose, if anything, and whether the music is on. store.ts keeps both. */
let choice: boolean | undefined, music = false;
/** ready: there is a worker to play them. full: no room for more. */
let ready = false, busy = false, full = false, tries = 0, timer = 0, stop = new AbortController(), last: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>(), tell = () => listeners.forEach(f => f());
/** Nobody has to choose. Until someone does, songs are kept unless the phone is set to save data, which iPhones don't tell. */
const wanted = () => choice ?? !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

const playable = (file: string) => kept.has(file) && !odd.has(file) && !!navigator.serviceWorker?.controller;
/** Where to play a song from. */
export const source = (file: string) => playable(file) ? { url: own(file), kept: true } : { url: plain(file), kept: false };
/** False for a song that can't load now, because it isn't here and there is no connection. */
export const reachable = (file: string) => navigator.onLine !== false || playable(file);
/** The kept copy would not play here. It stays, because fetching it again and again would use up someone's data. */
export const distrust = (file: string) => { odd.add(file); };

/** Finds out which songs are here. */
export async function findSongs() {
  if (!ON || !('serviceWorker' in navigator)) return;
  try {
    const here = await caches.has(CACHE) ? new Set((await (await caches.open(CACHE)).keys()).map(r => r.url)) : new Set<string>();
    for (const f of FILES) if (here.has(new URL(own(f), location.href).href)) kept.add(f); else kept.delete(f);
    tell();
  } catch { /* nothing can be kept here */ }
}

async function fill(signal: AbortSignal) {
  await findSongs(); const cache = await caches.open(CACHE), ours = new Set(FILES.map(f => new URL(own(f), location.href).href));
  // songs that have changed or left the game
  for (const r of await cache.keys()) if (!ours.has(r.url)) await cache.delete(r);
  let failed: unknown;
  for (const f of FILES) try {
    if (kept.has(f)) continue; if (signal.aborted || !music || navigator.onLine === false) return;
    const r = await fetch(plain(f), { cache: 'no-cache', priority: 'low', signal }), song = await r.blob();
    // while a release is going out, this can be the song from before
    if (!r.ok || song.size !== __SONGS__[f]![1]) throw new Error(`${f}: ${r.status}`);
    await cache.put(own(f), new Response(song, { headers: { 'content-type': 'audio/mpeg', 'content-length': String(song.size) } }));
    if (signal.aborted) return; kept.add(f); tries = 0; tell();
  } catch (e) { if (signal.aborted || (e as Error).name === 'QuotaExceededError') throw e; failed = e; }
  if (failed) throw failed;
}
async function work() {
  if (!ready) return; clearTimeout(timer);
  try {
    // a release that removes the worker, see remove.js, leaves nothing to play them
    if (!await navigator.serviceWorker.getRegistration()) return;
    if (choice === false) { await caches.delete(CACHE); kept.clear(); return; }
    if (!wanted() || !music) return;
    busy = true; full = false; tell(); const { signal } = stop;
    // one tab at a time
    if (navigator.locks) await navigator.locks.request(CACHE, { ifAvailable: true }, async lock => { if (lock) await fill(signal); else await findSongs(); }); else await fill(signal);
  } catch (e) {
    full = (e as Error).name === 'QuotaExceededError';
    if (!full && !stop.signal.aborted) timer = window.setTimeout(getSongs, AGAIN * 2 ** tries++ * 60_000);
  } finally { busy = false; tell(); }
}
/** Gets the songs that are missing, if they should be here. Does nothing when all is well. */
export function getSongs() { if (!busy) last = last.then(work); }

/** Call once, when the game has started. */
export async function openSongs() {
  if (!ON || !('serviceWorker' in navigator) || !('caches' in window)) return;
  await navigator.serviceWorker.ready; ready = true; tell(); setTimeout(getSongs, WAIT * 1000);
  // phones can throw songs away when they run out of room, and a download can be cut off
  document.addEventListener('visibilitychange', () => { if (!document.hidden) getSongs(); }); addEventListener('online', getSongs);
}

/** Follows the settings: when the game opens, and whenever one of them changes. */
export function chooseSongs(offline: boolean | undefined, on: boolean) {
  if (offline === choice && on === music) return; const chose = offline !== choice; choice = offline; music = on;
  if (chose) { stop.abort(); stop = new AbortController(); last = last.then(work); } else if (on) getSongs();
}

/** For Settings. */
export const offline = {
  /** This browser can keep songs. */ get able() { return ready; },
  get on() { return wanted(); },
  get says() {
    const n = kept.size, all = FILES.length, size = `${Math.round(FILES.reduce((n, f) => n + __SONGS__[f]![1], 0) / 1e6)} MB`;
    return !wanted() ? `Songs need a connection. Keeping them here takes ${size}.` : n === all ? `All ${all} songs are on this device (${size}).` : busy ? `Saving songs: ${n} of ${all} so far.`
      : full ? `There isn't room for every song. ${n} of ${all} are on this device.` : `${n} of ${all} songs are on this device. The rest download when there's a connection.`;
  },
  listen(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; },
};
