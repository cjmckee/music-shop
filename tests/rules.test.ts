import { describe, expect, it } from 'vitest';
import { DEPARTMENTS, PRODUCTS } from '../src/content/departments.ts';
import { hasMat } from '../src/art/buildings.ts';
import { SHOP_ART } from '../src/art/shops.ts';
import { CAST } from '../src/content/band.ts';
import { SHOPS } from '../src/content/shops.ts';
import { hasArt, hasFinishes } from '../src/art/sprites.ts';
import { FAME_LEVELS, fameStrollers } from '../src/content/fame.ts';
import { KIOSK } from '../src/content/extras.ts';
import { GRADES, MAX_GRADE } from '../src/content/grades.ts';
import { GOALS } from '../src/content/goals.ts';
import { buyKiosk, buyVan, help, improve, order, repair, unlock, unpack, upgrade } from '../src/sim/actions.ts';
import * as actions from '../src/sim/actions.ts';
import { openDepartment } from './help.ts';
import { advance, catchUp, OFFLINE_CAP } from '../src/sim/advance.ts';
import { claimGoal, currentGoal } from '../src/sim/goals.ts';
import { casesFor, REPAIRS } from '../src/content/repairs.ts';
import { makeRequest, pickBroken } from '../src/sim/requests.ts';
import { deliveryTime, gradeCost, orderCost, quote, unitCost, unitPrice, upgradeCost } from '../src/sim/rules.ts';
import { rave, rushDelivery, sellShelf, teacherOffers, visitorsFor } from '../src/sim/visitors.ts';
import { deptDef, fameLevel, newGame } from '../src/sim/state.ts';

const HOUR = 3600;
const rich = () => { const s = newGame(0); s.cash = 1e9; return s; };

describe('selling', () => {
  it('sells within 30 seconds of a new game without any input', () => {
    const s = newGame(0); advance(s, 30);
    expect(s.stats.sold).toBeGreaterThan(0); expect(s.cash).toBe(100 + 18 * s.stats.sold);
  });
  it('never sells more than is on the shelf', () => {
    const s = newGame(0); advance(s, HOUR);
    expect(s.stats.sold).toBe(5); expect(s.depts[0]!.shelves[0]!.stock).toBe(0);
  });
  it('sells at uneven moments that average out', () => {
    const s = newGame(0); s.depts[0]!.shelves[0]!.stock = 1e5; const at: number[] = []; for (let t = 0; t < 40_000; t++) if (advance(s, 1).length) at.push(t);
    const gaps = at.slice(1).map((t, i) => t - at[i]!); expect(new Set(gaps).size).toBeGreaterThan(5); expect(Math.max(...gaps)).toBeLessThan(8 * 1.8);
    // fame speeds sales up as they happen, so compare with the fastest and slowest rates
    expect(at.length).toBeGreaterThan(5000 * .98); expect(at.length).toBeLessThan(5000 * 1.65);
  });
  it('keeps the last unit for the customer being served, then sells it', () => {
    const s = newGame(0); advance(s, 3600, 'ukulele'); expect(s.depts[0]!.shelves[0]!.stock).toBe(1); expect(help(s, 'ukulele', 'ukulele')).toBeGreaterThan(0);
    const other = newGame(0); catchUp(other, 3600_000, 'ukulele'); expect(other.depts[0]!.shelves[0]!.stock).toBe(1); advance(other, 60); expect(other.depts[0]!.shelves[0]!.stock).toBe(0);
  });
  it('gives the same result in one long step or many short ones', () => {
    const a = rich(), b = rich(); for (const s of [a, b]) { s.depts[0]!.shelves[0]!.stock = 500; order(s, 0, 0); }
    advance(a, 600); for (let i = 0; i < 6000; i++) advance(b, .1);
    expect(Math.abs(a.stats.sold - b.stats.sold)).toBeLessThanOrEqual(1); expect(a.depts[0]!.shelves[0]!.crate).toBe(b.depts[0]!.shelves[0]!.crate);
  });
});

