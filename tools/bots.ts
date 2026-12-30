// Plays the real rules with simple robot players and reports when each milestone is reached.
// `npm run balance` prints the results, and tests/balance.test.ts holds them to the plan.
import type { Product } from '../src/content/departments.ts';
import { deptDef, fameLevel, newGame, type DeptState, type ShelfState, type State } from '../src/sim/state.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import { buyKiosk, buyVan, help, improve, nextDepartment, openDepartment, order, repair, sign, unlock, unpack, upgrade } from '../src/sim/actions.ts';
import { claimBandGoal, claimBookGoal, claimGoal } from '../src/sim/goals.ts';
import { FIRST_VISITOR, VISITOR_EVERY } from '../src/content/visitors.ts';
import { rave, rushDelivery, sellShelf, teacherOffers, visitorsFor } from '../src/sim/visitors.ts';
import { FIRST_REQUESTS, inStock, pickBroken, pickWanted, REPAIR_CHANCE, REQUEST_EVERY, requestSpeed, SPOTS } from '../src/sim/requests.ts';
import { comingTo, gradeCost, kioskCost, kioskOpen, orderSize, quote, secondVanCost, signCost, unitCost, unitPrice, upgradeCost, vanFree } from '../src/sim/rules.ts';
import { UPGRADES } from '../src/content/upgrades.ts';
import { hire, staffCost, staffOffered, train } from '../src/sim/staff.ts';
import { GEAR, KIOSK } from '../src/content/extras.ts';
import { BAND_LEVEL, FAME_LEVELS } from '../src/content/fame.ts';
import { OPENS_NEXT, VENUES, type Venue } from '../src/content/venues.ts';
import * as band from '../src/sim/band.ts';
import * as board from '../src/sim/board.ts';
import * as check from '../src/sim/soundcheck.ts';
import { TRADE, type Cell } from '../src/content/boxes.ts';
import * as tours from '../src/sim/tours.ts';
import { ALL_CARDS, ROUTES } from '../src/content/tours.ts';
import { GENRES } from '../src/content/genres.ts';
import { FIND, FINDS, FLYER_STARS, FOUND, TABLES } from '../src/content/finds.ts';
import { dig, inTown, inWindow, leftOn, payTable, place, playerOf } from '../src/sim/finds.ts';

const profit = (d: DeptState, x: { p: Product; sh: ShelfState }) => (unitPrice(x.p, x.sh.grade) - unitCost(x.p, x.sh.grade)) * orderSize(d, x.p);

export interface Bot { name: string; helps: boolean; accuracy: number; online: (t: number) => boolean; /** Leaves the garage alone, to see what the shop does by itself. */ shopOnly?: boolean; /** Never closes the game, so training is worth nothing to them. */ stays?: boolean }
export interface Mark { played: number; clock: number; level: number; cash: number }
const LOOK = 4; // the robot acts every few seconds, like a relaxed person

/** What would this player buy next? */
function nextUnlock(s: State): { cost: number; buy: () => boolean; name: string } | null {
  const list = s.depts.flatMap((d, i) => d.shelves.flatMap((sh, j) => !sh.open && d.shelves[j - 1]!.open ? [{ cost: deptDef(d).products[j]!.unlock, buy: () => unlock(s, i, j), name: deptDef(d).products[j]!.name }] : []));
  const nd = nextDepartment(s);
  if (nd && fameLevel(s.fame) >= nd.level) list.push({ cost: nd.cost, buy: () => openDepartment(s), name: nd.kind });
  return list.sort((a, b) => a.cost - b.cost)[0] ?? null;
}

