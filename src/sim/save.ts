import { NEXT_REQUEST, REFILL, REQUESTS } from '../content/asks.ts';
import { HIT, MAX_SKILL, MAX_SLOTS, MAX_SPOTS, MEMBERS, FIRST_SPOTS, isFavorite } from '../content/band.ts';
import { KINDS, OFFER, SPARES, TOP, type Cell } from '../content/boxes.ts';
import { TOLD } from '../content/cat.ts';
import { DEPARTMENTS, PRODUCTS } from '../content/departments.ts';
import { GEAR, KIOSK, type Extra } from '../content/extras.ts';
import { FIND, FOUND, TABLES } from '../content/finds.ts';
import { GENRE } from '../content/genres.ts';
import { ROUTE, ROUTES } from '../content/tours.ts';
import { RUSH_SECONDS, VENUES } from '../content/venues.ts';
import { BOOST_SECONDS } from '../content/visitors.ts';
import { MAX_GRADE, SIGNED } from '../content/grades.ts';
import { MAX_TRAINING } from '../content/staff.ts';
import { MAX_UPGRADE, MAX_VANS } from '../content/upgrades.ts';
import { askOf, newBoard } from './board.ts';
import { canPlay, cleanName } from './band.ts';
import { welcome } from './roster.ts';
import { newCheck, placesIn } from './soundcheck.ts';
import { fameLevel, newGame, SAVE_VERSION, type BandMember, type BandState, type BoardState, type CheckState, type FindsState, type Note, type State } from './state.ts';