describe('ordering', () => {
  it('lets a new player afford the first order, whatever they do first', () => {
    const s = newGame(0); expect(order(s, 0, 0)).toBe(true); expect(s.cash).toBe(0);
    advance(s, 15); expect(unpack(s, 0, 0)).toBe(10);
  });
  it('is always a full restock, never a smaller one', () => { const s = newGame(0); s.cash = 99; expect(order(s, 0, 0)).toBe(false); expect([s.cash, s.depts[0]!.orders]).toEqual([99, []]); });
  it('helps out a player with nothing left, and only then', () => {
    const s = newGame(0); s.cash = 5; expect(order(s, 0, 0)).toBe(false);
    s.depts[0]!.shelves[0]!.stock = 0; expect(order(s, 0, 0)).toBe(true); expect([s.cash, s.depts[0]!.orders[0]!.units]).toEqual([5, 10]);
  });
  it('can never get stuck, even when spending money at random', () => {
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let game = 0; game < 40; game++) {
      const s = newGame(0);
      for (let i = 0; i < 150; i++) {
        const d = Math.floor(rnd() * s.depts.length), sh = Math.floor(rnd() * 3);
        upgrade(s, d, (['van', 'shelves', 'window'] as const)[sh]!); improve(s, d, sh); if (rnd() < .5) { unlock(s, d, sh); openDepartment(s); }
        const sold = s.stats.sold; s.depts.forEach((x, k) => x.shelves.forEach((_, n) => order(s, k, n))); advance(s, 1000); s.depts.forEach((x, k) => x.shelves.forEach((_, n) => unpack(s, k, n))); advance(s, 200);
        expect(s.stats.sold).toBeGreaterThan(sold);
      }
    }
  }, 30_000);
  it('takes one delivery at a time per shop', () => {
    const s = rich(); unlock(s, 0, 1); expect(order(s, 0, 0)).toBe(true); expect(order(s, 0, 1)).toBe(false);
    openDepartment(s); expect(order(s, 1, 0)).toBe(true);
  });
  it('takes two at a time with a second van, never for the same shelf', () => {
    const s = rich(); unlock(s, 0, 1); unlock(s, 0, 2); for (let i = 0; i < 4; i++) upgrade(s, 0, 'van'); expect(buyVan(s, 0)).toBe(false); upgrade(s, 0, 'van');
    s.cash = 11_999; expect(buyVan(s, 0)).toBe(false); s.cash = 1e9; expect([buyVan(s, 0), buyVan(s, 0)]).toEqual([true, false]); expect(1e9 - s.cash).toBe(12_000);
    expect([order(s, 0, 1), order(s, 0, 1), order(s, 0, 2), order(s, 0, 0)]).toEqual([true, false, true, false]);
    // the roadie can finish either
    expect(rushDelivery(s, 0, 2)).toBe(true); expect(advance(s, .1).filter(e => e.type == 'delivered')).toEqual([{ type: 'delivered', dept: 0, shelf: 2 }]); expect(s.depts[0]!.orders.map(o => o.shelf)).toEqual([1]);
    expect([order(s, 0, 2), order(s, 0, 0)]).toEqual([false, true]); openDepartment(s); expect([order(s, 1, 0), s.depts[1]!.vans]).toEqual([true, 1]);
    advance(s, 45); expect(s.depts[0]!.orders).toEqual([]); expect(s.depts[0]!.shelves.map(x => x.crate > 0)).toEqual([true, true, true]);
  });
  it('is not free while the second van is still on its way', () => { const s = newGame(0), d = s.depts[0]!; s.cash = 0; d.shelves[0]!.stock = 0; d.vans = 2; d.orders = [{ shelf: 1, units: 5, total: 90, left: 50 }]; expect(order(s, 0, 0)).toBe(false); d.orders = []; expect(order(s, 0, 0)).toBe(true); });
  it('changes nothing when there is not enough cash', () => {
    const s = newGame(0), before = JSON.stringify(s);
    expect([unlock(s, 0, 1), openDepartment(s), upgrade(s, 0, 'window'), order(s, 0, 1)]).toEqual([false, false, false, false]); expect(JSON.stringify(s)).toBe(before);
  });
  it('unlocks products in order', () => { const s = rich(); expect(unlock(s, 0, 2)).toBe(false); expect(unlock(s, 0, 1)).toBe(true); expect(unlock(s, 0, 2)).toBe(true); });
  it('starts a new product with a full order, bigger deliveries included', () => {
    const s = rich(); unlock(s, 0, 1); expect(s.depts[0]!.shelves[1]!.stock).toBe(12);
    upgrade(s, 0, 'shelves'); unlock(s, 0, 2); expect(s.depts[0]!.shelves[2]!.stock).toBe(17);
  });
  it('sends as much as there is cash for, never less than the first order, and sooner when it is less', () => {
    const s = rich(), d = s.depts[0]!, p = deptDef(d).products[0]!; for (let i = 0; i < 5; i++) upgrade(s, 0, 'shelves');
    const ask = (cash: number) => { s.cash = cash; const q = quote(s, d, p); return [q.units, q.cost, Math.round(deliveryTime(d, p, q.units) * 10) / 10]; };
    expect([1000, 300, 299, 204, 100, 40].map(ask)).toEqual([[30, 300, 15], [30, 300, 15], [29, 290, 14.7], [20, 200, 12.2], [10, 100, 8.7], [10, 100, 8.7]]);
    s.cash = 99; expect(order(s, 0, 0)).toBe(false); s.cash = 204; expect(order(s, 0, 0)).toBe(true); expect([s.cash, d.orders[0]!.units]).toEqual([4, 20]); expect(d.orders[0]!.total).toBeCloseTo(12.25, 1);
  });
  it('is free only when not even the smallest order can be paid', () => {
    const s = rich(), d = s.depts[0]!, p = deptDef(d).products[0]!; for (let i = 0; i < 5; i++) upgrade(s, 0, 'shelves'); d.shelves[0]!.stock = 0;
    for (let cash = 0; cash < 320; cash++) { s.cash = cash; const q = quote(s, d, p); expect(q.free, `$${cash}`).toBe(cash < 100); expect(q.cost, `$${cash}`).toBeLessThanOrEqual(cash); }
  });
  it('applies upgrades and stops at the last level', () => {
    const s = rich(), d = s.depts[0]!, p = deptDef(d).products[0]!; for (let i = 0; i < 5; i++) { upgrade(s, 0, 'van'); upgrade(s, 0, 'shelves'); }
    expect(deliveryTime(d, p)).toBeCloseTo(7.5); expect(orderCost(d, p)).toBe(300); expect(upgradeCost(d, 'van')).toBeNull(); expect(upgrade(s, 0, 'van')).toBe(false);
  });
});