/** Digs when it is not saving up for something, and puts what it finds where it helps. */
function market(s: State, rnd: () => number, next: number, mark: (name: string) => void): boolean {
  const t = inTown(s); if (!t || s.cash < t.price * 1.5 || t.price > next * .3 || !payTable(s)) return false;
  const f = dig(s, rnd)!, m = s.band!.members.find(m => m.id == playerOf(f.product).id)!, own = s.finds.owned.length, of = (r: string) => s.finds.owned.filter(p => FIND[p]!.rarity == r).length;
  const louder = band.memberSound({ ...m, product: f.product, grade: FOUND }) > band.memberSound(m), dept = s.depts.findIndex(d => deptDef(d).products.some(p => p.id == f.product));
  if (!(louder && place(s, f.product, 'band')) && (!inWindow(s, dept) || f.rarity != 'common')) place(s, f.product, 'window');
  mark('First find'); if (own == 12) mark('12 finds'); if (of('legendary')) mark('First legendary'); if (of('legendary') == 6) mark('All legendary'); if (own == FINDS.length) mark('Every find');
  return true;
}
/** From here on the best tables can come. */
const LARGEST_FLYERS = VENUES.findIndex(v => v.id == 'concert') + 1;
/** Where the best table comes from that still holds something, once there is nothing else to play for. */
const flyerFrom = (s: State) => inTown(s) ? null : TABLES.toReversed().find(t => leftOn(s, t).length && s.cash > t.price)?.venues[0] ?? null;

/** Side goals and requests that were paid out, by shops open, for tools/pace.ts. */
export const paidNotes: Record<number, number> = {}, kindsPaid: Record<string, number> = {};
/** Takes on every request, and collects what is done. */
function claimNotes(s: State): void {
  board.answerCaller(s, true);
  for (const n of [s.board.request, ...s.board.notes]) if (n && !board.isGap(n) && board.claimNote(s, n)) { paidNotes[s.depts.length] = (paidNotes[s.depts.length] ?? 0) + 1; const k = n.kind ?? n.of; kindsPaid[k] = (kindsPaid[k] ?? 0) + 1; }
}
/** The shortest show that finishes something on the goals page, with the stage for it. */
function forNote(s: State): { parts: band.Part[]; v: Venue } | null {
  const b = s.band!, asks = [s.board.request, ...s.board.notes].flatMap(n => { if (!n || board.isGap(n)) return []; const a = board.askOf(n)!; return a.test.on == 'show' && n.have < a.need ? [{ t: a.test, need: board.takes(a) }] : []; });
  return asks.flatMap(({ t, need }) => {
    const best = band.lineup(s, t.genre ? GENRES.find(g => g.id == t.genre)! : null); if (!best) return [];
    const parts = t.genre ? best : need.flatMap(p => band.partFor(s, p) ?? []); if (parts.length < need.length) return [];
    if (t.who) { const m = b.members.find(m => m.id == t.who)!; parts.push({ id: m.id, product: m.product, grade: m.grade }); }
    if (!t.genre) for (const p of best) if (parts.length < Math.min(t.most ?? 99, b.spots) && !parts.some(q => q.id == p.id) && p.product != t.without) parts.push(p);
    const as = { ...b, members: stageOf(b, parts) };
    if (!parts.length || t.find && !parts.some(p => p.grade == FOUND) || t.genre && band.playing(as)?.id != t.genre) return [];
    return VENUES.slice(0, b.venues).filter(v => (!t.venue || v.id == t.venue) && band.starsAt(as, v) >= (t.stars ?? 1)).slice(0, 1).map(v => ({ parts, v }));
  }).sort((x, y) => x.v.time - y.v.time)[0] ?? null;
}

