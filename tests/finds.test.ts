import { describe, expect, it } from 'vitest';
import { CAST, isFavorite } from '../src/content/band.ts';
import { DEPARTMENTS, PRODUCTS } from '../src/content/departments.ts';
import { FIND, FINDS, FOUND, RARITIES, SIZE, TABLES } from '../src/content/finds.ts';
import { BOOK_GOALS, GOALS } from '../src/content/goals.ts';
import { VENUES } from '../src/content/venues.ts';
import { advance } from '../src/sim/advance.ts';
import { arrange, choices, collectShow, formBand, give, lineup, memberSound, play, regular } from '../src/sim/band.ts';
import { anyPlaced, canPlace, clue, dig, findsOf, flyer, inTown, inWindow, leftOn, marketKnown, newDig, payTable, place, whereIs, type Dig } from '../src/sim/finds.ts';
import { bookGoal, claimBookGoal, currentGoal } from '../src/sim/goals.ts';
import { saleRate } from '../src/sim/rules.ts';
import { parseSave } from '../src/sim/save.ts';
import { newGame, type State } from '../src/sim/state.ts';
import { openDepartment } from './help.ts';

type Game = State & { band: NonNullable<State['band']> };
const start = (shops = 8): Game => {
  const s = newGame(0); s.cash = 1e9; s.fame = 1e6; while (s.depts.length < shops) openDepartment(s); formBand(s, 'Test'); s.band!.spots = 6; s.band!.stats.shows = 1;
  s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; x.stock = 50; })); return s as Game;
};
const own = (s: State, ...products: string[]) => { s.finds.owned.push(...products); }, gus = (s: Game) => s.band.members.find(m => m.id == 'gus')!;
const stock = (s: State) => s.depts.map(d => d.shelves.map(x => x.stock)), again = (s: State) => parseSave(JSON.parse(JSON.stringify(s)));

describe('the list of finds', () => {
  it('has one for each instrument, in street order, with a name and a story of its own', () => { expect(FINDS.map(f => f.product)).toEqual(Object.keys(PRODUCTS)); for (const k of ['name', 'line'] as const) expect(new Set(FINDS.map(f => f[k])).size).toBe(24); });
  it('has 10 common, 8 rare and 6 legendary ones, and every legendary one is a favorite', () => { expect(RARITIES.map(r => FINDS.filter(f => f.rarity == r).length)).toEqual([10, 8, 6]); for (const f of FINDS) if (f.rarity == 'legendary') expect(isFavorite(f.product), f.name).toBe(true); else if (f.rarity == 'common') expect(isFavorite(f.product), f.name).toBe(false); });
  it('has one table for each rarity, and every venue brings one at most', () => { expect(TABLES.map(t => t.rarity)).toEqual(RARITIES); const all = TABLES.flatMap(t => t.venues); expect(new Set(all).size).toBe(all.length); expect(all).toEqual(VENUES.slice(2).map(v => v.id)); });
});

