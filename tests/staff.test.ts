import { describe, expect, it } from 'vitest';
import { CAST } from '../src/content/band.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GOALS } from '../src/content/goals.ts';
import { MAX_TRAINING, STAFF } from '../src/content/staff.ts';
import { help, order } from '../src/sim/actions.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import { currentGoal } from '../src/sim/goals.ts';
import { orderSize, quote } from '../src/sim/rules.ts';
import { asleep, hire, staffCost, train } from '../src/sim/staff.ts';
import { deptDef, newGame, type State } from '../src/sim/state.ts';
import { openDepartment } from './help.ts';

const HOUR = 3600;
/** Three shops with everything unlocked, one of them with somebody at work. */
const start = (dept = 0): State => { const s = newGame(0); s.cash = 1e9; openDepartment(s); openDepartment(s); s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; })); expect(hire(s, dept)).toBe(true); return s; };
const crates = (s: State, dept: number) => s.depts[dept]!.shelves.reduce((n, x) => n + x.crate, 0);

describe('hiring', () => {
  it('starts with the third shop, once each, and training stops at five', () => {
    const s = newGame(0); s.cash = 1e9; openDepartment(s); expect([asleep(s, 0), hire(s, 0)]).toEqual([false, false]); openDepartment(s); expect([asleep(s, 0), train(s, 0), hire(s, 3)]).toEqual([true, false, false]);
    let cash = s.cash; expect([hire(s, 0), hire(s, 0), asleep(s, 0), asleep(s, 1)]).toEqual([true, false, false, true]); expect(cash - s.cash).toBe(2500);
    const paid: number[] = []; for (let i = 0; i < 7; i++) { cash = s.cash; if (train(s, 0)) paid.push(cash - s.cash); } expect(paid).toEqual([2000, 3200, 5100, 8200, 13000]); expect([s.depts[0]!.staff, staffCost(s, 0)]).toEqual([MAX_TRAINING, null]);
  });
  it('changes nothing without the cash', () => { const s = start(); s.cash = 1999; const before = JSON.stringify(s); expect([train(s, 0), hire(s, 1)]).toEqual([false, false]); expect(JSON.stringify(s)).toBe(before); });
  it('has somebody for every shop, who looks like nobody else', () => { expect(STAFF).toHaveLength(DEPARTMENTS.length); const all = [...CAST, ...STAFF]; for (const f of [(x: typeof all[number]) => x.name, (x: typeof all[number]) => Object.values(x.look).join()]) expect(new Set(all.map(f)).size).toBe(all.length); });
});

describe('at work', () => {
  it('never lets a shop wait for a tap, and leaves the others alone', () => {
    const s = start(1);
    for (let t = 0; t < 6 * HOUR; t++) {
      advance(s, 1); const d = s.depts[1]!; expect(crates(s, 1)).toBe(0);
      if (!d.orders.length) d.shelves.forEach((sh, i) => expect(sh.stock).toBeGreaterThan(.35 * orderSize(d, deptDef(d).products[i]!)));
    }
    expect(s.depts[0]!.shelves.every(x => x.stock == 0)).toBe(true); expect(s.depts[0]!.orders).toEqual([]); expect(s.stats.ordered).toBeGreaterThan(20); expect(s.stats.ordered - s.stats.unpacked).toBeLessThan(2);
  });
  it('does the quick trips first, at the normal price, and the long one once the others can wait', () => {
    const s = start(), d = s.depts[0]!, put = (...stock: number[]) => { d.orders = []; d.shelves.forEach((x, i) => { x.stock = stock[i]!; }); const cash = s.cash; advance(s, .01); return [d.orders[0]?.shelf, cash - s.cash]; };
    expect(put(0, 0, 0)).toEqual([0, 100]); expect(put(40, 0, 0)).toEqual([1, 480]); expect(put(40, 24, 0)).toEqual([2, 12 * 130]);
    // ukuleles are not low, but would run out before the electric guitars are here
    expect(put(9, 24, 0)).toEqual([0, 100]);
    // half full, but 6 minutes away and gone in 5. And nothing at all while everything lasts
    expect(put(40, 24, 6)).toEqual([2, 12 * 130]); expect(put(4, 6, 9)).toEqual([undefined, 0]);
  });
  it('never forgets a shelf for the others, in any shop, with or without upgrades', () => {
    for (let dept = 0; dept < DEPARTMENTS.length; dept++) for (const level of [0, 5]) {
      const s = newGame(0); s.cash = 1e15; while (openDepartment(s)) { /* the whole street */ } s.fame = 5e4; hire(s, dept);
      const d = s.depts[dept]!, landed = [0, 0, 0]; d.upgrades = { van: level, shelves: level, window: level }; d.shelves.forEach(x => { x.open = true; x.stock = 0; });
      for (const e of advance(s, 5 * HOUR)) if (e.type == 'delivered' && e.dept == dept) landed[e.shelf]!++;
      expect(Math.min(...landed), `${d.id} ${level}`).toBeGreaterThanOrEqual(3); expect(landed[0], `${d.id} ${level}`).toBeGreaterThanOrEqual(landed[2]!);
    }
  });
  it('keeps the quick ones on the shelf while the van is out for the long one', () => {
    const s = start(), d = s.depts[0]!; let empty = 0; d.upgrades = { van: 5, shelves: 5, window: 5 }; s.fame = 5e4; advance(s, 600);
    for (let t = 0; t < 2 * HOUR; t++) { advance(s, 1); if (d.shelves.slice(0, 2).some(x => x.stock < 1)) empty++; } expect(empty / (2 * HOUR)).toBeLessThan(.05);
  });
  it('spends every last dollar, but never more, and begs for a restock like anyone else', () => {
    const s = start(), d = s.depts[0]!; s.depts.forEach(x => x.shelves.forEach(y => { y.stock = 0; }));
    s.cash = 100; advance(s, 1); expect([d.orders[0]!.shelf, s.cash]).toEqual([0, 0]);
    d.orders = []; s.cash = 7; expect(quote(s, d, deptDef(d).products[0]!).free).toBe(true); advance(s, 1); expect([d.orders[0]!.shelf, s.cash]).toEqual([0, 7]);
    // and so a shop that runs itself can never get stuck
    const sold = s.stats.sold; advance(s, HOUR); expect(s.stats.sold).toBeGreaterThan(sold + 20);
  });
  it('lets the player order first', () => { const s = start(); s.depts[0]!.shelves[0]!.stock = 0; expect(order(s, 0, 1)).toBe(true); advance(s, 1); expect(s.depts[0]!.orders[0]!.shelf).toBe(1); });
  it('keeps what is held for a customer', () => {
    const s = start(), uke = s.depts[0]!.shelves[0]!; uke.stock = 1; s.cash = 0; s.depts[0]!.shelves[1]!.stock = 500; s.depts[0]!.orders = [{ shelf: 0, units: 10, total: 9, left: 5 }];
    advance(s, 4, 'ukulele'); expect(uke.stock).toBe(1); advance(s, 600, 'ukulele'); expect(uke.stock).toBeGreaterThanOrEqual(1); expect(help(s, 'ukulele', 'ukulele')).toBeGreaterThan(0);
  });
  it('keeps two vans busy, and counts every restock while the player is away', () => {
    const s = start(), d = s.depts[0]!; d.vans = 2; d.shelves.forEach(x => { x.stock = 0; }); advance(s, 1); expect(d.orders.map(o => o.shelf)).toEqual([0, 1]);
    d.orders = []; d.shelves.forEach(x => { x.stock = 0; }); d.staff = 3; expect(catchUp(s, s.seen + 4 * HOUR * 1000).restocked).toEqual([3, 0, 0]);
  });
  it('is the same in one long step or many short ones', () => {
    const run = (step: number) => { const s = start(2); s.depts[2]!.vans = 2; for (let t = 0; t < 1800 - 1e-6; t += step) advance(s, step); return s; }, a = run(1800), b = run(.1);
    expect(a.stats.ordered).toBe(b.stats.ordered); expect(a.depts[2]!.orders[0]?.shelf).toBe(b.depts[2]!.orders[0]?.shelf); expect(Math.abs(a.stats.sold - b.stats.sold)).toBeLessThanOrEqual(4);
  });
});

