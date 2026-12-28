import { KEEPS_UP, MAX_TRAINING, QUICK_TRIP, RESTOCK_AT, STAFF, STAFF_SHOPS, STOCK_UP, TRAINING_COST, TRAINING_GROWTH } from '../content/staff.ts';
import { order, pay, unpack } from './actions.ts';
import { comingTo, deliveryTime, orderSize, quote, saleRate, tidy, vanFree } from './rules.ts';
import { deptDef, type DeptState, type State } from './state.ts';

/** Until then, whoever is at the counter is just standing there. */
export const staffOffered = (s: State) => s.depts.length >= STAFF_SHOPS;
/** Nobody has paid them, so they sleep. */
export const asleep = (s: State, dept: number) => staffOffered(s) && s.depts[dept]!.staff == null;

/** Hiring somebody, or their next training. Null when there is nothing left to teach. */
export function staffCost(s: State, dept: number): number | null {
  const { staff } = s.depts[dept]!, { cost } = STAFF[dept]!;
  return staff == null ? cost : staff >= MAX_TRAINING ? null : tidy(cost * TRAINING_COST * TRAINING_GROWTH ** staff);
}

export function hire(s: State, dept: number): boolean {
  const d = s.depts[dept];
  if (!d || d.staff != null || !staffOffered(s) || !pay(s, staffCost(s, dept)!)) return false;
  d.staff = 0;
  return true;
}

export function train(s: State, dept: number): boolean {
  const d = s.depts[dept], cost = d?.staff == null ? null : staffCost(s, dept);
  if (d?.staff == null || cost == null || !pay(s, cost)) return false;
  d.staff++;
  return true;
}

/** Everything that has landed goes on its shelf. */
export function shelve(s: State, dept: number): void {
  const d = s.depts[dept]!;
  if (d.staff != null) d.shelves.forEach((_, i) => unpack(s, dept, i));
}

/** The shelf to send a free van for, or null when that can wait. */
function nextOrder(s: State, d: DeptState, away: boolean): number | null {
  const all = d.shelves.flatMap((sh, i) => {
    if (!sh.open || comingTo(d, i)) return [];
    const p = deptDef(d).products[i]!, { units, cost } = quote(s, d, p), rate = saleRate(s, d, p);
    return cost > s.cash ? [] : [{ i, full: sh.stock / orderSize(d, p), lasts: sh.stock / rate, trip: deliveryTime(d, p, units), order: units / rate }];
  });
  // away, it is restocks they are short of and not vans, so the dear ones are worth more. Playing, the quick ones go first, or they wait for the long trip
  if (away) return all.filter(x => x.full <= RESTOCK_AT).sort((a, b) => a.full - b.full || b.i - a.i)[0]?.i ?? null;
  const next = all.filter(x => x.full <= RESTOCK_AT || (x.full < 1 && x.lasts <= x.trip)).sort((a, b) => a.full - b.full || a.trip - b.trip)[0];
  if (!next) return null;
  const quick = all.filter(x => x.trip <= next.trip * QUICK_TRIP && x.lasts < next.trip && (x.full <= RESTOCK_AT || (x.full < STOCK_UP && x.trip * KEEPS_UP < x.order))).sort((a, b) => a.trip - b.trip)[0];
  return (quick ?? next).i;
}

/** One moment of work: unpack, then find something to do for every free van. They use the player's cash, prices and vans. most: while the player is away, how many orders they may still place. Returns how many they did. */
export function work(s: State, dept: number, most = Infinity): number {
  const d = s.depts[dept]!; let orders = 0;
  if (d.staff == null) return 0;
  shelve(s, dept);
  while (orders < most && vanFree(d)) {
    const next = nextOrder(s, d, most < Infinity);
    if (next == null || !order(s, dept, next)) break;
    orders++;
  }
  return orders;
}
