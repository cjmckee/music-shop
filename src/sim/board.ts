import { BOARD_SHOPS, FIRST_REQUEST, KINDS, LATER, NEXT_REQUEST, NOTE_CASH, NOTE_FAME, NOTES, REFILL, REQUEST_PAYS, REQUESTS, type Ask, type Kind } from '../content/asks.ts';
import { MEMBERS } from '../content/band.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { FOUND } from '../content/finds.ts';
import { GENRE } from '../content/genres.ts';
import { VENUES } from '../content/venues.ts';
import { stageSkill, starsAt } from './band.ts';
import { tidy } from './rules.ts';
import type { BandMember, BoardState, Gap, Note, State } from './state.ts';

// The goals page: three side goals, and now and then a request from somebody on the street. Nothing here runs out.
// The guided goals are in goals.ts.

export const newBoard = (): BoardState => ({ notes: Array.from({ length: NOTES }, () => ({ left: 0, was: null })), request: null, caller: null, next: FIRST_REQUEST, met: [] });
export const boardOpen = (s: State) => !!s.band && s.depts.length >= BOARD_SHOPS;
export const isGap = (n: Note | Gap): n is Gap => 'left' in n;

// ---- What a note asks for ----

/** Null for something this version of the game does not know. A request has no kind. */
export function askOf(n: { kind: string | null; of: string }): Ask | null {
  if (n.kind == null) return Object.hasOwn(REQUESTS, n.of) ? REQUESTS[n.of]! : null;
  if (!Object.hasOwn(KINDS, n.kind)) return null;
  const known = { sell: products, with: products, help: shops, repair: shops, genre: Object.keys(GENRE), member: Object.keys(MEMBERS), venue: VENUES.map(v => v.id), few: [''], without: [''], song: [''], find: [''] }[n.kind as Kind];
  return known.includes(n.of) ? KINDS[n.kind as Kind](n.of) : null;
}
const products = DEPARTMENTS.flatMap(d => d.products.map(p => p.id)), shops = DEPARTMENTS.map(d => d.id);
/** Everything an ask names that has to be on stage. */
export const takes = (a: Ask): string[] => a.test.on == 'show' ? a.test.genre ? GENRE[a.test.genre]!.plays : a.test.with ?? [] : [];

/** Everything with an open shelf, in stock or not. */
const onSale = (s: State) => s.depts.flatMap((d, i) => DEPARTMENTS[i]!.products.filter((_, j) => d.shelves[j]!.open).map(p => p.id));
/** The average skill on stage from which a song with 4 stars is asked for. */
const SONG_SKILL = 3;
/** Whether this player could do it now, without buying anything but stock. */
export function possible(s: State, a: Ask): boolean {
  const b = s.band, t = a.test, sold = onSale(s); if (!b) return false;
  if (t.on == 'sold') return sold.includes(t.product);
  if (t.on == 'helped') return s.depts.some(d => d.id == t.shop);
  if (t.on == 'repaired') return s.depts.some(d => d.id == t.shop);
  // luck decides, so only once the band is good enough to get there in a few tries
  if (t.on == 'song') return stageSkill(b) >= SONG_SKILL;
  const at = t.venue ? VENUES.findIndex(v => v.id == t.venue) : 0, all = takes(a), stars = t.stars ?? 1;
  return at < b.venues && all.length <= b.spots && all.every(p => sold.includes(p)) && (!t.find || s.finds.owned.length > 0) && (!t.without || sold.includes(t.without)) && (!t.most || b.spots > t.most)
    // where the next venue is open already, the stars have been reached before
    && (at < b.venues - 1 || starsAt(b, VENUES[at]!) >= stars);
}

// ---- Choosing ----

const FOR_SHOP: Kind[] = ['sell', 'help', 'repair'], KIND_IDS = Object.keys(KINDS) as Kind[];
/** The venues that something on the goals page has to happen at. */
export const venuesAsked = (s: State): string[] => [s.board.request, ...s.board.notes].flatMap(n => { if (!n || isGap(n)) return []; const { test: t, need } = askOf(n)!; return t.on == 'show' && t.venue && n.have < need ? [t.venue] : []; });