describe('while the player is away', () => {
  const nap = (trained: number, hours = 4) => { const s = start(); for (let i = 0; i < trained; i++) train(s, 0); const ordered = s.stats.ordered, r = catchUp(s, s.seen + hours * HOUR * 1000); return { s, r, orders: s.stats.ordered - ordered }; };
  it('restocks once for each training, then stops', () => { for (let n = 0; n <= MAX_TRAINING; n++) { const { r, orders, s } = nap(n); expect(orders).toBe(n); expect(r.restocked).toEqual([n, 0, 0]); expect(crates(s, 0)).toBe(0); } });
  it('makes each restock count: the dearer one first on a tie', () => { const s = start(); train(s, 0); s.depts[0]!.shelves.forEach(x => { x.stock = 0; }); catchUp(s, s.seen + 60 * 1000); expect(s.depts[0]!.orders.map(o => o.shelf)).toEqual([2]); });
  it('starts afresh every time, and carries on as soon as somebody plays', () => { const { s } = nap(2); expect(catchUp(s, s.seen + HOUR * 1000).restocked[0]).toBeGreaterThan(0); const before = s.stats.ordered; advance(s, 1800); expect(s.stats.ordered - before).toBeGreaterThan(5); });
  it('unpacks what lands, even without training or after closing time', () => {
    for (const left of [HOUR, 6 * HOUR]) { const s = start(); s.depts.forEach(d => d.shelves.forEach(x => { x.stock = 0; })); for (const d of s.depts.slice(0, 2)) d.orders = [{ shelf: 2, units: 12, total: left, left }]; const r = catchUp(s, 20 * HOUR * 1000); expect(r.crates).toBe(1); expect([crates(s, 0), crates(s, 1)]).toEqual([0, 12]); if (left > 4 * HOUR) expect(s.depts[0]!.shelves[2]!.stock).toBe(12); }
  });
});

it('has goals that can be reached whenever they come up', () => {
  const s = start(), at = (text: string) => { s.goal.index = GOALS.findIndex(g => g.text == text); return currentGoal(s)!; }; expect(at('Wake somebody up').done).toBe(true); expect(at('Hire somebody in every shop')).toMatchObject({ have: 1, need: DEPARTMENTS.length });
  while (openDepartment(s)) { /* the whole street */ } s.depts.forEach((_, i) => hire(s, i)); expect(currentGoal(s)!.done).toBe(true); expect(GOALS.findIndex(g => g.text == 'Wake somebody up')).toBe(GOALS.findIndex(g => g.text == 'Open ' + DEPARTMENTS[2]!.name) + 1);
});