// Rules for changing the save format: raise SAVE_VERSION and add a step here that turns
// version n into n + 1. Never edit an old step. tests/save.test.ts keeps a save of every version.
// Raise it as well when a save can hold something new, such as another shop or venue, even if the step has nothing to do:
// the number is how an old copy of the game knows to leave a save alone.
const MIGRATIONS: Record<number, (old: any) => any> = {
  // 2: products have a quality grade, and the first quality goal was added in seventh place
  1: old => ({ ...old, v: 2, depts: old.depts.map((d: any) => ({ ...d, shelves: d?.shelves?.map?.((sh: any) => ({ ...sh, grade: 0 })) })), goal: { ...old.goal, index: old.goal?.index >= 6 ? old.goal.index + 1 : old.goal?.index } }),
  // 3: the critic's boost, and a visitor goal in fourteenth place
  2: old => ({ ...old, v: 3, boost: 0, goal: { ...old.goal, index: old.goal?.index >= 13 ? old.goal.index + 1 : old.goal?.index } }),
  // 4: the band
  3: old => ({ ...old, v: 4, band: null }),
  // 5: repairs are counted for each shop. Until now only Strings did any
  4: old => ({ ...old, v: 5, depts: old.depts.map((d: any, i: number) => ({ ...d, fixed: i ? 0 : old.stats?.tuned })) }),
  // 6: the sofa has room for everybody, so nobody leaves any more. Anyone who did may answer a poster again
  5: old => { if (!old.band) return { ...old, v: 6 }; const { gone: _, ...band } = old.band; return { ...old, v: 6, band }; },
  // 7: one musician for each shop. Everyone hands what they learned, and the quality of their instrument, to whoever stays.
  // Posters are gone, so one still up is paid back. parseSave adds anyone who is missing
  6: old => {
    if (!old.band) return { ...old, v: 7 };
    const { poster, posters, ...band } = old.band, members = Object.entries(HEIRS).flatMap(([id, before]) => {
      const all = list(band.members).filter((m: any) => m?.id == id || before.includes(m?.id)); if (!all.length) return [];
      const best = all.reduce((a, b) => num(b.skill) > num(a.skill) ? b : a);
      return [{ ...best, id, grade: Math.max(...all.map(m => num(m.grade))), stage: all.some(m => m.stage) }];
    });
    return { ...old, v: 7, cash: num(old.cash) + (poster ? Math.min(16000, 1000 * 4 ** (num(posters, 1) - 1)) : 0), band: { ...band, members } };
  },
  // 8: staff, with a goal to wake them in twenty-seventh place and another in sixtieth
  7: old => ({ ...old, v: 8, depts: old.depts.map((d: any) => ({ ...d, staff: null })), goal: later(later(old.goal, 26), 59) }),
  // 9: a list of orders, for the shops with a second van, and a goal to buy one in thirty-first place
  8: old => ({ ...old, v: 9, depts: old.depts.map((d: any) => { const { order, ...rest } = d ?? {}; return { ...rest, orders: order ? [order] : [], vans: 1 }; }), goal: later(old.goal, 30) }),
  // 10: gear for the garage, and a goal to buy some in the eighth place of the band's list
  9: old => ({ ...old, v: 10, band: old.band && { ...old.band, gear: {}, goal: old.band.goal >= 7 ? old.band.goal + 1 : old.band.goal } }),
  // 11: the kiosk, and a goal to buy something there in twenty-first place
  10: old => ({ ...old, v: 11, kiosk: {}, goal: later(old.goal, 20) }),
  // 12: signed instruments, and a goal to get one in forty-third place
  11: old => ({ ...old, v: 12, goal: later(old.goal, 42) }),
  // 13: genres, with a goal for the band to find one in sixth place, five in thirteenth, and all of them at the end
  12: old => ({ ...old, v: 13, band: old.band && { ...old.band, genres: [], goal: [5, 12].reduce((n, at) => n >= at ? n + 1 : n, old.band.goal) } }),
  // 14: rare finds
  13: old => ({ ...old, v: 14, finds: { owned: [], windows: [], market: null, paid: false, goal: 0 } }),
  // 15: the goals page
  14: old => ({ ...old, v: 15, board: null }),
  // 16: songs wear out, and old ones go on albums. The ones there are start as new. The band used to remember five, however long the setlist was, and those behind it are the first on an album
  15: old => {
    if (!old.band) return { ...old, v: 16 };
    const all = songs(old.band.songs).sort((a, b) => b.stars - a.stars), slots = whole(old.band.slots, 1, MAX_SLOTS);
    return { ...old, v: 16, band: { ...old.band, songs: all.slice(0, slots), kept: all.slice(slots), stats: { ...old.band.stats, hits: all.filter(x => x.stars >= HIT).length } } };
  },
  // 17: three more venues, tours and postcards, with a goal to go on one in thirteenth place of the band's list. Fame levels go on, so somebody may be many further than they were told
  16: old => ({ ...old, v: 17, level: Math.min(TOP_LEVEL, fameLevel(num(old.fame))), band: old.band && { ...old.band, tour: null, cards: {}, mail: [], goal: old.band.goal >= 12 ? old.band.goal + 1 : old.band.goal, stats: { ...old.band.stats, tours: 0, finale: 0 } } }),
  // 18: Percussion and the bongos come before helping customers and welcoming a visitor. Whoever was in between goes to the first of them they have not done, and may be paid for a small one again
  17: old => ({ ...old, v: 18, goal: { ...old.goal, index: ({ 13: 12, 14: 12, 15: 13, 16: 15 } as Record<number, number>)[old.goal?.index] ?? old.goal?.index } }),
  // 19: the rhyme book and the tape recorder
  18: old => ({ ...old, v: 19, band: old.band && { ...old.band, gear: { ...old.band.gear, rhymes: 0, tape: 0 } } }),
  // 20: the setlist is a queue, in the order the songs were written. It used to be best first, so the order is a guess: the one with the most shows is the oldest, and of two with as many the one that was further down
  19: old => ({ ...old, v: 20, band: old.band && { ...old.band, songs: named(old.band.songs).reverse().sort((a, b) => whole(b.plays) - whole(a.plays)) } }),
  // 21: the cat, who does not explain what somebody has seen already. And two goals for the band: a stage spot in eighth place, and the first album in tenth, no longer in nineteenth.
  // Whoever was at that one goes on to the next, and gets what it used to pay if it was done
  20: old => {
    const b = old.band, paid = b?.goal == 18 && list(b.kept).length >= 5;
    return { ...old, v: 21, cash: num(old.cash) + (paid ? 150000 : 0), fame: num(old.fame) + (paid ? 10000 : 0), tips: heard(old), band: b && { ...b, goal: b.goal >= 19 ? b.goal + 1 : b.goal >= 8 ? b.goal + 2 : b.goal >= 7 ? b.goal + 1 : b.goal } };
  },
  // 22: the cat explains the first find, but not to somebody who has already done something with one
  21: old => ({ ...old, v: 22, tips: list(old.finds?.owned).length && (list(old.finds.windows).length || list(old.band?.members).some(m => m?.grade == FOUND)) ? [...list(old.tips), 'find'] : old.tips }),
  // 23: the cat explains who finishes a song and what a sales rush is. Nothing did before, so everybody hears it
  22: old => ({ ...old, v: 23 }),
  // 24: the sound check. Nobody has spent a pass, so there is one for every Fame Level so far, and an amp that added Sound now opens a place
  23: old => ({ ...old, v: 24, band: old.band && { ...old.band, check: null } }),
  // 25: the cat explains why somebody cannot have an instrument. Nothing did before, so everybody hears it
  24: old => ({ ...old, v: 25 }),
};
/** What a player of version 20 has found out without the cat. */
function heard(old: any): string[] {
  const b = old.band, { shows, songs } = b?.stats ?? {}, all: Record<string, boolean> = { opening: true, stars: shows > 0, jam: songs > 0, album: list(b?.kept).length > 0, tired: shows >= 6, sofa: b?.spots > 2, dig: list(old.finds?.owned).length > 0, board: !!b && old.depts.length > 2 };
  return Object.keys(all).filter(id => all[id]);
}
/** The last level there was before version 17. */
const TOP_LEVEL = 26;
/** Keeps a player on the same goal when a new one goes in at this place in the list. */
const later = (goal: any, at: number) => ({ ...goal, index: goal?.index >= at ? goal.index + 1 : goal?.index });
/** Who took over from whom in version 7. */
const HEIRS: Record<string, string[]> = {
  dot: ['theo', 'bex', 'vic'], moe: ['harold', 'nan', 'olive'], gus: ['juno', 'bea'], wim: ['pip', 'opal'], cosima: ['olaf', 'tilly'], vee: ['tick', 'mags'], fergus: ['hettie', 'clem'], seraphina: ['florian', 'barnaby'],
};

