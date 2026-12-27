import { DEPARTMENTS, PRODUCTS } from '../content/departments.ts';
import { BAD_REPAIR, HELP_FAME } from '../content/fame.ts';
import type { KioskId } from '../content/extras.ts';
import type { UpgradeId } from '../content/upgrades.ts';
import { comingTo, deliveryTime, gradeCost, helpPrice, kioskCost, kioskOpen, orderSize, quote, secondVanCost, signCost, unitPrice, upgradeCost, vanFree } from './rules.ts';
import { tell } from './board.ts';
import { welcome } from './roster.ts';
import { deptDef, fameLevel, newDept, type State } from './state.ts';

// Every action returns whether it happened, and changes nothing when it did not.

export function pay(s: State, cost: number) { if (s.cash < cost) return false; s.cash -= cost; return true; }

export function order(s: State, dept: number, shelf: number): boolean {
  const d = s.depts[dept], sh = d?.shelves[shelf];
  if (!d || !sh?.open || !vanFree(d) || comingTo(d, shelf) || sh.crate) return false;
  const p = deptDef(d).products[shelf]!;
  const { units, cost } = quote(s, d, p);
  if (!pay(s, cost)) return false;
  const total = deliveryTime(d, p, units);
  d.orders.push({ shelf, units, total, left: total }); s.stats.ordered++;
  return true;
}

export function unpack(s: State, dept: number, shelf: number): number {
  const sh = s.depts[dept]?.shelves[shelf];
  if (!sh?.crate) return 0;
  const units = sh.crate; sh.stock += units; sh.crate = 0; s.stats.unpacked++;
  return units;
}

/** Products unlock in order. A new one arrives with a full order, so the shelf does not run empty right away. */
export function unlock(s: State, dept: number, shelf: number): boolean {
  const d = s.depts[dept], sh = d?.shelves[shelf];
  if (!d || !sh || sh.open || (shelf > 0 && !d.shelves[shelf - 1]!.open)) return false;
  const p = deptDef(d).products[shelf]!;
  if (!pay(s, p.unlock)) return false;
  sh.open = true; sh.stock += orderSize(d, p);
  return true;
}

export const nextDepartment = (s: State) => DEPARTMENTS[s.depts.length] ?? null;

export function openDepartment(s: State): boolean {
  const d = nextDepartment(s);
  if (!d || fameLevel(s.fame) < d.level || !pay(s, d.cost)) return false;
  s.depts.push(newDept(d.id, 8)); welcome(s);
  return true;
}

export function upgrade(s: State, dept: number, id: UpgradeId): boolean {
  const d = s.depts[dept], cost = d && upgradeCost(d, id);
  if (!d || cost == null || !pay(s, cost)) return false;
  d.upgrades[id]++;
  return true;
}

/** Two deliveries at once from now on, for this shop alone. */
export function buyVan(s: State, dept: number): boolean {
  const d = s.depts[dept], cost = d && secondVanCost(s, dept);
  if (!d || cost == null || !pay(s, cost)) return false;
  d.vans++;
  return true;
}

/** Works for the whole street, also for shops that open later. */
export function buyKiosk(s: State, id: KioskId): boolean {
  const cost = kioskOpen(s) ? kioskCost(s, id) : null;
  if (cost == null || !pay(s, cost)) return false;
  s.kiosk[id]++;
  return true;
}

/** Raises a product's quality. Stock already on the shelf or on its way improves too. */
export function improve(s: State, dept: number, shelf: number): boolean {
  const d = s.depts[dept], sh = d?.shelves[shelf], cost = sh?.open ? gradeCost(d!, shelf) : null;
  if (!sh || cost == null || !pay(s, cost)) return false;
  sh.grade++;
  return true;
}

/** The musician puts their name on every one of them. It sells for more, and gives 1 more Sound on stage. */
export function sign(s: State, dept: number, shelf: number): boolean {
  const sh = s.depts[dept]?.shelves[shelf], cost = sh ? signCost(s, dept, shelf) : null;
  if (!sh || cost == null || !pay(s, cost)) return false;
  sh.grade++;
  return true;
}

/** Right: they pay extra and give extra fame. Wrong: no sale at all. */
export function help(s: State, wanted: string, picked: string): number {
  const sh = s.depts.flatMap(d => d.shelves.map((shelf, i) => ({ shelf, id: deptDef(d).products[i]!.id }))).find(x => x.id == wanted)?.shelf;
  if (wanted != picked || !sh || sh.stock < 1) { s.stats.missed++; return 0; }
  const price = Math.round(unitPrice(PRODUCTS[wanted]!, sh.grade) * helpPrice(s));
  sh.stock--; s.cash += price; s.fame += HELP_FAME; s.stats.sold++; s.stats.helped++; s.stats.earned += price;
  tell(s, { on: 'sold', product: wanted, n: 1 }); tell(s, { on: 'helped', shop: s.depts.find(d => deptDef(d).products.some(p => p.id == wanted))!.id });
  return price;
}

/** Every shop repairs what it sells. A good repair pays the same as selling one, a bad one a quarter. Nothing leaves the shelf. */
export function repair(s: State, dept: number, product: string, good: boolean): number {
  const d = s.depts[dept], i = d ? deptDef(d).products.findIndex(p => p.id == product) : -1;
  if (!d || i < 0) return 0;
  const paid = Math.round(unitPrice(PRODUCTS[product]!, d.shelves[i]!.grade) * (good ? 1 : BAD_REPAIR));
  s.cash += paid; s.fame += good ? HELP_FAME : 0; d.fixed++; s.stats.tuned++; s.stats.earned += paid; tell(s, { on: 'repaired', shop: d.id });
  return paid;
}