/** Tries for a robot that moves its boxes about. It looks at the whole board now and then, not until nothing is left to gain. */
const TIDY = 150;
/** Spends every pass on the box that helps most right now, where it helps most. tidies: moves the others about as well, and joins what is alike. */
function plugIn(s: State, rnd: () => number, tidies: boolean): void {
  const b = s.band!, crowd = VENUES[b.venues - 1]!.crowd, { people } = band.soundcheck(b, crowd), n = people.length, c = b.check, boost = band.playing(b)?.boost, now = () => check.work(people, check.heardCells(b, n), boost).total, any = (n: number) => Math.floor(rnd() * n);
  const places = Array.from({ length: n }, (_, row) => Array.from({ length: check.placesIn(b, row) }, (_, at) => ({ row, at }))).flat();
  /** The best place for a box like this one, joined with one like it if that is where it goes. */
  const spot = (box: NonNullable<Cell>) => places.reduce((top, p) => { const was = c.cells[p.row]![p.at]!; c.cells[p.row]![p.at] = was && check.joins(was, box) ? check.join(was) : box; const total = now(); c.cells[p.row]![p.at] = was; return total > top.total ? { p, total } : top; }, { p: null as typeof places[number] | null, total: now() });
  const tidy = () => {
    let best = now();
    for (let i = 0; i < TIDY; i++) {
      const p = places[any(places.length)]!, q = any(4) || !c.spare.length ? places[any(places.length)]! : { row: null, at: any(c.spare.length) }, one = check.boxAt(b, p), other = check.boxAt(b, q); if (p == q || !one && !other || one && other && check.joins(one, other)) continue;
      if (q.row == null) { if (!one) { c.cells[p.row]![p.at] = other; c.spare.splice(q.at, 1); } else { c.cells[p.row]![p.at] = other; c.spare[q.at] = one; } } else { c.cells[p.row]![p.at] = other; c.cells[q.row]![q.at] = one; }
      const total = now(); if (total >= best) { best = total; continue; }
      c.cells[p.row]![p.at] = one; if (q.row == null) { if (!one) c.spare.splice(q.at, 0, other!); else c.spare[q.at] = other!; } else c.cells[q.row]![q.at] = other;
    }
  };
  while (check.passes(s) > 0) {
    if (check.shelfFull(b)) check.tradeIn(b, c.spare.map((x, i) => ({ i, l: x.level })).sort((x, y) => x.l - y.l).slice(0, TRADE).map(x => x.i));
    if (!check.look(s, rnd)) break;
    const k = c.offer!.map(k => ({ k, ...spot({ k, level: 1 }) })).sort((x, y) => y.total - x.total)[0]!.k; check.take(s, k);
    const from = { row: null, at: c.spare.length - 1 }, { p } = spot({ k, level: 1 }); if (p) check.shift(b, from, p);
    if (tidies) tidy();
  }
  // spares that fit somewhere by now
  for (let i = c.spare.length - 1; i >= 0; i--) { const { p } = spot(c.spare[i]!); if (p) check.shift(b, { row: null, at: i }, p); }
  if (!tidies) return;
  tidy();
  for (let again = true; again;) {
    again = false; const all = check.allBoxes(b), was = now();
    for (const one of all) { const two = all.find(x => x != one && check.joins(x.box, one.box)); if (!two) continue; const before = structuredClone(b.check.cells), shelf = structuredClone(c.spare); check.shift(b, one.at, two.at); tidy(); if (now() >= was) { again = true; break; } c.cells = before; c.spare = shelf; }
  }
}

