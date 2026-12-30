import { KINDS as BOXES } from '../src/content/boxes.ts';
import { SHOP_NAME } from '../src/content/names.ts';
import { FINDS, TABLES } from '../src/content/finds.ts';
import { describe, expect, it } from 'vitest';
import { CAST } from '../src/content/band.ts';
import { BAND_GOALS, GOALS } from '../src/content/goals.ts';
import { order } from '../src/sim/actions.ts';
import { openDepartment } from './help.ts';
import { fromCode, isNewer, parseSave, toCode } from '../src/sim/save.ts';
import { fameLevel, newGame, SAVE_VERSION } from '../src/sim/state.ts';
import { newCheck, passes, placesIn } from '../src/sim/soundcheck.ts';
import { isOpen } from '../src/sim/tours.ts';
import { TIPS } from '../src/content/cat.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GEAR, KIOSK } from '../src/content/extras.ts';
import { KINDS, REQUESTS } from '../src/content/asks.ts';
import { GENRES } from '../src/content/genres.ts';
import { ALL_CARDS, ROUTES } from '../src/content/tours.ts';
import { VENUES } from '../src/content/venues.ts';

/** A band from an older save, as it is now: every song starts as new, there are no albums, and nothing helps with writing. */
const UNWRITTEN = { rhymes: 0, tape: 0 };
const aged = <B extends { songs: { name: string; stars: number }[]; show: object; stats: object; gear: object }>(band: B) => ({ ...band, check: newCheck(), gear: { ...band.gear, ...UNWRITTEN }, songs: band.songs.map(x => ({ ...x, plays: 0 })).reverse(), kept: [] as { name: string; stars: number }[], show: { ...band.show, songs: [] as string[] }, stats: { ...band.stats, hits: 0, tours: 0, finale: 0 }, tour: null, cards: { lake: 0, coast: 0, long: 0 }, mail: [] as object[] });

// A real save from every released version. Never edit these: add one when SAVE_VERSION goes up.
const V1 = { v: 1, cash: 742, fame: 151, depts: [{ id: 'strings', order: { shelf: 1, units: 12, total: 90, left: 31.5 }, upgrades: { van: 1, shelves: 0, window: 2 }, shelves: [{ open: true, stock: 4, crate: 0, progress: .3 }, { open: true, stock: 0, crate: 0, progress: 0 }, { open: false, stock: 0, crate: 0, progress: 0 }] }], goal: { index: 5, base: { helped: 4, missed: 1, ordered: 6, unpacked: 5, sold: 61, tuned: 0, earned: 1500, seconds: 700 } }, stats: { helped: 6, missed: 1, ordered: 7, unpacked: 6, sold: 70, tuned: 0, earned: 1700, seconds: 801 }, seen: 1798000000000 };
const V2 = { ...structuredClone(V1), v: 2, depts: V1.depts.map(d => ({ ...d, shelves: d.shelves.map((s, i) => ({ ...s, grade: [2, 1, 0][i] })) })), goal: { ...V1.goal, index: 7 } };
const V3 = { ...structuredClone(V2), v: 3, boost: 42, stats: { ...V2.stats, visitors: 2 }, goal: { index: 14, base: { ...V2.goal.base, visitors: 1 } } };
const V4 = {
  ...structuredClone(V3), v: 4, band: {
    name: 'Motörhead 🎸', members: [{ id: 'dot', skill: 3, practice: 0, product: 'ukulele', grade: 2, stage: true }, { id: 'theo', skill: 2, practice: 1, product: 'electric', grade: 1, stage: true }, { id: 'nan', skill: 1, practice: 0, product: 'tambourine', grade: 0, stage: false }],
    gone: ['moe'], spots: 2, slots: 2, venues: 3, songs: [{ name: 'Soup Weather', stars: 4 }, { name: 'The Fridge Hum', stars: 1 }], show: { venue: 'coffee', stars: 2, total: 900, left: 12.5 }, writing: { total: 480, left: 0 },
    poster: { total: 600, left: 300, answers: ['olive', 'harold'] }, posters: 3, rush: { products: ['ukulele'], left: 44 }, goal: 6, stats: { shows: 9, songs: 2, gifts: 3, recruits: 2 },
  },
};
const V5 = { ...structuredClone(V4), v: 5, stats: { ...V4.stats, tuned: 7 }, depts: V4.depts.map(d => ({ ...d, fixed: 5 })) };
const { gone: _, ...everyone6 } = structuredClone(V5.band), V6 = { ...structuredClone(V5), v: 6, band: everyone6 };
// one musician for each shop. Moe takes over from Nan, and Theo hands on to Dot, who was already better. And the poster is paid back
const { poster: _p, posters: _n, ...band7 } = structuredClone(V6.band), V7 = {
  ...structuredClone(V6), v: 7, cash: 742 + 16000, band: { ...band7, members: [band7.members[0]!, { ...band7.members[2]!, id: 'moe' }], stats: { shows: 9, songs: 2, gifts: 3 } },
};

