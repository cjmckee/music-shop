import type { Box, Cell } from '../content/boxes.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { NO_KIOSK, type GearId, type KioskId } from '../content/extras.ts';
import { FAME_LEVELS } from '../content/fame.ts';
import type { UpgradeId } from '../content/upgrades.ts';
import { newBoard } from './board.ts';

export const SAVE_VERSION = 24;

export interface ShelfState {
  open: boolean;
  stock: number;
  /** Units delivered and waiting to be unpacked. */
  crate: number;
  /** Progress towards the next automatic sale, which happens at 1. Starts a little above or below 0. */
  progress: number;
  /** Quality, an index into GRADES. */
  grade: number;
}

export interface Order {
  shelf: number;
  units: number;
  total: number;
  left: number;
}

export interface DeptState {
  id: string;
  shelves: ShelfState[];
  /** On their way, one for each van and never two for the same shelf. */
  orders: Order[];
  /** 1, or 2 once the second one is bought. */
  vans: number;
  /** Repairs done here. */
  fixed: number;
  /** Times the person at the counter was trained. Null until they are hired. */
  staff: number | null;
  upgrades: Record<UpgradeId, number>;
}

export interface Stats { helped: number; missed: number; ordered: number; unpacked: number; sold: number; /** Repairs of any kind. */ tuned: number; visitors: number; earned: number; seconds: number }

/** Anything that runs in the background. At 0 it waits until the player collects it. */
export interface Timer { total: number; left: number }

/** spare: the instrument from the shop they put down while they play a find. */
export interface BandMember { id: string; skill: number; practice: number; product: string; /** FOUND for a find. */ grade: number; stage: boolean; spare?: { product: string; grade: number } }

/** Rare finds are known by the product they are. A find that is with nobody and in no window is only in the Book. */
export interface FindsState { /** In the order they were found. */ owned: string[]; /** On show, one for each shop at most. */ windows: string[]; /** The table that is in town. */ market: string | null; /** For that table, by somebody who is still digging. */ paid: boolean; /** How far down the Book's own goals. */ goal: number }

/** Something somebody asks for. kind: null for a request, which is known by its id. of: what the game filled in. have: how far along it is. */
export interface Note { kind: string | null; of: string; have: number }
/** An empty place on the board. left: seconds until the next note. was: the kind that hung there. */
export interface Gap { left: number; was: string | null }
export interface BoardState { notes: (Note | Gap)[]; request: Note | null; /** The request of whoever is waiting on the street for an answer. */ caller: string | null; /** Seconds until somebody comes with one. */ next: number; /** Requests that have been here, so that the others come first. */ met: string[] }

/** stars: when it was new. plays: shows it has been played at, which wear it out. */
export interface Song { name: string; stars: number; plays: number }

/** The sound check: src/sim/soundcheck.ts. */
export interface CheckState {
  /** A row for every spot on stage there can be, and every place an amp can open. */
  cells: Cell[][];
  /** On the shelf. */
  spare: Box[];
  /** Passes that were spent, and passes from trading boxes in. */
  drawn: number;
  traded: number;
  /** What the next pass brings, once somebody has looked. */
  offer: string[] | null;
}

export interface BandState {
  name: string;
  /** In order: on the rug from left to right, or on the sofa. */
  members: BandMember[];
  /** Stage spots and setlist slots opened, and how many venues are open. */
  spots: number;
  slots: number;
  venues: number;
  /** The setlist, oldest first. Never more than there are slots. */
  songs: Song[];
  /** Old songs in the order they were replaced. Every five of them are an album. */
  kept: Pick<Song, 'name' | 'stars'>[];
  /** Genres played so far, by id. The player only knows the names of these. */
  genres: string[];
  /** Stars are settled when they leave. Everything is paid on collecting. songs: the names of those they left with. */
  show: (Timer & { venue: string; stars: number; songs: string[] }) | null;
  writing: Timer | null;
  /** Away for longer, never during a show. What it pays is settled when they leave. mailed: the postcard from half way has been sent. */
  tour: (Timer & { route: string; cash: number; fame: number; songs: string[]; mailed: boolean }) | null;
  /** Postcards received from each route. */
  cards: Record<string, number>;
  /** The ones still in the mailbox, oldest first. card: its place on the route. */
  mail: { route: string; card: number }[];
  /** Levels of what was bought for the garage. */
  gear: Record<GearId, number>;
  /** The boxes between the band and the speakers. */
  check: CheckState;
  /** What the last crowd wants to buy. */
  rush: { products: string[]; left: number } | null;
  /** Index into BAND_GOALS. */
  goal: number;
  stats: { shows: number; songs: number; gifts: number; /** Songs with 5 stars. */ hits: number; tours: number; /** Good enough at the last venue, which opens nothing that would show it. */ finale: number };
}

export interface State {
  v: number;
  cash: number;
  fame: number;
  /** The last Fame Level the player was told about. */
  level: number;
  depts: DeptState[];
  goal: { index: number; base: Stats };
  stats: Stats;
  /** Seconds left of the critic's double sales speed. */
  boost: number;
  /** Null until they are caught in the garage. */
  band: BandState | null;
  /** Levels of what was bought at the kiosk. */
  kiosk: Record<KioskId, number>;
  finds: FindsState;
  board: BoardState;
  /** What the cat has said already, from src/content/cat.ts. */
  tips: string[];
  /** Clock time of the last save, in milliseconds. */
  seen: number;
}

const noStats = (): Stats => ({ helped: 0, missed: 0, ordered: 0, unpacked: 0, sold: 0, tuned: 0, visitors: 0, earned: 0, seconds: 0 });

export function newDept(id: string, stock: number): DeptState {
  const d = DEPARTMENTS.find(d => d.id == id)!;
  return {
    id, orders: [], vans: 1, fixed: 0, staff: null, upgrades: { van: 0, shelves: 0, window: 0 },
    shelves: d.products.map(p => ({ open: p.unlock == 0, stock: p.unlock == 0 ? stock : 0, crate: 0, progress: 0, grade: 0 })),
  };
}

/** $100 buys exactly the first order of ukuleles, so a new player can always restock. */
export function newGame(now: number): State {
  return { v: SAVE_VERSION, cash: 100, fame: 0, level: 1, depts: [newDept('strings', 5)], goal: { index: 0, base: noStats() }, stats: noStats(), boost: 0, band: null, kiosk: { ...NO_KIOSK }, finds: { owned: [], windows: [], market: null, paid: false, goal: 0 }, board: newBoard(), tips: [], seen: now };
}

export const deptDef = (d: DeptState) => DEPARTMENTS.find(x => x.id == d.id)!;

/** Asked for many times a second and nearly always the same, so looking starts at the last answer. */
let last = 1;
export function fameLevel(fame: number): number {
  while (last < FAME_LEVELS.length && fame >= FAME_LEVELS[last]!) last++;
  while (last > 0 && fame < FAME_LEVELS[last - 1]!) last--;
  return last;
}
