import { describe, expect, it } from 'vitest';
import { ALBUM_LINES, ALBUMS } from '../src/content/albums.ts';
import { TUNES } from '../src/content/tunes.ts';
import { CAST, FOUNDERS, MAX_SKILL, MAX_SLOTS, MAX_SPOTS, SCORES, SONG_ODDS, SONGS, TAKES } from '../src/content/band.ts';
import { canBeSigned, hasArt } from '../src/art/sprites.ts';
import { DEPARTMENTS, PRODUCTS } from '../src/content/departments.ts';
import { GEAR, RHYME_CHANCE } from '../src/content/extras.ts';
import { FAME_LEVELS } from '../src/content/fame.ts';
import { GENRES } from '../src/content/genres.ts';
import { BAND_GOALS } from '../src/content/goals.ts';
import { VENUES } from '../src/content/venues.ts';
import { GRADES, SIGNED } from '../src/content/grades.ts';
import { improve, order, sign, unlock } from '../src/sim/actions.ts';
import { openDepartment, plugIn } from './help.ts';
import { advance, catchUp } from '../src/sim/advance.ts';
import {
  albumFame, albums, bandWaiting, buyGear, choices, collectShow, collectSong, formBand, give as hand, jamScore, jamShare, memberSound, move, nextAlbum, missing, nextOut, onSofa, onStage, openSlot, openSpot, play, reward, songTries, sound, soundcheck, starsAt, starsNow, trade, wantsSpot, write, type Score,
} from '../src/sim/band.ts';
import { bandGoal, claimBandGoal } from '../src/sim/goals.ts';
import { saleRate, signCost, signer, unitPrice } from '../src/sim/rules.ts';
import { placesIn } from '../src/sim/soundcheck.ts';
import { deptDef, newGame, type State } from '../src/sim/state.ts';

const MIN = 60, low = () => 0;
/** A rich player at this fame level whose band has just been named, with a full shop. */
const start = (level = 5): State & { band: NonNullable<State['band']> } => {
  const s = newGame(0); s.cash = 1e9; s.fame = FAME_LEVELS[level - 1]!; openDepartment(s); for (let d = 0; d < 2; d++) for (const i of [1, 2]) unlock(s, d, i);
  s.depts.forEach(d => d.shelves.forEach(x => { x.stock = 500; })); expect(formBand(s, 'Test')).toBe(true); s.fame = FAME_LEVELS[level - 1]!;
  return s as ReturnType<typeof start>;
};
/** Opens every shop up to this person's. */
const until = (s: State, id: string) => { while (!s.band!.members.some(m => m.id == id)) expect(openDepartment(s)).toBe(true); };
const gig = (s: State, venue = 'floor') => { expect(play(s, venue)).toBe(true); advance(s, 3600); return collectShow(s)!; };
const member = (s: State, id: string) => s.band!.members.find(m => m.id == id)!;

/** The one from the shelf, whatever its quality. Finds are in finds.test.ts. */
const give = (s: State, id: string, product: string, held: string | null = null) => hand(s, id, product, choices(s, id, held).find(c => c.product == product)?.grade ?? 0, held);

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
    b.slots = 2; b.songs = [{ name: 'a', stars: 5, plays: 0 }]; expect(sound(b)).toBe(10); b.songs.push({ name: 'b', stars: 5, plays: 0 }); expect(sound(b)).toBe(12); member(s, 'dot').product = 'electric'; expect(sound(b)).toBe(10);
  });
  it('gives the stars from the plan: 5, 4 and 1 at Sound 30', () => {
    const s = start(), b = s.band; b.songs = []; member(s, 'dot').skill = 27; expect(sound(b)).toBe(30); expect(VENUES.slice(0, 3).map(v => starsAt(b, v))).toEqual([5, 4, 1]);
    member(s, 'dot').product = 'electric'; b.members = [member(s, 'dot')]; const plain = (i: number, stars: number) => VENUES[i]!.cash * (1 + (stars - 1) / 2); expect([plain(0, 5), plain(1, 4), plain(2, 1)]).toEqual([150, 625, 1000]);
  });
  it('pays more for charm and quirks', () => { const s = start(); expect(reward(s.band, VENUES[0]!, 4)).toEqual({ cash: 131, fame: 56 }); expect(reward(s.band, VENUES[1]!, 1)).toEqual({ cash: 263, fame: 111 }); });
  it('follows the two rules for new venues', () => {
    for (let i = 1; i < VENUES.length; i++) { const v = VENUES[i]!, old = VENUES[i - 1]!; expect(v.sound[1]).toBeGreaterThan(old.sound[3]); const k = v.fame / v.time / (old.fame / old.time); expect(k).toBeGreaterThan(2.2); expect(k).toBeLessThan(2.8); }
  });
  it('shares the setlist out over the rows, and together they are still the whole band rounded down', () => {
    const s = start(40), b = s.band; b.spots = 6; for (const id of ['gus', 'wim', 'cosima', 'vee', 'fergus', 'seraphina']) until(s, id); b.songs = [{ name: 'a', stars: 5, plays: 0 }, { name: 'b', stars: 4, plays: 6 }];
    for (const quiet of [null, ...b.members.map(m => m.id)]) {
      b.members.forEach(m => { m.stage = true; }); for (const m of b.members) if (m.id == quiet || onStage(b).length > 6) m.stage = false;
      const { people, total } = soundcheck(b, 100), on = onStage(b), plain = on.reduce((n, m) => n + memberSound(m) + (m.id == 'vee' ? 3 : 0) + (on.some(x => x.id == 'seraphina') ? 1 : 0), 0);
      expect(people.map(p => p.m)).toEqual(on); expect(people.reduce((n, p) => n + p.start, 0)).toBe(total); expect(total).toBe(Math.floor(plain * 1.4)); for (const p of people) expect(p.start).toBeGreaterThanOrEqual(Math.floor(memberSound(p.m) * 1.4));
    }
  });
  it('counts quirks only on stage', () => {
    const s = start(8), b = s.band; b.songs = []; until(s, 'seraphina'); expect(sound(b, 100)).toBe(4); trade(s, 'vee', 'moe'); expect([sound(b, 40), sound(b, 100)]).toEqual([2 + 4, 2 + 4 + 3]);
    trade(s, 'seraphina', 'dot'); expect(sound(b)).toBe(4 + 5 + 2); b.spots = 3; move(s, 'dot'); expect(sound(b)).toBe(4 + 5 + 2 + 3);
  });
});

