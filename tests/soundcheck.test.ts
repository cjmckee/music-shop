import { describe, expect, it } from 'vitest';
import { FIRST_PASS, KINDS, SPARES, TOP, type Box, type Cell, type Player } from '../src/content/boxes.ts';
import { PICS } from '../src/art/boxes.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { FAME_LEVELS } from '../src/content/fame.ts';
import { arrange, formBand, give, move, onStage, sound, soundcheck, trade } from '../src/sim/band.ts';
import { allBoxes, boxAt, hasTwin, join, joins, look, passes, pool, shift, swapRows, take, tradeIn, work, type Place } from '../src/sim/soundcheck.ts';
import { newGame, type State } from '../src/sim/state.ts';
import { openDepartment } from './help.ts';

const start = (level = 6, shops = 2): State & { band: NonNullable<State['band']> } => {
  const s = newGame(0); s.cash = 1e12; s.fame = FAME_LEVELS[Math.max(level, 30) - 1]!; while (s.depts.length < shops) expect(openDepartment(s)).toBe(true); expect(formBand(s, 'Test')).toBe(true); s.fame = FAME_LEVELS[level - 1]!; s.band!.songs = [];
  return s as ReturnType<typeof start>;
};
const box = (k: string, level = 1): Box => ({ k, level }), at = (row: number | null, place: number): Place => ({ row, at: place }), low = () => 0;
const player = (more: Partial<Player> = {}): Player => ({ shop: 'strings', cheap: true, dear: false, charm: 2, genre: false, start: 10, ...more });
/** What each box adds. Written as rows of names, with the level behind them, and - for an empty place. */
const adds = (rows: string[], people = rows.map(() => player())) => work(people, rows.map(r => r.split(' ').map((x): Cell => x == '-' ? null : box(x.replace(/\d/, ''), +(x.match(/\d/)?.[0] ?? 1)))));

describe('boxes', () => {
  it('all have a picture, and something to say and to add at every level', () => {
    for (const [id, k] of Object.entries(KINDS)) { expect(PICS[id], id).toBeTypeOf('function'); expect(new Set(k.says).size, id).toBe(TOP); expect(k.from).toBeGreaterThanOrEqual(FIRST_PASS); }
    expect(PICS.pass).toBeTypeOf('function'); expect(Object.keys(PICS)).toHaveLength(Object.keys(KINDS).length + 1);
    expect(Object.values(KINDS).flatMap(k => k.shop ?? [])).toEqual(DEPARTMENTS.map(d => d.id)); expect(Object.values(KINDS).filter(k => k.from == FIRST_PASS).length).toBeGreaterThan(3);
  });
  it('for a shop, a place or a person add 3, 6 and 10 where they fit, and a little anywhere else', () => {
    expect([1, 2, 3].map(l => adds([`strings${l} plunger${l}`]).added[0])).toEqual([[3, 1], [6, 2], [10, 3]]); expect(adds(['plug plug']).added[0]).toEqual([3, 1]);
    expect(adds(['toy tower'], [player({ cheap: false, dear: true })]).added[0]).toEqual([1, 3]); expect(adds(['jukebox jukebox2'], [player({ genre: true })]).added[0]).toEqual([3, 6]); expect(adds(['jukebox3 spotlight2']).added[0]).toEqual([0, 5]);
  });
  it('count what is around them', () => {
    expect(adds(['plug strings finale']).added[0]).toEqual([3, 3, 4]); expect(adds(['cable - -']).added[0]![0]).toBe(4); expect(adds(['cable3 -']).added[0]![0]).toBe(6);
    expect(adds(['- plug -', 'plug strip plug', '- plug -']).added[1]![1]).toBe(4); expect(adds(['goose - plug', '- plug -']).added[0]![0]).toBe(7); expect(adds(['goose plug']).added[0]![0]).toBe(0); expect(adds(['goose3', 'plug']).added[0]![0]).toBe(0);
    expect(adds(['strings cowbell strings', 'choir - -']).added[1]![0]).toBe(2); expect(adds(['strings cowbell strings', 'choir3 - -']).added[1]![0]).toBe(8);
  });
  it('copy the box before or above, once, one and a half times and twice, but never another copy', () => {
    expect([1, 2, 3].map(l => adds([`strings2 echo${l}`]).added[0]![1])).toEqual([6, 9, 12]); expect(adds(['strings echo echo']).added[0]).toEqual([3, 3, 0]); expect(adds(['echo strings']).added[0]).toEqual([0, 3]);
    expect(adds(['strings2', 'mirror']).added[1]![0]).toBe(6); expect(adds(['mirror', 'strings']).added[0]![0]).toBe(0); expect(adds(['strings echo', '- mirror']).added[1]![1]).toBe(0);
  });
  it('change the rows beside them, and a row never ends below 0', () => {
    expect(adds(['-', 'fuzz3', '-'])).toMatchObject({ from: [-1, 0, -1], out: [9, 21, 9], total: 39 }); expect(adds(['plug strings splitter', '- - -'])).toMatchObject({ from: [0, 3], out: [16, 13] }); expect(adds(['plug strings splitter2', '- - -']).from).toEqual([0, 4]); expect(adds(['splitter plug', '- -']).from).toEqual([0, 0]); expect(adds(['plug splitter']).total).toBe(13);
    expect(adds(['-', 'fuzz'], [player({ start: 0 }), player()]).out).toEqual([0, 14]);
  });
});

