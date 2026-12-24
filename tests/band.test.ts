import { describe, expect, it } from 'vitest';
import { CAST, FOUNDERS, MAX_SPOTS, MEMBERS, SONGS } from '../src/content/band.ts';
import { hasArt } from '../src/art/sprites.ts';
import { PRODUCTS } from '../src/content/departments.ts';
import { FAME_LEVELS } from '../src/content/fame.ts';
import { BAND_GOALS } from '../src/content/goals.ts';
import { VENUES } from '../src/content/venues.ts';
import { openDepartment, order, unlock } from '../src/sim/actions.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import {
  bandWaiting, choices, collectShow, collectSong, formBand, give, move, newFaces, offers, onSofa, onStage, openSlot, openSpot, play, posterCost, putUpPoster, recruit, reward, sound, starsAt, trade, turnDown, write,
} from '../src/sim/band.ts';
import { bandGoal, claimBandGoal } from '../src/sim/goals.ts';
import { saleRate } from '../src/sim/rules.ts';
import { deptDef, newGame, type State } from '../src/sim/state.ts';

const MIN = 60, never = () => .999, low = () => 0;
const OTHERS = CAST.map(m => m.id).filter(id => !FOUNDERS.includes(id));
/** A rich player at this fame level whose band has just been named, with a full shop. */
const start = (level = 5): State & { band: NonNullable<State['band']> } => {
  const s = newGame(0); s.cash = 1e9; s.fame = FAME_LEVELS[level - 1]!; openDepartment(s); for (let d = 0; d < 2; d++) for (const i of [1, 2]) unlock(s, d, i);
  s.depts.forEach(d => d.shelves.forEach(x => { x.stock = 500; })); expect(formBand(s, 'Test')).toBe(true); s.fame = FAME_LEVELS[level - 1]!;
  return s as ReturnType<typeof start>;
};
const join = (s: State, id: string) => { s.band!.poster = { total: 1, left: 0, answers: [id] }; return recruit(s, id); };
const gig = (s: State, venue = 'floor') => { expect(play(s, venue)).toBe(true); advance(s, 3600); return collectShow(s)!; };
const member = (s: State, id: string) => s.band!.members.find(m => m.id == id)!;

describe('the beginning', () => {
  it('needs fame level 5 and two shops, then pays for finding the noise', () => {
    const s = newGame(0); s.cash = 1e6; expect(formBand(s, 'Early')).toBe(false); openDepartment(s); expect(bandWaiting(s)).toBe(false); s.fame = 740; expect(bandWaiting(s)).toBe(true);
    expect(formBand(s, '  ')).toBe(false); const cash = s.cash; expect(formBand(s, '  The   Very Very Very Long Name 🎸🎸🎸')).toBe(true); expect([s.cash - cash, s.fame]).toEqual([500, 760]);
    expect([...s.band!.name].length).toBeLessThanOrEqual(24); expect(bandWaiting(s)).toBe(false); expect(formBand(s, 'Again')).toBe(false);
  });
  it('gives the founders 1 star at their first show, in one minute', () => {
    const s = start(); expect(sound(s.band)).toBe(4); play(s, 'floor'); expect(s.band.show).toMatchObject({ stars: 1, left: 60 }); advance(s, 59); expect(collectShow(s)).toBeNull(); advance(s, 1);
    const cash = s.cash; expect(collectShow(s)).toMatchObject({ stars: 1, cash: 53, fame: 22, improved: [], rush: null, opened: null }); expect(s.cash - cash).toBe(53); expect(collectShow(s)).toBeNull();
    play(s, 'floor'); expect(s.band.show!.total).toBe(300);
  });
});

