import { BOOST_SECONDS, COFFEE_FAME, ROADIE_MIN, TEACHER_MIN, type VisitorId } from '../content/visitors.ts';
import { tell } from './board.ts';
import { unitPrice } from './rules.ts';
import { deptDef, type State } from './state.ts';

/** Visitors who would have something useful to do right now. */
export function visitorsFor(s: State): VisitorId[] {
  const list: VisitorId[] = [];
  if (s.depts.some(d => d.orders.some(o => o.left > ROADIE_MIN))) list.push('roadie');
  if (teacherOffers(s).length) list.push('teacher');
  if (s.boost <= 0 && s.depts.some(d => d.shelves.some(sh => sh.stock > 0))) list.push('critic');
  return list;
}

/** Roadie: the van arrives at once. */
export function rushDelivery(s: State, dept: number, shelf: number): boolean {
  const o = s.depts[dept]?.orders.find(o => o.shelf == shelf);
  if (!o) return false;
  o.left = 0; s.stats.visitors++;
  return true;
}

export interface Offer { dept: number; shelf: number }
export const teacherOffers = (s: State): Offer[] => s.depts.flatMap((d, dept) => d.shelves.flatMap((sh, shelf) => sh.open && sh.stock >= TEACHER_MIN ? [{ dept, shelf }] : []));

/** Music teacher: buys everything on one shelf at the normal price. Returns the cash. */
export function sellShelf(s: State, { dept, shelf }: Offer): number {
  const d = s.depts[dept], sh = d?.shelves[shelf];
  if (!d || !sh || sh.stock < 1) return 0;
  const units = sh.stock, cash = units * unitPrice(deptDef(d).products[shelf]!, sh.grade);
  sh.stock = 0; sh.progress = 0; s.cash += cash; s.fame += units; s.stats.sold += units; s.stats.earned += cash; s.stats.visitors++; tell(s, { on: 'sold', product: deptDef(d).products[shelf]!.id, n: units });
  return cash;
}

/** Critic: everything sells faster for a while. */
export function rave(s: State) { s.boost = BOOST_SECONDS; s.stats.visitors++; }

/** For a visitor who finds nothing to do. */
export function coffee(s: State): number { s.fame += COFFEE_FAME; s.stats.visitors++; return COFFEE_FAME; }