describe('quality', () => {
  it('raises the cost and the price for orders, sales and helped customers', () => {
    const s = rich(), d = s.depts[0]!, p = deptDef(d).products[0]!; expect(improve(s, 0, 0)).toBe(true);
    expect(orderCost(d, p)).toBe(200);
    let cash = s.cash; expect(help(s, 'ukulele', 'ukulele')).toBe(43); expect(s.cash).toBe(cash + 43);
    cash = s.cash; const e = advance(s, 9); expect(s.cash).toBe(cash + 36); expect(e[0]).toMatchObject({ type: 'sale', cash: 36 });
  });
  it('stops at Custom, costs more each time, and needs the product unlocked', () => {
    const s = rich(), costs = GRADES.slice(0, MAX_GRADE + 1).map(() => { const c = gradeCost(s.depts[0]!, 0); improve(s, 0, 0); return c; });
    expect(costs.at(-1)).toBeNull(); expect(costs.slice(0, -1)).toEqual([...costs.slice(0, -1)].sort((a, b) => a! - b!)); expect(s.depts[0]!.shelves[0]!.grade).toBe(MAX_GRADE);
    expect(improve(s, 0, 1)).toBe(false); expect(improve(newGame(0), 0, 2)).toBe(false);
  });
  it('makes every grade of every product more profitable, with its own finish', () => {
    for (const p of Object.values(PRODUCTS)) { const profit = GRADES.map((_, g) => unitPrice(p, g) - unitCost(p, g)); for (let g = 1; g < GRADES.length; g++) expect(profit[g]).toBeGreaterThan(profit[g - 1]!); expect(hasFinishes(p.id), p.id).toBe(true); }
  });
});