const num = (v: unknown, lo = 0, hi = 1e300) => typeof v == 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;

const whole = (v: unknown, lo = 0, hi = 1e300) => Math.floor(num(v, lo, hi));
const timer = (t: any) => { const total = num(t.total, 1); return { total, left: num(t.left, 0, total) }; };
const list = (v: unknown): any[] => Array.isArray(v) ? v : [];
const unique = (v: unknown, known: object): string[] => [...new Set(list(v).filter(x => typeof x == 'string' && Object.hasOwn(known, x)))];

const named = (v: unknown) => list(v).filter(x => typeof x?.name == 'string'), songs = (v: unknown) => named(v).map(x => ({ name: x.name as string, stars: whole(x.stars, 1, 5) }));
const best = (product: string) => isFavorite(product) ? SIGNED : MAX_GRADE;
const levels = <Id extends string>(all: Extra<Id>[], v: any) => Object.fromEntries(all.map(x => [x.id, whole(v?.[x.id], 0, x.levels)])) as Record<Id, number>;

/** Boxes only where there is a place for them, and nothing on offer twice. */
function parseCheck(c: any, open: (row: number) => number): CheckState {
  const base = newCheck(), box = (x: any): Cell => typeof x?.k == 'string' && Object.hasOwn(KINDS, x.k) ? { k: x.k, level: whole(x.level, 1, TOP) } : null, offer = unique(c?.offer, KINDS);
  return { cells: base.cells.map((r, i) => r.map((_, j) => j < open(i) ? box(c?.cells?.[i]?.[j]) : null)), spare: list(c?.spare).flatMap(x => box(x) ?? []).slice(0, SPARES), drawn: whole(c?.drawn), traded: whole(c?.traded), offer: offer.length == OFFER ? offer : null };
}