describe('Sound and stars', () => {
  it('adds skill, quality and favorite, then 5% per star in the setlist, rounded down', () => {
    const s = start(), b = s.band; b.songs = []; expect(sound(b)).toBe(4); member(s, 'dot').skill = 3; member(s, 'dot').grade = 2; expect(sound(b)).toBe(8);
    b.songs = [{ name: 'a', stars: 5 }, { name: 'b', stars: 5 }]; expect(sound(b)).toBe(10); b.slots = 2; expect(sound(b)).toBe(12); member(s, 'dot').product = 'drums'; expect(sound(b)).toBe(10);
  });
  it('gives the stars from the plan: 5, 4 and 1 at Sound 16', () => {
    const s = start(), b = s.band; b.songs = []; member(s, 'dot').skill = 13; expect(sound(b)).toBe(16); expect(VENUES.slice(0, 3).map(v => starsAt(b, v))).toEqual([5, 4, 1]);
    member(s, 'dot').product = 'drums'; b.members = [member(s, 'dot')]; const plain = (i: number, stars: number) => VENUES[i]!.cash * (1 + (stars - 1) / 2); expect([plain(0, 5), plain(1, 4), plain(2, 1)]).toEqual([150, 625, 1000]);
  });
  it('pays more for charm and quirks', () => { const s = start(); expect(reward(s.band, VENUES[0]!, 4)).toEqual({ cash: 131, fame: 56 }); expect(reward(s.band, VENUES[1]!, 1)).toEqual({ cash: 263, fame: 111 }); });
  it('follows the two rules for new venues', () => {
    for (let i = 1; i < VENUES.length; i++) { const v = VENUES[i]!, old = VENUES[i - 1]!; expect(v.sound[1]).toBeGreaterThan(old.sound[3]); const k = v.fame / v.time / (old.fame / old.time); expect(k).toBeGreaterThan(2.2); expect(k).toBeLessThan(2.8); }
  });
  it('counts quirks only on stage', () => {
    const s = start(8), b = s.band; b.songs = []; join(s, 'bex'); join(s, 'vic'); expect(sound(b)).toBe(4); b.spots = 4; move(s, 'bex'); expect(sound(b)).toBe(8); // Dot also plays strings
    move(s, 'dot'); expect(sound(b)).toBe(8); move(s, 'vic'); expect(sound(b)).toBe(11); expect(sound(b, 40)).toBe(11); expect(sound(b, 100)).toBe(13);
  });
});

describe('shows', () => {
  it('open the next venue at 4 stars, once, and cost nothing', () => {
    const s = start(); expect(play(s, 'yard')).toBe(false); member(s, 'dot').skill = 3; member(s, 'dot').grade = 3; member(s, 'moe').grade = 1; expect(gig(s).opened?.id).toBe('yard'); expect(gig(s).opened).toBeNull(); expect(s.band.venues).toBe(2);
    s.cash = 0; expect(play(s, 'yard')).toBe(true); expect(play(s, 'floor')).toBe(false); expect(s.cash).toBe(0);
  });
  it('teach everyone on stage, up to their limit', () => {
    const s = start(), skills = () => FOUNDERS.map(id => member(s, id).skill); gig(s); expect(skills()).toEqual([1, 1]); expect(gig(s).improved).toEqual(FOUNDERS); gig(s); gig(s); expect(skills()).toEqual([2, 2]); gig(s); expect(skills()).toEqual([3, 3]);
    for (let i = 0; i < 9; i++) gig(s); expect(member(s, 'dot')).toMatchObject({ skill: 3, practice: 0 });
  });
  it('teach Olive twice as fast, and nobody on the sofa', () => { const s = start(6); s.band.spots = 3; join(s, 'olive'); join(s, 'theo'); s.band.venues = 2; gig(s, 'yard'); expect([member(s, 'olive').skill, member(s, 'olive').practice, member(s, 'theo').practice]).toEqual([3, 1, 0]); });
  it('make what they played sell faster, for as long as it lasts', () => {
    const s = start(), rate = (d: number, i: number) => saleRate(s, s.depts[d]!, deptDef(s.depts[d]!).products[i]!); member(s, 'dot').skill = 3; member(s, 'dot').grade = 3; play(s, 'floor'); advance(s, 60); const before = rate(0, 0), other = rate(0, 1), fame = s.fame;
    expect(collectShow(s)!.rush).toEqual({ products: ['ukulele', 'bongos'], left: 600 }); s.fame = fame; expect(rate(0, 0)).toBeCloseTo(before * 1.5); expect(rate(0, 1)).toBeCloseTo(other); s.boost = 9; expect(rate(0, 0)).toBeCloseTo(before * 3); s.boost = 0;
    advance(s, 599); expect(s.band.rush).not.toBeNull(); advance(s, 1); expect(s.band.rush).toBeNull();
    join(s, 'nan'); trade(s, 'nan', 'moe'); expect(gig(s).rush).toEqual({ products: ['ukulele', 'tambourine'], left: 1200 });
  });
  it('finish while the game is closed, whatever the limit, and wait to be collected', () => {
    const s = start(); s.band.stats.shows = 1; play(s, 'floor'); write(s); putUpPoster(s, never); s.band.show!.left = 6 * 3600; s.band.rush = { products: ['ukulele'], left: 600 };
    const cash = s.cash, r = catchUp(s, 10 * 3600_000); expect(r.capped).toBe(true); expect([s.band.show!.left, s.band.writing!.left, s.band.rush]).toEqual([0, 0, null]); expect(s.cash - cash).toBe(r.cash); expect(collectShow(s)).not.toBeNull();
  });
  it('run the same in one long step or many short ones', () => {
    const run = (step: number) => { const s = start(6); order(s, 0, 0); play(s, 'floor'); write(s); putUpPoster(s, low); s.band.rush = { products: ['ukulele'], left: 200 }; const events: string[] = []; for (let t = 0; t < 700 - 1e-6; t += step) events.push(...advance(s, step).map(e => e.type).filter(t => t != 'sale')); return { s, events }; };
    const a = run(700), b = run(.1); expect(a.events.sort()).toEqual(['delivered', 'poster', 'show', 'song']); expect(b.events.sort()).toEqual(a.events); expect(b.s.band).toEqual(a.s.band); expect(Math.abs(a.s.stats.sold - b.s.stats.sold)).toBeLessThanOrEqual(6);
  });
});