describe('shows', () => {
  it('open the next venue at 4 stars, once, and cost nothing', () => {
    const s = start(); expect(play(s, 'yard')).toBe(false); member(s, 'dot').skill = 3; member(s, 'dot').grade = 3; member(s, 'moe').grade = 3; expect(gig(s).opened?.id).toBe('yard'); expect(gig(s).opened).toBeNull(); expect(s.band.venues).toBe(2);
    s.cash = 0; expect(play(s, 'yard')).toBe(true); expect(play(s, 'floor')).toBe(false); expect(s.cash).toBe(0);
  });
  it('teach everyone on stage, up to their limit', () => {
    const s = start(), skills = () => FOUNDERS.map(id => member(s, id).skill); gig(s); expect(skills()).toEqual([1, 1]); expect(gig(s).improved).toEqual(FOUNDERS); gig(s); gig(s); expect(skills()).toEqual([2, 2]); gig(s); expect(skills()).toEqual([3, 3]);
    for (let i = 0; i < 25; i++) gig(s); expect(member(s, 'dot')).toMatchObject({ skill: MAX_SKILL, practice: 0 });
  });
  it('teach everyone twice as fast with Fergus, and nobody on the sofa', () => { const s = start(6); s.band.spots = 3; until(s, 'fergus'); trade(s, 'fergus', 'gus'); s.band.venues = 2; gig(s, 'yard'); expect([member(s, 'dot').skill, member(s, 'dot').practice, member(s, 'fergus').practice, member(s, 'gus').practice]).toEqual([2, 2, 4, 0]); });
  it('make what they played sell faster, for as long as it lasts', () => {
    const s = start(), rate = (d: number, i: number) => saleRate(s, s.depts[d]!, deptDef(s.depts[d]!).products[i]!); member(s, 'dot').skill = 3; member(s, 'dot').grade = 3; play(s, 'floor'); advance(s, 60); const before = rate(0, 0), other = rate(0, 1), fame = s.fame;
    expect(collectShow(s)!.rush).toEqual({ products: ['ukulele', 'bongos'], left: 600 }); s.fame = fame; expect(rate(0, 0)).toBeCloseTo(before * 1.5); expect(rate(0, 1)).toBeCloseTo(other); s.boost = 9; expect(rate(0, 0)).toBeCloseTo(before * 3); s.boost = 0;
    advance(s, 599); expect(s.band.rush).not.toBeNull(); advance(s, 1); expect(s.band.rush).toBeNull();
    until(s, 'cosima'); trade(s, 'cosima', 'moe'); expect(gig(s).rush).toEqual({ products: ['ukulele', 'grand'], left: 1200 });
  });
  it('finish while the game is closed, whatever the limit, and wait to be collected', () => {
    const s = start(); s.band.stats.shows = 1; play(s, 'floor'); write(s); s.band.show!.left = 6 * 3600; s.band.rush = { products: ['ukulele'], left: 600 };
    const cash = s.cash, r = catchUp(s, 10 * 3600_000); expect(r.capped).toBe(true); expect([s.band.show!.left, s.band.writing!.left, s.band.rush]).toEqual([0, 0, null]); expect(s.cash - cash).toBe(r.cash); expect(collectShow(s)).not.toBeNull();
  });
  it('run the same in one long step or many short ones', () => {
    const run = (step: number) => { const s = start(6); order(s, 0, 0); play(s, 'floor'); write(s); s.band.rush = { products: ['ukulele'], left: 200 }; const events: string[] = []; for (let t = 0; t < 700 - 1e-6; t += step) events.push(...advance(s, step).map(e => e.type).filter(t => t != 'sale')); return { s, events }; };
    const a = run(700), b = run(.1); expect(a.events.sort()).toEqual(['delivered', 'show', 'song']); expect(b.events.sort()).toEqual(a.events); expect(b.s.band).toEqual(a.s.band); expect(Math.abs(a.s.stats.sold - b.s.stats.sold)).toBeLessThanOrEqual(6);
  });
});