/** Every field is checked, and the stage is never too full. Null if nobody in it is known. */
function parseBand(b: any, finds: FindsState): BandState | null {
  if (!b || typeof b != 'object') return null;
  const spots = whole(b.spots, FIRST_SPOTS, MAX_SPOTS), members: BandMember[] = [];
  for (const m of list(b.members)) {
    if (typeof m?.id != 'string' || !Object.hasOwn(MEMBERS, m.id) || members.some(x => x.id == m.id)) continue;
    const def = MEMBERS[m.id]!, product = canPlay(m.id, m.product) ? m.product : def.plays, on = !!m.stage && members.filter(x => x.stage).length < spots;
    const has = (x: any) => { const product = canPlay(m.id, x?.product) ? x.product : def.plays; return { product, grade: whole(x?.grade, 0, best(product)) }; }, playsFind = m.grade == FOUND && product == m.product && finds.owned.includes(product);
    members.push({ id: m.id, skill: whole(m.skill, def.skill, MAX_SKILL), practice: num(m.practice), ...(playsFind ? { product, grade: FOUND, spare: has(m.spare) } : has(m.grade == FOUND ? m.spare : m)), stage: on });
  }
  if (!members.length) return null;
  if (!members.some(m => m.stage)) members[0]!.stage = true;
  const gear = levels(GEAR, b.gear), rush = unique(b.rush?.products, PRODUCTS), venue = VENUES.find(v => v.id == b.show?.venue), route = venue ? undefined : ROUTES.find(r => r.id == b.tour?.route), names = (v: unknown) => list(v).filter(x => typeof x == 'string');
  const cards = Object.fromEntries(ROUTES.map(r => [r.id, whole(b.cards?.[r.id], 0, r.cards.length)])), mail = list(b.mail).filter((x, i, all) => typeof x?.route == 'string' && Object.hasOwn(ROUTE, x.route) && Number.isInteger(x.card) && x.card >= 0 && x.card < cards[x.route]! && all.findIndex(y => y?.route == x.route && y.card == x.card) == i).map(({ route, card }) => ({ route: route as string, card: card as number }));
  return {
    name: cleanName(String(b.name ?? '')) || 'The Band', members,
    spots, slots: whole(b.slots, 1, MAX_SLOTS), venues: whole(b.venues, 1, VENUES.length),
    songs: songs(b.songs).map((x, i) => ({ ...x, plays: whole(named(b.songs)[i].plays) })).slice(-whole(b.slots, 1, MAX_SLOTS)), kept: songs(b.kept),
    show: venue ? { ...timer(b.show), venue: venue.id, stars: whole(b.show.stars, 1, 5), songs: names(b.show.songs) } : null,
    tour: route ? { ...timer(b.tour), route: route.id, cash: num(b.tour.cash), fame: num(b.tour.fame), songs: names(b.tour.songs), mailed: b.tour.mailed === true } : null,
    cards, mail,
    writing: b.writing ? timer(b.writing) : null,
    genres: unique(b.genres, GENRE), gear, check: parseCheck(b.check, row => placesIn({ spots, gear }, row)),
    rush: rush.length && num(b.rush.left) > 0 ? { products: rush, left: num(b.rush.left, 0, RUSH_SECONDS * 2) } : null,
    goal: whole(b.goal), stats: { shows: whole(b.stats?.shows), songs: whole(b.stats?.songs), gifts: whole(b.stats?.gifts), hits: whole(b.stats?.hits), tours: whole(b.stats?.tours), finale: whole(b.stats?.finale) },
  };
}

/** Only finds that are owned can be anywhere, and there is one window for each shop. */
function parseFinds(f: any): FindsState {
  const market = TABLES.find(t => t.id == f?.market)?.id ?? null, owned = unique(f?.owned, FIND), shop = (p: string) => DEPARTMENTS.findIndex(d => d.products.some(x => x.id == p));
  return { owned, windows: unique(f?.windows, FIND).filter((p, i, all) => owned.includes(p) && all.findIndex(q => shop(q) == shop(p)) == i), market, paid: !!market && f.paid === true, goal: whole(f?.goal) };
}

/** Notes this version cannot read leave an empty place. */
function parseBoard(b: any): BoardState {
  const base = newBoard(), kind = (k: unknown) => typeof k == 'string' ? k : null;
  const note = (n: any, request: boolean): Note | null => { const it = { kind: request ? null : kind(n?.kind), of: String(n?.of ?? ''), have: whole(n?.have) }, ask = !request && it.kind == null ? null : askOf(it); return ask && { ...it, have: Math.min(ask.need, it.have) }; };
  if (!b || typeof b != 'object') return base;
  return { notes: base.notes.map((empty, i) => note(b.notes?.[i], false) ?? (b.notes?.[i] ? { left: num(b.notes[i].left, 0, REFILL), was: kind(b.notes[i].was) } : empty)), request: note(b.request, true), caller: unique([b.caller], REQUESTS)[0] ?? null, next: num(b.next, 0, NEXT_REQUEST), met: unique(b.met, REQUESTS) };
}

