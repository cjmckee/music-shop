import { useEffect, useReducer } from 'preact/hooks';
import type { Copy } from './offline/backup.ts';
import { chooseSongs, offline } from './offline/songs.ts';
import { hush, onMusicChange, setMusic } from './audio/music.ts';
import { setSound, START_VOLUME } from './audio/sound.ts';
import type { VisitorId } from './content/visitors.ts';
import type { Actor } from './scene/crowd.ts';
import type { Find, Table } from './content/finds.ts';
import type { AwayReport } from './sim/advance.ts';
import type { Album, NewSong, ShowResult } from './sim/band.ts';
import { boardOpen } from './sim/board.ts';
import { marketKnown, type Dig } from './sim/finds.ts';
import type { Request } from './sim/requests.ts';
import type { Place } from './sim/soundcheck.ts';
import { isNewer, parseSave } from './sim/save.ts';
import { newGame, type Note, type State } from './sim/state.ts';
import { cardsHere, type NewCard, type TourResult } from './sim/tours.ts';
import type { Offer } from './sim/visitors.ts';

// The one place that holds the running game and what the interface is showing.

export type Sheet =
  | { kind: 'dept'; dept: number; /** Where it opens. */ tab?: 'staff' }
  | { kind: 'build' }
  | { kind: 'request'; actor: Actor; request: Request }
  | { kind: 'fix'; actor: Actor }
  | { kind: 'empty'; actor: Actor }
  | { kind: 'visitor'; actor: Actor; id: VisitorId; offer: Offer | null }
  | { kind: 'meet' }
  | { kind: 'shows' }
  /** back, also for gear: opened from the sound check, which is where closing it leads. */
  | { kind: 'member'; id: string; back?: true }
  /** Who changes places with this person. null: who takes the empty spot. */
  | { kind: 'swap'; id: string | null }
  | { kind: 'spot' }
  /** What can be bought for the garage. */
  | { kind: 'gear'; back?: true }
  | { kind: 'genres' }
  | { kind: 'kiosk' }
  /** Someone came with a new shop. */
  | { kind: 'joined'; id: string }
  /** Everyone on the sofa, when there are too many to tap. */
  | { kind: 'sofa' }
  | { kind: 'review'; result: ShowResult }
  | { kind: 'market' }
  /** junk: what lies on the table. */
  | { kind: 'dig'; table: Table; dig: Dig; junk: string[]; found?: Find }
  /** Something from the Book. fresh: it was dug up a moment ago. */
  | { kind: 'find'; find: Find; fresh?: boolean }
  /** Something on the goals page. */
  | { kind: 'note'; note: Note }
  /** Somebody on the street with a request. */
  | { kind: 'asked'; actor: Actor; id: string }
  | { kind: 'jam' }
  | { kind: 'song'; song: NewSong }
  /** fresh: it was finished a moment ago. */
  | { kind: 'album'; album: Album; fresh?: boolean }
  /** The one that is filling up. */
  | { kind: 'filling' }
  /** A postcard. fresh: it was in the mailbox. */
  | { kind: 'card'; at: NewCard; fresh?: boolean }
  /** Back from a tour. */
  | { kind: 'tour'; result: TourResult }
  /** Several Fame Levels at once. */
  | { kind: 'levels'; from: number; to: number }
  | { kind: 'away'; report: AwayReport }
  | { kind: 'settings' }
  /** What fame brings, and what opens next. */
  | { kind: 'fame' }
  /** The sound check: what Sound is made of, and the boxes that add to it. */
  | { kind: 'sound' }
  /** The boxes a pass brings. */
  | { kind: 'offer' }
  /** How to get the icon on an iPhone. */
  | { kind: 'home' }
  /** The first time that icon is opened: bring the shop from the browser. */
  | { kind: 'bring' }
  /** The recovery code, once there is a shop that would be missed. */
  | { kind: 'code' }
  /** The shops a recovery code finds, newest first. Null while looking. lost: there is no shop here. both: there is one here as well, and another device saved one too. */
  | { kind: 'shops'; why: 'lost' | 'both' | 'older' | 'code'; code: string; copies: Copy[] | null };

/** A place at the sound check, as it is written on the screen. */
export const placeOf = (at: string): Place => { const [row, i] = at.split(','); return { row: row == 's' ? null : +row!, at: +i! }; };

export interface Pop { id: number; text: string; x: number; y: number; fame: boolean }

const SAVE_KEY = 'music-shop-save', SETTINGS_KEY = 'music-shop-settings';
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };

/** The pages of the Book. */
export type Page = 'goals' | 'finds' | 'albums' | 'cards';