// staff, who start out asleep, and two new goals
const V8 = { ...structuredClone(V7), v: 8, depts: V7.depts.map(d => ({ ...d, staff: 3 as number | null })) };
// orders are a list, for the shops with a second van
const V9 = { ...structuredClone(V8), v: 9, depts: V8.depts.map(({ order, ...d }) => ({ ...d, vans: 2, orders: [order, { shelf: 0, units: 10, total: 15, left: 4 }] })) };
// gear for the garage, and a new goal for the band
const V10 = { ...structuredClone(V9), v: 10, band: { ...structuredClone(V9.band), gear: { bus: 2, amps: 5, posters: 0 } } };
// the kiosk
const V11 = { ...structuredClone(V10), v: 11, kiosk: { snacks: 1, benches: 5, lamps: 4 } };
// the musician of each shop signs their favorite, and nothing else can be that good
const V12 = { ...structuredClone(V11), v: 12 };
// genres played, and three new goals for the band
const V13 = { ...structuredClone(V12), v: 13, band: { ...structuredClone(V12.band), genres: ['swamp', 'picnic'] } };
// rare finds: one in the band, one in a window, and a table in town
const V14 = { ...structuredClone(V13), v: 14, band: { ...structuredClone(V13.band), members: V13.band.members.map((m, i) => i ? m : { ...m, product: 'ukulele', grade: 5, spare: { product: m.product, grade: m.grade } }) }, finds: { owned: ['tuba', 'ukulele', 'acoustic'], windows: ['tuba'], market: 'clearance', paid: true, goal: 2 } };
// the goals page: a goal half done, an empty place, a request to do and somebody who was here before
const V15 = { ...structuredClone(V14), v: 15, board: { notes: [{ kind: 'sell', of: 'ukulele', have: 12 }, { left: 4000.5, was: 'song' }, { kind: 'few', of: '', have: 1 }], request: { kind: null, of: 'foghorn', have: 2 }, caller: null, next: 500, met: ['train', 'foghorn'] } };
// songs that wear out, five of them on an album and a sixth waiting for company
const V16 = { ...structuredClone(V15), v: 16, band: { ...structuredClone(V15.band), songs: [{ name: 'Soup Weather', stars: 4, plays: 7 }, { name: 'The Fridge Hum', stars: 1, plays: 30 }], kept: ['Crumbs', 'Laminated', 'One Glove', 'Lukewarm', 'Reply All', 'Please Hold'].map((name, i) => ({ name, stars: i % 5 + 1 })), show: { ...structuredClone(V15.band.show), songs: ['Soup Weather'] }, stats: { ...V15.band.stats, hits: 1 } } };
// on a tour, with one postcard in the mailbox and more fame than the player was told about
const V17 = { ...structuredClone(V16), v: 17, fame: 2_000_000, level: 26, band: { ...structuredClone(V16.band), show: null, cards: { lake: 6, coast: 1, long: 0 }, mail: [{ route: 'coast', card: 0 }], tour: { route: 'coast', total: 28800, left: 14000, cash: 5000, fame: 90000, songs: ['Soup Weather'], mailed: true }, stats: { ...V16.band.stats, tours: 3, finale: 2 } } };
// Percussion comes before helping customers and welcoming a visitor in the list of goals
const V18 = { ...structuredClone(V17), v: 18, goal: { ...V17.goal, index: 12 } };
// the rhyme book and the tape recorder
const V19 = { ...structuredClone(V18), v: 19, band: { ...structuredClone(V18.band), gear: { ...V18.band.gear, rhymes: 3, tape: 1 } } };
/** Best first, as the setlist was, and oldest first, as it is now. */
const flipped = <B extends { songs: object[] }>(band: B) => ({ ...band, songs: band.songs.toReversed() });
// the setlist in the order the songs were written
const V20 = { ...structuredClone(V19), v: 20, band: flipped(structuredClone(V19.band)) };
/** The same, with an empty board, as anybody from before the sound check has it. */
const quiet = <B extends { songs: object[] }>(band: B) => ({ ...flipped(band), check: newCheck() });
// the cat, and two goals for the band that push the others down
const V21 = { ...structuredClone(V20), v: 21, band: { ...structuredClone(V20.band), goal: 13 }, tips: ['opening', 'jam'] };
// the cat explains the first find
const V22 = { ...structuredClone(V21), v: 22, tips: ['opening', 'jam', 'find'] };
// the cat explains who finishes a song, and the sales rush
const V23 = { ...structuredClone(V22), v: 23, tips: ['opening', 'jam', 'find'] };
// the sound check, with two boxes on the board, three on offer and one that is spare
const CHECK = () => ({ ...newCheck(), cells: newCheck().cells.map((r, i) => i ? r : [{ k: 'plug', level: 2 }, null, { k: 'goose', level: 1 }]), spare: [{ k: 'echo', level: 3 }], drawn: 6, traded: 1, offer: ['fuzz', 'cable', 'cowbell'] });
/** Version 23 as it is now. */
const NOW23 = { ...structuredClone(V23), v: 25, band: { ...structuredClone(V23.band), check: newCheck() } };
const V24 = { ...structuredClone(V23), v: 24, band: { ...structuredClone(V23.band), check: CHECK() } };
// the cat explains what is out of stock
const V25 = { ...structuredClone(V24), v: 25 };
const BOARD = { notes: [{ left: 0, was: null }, { left: 0, was: null }, { left: 0, was: null }], request: null, caller: null, next: 1800, met: [] };
const LEVEL = 3;
/** What somebody has found out without the cat: after their shows and songs, and then a dig and an album as well. */
const SEEN = ['opening', 'stars', 'jam', 'tired'], DUG = [...SEEN, 'dig', 'find'], OLD_SONGS = ['opening', 'stars', 'jam', 'album', 'tired', 'dig', 'find'];
const EMPTY = { owned: [], windows: [], market: null, paid: false, goal: 0 }, SHUT = { snacks: 0, benches: 0, lamps: 0 }, NONE = { bus: 0, amps: 0, posters: 0, ...UNWRITTEN };