/** How many shows were played in each genre, for tools/pace.ts. */
export const showsBy: Record<string, number> = {};
/** In the rows where they would stand, because that is what the boxes listen to. */
const stageOf = (b: NonNullable<State['band']>, parts: band.Part[]) => band.inRows(b, parts).map(p => ({ ...b.members.find(m => m.id == p.id)!, ...p, stage: true }));
const fameOf = (b: NonNullable<State['band']>, p: { parts: band.Part[]; v: Venue }) => { const as = { ...b, members: stageOf(b, p.parts) }; return band.reward(as, p.v, band.starsAt(as, p.v)).fame; };
export const toursBy = { tours: 0, shows: 0 };
/** Runs the band like a player who looks in on it whenever something is ready. back: how long until the player is here again, if something takes this long. Returns whether it bought something. */
function runBand(s: State, rnd: () => number, helps: boolean, mark: (name: string) => void, back: (seconds: number) => number): boolean {
  if (band.bandWaiting(s)) band.formBand(s, 'Robots');
  const b = s.band; if (!b) return false;
  const done = band.collectShow(s); if (done) toursBy.shows++; if (done?.opened) mark(done.opened.name); if (done?.route) mark(done.route.name);
  if (tours.collectTour(s)) toursBy.tours++; if (tours.cardsHere(b) == ALL_CARDS) mark('Every postcard'); if (b.stats.finale) mark('4 stars at the festival');
  const luck = helps ? rnd() : 0; band.collectSong(s, rnd, luck < .2 ? 0 : luck < .65 ? 1 : 2); band.write(s);
  while (claimBandGoal(s) || claimBookGoal(s)) { /* as above */ }
  if (band.canChange(b)) {
    plugIn(s, rnd, helps);
    // the goals suggest a first show before anything else
    if (!b.stats.shows) band.play(s, 'floor'); else {
      // a stage that opens the next venue, or else the genre and venue that bring the most fame a minute
      const plans = [null, ...band.genresFor(s)].flatMap(g => { const parts = band.lineup(s, g); return parts ? [parts] : []; }).concat([band.onStage(b).map(({ id, product, grade }) => ({ id, product, grade }))]).flatMap(parts => {
        const as = { ...b, members: stageOf(b, parts) };
        return VENUES.slice(0, b.venues).map((v, i) => { const stars = band.starsAt(as, v); return { parts, v, worth: band.reward(as, v, stars).fame / band.showTime(as, v) + (i == b.venues - 1 && (VENUES[b.venues] || !b.stats.finale) && stars >= OPENS_NEXT ? 1e9 : 0) }; });
      }).sort((x, y) => y.worth - x.worth);
      const from = s.band!.venues >= LARGEST_FLYERS ? flyerFrom(s) : null, opens = plans[0]!.worth >= 1e9, best = (opens ? plans[0] : null) ?? plans.find(p => p.v.id == from && band.starsAt({ ...b, members: stageOf(b, p.parts) }, p.v) >= FLYER_STARS) ?? forNote(s) ?? plans[0]!;
      // a show for a flyer or a goal is worth staying in town for, but not all night. A tour goes when it brings more, and new postcards count as well by the next time somebody looks
      const loud = plans.reduce((x, y) => fameOf(b, y) > fameOf(b, x) ? y : x), show = Math.max(...[best, ...plans].map(p => fameOf(b, p) / back(band.showTime({ ...b, members: stageOf(b, p.parts) }, p.v))));
      const soon = best != plans[0] && back(band.showTime({ ...b, members: stageOf(b, best.parts) }, best.v)) < 7.5 * 3600;
      const trip = opens || soon ? undefined : ROUTES.filter(r => tours.isOpen(b, r)).map(r => ({ r, worth: fameOf(b, loud) * r.shows * (b.cards[r.id]! < r.cards.length ? 1.5 : 1) / back(tours.tourTime(r)) })).sort((x, y) => y.worth - x.worth)[0];
      if (trip && trip.worth > show) { band.arrange(s, loud.parts); tours.leave(s, trip.r.id); } else {
      band.arrange(s, best.parts); const name = band.playing(b)?.name ?? 'No genre'; showsBy[name] = (showsBy[name] ?? 0) + 1; band.play(s, best.v.id); }
    }
  }
  const spot = band.nextSpot(b), wants = [spot && band.wantsSpot(b) && fameLevel(s.fame) >= spot.level ? { cost: spot.cost, buy: () => band.openSpot(s) } : null, band.slotCost(b) ? { cost: band.slotCost(b)!, buy: () => band.openSlot(s) } : null].filter(x => x != null).sort((x, y) => x.cost - y.cost);
  return !!wants[0] && s.cash > wants[0].cost * 1.2 && wants[0].buy();
}