export const ui = {
  tab: 'shop' as 'shop' | 'band' | 'book', /** The page of the Book. */ page: 'goals' as Page,
  /** How far the opening has got. */ card: 0,
  sheet: null as Sheet | null, toast: '', /** The cat says it. */ byCat: false, pops: [] as Pop[],
  /** In hand at the sound check: "row,place" for a box on the board, "s,place" for one on the shelf, "p,row" for a person. */
  hold: null as string | null, /** And on its way to somewhere, under a finger. */ dragging: false,
  /** The spares picked to trade in, while somebody is picking. */ giving: null as number[] | null,
  /** How loud, 0 to 1. 0 is off. */
  sound: START_VOLUME, music: START_VOLUME,
  /** Keep the songs on the phone. Missing until the player chooses, see offline/songs.ts. */
  offline: undefined as boolean | undefined,
  /** Playtest only: how many game seconds pass per real second. */
  speed: 1,
  /** False when this browser refuses to store the save. */
  saving: true,
  /** The save belongs to a newer version of the game. Everything stops, and nothing is saved any more. */
  outdated: false,
  /** A newer version of the game is ready to start. */ fresh: false, /** And the player closed the banner that says so. */ later: false,
};

function loadSave(): State | null {
  const raw = read(SAVE_KEY);
  if (raw == null) return null;
  let s: State | null = null;
  try { const d = JSON.parse(raw); if (isNewer(d)) { ui.outdated = true; return null; } s = parseSave(d); } catch { /* handled below */ }
  if (!s) { write(SAVE_KEY + '-unreadable', raw); ui.toast = 'Your save could not be read. A copy was kept.'; }
  return s;
}

/** False for somebody who has never played here. */
export const hadSave = read(SAVE_KEY) != null;
const loaded = loadSave();
/** There was no shop here, or none that could be read. */
export const startedNew = !loaded && !ui.outdated;
export let state: State = loaded ?? newGame(Date.now());
/** Before there were sliders, sound was only on or off. */
const volume = (v: unknown) => v === false ? 0 : typeof v == 'number' ? Math.min(1, Math.max(0, v)) : START_VOLUME;
try { const v = JSON.parse(read(SETTINGS_KEY) ?? '{}'); ui.sound = volume(v.sound); ui.music = volume(v.music); if (typeof v.offline == 'boolean') ui.offline = v.offline; } catch { /* defaults */ }
setSound(ui.sound); setMusic(ui.outdated ? 0 : ui.music); chooseSongs(ui.offline, !ui.outdated && ui.music > 0);

const listeners = new Set<() => void>();
export const notify = () => listeners.forEach(f => f());
onMusicChange(notify); offline.listen(notify);
export function useGame() { const [, redraw] = useReducer((n: number) => n + 1, 0); useEffect(() => { const f = () => redraw(undefined as never); listeners.add(f); return () => { listeners.delete(f); }; }, []); return state; }

/** Another tab may be running a newer version, so look before every write. */
const newerStored = () => { try { return isNewer(JSON.parse(read(SAVE_KEY) ?? 'null')); } catch { return false; } };
function stop() { ui.outdated = true; ui.sheet = null; ui.toast = ''; setMusic(0); chooseSongs(ui.offline, false); notify(); }
export function save() { if (ui.outdated) return; if (newerStored()) return stop(); ui.saving = write(SAVE_KEY, JSON.stringify(state)); }
export function saveSettings() { setSound(ui.sound); setMusic(ui.music); chooseSongs(ui.offline, ui.music > 0); write(SETTINGS_KEY, JSON.stringify({ sound: ui.sound, music: ui.music, offline: ui.offline })); }
export function replaceState(s: State) { state = s; save(); notify(); }
/** Another tab may have played on while this one was hidden. Take over from it, not from an old copy. */
export function takeNewerSave() { const s = loadSave(); if (ui.outdated) stop(); if (s && s.seen > state.seen) state = s; }

/** Songwriting and repairs are played by ear, so the music makes room for them. */
export function open(sheet: Sheet | null) { ui.sheet = sheet; ui.hold = ui.giving = null; ui.dragging = false; hush(sheet?.kind == 'jam' || sheet?.kind == 'fix'); if (sheet) ui.toast = ''; notify(); }

/** The Band tab only exists once there is a band. */
export const onBand = () => ui.tab == 'band' && !!state.band;
/** The Book comes with its first page. That is mostly the albums, because the first songs are soon replaced. */
export const hasBook = () => pages().length > 0;
/** The goals from the third shop on, or a flyer before that. The finds, the albums and the postcards once there is something in them. */
export const pages = (): Page[] => !state.band ? [] : [...(boardOpen(state) || marketKnown(state) ? ['goals' as const] : []), ...(state.finds.owned.length ? ['finds' as const] : []), ...(state.band.kept.length ? ['albums' as const] : []), ...(cardsHere(state.band) ? ['cards' as const] : [])];
export const onBook = () => ui.tab == 'book' && hasBook();
export const onStreet = () => !onBand() && !onBook();
/** The Book always opens on the goals. */
export function show(tab: typeof ui.tab, page: Page = 'goals') { ui.tab = tab; ui.page = page; ui.toast = ''; notify(); }

let toastTimer = 0;
/** byCat: with the cat's face beside it. */
export function toast(text: string, byCat = false) { ui.toast = text; ui.byCat = byCat; clearTimeout(toastTimer); toastTimer = window.setTimeout(() => { ui.toast = ''; notify(); }, 3200); notify(); }

let popId = 0;
export function pop(text: string, x: number, y: number, fame = false) {
  const p = { id: ++popId, text, x, y, fame }; ui.pops.push(p); notify();
  setTimeout(() => { ui.pops = ui.pops.filter(q => q != p); notify(); }, 1000);
}