describe('songs', () => {
  /** Rolls these numbers one after another, and the last one from then on. */
  const dice = (...all: number[]) => () => all.length > 1 ? all.shift()! : all[0]!;
  const wrote = (s: State, rnd: () => number, score: Score = 0) => { write(s); advance(s, 8 * MIN); return collectSong(s, rnd, score)!; };
  /** A song with this many stars, by a band that can write anything. */
  const good = (s: State, stars: number) => { s.band!.members.forEach(m => { m.skill = 5; }); return wrote(s, dice(0, [0, .07, .3, .7, .9][stars - 1]!, .99, 0)); };
  const show = (s: State, n = 1) => { let last; while (n--) last = gig(s); return last!; };
  it('take 8 minutes', () => { const s = start(); expect(write(s)).toBe(true); expect(write(s)).toBe(false); advance(s, 479); expect(collectSong(s, low, 0)).toBeNull(); advance(s, 1); expect(collectSong(s, low, 0)).not.toBeNull(); });
  it('have odds that add up, and that get better with skill', () => {
    expect(SONG_ODDS).toHaveLength(MAX_SKILL); SONG_ODDS.forEach((row, i) => { expect(row).toHaveLength(5); expect(row.reduce((a, b) => a + b)).toBe(100); if (i) for (const n of [1, 2, 3, 4]) expect(row.slice(n).reduce((a, b) => a + b)).toBeGreaterThan(SONG_ODDS[i - 1]!.slice(n).reduce((a, b) => a + b)); });
    // a new band never writes a hit, and the best one does about every third time with every try there is
    expect(SONG_ODDS[0]![4]).toBe(0); expect(1 - (1 - SONG_ODDS[4]![4]! / 100) ** 3).toBeCloseTo(.34, 2);
  });
  it('come out as often as the odds say, also between two levels', () => {
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, s = start(6), share = (dot: number, moe: number) => { member(s, 'dot').skill = dot; member(s, 'moe').skill = moe; const n = Array(5).fill(0); for (let i = 0; i < 20000; i++) n[songTries(s.band, rnd)[0]!.stars - 1]++; return n.map(x => x / 200); };
    for (const [dot, moe, want] of [[1, 1, SONG_ODDS[0]!], [5, 5, SONG_ODDS[4]!], [2, 3, SONG_ODDS[1]!.map((x, i) => (x + SONG_ODDS[2]![i]!) / 2)]] as const) share(dot, moe).forEach((x, i) => expect(Math.abs(x - want[i]!)).toBeLessThan(1.5));
  });
  it('get one more try from Wim on stage, and the best one counts', () => {
    const s = start(6), who = () => songTries(s.band, low).map(t => t.id); expect(who()).toEqual([undefined]); until(s, 'wim'); expect(who()).toEqual([undefined]); trade(s, 'wim', 'dot'); expect(who()).toEqual([undefined, 'wim']);
    // a roll between two levels, and then one for the stars, for each of them. The last is for the star of the game
    s.band.members.forEach(m => { m.skill = 5; }); expect(wrote(s, dice(0, 0, 0, .7, .99))).toMatchObject({ stars: 4, tries: [{ stars: 1 }, { id: 'wim', stars: 4 }], extra: false }); expect(wrote(s, dice(0, .7, 0, 0, .99)).stars).toBe(4);
  });
  it('have a chance of one more star from the minigame, which is never certain', () => {
    const s = start(6), with3 = (score: Score, luck: number) => wrote(s, dice(0, .3, luck, 0), score); s.band.members.forEach(m => { m.skill = 5; });
    SCORES.forEach(({ chance }, i) => { expect(chance).toBeLessThan(100); expect(with3(i as Score, chance / 100 - .001)).toMatchObject({ stars: 4, extra: true, score: i }); expect(with3(i as Score, chance / 100 + .001)).toMatchObject({ stars: 3, extra: false }); });
    expect(s.band.stats.hits).toBe(0); expect(wrote(s, dice(0, .7, 0), 0)).toMatchObject({ stars: 5, extra: true }); expect(wrote(s, dice(0, .99, 0), 2)).toMatchObject({ stars: 5, extra: false }); expect(s.band.stats.hits).toBe(2);
  });
  it('get one more try for every level of the tape recorder, before Wim has his', () => {
    const s = start(6), who = () => songTries(s.band, low).map(({ stars: _, ...x }) => x); expect(GEAR.find(x => x.id == 'tape')!.levels).toBe(TAKES.length); expect(who()).toEqual([{}]); buyGear(s, 'tape'); expect(who()).toEqual([{}, { take: 0 }]); buyGear(s, 'tape'); expect(buyGear(s, 'tape')).toBe(false); expect(who()).toEqual([{}, { take: 0 }, { take: 1 }]);
    until(s, 'wim'); trade(s, 'wim', 'dot'); expect(who()).toEqual([{}, { take: 0 }, { take: 1 }, { id: 'wim' }]); s.band.members.forEach(m => { m.skill = 5; }); expect(wrote(s, dice(0, 0, 0, 0, 0, .7, 0, .3, .99))).toMatchObject({ stars: 4, tries: [{ stars: 1 }, { stars: 1 }, { stars: 4 }, { stars: 3 }], extra: false });
  });
  it('have 5% more chance of that star for every level of the rhyme book, whatever the score', () => {
    const s = start(6); s.band.members.forEach(m => { m.skill = 5; }); for (let level = 0; level <= 5; level++) { SCORES.forEach((x, i) => { const chance = x.chance + 5 * level, with3 = (luck: number) => wrote(s, dice(0, .3, luck, 0), i as Score); expect(with3(chance / 100 - .001)).toMatchObject({ stars: 4, chance, extra: true }); expect(with3(chance / 100 + .001)).toMatchObject({ stars: 3, chance, extra: false }); }); expect(buyGear(s, 'rhymes')).toBe(level < 5); }
    expect(Math.max(...SCORES.map(x => x.chance)) + 5 * RHYME_CHANCE).toBeLessThan(100);
  });
  it('are a hit two times in three for a great band that has everything, and hardly ever for a new one', () => {
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, hits = (skill: number, wim: boolean, gear: boolean) => {
      const s = start(6); if (wim) { until(s, 'wim'); trade(s, 'wim', 'dot'); } if (gear) for (let i = 0; i < 5; i++) { buyGear(s, 'rhymes'); buyGear(s, 'tape'); } s.band.members.forEach(m => { m.skill = skill; }); for (let i = 0; i < 6000; i++) { s.band.writing = { total: 480, left: 0 }; s.band.kept = []; collectSong(s, rnd, 1); } return s.band.stats.hits / 60;
    };
    // the table in docs/songs/upgrades.md
    for (const [skill, wim, before, after] of [[1, false, 1, 3], [3, false, 8, 28], [5, false, 21, 57], [5, true, 35, 66]] as const) { expect(Math.abs(hits(skill, wim, false) - before)).toBeLessThan(2.5); expect(Math.abs(hits(skill, wim, true) - after)).toBeLessThan(2.5); }
  });
  it('have three scores for the minigame, and tapping everywhere gets the lowest', () => {
    const score = (hits: number, wrong = 0) => jamScore(jamShare(hits, wrong, 20)); expect([0, 9, 10, 16, 17, 20].map(n => score(n))).toEqual([0, 0, 1, 1, 2, 2]); expect([score(20, 6), score(20, 7), score(20, 20), score(20, 21), score(0, 50)]).toEqual([2, 1, 1, 0, 0]);
  });
  it('are played to tunes that can be played', () => {
    expect(TUNES).toHaveLength(8); expect(new Set(TUNES.map(t => `${t}`)).size).toBe(8);
    for (const tune of TUNES) { expect(tune.length).toBeGreaterThanOrEqual(21); expect(tune.at(-1)![0]).toBe(20); expect(new Set(tune.map(n => n[1])).size).toBe(3); tune.forEach(([beat, , midi], i) => { expect(midi).toBeGreaterThan(50); expect(midi).toBeLessThan(80); if (i) expect(beat - tune[i - 1]![0]).toBeGreaterThanOrEqual(.5); }); }
  });
  it('fill the setlist by themselves, oldest first, with names that differ', () => {
    const s = start(), b = s.band, cash = s.cash; expect([1, 2, 3, 4, 5].map(() => openSlot(s))).toEqual([true, true, true, true, false]); expect(cash - s.cash).toBe(769000); expect(b.songs).toHaveLength(1);
    for (let i = 0; i < 40; i++) { const { name } = wrote(s, dice(i * .37 % 1)); expect(b.songs).toHaveLength(Math.min(MAX_SLOTS, i + 2)); expect(new Set([...b.songs, ...b.kept].map(x => x.name)).size).toBe(b.songs.length + b.kept.length); expect(b.songs.at(-1)!.name).toBe(name); }
  });
  it('lose a star every 6 shows, two at most and never the last one', () => {
    const s = start(), b = s.band; good(s, 5); const song = b.songs[0]!; expect(starsNow(song)).toBe(5); expect(show(s, 5).tired).toEqual([]); expect(show(s).tired).toEqual([{ ...song, plays: 6 }]); expect(starsNow(song)).toBe(4);
    show(s, 6); expect(starsNow(song)).toBe(3); expect(show(s, 12).tired).toEqual([]); expect(starsNow(song)).toBe(3); expect([1, 2].map(stars => starsNow({ name: '', stars, plays: 99 }))).toEqual([1, 1]);
  });
  it('wear out by being played, not by waiting, and take Sound with them', () => {
    const s = start(), b = s.band; good(s, 5); const before = sound(b); advance(s, 86400); expect(sound(b)).toBe(before); b.songs[0]!.plays = 12; expect(sound(b)).toBeLessThan(before);
  });
  it('only wear out when they were in the setlist the band left with', () => {
    const s = start(), b = s.band; openSlot(s); good(s, 3); play(s, 'floor'); good(s, 5); advance(s, 3600); collectShow(s); expect(b.songs.map(x => [x.stars, x.plays])).toEqual([[3, 1], [5, 0]]);
  });
  it('go on an album whenever a new one takes their place, and nothing waits behind the setlist', () => {
    const s = start(), b = s.band; b.songs = []; expect(good(s, 4).kept).toEqual([]); const { name } = b.songs[0]!; show(s, 6);
    // it has 3 stars left now, and goes on the album with the 4 it had
    const next = good(s, 3); expect(next).toMatchObject({ kept: [{ name, stars: 4 }], album: null }); expect(b.kept).toEqual([{ name, stars: 4 }]); expect(b.songs.some(x => x.name == name)).toBe(false); expect(b.songs[0]!.name).toBe(next.name);
    // it was not even played once. And a new slot is empty until there is a song for it
    expect(good(s, 5).kept).toEqual([{ name: next.name, stars: 3 }]); openSlot(s); expect(b.songs).toHaveLength(1); expect(good(s, 1).kept).toEqual([]); expect(b.songs).toHaveLength(2);
  });
  it('leave the setlist oldest first, however good they are', () => {
    const s = start(), b = s.band; b.songs = []; openSlot(s); openSlot(s); const names = [5, 1, 5].map(stars => { expect(nextOut(b)).toBeNull(); return good(s, stars).name; }); expect(nextOut(b)!.name).toBe(names[0]);
    // the worst song there is pushes out a fresh hit, and the bad one from before is next
    const bad = good(s, 1); expect(bad.kept).toEqual([{ name: names[0], stars: 5 }]); expect(b.songs.map(x => x.name)).toEqual([names[1], names[2], bad.name]); expect(nextOut(b)!.name).toBe(names[1]);
    // playing them changes nothing about the order
    show(s, 6); expect(b.songs.map(x => x.name)).toEqual([names[1], names[2], bad.name]); expect(good(s, 5).kept).toEqual([{ name: names[1], stars: 1 }]);
  });
  it('finish the first album early, with the very first song on it', () => {
    const s = start(), b = s.band; let shows = 0; for (const stars of [1, 2, 2, 3, 3]) { show(s); shows++; good(s, stars); } expect(albums(b)).toHaveLength(1); expect(shows).toBe(5); expect(b.kept[0]!.name).toBe('The Fridge Hum'); expect(albums(b)[0]!.stars).toBe(2);
  });
  it('make an album of every five, which adds fame to every show', () => {
    const s = start(), b = s.band, pay = () => reward(b, VENUES[7]!, 1), before = pay(); b.kept = [5, 4, 4, 3].map((stars, i) => ({ name: `${i}`, stars })); expect(albums(b)).toEqual([]); expect(nextAlbum(b)).toMatchObject({ at: 0, have: 4 }); expect(pay()).toEqual(before);
    b.songs = []; good(s, 3); show(s, 6); const done = good(s, 5); expect(done.album).toMatchObject({ at: 0, name: ALBUMS[0]!.name, stars: 4 }); expect(albumFame(b)).toBeCloseTo(.04); expect(pay().cash).toBe(before.cash); expect(pay().fame / before.fame).toBeCloseTo(1.04, 4); expect(nextAlbum(b)).toMatchObject({ at: 1, have: 0 });
    b.kept = Array.from({ length: 5 * 14 }, (_, i) => ({ name: `${i}`, stars: 2 })); expect(new Set(albums(b).map(a => a.name)).size).toBe(14); expect(albums(b).at(-1)!.name).toBe('Leftovers, Volume 2');
  });
  it('never run out of names', () => {
    const s = start(), b = s.band; b.kept = SONGS.map(name => ({ name, stars: 1 })); expect(wrote(s, low).name).toBe(`${SONGS[0]} 2`); b.kept.push(...SONGS.map(name => ({ name: `${name} 2`, stars: 1 }))); expect(wrote(s, low).name).toMatch(/ 3$/);
    expect(SONGS).toHaveLength(120); expect(new Set(SONGS).size).toBe(SONGS.length); expect(ALBUM_LINES).toHaveLength(5); for (const a of ALBUMS) expect(PRODUCTS[a.art], a.name).toBeDefined();
  });
});

