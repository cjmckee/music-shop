import { isNewer, parseSave } from '../sim/save.ts';
import type { State } from '../sim/state.ts';
import { notify, open, startedNew, state, toast, ui, type Sheet } from '../store.ts';
import { newCode, readCode } from './code.ts';

// A copy of the shop on a server, for when the browser loses it. The recovery code finds it again. It is kept next to the save
// and in a cookie too, because a browser that runs out of room can clear the one and leave the other. Somebody who clears
// everything needs the code itself, so the game asks to have it copied. The server is in server/.
//
// A shop never replaces another one by itself. The server refuses a save when a different device, or this one after it lost
// everything, has not seen the newest copy. Then the player picks, and the other shop becomes one of the older copies.

/** Where the server is. Empty: there is none, and the game says nothing about backups. */
const LIVE = '';
const SERVER: string = import.meta.env.VITE_BACKUP ?? LIVE;
export const able = !!SERVER && !import.meta.env.VITE_PLAYTEST;

/** A shop on the server. state: null when only a newer version of the game can read it. */
export interface Copy { rev: number; at: number; state: State | null }
type Shops = Extract<Sheet, { kind: 'shops' }>;

interface Backup {
  code: string; /** A new one whenever the save was lost, so the server knows that this phone has to ask first. */ device: string;
  /** The newest copy this phone knows about. */ rev: number | null; /** When it last saved there. 0: never. */ at: number;
  /** The next save is another shop, so the one before stays. */ keep: boolean;
  /** The player has the code. */ told: boolean; /** When the game last asked. */ asked: number;
}
const KEY = 'music-shop-backup', COOKIE = 'music-alley-code', FOLDER = new URL('.', location.href).pathname;
/** Milliseconds between two saves, and before the first. After leaving the game it may be sooner. Failures wait twice as long each time. */
const EVERY = 5 * 60_000, FIRST = 3000, LEAVING = 30_000, LONGEST = 60 * 60_000, WEEK = 7 * 24 * 3600_000, PATIENCE = 15_000;
/** Browsers send no more than this, in letters, for a page that is going away. */
const SMALL = 60_000;

