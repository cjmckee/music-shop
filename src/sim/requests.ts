import { PRODUCTS } from '../content/departments.ts';
import { BENCH_WAIT } from '../content/extras.ts';
import { FAME_CROWD, PATIENCE } from '../content/fame.ts';
import { NOT_FOR_SALE } from '../content/text.ts';
import { deptDef, type State } from './state.ts';

/**
 * Average seconds between customers who want help at a single shop with every spot free.
 * The first few come quickly so a new player has something to tap.
 */
export const REQUEST_EVERY = 18;
/** The first is when somebody stands there, the others are the time until the next one is on their way. */
export const FIRST_REQUESTS = [2.5, 9, 14];
/** Chance that a customer brings a repair instead of a question, from fame level 2. */
export const REPAIR_CHANCE = .3;
/** Seconds before someone gives up waiting. */
export const patience = (s: State) => PATIENCE + BENCH_WAIT * s.kiosk.benches;
/** Waiting spots in front of each shop. */
export const SPOTS = 3;
/**
 * How fast new customers come, compared with one shop and every spot free. Free spots bring them in, so helping
 * someone speeds up the next. Each extra shop adds a third, not double, so a long street stays playable. Fame adds a little more.
 */
export const requestSpeed = (shops: number, empty: number, level: number) => empty / (shops * SPOTS) * (1 + (shops - 1) / 3) * (1 + FAME_CROWD * (level - 1));

export interface Request { wanted: string; clue: string; choices: string[] }

export const shuffled = <T>(a: T[], rnd: () => number): T[] => a.map(v => [rnd(), v] as const).sort((x, y) => x[0] - y[0]).map(v => v[1]);

export function inStock(s: State, dept?: number): string[] {
  return s.depts.flatMap((d, i) => dept != null && i != dept ? [] : d.shelves.flatMap((sh, j) => sh.open && sh.stock > 0 ? [deptDef(d).products[j]!.id] : []));
}

export function gradeOfProduct(s: State, id: string): number {
  for (const d of s.depts) { const i = deptDef(d).products.findIndex(p => p.id == id); if (i >= 0) return d.shelves[i]!.grade; }
  return 0;
}

/**
 * What someone asking for help wants. Cheap things that sell quickly are asked for most, like in the rest of the shop,
 * but the square root makes it gentler: about 5 in 10 for the cheapest, 3 for the middle one and 2 for the dearest.
 */
export function pickWanted(ids: string[], rnd: () => number): string | undefined {
  const demand = ids.map(id => 1 / Math.sqrt(PRODUCTS[id]!.interval));
  let at = rnd() * demand.reduce((n, d) => n + d, 0);
  return ids.find((_, i) => (at -= demand[i]!) < 0) ?? ids.at(-1);
}

/** What someone brings in to be repaired: something this shop sells, the cheap things most often. */
export const pickBroken = (s: State, dept: number, rnd: () => number) => { const d = s.depts[dept]!; return pickWanted(d.shelves.flatMap((sh, i) => sh.open ? [deptDef(d).products[i]!.id] : []), rnd)!; };

/** A request for something in stock, preferring the shop the customer stands in. Null when the shelves are bare. only: the one thing this person ever wants. */
export function makeRequest(s: State, dept: number, rnd: () => number, lastClue = '', only: string | null = null): Request | null {
  const all = inStock(s), here = inStock(s, dept), from = here.length ? here : all;
  const wanted = only ? all.find(id => id == only) : pickWanted(from, rnd);
  if (!wanted) return null;
  const clues = PRODUCTS[wanted]!.clues, fresh = clues.filter(c => c != lastClue);
  const others = shuffled(all.filter(id => id != wanted), rnd).slice(0, 2);
  for (const j of NOT_FOR_SALE) if (others.length < 2) others.push(j.id);
  return { wanted, clue: fresh[Math.floor(rnd() * fresh.length)] ?? clues[0]!, choices: shuffled([wanted, ...others], rnd) };
}
