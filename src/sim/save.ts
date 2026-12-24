import { DEPARTMENTS } from '../content/departments.ts';
import { BOOST_SECONDS } from '../content/visitors.ts';
import { MAX_GRADE } from '../content/grades.ts';
import { MAX_UPGRADE } from '../content/upgrades.ts';
import { newGame, SAVE_VERSION, type State } from './state.ts';

// Rules for changing the save format: raise SAVE_VERSION and add a step here that turns
// version n into n + 1. Never edit an old step. tests/save.test.ts keeps a save of every version.
const MIGRATIONS: Record<number, (old: any) => any> = {
  // 2: products have a quality grade, and the first quality goal was added in seventh place
  1: old => ({ ...old, v: 2, depts: old.depts.map((d: any) => ({ ...d, shelves: d?.shelves?.map?.((sh: any) => ({ ...sh, grade: 0 })) })), goal: { ...old.goal, index: old.goal?.index >= 6 ? old.goal.index + 1 : old.goal?.index } }),
  // 3: the critic's boost, and a visitor goal in fourteenth place
  2: old => ({ ...old, v: 3, boost: 0, goal: { ...old.goal, index: old.goal?.index >= 13 ? old.goal.index + 1 : old.goal?.index } }),
};

const num = (v: unknown, lo = 0, hi = 1e300) => typeof v == 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;

/** Turns saved data into a usable state, or null if it is not one of ours. Missing fields get defaults. */
export function parseSave(raw: unknown): State | null {
  let d = raw as any;
  if (!d || typeof d != 'object' || !Number.isInteger(d.v) || d.v < 1 || d.v > SAVE_VERSION || !Array.isArray(d.depts) || !d.depts.length) return null;
  while (d.v < SAVE_VERSION) { const up = MIGRATIONS[d.v]; if (!up) return null; d = up(d); }
  const base = newGame(num(d.seen)), stats = (x: any) => Object.fromEntries(Object.keys(base.stats).map(k => [k, num(x?.[k])])) as unknown as State['stats'];
  // departments are kept in street order, so entry i must be department i
  if (d.depts.length > DEPARTMENTS.length || d.depts.some((x: any, i: number) => x?.id != DEPARTMENTS[i]!.id || !Array.isArray(x.shelves))) return null;
  return {
    v: SAVE_VERSION, cash: num(d.cash), fame: num(d.fame), seen: num(d.seen), stats: stats(d.stats), boost: num(d.boost, 0, BOOST_SECONDS), goal: { index: Math.floor(num(d.goal?.index)), base: stats(d.goal?.base) },
    depts: d.depts.map((x: any, i: number) => {
      const products = DEPARTMENTS[i]!.products, o = x.order;
      return {
        id: x.id, upgrades: { van: Math.floor(num(x.upgrades?.van, 0, MAX_UPGRADE)), shelves: Math.floor(num(x.upgrades?.shelves, 0, MAX_UPGRADE)), window: Math.floor(num(x.upgrades?.window, 0, MAX_UPGRADE)) },
        shelves: products.map((p, j) => ({ open: p.unlock == 0 || !!x.shelves[j]?.open, stock: Math.floor(num(x.shelves[j]?.stock)), crate: Math.floor(num(x.shelves[j]?.crate)), progress: num(x.shelves[j]?.progress, -1, 1), grade: Math.floor(num(x.shelves[j]?.grade, 0, MAX_GRADE)) })),
        order: o && Number.isInteger(o.shelf) && products[o.shelf] ? { shelf: o.shelf, units: Math.floor(num(o.units, 1)), total: num(o.total, 1), left: num(o.left, 0, num(o.total, 1)) } : null,
      };
    }),
  };
}

const sum = (t: string) => { let h = 5381; for (const c of t) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); };

/** A save as text to move between devices. The checksum catches codes that were cut short. */
export function toCode(s: State): string { const body = btoa(JSON.stringify(s)); return `MUSICSHOP.${sum(body)}.${body}`; }

export function fromCode(code: string): State | null {
  const [tag, check, body] = code.replace(/\s+/g, '').split('.');
  if (tag != 'MUSICSHOP' || !body || sum(body) != check) return null;
  try { return parseSave(JSON.parse(atob(body))); } catch { return null; }
}
