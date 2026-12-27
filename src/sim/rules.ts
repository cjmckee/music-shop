import { CAST, MAX_SKILL } from '../content/band.ts';
import { DEPARTMENTS, type Product } from '../content/departments.ts';
import { KIOSK, KIOSK_GROWTH, KIOSK_SHOPS, SNACK_TIP, type Extra, type KioskId } from '../content/extras.ts';
import { FAME_SPEED, HELP_PRICE } from '../content/fame.ts';
import { FIND, RARITY } from '../content/finds.ts';
import { RUSH_SPEED } from '../content/venues.ts';
import { BOOST_SPEED } from '../content/visitors.ts';
import { GRADE_GROWTH, GRADES, MAX_GRADE, SIGNED } from '../content/grades.ts';
import { COST_GROWTH, MAX_UPGRADE, MAX_VANS, SECOND_VAN, UPGRADES, type UpgradeId } from '../content/upgrades.ts';
import { deptDef, fameLevel, type DeptState, type State } from './state.ts';

/** Two significant digits, so prices look like prices. */
export const tidy = (n: number) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };

/** What one unit costs and sells for at a grade. The markup stays the same. */
export const unitCost = (p: Product, grade: number) => Math.round(p.buy * GRADES[grade]!.value);
export const unitPrice = (p: Product, grade: number) => Math.round(p.sell * GRADES[grade]!.value);
const gradeOf = (d: DeptState, p: Product) => d.shelves[deptDef(d).products.indexOf(p)]!.grade;

export const orderSize = (d: DeptState, p: Product) => Math.round(p.batch * (1 + 0.4 * d.upgrades.shelves));
export const orderCost = (d: DeptState, p: Product) => orderSize(d, p) * unitCost(p, gradeOf(d, p));
/** The smallest order there is: what a full one was before any bigger deliveries. */
const leastUnits = (d: DeptState, p: Product) => Math.min(orderSize(d, p), p.batch);
const leastCost = (d: DeptState, p: Product) => leastUnits(d, p) * unitCost(p, gradeOf(d, p));

/** Nothing to sell, nothing on the way and no restock affordable. */
const isBroke = (s: State) => s.depts.every(d => !d.orders.length && d.shelves.every((sh, i) => !sh.crate && !(sh.open && (sh.stock > 0 || s.cash >= leastCost(d, deptDef(d).products[i]!)))));
/** An order is a full restock, or as much of one as there is cash for, down to the smallest order. It is free for a player who has nothing left, so nobody can get stuck. */
export function quote(s: State, d: DeptState, p: Product): { units: number; cost: number; free: boolean } {
  const free = p == deptDef(d).products[0] && isBroke(s);
  if (free) return { units: orderSize(d, p), cost: 0, free };
  const each = unitCost(p, gradeOf(d, p)), units = Math.max(leastUnits(d, p), Math.min(orderSize(d, p), Math.floor(s.cash / each)));
  return { units, cost: units * each, free };
}
export const vanFree = (d: DeptState) => d.orders.length < d.vans;
/** What is on its way to a shelf. */
export const comingTo = (d: DeptState, shelf: number) => d.orders.find(o => o.shelf == shelf);
/** Less than a full restock takes less time, or a small order would keep the van from everything else. A third takes a little over half. */
export const deliveryTime = (d: DeptState, p: Product, units = orderSize(d, p)) => p.delivery * (1 - 0.1 * d.upgrades.van) * Math.sqrt(units / orderSize(d, p));
/** How much faster a shop sells because of the find in its window. */
export const windowSpeed = (s: State, d: DeptState) => { const on = s.finds.windows.length ? s.finds.windows.find(p => deptDef(d).products.some(x => x.id == p)) : null; return on ? RARITY[FIND[on]!.rarity].window / 100 : 0; };
/** Sales per second while in stock. */
export const saleRate = (s: State, d: DeptState, p: Product) => (s.boost > 0 ? BOOST_SPEED : 1) * (s.band?.rush?.products.includes(p.id) ? RUSH_SPEED : 1) * (1 + FAME_SPEED * (fameLevel(s.fame) - 1)) * (1 + 0.1 * d.upgrades.window) * (1 + windowSpeed(s, d)) / p.interval;

export function upgradeCost(d: DeptState, id: UpgradeId): number | null {
  const level = d.upgrades[id];
  if (level >= MAX_UPGRADE) return null;
  return tidy(deptDef(d).upgradeBase * UPGRADES.find(u => u.id == id)!.cost * COST_GROWTH ** level);
}
/** Who can sign this, or has: the shop's own musician, for their favorite, once it is Custom and they are as good as they get. */
export function signer(s: State, dept: number, shelf: number): string | null {
  const m = s.band?.members.find(m => m.id == CAST[dept]?.id), { grade } = s.depts[dept]!.shelves[shelf]!;
  return CAST[dept]?.plays == DEPARTMENTS[dept]!.products[shelf]!.id && (grade == SIGNED || (grade == MAX_GRADE && !!m && m.skill >= MAX_SKILL)) ? CAST[dept]!.id : null;
}
export const signCost = (s: State, dept: number, shelf: number): number | null => signer(s, dept, shelf) && s.depts[dept]!.shelves[shelf]!.grade < SIGNED ? tidy(DEPARTMENTS[dept]!.products[shelf]!.gradeCost * GRADE_GROWTH ** MAX_GRADE) : null;
/** Null until the van is as fast as it gets, and once there are two. */
export const secondVanCost = (s: State, dept: number): number | null => { const d = s.depts[dept]!; return d.upgrades.van < MAX_UPGRADE || d.vans >= MAX_VANS ? null : SECOND_VAN[dept]!; };
export function gradeCost(d: DeptState, shelf: number): number | null {
  const { grade } = d.shelves[shelf]!;
  return grade >= MAX_GRADE ? null : tidy(deptDef(d).products[shelf]!.gradeCost * GRADE_GROWTH ** grade);
}
/** The next level of something from the garage or the kiosk. growth: for what has none of its own. Null once it has them all. */
export const extraCost = (x: Extra<string>, level: number, growth: number): number | null => level >= x.levels ? null : tidy(x.cost * (x.growth ?? growth) ** level);
export const kioskOpen = (s: State) => s.depts.length >= KIOSK_SHOPS;
export const kioskCost = (s: State, id: KioskId): number | null => extraCost(KIOSK.find(x => x.id == id)!, s.kiosk[id], KIOSK_GROWTH);
/** What a customer pays when the player helps them, compared with the normal price. */
export const helpPrice = (s: State) => HELP_PRICE + SNACK_TIP * s.kiosk.snacks;
export const upgradesOwned = (s: State) => s.depts.reduce((n, d) => n + d.upgrades.van + d.upgrades.shelves + d.upgrades.window, 0);