describe('songs', () => {
  const song = (s: State, roll: number, played = false) => { write(s); advance(s, 8 * MIN); return collectSong(s, () => roll, played)!.stars; };
  it('take 8 minutes', () => { const s = start(); expect(write(s)).toBe(true); expect(write(s)).toBe(false); advance(s, 479); expect(collectSong(s, low, false)).toBeNull(); advance(s, 1); expect(collectSong(s, low, false)).not.toBeNull(); });
  it('are as good as the average skill on stage, plus one for the minigame, never above 5 and never by luck', () => {
    const s = start(6), skill = (dot: number, moe: number) => { member(s, 'dot').skill = dot; member(s, 'moe').skill = moe; };
    expect([song(s, 0), song(s, .999), song(s, .5, true)]).toEqual([1, 1, 2]); skill(1, 2); expect(song(s, 0)).toBe(1); skill(2, 2); expect(song(s, 0)).toBe(2); skill(3, 3); expect([song(s, 0), song(s, 0, true)]).toEqual([3, 4]);
    skill(5, 5); expect([song(s, 0), song(s, 0, true)]).toEqual([5, 5]);
  });
  it('get one more star from Theo, but only on stage', () => { const s = start(6); join(s, 'theo'); expect(song(s, 0)).toBe(1); trade(s, 'theo', 'dot'); expect(song(s, 0)).toBe(2); });
  it('fill the setlist by themselves, best first, with names that differ', () => {
    const s = start(); for (let i = 0; i < 40; i++) { song(s, i * .37 % 1); expect(new Set(s.band.songs.map(x => x.name)).size).toBe(s.band.songs.length); }
    expect(s.band.songs).toHaveLength(3); const cash = s.cash; expect([openSlot(s), openSlot(s), openSlot(s)]).toEqual([true, true, false]); expect(cash - s.cash).toBe(19000); expect(SONGS.length).toBeGreaterThan(5);
  });
});

describe('instruments', () => {
  it('come from the shelf, and the old one goes back', () => {
    const s = start(), [uke, , electric] = s.depts[0]!.shelves; uke!.grade = 2; expect(give(s, 'dot', 'ukulele')).toBe(true); expect([uke!.stock, member(s, 'dot').grade, sound(s.band), s.band.stats.gifts]).toEqual([500, 2, 6, 1]);
    expect(give(s, 'dot', 'ukulele')).toBe(false); expect(give(s, 'dot', 'electric')).toBe(true); expect([uke!.stock, electric!.stock, s.band.stats.gifts]).toEqual([501, 499, 1]);
    uke!.grade = 3; expect(member(s, 'dot').grade).toBe(0);
  });
  it('are offered one per shop once there are many, the best one for that person', () => {
    const s = start(); expect(offers(s, 'dot')).toHaveLength(5); while (openDepartment(s)) { /* the whole street */ } s.depts.forEach((d, i) => { unlock(s, i, 1); unlock(s, i, 2); d.shelves.forEach(x => { x.stock = 5; }); });
    const o = offers(s, 'dot'); expect(choices(s, 'dot').length).toBeGreaterThan(20); expect(o).toHaveLength(8); s.depts[0]!.shelves[0]!.grade = 1; s.depts[0]!.shelves[2]!.grade = 1; expect(offers(s, 'dot')[0]).toEqual({ product: 'ukulele', grade: 1 });
    for (const c of offers(s, 'dot')) expect(give(s, 'dot', c.product) || c.product == member(s, 'dot').product).toBe(true);
  });
  it('are refused during a show, when sold out, or when the last one is held for a customer', () => {
    const s = start(), uke = s.depts[0]!.shelves[0]!; uke.grade = 1; uke.stock = 1; expect(choices(s, 'dot').length).toBe(6); expect(give(s, 'dot', 'ukulele', 'ukulele')).toBe(false); uke.stock = 0; expect(give(s, 'dot', 'ukulele')).toBe(false); uke.stock = 1;
    play(s, 'floor'); const before = JSON.stringify(s); expect([give(s, 'dot', 'ukulele'), move(s, 'dot'), trade(s, 'dot', 'moe')]).toEqual([false, false, false]); expect(JSON.stringify(s)).toBe(before);
    advance(s, 60); expect(give(s, 'dot', 'bongos')).toBe(false); collectShow(s); expect(give(s, 'dot', 'bongos')).toBe(true);
  });
  it('go back safely when the shop does not sell them yet', () => {
    const s = newGame(0); s.fame = 740; s.cash = 1e6; openDepartment(s); formBand(s, 'x'); expect(give(s, 'moe', 'tambourine')).toBe(true); const sh = s.depts[1]!.shelves[1]!; expect([sh.open, sh.stock]).toEqual([false, 1]); unlock(s, 1, 1); expect(sh.stock).toBe(4);
  });
});

