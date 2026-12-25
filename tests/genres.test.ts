import { describe, expect, it } from 'vitest';
import { isFavorite, MAX_SKILL } from '../src/content/band.ts';
import { DEPARTMENTS, PRODUCTS } from '../src/content/departments.ts';
import { GENRE, GENRES, genrePay } from '../src/content/genres.ts';
import { VENUES } from '../src/content/venues.ts';
import { advance } from '../src/sim/advance.ts';
import { arrange, buyGear, canSetUp, collectShow, formBand, genresFor, lineup, onStage, play, playing, reward, setUp, sound, starsAt } from '../src/sim/band.ts';
import { newGame, type State } from '../src/sim/state.ts';
import { openDepartment } from './help.ts';

type Game = State & { band: NonNullable<State['band']> };
/** This many shops, full of everything, and a band with room for six. */
const start = (shops = 8, spots = 6): Game => {
  const s = newGame(0); s.cash = 1e9; s.fame = 1e6; while (s.depts.length < shops) openDepartment(s); formBand(s, 'Test'); s.band!.spots = spots;
  s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; x.stock = 50; })); return s as Game;
};
const names = (s: Game) => onStage(s.band).map(m => m.product).sort();
const gig = (s: Game) => { expect(play(s, 'floor')).toBe(true); advance(s, 3600); return collectShow(s)!; };
const shop = (p: string) => DEPARTMENTS.findIndex(d => d.products.some(x => x.id == p));

describe('the list of genres', () => {
  it('follows the rules: one instrument a shop, never only favorites, and every product somewhere', () => {
    for (const g of GENRES) { expect(new Set(g.plays.map(shop)).size, g.name).toBe(g.plays.length); expect(g.plays.every(isFavorite), g.name).toBe(false); expect(genrePay(g), g.name).toBeGreaterThan(0); }
    expect(Object.keys(PRODUCTS).filter(p => !GENRES.some(g => g.plays.includes(p)))).toEqual([]); expect(new Set(GENRES.map(g => g.id)).size).toBe(GENRES.length); expect(new Set(GENRES.map(g => [...g.plays].sort().join())).size).toBe(GENRES.length);
  });
  it('is in the order they become possible, with the newest shop last in each, which is the hint', () => {
    const last = GENRES.map(g => Math.max(...g.plays.map(shop))); expect(last).toEqual([...last].sort((a, b) => a - b)); GENRES.forEach((g, i) => { if (g.plays.length > 2) expect(shop(g.plays.at(-1)!), g.name).toBe(last[i]); });
    expect([2, 3, 4, 5, 6, 7, 8].map(n => genresFor(start(n)).length)).toEqual([3, 5, 6, 8, 9, 11, 14]); expect(genresFor(start(3))[0]!.id).toBe('parade');
  });
  it('has something to find at every stage size, and every one of them fits', () => { for (const g of GENRES) { const s = start(); s.band.spots = g.plays.length; expect(lineup(s, g)!.map(p => p.product), g.name).toEqual(g.plays); } });
});

describe('a genre', () => {
  it('adds its share to the cash and fame of a show, and changes neither Sound, stars nor the shops', () => {
    const v = VENUES[5]!;
    for (const g of GENRES) {
      const s = start(); s.band.genres = [g.id]; expect(setUp(s, g.id), g.name).toBe(true); expect(playing(s.band)).toBe(g); expect(g.plays.every(p => names(s).includes(p))).toBe(true);
      // the same people with one of the instruments out of the genre
      const now = reward(s.band, v, 3), loud = sound(s.band); const m = s.band.members.find(m => m.product == g.plays.find(p => !isFavorite(p)))!, own = m.product; m.product = 'nothing';
      const other = playing(s.band); if (!other) { const plain = reward(s.band, v, 3); expect(now.cash / plain.cash, g.name).toBeCloseTo(1 + genrePay(g), 3); expect(now.fame / plain.fame, g.name).toBeCloseTo(1 + genrePay(g), 3); }
      expect(sound(s.band)).toBe(loud); m.product = own;
    }
  });
  it('pays the example from the plan: $84,000 at the town hall', () => { const s = start(7, 3); s.band.genres = ['swamp']; setUp(s, 'swamp'); expect(names(s)).toEqual(['banjo', 'synth', 'tuba']); expect(reward(s.band, VENUES[5]!, 3).cash).toBe(84000); });
  it('works together with posters', () => { const s = start(7, 3); s.band.genres = ['swamp']; setUp(s, 'swamp'); const before = reward(s.band, VENUES[5]!, 3).fame; for (let i = 0; i < 5; i++) buyGear(s, 'posters'); expect(reward(s.band, VENUES[5]!, 3).fame / before).toBeCloseTo(1.5, 3); });
  it('needs all of its instruments on stage, not on the sofa', () => { const s = start(7, 3); s.band.genres = ['swamp']; setUp(s, 'swamp'); s.band.members.find(m => m.product == 'banjo')!.stage = false; expect(playing(s.band)).toBeNull(); });
  it('counts once: the biggest, and of two that are as big the one nobody has heard', () => {
    const s = start(), stage = (...ps: string[]) => { const parts = ps.map(product => ({ id: s.band.members[shop(product)]!.id, product, grade: 0 })); expect(arrange(s, parts)).toBe(true); return playing(s.band)?.id; };
    expect(stage('acoustic', 'bongos')).toBe('campfire'); expect(stage('acoustic', 'bongos', 'trumpet')).toBe('elevator');
    // School Metal and Swamp Rave at once
    s.band.genres = ['school']; expect(stage('electric', 'drums', 'recorder', 'tuba', 'synth', 'banjo')).toBe('swamp'); s.band.genres = ['swamp']; expect(playing(s.band)!.id).toBe('school'); const both = reward(s.band, VENUES[5]!, 3).cash; s.band.genres = ['school', 'swamp']; expect(reward(s.band, VENUES[5]!, 3).cash).toBe(both);
  });
  it('is found when the show is collected, once', () => {
    const s = start(2, 2); arrange(s, lineup(s, GENRE.garage!)); play(s, 'floor'); expect(s.band.genres).toEqual([]); advance(s, 60); expect(s.band.genres).toEqual([]);
    expect(collectShow(s)!.found).toBe(GENRE.garage); expect(s.band.genres).toEqual(['garage']); expect(gig(s).found).toBeNull(); expect(s.band.genres).toEqual(['garage']);
  });
  it('is no luck: the founders with their favorites play nothing special', () => { const s = start(2, 2); expect(playing(s.band)).toBeNull(); expect(gig(s).found).toBeNull(); });
});