describe('instruments', () => {
  it('come from the shelf, and the old one goes back', () => {
    const s = start(), [uke, , electric] = s.depts[0]!.shelves; uke!.grade = 2; expect(give(s, 'dot', 'ukulele')).toBe(true); expect([uke!.stock, member(s, 'dot').grade, sound(s.band), s.band.stats.gifts]).toEqual([500, 2, 6, 1]);
    expect(give(s, 'dot', 'ukulele')).toBe(false); expect(give(s, 'dot', 'electric')).toBe(true); expect([uke!.stock, electric!.stock, s.band.stats.gifts]).toEqual([501, 499, 1]);
    uke!.grade = 3; expect(member(s, 'dot').grade).toBe(0);
  });
  it('are only what their own shop sells, all three of them', () => {
    const s = start(); until(s, 'seraphina'); s.depts.forEach((d, i) => { unlock(s, i, 1); unlock(s, i, 2); d.shelves.forEach(x => { x.stock = 5; x.grade = 1; }); });
    CAST.forEach((m, i) => { const own = DEPARTMENTS[i]!.products.map(p => p.id); expect(choices(s, m.id).map(c => c.product), m.id).toEqual(own); for (const id of Object.keys(PRODUCTS)) if (!own.includes(id)) expect(give(s, m.id, id)).toBe(false); });
  });
  it('are refused during a show, when sold out, or when the last one is held for a customer', () => {
    const s = start(), uke = s.depts[0]!.shelves[0]!; uke.grade = 1; uke.stock = 1; expect(choices(s, 'dot').length).toBe(3); expect(give(s, 'dot', 'ukulele', 'ukulele')).toBe(false); uke.stock = 0; expect(give(s, 'dot', 'ukulele')).toBe(false); uke.stock = 1;
    play(s, 'floor'); const before = JSON.stringify(s); expect([give(s, 'dot', 'ukulele'), move(s, 'dot'), trade(s, 'dot', 'moe')]).toEqual([false, false, false]); expect(JSON.stringify(s)).toBe(before);
    advance(s, 60); expect(give(s, 'dot', 'electric')).toBe(false); collectShow(s); expect(give(s, 'dot', 'electric')).toBe(true);
  });
  it('are named when the shop has none, and when it has none of the better ones', () => {
    const s = start(), [uke, acoustic, electric] = s.depts[0]!.shelves, gone = () => missing(s, 'dot').map(c => [c.product, c.grade, c.known]); s.depts[0]!.shelves.forEach(x => { x.open = true; x.grade = 1; x.stock = 2; });
    expect(gone()).toEqual([]); acoustic!.stock = 0; electric!.open = false; electric!.stock = 0; expect(gone()).toEqual([['acoustic', 1, true], ['electric', 1, false]]);
    // what they hold is worse than what is sold out, and then just as good
    uke!.stock = 0; expect(gone()[0]).toEqual(['ukulele', 1, true]); member(s, 'dot').grade = 1; expect(gone().map(c => c[0])).toEqual(['acoustic', 'electric']);
  });
  it('go back safely when the shop does not sell them yet', () => {
    const s = newGame(0); s.fame = 740; s.cash = 1e6; openDepartment(s); formBand(s, 'x'); expect(give(s, 'moe', 'tambourine')).toBe(true); const sh = s.depts[1]!.shelves[1]!; expect([sh.open, sh.stock]).toEqual([false, 1]); unlock(s, 1, 1); expect(sh.stock).toBe(16);
  });
});

