import { describe, expect, it } from 'vitest';
import { isFavorite, MAX_SKILL } from '../src/content/band.ts';
import type { Cell, Player } from '../src/content/boxes.ts';
import { DEPARTMENTS, PRODUCTS } from '../src/content/departments.ts';
import { GENRE, GENRES, genrePay } from '../src/content/genres.ts';
import { VENUES } from '../src/content/venues.ts';
import { advance } from '../src/sim/advance.ts';
import { arrange, buyGear, canSetUp, collectShow, formBand, genresFor, lineup, onStage, play, playing, reward, setUp, sound, soundcheck, starsAt } from '../src/sim/band.ts';
import { work } from '../src/sim/soundcheck.ts';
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
  it('adds its share to the cash and fame of a show, and leaves Sound alone while there are no boxes', () => {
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

describe('its boost', () => {
  const player = (more: Partial<Player> = {}): Player => ({ shop: 'strings', cheap: true, dear: false, charm: 2, genre: false, start: 10, ...more });
  /** What it adds to every row, and the places that earned it. Boxes are written as in tests/soundcheck.test.ts. */
  const boost = (id: string, rows: string[], people = rows.map(() => player())) => {
    const cells = rows.map(r => r.split(' ').map((x): Cell => x == '-' ? null : { k: x.replace(/\d/, ''), level: +(x.match(/\d/)?.[0] ?? 1) })), plain = work(people, cells), w = work(people, cells, GENRE[id]!.boost);
    // it comes on top, and changes nothing else
    expect([w.added, w.from, w.total - plain.total]).toEqual([plain.added, plain.from, w.extra.reduce((n, x) => n + x, 0)]); return { extra: w.extra, from: w.gains.flatMap(g => g.from.map(String)) };
  };
  it('is different for every genre, short enough for the board, and nothing without boxes', () => {
    expect(new Set(GENRES.map(g => g.boost.says)).size).toBe(GENRES.length); for (const g of GENRES) { expect(g.boost.says.length, g.name).toBeLessThanOrEqual(55); expect(boost(g.id, ['- - -', '- -', '- - -', '- - -', '- -', '- - -']).extra, g.name).toEqual([0, 0, 0, 0, 0, 0]); }
  });
  it('makes one sort of box better', () => {
    expect(boost('campfire', ['echo echo2 fuzz', 'plug - echo3'])).toEqual({ extra: [6, 3], from: ['0,0', '0,1', '1,2'] }); expect(boost('garage', ['fuzz echo fuzz3', '-']).extra).toEqual([6, 0]);
    expect(boost('picnic', ['toy toy2', 'toy'], [player(), player({ cheap: false })])).toEqual({ extra: [8, 0], from: ['0,0', '0,1'] }); expect(boost('harp', ['tower', 'tower plug'], [player(), player({ dear: true })])).toEqual({ extra: [0, 10], from: ['1,0'] });
    expect(boost('swamp', ['plug strip', '- plug', 'strip -'])).toEqual({ extra: [4, 0, 0], from: ['0,1'] }); expect(boost('noise', ['plug3 plug2 echo3', 'plug'])).toEqual({ extra: [12, 0], from: ['0,0', '0,2'] });
  });
  it('lets shop boxes work for everybody, as well as they do for their own', () => {
    expect(boost('parade', ['plunger strings plug', 'plunger2 cowbell3'])).toEqual({ extra: [2, 11], from: ['0,0', '1,0', '1,1'] });
    for (const l of [1, 2, 3]) { const own = work([player()], [[{ k: 'strings', level: l }]]).total, other = work([player()], [[{ k: 'rosin', level: l }]], GENRE.parade!.boost).total; expect(other).toBe(own); }
  });
  it('looks for a pattern in a row of three', () => {
    expect(boost('robot', ['fuzz fuzz2 fuzz', 'fuzz fuzz', 'fuzz fuzz plug'])).toEqual({ extra: [10, 0, 0], from: ['0,0', '0,1', '0,2'] }); expect(boost('school', ['plug2 echo fuzz3', 'plug echo2 fuzz2', 'plug echo2']).extra).toEqual([10, 0, 0]);
    expect(boost('tuxedo', ['plug2 echo2 fuzz2', 'plug echo fuzz2', 'plug echo', 'plug echo -']).extra).toEqual([4, 0, 0, 0]); expect(boost('train', ['strings plunger2 reed', 'strings strings reed', 'strings plunger plug', 'strings plunger']).extra).toEqual([7, 0, 0, 0]);
  });
  it('looks for a pattern in a column, and counts no box twice', () => {
    expect(boost('elevator', ['- plug', 'echo plug2', '- plug'])).toEqual({ extra: [0, 0, 10], from: ['0,1', '1,1', '2,1'] }); const n = (rows: number) => boost('elevator', Array.from({ length: rows }, () => 'plug')).extra.reduce((a, b) => a + b, 0); expect([2, 3, 4, 5, 6].map(n)).toEqual([0, 10, 10, 10, 20]);
    expect(boost('elevator', ['plug', '-', 'plug', 'plug']).extra).toEqual([0, 0, 0, 0]);
  });
  it('counts the ends of a row, also of a short one, and the one place that was left empty', () => {
    expect(boost('lounge', ['plug - plug2', 'plug plug', 'plug plug echo', '- plug -'])).toEqual({ extra: [5, 5, 0, 0], from: ['0,0', '0,2', '1,0', '1,1'] });
    expect(boost('goat', ['plug - plug', '- plug', '- - plug', 'plug plug', '- -'])).toEqual({ extra: [5, 5, 0, 0, 0], from: ['0,1', '1,0'] });
  });
  it('counts before anybody knows its name, for whoever is on stage, and only where the board is open', () => {
    const s = start(2, 2), b = s.band; b.check.cells[0] = [{ k: 'fuzz', level: 1 }, null, { k: 'fuzz', level: 1 }]; b.check.cells[4]![0] = { k: 'fuzz', level: 1 }; expect(soundcheck(b).extra).toEqual([0, 0]);
    arrange(s, lineup(s, GENRE.garage!)); expect(b.genres).toEqual([]); expect(soundcheck(b).extra).toEqual([3, 0]); expect(soundcheck(b).gains).toHaveLength(1); expect(sound(b)).toBe(soundcheck(b).out.reduce((n, x) => n + x, 0));
  });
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