describe('helping customers', () => {
  it('pays 20% extra and 3 fame for the right item', () => { const s = newGame(0); expect(help(s, 'ukulele', 'ukulele')).toBe(22); expect([s.cash, s.fame, s.depts[0]!.shelves[0]!.stock]).toEqual([122, 3, 4]); });
  it('makes no sale for the wrong item', () => { const s = newGame(0); expect(help(s, 'ukulele', 'cat')).toBe(0); expect([s.cash, s.fame, s.depts[0]!.shelves[0]!.stock]).toEqual([100, 0, 5]); });
  it('makes no sale if the last one was sold in the meantime', () => { const s = newGame(0); s.depts[0]!.shelves[0]!.stock = 0; expect(help(s, 'ukulele', 'ukulele')).toBe(0); expect(s.cash).toBe(100); });
  it('offers three different choices including the right one', () => {
    const s = rich(); openDepartment(s); unlock(s, 0, 1);
    for (let i = 0; i < 200; i++) { const r = makeRequest(s, i % 2, Math.random)!; expect(new Set(r.choices).size).toBe(3); expect(r.choices).toContain(r.wanted); expect(PRODUCTS[r.wanted]!.clues).toContain(r.clue); }
  });
  it('is for cheaper things more often, without ignoring the dear ones', () => {
    const s = newGame(0); s.cash = 1e9; openDepartment(s); s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; x.stock = 5; }));
    s.depts.forEach((d, dept) => {
      // evenly spread instead of random, so the shares are exact
      const n = 1000, wanted = Array.from({ length: n }, (_, i) => { let first = true; return makeRequest(s, dept, () => first ? (first = false, (i + .5) / n) : .5)!.wanted; });
      const [cheap, middle, dear] = deptDef(d).products.map(p => wanted.filter(w => w == p.id).length / n) as [number, number, number];
      expect(cheap).toBeGreaterThan(middle * 1.3); expect(middle).toBeGreaterThan(dear * 1.3); expect(dear).toBeGreaterThan(.15);
    });
  });
  it('asks for nothing when the shelves are empty', () => { const s = newGame(0); s.depts[0]!.shelves[0]!.stock = 0; expect(makeRequest(s, 0, Math.random)).toBeNull(); });
  it('pays the price of a repaired instrument, a quarter when it goes badly, and takes nothing from the shelf', () => {
    const s = rich(); s.depts[0]!.shelves[0]!.grade = 1; const before = structuredClone(s.depts[0]!.shelves), cash = s.cash;
    expect([repair(s, 0, 'ukulele', true), repair(s, 0, 'ukulele', false)]).toEqual([36, 9]); expect([s.cash - cash, s.fame, s.stats.tuned, s.depts[0]!.fixed]).toEqual([45, 3, 2, 2]); expect(s.depts[0]!.shelves).toEqual(before);
    expect([repair(s, 0, 'drums', true), repair(s, 1, 'drums', true)]).toEqual([0, 0]);
  });
  it('has a job for every shop, on something it sells', () => {
    const s = rich(); while (openDepartment(s)) { /* the whole street */ }
    s.depts.forEach((d, i) => { const r = REPAIRS[d.id]!; expect(r.bad.length).toBeGreaterThan(1); for (const p of deptDef(d).products) expect(casesFor(d.id, p.id).length, p.id).toBeGreaterThan(1); if (r.job == 'blow') for (const c of r.cases) expect(hasArt(c.stuck!)).toBe(true); for (let k = 0; k < 20; k++) expect(pickBroken(s, i, Math.random)).toBe(deptDef(d).products[0]!.id); unlock(s, i, 1); const seen = new Set(Array.from({ length: 200 }, () => pickBroken(s, i, Math.random))); expect(seen.size).toBe(2); });
  });
});