describe('finding and swapping members', () => {
  it('opens spots with fame and cash', () => { const s = start(5); expect(openSpot(s)).toBe(false); s.fame = 1300; const cash = s.cash; expect([openSpot(s), openSpot(s)]).toEqual([true, false]); s.fame = 2000; expect([openSpot(s), openSpot(s)]).toEqual([true, false]); s.fame = 6000; expect([openSpot(s), openSpot(s)]).toEqual([true, false]); expect(cash - s.cash).toBe(96000); });
  it('puts up posters that cost more each time, up to a limit', () => { const s = start(6), costs = [0, 1, 2, 3, 4].map(n => posterCost({ ...s.band, posters: n })); expect(costs).toEqual([1000, 4000, 16000, 16000, 16000]); });
  it('brings up to three people the band has not had, by fame level', () => {
    const low5 = start(5); expect(putUpPoster(low5, never)).toBe(false); const s = start(6); expect(newFaces(s).sort()).toEqual(['harold', 'nan', 'olive', 'theo']); putUpPoster(s, never); expect(putUpPoster(s, never)).toBe(false); expect(s.band.poster!.answers).toHaveLength(3);
    const id = s.band.poster!.answers[0]!; expect([recruit(s, id), turnDown(s)]).toEqual([false, false]); advance(s, 600); expect(recruit(s, 'vic')).toBe(false); expect(turnDown(s)).toBe(true); expect(newFaces(s)).toContain(id);
  });
  it('fills a free stage spot first, and then the sofa, which has room for everybody', () => {
    const s = start(11); while (openDepartment(s)) { /* the whole street */ } s.band.spots = 3; for (const id of OTHERS) expect(join(s, id)).toBe(true); expect(member(s, 'theo').stage).toBe(true);
    expect([onStage(s.band).length, onSofa(s.band).length]).toEqual([3, CAST.length - 3]); expect(newFaces(s)).toEqual([]); expect(putUpPoster(s, never)).toBe(false);
  });
  it('waits when the band is away', () => { const s = start(6); s.band.poster = { total: 1, left: 0, answers: ['theo'] }; play(s, 'floor'); expect(recruit(s, 'theo')).toBe(false); expect(s.band.poster).not.toBeNull(); });
  it('keeps somebody on stage and lets anyone trade places when it is full', () => {
    const s = start(6); expect(move(s, 'dot')).toBe(true); expect(move(s, 'moe')).toBe(false); move(s, 'dot'); join(s, 'theo'); expect(move(s, 'theo')).toBe(false); expect(trade(s, 'dot', 'moe')).toBe(false);
    expect(trade(s, 'theo', 'dot')).toBe(true); expect(onStage(s.band).map(m => m.id)).toEqual(['theo', 'moe']);
  });
  it('never overfills the stage, empties it or loses someone, whatever is pressed', () => {
    let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, any = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]!;
    for (let game = 0; game < 30; game++) {
      const s = start(5 + game % 5), ids = CAST.map(m => m.id); let most = 0;
      for (let i = 0; i < 300; i++) {
        any([() => play(s, any(VENUES).id), () => collectShow(s), () => move(s, any(ids)), () => trade(s, any(ids), any(ids)), () => putUpPoster(s, rnd), () => recruit(s, any(ids)), () => turnDown(s), () => openSpot(s), () => give(s, any(ids), any(Object.keys(PRODUCTS))), () => advance(s, 400)])();
        const b = s.band; expect(onStage(b).length).toBeGreaterThan(0); expect(onStage(b).length).toBeLessThanOrEqual(b.spots); expect(b.spots).toBeLessThanOrEqual(MAX_SPOTS); expect(b.members.length).toBeGreaterThanOrEqual(most); most = b.members.length; expect(new Set(b.members.map(m => m.id)).size).toBe(most);
      }
    }
  });
});

