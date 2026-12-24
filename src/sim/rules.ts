import type { Product } from '../content/departments.ts';
import { FAME_SPEED } from '../content/fame.ts';
import { BOOST_SPEED } from '../content/visitors.ts';
import { GRADE_GROWTH, GRADES, MAX_GRADE } from '../content/grades.ts';
import { COST_GROWTH, MAX_UPGRADE, UPGRADES, type UpgradeId } from '../content/upgrades.ts';
import { deptDef, fameLevel, type DeptState, type State } from './state.ts';

/** Two significant digits, so prices look like prices. */
const tidy = (n: number) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };

/** What one unit costs and sells for at a grade. The markup stays the same. */
export const unitCost = (p: Product, grade: number) => Math.round(p.buy * GRADES[grade]!.value);
export const unitPrice = (p: Product, grade: number) => Math.round(p.sell * GRADES[grade]!.value);
const gradeOf = (d: DeptState, p: Product) => d.shelves[deptDef(d).products.indexOf(p)]!.grade;

export const orderSize = (d: DeptState, p: Product) => Math.round(p.batch * (1 + 0.4 * d.upgrades.shelves));
export const orderCost = (d: DeptState, p: Product) => orderSize(d, p) * unitCost(p, gradeOf(d, p));

const PITY_UNITS = 5;
/** Nothing to sell, nothing on the way and not even one unit affordable. */
const isBroke = (s: State) => s.depts.every(d => !d.order && d.shelves.every((sh, i) => !sh.crate && !(sh.open && (sh.stock > 0 || s.cash >= unitCost(deptDef(d).products[i]!, sh.grade)))));
/** What an order would really be: smaller when cash is short, free when the player has nothing left. */
export function quote(s: State, d: DeptState, p: Product): { units: number; cost: number; free: boolean } {
  if (p == deptDef(d).products[0] && isBroke(s)) return { units: PITY_UNITS, cost: 0, free: true };
  const each = unitCost(p, gradeOf(d, p)), units = Math.min(orderSize(d, p), Math.max(0, Math.floor(s.cash / each)));
  return { units, cost: units * each, free: false };
}
export const deliveryTime = (d: DeptState, p: Product) => p.delivery * (1 - 0.1 * d.upgrades.van);
/** Sales per second while in stock. */
export const saleRate = (s: State, d: DeptState, p: Product) => (s.boost > 0 ? BOOST_SPEED : 1) * (1 + FAME_SPEED * (fameLevel(s.fame) - 1)) * (1 + 0.1 * d.upgrades.window) / p.interval;

export function upgradeCost(d: DeptState, id: UpgradeId): number | null {
  const level = d.upgrades[id];
  if (level >= MAX_UPGRADE) return null;
  return tidy(deptDef(d).upgradeBase * UPGRADES.find(u => u.id == id)!.cost * COST_GROWTH ** level);
}
export function gradeCost(d: DeptState, shelf: number): number | null {
  const { grade } = d.shelves[shelf]!;
  return grade >= MAX_GRADE ? null : tidy(deptDef(d).products[shelf]!.gradeCost * GRADE_GROWTH ** grade);
}
export const upgradesOwned = (s: State) => s.depts.reduce((n, d) => n + d.upgrades.van + d.upgrades.shelves + d.upgrades.window, 0);