describe('special visitors', () => {
  it('only come when they can help', () => {
    const s = rich(); s.depts[0]!.shelves[0]!.stock = 0; expect(visitorsFor(s)).toEqual([]);
    unlock(s, 0, 1); s.depts[0]!.shelves[1]!.stock = 9; order(s, 0, 1); expect(visitorsFor(s)).toEqual(['roadie', 'teacher', 'critic']); rave(s); expect(visitorsFor(s)).not.toContain('critic');
  });
  it('roadie: the delivery lands at once', () => { const s = rich(); expect(rushDelivery(s, 0, 1)).toBe(false); unlock(s, 0, 1); order(s, 0, 1); expect(rushDelivery(s, 0, 1)).toBe(true); expect(advance(s, .1)).toContainEqual({ type: 'delivered', dept: 0, shelf: 1 }); });
  it('teacher: buys a whole shelf at the normal price', () => {
    const s = newGame(0); s.cash = 500; s.depts[0]!.shelves[0]!.stock = 12; improve(s, 0, 0); const cash = s.cash, [offer] = teacherOffers(s);
    expect(sellShelf(s, offer!)).toBe(12 * 36); expect([s.cash - cash, s.fame, s.depts[0]!.shelves[0]!.stock, s.stats.sold]).toEqual([432, 12, 0, 12]); expect(sellShelf(s, offer!)).toBe(0);
  });
  it('critic: doubles sales, then stops', () => {
    const plain = newGame(0), raved = newGame(0); for (const s of [plain, raved]) s.depts[0]!.shelves[0]!.stock = 500; rave(raved);
    advance(plain, 170); advance(raved, 170); expect(raved.stats.sold / plain.stats.sold).toBeGreaterThan(1.8); advance(raved, 20); expect(raved.boost).toBe(0);
  });
});

describe('time away', () => {
  it('finishes deliveries and reports what sold', () => { const s = newGame(0); order(s, 0, 0); const r = catchUp(s, HOUR * 1000); expect(r).toMatchObject({ units: 5, cash: 90, crates: 1, capped: false }); });
  it('caps sales but not deliveries', () => {
    const s = rich(); s.depts[0]!.shelves[0]!.stock = 1e6; s.depts[0]!.orders = [{ shelf: 0, units: 10, total: 6 * HOUR, left: 6 * HOUR }];
    const limit = OFFLINE_CAP / 8 * 2; const r = catchUp(s, 24 * HOUR * 1000); expect(r.capped).toBe(true); expect(r.units).toBeLessThan(limit); expect(s.depts[0]!.shelves[0]!.crate).toBe(10);
  });
  it('gives nothing when the clock is turned back', () => { const s = newGame(1e9); order(s, 0, 0); const r = catchUp(s, 1000); expect([r.units, r.seconds]).toEqual([0, 0]); expect(s.depts[0]!.orders[0]!.left).toBe(15); });
});