describe('the board', () => {
  it('adds to Sound outside the setlist', () => { const s = start(), b = s.band; b.check.cells[0]![0] = box('strings'); expect(sound(b)).toBe(4 + 3); b.songs = [{ name: 'a', stars: 5, plays: 0 }]; expect(sound(b)).toBe(5 + 3); });
  it('listens to who is in the row, what they play, and the genre', () => {
    const s = start(), b = s.band, now = () => soundcheck(b).added[0]!.slice(0, 2); b.check.cells[0] = [box('toy'), box('jukebox'), null]; expect(now()).toEqual([3, 0]); const moe = b.members[1]!; moe.product = 'tambourine'; expect(now()).toEqual([3, 3]); b.members[0]!.product = 'electric'; expect(now()).toEqual([1, 0]);
  });
  it('keeps quiet where nobody stands, and wherever there is no place yet', () => {
    const s = start(), b = s.band; b.check.cells[1]![0] = box('plug'); expect(sound(b)).toBe(7); move(s, 'moe'); expect([sound(b), b.check.cells[1]![0]]).toEqual([2, box('plug')]); move(s, 'moe'); expect(sound(b)).toBe(7);
    expect(shift(b, at(1, 0), at(1, 2))).toBeNull(); expect(shift(b, at(1, 0), at(2, 0))).toBeNull(); b.gear.amps = 2; b.spots = 3; expect(shift(b, at(1, 0), at(1, 2))).toBe('moved'); expect(shift(b, at(1, 2), at(2, 0))).toBe('moved'); expect(sound(b)).toBe(4);
  });
  it('never moves when the people do', () => {
    const s = start(30, 8), b = s.band; b.spots = 4; const board = b.check.cells.map(r => r.map((_, i) => i ? null : box('plug'))); b.check.cells = structuredClone(board);
    trade(s, 'gus', 'dot'); expect(onStage(b).map(m => m.id)[0]).toBe('gus'); expect(swapRows(b, 0, 1)).toBe(true); expect(onStage(b).map(m => m.id).slice(0, 2)).toEqual(['moe', 'gus']); expect(swapRows(b, 0, 9)).toBe(false); expect(swapRows(b, 1, 1)).toBe(false); expect(b.check.cells).toEqual(board);
  });
  it('gives newcomers the rows of those who leave, and lets everybody else stay where they are', () => {
    const s = start(30, 8), b = s.band; b.spots = 4; const part = (id: string) => { const m = b.members.find(m => m.id == id)!; return { id, product: m.product, grade: m.grade }; }; arrange(s, ['dot', 'moe', 'gus', 'wim'].map(part)); expect(onStage(b).map(m => m.id)).toEqual(['dot', 'moe', 'gus', 'wim']);
    arrange(s, ['vee', 'wim', 'dot', 'cosima'].map(part)); expect(onStage(b).map(m => m.id)).toEqual(['dot', 'vee', 'cosima', 'wim']); expect(b.members).toHaveLength(8);
  });
  it('can be changed while the band is away, because their stars are settled', () => { const s = start(), b = s.band; b.check.spare = [box('plug')]; b.show = { venue: 'floor', stars: 1, songs: [], total: 60, left: 60 }; expect(shift(b, at(null, 0), at(0, 0))).toBe('moved'); expect(b.show.stars).toBe(1); expect(give(s, 'dot', 'ukulele', 0)).toBe(false); });
});