describe('the flea market', () => {
  it('comes to town after every show with 4 or 5 stars, and the venue decides the table', () => {
    const s = start(); expect(marketKnown(s)).toBe(false);
    for (const v of VENUES) for (const stars of [1, 2, 3, 4, 5]) { s.finds.market = null; const t = TABLES.find(t => t.venues.includes(v.id)); expect(flyer(s, v.id, stars)?.id, v.id + stars).toBe(stars > 3 ? t?.id : undefined); expect(inTown(s)).toBe(stars > 3 && t ? t : null); }
  });
  it('is part of what a show brings', () => { const s = start(); s.band.venues = 8; s.band.gear.amps = 5; arrange(s, lineup(s, null)); play(s, 'coffee'); advance(s, 4000); expect(s.finds.market).toBeNull(); expect(collectShow(s)!.flyer!.id).toBe('shoebox'); expect(s.finds.market).toBe('shoebox'); play(s, 'floor'); advance(s, 4000); expect(collectShow(s)!.flyer).toBeNull(); expect(s.finds.market).toBe('shoebox'); });
  it('says which table a show takes the place of, but only when it is another one and still for sale', () => {
    const show = (market: string | null, paid = false) => { const s = start(); s.band.venues = 8; s.band.gear.amps = 5; arrange(s, lineup(s, null)); s.finds.market = market; s.finds.paid = paid; play(s, 'coffee'); advance(s, 4000); const r = collectShow(s)!; return [r.flyer?.id, r.instead?.id]; };
    expect([show(null), show('shoebox'), show('estate'), show('estate', true)]).toEqual([['shoebox', undefined], ['shoebox', undefined], ['shoebox', 'estate'], [undefined, undefined]]);
  });
  it('waits, and a newer flyer brings its own table', () => { const s = start(); flyer(s, 'concert', 4); advance(s, 1e5); expect(inTown(s)!.id).toBe('estate'); flyer(s, 'bar', 4); expect(inTown(s)!.id).toBe('shoebox'); });
  it('gives one thing for each visit, never the same one twice, until there is nothing left', () => {
    const s = start(); let n = 0; for (const t of TABLES) { while (flyer(s, t.venues[0]!, 4)) { expect(payTable(s)).toBe(true); const f = dig(s, Math.random)!; expect(f.rarity).toBe(t.rarity); expect(s.finds.market).toBeNull(); expect(dig(s, Math.random)).toBeNull(); n++; } expect(leftOn(s, t)).toEqual([]); }
    expect(n).toBe(24); expect(new Set(s.finds.owned).size).toBe(24); expect(marketKnown(s)).toBe(true);
  });
  it('costs what it says, and nothing without enough cash', () => {
    for (const t of TABLES) { const s = start(); s.finds.market = t.id; s.cash = t.price; expect(dig(s, () => 0)).toBeNull(); expect(payTable(s)).toBe(true); expect(s.cash).toBe(0); expect(payTable(s)).toBe(false); expect(dig(s, () => 0)).toBeTruthy(); expect(s.finds.paid).toBe(false); }
    const s = start(); s.finds.market = 'estate'; s.cash = 19_999_999; const before = structuredClone(s); expect(payTable(s)).toBe(false); expect(dig(s, () => 0)).toBeNull(); expect(s).toEqual(before);
  });
  it('keeps a table that is paid for, whatever else happens', () => { const s = start(); flyer(s, 'bar', 4); payTable(s); expect(flyer(s, 'concert', 5)).toBeNull(); const later = again(s)!; expect(later).toEqual(s); later.cash = 0; expect(dig(later, () => 0)!.rarity).toBe('common'); });
  it('only has things for shops that are open', () => { const s = start(2); expect(TABLES.map(t => leftOn(s, t).map(f => f.product))).toEqual([['acoustic', 'tambourine'], ['electric', 'drums'], ['ukulele', 'bongos']]); own(s, 'acoustic', 'tambourine'); expect(flyer(s, 'bar', 5)).toBeNull(); openDepartment(s); expect(flyer(s, 'bar', 5)!.id).toBe('shoebox'); });
});

