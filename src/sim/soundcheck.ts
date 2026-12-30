import { FIRST_PASS, FIRST_PLACES, KINDS, OFFER, PLACES, ROWS, SPARES, SPLIT, TOP, TRADE, type Box, type Cell, type Player } from '../content/boxes.ts';
import type { Boost } from '../content/genres.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { MEMBERS } from '../content/band.ts';
import { fameLevel, type BandState, type CheckState, type State } from './state.ts';

// The sound check: a row for everybody on stage, with places for boxes. A pass buys a box, and what the rows end with is the band's
// Sound (src/sim/band.ts). A row belongs to a spot on the stage and not to a person, and nothing on the board ever moves by itself.
// Shows settle their stars when the band leaves, so the board can be changed at any time.

export const newCheck = (): CheckState => ({ cells: Array.from({ length: ROWS }, () => Array.from({ length: PLACES }, () => null)), spare: [], drawn: 0, traded: 0, offer: null });

// ---- Adding it up ----

/** What every box adds, what other rows and the genre's boost do to a row, and what every row and all of them come to. Rows can have different lengths. */
export function work(people: Player[], cells: Cell[][], boost: Boost | null = null) {
  const added = cells.map(r => r.map(() => 0)), from = people.map(() => 0);
  people.forEach((p, row) => cells[row]!.forEach((b, col) => {
    if (!b) return; const l = b.level - 1;
    added[row]![col] = KINDS[b.k]!.adds({ p, row, col, l, cells, added });
    if (b.k == 'fuzz') for (const x of [row - 1, row + 1]) if (x >= 0 && x < people.length) from[x]! -= 1;
    if (b.k == 'splitter' && row + 1 < people.length) from[row + 1]! += Math.floor(added[row]!.slice(0, col).reduce((n, x) => n + x, 0) * SPLIT[l]!);
  }));
  const gains = boost?.gains({ people, cells, added }) ?? [], extra = people.map((_, i) => gains.reduce((n, g) => n + (g.row == i ? g.n : 0), 0));
  const out = people.map((p, i) => Math.max(0, p.start + from[i]! + extra[i]! + added[i]!.reduce((n, x) => n + x, 0)));
  return { added, from, /** What the boost adds to every row. */ extra, gains, out, total: out.reduce((n, x) => n + x, 0) };
}

/** How many places a row has. None while there is no spot on stage for it. */
export const placesIn = (b: { spots: number; gear: Pick<BandState['gear'], 'amps'> }, row: number) => row < b.spots ? row < b.gear.amps ? PLACES : FIRST_PLACES : 0;
/** The part of the board that can be heard: rows with somebody in them. */
export const heardCells = (b: BandState, people: number): Cell[][] => b.check.cells.slice(0, people).map((r, i) => r.slice(0, placesIn(b, i)));

// ---- Passes ----

/** One for every Fame Level from the first on, and those that were traded for. */
export const passes = (s: State) => s.band ? Math.max(0, fameLevel(s.fame) - FIRST_PASS + 1) + s.band.check.traded - s.band.check.drawn : 0;
export const shelfFull = (b: BandState) => b.check.spare.length >= SPARES;
/** Every box that could turn up. A shop's own needs its musician. */
export function pool(s: State): string[] {
  const level = fameLevel(s.fame), shops = s.band!.members.map(m => DEPARTMENTS.find(d => d.products.some(p => p.id == MEMBERS[m.id]!.plays))!.id);
  return Object.entries(KINDS).filter(([, k]) => k.from <= level && (!k.shop || shops.includes(k.shop))).map(([id]) => id);
}
/** Looks at what a pass brings. The same boxes are there until one is taken, so there is no point in looking again. */
export function look(s: State, rnd: () => number): boolean {
  const b = s.band; if (!b || passes(s) < 1 || shelfFull(b)) return false;
  if (!b.check.offer) { const left = pool(s); b.check.offer = Array.from({ length: OFFER }, () => left.splice(Math.floor(rnd() * left.length), 1)[0]!); }
  return true;
}
/** Keeps one of them. It goes on the shelf. */
export function take(s: State, k: string): boolean {
  const c = s.band?.check; if (!c?.offer?.includes(k) || shelfFull(s.band!)) return false;
  c.spare.push({ k, level: 1 }); c.offer = null; c.drawn++;
  return true;
}
/** Gives these spares away for a new pass. */
export function tradeIn(b: BandState, which: number[]): boolean {
  const c = b.check; if (new Set(which).size != TRADE || which.length != TRADE || !which.every(i => c.spare[i])) return false;
  c.spare = c.spare.filter((_, i) => !which.includes(i)); c.traded++;
  return true;
}

// ---- Moving boxes ----

export const joins = (a: Box, b: Box) => a.k == b.k && a.level == b.level && a.level < TOP;
export const join = (b: Box): Box => ({ k: b.k, level: b.level + 1 });
/** Where a box can be: on the board, or on the shelf without a row. */
export interface Place { row: number | null; at: number }
export const boxAt = (b: BandState, p: Place): Cell => (p.row == null ? b.check.spare[p.at] : b.check.cells[p.row]?.[p.at]) ?? null;
const isPlace = (b: BandState, p: Place) => p.at >= 0 && p.at < (p.row == null ? SPARES : placesIn(b, p.row));
/** Every box there is, with where it is. */
export const allBoxes = (b: BandState): { box: Box; at: Place }[] => [...b.check.cells.flatMap((r, row) => r.map((box, at) => ({ box, at: { row, at } as Place }))), ...b.check.spare.map((box, at) => ({ box, at: { row: null, at } as Place }))].flatMap(x => x.box ? [{ box: x.box, at: x.at }] : []);
/** There is another one like it to join it with. */
export const hasTwin = (b: BandState, box: Box) => allBoxes(b).some(x => x.box != box && joins(x.box, box));

/** Puts a box somewhere else. It joins one like it, and trades places with any other. */
export function shift(b: BandState, from: Place, to: Place): 'moved' | 'joined' | null {
  const one = boxAt(b, from), other = boxAt(b, to), c = b.check;
  if (!one || !isPlace(b, to) || from.row == to.row && from.at == to.at || !other && from.row == null && to.row == null) return null;
  const joined = !!other && joins(one, other), put = (p: Place, x: Cell) => { if (p.row != null) c.cells[p.row]![p.at] = x; else if (x) c.spare[Math.min(p.at, c.spare.length)] = x; else c.spare.splice(p.at, 1); };
  put(to, joined ? join(other) : one); put(from, joined ? null : other);
  return joined ? 'joined' : 'moved';
}
/** Two people on stage trade rows. The boxes stay. */
export function swapRows(b: BandState, one: number, other: number): boolean {
  const on = b.members.filter(m => m.stage), x = on[one], y = on[other]; if (!x || !y || x == y) return false;
  const i = b.members.indexOf(x), j = b.members.indexOf(y); [b.members[i], b.members[j]] = [y, x];
  return true;
}