describe('finding and swapping members', () => {
  it('opens spots with fame and cash', () => { const s = start(5); while (openDepartment(s)) { /* the whole street */ } expect(openSpot(s)).toBe(false); s.fame = 1300; const cash = s.cash; expect([openSpot(s), openSpot(s)]).toEqual([true, false]); s.fame = 2000; expect([openSpot(s), openSpot(s)]).toEqual([true, false]); s.fame = 6000; expect([openSpot(s), openSpot(s)]).toEqual([true, false]); expect(cash - s.cash).toBe(96000); });
  it('sells no stage spot that nobody would stand on', () => { const s = start(11); expect([wantsSpot(s.band), openSpot(s)]).toEqual([false, false]); openDepartment(s); expect([wantsSpot(s.band), openSpot(s), wantsSpot(s.band)]).toEqual([true, true, false]); });
  it('brings one musician with every shop: to a free spot, or else the sofa', () => {
    const s = start(11); s.band.spots = 3; const ids = () => s.band.members.map(m => m.id); expect(ids()).toEqual(FOUNDERS); openDepartment(s); expect(member(s, 'gus').stage).toBe(true); while (openDepartment(s)) { /* the whole street */ }
    expect(ids()).toEqual(CAST.map(m => m.id)); expect([onStage(s.band).length, onSofa(s.band).length]).toEqual([3, 5]);
  });
  it('brings everyone at once to a band that is formed late, and lets nobody walk on during a show', () => {
    const late = newGame(0); late.cash = 1e9; late.fame = 740; openDepartment(late); openDepartment(late); formBand(late, 'x'); expect(late.band!.members.map(m => m.id)).toEqual(['dot', 'moe', 'gus']);
    const s = start(); s.band.spots = 3; play(s, 'floor'); openDepartment(s); expect(member(s, 'gus').stage).toBe(false);
  });
  it('keeps somebody on stage and lets anyone trade places when it is full', () => {
    const s = start(6); expect(move(s, 'dot')).toBe(true); expect(move(s, 'moe')).toBe(false); move(s, 'dot'); until(s, 'gus'); expect(move(s, 'gus')).toBe(false); expect(trade(s, 'dot', 'moe')).toBe(false);
    expect(trade(s, 'gus', 'dot')).toBe(true); expect(onStage(s.band).map(m => m.id)).toEqual(['gus', 'moe']);
  });
  it('never overfills the stage, empties it or loses someone, whatever is pressed', () => {
    let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, any = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]!;
    for (let game = 0; game < 30; game++) {
      const s = start(5 + game % 5), ids = CAST.map(m => m.id); let most = 0;
      for (let i = 0; i < 300; i++) {
        any([() => play(s, any(VENUES).id), () => collectShow(s), () => move(s, any(ids)), () => trade(s, any(ids), any(ids)), () => rnd() < .1 && openDepartment(s), () => openSpot(s), () => give(s, any(ids), any(Object.keys(PRODUCTS))), () => advance(s, 400)])();
        const b = s.band; expect(onStage(b).length).toBeGreaterThan(0); expect(onStage(b).length).toBeLessThanOrEqual(b.spots); expect(b.spots).toBeLessThanOrEqual(MAX_SPOTS); expect(b.members.length).toBeGreaterThanOrEqual(most); most = b.members.length; expect(new Set(b.members.map(m => m.id)).size).toBe(most);
      }
    }
  });
});

