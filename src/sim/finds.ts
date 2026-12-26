import { CAST } from '../content/band.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { FIND, FINDS, FLYER_STARS, FOUND, FOUND_PRICE, SIZE, TABLES, type Find, type Table } from '../content/finds.ts';
import { pay } from './actions.ts';
import { canChange, give, putBack } from './band.ts';
import type { State } from './state.ts';

// Rare finds: how the flea market comes to town, digging, and where a find is. Like the shop's actions, everything
// returns whether it happened and changes nothing when it did not.

const shopOf = (product: string) => DEPARTMENTS.findIndex(d => d.products.some(p => p.id == product));
/** What is still to be found on this table: nothing for shops that are not open, and never the same thing twice. */
export const leftOn = (s: State, t: Table): Find[] => FINDS.filter(f => f.rarity == t.rarity && shopOf(f.product) < s.depts.length && !s.finds.owned.includes(f.product));
/** The table a good show at this venue would bring. */
export const tableFrom = (s: State, venue: string): Table | null => { const t = TABLES.find(t => t.venues.includes(venue)); return t && leftOn(s, t).length ? t : null; };
/** Whoever goes to a good show gets a flyer. A newer one brings its own table in place of the one in town. */
export function flyer(s: State, venue: string, stars: number): Table | null {
  const t = stars >= FLYER_STARS ? tableFrom(s, venue) : null;
  if (t) s.finds.market = t.id;
  return t;
}
export const inTown = (s: State): Table | null => TABLES.find(t => t.id == s.finds.market) ?? null;
/** Once the market has been here, its place on the street and the Book stay. */
export const marketKnown = (s: State) => !!s.finds.market || s.finds.owned.length > 0;

export const digPrice = (t: Table, spotted: boolean) => t.price * (spotted ? FOUND_PRICE : 1);
export interface Dug { find: Find; paid: number; /** They found it themselves. */ spotted: boolean }
/** There is always a find. Paid at the end, so nobody pays for a table they did not finish. Then the market leaves. */
export function dig(s: State, rnd: () => number, spotted: boolean): Dug | null {
  const t = inTown(s); if (!t || s.cash < t.price) return null;
  const all = leftOn(s, t), find = all[Math.floor(rnd() * all.length)], paid = digPrice(t, spotted);
  if (!find || !pay(s, paid)) return null;
  s.finds.owned.push(find.product); s.finds.market = null;
  return { find, paid, spotted };
}

// ---- Where a find is ----

export type Place = 'band' | 'window' | null;
/** The only one who can play it. */
export const playerOf = (product: string) => CAST[shopOf(product)]!;
const holder = (s: State, product: string) => s.band?.members.find(m => m.product == product && m.grade == FOUND);
export const whereIs = (s: State, product: string): Place => s.finds.windows.includes(product) ? 'window' : holder(s, product) ? 'band' : null;
export const inWindow = (s: State, dept: number): Find | null => { const p = s.finds.windows.find(p => shopOf(p) == dept); return p ? FIND[p]! : null; };
/** Nobody can take a find from the band while it is away, or hand one over. */
export const canPlace = (s: State, product: string, to: 'band' | 'window'): boolean => {
  const at = whereIs(s, product); if (!s.finds.owned.includes(product) || at == to) return false;
  return to == 'window' ? at != 'band' || canChange(s.band) : canChange(s.band) && s.band.members.some(m => m.id == playerOf(product).id);
};
/** Whatever was in the way is not lost: a musician's own instrument is kept for them, and a find goes back to the Book. */
export function place(s: State, product: string, to: 'band' | 'window'): boolean {
  if (!canPlace(s, product, to)) return false;
  if (to == 'band') return give(s, playerOf(product).id, product, FOUND);
  if (whereIs(s, product) == 'band') putBack(holder(s, product)!);
  s.finds.windows = [...s.finds.windows.filter(p => shopOf(p) != shopOf(product)), product];
  return true;
}

// ---- Digging. Nothing here is saved: a table that is left is still there. ----

/** at: where the treasure is. open: what has been lifted, in order. */
export interface Dig { at: number; open: number[] }
export const newDig = (rnd: () => number): Dig => ({ at: Math.floor(rnd() * SIZE * SIZE), open: [] });
/** What the table looks like under something: 0 the treasure, 1 right beside it, 2 two steps away, 3 further. Diagonal is one step. */
export const clue = (d: Dig, i: number) => Math.min(3, Math.max(Math.abs(i % SIZE - d.at % SIZE), Math.abs(Math.floor(i / SIZE) - Math.floor(d.at / SIZE))));