describe('setting one up', () => {
  it('takes the instruments from the shelves, the best people for the other spots, and never ends up as something else', () => {
    for (const g of GENRES) for (const spots of [2, 3, 4, 5, 6]) {
      const s = start(); s.band.spots = spots; s.band.genres = GENRES.map(x => x.id); const stock = () => s.depts.reduce((n, d) => n + d.shelves.reduce((n, x) => n + x.stock, 0), 0), before = stock();
      if (g.plays.length > spots) { const old = JSON.stringify(s); expect([canSetUp(s, g.id), setUp(s, g.id), JSON.stringify(s) == old]).toEqual([false, false, true]); continue; }
      expect(setUp(s, g.id), `${g.name}, ${spots}`).toBe(true); expect(playing(s.band), `${g.name}, ${spots}`).toBe(g); expect(onStage(s.band), `${g.name}, ${spots}`).toHaveLength(spots); expect(stock()).toBe(before); expect([canSetUp(s, g.id), setUp(s, g.id)]).toEqual([false, false]);
    }
  });
  it('gives everyone else what they are best with again', () => { const s = start(3, 3); s.band.genres = ['garage', 'parade', 'elevator']; setUp(s, 'elevator'); expect(names(s)).toEqual(['acoustic', 'bongos', 'trumpet']); setUp(s, 'garage'); expect(names(s)).toEqual(['drums', 'electric', 'tuba']); });
  it('is refused for a genre nobody has played, during a show, or without an instrument', () => {
    const s = start(2, 2), no = () => { const before = JSON.stringify(s); expect(setUp(s, 'garage')).toBe(false); expect(JSON.stringify(s)).toBe(before); }; no(); s.band.genres = ['garage'];
    s.depts[1]!.shelves[2]!.stock = 0; no(); s.depts[1]!.shelves[2]!.stock = 1; expect(setUp(s, 'garage', 'drums')).toBe(false); play(s, 'floor'); no(); advance(s, 60); no(); collectShow(s); s.depts[1]!.shelves[2]!.stock = 1; expect(setUp(s, 'garage')).toBe(true); expect(s.depts[1]!.shelves[2]!.stock).toBe(0);
    // already in their hands, so an empty shelf does not matter
    s.band.genres.push('picnic'); setUp(s, 'picnic'); s.depts.forEach(d => { d.shelves[2]!.stock = 1; }); setUp(s, 'garage'); s.band.members[0]!.stage = false; expect(canSetUp(s, 'garage')).toBe(true);
  });
  it('puts the strongest stage together when no genre is asked for', () => {
    const s = start(); s.band.members.forEach(m => { m.skill = MAX_SKILL; }); s.depts.forEach(d => d.shelves.forEach(x => { x.grade = 3; })); arrange(s, lineup(s, null)); const best = sound(s.band, 100), ids = s.band.members.map(m => m.id); expect(starsAt(s.band, VENUES[0]!)).toBe(5);
    // nobody on the sofa would do better in the place of anybody on stage
    for (const on of ids) for (const off of ids) { const a = s.band.members.find(m => m.id == on)!, b = s.band.members.find(m => m.id == off)!; if (!a.stage || b.stage) continue; a.stage = false; b.stage = true; expect(sound(s.band, 100)).toBeLessThanOrEqual(best); a.stage = true; b.stage = false; }
  });
});