describe('where a find is', () => {
  it('is worth more the rarer it is, on top of skill and the favorite', () => { const s = start(), m = gus(s), base = m.skill; own(s, 'tuba', 'trumpet', 'trombone'); for (const [p, n] of [['trumpet', 4], ['trombone', 5], ['tuba', 7]] as const) { expect(place(s, p, 'band')).toBe(true); expect(memberSound(m)).toBe(base + n); expect(whereIs(s, p)).toBe('band'); } });
  it('never becomes stock, and the instrument they had is kept for them', () => {
    const s = start(), m = gus(s), before = stock(s); own(s, 'tuba', 'trombone'); m.grade = 4; place(s, 'tuba', 'band'); place(s, 'trombone', 'band'); expect(stock(s)).toEqual(before); expect(m.spare).toEqual({ product: 'tuba', grade: 4 }); expect(whereIs(s, 'tuba')).toBeNull();
    // it goes to a window, and they pick up what they had, even with empty shelves
    s.depts[2]!.shelves.forEach(x => { x.stock = 0; }); place(s, 'trombone', 'window'); expect([m.product, m.grade, m.spare]).toEqual(['tuba', 4, undefined]);
    place(s, 'tuba', 'band'); expect(choices(s, 'gus')).toEqual([{ product: 'trombone', grade: FOUND }, { product: 'tuba', grade: 4 }]); expect(give(s, 'gus', 'tuba', 4)).toBe(true); expect([m.product, m.grade, m.spare]).toEqual(['tuba', 4, undefined]); expect(stock(s)[2]).toEqual([0, 0, 0]);
  });
  it('goes to the window, and a regular one of the same instrument takes its place', () => {
    const s = start(), m = gus(s); own(s, 'trombone'); m.grade = 4; s.depts[2]!.shelves[1]!.grade = 2; place(s, 'trombone', 'band'); const { gifts } = s.band.stats, next = regular(s, m); expect(place(s, 'trombone', 'window')).toBe(true);
    expect(next).toEqual({ product: 'trombone', grade: 2 }); expect(m).toMatchObject(next); expect(m.spare).toBeUndefined(); expect([whereIs(s, 'trombone'), s.band.stats.gifts]).toEqual(['window', gifts]);
    // the one they had before is in the shop now, and nothing is lost
    expect(s.depts[2]!.shelves.map(x => x.stock)).toEqual([50, 49, 51]); expect(again(s)).toEqual(s);
  });
  it('is known to its own shop only', () => { const s = start(); expect(anyPlaced(s)).toBe(false); own(s, 'tuba', 'harp', 'trumpet'); expect(findsOf(s, 2).map(f => f.product)).toEqual(['trumpet', 'tuba']); expect(findsOf(s, 0)).toEqual([]); expect(anyPlaced(s)).toBe(false); place(s, 'harp', 'band'); expect(anyPlaced(s)).toBe(true); });
  it('makes room for something from the shelf, which takes back the one they had before', () => { const s = start(), m = gus(s); own(s, 'tuba'); place(s, 'tuba', 'band'); s.depts[2]!.shelves[0]!.grade = 3; expect(give(s, 'gus', 'trumpet', 3)).toBe(true); expect(s.depts[2]!.shelves.map(x => x.stock)).toEqual([49, 50, 51]); expect([m.product, m.grade, m.spare, whereIs(s, 'tuba')]).toEqual(['trumpet', 3, undefined, null]); });
  it('makes one shop sell faster from its window, by how rare it is', () => {
    const s = start(), rate = (i: number) => saleRate(s, s.depts[i]!, DEPARTMENTS[i]!.products[1]!), all = s.depts.map((_, i) => rate(i)); own(s, 'trumpet', 'trombone', 'tuba');
    for (const [p, k] of [['trumpet', 1.05], ['trombone', 1.1], ['tuba', 1.15]] as const) { expect(place(s, p, 'window')).toBe(true); expect(inWindow(s, 2)).toBe(FIND[p]); expect(s.finds.windows).toEqual([p]); s.depts.forEach((_, i) => expect(rate(i) / all[i]!).toBeCloseTo(i == 2 ? k : 1)); }
  });
  it('is in one place at a time', () => { const s = start(); own(s, 'tuba'); place(s, 'tuba', 'window'); place(s, 'tuba', 'band'); expect(s.finds.windows).toEqual([]); place(s, 'tuba', 'window'); expect(gus(s).grade).toBe(0); expect(canPlace(s, 'tuba', 'window')).toBe(false); expect(canPlace(s, 'harp', 'window')).toBe(false); });
  it('stays with the band while they are away, but windows can be changed', () => { const s = start(); own(s, 'tuba', 'trumpet', 'sax'); place(s, 'tuba', 'band'); play(s, 'floor'); const before = structuredClone(s); expect(place(s, 'tuba', 'window')).toBe(false); expect(place(s, 'trumpet', 'band')).toBe(false); expect(s).toEqual(before); expect(place(s, 'sax', 'window')).toBe(true); });
  it('is used when a stage is set up, except from a window', () => { const s = start(); own(s, 'tuba', 'harp'); place(s, 'harp', 'window'); arrange(s, lineup(s, null)); expect(gus(s).grade).toBe(FOUND); expect(whereIs(s, 'harp')).toBe('window'); expect(s.band.members.find(m => m.id == 'seraphina')!.grade).toBe(0); });
  it('can only be played by the musician of its shop', () => { for (const f of FINDS) { const s = start(); own(s, f.product); expect(place(s, f.product, 'band')).toBe(true); expect(s.band.members.filter(m => m.grade == FOUND).map(m => m.id)).toEqual([CAST[DEPARTMENTS.findIndex(d => d.products.some(p => p.id == f.product))]!.id]); } });
});

