import { saleRate, unitPrice } from './rules.ts';
import { deptDef, type State } from './state.ts';

export type SimEvent =
  | { type: 'sale'; dept: number; shelf: number; units: number; cash: number }
  | { type: 'delivered'; dept: number; shelf: number };

/** Sales stop after this long away. Deliveries always finish. */
export const OFFLINE_CAP = 4 * 3600;
const STEP = 1;

function step(s: State, dt: number, events: SimEvent[]) {
  s.depts.forEach((d, i) => {
    const def = deptDef(d);
    d.shelves.forEach((sh, j) => {
      if (!sh.open || sh.stock <= 0) return;
      const p = def.products[j]!;
      sh.progress += dt * saleRate(s, d, p);
      const units = Math.min(sh.stock, Math.floor(sh.progress));
      if (units <= 0) return;
      sh.progress = sh.stock > units ? sh.progress - units : 0;
      const cash = units * unitPrice(p, sh.grade);
      sh.stock -= units; s.cash += cash; s.fame += units; s.stats.sold += units; s.stats.earned += cash;
      events.push({ type: 'sale', dept: i, shelf: j, units, cash });
    });
    deliver(s, i, dt, events);
  });
}

function deliver(s: State, i: number, dt: number, events: SimEvent[]) {
  const d = s.depts[i]!, o = d.order;
  if (!o || (o.left -= dt) > 1e-9) return;
  d.shelves[o.shelf]!.crate += o.units; d.order = null; events.push({ type: 'delivered', dept: i, shelf: o.shelf });
}

/** The one clock of the game. Live play, time away, tests and the balance tool all use it. */
export function advance(s: State, seconds: number): SimEvent[] {
  const events: SimEvent[] = [];
  s.stats.seconds += seconds;
  for (let left = seconds; left > 1e-9; left -= STEP) step(s, Math.min(STEP, left), events);
  return events;
}

export interface AwayReport { seconds: number; capped: boolean; units: number; cash: number; crates: number }

/** Catch up after time away. A clock that moved backwards counts as no time at all. */
export function catchUp(s: State, now: number): AwayReport {
  const seconds = Math.max(0, (now - s.seen) / 1000), counted = Math.min(seconds, OFFLINE_CAP);
  s.seen = now;
  const events = advance(s, counted);
  if (seconds > counted) s.depts.forEach((_, i) => deliver(s, i, seconds - counted, events));
  const sales = events.filter(e => e.type == 'sale');
  return {
    seconds, capped: seconds > counted, units: sales.reduce((n, e) => n + e.units, 0), cash: sales.reduce((n, e) => n + e.cash, 0),
    crates: s.depts.reduce((n, d) => n + d.shelves.filter(x => x.crate > 0).length, 0),
  };
}