describe('players from later shops', () => {
  it('Gus makes shows shorter, for the same practice', () => { const s = start(9); s.band.spots = 3; until(s, 'gus'); gig(s); expect(play(s, 'floor')).toBe(true); expect(s.band.show!.total).toBe(240); advance(s, 240); collectShow(s); expect(member(s, 'dot').skill).toBe(2); });
  it('make 5 stars possible at every venue in town, but at the last one only with a full stage. The rest are in tours.test.ts', () => {
    const IN_TOWN = VENUES.slice(0, 8), s = start(9), b = s.band, best = (n: number, v = IN_TOWN.at(-1)!) => { b.members = CAST.map(m => ({ id: m.id, skill: MAX_SKILL, practice: 0, product: m.plays, grade: 3, stage: false })); b.songs = Array.from({ length: MAX_SLOTS }, (_, i) => ({ name: `${i}`, stars: 5, plays: 0 })); b.slots = MAX_SLOTS; b.spots = MAX_SPOTS; plugIn(b); let top = 0; const pick = (from: number, left: number) => { if (!left) { top = Math.max(top, starsAt(b, v)); return; } for (let i = from; i <= b.members.length - left; i++) { b.members[i]!.stage = true; pick(i + 1, left - 1); b.members[i]!.stage = false; } }; pick(0, n); return top; };
    expect(best(4)).toBeLessThan(4); for (const v of IN_TOWN) expect(best(MAX_SPOTS, v), v.id).toBe(5);
  });
});