/** until: stop once this has been reached, to save time. */
export function play(bot: Bot, maxHours: number, luck = 1, until = 'Shops complete'): Record<string, Mark> {
  const s = newGame(0); let taps = 0;
  const marks: Record<string, Mark> = {};
  /** What this shop's staff would cost next, for someone who has a use for it. */
  const staffPrice = (i: number) => staffOffered(s) && !(bot.stays && s.depts[i]!.staff != null) ? staffCost(s, i) : null;
  let nextVisitor = FIRST_VISITOR, played = 0, asked = 0, nextAsk = FIRST_REQUESTS[0]!, seed = luck, gap = 0, longest = 0;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mark = (n: string, t: number) => { if (marks[n]) return; marks[n] = { played: played / 60, clock: t / 3600, level: fameLevel(s.fame), cash: s.cash }; longest = Math.max(longest, played - gap); gap = played; };
  for (let t = 0; t < maxHours * 3600; t += LOOK) {
    if (!bot.online(t)) continue;
    if (t * 1000 > s.seen + LOOK * 1500) { catchUp(s, t * 1000); nextVisitor = Math.min(nextVisitor, FIRST_VISITOR); } else { advance(s, LOOK); s.seen = t * 1000; }
    played += LOOK;
    if (s.stats.sold) mark('First sale', t);
    s.depts.forEach((d, i) => d.shelves.forEach((_, j) => { if (unpack(s, i, j)) taps++; }));
    if (bot.helps && (nextAsk -= LOOK) <= 0) {
      nextAsk = FIRST_REQUESTS[++asked] ?? REQUEST_EVERY / requestSpeed(s.depts.length, s.depts.length * SPOTS - 1, fameLevel(s.fame)) + 4; // one spot is usually busy, plus the time to walk up
      const here = inStock(s, Math.floor(rnd() * s.depts.length)), wanted = pickWanted(here.length ? here : inStock(s), rnd), good = rnd() < bot.accuracy;
      if (fameLevel(s.fame) > 1 && rnd() < REPAIR_CHANCE) { const at = Math.floor(rnd() * s.depts.length); repair(s, at, pickBroken(s, at, rnd), good); } else if (wanted) help(s, wanted, good ? wanted : 'cat');
    }
    if (bot.helps && fameLevel(s.fame) > 1 && (nextVisitor -= LOOK) <= 0) {
      const options = visitorsFor(s), v = options[Math.floor(rnd() * options.length)], offers = teacherOffers(s);
      if (v) nextVisitor = VISITOR_EVERY;
      if (v == 'roadie') rushDelivery(s, ...s.depts.flatMap((d, i) => d.orders.map(o => ({ to: [i, o.shelf] as const, left: o.left }))).sort((a, b) => b.left - a.left)[0]!.to);
      if (v == 'teacher') sellShelf(s, offers[Math.floor(rnd() * offers.length)]!);
      if (v == 'critic') rave(s);
    }
    s.depts.forEach((d, i) => {
      if (!vanFree(d) || d.staff != null) return;
      const def = deptDef(d), low = d.shelves.map((sh, j) => ({ sh, j, p: def.products[j]! })).filter(x => x.sh.open && !comingTo(d, x.j) && x.sh.stock <= orderSize(d, x.p) * 0.35 && s.cash >= quote(s, d, x.p).cost);
      const best = low.sort((a, b) => profit(d, b) - profit(d, a))[0];
      if (best && order(s, i, best.j)) taps++;
    });
    while (claimGoal(s)) { /* rewards may complete the next one */ }
    if (!bot.shopOnly) claimNotes(s);
    if (!bot.shopOnly && runBand(s, rnd, bot.helps, n => mark(n, t), seconds => { let at = t + seconds; while (!bot.online(at)) at += 60; return at - t; })) { longest = Math.max(longest, played - gap); gap = played; }
    if (s.band && market(s, rnd, nextUnlock(s)?.cost ?? Infinity, n => mark(n, t))) { longest = Math.max(longest, played - gap); gap = played; }
    for (const l of [6, 7, 8]) if (s.fame >= FAME_LEVELS[l - 1]!) mark('Fame level ' + l, t);
    const lot = nextDepartment(s); if (lot && fameLevel(s.fame) >= lot.level) mark(lot.kind + ' level', t);
    const next = nextUnlock(s);
    if (next && s.cash >= next.cost * 1.1 && next.buy()) mark(next.name, t);
    const ups = s.depts.flatMap((d, i) => [
      ...UPGRADES.map(u => ({ cost: upgradeCost(d, u.id) ?? Infinity, worth: 0.3, buy: () => upgrade(s, i, u.id) })),
      { cost: staffPrice(i) ?? Infinity, worth: 0.6, buy: () => hire(s, i) || train(s, i) },
      { cost: secondVanCost(s, i) ?? Infinity, worth: 0.6, buy: () => buyVan(s, i) },
      // better quality pays back faster, so players accept a bigger share of what they are saving for
      ...d.shelves.map((sh, j) => ({ cost: sh.open ? gradeCost(d, j) ?? Infinity : Infinity, worth: 0.6, buy: () => improve(s, i, j) })),
      ...d.shelves.map((_, j) => ({ cost: signCost(s, i, j) ?? Infinity, worth: 0.6, buy: () => sign(s, i, j) })),
    ]).concat(s.band && !bot.shopOnly ? GEAR.map(x => ({ cost: band.gearCost(s.band!, x.id) ?? Infinity, worth: 0.4, buy: () => band.buyGear(s, x.id) })) : []).concat(kioskOpen(s) ? KIOSK.map(x => ({ cost: kioskCost(s, x.id) ?? Infinity, worth: 0.3, buy: () => buyKiosk(s, x.id) })) : []).filter(u => u.cost < (next ? next.cost * u.worth : Infinity)).sort((a, b) => a.cost - b.cost)[0];
    if (ups && s.cash > ups.cost * 1.5 && ups.buy()) { longest = Math.max(longest, played - gap); gap = played; }
    if (s.depts.length > 1 && fameLevel(s.fame) >= BAND_LEVEL) mark('Band arrives', t);
    if (!next && !nextDepartment(s) && s.depts.every((d, i) => staffPrice(i) == null && d.vans > 1 && UPGRADES.every(u => upgradeCost(d, u.id) == null) && d.shelves.every((_, j) => gradeCost(d, j) == null && signCost(s, i, j) == null)) && KIOSK.every(x => kioskCost(s, x.id) == null) && (bot.shopOnly || (!!s.band && GEAR.every(x => band.gearCost(s.band!, x.id) == null)))) mark('Shops complete', t);
    if (until == 'Every find' && marks[until]) break;
    if (marks[until] && until != 'Every find' && (bot.shopOnly || marks[until == 'Shops complete' ? 'Concert hall' : 'Music club'])) break;
  }
  marks['Longest wait'] = { played: longest / 60, clock: 0, level: 0, cash: 0 };
  marks['Restock taps'] = { played: taps / (played / 60), clock: 0, level: 0, cash: 0 };
  return marks;
}