describe('digging', () => {
  it('tells how far away it is', () => { const d: Dig = { at: 12, open: [] }; expect(Array.from({ length: 25 }, (_, i) => clue(d, i)).join('')).toBe('2222221112210122111222222'); expect(clue({ at: 0, open: [] }, 24)).toBe(3); expect(new Set(Array.from({ length: 25 }, (_, i) => newDig(() => i / 25).at)).size).toBe(25); });
  it('is quick for somebody who follows the dust, wherever the treasure is', () => {
    const cells = Array.from({ length: SIZE * SIZE }, (_, i) => i), taps = cells.map(at => { let left = cells; for (let n = 1; ; n++) {
      // the tap that leaves the fewest places, whatever it shows
      const worst = (i: number) => { const n = [0, 0, 0, 0]; left.forEach(x => n[clue({ at: x, open: [] }, i)]!++); return Math.max(...n); }, i = left.toSorted((a, b) => worst(a) - worst(b))[0]!;
      if (i == at) return n; const c = clue({ at, open: [] }, i); left = left.filter(x => clue({ at: x, open: [] }, i) == c);
    } });
    expect(Math.max(...taps)).toBeLessThan(8);
  });
});

describe('saves and goals', () => {
  it('keeps every find and where it is', () => { const s = start(); own(s, 'tuba', 'harp', 'trumpet'); place(s, 'tuba', 'band'); place(s, 'harp', 'window'); s.finds.market = 'estate'; expect(again(s)).toEqual(s); });
  it('repairs what cannot be', () => {
    const s = start(); own(s, 'tuba', 'harp', 'violin'); place(s, 'tuba', 'band'); const raw = structuredClone(s) as any; raw.finds.owned.push('kazoo', 'tuba', 7); raw.finds.windows = ['tuba', 'sax', 'harp', 'violin']; raw.finds.market = 'garden'; expect(again(raw)!.finds).toEqual({ owned: ['tuba', 'harp', 'violin'], windows: ['harp'], market: null, paid: false, goal: 0 });
    // a find they never had, or no idea what they had before
    raw.finds.owned = ['harp']; expect(again(raw)!.band!.members.find(m => m.id == 'gus')).toMatchObject({ product: 'tuba', grade: 0 }); const lost = structuredClone(s) as any; delete lost.band.members.find((m: any) => m.id == 'gus').spare; expect(again(lost)!.band!.members.find(m => m.id == 'gus')).toMatchObject({ grade: FOUND, spare: { product: 'tuba', grade: 0 } });
    const none = structuredClone(s) as any; none.finds = 'none'; expect(again(none)!.finds).toEqual({ owned: [], windows: [], market: null, paid: false, goal: 0 });
  });
  it('has goals of its own, which leave those of the shop alone and count work already done', () => {
    const s = start(), { goal } = structuredClone(s); expect(bookGoal(s)!.done).toBe(false); expect(claimBookGoal(s)).toBeNull(); own(s, 'tuba'); expect(claimBookGoal(s)!.cash).toBe(25000); expect(claimBookGoal(s)).toBeNull(); place(s, 'tuba', 'window'); expect(claimBookGoal(s)).toBeTruthy(); expect(bookGoal(s)).toMatchObject({ have: 1, need: 12 });
    own(s, ...FINDS.map(f => f.product).filter(p => p != 'tuba')); expect([claimBookGoal(s), claimBookGoal(s)].every(Boolean)).toBe(true); expect(bookGoal(s)).toBeNull(); expect(s.goal).toEqual(goal); expect(currentGoal(s)).toBeTruthy();
  });
  it('never pays for a dig', () => { expect(GOALS.some(g => g.test.kind == 'finds' || g.test.kind == 'onShow')).toBe(false); const cheapest = [TABLES[0]!, TABLES[0]!, TABLES[1]!, TABLES[2]!]; BOOK_GOALS.forEach((g, i) => expect(g.cash).toBeLessThanOrEqual(cheapest[i]!.price / 2)); });
});