const cookie = () => { try { return readCode(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`).exec(document.cookie)?.[1] ?? ''); } catch { return null; } };
const fresh = (code: string): Backup => ({ code, device: crypto.randomUUID(), rev: null, at: 0, keep: false, told: false, asked: 0 });
function read(): Backup | null { try { const b = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return b && readCode(b.code) && b.device ? { ...fresh(b.code), ...b } : null; } catch { return null; } }
/** Chrome keeps a cookie for 400 days at most, and Safari this kind for 7, so every visit writes it again. */
function write(b: Backup) {
  backup = b;
  try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* then only the cookie has the code */ }
  try { document.cookie = `${COOKIE}=${b.code}; path=${FOLDER}; max-age=${400 * 24 * 3600}; samesite=strict${location.protocol == 'https:' ? '; secure' : ''}`; } catch { /* or only the save */ }
}
/** Another tab may have saved since. */
const change = (by: Partial<Backup>) => { const b = read() ?? backup; if (b) write({ ...b, ...by }); };

export let backup: Backup | null = null;
/** The save on its way, if there is one. */
let running: Promise<boolean> | null = null, /** How often another shop has taken this one's place. */ swaps = 0, last = 0, wait = FIRST, asking: Shops | null = null;

async function post(what: 'load' | 'save', body: object, leaving = false): Promise<{ status: number; body: any }> {
  const text = JSON.stringify(body), r = await fetch(`${SERVER}/${what}`, { method: 'POST', body: text, keepalive: leaving && text.length < SMALL, credentials: 'omit', signal: AbortSignal.timeout(PATIENCE) });
  return { status: r.status, body: await r.json() };
}

/** Every copy, newest first. None when the code finds nothing, and null without a connection. */
export async function copies(code: string): Promise<Copy[] | null> {
  try {
    const { status, body } = await post('load', { code }); if (status == 404) return []; if (status != 200) return null;
    return (body.copies as { rev: number; at: number; save: unknown }[]).flatMap(({ rev, at, save }) => { const newer = isNewer(save), s = newer ? null : parseSave(save); return s || newer ? [{ rev, at, state: s }] : []; });
  } catch { return null; }
}

/** A shop worth keeping: the first goals are done. Nobody needs a backup of a look around. */
const begun = () => state.goal.index > 2 || state.depts.length > 1 || !!state.band;

/** True once the server has this shop. */
async function save(leaving = false): Promise<boolean> {
  while (running) await running;
  running = send(leaving); try { return await running; } finally { running = null; }
}
async function send(leaving: boolean): Promise<boolean> {
  if (ui.outdated || !ui.saving) return false;
  backup = read() ?? backup; if (!backup) write(fresh(newCode()));
  const { code, device, rev, keep } = backup!, before = swaps; last = Date.now();
  try {
    const { status, body } = await post('save', { code, device, base: rev, keep, save: state }, leaving);
    if (status == 200) { if (backup!.code == code) change({ rev: body.rev, at: body.at, keep: swaps != before }); wait = EVERY; notify(); return true; }
    if (status != 409) throw new Error(`Backup: ${status}`);
    wait = EVERY; const all = await copies(code); if (all?.length) asking = { kind: 'shops', why: 'both', code, copies: all };
  } catch { wait = Math.min(LONGEST, Math.max(FIRST * 10, wait * 2)); }
  return false;
}

/** Each second. quiet: nothing is open that a question would get in the way of. */
function tick(quiet: () => boolean) {
  if (document.hidden || ui.outdated) return;
  if (asking && quiet()) { const ask = asking; asking = null; return open(ask); }
  if (quiet() && backup?.at && !backup.told && state.depts.length > 1 && Date.now() - backup.asked > WEEK) { change({ asked: Date.now() }); return open({ kind: 'code' }); }
  if (!asking && ui.sheet?.kind != 'shops' && !running && navigator.onLine !== false && (backup || begun()) && Date.now() - last > wait) save();
}

export function startBackup(quiet: () => boolean) {
  if (!able || ui.outdated) return;
  const known = read(), code = known?.code ?? cookie(); last = Date.now();
  // the code outlived the shop
  if (code && startedNew) { write({ ...fresh(code), told: known?.told ?? false }); look(code, 'lost'); }
  else if (known) write(known); else if (code) write(fresh(code));
  setInterval(() => tick(quiet), 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && backup?.at && !running && !asking && ui.sheet?.kind != 'shops' && Date.now() - last > LEAVING) save(true); });
  addEventListener('online', () => { wait = Math.min(wait, FIRST); });
}

/** Opens the list of shops that a code finds. False when there is none. */
export async function look(code: string, why: Shops['why']): Promise<boolean> {
  const looking: Shops = { kind: 'shops', why, code, copies: null }; open(looking);
  // the newest one should be from now
  if (why == 'older' && !await save() && asking) { const ask = asking; asking = null; if (ui.sheet == looking) open(ask); return true; }
  const all = await copies(code); if (ui.sheet != looking) return true;
  if (all?.length) { last = Date.now(); wait = EVERY; open({ ...looking, copies: all }); return true; }
  open(null); if (why != 'lost' || !all) toast(all ? 'That code finds no shop.' : 'No connection.'); return false;
}

/** Goes on with this shop. Whatever the server has becomes an older copy. */
export async function stay({ copies: all }: Shops) { change({ rev: all![0]!.rev, keep: true }); open(null); if (!await save()) toast('No connection.'); }

/** Goes on with one of the copies. replace: puts it in the game. */
export async function take({ why, code, copies: all }: Shops, copy: Copy, replace: (s: State) => void) {
  const newest = all![0]!;
  // the shop here is not on the server yet, so it goes there first and then becomes an older copy
  if (why == 'both') { change({ rev: newest.rev, keep: true }); if (!await save()) return toast('No connection.'); }
  // another code. The shop here stays behind under its own, and whoever typed this one has it
  else if (backup?.code != code) { if (backup) { await save(); asking = null; } write({ ...fresh(code), rev: newest.rev, told: true }); }
  else change({ rev: newest.rev });
  swaps++; replace(copy.state!); change({ keep: why == 'both' || copy != newest }); await save();
}

/** Another shop is about to take this one's place, so this one is saved as it is now. */
export function replaced() { if (!able || !backup) return; save(); swaps++; change({ keep: true }); }

/** The player has the code, and is not asked again. */
export const told = () => change({ told: true });
