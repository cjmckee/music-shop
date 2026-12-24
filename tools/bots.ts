// Plays the real rules with simple robot players and reports when each milestone is reached.
// `npm run balance` prints the results, and tests/balance.test.ts holds them to the plan.
import { deptDef, fameLevel, newGame, type State } from '../src/sim/state.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import { help, nextDepartment, openDepartment, order, tune, unlock, unpack, upgrade } from '../src/sim/actions.ts';
import { claimGoal } from '../src/sim/goals.ts';
import { FIRST_REQUESTS, inStock, REQUEST_EVERY } from '../src/sim/requests.ts';
import { orderCost, orderSize, upgradeCost } from '../src/sim/rules.ts';
import { UPGRADES } from '../src/content/upgrades.ts';
import { BAND_LEVEL } from '../src/content/fame.ts';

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

export function play(bot: Bot, maxHours: number): Record<string, Mark> {
  const s = newGame(0), marks: Record<string, Mark> = {}; let played = 0, asked = 0, nextAsk = FIRST_REQUESTS[0]!, seed = 1, gap = 0, longest = 0;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mark = (n: string, t: number) => { if (marks[n]) return; marks[n] = { played: played / 60, clock: t / 3600, level: fameLevel(s.fame) }; longest = Math.max(longest, played - gap); gap = played; };
  for (let t = 0; t < maxHours * 3600; t += LOOK) {
    if (!bot.online(t)) continue;
    if (t * 1000 > s.seen + LOOK * 1500) catchUp(s, t * 1000); else { advance(s, LOOK); s.seen = t * 1000; }
    played += LOOK;
    if (s.stats.sold) mark('First sale', t);
    s.depts.forEach((d, i) => d.shelves.forEach((_, j) => unpack(s, i, j)));
    if (bot.helps && (nextAsk -= LOOK) <= 0) {
      nextAsk = FIRST_REQUESTS[++asked] ?? REQUEST_EVERY;
      const stock = inStock(s), good = rnd() < bot.accuracy;
      if (fameLevel(s.fame) > 1 && rnd() < 0.2) tune(s, good); else if (stock.length) { const w = stock[Math.floor(rnd() * stock.length)]!; help(s, w, good ? w : 'cat'); }
    }
    s.depts.forEach((d, i) => {
      if (d.order) return;
      const def = deptDef(d), low = d.shelves.map((sh, j) => ({ sh, j, p: def.products[j]! })).filter(x => x.sh.open && x.sh.stock <= orderSize(d, x.p) * 0.35 && s.cash >= orderCost(d, x.p));
      const best = low.sort((a, b) => (b.p.sell - b.p.buy) * orderSize(d, b.p) - (a.p.sell - a.p.buy) * orderSize(d, a.p))[0];
      if (best) order(s, i, best.j);
    });
    while (claimGoal(s)) { /* rewards may complete the next one */ }
    const next = nextUnlock(s);
    if (next && s.cash >= next.cost * 1.1 && next.buy()) mark(next.name, t);
    const ups = s.depts.flatMap((d, i) => UPGRADES.map(u => ({ i, id: u.id, cost: upgradeCost(d, u.id) ?? Infinity }))).sort((a, b) => a.cost - b.cost)[0]!;
    if (ups.cost < (next ? next.cost * 0.3 : Infinity) && s.cash > ups.cost * 1.5 && upgrade(s, ups.i, ups.id)) { longest = Math.max(longest, played - gap); gap = played; }
    if (s.depts.length > 1 && fameLevel(s.fame) >= BAND_LEVEL) mark('Band arrives', t);
    if (!next && marks['Band arrives']) break;
  }
  marks['Longest wait'] = { played: longest / 60, clock: 0, level: 0 };
  return marks;
}

export const BOTS: Bot[] = [
  { name: 'Plays constantly, helps customers', helps: true, accuracy: 0.9, online: () => true },
  { name: 'Plays constantly, never helps', helps: false, accuracy: 0, online: () => true },
  { name: '10 min, then 3 min every 45 min', helps: true, accuracy: 0.9, online: t => t < 600 || (t % 86400 < 57600 && t % 2700 < 180) },
];
