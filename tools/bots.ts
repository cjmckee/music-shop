// Plays the real rules with simple robot players and reports when each milestone is reached.
// `npm run balance` prints the results, and tests/balance.test.ts holds them to the plan.
import type { Product } from '../src/content/departments.ts';
import { deptDef, fameLevel, newGame, type DeptState, type ShelfState, type State } from '../src/sim/state.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import { help, improve, nextDepartment, openDepartment, order, tune, unlock, unpack, upgrade } from '../src/sim/actions.ts';
import { claimGoal } from '../src/sim/goals.ts';
import { FIRST_VISITOR, VISITOR_EVERY } from '../src/content/visitors.ts';
import { rave, rushDelivery, sellShelf, teacherOffers, visitorsFor } from '../src/sim/visitors.ts';
import { FIRST_REQUESTS, inStock, pickWanted, REQUEST_EVERY, requestSpeed, SPOTS } from '../src/sim/requests.ts';
import { gradeCost, orderSize, quote, unitCost, unitPrice, upgradeCost } from '../src/sim/rules.ts';
import { UPGRADES } from '../src/content/upgrades.ts';
import { BAND_LEVEL } from '../src/content/fame.ts';

const profit = (d: DeptState, x: { p: Product; sh: ShelfState }) => (unitPrice(x.p, x.sh.grade) - unitCost(x.p, x.sh.grade)) * orderSize(d, x.p);

export interface Bot { name: string; helps: boolean; accuracy: number; online: (t: number) => boolean }
export interface Mark { played: number; clock: number; level: number }
const LOOK = 4; // the robot acts every few seconds, like a relaxed person

/** What would this player buy next? */
function nextUnlock(s: State): { cost: number; buy: () => boolean; name: string } | null {
  const list = s.depts.flatMap((d, i) => d.shelves.flatMap((sh, j) => !sh.open && d.shelves[j - 1]!.open ? [{ cost: deptDef(d).products[j]!.unlock, buy: () => unlock(s, i, j), name: deptDef(d).products[j]!.name }] : []));
  const nd = nextDepartment(s);
  if (nd) list.push({ cost: nd.cost, buy: () => openDepartment(s), name: nd.name });
  return list.sort((a, b) => a.cost - b.cost)[0] ?? null;
}

export function play(bot: Bot, maxHours: number, luck = 1): Record<string, Mark> {
  const s = newGame(0), marks: Record<string, Mark> = {}; let nextVisitor = FIRST_VISITOR, played = 0, asked = 0, nextAsk = FIRST_REQUESTS[0]!, seed = luck, gap = 0, longest = 0;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mark = (n: string, t: number) => { if (marks[n]) return; marks[n] = { played: played / 60, clock: t / 3600, level: fameLevel(s.fame) }; longest = Math.max(longest, played - gap); gap = played; };
  for (let t = 0; t < maxHours * 3600; t += LOOK) {
    if (!bot.online(t)) continue;
    if (t * 1000 > s.seen + LOOK * 1500) { catchUp(s, t * 1000); nextVisitor = Math.min(nextVisitor, FIRST_VISITOR); } else { advance(s, LOOK); s.seen = t * 1000; }
    played += LOOK;
    if (s.stats.sold) mark('First sale', t);
    s.depts.forEach((d, i) => d.shelves.forEach((_, j) => unpack(s, i, j)));
    if (bot.helps && (nextAsk -= LOOK) <= 0) {
      nextAsk = FIRST_REQUESTS[++asked] ?? REQUEST_EVERY / requestSpeed(s.depts.length, s.depts.length * SPOTS - 1) + 4; // one spot is usually busy, plus the time to walk up
      const here = inStock(s, Math.floor(rnd() * s.depts.length)), wanted = pickWanted(here.length ? here : inStock(s), rnd), good = rnd() < bot.accuracy;
      if (fameLevel(s.fame) > 1 && rnd() < 0.2) tune(s, good); else if (wanted) help(s, wanted, good ? wanted : 'cat');
    }
    if (bot.helps && fameLevel(s.fame) > 1 && (nextVisitor -= LOOK) <= 0) {
      const options = visitorsFor(s), v = options[Math.floor(rnd() * options.length)], offers = teacherOffers(s);
      if (v) nextVisitor = VISITOR_EVERY;
      if (v == 'roadie') rushDelivery(s, s.depts.map((d, i) => ({ i, left: d.order?.left ?? 0 })).sort((a, b) => b.left - a.left)[0]!.i);
      if (v == 'teacher') sellShelf(s, offers[Math.floor(rnd() * offers.length)]!);
      if (v == 'critic') rave(s);
    }
    s.depts.forEach((d, i) => {
      if (d.order) return;
      const def = deptDef(d), low = d.shelves.map((sh, j) => ({ sh, j, p: def.products[j]! })).filter(x => x.sh.open && x.sh.stock <= orderSize(d, x.p) * 0.35 && s.cash >= quote(s, d, x.p).cost);
      const best = low.sort((a, b) => profit(d, b) - profit(d, a))[0];
      if (best) order(s, i, best.j);
    });
    while (claimGoal(s)) { /* rewards may complete the next one */ }
    const next = nextUnlock(s);
    if (next && s.cash >= next.cost * 1.1 && next.buy()) mark(next.name, t);
    const ups = s.depts.flatMap((d, i) => [
      ...UPGRADES.map(u => ({ cost: upgradeCost(d, u.id) ?? Infinity, worth: 0.3, buy: () => upgrade(s, i, u.id) })),
      // better quality pays back faster, so players accept a bigger share of what they are saving for
      ...d.shelves.map((sh, j) => ({ cost: sh.open ? gradeCost(d, j) ?? Infinity : Infinity, worth: 0.6, buy: () => improve(s, i, j) })),
    ]).filter(u => u.cost < (next ? next.cost * u.worth : Infinity)).sort((a, b) => a.cost - b.cost)[0];
    if (ups && s.cash > ups.cost * 1.5 && ups.buy()) { longest = Math.max(longest, played - gap); gap = played; }
    if (s.depts.length > 1 && fameLevel(s.fame) >= BAND_LEVEL) mark('Band arrives', t);
    if (!next && marks['Band arrives']) break;
  }
  marks['Longest wait'] = { played: longest / 60, clock: 0, level: 0 };
  return marks;
}

/** The middle result of several runs, so one lucky or unlucky robot does not decide anything. */
export function typical(bot: Bot, maxHours: number, runs = 9): Record<string, Mark> {
  const all = Array.from({ length: runs }, (_, i) => play(bot, maxHours, 1 + i * 7919)), middle = (k: string, f: (m: Mark) => number) => all.flatMap(m => m[k] ? [f(m[k])] : []).sort((a, b) => a - b)[runs >> 1]!;
  return Object.fromEntries(Object.keys(all[0]!).map(k => [k, { played: middle(k, m => m.played), clock: middle(k, m => m.clock), level: middle(k, m => m.level) }]));
}

export const BOTS: Bot[] = [
  { name: 'Plays constantly, helps customers', helps: true, accuracy: 0.9, online: () => true },
  { name: 'Plays constantly, never helps', helps: false, accuracy: 0, online: () => true },
  { name: '10 min, then 3 min every 45 min', helps: true, accuracy: 0.9, online: t => t < 600 || (t % 86400 < 57600 && t % 2700 < 180) },
];
