import { LAMP_HOURS } from '../content/extras.ts';
import { OPEN_HOURS } from '../content/fame.ts';
import { runBoard, tell } from './board.ts';
import { shelve, work } from './staff.ts';
import { saleRate, unitPrice } from './rules.ts';
import { sendMail } from './tours.ts';
import { deptDef, type State } from './state.ts';

export type SimEvent =
  | { type: 'sale'; dept: number; shelf: number; units: number; cash: number }
  | { type: 'delivered'; dept: number; shelf: number }
  /** mail: a postcard from half way. */
  | { type: 'show' | 'song' | 'tour' | 'mail' };

/** Sales stop after this long away. Deliveries and everything the band is doing always finish. */
export const OFFLINE_CAP = OPEN_HOURS * 3600;
/** Street lamps keep the shops open for longer. */
export const openFor = (s: State) => OFFLINE_CAP + LAMP_HOURS * 3600 * s.kiosk.lamps;
const STEP = 1;

/** Sales come at uneven moments, up to about 1.7 times the average gap, but average out exactly. Repeatable, so tests are too. */
const UNEVEN = .35;
const jitter = (sold: number, shelf: number) => { const x = Math.sin(sold * 12.9898 + shelf * 78.233) * 43758.5453; return (x - Math.floor(x) - .5) * 2 * UNEVEN; };

/** solo: while the player is away, how many restocks the staff of each shop have left. Without it they never stop. */
function step(s: State, dt: number, events: SimEvent[], held: string | null, solo: number[] | null) {
  s.depts.forEach((d, i) => {
    const def = deptDef(d);
    d.shelves.forEach((sh, j) => {
      const p = def.products[j]!, spare = sh.stock - (p.id == held ? 1 : 0);
      if (!sh.open || spare <= 0) return;
      sh.progress += dt * saleRate(s, d, p);
      const units = Math.min(spare, Math.floor(sh.progress));
      if (units <= 0) return;
      sh.progress = spare > units ? sh.progress - units + jitter(s.stats.sold, j) : 0;
      const cash = units * unitPrice(p, sh.grade);
      sh.stock -= units; s.cash += cash; s.fame += units; s.stats.sold += units; s.stats.earned += cash; tell(s, { on: 'sold', product: p.id, n: units });
      events.push({ type: 'sale', dept: i, shelf: j, units, cash });
    });
    deliver(s, i, dt, events);
    const orders = work(s, i, solo?.[i]); if (solo) solo[i]! -= orders;
  });
  s.boost = Math.max(0, s.boost - dt);
  const b = s.band;
  if (b?.rush && (b.rush.left -= dt) <= 1e-9) b.rush = null;
  runBand(s, dt, events); runBoard(s, dt);
}

/** Shows, songs and tours. A finished one stays at 0 until the player collects it. */
function runBand(s: State, dt: number, events: SimEvent[]) {
  const b = s.band;
  if (!b) return;
  for (const [type, t] of [['show', b.show], ['song', b.writing], ['tour', b.tour]] as const) {
    if (!t || t.left <= 0) continue; const done = (t.left -= dt) <= 1e-9; if (done) t.left = 0;
    if (type == 'tour' && sendMail(b)) events.push({ type: 'mail' }); if (done) events.push({ type });
  }
}

function deliver(s: State, i: number, dt: number, events: SimEvent[]) {
  const d = s.depts[i]!;
  d.orders = d.orders.filter(o => {
    if ((o.left -= dt) > 1e-9) return true;
    d.shelves[o.shelf]!.crate += o.units; events.push({ type: 'delivered', dept: i, shelf: o.shelf });
  });
}

/**
 * The one clock of the game. Live play, time away, tests and the balance tool all use it.
 * held: a product being offered to a customer right now. Its last unit is not sold to anyone else. solo: see step.
 */
export function advance(s: State, seconds: number, held: string | null = null, solo: number[] | null = null): SimEvent[] {
  const events: SimEvent[] = [];
  s.stats.seconds += seconds;
  for (let left = seconds; left > 1e-9; left -= STEP) step(s, Math.min(STEP, left), events, held, solo);
  return events;
}

export interface AwayReport { seconds: number; capped: boolean; /** Hours the shops stayed open, at most. */ hours: number; units: number; cash: number; crates: number; /** Orders the staff of each shop placed by themselves. */ restocked: number[]; /** A postcard came. */ mail: boolean }

/** Catch up after time away. A clock that moved backwards counts as no time at all. */
export function catchUp(s: State, now: number, held: string | null = null): AwayReport {
  const seconds = Math.max(0, (now - s.seen) / 1000), counted = Math.min(seconds, openFor(s));
  s.seen = now;
  // everyone starts afresh each time the player leaves
  const trained = s.depts.map(d => d.staff ?? 0), solo = [...trained], events = advance(s, counted, held, solo);
  if (seconds > counted) { s.depts.forEach((_, i) => { deliver(s, i, seconds - counted, events); shelve(s, i); }); runBand(s, seconds - counted, events); runBoard(s, seconds - counted); }
  const sales = events.filter(e => e.type == 'sale');
  return {
    seconds, capped: seconds > counted, hours: openFor(s) / 3600, units: sales.reduce((n, e) => n + e.units, 0), cash: sales.reduce((n, e) => n + e.cash, 0),
    crates: s.depts.reduce((n, d) => n + d.shelves.filter(x => x.crate > 0).length, 0),
    restocked: trained.map((n, i) => n - solo[i]!), mail: events.some(e => e.type == 'mail'),
  };
}