/** What each kind could be about. Only genres and venues the player knows, so nothing is given away. */
const about = (s: State, kind: Kind): string[] => {
  const b = s.band!;
  switch (kind) {
    case 'sell': case 'with': return onSale(s);
    case 'help': case 'repair': return s.depts.map(d => d.id);
    case 'genre': return b.genres;
    case 'member': return b.members.map(m => m.id);
    case 'venue': return VENUES.slice(1, b.venues).map(v => v.id);
    default: return [''];
  }
};
/** No luck that could be tried again by closing the game, and the same for the same save. */
const luck = (s: State, salt: number) => { const x = Math.sin(s.stats.seconds * 12.9898 + s.stats.sold * 4.1414 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
const pick = <T>(all: T[], n: number): T | undefined => all[Math.min(all.length - 1, Math.floor(n * all.length))];

/** Whether something on the board asks for the very same, so that nothing counts twice. */
const upAlready = (s: State, a: Ask) => [s.board.request, ...s.board.notes].some(n => n && !isGap(n) && JSON.stringify(askOf(n)!.test) == JSON.stringify(a.test));
/** Never a kind that is up already or was here last, and always something for the shops and something for the band. */
function newNote(s: State, place: number): Note | null {
  const up = s.board.notes.flatMap(n => isGap(n) ? [] : [n.kind as Kind]), was = (s.board.notes[place] as Gap).was, forShop = up.filter(k => FOR_SHOP.includes(k)).length, last = up.length == NOTES - 1;
  const all = KIND_IDS.filter(k => !up.includes(k) && k != was && !(last && forShop == 0 && !FOR_SHOP.includes(k)) && !(forShop == NOTES - 1 && FOR_SHOP.includes(k)))
    .map(kind => ({ kind, of: about(s, kind).filter(of => possible(s, KINDS[kind](of)) && !upAlready(s, KINDS[kind](of))) })).filter(x => x.of.length);
  const it = pick(all, luck(s, place)); return it ? { kind: it.kind, of: pick(it.of, luck(s, place + 9))!, have: 0 } : null;
}
/** Somebody new, until everybody who could come has been. */
function newCaller(s: State): string | null {
  const b = s.board, all = Object.keys(REQUESTS).filter(id => possible(s, REQUESTS[id]!) && !upAlready(s, REQUESTS[id]!)); if (!all.length) return null;
  let fresh = all.filter(id => !b.met.includes(id)); if (!fresh.length) { const last = b.met.at(-1); b.met = b.met.filter(id => !all.includes(id)); fresh = all.length > 1 ? all.filter(id => id != last) : all; }
  const id = pick(fresh, luck(s, 5))!; b.met.push(id); return id;
}

/** Time passes for empty places, and for the next person with a request. */
export function runBoard(s: State, dt: number): void {
  if (!boardOpen(s)) return; const b = s.board;
  b.notes.forEach((n, i) => { if (isGap(n) && (n.left = Math.max(0, n.left - dt)) <= 1e-9) b.notes[i] = newNote(s, i) ?? { left: LATER, was: null }; });
  if (!b.request && !b.caller && (b.next = Math.max(0, b.next - dt)) <= 1e-9 && !(b.caller = newCaller(s))) b.next = LATER;
}

// ---- Counting ----

export type News = { on: 'sold'; product: string; n: number } | { on: 'helped' | 'repaired'; shop: string } | { on: 'song'; stars: number } | { on: 'show'; venue: string; stars: number; genre: string | null; stage: BandMember[] };
function counts(t: Ask['test'], e: News): number {
  if (t.on == 'sold') return e.on == 'sold' && e.product == t.product ? e.n : 0;
  if (t.on == 'song') return e.on == 'song' && e.stars >= t.stars ? 1 : 0;
  if (t.on != 'show') return e.on == t.on && e.shop == t.shop ? 1 : 0;
  if (e.on != 'show') return 0; const on = e.stage.map(m => m.product);
  return e.stars >= (t.stars ?? 1) && (!t.venue || e.venue == t.venue) && (!t.genre || e.genre == t.genre) && (t.with ?? []).every(p => on.includes(p)) && !(t.without && on.includes(t.without)) && on.length <= (t.most ?? 99) && (!t.who || e.stage.some(m => m.id == t.who)) && (!t.find || e.stage.some(m => m.grade == FOUND)) ? 1 : 0;
}
/** Something happened that a note may be about. */
export function tell(s: State, e: News): void {
  for (const n of [s.board.request, ...s.board.notes]) if (n && !isGap(n)) { const a = askOf(n)!; n.have = Math.min(a.need, n.have + counts(a.test, e)); }
}

// ---- What the player does ----

export interface Pinned { note: Note; ask: Ask; done: boolean }
const pinned = (note: Note): Pinned => { const ask = askOf(note)!; return { note, ask, done: note.have >= ask.need }; };
export const requestNow = (s: State) => s.board.request && pinned(s.board.request);
export const noteAt = (s: State, i: number): Pinned | Gap => { const n = s.board.notes[i]!; return isGap(n) ? n : pinned(n); };
/** How many wait to be claimed. */
export const ready = (s: State) => boardOpen(s) ? [s.board.request, ...s.board.notes].filter(n => n && !isGap(n) && pinned(n).done).length : 0;

export function notePays(s: State, note: Note): { cash: number; fame: number } {
  const times = note.kind == null ? REQUEST_PAYS : 1, venue = VENUES[(s.band?.venues ?? 1) - 1]!;
  return { cash: NOTE_CASH[Math.min(DEPARTMENTS.length, Math.max(BOARD_SHOPS, s.depts.length))]! * times, fame: tidy(venue.fame * NOTE_FAME) * times };
}
/** Off the board, done or not. */
export function takeDown(s: State, note: Note): boolean {
  const b = s.board; if (b.request == note) { b.request = null; b.next = NEXT_REQUEST; return true; }
  const i = b.notes.indexOf(note); if (i < 0) return false; b.notes[i] = { left: REFILL, was: note.kind }; return true;
}
export function claimNote(s: State, note: Note): { cash: number; fame: number } | null {
  if (!pinned(note).done) return null; const pay = notePays(s, note); if (!takeDown(s, note)) return null;
  s.cash += pay.cash; s.fame += pay.fame; return pay;
}
/** The answer to whoever is waiting on the street. */
export function answerCaller(s: State, yes: boolean): boolean {
  const b = s.board; if (!b.caller) return false;
  if (yes) b.request = { kind: null, of: b.caller, have: 0 }; else b.next = NEXT_REQUEST; b.caller = null; return true;
}