describe('the kiosk', () => {
  const start = () => { const s = rich(); openDepartment(s); s.cash = 1e9; return s; };
  it('comes with the second shop, costs more each time and stops at the last level', () => {
    expect(buyKiosk(rich(), 'snacks')).toBe(false); const s = start(), prices = KIOSK.map(({ id }) => { const paid: number[] = []; for (let i = 0; i < 7; i++) { const cash = s.cash; if (buyKiosk(s, id)) paid.push(cash - s.cash); } return paid; });
    expect(prices).toEqual([[5000, 18000, 61000, 210000, 750000], [8000, 28000, 98000, 340000, 1200000], [15000, 53000, 180000, 640000]]); s.cash = 0; const before = JSON.stringify(s); expect(buyKiosk(s, 'lamps')).toBe(false); expect(JSON.stringify(s)).toBe(before);
  });
  it('snacks bring a bigger tip for the right instrument, in every shop, and for nothing else', () => {
    const s = start(); for (let i = 0; i < 5; i++) buyKiosk(s, 'snacks'); expect([help(s, 'ukulele', 'ukulele'), help(s, 'tambourine', 'tambourine'), help(s, 'ukulele', 'cat')]).toEqual([Math.round(18 * 1.7), Math.round(26 * 1.7), 0]);
    expect(repair(s, 0, 'ukulele', true)).toBe(18); const sale = advance(s, 20).find(e => e.type == 'sale'); expect(sale).toMatchObject({ cash: sale!.dept ? 26 : 18 });
  });
  it('street lamps keep the shops open two hours longer each, and the report knows', () => {
    const sold = (lamps: number) => { const s = start(); s.depts.forEach(d => { d.shelves[0]!.stock = 1e6; }); for (let i = 0; i < lamps; i++) buyKiosk(s, 'lamps'); const r = catchUp(s, 24 * HOUR * 1000); expect([r.capped, r.hours]).toEqual([true, 4 + 2 * lamps]); return r.units; };
    expect(sold(4) / sold(0)).toBeGreaterThan(2.9); expect(catchUp(start(), 5 * HOUR * 1000).capped).toBe(true);
  });
  it('brings nothing by itself', () => { const run = (buy: boolean) => { const s = start(); if (buy) KIOSK.forEach(x => buyKiosk(s, x.id)); const { cash, fame } = s; advance(s, 1800); return [s.cash - cash, s.fame - fame]; }; expect(run(true)).toEqual(run(false)); });
});

describe('goals', () => {
  it('counts from when the goal appears and pays once', () => {
    const s = newGame(0); expect(claimGoal(s)).toBeNull(); help(s, 'ukulele', 'ukulele'); expect(currentGoal(s)!.done).toBe(true);
    const cash = s.cash; claimGoal(s); expect(s.cash).toBe(cash + GOALS[0]!.cash); expect(claimGoal(s)).toBeNull();
  });
  it('counts a visitor from before the goal, but customers only from then on', () => {
    const s = newGame(0), at = (stat: string) => { s.goal.index = GOALS.findIndex((g, i) => i > 3 && g.test.kind == 'count' && g.test.stat == stat); return currentGoal(s)!; };
    s.stats.visitors = 1; s.stats.helped = 9; s.goal.base = { ...s.stats }; expect(at('visitors').done).toBe(true); expect(at('helped')).toMatchObject({ have: 0, need: 5, done: false });
  });
  it('accepts work that was already done', () => { const s = rich(); unlock(s, 0, 1); s.goal.index = GOALS.findIndex(g => g.test.kind == 'product'); expect(currentGoal(s)!.done).toBe(true); });
  it('asks for a repair in every shop there is, and for a better tuba', () => {
    const s = rich(), at = (kind: string) => { s.goal.index = GOALS.findIndex(g => g.test.kind == kind); return currentGoal(s)!; }; repair(s, 0, 'ukulele', true); repair(s, 0, 'ukulele', true); expect(at('repairs')).toMatchObject({ have: 1, need: 3, done: false });
    openDepartment(s); openDepartment(s); repair(s, 1, 'tambourine', false); repair(s, 2, 'trumpet', true); expect(at('repairs').done).toBe(true); expect(at('quality').done).toBe(false); unlock(s, 2, 1); unlock(s, 2, 2); improve(s, 2, 2); expect(at('quality').done).toBe(false); improve(s, 2, 2); expect(at('quality').done).toBe(true);
  });
  it('ends quietly after the last one', () => { const s = newGame(0); s.goal.index = GOALS.length; expect(currentGoal(s)).toBeNull(); });
});