/** The middle result of several runs, so one lucky or unlucky robot does not decide anything. */
export function typical(bot: Bot, maxHours: number, runs = 9, until?: string): Record<string, Mark> {
  const all = Array.from({ length: runs }, (_, i) => play(bot, maxHours, 1 + i * 7919, until)), middle = (k: string, f: (m: Mark) => number) => all.flatMap(m => m[k] ? [f(m[k])] : []).sort((a, b) => a - b)[runs >> 1]!;
  return Object.fromEntries(Object.keys(all[0]!).map(k => [k, { played: middle(k, m => m.played), clock: middle(k, m => m.clock), level: middle(k, m => m.level), cash: middle(k, m => m.cash) }]));
}

export const BOTS: Bot[] = [
  { name: 'Plays constantly, helps customers', helps: true, accuracy: 0.9, stays: true, online: () => true },
  { name: 'Plays constantly, never helps', helps: false, accuracy: 0, stays: true, online: () => true },
  { name: 'Helps customers, shop only', helps: true, accuracy: 0.9, stays: true, online: () => true, shopOnly: true },
  { name: 'Never helps, shop only', helps: false, accuracy: 0, stays: true, online: () => true, shopOnly: true },
  { name: '10 min, then 3 min every 45 min', helps: true, accuracy: 0.9, online: t => t < 600 || (t % 86400 < 57600 && t % 2700 < 180) },
  { name: '10 min, then 8 min three times a day', helps: true, accuracy: 0.9, online: t => t < 600 || [0, 6, 13].some(h => t % 86400 >= h * 3600 && t % 86400 < h * 3600 + 480) },
];
