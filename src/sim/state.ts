import { DEPARTMENTS } from '../content/departments.ts';
import { FAME_LEVELS } from '../content/fame.ts';
import type { UpgradeId } from '../content/upgrades.ts';

export const SAVE_VERSION = 5;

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
  order: Order | null;
  /** Repairs done here. */
  fixed: number;
  upgrades: Record<UpgradeId, number>;
}

export interface Stats { helped: number; missed: number; ordered: number; unpacked: number; sold: number; /** Repairs of any kind. */ tuned: number; visitors: number; earned: number; seconds: number }

/** Anything that runs in the background. At 0 it waits until the player collects it. */
export interface Timer { total: number; left: number }

export interface BandMember { id: string; skill: number; practice: number; product: string; grade: number; stage: boolean }

export interface BandState {
  name: string;
  /** In order: on the rug from left to right, or on the sofa. */
  members: BandMember[];
  /** Everyone who went solo. They do not come back. */
  gone: string[];
  /** Stage spots and setlist slots opened, and how many venues are open. */
  spots: number;
  slots: number;
  venues: number;
  /** The best ones written so far, best first. The first few are the setlist. */
  songs: { name: string; stars: number }[];
  /** Stars are settled when they leave. Everything is paid on collecting. */
  show: (Timer & { venue: string; stars: number }) | null;
  writing: Timer | null;
  poster: (Timer & { answers: string[] }) | null;
  /** Put up so far, which sets the price. */
  posters: number;
  /** What the last crowd wants to buy. */
  rush: { products: string[]; left: number } | null;
  /** Index into BAND_GOALS. */
  goal: number;
  stats: { shows: number; songs: number; gifts: number; recruits: number };
}

export interface State {
  v: number;
  cash: number;
  fame: number;
  depts: DeptState[];
  goal: { index: number; base: Stats };
  stats: Stats;
  /** Seconds left of the critic's double sales speed. */
  boost: number;
  /** Null until they are caught in the garage. */
  band: BandState | null;
  /** Clock time of the last save, in milliseconds. */
  seen: number;
}

const noStats = (): Stats => ({ helped: 0, missed: 0, ordered: 0, unpacked: 0, sold: 0, tuned: 0, visitors: 0, earned: 0, seconds: 0 });

export function newDept(id: string, stock: number): DeptState {
  const d = DEPARTMENTS.find(d => d.id == id)!;
  return {
    id, order: null, fixed: 0, upgrades: { van: 0, shelves: 0, window: 0 },
    shelves: d.products.map(p => ({ open: p.unlock == 0, stock: p.unlock == 0 ? stock : 0, crate: 0, progress: 0, grade: 0 })),
  };
}

/** $100 buys exactly the first order of ukuleles, so a new player can always restock. */
export function newGame(now: number): State {
  return { v: SAVE_VERSION, cash: 100, fame: 0, depts: [newDept('strings', 5)], goal: { index: 0, base: noStats() }, stats: noStats(), boost: 0, band: null, seen: now };
}

export const deptDef = (d: DeptState) => DEPARTMENTS.find(x => x.id == d.id)!;

export function fameLevel(fame: number): number {
  let l = 0;
  while (l < FAME_LEVELS.length && fame >= FAME_LEVELS[l]!) l++;
  return l;
}