describe('moving boxes', () => {
  it('trades places, and joins only the same box at the same level', () => {
    const b = start().band, c = b.check; c.cells[0] = [box('plug'), box('plug', 2), null]; expect(shift(b, at(0, 0), at(0, 1))).toBe('moved'); expect(c.cells[0]).toEqual([box('plug', 2), box('plug'), null]);
    c.cells[1]![0] = box('plug', 2); expect(hasTwin(b, c.cells[1]![0]!)).toBe(true); expect(hasTwin(b, c.cells[0]![1]!)).toBe(false); expect(shift(b, at(1, 0), at(0, 0))).toBe('joined'); expect(c.cells.slice(0, 2)).toEqual([[box('plug', TOP), box('plug'), null], [null, null, null]]);
    expect(joins(box('plug', TOP), box('plug', TOP))).toBe(false); expect(joins(box('plug'), box('echo'))).toBe(false); expect(join(box('plug'))).toEqual(box('plug', 2)); expect(shift(b, at(1, 0), at(0, 0))).toBeNull(); expect(shift(b, at(0, 0), at(0, 0))).toBeNull();
  });
  it('to and from the shelf, which never has gaps', () => {
    const b = start().band, c = b.check; c.spare = [box('plug'), box('echo'), box('fuzz')]; expect(shift(b, at(null, 0), at(0, 0))).toBe('moved'); expect(c.spare).toEqual([box('echo'), box('fuzz')]); expect(shift(b, at(null, 0), at(0, 0))).toBe('moved'); expect([c.spare, c.cells[0]![0]]).toEqual([[box('plug'), box('fuzz')], box('echo')]);
    expect(shift(b, at(0, 0), at(null, 5))).toBe('moved'); expect(c.spare).toEqual([box('plug'), box('fuzz'), box('echo')]); expect(shift(b, at(null, 0), at(null, 4))).toBeNull(); expect(shift(b, at(null, 0), at(null, SPARES))).toBeNull();
    c.spare = [box('plug'), box('echo'), box('plug')]; expect(shift(b, at(null, 0), at(null, 2))).toBe('joined'); expect(c.spare).toEqual([box('echo'), box('plug', 2)]); expect(boxAt(b, at(null, 1))).toEqual(box('plug', 2)); expect(allBoxes(b)).toHaveLength(2);
  });
});

describe('passes', () => {
  it('come with every Fame Level from 6 on, one each', () => { for (const [level, n] of [[5, 0], [6, 1], [7, 2], [30, 25]] as const) expect(passes(start(level))).toBe(n); expect(passes(newGame(0))).toBe(0); });
  it('show three different boxes, the same ones until one is taken', () => {
    const s = start(7), c = s.band.check; expect(look(s, low)).toBe(true); const first = [...c.offer!]; expect(new Set(first).size).toBe(3); expect(look(s, () => .9)).toBe(true); expect(c.offer).toEqual(first); expect(take(s, 'kazoo')).toBe(false);
    expect(take(s, first[1]!)).toBe(true); expect([c.spare, c.offer, passes(s)]).toEqual([[box(first[1]!)], null, 1]); expect(take(s, first[0]!)).toBe(false); look(s, low); take(s, c.offer![0]!); expect(passes(s)).toBe(0); expect(look(s, low)).toBe(false);
  });
  it('never bring a box for a shop without a musician, or one from a later Fame Level', () => {
    expect(pool(start(6)).sort()).toEqual(['cable', 'cowbell', 'echo', 'fuzz', 'plug', 'strings']); expect(pool(start(30))).not.toContain('plunger'); expect(pool(start(30, 8))).toHaveLength(Object.keys(KINDS).length); expect(pool(start(9, 8))).not.toContain('reed');
  });
  it('need room on the shelf, and three spares get another one', () => {
    const s = start(20), b = s.band, n = passes(s); for (let i = 0; i < SPARES; i++) { look(s, low); expect(take(s, b.check.offer![0]!)).toBe(true); } expect(look(s, low)).toBe(false); expect(passes(s)).toBe(n - SPARES);
    b.check.spare = ['plug', 'echo', 'fuzz', 'cable', 'strings', 'cowbell'].map(k => box(k)); for (const bad of [[0, 1], [0, 1, 1], [0, 1, 6], [0, 1, 2, 3]]) expect(tradeIn(b, bad)).toBe(false); expect(tradeIn(b, [4, 0, 2])).toBe(true); expect([b.check.spare.map(x => x.k), passes(s)]).toEqual([['echo', 'cable', 'cowbell'], n - SPARES + 1]); expect(look(s, low)).toBe(true);
  });
});