/** Made by a newer version of the game than this one, so it must never be written over. More shops than there are here count too: some were once added without raising the version. */
export function isNewer(raw: unknown): boolean {
  const d = raw as any; if (!d || typeof d != 'object') return false;
  return (typeof d.v == 'number' && d.v > SAVE_VERSION) || (Array.isArray(d.depts) && d.depts.length > DEPARTMENTS.length && DEPARTMENTS.every((x, i) => d.depts[i]?.id == x.id));
}

/** Turns saved data into a usable state, or null if it is not one of ours. Missing fields get defaults. */
export function parseSave(raw: unknown): State | null {
  let d = raw as any;
  if (!d || typeof d != 'object' || !Number.isInteger(d.v) || d.v < 1 || d.v > SAVE_VERSION || !Array.isArray(d.depts) || !d.depts.length) return null;
  while (d.v < SAVE_VERSION) { const up = MIGRATIONS[d.v]; if (!up) return null; d = up(d); }
  const base = newGame(num(d.seen)), stats = (x: any) => Object.fromEntries(Object.keys(base.stats).map(k => [k, num(x?.[k])])) as unknown as State['stats'];
  // departments are kept in street order, so entry i must be department i
  if (d.depts.length > DEPARTMENTS.length || d.depts.some((x: any, i: number) => x?.id != DEPARTMENTS[i]!.id || !Array.isArray(x.shelves))) return null;
  const finds = parseFinds(d.finds), band = parseBand(d.band, finds);
  // in two places at once: whoever plays it keeps it
  finds.windows = finds.windows.filter(p => !band?.members.some(m => m.grade == FOUND && m.product == p));
  const s: State = {
    v: SAVE_VERSION, cash: num(d.cash), fame: num(d.fame), level: whole(d.level, 1, fameLevel(num(d.fame))), seen: num(d.seen), stats: stats(d.stats), boost: num(d.boost, 0, BOOST_SECONDS), band, kiosk: levels(KIOSK, d.kiosk), finds, board: parseBoard(d.board), tips: unique(d.tips, TOLD), goal: { index: Math.floor(num(d.goal?.index)), base: stats(d.goal?.base) },
    depts: d.depts.map((x: any, i: number) => {
      const products = DEPARTMENTS[i]!.products, vans = whole(x.vans, 1, MAX_VANS), going = list(x.orders).filter((o, n, all) => Number.isInteger(o?.shelf) && products[o.shelf] && all.findIndex(a => a?.shelf == o.shelf) == n).slice(0, vans);
      return {
        id: x.id, fixed: whole(x.fixed), staff: x.staff == null ? null : whole(x.staff, 0, MAX_TRAINING), upgrades: { van: Math.floor(num(x.upgrades?.van, 0, MAX_UPGRADE)), shelves: Math.floor(num(x.upgrades?.shelves, 0, MAX_UPGRADE)), window: Math.floor(num(x.upgrades?.window, 0, MAX_UPGRADE)) },
        shelves: products.map((p, j) => ({ open: p.unlock == 0 || !!x.shelves[j]?.open, stock: Math.floor(num(x.shelves[j]?.stock)), crate: Math.floor(num(x.shelves[j]?.crate)), progress: num(x.shelves[j]?.progress, -1, 1), grade: whole(x.shelves[j]?.grade, 0, best(p.id)) })),
        vans, orders: going.map(o => ({ shelf: o.shelf, units: whole(o.units, 1), ...timer(o) })),
      };
    }),
  };
  welcome(s);
  return s;
}

const sum = (t: string) => { let h = 5381; for (const c of t) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); };

/** A save as text to move between devices. btoa only takes plain letters, so anything else in the band's name is escaped. The checksum catches codes that were cut short. */
export function toCode(s: State): string { const body = btoa(JSON.stringify(s).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))); return `MUSICSHOP.${sum(body)}.${body}`; }

/** 'newer' when only a newer version of the game can read it. */
export function fromCode(code: string): State | 'newer' | null {
  const [tag, check, body] = code.replace(/\s+/g, '').split('.');
  if (tag != 'MUSICSHOP' || !body || sum(body) != check) return null;
  try { const raw = JSON.parse(atob(body)); return isNewer(raw) ? 'newer' : parseSave(raw); } catch { return null; }
}
