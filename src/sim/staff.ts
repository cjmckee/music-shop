import { MAX_TRAINING, RESTOCK_AT, STAFF, STAFF_SHOPS, TRAINING_COST, TRAINING_GROWTH } from '../content/staff.ts';
import { order, pay, unpack } from './actions.ts';
import { comingTo, orderSize, quote, tidy, vanFree } from './rules.ts';
import { deptDef, type State } from './state.ts';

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

/** One moment of work: unpack, then send every free van for the emptiest shelf. They use the player's cash, prices and vans. Returns how many orders they placed, never more than most. */
export function work(s: State, dept: number, most = Infinity): number {
  const d = s.depts[dept]!; let orders = 0;
  if (d.staff == null) return 0;
  shelve(s, dept);
  while (orders < most && vanFree(d)) {
    const def = deptDef(d), full = d.shelves.map((sh, i) => sh.stock / orderSize(d, def.products[i]!));
    // on a tie, the dearer one first
    const next = d.shelves.map((_, i) => i).filter(i => d.shelves[i]!.open && !comingTo(d, i) && full[i]! <= RESTOCK_AT && quote(s, d, def.products[i]!).cost <= s.cash).sort((a, b) => full[a]! - full[b]! || b - a)[0];
    if (next == null || !order(s, dept, next)) break;
    orders++;
  }
  return orders;
}