describe('players from later shops', () => {
  it('answer only once the Brass shop is open', () => { const s = start(9); expect(newFaces(s)).not.toContain('gus'); openDepartment(s); expect(newFaces(s)).toEqual(expect.arrayContaining(['gus', 'juno', 'bea'])); s.fame = 4000; expect(newFaces(s)).not.toContain('gus'); });
  it('Gus adds 1 Sound for each brass player, himself included', () => { const s = start(9), b = s.band; b.songs = []; b.spots = 4; join(s, 'gus'); expect(sound(b)).toBe(4 + 5 + 1); join(s, 'juno'); expect(sound(b)).toBe(4 + 5 + 3 + 2); move(s, 'gus'); expect(sound(b)).toBe(4 + 3); });
  it('Wim adds 1 Sound for each string player, and Opal teaches everyone twice as fast', () => {
    const s = start(11), b = s.band; b.songs = []; b.spots = 4; join(s, 'wim'); expect(sound(b)).toBe(4 + 2 + 1); join(s, 'theo'); expect(sound(b)).toBe(4 + 2 + 3 + 2);
    join(s, 'opal'); trade(s, 'opal', 'theo'); gig(s); expect(member(s, 'dot').skill).toBe(2); expect(member(s, 'opal').practice).toBe(2); expect(member(s, 'theo').practice).toBe(0);
  });
  it('Bea makes shows shorter, for the same practice', () => { const s = start(9); s.band.spots = 3; join(s, 'bea'); gig(s); expect(play(s, 'floor')).toBe(true); expect(s.band.show!.total).toBe(240); advance(s, 240); collectShow(s); expect(member(s, 'dot').skill).toBe(2); });
  it('make 4 stars possible at the last venue, but only with a full stage', () => {
    const s = start(9), b = s.band, best = (n: number) => { b.members = CAST.map(m => ({ id: m.id, skill: m.max, practice: 0, product: m.plays, grade: 3, stage: false })); b.songs = Array.from({ length: 3 }, (_, i) => ({ name: `${i}`, stars: 5 })); b.slots = 3; let top = 0; const pick = (from: number, left: number) => { if (!left) { top = Math.max(top, starsAt(b, VENUES.at(-1)!)); return; } for (let i = from; i <= b.members.length - left; i++) { b.members[i]!.stage = true; pick(i + 1, left - 1); b.members[i]!.stage = false; } }; pick(0, n); return top; };
    expect(best(4)).toBeLessThan(5); expect(best(MAX_SPOTS)).toBeGreaterThanOrEqual(4);
  });
});

describe('band goals', () => {
  it('can all be finished, and count work already done', () => {
    const s = start(8), done: string[] = []; s.band.venues = 5; s.band.spots = 3; const cash = s.cash, step = () => { while (claimBandGoal(s)) done.push(''); };
    step(); expect(done).toHaveLength(0); gig(s); step(); write(s); advance(s, 480); collectSong(s, low, false); step(); expect(bandGoal(s)!.goal.test).toMatchObject({ stat: 'gifts' }); Object.assign(s.depts[0]!.shelves[0]!, { grade: 1, stock: 5 }); give(s, 'dot', 'ukulele'); step();
    join(s, 'theo'); step(); expect(bandGoal(s)!.goal.test.kind).toBe('replace'); move(s, 'moe'); step(); expect(done).toHaveLength(BAND_GOALS.length); expect(bandGoal(s)).toBeNull(); expect(s.cash).toBeGreaterThan(cash + 15000);
  });
});

it('has members who fit the shop', () => {
  for (const m of CAST) { expect(PRODUCTS[m.plays], m.id).toBeDefined(); expect(m.max).toBeGreaterThan(m.skill); expect(m.max).toBeLessThanOrEqual(5); }
  for (const id of FOUNDERS) expect(MEMBERS[id]!.level).toBe(0); for (const v of VENUES) { expect(v.reviews).toHaveLength(5); expect(hasArt(v.id), v.id).toBe(true); }
});