describe('signed instruments', () => {
  const ready = () => { const s = start(); for (let i = 0; i < 3; i++) for (const j of [0, 1]) improve(s, 0, j); member(s, 'dot').skill = MAX_SKILL; return s; };
  it('take a Custom favorite and its own musician at skill 5, once', () => {
    const s = ready(); member(s, 'dot').skill = 4; expect([signer(s, 0, 0), sign(s, 0, 0)]).toEqual([null, false]); member(s, 'dot').skill = 5; s.depts[0]!.shelves[0]!.grade = 2; expect(sign(s, 0, 0)).toBe(false); s.depts[0]!.shelves[0]!.grade = 3;
    // not the other two, and not in another shop
    expect([sign(s, 0, 1), sign(s, 1, 1), sign(s, 5, 0)]).toEqual([false, false, false]); s.cash = 3199; expect(sign(s, 0, 0)).toBe(false); s.cash = 3200; expect([sign(s, 0, 0), s.cash, sign(s, 0, 0), improve(s, 0, 0)]).toEqual([true, 0, false, false]);
    expect([s.depts[0]!.shelves[0]!.grade, signer(s, 0, 0), signCost(s, 0, 0), unitPrice(PRODUCTS.ukulele!, SIGNED)]).toEqual([SIGNED, 'dot', null, 108]);
  });
  it('give 1 more Sound on stage', () => { const s = ready(); give(s, 'dot', 'ukulele'); const before = sound(s.band); sign(s, 0, 0); expect(sound(s.band)).toBe(before); expect(give(s, 'dot', 'ukulele')).toBe(true); expect(member(s, 'dot').grade).toBe(4); s.band.songs = []; const now = sound(s.band); member(s, 'dot').grade = 3; expect(now - sound(s.band)).toBe(1); });
  it('cost what the plan says, and each has a finish of its own', () => {
    const s = start(); while (openDepartment(s)) { /* the whole street */ } s.band.members.forEach(m => { m.skill = MAX_SKILL; }); s.depts.forEach(d => d.shelves.forEach(x => { x.grade = 3; }));
    expect(s.depts.flatMap((d, i) => d.shelves.flatMap((_, j) => signCost(s, i, j) ?? []))).toEqual([3200, 41000, 430000, 65000, 2200000, 1200000, 7600000, 14000000]); for (const m of CAST) expect(canBeSigned(m.plays), m.plays).toBe(true); expect(GRADES).toHaveLength(SIGNED + 1);
  });
});