/** A shop from an older save, as it is now. */
const shopNow = <T extends { order?: unknown }>({ order, ...d }: T) => ({ staff: null as number | null, ...d, vans: 1, orders: order ? [order] : [] });
const played = () => { const s = newGame(1000); s.cash = 5000; openDepartment(s); order(s, 1, 0); return s; };

describe('saves', () => {
  it('loads version 25 exactly, with the setlist in its own order', () => {
    expect(parseSave(structuredClone(V25))).toEqual(V25); const songs = [[2, 0], [5, 9], [1, 3]].map(([stars, plays], i) => ({ name: `${i}`, stars, plays })), load = (slots: number) => parseSave({ ...structuredClone(V23), band: { ...structuredClone(V23.band), slots, songs } })!.band!.songs;
    expect(load(3)).toEqual(songs); expect(load(2)).toEqual(songs.slice(1));
    expect(parseSave(structuredClone(V24))).toEqual(V25);
  });
  it('gives players of version 23 a pass for every Fame Level from 6 on, keeps their venues, and turns amps that added Sound into places', () => {
    const old = parseSave(structuredClone(V23))!, b = old.band!; expect(old).toEqual(NOW23); expect(fameLevel(old.fame)).toBe(27); expect([passes(old), b.venues, b.gear.amps, placesIn(b, 0)]).toEqual([22, V23.band.venues, 5, 3]);
    expect(passes(parseSave({ ...structuredClone(V23), fame: 0 })!)).toBe(0); expect(parseSave({ ...structuredClone(V23), band: null })!.band).toBeNull();
  });
  it('repairs a sound check', () => {
    const load = (check: unknown) => parseSave({ ...structuredClone(V24), band: { ...structuredClone(V24.band), spots: 2, gear: { ...V24.band.gear, amps: 1 }, check } })!.band!.check;
    expect(load(null)).toEqual(newCheck()); expect(load({ cells: 7, spare: 'x', drawn: -3, traded: 1.5, offer: ['echo', 'echo', 'fuzz'] })).toEqual({ ...newCheck(), traded: 1 });
    // unknown boxes, levels there are not, and places that are not open yet
    const box = (k: unknown, level: unknown = 1) => ({ k, level }), got = load({ cells: [[box('toString'), box('fuzz', 9), box('echo')], [box('plug', 'x'), null, box('goose')], [box('goose')]], spare: [null, box('kazoo'), ...Array.from({ length: 9 }, () => box('strip'))], offer: ['echo', 'fuzz', 'kazoo'] });
    expect(got.cells.slice(0, 3)).toEqual([[null, box('fuzz', 3), box('echo')], [box('plug'), null, null], [null, null, null]]); expect(got.spare).toHaveLength(6); expect(got.offer).toBeNull();
  });
  it('turns the setlist of version 19 into a queue, with the most played song as the oldest', () => {
    const load = (songs: unknown) => parseSave({ ...structuredClone(V19), band: { ...structuredClone(V19.band), slots: 5, songs } })!.band!.songs.map(x => x.name);
    expect(load([['new hit', 5, 0], ['old hit', 5, 5], ['worn hit', 5, 13], ['new', 2, 0], ['older', 1, 5]].map(([name, stars, plays]) => ({ name, stars, plays })))).toEqual(['worn hit', 'older', 'old hit', 'new', 'new hit']);
    expect(load([{ name: 'a', stars: 5, plays: 'x' }, null, { name: 'b', stars: 3, plays: 2 }])).toEqual(['b', 'a']); expect(load('x')).toEqual([]); expect(parseSave({ ...structuredClone(V19), band: null })!.band).toBeNull();
  });
  it('does not let the cat explain what players of version 20 know already', () => {
    const tips = (change: object, band: object | null) => parseSave({ ...structuredClone(V20), ...change, band: band && { ...structuredClone(V20.band), ...band } })!.tips;
    expect(parseSave(structuredClone(V20))).toEqual({ ...V20, v: 25, tips: OLD_SONGS, band: { ...V20.band, check: newCheck() } }); expect(tips({ finds: EMPTY }, null)).toEqual(['opening']);
    const fresh = { kept: [], stats: { shows: 0, songs: 0 } }; expect(tips({ finds: EMPTY }, fresh)).toEqual(['opening']); expect(tips({ finds: EMPTY }, { ...fresh, stats: { shows: 1, songs: 1 } })).toEqual(['opening', 'stars', 'jam']); expect(tips({ finds: EMPTY }, { ...fresh, spots: 3 })).toEqual(['opening', 'sofa']);
    const shops = ['strings', 'percussion', 'brass'].map(id => ({ ...structuredClone(V20.depts[0]!), id })); expect(tips({ finds: EMPTY, depts: shops }, fresh)).toEqual(['opening', 'board']); expect(tips({ finds: EMPTY, depts: shops }, null)).toEqual(['opening']);
  });
  it('keeps the band of version 20 on the same goal, and pays the first album to whoever had just finished it', () => {
    const load = (goal: number, songs = 0) => parseSave({ ...structuredClone(V20), band: { ...structuredClone(V20.band), goal, kept: Array.from({ length: songs }, (_, i) => ({ name: `${i}`, stars: 3 })) } })!, text = (goal: number) => BAND_GOALS[load(goal).band!.goal]?.text;
    expect([6, 7, 8, 9, 16, 17, 18, 19, 20, 25].map(text)).toEqual(['Find a third member', 'Get 4 stars at the coffee shop', 'Buy something for the garage', 'Find a fourth member', 'Find all 14 genres', 'Write a hit', 'Finish 5 albums', 'Finish 5 albums', 'Get 4 stars at the concert hall', undefined]);
    expect([load(18, 4), load(18, 5), load(17, 5), load(19, 5)].map(s => [s.cash - V20.cash, s.fame - V20.fame])).toEqual([[0, 0], [150000, 10000], [0, 0], [0, 0]]);
  });
  it('lets the cat explain finds to players of version 21, unless one has a place already', () => {
    const tips = (finds: object, members: object[] = V21.band.members.map(m => ({ ...m, grade: 0 }))) => parseSave({ ...structuredClone(V21), finds: { ...EMPTY, ...finds }, band: { ...structuredClone(V21.band), members } })!.tips, had = ['opening', 'jam'];
    expect(parseSave(structuredClone(V21))).toEqual(NOW23); expect(tips({})).toEqual(had); expect(tips({ owned: ['tuba'] })).toEqual(had); expect(tips({ owned: ['ukulele'], windows: ['ukulele'] })).toEqual([...had, 'find']);
    expect(tips({ owned: ['ukulele'] }, [{ id: 'dot', product: 'ukulele', grade: 5 }])).toEqual([...had, 'find']); expect(parseSave({ ...structuredClone(V21), finds: EMPTY, band: null })!.tips).toEqual(had);
  });
  it('lets the cat explain the two newest tips to everybody, because nothing did before', () => { expect(parseSave(structuredClone(V22))).toEqual(NOW23); });
  it('only remembers tips there are', () => { expect(parseSave({ ...structuredClone(V23), tips: ['jam', 'jam', 'toString', 7, 'album'] })!.tips).toEqual(['jam', 'album']); expect(parseSave({ ...structuredClone(V23), tips: 'x' })!.tips).toEqual([]); });
  it('starts both songwriting upgrades at level 0 for players of version 18, and changes nothing else', () => {
    expect(parseSave(structuredClone(V18))).toEqual({ ...V18, v: 25, tips: OLD_SONGS, band: { ...quiet(V18.band), gear: { bus: 2, amps: 5, posters: 0, rhymes: 0, tape: 0 } } });
    expect(parseSave({ ...structuredClone(V18), band: null })!.band).toBeNull();
  });
  it('tells somebody from version 16 about the levels they have passed since', () => { const load = (fame: number) => parseSave({ ...structuredClone(V16), fame })!.level; expect([0, 151, 1_100_000, 90_000_000].map(load)).toEqual([1, fameLevel(151), 26, 26]); });
  it('upgrades versions 1 to 21, keeping everything', () => {
    // no genre has been played, and the band is two goals further down the list
    const tuneless = <B extends Parameters<typeof aged>[0] & { goal: number }>(band: B) => ({ ...aged(band), genres: [], goal: band.goal + 2 });
    const fixed = <T extends { depts: object[]; stats: { tuned: number } }>(old: T) => ({ ...old, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, kiosk: SHUT, depts: old.depts.map(d => ({ ...shopNow(d), fixed: old.stats.tuned })) }), band7 = tuneless({ ...V7.band, gear: NONE }), now7 = { ...V7, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, kiosk: SHUT, band: band7, depts: V7.depts.map(shopNow) };
    expect(parseSave(structuredClone(V8))).toEqual({ ...V8, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, kiosk: SHUT, band: band7, depts: V8.depts.map(shopNow) }); expect(parseSave(structuredClone(V9))).toEqual({ ...V9, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, kiosk: SHUT, band: band7 }); expect(parseSave(structuredClone(V10))).toEqual({ ...V10, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, kiosk: SHUT, band: tuneless(V10.band) }); expect(parseSave(structuredClone(V11))).toEqual({ ...V11, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, band: tuneless(V11.band) }); expect(parseSave(structuredClone(V12))).toEqual({ ...V12, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, band: tuneless(V12.band) });
    expect(parseSave(structuredClone(V14))).toEqual({ ...V14, v: 25, tips: DUG, goal: V18.goal, level: LEVEL, board: BOARD, band: aged(V14.band) }); expect(parseSave(structuredClone(V15))).toEqual({ ...V15, v: 25, tips: DUG, goal: V18.goal, level: LEVEL, band: aged(V15.band) }); expect(parseSave(structuredClone(V16))).toEqual({ ...V16, v: 25, tips: OLD_SONGS, goal: V18.goal, level: LEVEL, band: { ...quiet(V16.band), gear: { ...V16.band.gear, ...UNWRITTEN }, tour: null, cards: { lake: 0, coast: 0, long: 0 }, mail: [], stats: { ...V16.band.stats, tours: 0, finale: 0 } } });
    expect(parseSave(structuredClone(V17))).toEqual(parseSave(structuredClone(V18)));
    expect(parseSave(structuredClone(V13))).toEqual({ ...V13, v: 25, tips: SEEN, goal: V18.goal, level: LEVEL, board: BOARD, finds: EMPTY, band: aged(V13.band) });
    expect(parseSave(structuredClone(V7))).toEqual(now7);
    const tuned = structuredClone(V4); tuned.stats.tuned = 3; tuned.depts.push({ ...structuredClone(V4.depts[0]!), id: 'percussion', order: null as never }); expect(parseSave(tuned)!.depts.map(d => d.fixed)).toEqual([3, 0]);
    expect(parseSave(structuredClone(V6))).toEqual(now7); expect(parseSave(structuredClone(V5))).toEqual(now7); expect(parseSave({ ...structuredClone(V5), band: null })!.band).toBeNull(); expect(parseSave(structuredClone(V4))).toEqual({ ...fixed(V4), cash: V7.cash, band: band7 }); expect(parseSave(structuredClone(V3))).toEqual({ ...fixed(V3), tips: ['opening'], band: null });
    const now = (old: typeof V1) => ({ ...fixed(old), tips: ['opening'], boost: 0, band: null, stats: { ...old.stats, visitors: 0 }, goal: { ...old.goal, base: { ...old.goal.base, visitors: 0 } } });
    expect(parseSave(structuredClone(V2))).toEqual(now(V2));
    expect(parseSave(structuredClone(V1))).toEqual({ ...now(V1), depts: V1.depts.map(d => ({ ...shopNow(d), fixed: 0, shelves: d.shelves.map(s => ({ ...s, grade: 0 })) })) });
  });
  it('keeps players of older versions on the same goal, although some were added before it', () => {
    const at = (old: typeof V1, index: number) => GOALS[parseSave({ ...structuredClone(old), goal: { ...old.goal, index } })!.goal.index]?.text;
    expect([5, 6, 12, 17, 18].map(i => at(V1, i))).toEqual([`Upgrade ${SHOP_NAME.strings}`, 'Sell 25 instruments', `Open ${SHOP_NAME.percussion}`, 'Buy 12 upgrades', 'Raise 3 instruments to Pro']);
    expect([6, 12, 13, 19].map(i => at(V2, i))).toEqual(['Raise an instrument to Standard', `Open ${SHOP_NAME.percussion}`, `Open ${SHOP_NAME.percussion}`, 'Raise 3 instruments to Pro']);
    expect([25, 26, 57, 58, 60, 61].map(i => at(V7 as never, i))).toEqual([`Open ${SHOP_NAME.brass}`, 'Repair something in 3 shops', 'Repair something in 8 shops', 'Start selling cellos', 'Raise the concert harp to Custom', undefined]);
    expect([41, 42, 64, 65].map(i => at(V11 as never, i))).toEqual(['Raise 12 instruments to Custom', `Open ${SHOP_NAME.keys}`, 'Raise the concert harp to Custom', undefined]);
    expect([19, 20, 63, 64].map(i => at(V10 as never, i))).toEqual(['Buy 12 upgrades', 'Raise 3 instruments to Pro', 'Raise the concert harp to Custom', undefined]);
    expect([26, 29, 30, 62, 63].map(i => at(V8 as never, i))).toEqual(['Wake somebody up', 'Start selling tubas', 'Raise 6 instruments to Custom', 'Raise the concert harp to Custom', undefined]);
  });
  it('sends players of version 17 to the first goal they have not done, now that Percussion comes sooner', () => {
    const at = (index: number) => GOALS[parseSave({ ...structuredClone(V17), goal: { ...V17.goal, index } })!.goal.index]?.text;
    expect([11, 12, 13, 14, 15, 16, 17].map(at)).toEqual(['Buy 3 upgrades', `Open ${SHOP_NAME.percussion}`, `Open ${SHOP_NAME.percussion}`, `Open ${SHOP_NAME.percussion}`, 'Start selling bongos', 'Reach fame level 5', 'Sell 100 instruments']);
  });
  it('keeps the band on the same goal too', () => { const at = (goal: number) => BAND_GOALS[parseSave({ ...structuredClone(V9), band: { ...structuredClone(V9.band), goal } })!.band!.goal]?.text; expect([6, 7, 11, 12].map(at)).toEqual(['Get 4 stars at the coffee shop', 'Find a fourth member', 'Get 4 stars at the county fair', 'Find all 14 genres']);
    const from12 = (goal: number) => BAND_GOALS[parseSave({ ...structuredClone(V12), band: { ...structuredClone(V12.band), goal } })!.band!.goal]?.text; expect([4, 5, 10, 11, 13].map(from12)).toEqual(['Get 4 stars at the backyard party', 'Find a third member', 'Get 4 stars at the music club', 'Get 4 stars at the town hall', 'Find all 14 genres']); });
  it('gives players of version 16 the tours that go with their venues, and keeps their goal', () => {
    const load = (venues: number, goal = 0) => parseSave({ ...structuredClone(V16), band: { ...structuredClone(V16.band), venues, goal } })!.band!; expect([5, 6, 7, 8].map(n => ROUTES.filter(r => isOpen(load(n), r)).map(r => r.id))).toEqual([[], ['lake'], ['lake'], ['lake', 'coast']]);
    expect([11, 12, 18, 19].map(goal => BAND_GOALS[load(8, goal).goal]?.text)).toEqual(['Get 4 stars at the music club', 'Find 5 genres', 'Finish 5 albums', 'Get 4 stars at the concert hall']);
  });
  it('hands skill and quality to the one musician who stays, and adds whoever is missing', () => {
    const who = (id: string, skill: number, product: string, grade: number, stage: boolean) => ({ id, skill, practice: 1, product, grade, stage }), shop = structuredClone(V6.depts[0]!);
    const old = { ...structuredClone(V6), depts: ['strings', 'percussion', 'brass'].map(id => ({ ...structuredClone(shop), id, order: null })), band: { ...structuredClone(V6.band), poster: null, spots: 3, members: [who('dot', 2, 'drums', 1, false), who('bex', 4, 'electric', 2, true), who('harold', 4, 'ukulele', 3, true)] } };
    const s = parseSave(old)!; expect(s.cash).toBe(742); expect(s.band!.members).toEqual([who('dot', 4, 'electric', 2, true), who('moe', 4, 'bongos', 3, true), { id: 'gus', skill: 2, practice: 0, product: 'tuba', grade: 0, stage: false }]);
  });
  it('lets the songs of older versions start as new, and counts the hits among them', () => {
    const songs = [{ name: 'Crumbs', stars: 5 }, { name: 'One Glove', stars: 5 }, { name: 'Lukewarm', stars: 3 }], b = parseSave({ ...structuredClone(V15), band: { ...structuredClone(V15.band), songs } })!.band!; expect(b.songs).toEqual(songs.slice(0, 2).map(x => ({ ...x, plays: 0 })).reverse()); expect(b.stats.hits).toBe(2);
    // there are two slots, and nobody could see the third song. It is the first one on an album
    expect(b.kept).toEqual([songs[2]]); expect(parseSave({ ...structuredClone(V16), band: { ...structuredClone(V16.band), slots: 1 } })!.band!.songs).toHaveLength(1);
  });
  it('repairs broken songs and albums', () => {
    const load = (change: object) => parseSave({ ...structuredClone(V16), band: { ...structuredClone(V16.band), ...change } })!.band!;
    expect(load({ songs: [{ name: 'a', stars: 9, plays: -2 }, { name: 5 }, null, { name: 'b', stars: 2, plays: 'x' }] }).songs).toEqual([{ name: 'b', stars: 2, plays: 0 }, { name: 'a', stars: 5, plays: 0 }]);
    expect(load({ kept: [{ name: 'a' }, 7, { stars: 3 }] }).kept).toEqual([{ name: 'a', stars: 1 }]); expect(load({ kept: 'x' }).kept).toEqual([]); expect(load({ show: { ...V16.band.show, songs: ['a', 5] } }).show!.songs).toEqual(['a']); expect(load({ show: { ...V16.band.show, songs: 5 } }).show!.songs).toEqual([]);
  });
  it('repairs broken tours and postcards', () => {
    const load = (change: object) => parseSave({ ...structuredClone(V17), band: { ...structuredClone(V17.band), ...change } })!.band!;
    expect(load({ tour: { ...V17.band.tour, route: 'moon' } }).tour).toBeNull(); expect(load({ tour: { route: 'lake' } }).tour).toMatchObject({ route: 'lake', cash: 0, fame: 0, songs: [], mailed: false }); expect(load({ tour: 'x' }).tour).toBeNull();
    // never a show and a tour, and only post that has been sent
    const both = load({ show: V16.band.show }); expect([!!both.show, both.tour]).toEqual([true, null]);
    expect(load({ cards: { lake: 99, coast: 'x', moon: 3 }, mail: [{ route: 'lake', card: 5 }, { route: 'lake', card: 5 }, { route: 'lake', card: 6 }, { route: 'coast', card: 0 }, { route: 'toString', card: 0 }, null] })).toMatchObject({ cards: { lake: 6, coast: 0, long: 0 }, mail: [{ route: 'lake', card: 5 }] });
    expect(load({ cards: null, mail: 7 })).toMatchObject({ cards: { lake: 0, coast: 0, long: 0 }, mail: [] }); expect([99, -1, 'x'].map(level => parseSave({ ...structuredClone(V17), level })!.level)).toEqual([fameLevel(V17.fame), 1, 1]);
  });
  it('survives being stored and read back', () => { const s = played(); expect(parseSave(JSON.parse(JSON.stringify(s)))).toEqual(s); });
  it('moves between devices as a code, even with line breaks', () => { const s = played(), c = toCode(s); expect(fromCode(c)).toEqual(s); expect(fromCode(' ' + c.replace(/(.{40})/g, '$1\n'))).toEqual(s); });
  it('moves a band with any name as a code', () => { const s = parseSave(structuredClone(V4))!; expect(fromCode(toCode(s))).toEqual(s); });
  it('repairs a broken band', () => {
    const load = (change: object) => parseSave({ ...structuredClone(V4), band: { ...structuredClone(V4.band), ...change } })!.band!, everyone = CAST.map(m => ({ id: m.id, stage: true }));
    const full = load({ members: [...everyone, { id: 'dot' }, { id: 'constructor' }, null], spots: 99 }); expect(full.members.map(m => m.id)).toEqual(CAST.map(m => m.id)); expect(full.members.filter(m => m.stage)).toHaveLength(6);
    expect(load({ members: [{ id: 'dot', skill: 99, product: 'kazoo', grade: -1 }] }).members).toEqual([{ id: 'dot', skill: 5, practice: 0, product: 'ukulele', grade: 0, stage: true }]);
    expect(load({ name: '<b>' + 'x'.repeat(50) }).name).toHaveLength(24); expect(load({ name: null }).name).toBe('The Band');
    expect(load({ show: { venue: 'moon' }, rush: { products: ['kazoo'], left: 5 }, songs: 3, writing: { left: NaN } })).toMatchObject({ show: null, rush: null, songs: [], writing: { total: 1, left: 0 } });
    const gear = (gear: unknown) => parseSave({ ...structuredClone(V10), band: { ...structuredClone(V10.band), gear } })!.band!.gear;
    expect(gear({ bus: 99, amps: -1, posters: 'x', kazoo: 3 })).toEqual({ bus: 5, amps: 0, posters: 0, ...UNWRITTEN }); expect(gear(null)).toEqual(NONE);
    const now = (gear: unknown) => parseSave({ ...structuredClone(V20), band: { ...structuredClone(V20.band), gear } })!.band!.gear; expect(now({ rhymes: 99, tape: 3 })).toEqual({ ...NONE, rhymes: 5, tape: 2 }); expect(now({ rhymes: -1, tape: 1.5 })).toEqual({ ...NONE, tape: 1 }); expect(now({ rhymes: 'x' })).toEqual(NONE);
    expect(parseSave({ ...structuredClone(V11), kiosk: { snacks: 2.5, benches: 99, lamps: 5 } })!.kiosk).toEqual({ snacks: 2, benches: 5, lamps: 4 }); expect(parseSave({ ...structuredClone(V11), kiosk: 7 })!.kiosk).toEqual(SHUT);
    const genres = (genres: unknown) => parseSave({ ...structuredClone(V13), band: { ...structuredClone(V13.band), genres } })!.band!.genres; expect([genres(['swamp', 'jazz', 'swamp', 7]), genres('swamp'), genres(undefined)]).toEqual([['swamp'], [], []]);
    for (const band of [5, 'x', {}, { members: [{ id: 'nobody' }] }]) expect(parseSave({ ...V4, band })!.band).toBeNull();
  });
  it('never lets two deliveries go to one shelf, or more than there are vans', () => {
    const o = (shelf: number) => ({ shelf, units: 5, total: 20, left: 3 }), load = (vans: number, ...orders: unknown[]) => { const s = parseSave({ ...structuredClone(V9), depts: [{ ...structuredClone(V9.depts[0]!), vans, orders }] })!; return [s.depts[0]!.vans, ...s.depts[0]!.orders.map(o => o.shelf)]; };
    expect([load(2, o(1), o(1), null, o(9), o(0), o(2)), load(1, o(2), o(0)), load(9), load(0, 'x')]).toEqual([[2, 1, 0], [1, 2], [2], [1]]);
  });
  it('keeps a signature only where there can be one', () => {
    const s = parseSave({ ...structuredClone(V12), depts: [{ ...structuredClone(V12.depts[0]!), shelves: V12.depts[0]!.shelves.map(x => ({ ...x, grade: 4 })) }], band: { ...structuredClone(V12.band), members: [{ id: 'dot', product: 'ukulele', grade: 4 }, { id: 'moe', product: 'drums', grade: 4 }] } })!;
    expect([s.depts[0]!.shelves.map(x => x.grade), s.band!.members.map(m => m.grade)]).toEqual([[4, 3, 3], [4, 3]]); expect(parseSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('leaves an empty place for a note it cannot read', () => {
    const load = (board: unknown) => parseSave({ ...structuredClone(V15), board })!.board, notes = (...notes: unknown[]) => load({ ...V15.board, notes }).notes;
    expect(notes({ kind: 'sell', of: 'kazoo', have: 1 }, { kind: 'juggle', of: '', have: 0 }, { kind: 'constructor', of: '' })).toEqual(BOARD.notes);
    expect(notes({ kind: 'sell', of: 'ukulele', have: 9999 }, { left: 1e9, was: 5 }, null)).toEqual([{ kind: 'sell', of: 'ukulele', have: 30 }, { left: 10800, was: null }, { left: 0, was: null }]);
    expect(load({ request: { of: 'moon' }, caller: 'toString', next: -5, met: ['train', 'train', 'x'] })).toEqual({ ...BOARD, next: 0, met: ['train'] }); for (const bad of [null, 5, 'x', []]) expect(load(bad).notes).toEqual(BOARD.notes);
  });
  it('knows a save from a newer version, which must be left alone', () => {
    const s = played(), more = { ...s, depts: [...DEPARTMENTS.map(d => ({ id: d.id, shelves: [] })), { id: 'kazoo', shelves: [] }] };
    expect([{ ...s, v: SAVE_VERSION + 1 }, { v: SAVE_VERSION + 1 }, more].map(isNewer)).toEqual([true, true, true]);
    expect([s, V1, null, 5, 'x', {}, { v: 'x' }, { ...more, depts: more.depts.toReversed() }].map(isNewer)).toEqual(Array(8).fill(false));
    expect(fromCode(toCode({ ...s, v: SAVE_VERSION + 1 }))).toBe('newer');
  });
  it('has a new version whenever a save can hold something new', () => {
    // changed one of these? Raise SAVE_VERSION as well, or an old copy of the game throws away what it does not know
    expect([SAVE_VERSION, DEPARTMENTS.length, DEPARTMENTS.flatMap(d => d.products).length, CAST.length, VENUES.length, GENRES.length, GEAR.length, KIOSK.length, FINDS.length, TABLES.length, Object.keys(KINDS).length, Object.keys(REQUESTS).length, ROUTES.length, ALL_CARDS, Object.keys(TIPS).length, Object.keys(BOXES).length]).toEqual([25, 8, 24, 8, 11, 14, 5, 3, 24, 3, 11, 8, 3, 18, 15, 22]);
  });
  it('refuses codes that are cut short, changed or not ours', () => { const c = toCode(played()); for (const bad of [c.slice(0, -5), c.replace(/.$/, 'x'), '', 'hello', 'MUSICSHOP.1.abc']) expect(fromCode(bad)).toBeNull(); });
  it('refuses data it cannot understand', () => { for (const bad of [null, 5, {}, [], { v: 99, depts: [{}] }, { ...V1, depts: [] }, { ...V1, depts: [{ id: 'kazoo', shelves: [] }] }]) expect(parseSave(bad)).toBeNull(); });
  it('repairs broken numbers instead of losing the save', () => { const s = parseSave({ ...structuredClone(V1), cash: NaN, fame: -5 })!; expect([s.cash, s.fame, s.depts[0]!.shelves[0]!.stock]).toEqual([0, 0, 4]); });
});