describe('opening shops', () => {
  it('takes both the cash and the fame', () => {
    for (let i = 1; i < DEPARTMENTS.length; i++) {
      const d = DEPARTMENTS[i]!, s = newGame(0); while (s.depts.length < i) { s.cash = 1e9; openDepartment(s); }
      s.cash = d.cost; s.fame = FAME_LEVELS[d.level - 1]! - 1; expect(actions.openDepartment(s), d.id).toBe(false); s.fame++; s.cash--; expect(actions.openDepartment(s), d.id).toBe(false); s.cash++; expect(actions.openDepartment(s), d.id).toBe(true); expect(s.cash).toBe(0);
      expect(d.level).toBeGreaterThan(DEPARTMENTS[i - 1]!.level); expect(d.level).toBeLessThanOrEqual(FAME_LEVELS.length);
    }
  });
});

describe('later shops', () => {
  it('bring drawings, a finish, a repair, a musician and goals', () => {
    for (const { department: d, repair, member, goals } of SHOPS) {
      const art = SHOP_ART[d.id]!; expect(art, d.id).toBeDefined();
      for (const p of d.products) { expect(hasArt(p.id), p.id).toBe(true); expect(hasFinishes(p.id), p.id).toBe(true); expect(p.clues, p.id).toHaveLength(4); }
      expect(d.products.map(p => p.id)).toContain(member.plays); expect(goals.length).toBeGreaterThan(3);
      for (const c of repair.cases) { if (c.stuck) expect(hasArt(c.stuck), c.stuck).toBe(true); if (c.only) expect(d.products.map(p => p.id)).toContain(c.only); }
    }
    const looks = CAST.map(m => Object.values(m.look).join()); expect(new Set(looks).size).toBe(looks.length); expect(new Set(CAST.map(m => m.id)).size).toBe(CAST.length); expect(new Set(CAST.map(m => m.name)).size).toBe(CAST.length); expect(new Set(GOALS.map(g => g.text)).size).toBeGreaterThan(GOALS.length - 4);
  });
});

describe('content', () => {
  it('has unique ids, three products each, and always sells for a profit', () => {
    const all = DEPARTMENTS.flatMap(d => d.products); expect(new Set(all.map(p => p.id)).size).toBe(all.length);
    for (const d of DEPARTMENTS) { expect(d.products).toHaveLength(3); expect(d.products[0]!.unlock).toBe(0); expect(hasMat(d.id), d.id).toBe(true); } for (const p of all) { expect(p.sell).toBeGreaterThan(p.buy); expect(p.clues.length).toBeGreaterThan(2); }
  });
  it('has twice the clues for the shops of the first hour, and never the same one twice', () => {
    for (const d of DEPARTMENTS.slice(0, 2)) for (const p of d.products) expect(p.clues, p.id).toHaveLength(8);
    const all = DEPARTMENTS.flatMap(d => d.products.flatMap(p => p.clues)); expect(new Set(all).size).toBe(all.length); expect(Math.max(...all.map(c => c.length))).toBeLessThan(95);
  });
  it('keeps every fame level further away than the last', () => { for (let i = 2; i < FAME_LEVELS.length; i++) expect(FAME_LEVELS[i]! - FAME_LEVELS[i - 1]!).toBeGreaterThanOrEqual(FAME_LEVELS[i - 1]! - FAME_LEVELS[i - 2]!); expect(FAME_LEVELS[25]).toBe(1100000); expect(FAME_LEVELS.slice(26, 29)).toEqual([1500000, 2100000, 2900000]);
    // asked in any order, it always says the same
    for (const [fame, level] of [[1e6, 25], [0, 1], [1100000, 26], [1099999, 25], [1e40, FAME_LEVELS.length], [FAME_LEVELS[1]!, 2]] as const) expect(fameLevel(fame), `${fame}`).toBe(level); expect(fameStrollers(1000)).toBe(fameStrollers(26)); expect(fameStrollers(10)).toBe(5); });
  it('starts at fame level 1', () => expect(fameLevel(0)).toBe(1));
});