describe('gear for the garage', () => {
  it('costs more each time, stops at the last level, and needs a band', () => {
    const s = start(), prices = GEAR.map(({ id }) => { const paid: number[] = []; for (let i = 0; i < 7; i++) { const cash = s.cash; if (buyGear(s, id)) paid.push(cash - s.cash); } return paid; });
    expect(prices).toEqual([[8000, 26000, 82000, 260000, 840000], [12000, 38000, 120000, 390000, 1300000, 4000000], [10000, 32000, 100000, 330000, 1000000], [12000, 38000, 120000, 390000, 1300000], [60000, 600000]]); expect(buyGear(newGame(0), 'bus')).toBe(false);
    const poor = start(); poor.cash = 7999; const before = JSON.stringify(poor); expect(buyGear(poor, 'bus')).toBe(false); expect(JSON.stringify(poor)).toBe(before);
  });
  it('the bus makes shows shorter, together with Gus, but not the very first one', () => {
    const s = start(9); buyGear(s, 'bus'); buyGear(s, 'bus'); play(s, 'floor'); expect(s.band.show!.total).toBe(60); advance(s, 60); collectShow(s); play(s, 'floor'); expect(s.band.show!.total).toBe(264); advance(s, 264); collectShow(s);
    s.band.spots = 3; until(s, 'gus'); if (!member(s, 'gus').stage) trade(s, 'gus', 'moe'); play(s, 'floor'); expect(s.band.show!.total).toBe(Math.round(300 * .88 * .8));
  });
  it('amps open a third place in one row after the other, and add no Sound of their own', () => {
    const s = start(), b = s.band, open = () => b.check.cells.map((_, i) => placesIn(b, i)); b.spots = 6; const before = sound(b); expect(open()).toEqual([2, 2, 2, 2, 2, 2]); buyGear(s, 'amps'); expect(open()).toEqual([3, 2, 2, 2, 2, 2]); expect(sound(b)).toBe(before);
    for (let i = 0; i < 5; i++) expect(buyGear(s, 'amps')).toBe(true); expect(open()).toEqual([3, 3, 3, 3, 3, 3]); expect(buyGear(s, 'amps')).toBe(false); b.spots = 2; expect(open()).toEqual([3, 3, 0, 0, 0, 0]);
  });
  it('posters bring 10% more fame a level and no cash, also bought while they are away', () => {
    const s = start(), plain = reward(s.band, VENUES[3]!, 3); play(s, 'floor'); advance(s, 60); for (let i = 0; i < 5; i++) buyGear(s, 'posters'); const now = reward(s.band, VENUES[3]!, 3); expect(now.cash).toBe(plain.cash); expect(now.fame / plain.fame).toBeCloseTo(1.5, 3);
    expect(collectShow(s)!.fame).toBe(33);
  });
  it('does nothing by itself, and nothing for the shops', () => { const run = (gear: boolean) => { const s = start(); if (gear) GEAR.forEach(x => buyGear(s, x.id)); const { cash, fame } = s; advance(s, 1800); return [s.cash - cash, s.fame - fame, s.stats.sold]; }; expect(run(true)).toEqual(run(false)); });
});

describe('band goals', () => {
  it('can all be finished, and count work already done', () => {
    const s = start(8), done: string[] = []; s.band.venues = VENUES.length; const step = () => { while (claimBandGoal(s)) done.push(''); };
    step(); expect(done).toHaveLength(0); gig(s); step(); write(s); advance(s, 480); collectSong(s, low, 0); step(); expect(bandGoal(s)!.goal.test).toMatchObject({ stat: 'gifts' }); Object.assign(s.depts[0]!.shelves[0]!, { grade: 1, stock: 5 }); give(s, 'dot', 'ukulele'); step();
    expect(bandGoal(s)!.goal.test).toEqual({ kind: 'genres', n: 1 }); s.band.genres = ['picnic']; step(); until(s, 'gus'); step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'spot' }); openSpot(s); step(); expect(bandGoal(s)).toMatchObject({ goal: { test: { kind: 'album' } }, have: 1, need: 5 }); s.band.kept = Array.from({ length: 5 }, (_, i) => ({ name: `${i}`, stars: 3 })); step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'gear' }); buyGear(s, 'posters'); step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'members', n: 4 }); until(s, 'wim'); step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'tour' }); s.band.stats.tours = 1; step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'genres', n: 5 }); s.band.genres = GENRES.map(g => g.id); step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'hit' }); s.band.stats.hits = 1; step(); expect(bandGoal(s)).toMatchObject({ have: 1, need: 5 }); s.band.kept = Array.from({ length: 24 }, (_, i) => ({ name: `${i}`, stars: 3 })); step(); expect(bandGoal(s)).toMatchObject({ have: 4, need: 5 }); s.band.kept.push({ name: 'x', stars: 3 }); step(); expect(bandGoal(s)!.goal.test).toEqual({ kind: 'venue', id: 'festival' }); expect(bandGoal(s)!.have).toBe(0); s.band.stats.finale = 1; step(); expect(bandGoal(s)).toMatchObject({ have: 0, need: 18 }); s.band.cards = { lake: 6, coast: 6, long: 6 }; step(); expect(done).toHaveLength(BAND_GOALS.length); expect(bandGoal(s)).toBeNull(); expect(s.band.goal).toBe(BAND_GOALS.length);
  });
});

it('has one member for each shop, with a quirk of their own', () => {
  expect(CAST).toHaveLength(DEPARTMENTS.length); CAST.forEach((m, i) => { expect(DEPARTMENTS[i]!.products.map(p => p.id), m.id).toContain(m.plays); expect(m.skill).toBeLessThan(MAX_SKILL); }); expect(new Set(CAST.map(m => Object.keys(m.quirk).join())).size).toBe(CAST.length);
  expect(CAST.slice(0, 2).map(m => m.id)).toEqual(FOUNDERS); for (const v of VENUES) { expect(v.reviews).toHaveLength(5); expect(hasArt(v.id), v.id).toBe(true); }
});
