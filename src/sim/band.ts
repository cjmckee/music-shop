import {
  BIG_CROWD, CHARM_FAME, FIRST_SONG, FIRST_SPOTS, FOUNDERS, HIT, MAX_SKILL, MAX_WEAR, MEMBERS, NAME_LENGTH, PRACTICE, PRACTICE_SECONDS, SCORES, SLOTS_FOR_SALE, SONG_ODDS, SONG_SECONDS, SONG_SOUND, SONGS, SPOTS_FOR_SALE, WEAR_SHOWS, WRONG_TAP,
} from '../content/band.ts';
import { ALBUM_FAME, ALBUM_SONGS, ALBUMS, LEFTOVERS } from '../content/albums.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { BUS_TIME, GEAR, GEAR_GROWTH, NO_GEAR, POSTER_FAME, RHYME_CHANCE, type GearId } from '../content/extras.ts';
import { BAND_LEVEL } from '../content/fame.ts';
import { FIND, FOUND, RARITY, type Table } from '../content/finds.ts';
import { GENRE, GENRES, genrePay, type Genre } from '../content/genres.ts';
import { NOISE_GOAL } from '../content/goals.ts';
import { ROUTES, type Route } from '../content/tours.ts';
import { FIRST_SHOW, OPENS_NEXT, RUSH_SECONDS, RUSH_STARS, STAR_BONUS, VENUES, type Venue } from '../content/venues.ts';
import { pay } from './actions.ts';
import { tell } from './board.ts';
import { flyer, inTown } from './finds.ts';
import { extraCost } from './rules.ts';
import { arrive, welcome } from './roster.ts';
import { heardCells, newCheck, work } from './soundcheck.ts';
import { fameLevel, type BandMember, type BandState, type Song, type State } from './state.ts';

// The band. Like the shop's actions, everything here returns whether it happened and changes nothing when it did not.
// Nothing about the lineup can change between sending the band off and collecting the show.

/** Someone is making noise in the garage. */
export const bandWaiting = (s: State) => !s.band && s.depts.length > 1 && fameLevel(s.fame) >= BAND_LEVEL;
/** Shown as plain text everywhere. Counts whole characters, so an emoji is never cut in half. */
export const cleanName = (name: string) => [...name.replace(/\s+/g, ' ').trim()].slice(0, NAME_LENGTH).join('').trim();

export function formBand(s: State, typed: string): boolean {
  const name = cleanName(typed);
  if (!bandWaiting(s) || !name) return false;
  s.band = {
    name, members: FOUNDERS.map(id => arrive(id, true)), spots: FIRST_SPOTS, slots: 1, venues: 1, songs: [{ name: FIRST_SONG, stars: 1, plays: 0 }], kept: [], genres: [],
    show: null, writing: null, tour: null, cards: noCards(), mail: [], gear: { ...NO_GEAR }, check: newCheck(), rush: null, goal: 0, stats: { shows: 0, songs: 0, gifts: 0, hits: 0, tours: 0, finale: 0 },
  };
  welcome(s); s.cash += NOISE_GOAL.cash; s.fame += NOISE_GOAL.fame;
  return true;
}

/** At a show or on a tour, until somebody unloads the van. */
export const isAway = (b: BandState) => !!b.show || !!b.tour;
export const noCards = () => Object.fromEntries(ROUTES.map(r => [r.id, 0]));

// ---- Sound, stars and rewards ----

export const onStage = (b: BandState) => b.members.filter(m => m.stage);
export const onSofa = (b: BandState) => b.members.filter(m => !m.stage);
/** Stars a song has left. The last one never goes. */
export const starsNow = (x: Song) => Math.max(1, x.stars - Math.min(MAX_WEAR, Math.floor(x.plays / WEAR_SHOWS)));
/** The shop someone belongs to, which sells everything they can play. */
const shopOf = (id: string) => DEPARTMENTS.findIndex(d => d.products.some(p => p.id == MEMBERS[id]!.plays));
export const canPlay = (id: string, product: string) => DEPARTMENTS[shopOf(id)]!.products.some(p => p.id == product);

/** What one person brings, before the setlist, quirks and boxes. A find counts by how rare it is. */
export const memberSound = (m: BandMember) => m.skill + (m.grade == FOUND ? RARITY[FIND[m.product]!.rarity].sound : m.grade) + (m.product == MEMBERS[m.id]!.plays ? 1 : 0);

/** All the stars in the setlist. */
export const setlistStars = (b: BandState) => b.songs.reduce((n, x) => n + starsNow(x), 0);

/** The sound check with everybody who is on stage. Each of them starts their row with what they bring, and the setlist makes that more. The boxes and the genre's boost come on top. */
export function soundcheck(b: BandState, crowd = 0) {
  const on = onStage(b), each = on.reduce((n, m) => n + (MEMBERS[m.id]!.quirk.each ?? 0), 0), louder = 100 + SONG_SOUND * setlistStars(b), now = playing(b), genre = now?.plays ?? [];
  // rounded down on the way, from the sum so far, so that together they are exactly the whole band rounded down
  let sum = 0, told = 0;
  const people = on.map(m => {
    const { charm, quirk } = MEMBERS[m.id]!, shop = DEPARTMENTS[shopOf(m.id)]!; sum += memberSound(m) + each + (crowd > BIG_CROWD ? quirk.crowd ?? 0 : 0);
    const start = Math.floor(sum * louder / 100) - told; told += start;
    return { m, start, shop: shop.id, cheap: shop.products[0]!.id == m.product, dear: shop.products.at(-1)!.id == m.product, charm, genre: genre.includes(m.product) };
  }), cells = heardCells(b, people.length);
  return { people, cells, ...work(people, cells, now?.boost) };
}
export const sound = (b: BandState, crowd = 0) => soundcheck(b, crowd).total;

export const starsAt = (b: BandState, v: Venue) => { const n = sound(b, v.crowd); return v.sound.filter(need => n >= need).length; };

/** The genre of whoever is on stage. Only the biggest counts, and of two that are as big, one that is still to be found. */
export function playing(b: BandState): Genre | null {
  const on = onStage(b).map(m => m.product), rank = (g: Genre) => g.plays.length * 2 + (b.genres.includes(g.id) ? 0 : 1);
  return GENRES.filter(g => g.plays.every(p => on.includes(p))).sort((x, y) => rank(y) - rank(x))[0] ?? null;
}

/** What a show with this many stars pays, with the genre, and the charm and quirks of whoever is on stage. */
export function reward(b: BandState, v: Venue, stars: number): { cash: number; fame: number } {
  const on = onStage(b).map(m => MEMBERS[m.id]!), g = playing(b), k = (1 + STAR_BONUS * (stars - 1)) * (1 + (g ? genrePay(g) : 0)), add = (f: (m: typeof on[number]) => number) => on.reduce((n, m) => n + f(m), 0);
  return { cash: Math.round(v.cash * k * (1 + add(m => m.quirk.cash ?? 0))), fame: Math.round(v.fame * k * (1 + add(m => m.charm * CHARM_FAME + (m.quirk.fame ?? 0))) * (1 + POSTER_FAME * b.gear.posters) * (1 + albumFame(b))) };
}

// ---- Shows ----

export const showTime = (b: BandState, v: Venue) => b.stats.shows ? Math.round(v.time * (1 - BUS_TIME * b.gear.bus) * (1 - Math.max(0, ...onStage(b).map(m => MEMBERS[m.id]!.quirk.short ?? 0)))) : FIRST_SHOW;

export function play(s: State, venue: string): boolean {
  const b = s.band, i = VENUES.findIndex(v => v.id == venue), v = VENUES[i];
  if (!b || !v || i >= b.venues || isAway(b)) return false;
  const total = showTime(b, v);
  b.show = { venue, stars: starsAt(b, v), songs: b.songs.map(x => x.name), total, left: total };
  return true;
}

export interface ShowResult { venue: Venue; stars: number; cash: number; fame: number; improved: string[]; rush: BandState['rush']; opened: Venue | null; /** A tour that opened. */ route: Route | null; /** Played for the first time. */ found: Genre | null; /** The flea market they brought to town. */ flyer: Table | null; /** The table it takes the place of. */ instead: Table | null; /** Songs that lost a star, as they are now. */ tired: Song[]; /** Their Sound before and after, because they learn and songs wear out. */ sound: [number, number] }

/** What everybody on stage learns from playing this long. Returns whose skill went up. */
export function practise(b: BandState, seconds: number): string[] {
  const on = onStage(b), coach = Math.max(1, ...on.map(m => MEMBERS[m.id]!.quirk.coach ?? 1));
  return on.flatMap(m => {
    const before = m.skill; m.practice += seconds / PRACTICE_SECONDS * coach;
    while (m.skill < MAX_SKILL && m.practice >= PRACTICE[m.skill - 1]!) { m.practice -= PRACTICE[m.skill - 1]!; m.skill++; }
    if (m.skill >= MAX_SKILL) m.practice = 0;
    return m.skill > before ? [m.id] : [];
  });
}

/** Everything a show brings is given here, so nothing is missed while away. */
export function collectShow(s: State): ShowResult | null {
  const b = s.band, show = b?.show;
  if (!b || !show || show.left > 0) return null;
  const venue = VENUES.find(v => v.id == show.venue)!, { stars } = show, { cash, fame } = reward(b, venue, stars), genre = playing(b), found = genre && !b.genres.includes(genre.id) ? genre : null, on = onStage(b), table = inTown(s), before = sound(b), improved = practise(b, venue.time);
  let rush: BandState['rush'] = null;
  if (stars >= RUSH_STARS) b.rush = rush = { products: [...new Set(on.map(m => m.product))], left: RUSH_SECONDS * on.reduce((n, m) => n * (MEMBERS[m.id]!.quirk.rush ?? 1), 1) };
  let opened: Venue | null = null;
  if (stars >= OPENS_NEXT && VENUES.indexOf(venue) == b.venues - 1 && VENUES[b.venues]) opened = VENUES[b.venues++]!;
  const route = opened && ROUTES.find(r => r.opens == venue.id) || null; if (stars >= OPENS_NEXT && venue == VENUES.at(-1)) b.stats.finale++;
  s.cash += cash; s.fame += fame; b.stats.shows++; b.show = null; const tired = wear(b, show.songs); if (found) b.genres.push(found.id);
  const brought = flyer(s, venue.id, stars), news = { flyer: brought, instead: brought && table != brought ? table : null };
  tell(s, { on: 'show', venue: venue.id, stars, genre: genre?.id ?? null, stage: on });
  return { venue, stars, cash, fame, improved, rush: rush && { ...rush }, opened, route, found, tired, sound: [before, sound(b)], ...news };
}

// ---- Songs ----

/** The song the next one pushes off the setlist: the oldest, however good it is. Null while there is a free slot. */
export const nextOut = (b: BandState): Song | null => b.songs.length < b.slots ? null : b.songs[0]!;

export function write(s: State): boolean {
  if (!s.band || s.band.writing) return false;
  s.band.writing = { total: SONG_SECONDS, left: SONG_SECONDS };
  return true;
}

/** One more show for everything they played. Returns what lost a star. Songs written while they were away are still new. */
export function wear(b: BandState, played: string[]): Song[] {
  return b.songs.filter(x => { if (!played.includes(x.name)) return false; const before = starsNow(x); x.plays++; return starsNow(x) < before; }).map(x => ({ ...x }));
}

/** Somebody's go at a song. id: a member with a try of their own. take: an extra one on the tape recorder, from 0. Without either it is the whole band's. */
export interface Go { id?: string; take?: number }
/** And how good it was. */
export interface Try extends Go { stars: number }
/** Which of SCORES the songwriting game ended with. */
export type Score = 0 | 1 | 2;
export interface NewSong { name: string; stars: number; /** The best one counts. */ tries: Try[]; score: Score; /** The percent chance of one more star. */ chance: number; /** The game added it. */ extra: boolean; /** The oldest song, which went on an album to make room if there was none left. */ kept: BandState['kept']; /** The one that finished. */ album: Album | null; /** Their Sound without it and with it. */ sound: [number, number] }

export const stageSkill = (b: BandState) => { const on = onStage(b); return on.reduce((n, m) => n + m.skill, 0) / on.length; };
/** Somebody on the sofa would write a better song than somebody on stage, and they can still change places. */
export const betterResting = (b: BandState) => canChange(b) && Math.max(0, ...onSofa(b).map(m => m.skill)) > Math.min(...onStage(b).map(m => m.skill));
/** Every try at the next song: the band's, what is on tape, and those of anybody on stage who brings their own. */
export const goes = (b: BandState): Go[] => [{}, ...Array.from({ length: b.gear.tape }, (_, take) => ({ take })), ...onStage(b).flatMap(m => Array.from({ length: MEMBERS[m.id]!.quirk.songs ?? 0 }, () => ({ id: m.id })))];
/** The percent chance of one more star, with this score in the songwriting game. */
export const starChance = (b: BandState, score: Score) => SCORES[score]!.chance + RHYME_CHANCE * b.gear.rhymes;
/** One try. The better the people on stage, the better the odds. */
function attempt(skill: number, rnd: () => number): number {
  const low = Math.floor(skill), odds = SONG_ODDS[Math.min(MAX_SKILL, low + (rnd() < skill - low ? 1 : 0)) - 1]!;
  let left = rnd() * 100, stars = 1; for (const chance of odds.slice(0, -1)) { if (left < chance) break; left -= chance; stars++; }
  return stars;
}
/** The share of the notes that counts, 0 to 1. */
export const jamShare = (hits: number, wrong: number, notes: number) => Math.max(0, hits - wrong * WRONG_TAP) / notes;
export const jamScore = (share: number) => SCORES.findLastIndex(x => share >= x.from) as Score;
export const songTries = (b: BandState, rnd: () => number): Try[] => goes(b).map(x => ({ ...x, stars: attempt(stageSkill(b), rnd) }));

/** A name that is not in use and not on an album. */
function newName(b: BandState, rnd: () => number): string {
  const used = new Set([...b.songs, ...b.kept].map(x => x.name));
  for (let part = 1; ; part++) { const free = SONGS.map(n => part > 1 ? `${n} ${part}` : n).filter(n => !used.has(n)); if (free.length) return free[Math.floor(rnd() * free.length)]!; }
}

export function collectSong(s: State, rnd: () => number, score: Score): NewSong | null {
  const b = s.band;
  if (!b?.writing || b.writing.left > 0) return null;
  const tries = songTries(b, rnd), best = Math.max(...tries.map(t => t.stars)), chance = starChance(b, score), extra = best < HIT && rnd() * 100 < chance, song: Song = { name: newName(b, rnd), stars: best + (extra ? 1 : 0), plays: 0 };
  // a queue: the new one always gets a slot, even when it is worse than what goes. Otherwise a setlist ends up as nothing but hits, and there is no more reason to write
  const before = albums(b).length, was = sound(b); b.songs.push(song); const out = b.songs.splice(0, b.songs.length - b.slots);
  b.kept.push(...out.map(({ name, stars }) => ({ name, stars }))); b.writing = null; b.stats.songs++; if (song.stars >= HIT) b.stats.hits++;
  tell(s, { on: 'song', stars: song.stars });
  return { name: song.name, stars: song.stars, tries, score, chance, extra, sound: [was, sound(b)], kept: b.kept.slice(b.kept.length - out.length), album: albums(b)[before] ?? null };
}

// ---- Albums ----

export interface Album { /** Its place in the row, from 0. */ at: number; name: string; songs: BandState['kept']; /** Their average, as when they were new. */ stars: number }
const albumName = (i: number) => ALBUMS[i]?.name ?? LEFTOVERS(i - ALBUMS.length + 1);
/** Every finished one. */
export const albums = (b: BandState): Album[] => Array.from({ length: Math.floor(b.kept.length / ALBUM_SONGS) }, (_, at) => { const songs = b.kept.slice(at * ALBUM_SONGS, (at + 1) * ALBUM_SONGS); return { at, name: albumName(at), songs, stars: albumStars(songs) }; });
/** What an album with these songs is worth, as when they were new. */
export const albumStars = (songs: BandState['kept']) => Math.round(songs.reduce((n, x) => n + x.stars, 0) / songs.length);
/** The one that is filling up, with how many songs it has. */
export const nextAlbum = (b: BandState) => { const at = Math.floor(b.kept.length / ALBUM_SONGS); return { at, name: albumName(at), have: b.kept.length % ALBUM_SONGS }; };
/** Share added to the fame of every show. */
export const albumFame = (b: BandState) => ALBUM_FAME * albums(b).reduce((n, a) => n + a.stars, 0);

export const slotCost = (b: BandState): number | null => SLOTS_FOR_SALE[b.slots - 1] ?? null;
export function openSlot(s: State): boolean {
  const b = s.band, cost = b && slotCost(b);
  if (!b || cost == null || !pay(s, cost)) return false;
  b.slots++;
  return true;
}

// ---- Gear ----

export const gearCost = (b: BandState, id: GearId): number | null => extraCost(GEAR.find(x => x.id == id)!, b.gear[id], GEAR_GROWTH);
/** Works on every show or song from now on. Also sold while they are away. */
export function buyGear(s: State, id: GearId): boolean {
  const b = s.band, cost = b && gearCost(b, id);
  if (!b || cost == null || !pay(s, cost)) return false;
  b.gear[id]++;
  return true;
}

// ---- Members ----

const find = (b: BandState | null, id: string) => b?.members.find(m => m.id == id);
/** The band can only be changed while everyone is in the garage. */
export const canChange = (b: BandState | null): b is BandState => !!b && !isAway(b);

/** The shelf a product comes from, open or not. */
const shelfOf = (s: State, id: string, product: string) => { const i = shopOf(id); return s.depts[i]?.shelves[DEPARTMENTS[i]!.products.findIndex(p => p.id == product)]; };

/** What someone could play instead of what they hold: anything in stock at their own shop that differs from it, the one they put down for a find, and finds of theirs. held: the one a customer is being offered. */
export function choices(s: State, id: string, held: string | null = null): { product: string; grade: number }[] {
  const m = find(s.band, id), shop = m && s.depts[shopOf(id)];
  if (!m || !shop) return [];
  return shop.shelves.flatMap((sh, i) => { const product = DEPARTMENTS[shopOf(id)]!.products[i]!.id, own = m.spare?.product == product ? m.spare.grade : -1, sold = sh.open && sh.stock > (product == held ? 1 : 0) ? sh.grade : -1, grade = Math.max(own, sold);
    return [...(grade >= 0 && (product != m.product || grade != m.grade) ? [{ product, grade }] : []), ...(s.finds.owned.includes(product) && (product != m.product || m.grade != FOUND) ? [{ product, grade: FOUND }] : [])]; });
}

/** What their own shop sells but has none of, unless they have one at least as good already. known: whether the shop sells it yet. */
export function missing(s: State, id: string): { product: string; grade: number; known: boolean }[] {
  const m = find(s.band, id), i = shopOf(id), shop = m && s.depts[i]; if (!m || !shop) return [];
  const have = [m, ...choices(s, id)].filter(c => c.grade != FOUND);
  return DEPARTMENTS[i]!.products.flatMap(({ id: product }, n) => { const sh = shop.shelves[n]!; return have.some(c => c.product == product && (!sh.open || c.grade >= sh.grade)) || sh.open && sh.stock ? [] : [{ product, grade: sh.grade, known: sh.open }]; });
}

/** They play what they had before the find again. */
export function putBack(m: BandMember): void { Object.assign(m, m.spare); delete m.spare; }

/** Swaps what they hold for something from the shelf. */
function fromShelf(s: State, m: BandMember, product: string, grade: number): void { const old = shelfOf(s, m.id, (m.spare ?? m).product); shelfOf(s, m.id, product)!.stock--; if (old) old.stock++; delete m.spare; m.product = product; m.grade = grade; }

/** What they play once their find goes to the window: a regular one of the same instrument, so the genre stays. With none in stock, whatever they had before the find. */
export function regular(s: State, m: BandMember): { product: string; grade: number } {
  const had = m.spare ?? m, sh = shelfOf(s, m.id, m.product);
  return had.product != m.product && sh?.open && sh.stock ? { product: m.product, grade: sh.grade } : { product: had.product, grade: had.grade };
}
export function playRegular(s: State, m: BandMember): void { const { product, grade } = regular(s, m); m.spare?.product == product ? putBack(m) : fromShelf(s, m, product, grade); }

/** Takes one from the shelf, and the old one goes back in its place. A find is never on a shelf: whoever takes one keeps their own for later. */
export function give(s: State, id: string, product: string, grade: number, held: string | null = null): boolean {
  const b = s.band, m = find(b, id), c = choices(s, id, held).find(c => c.product == product && c.grade == grade);
  if (!canChange(b) || !m || !c) return false;
  const before = memberSound(m);
  if (grade == FOUND) { m.spare ??= { product: m.product, grade: m.grade }; s.finds.windows = s.finds.windows.filter(p => p != product); m.product = product; m.grade = grade; }
  else if (m.spare?.product == product && m.spare.grade == grade) putBack(m);
  else fromShelf(s, m, product, grade);
  if (memberSound(m) > before) b.stats.gifts++;
  return true;
}

const freeStage = (b: BandState) => onStage(b).length < b.spots;
/** Whether this person can move without anyone else making room. Somebody always stays on stage. */
export const canMove = (b: BandState, id: string) => { const m = find(b, id); return !!m && (m.stage ? onStage(b).length > 1 : freeStage(b)); };

/** From the stage to the sofa, or back. */
export function move(s: State, id: string): boolean {
  const b = s.band;
  if (!canChange(b) || !canMove(b, id)) return false;
  const m = find(b, id)!; m.stage = !m.stage;
  return true;
}
/** Someone on stage and someone on the sofa trade places. Always possible, even when the stage is full. */
export function trade(s: State, one: string, other: string): boolean {
  const b = s.band, i = b ? b.members.findIndex(m => m.id == one) : -1, j = b ? b.members.findIndex(m => m.id == other) : -1;
  if (!canChange(b) || i < 0 || j < 0 || b.members[i]!.stage == b.members[j]!.stage) return false;
  const a = b.members[i]!, c = b.members[j]!; [a.stage, c.stage] = [c.stage, a.stage]; b.members[i] = c; b.members[j] = a;
  return true;
}

// ---- Genres ----

/** Genres the open shops can play, newest first. */
export const genresFor = (s: State): Genre[] => { const sold = s.depts.flatMap((_, i) => DEPARTMENTS[i]!.products.map(p => p.id)); return GENRES.filter(g => g.plays.every(p => sold.includes(p))).reverse(); };

export interface Part { id: string; product: string; grade: number }
/** The best of this product someone could play now: from their shelf, already in their hands, or a find that is not in a window. */
export function partFor(s: State, product: string, held: string | null = null): Part | null {
  const m = s.band?.members.find(m => canPlay(m.id, product)); if (!m) return null;
  const grades = [...(m.product == product ? [m.grade] : []), ...choices(s, m.id, held).filter(c => c.product == product && !(c.grade == FOUND && s.finds.windows.includes(product))).map(c => c.grade)];
  return grades.length ? { id: m.id, product, grade: Math.max(...grades) } : null;
}

/** In which rows these people would stand. Whoever is on stage already stays there, and the others take the places of those who leave. */
export function inRows(b: BandState, parts: Part[]): Part[] {
  const fresh = parts.filter(p => !find(b, p.id)!.stage), rows = onStage(b).flatMap(m => parts.find(p => p.id == m.id) ?? fresh.shift() ?? []);
  return [...rows, ...fresh];
}

/**
 * The strongest stage that plays this genre, or the strongest of all without one. Null when somebody, something or a spot is missing.
 * Nobody joins who would turn it into another genre, so the player gets what they asked for.
 */
export function lineup(s: State, genre: Genre | null, held: string | null = null): Part[] | null {
  const b = s.band; if (!b) return null;
  const parts = (genre?.plays ?? []).flatMap(p => partFor(s, p, held) ?? []), crowd = VENUES[b.venues - 1]!.crowd;
  if (parts.length < (genre?.plays.length ?? 0) || parts.length > b.spots) return null;
  const as = (ps: Part[]): BandState => ({ ...b, members: inRows(b, ps).map(p => ({ ...find(b, p.id)!, ...p, stage: true })) });
  while (parts.length < b.spots) {
    const more = b.members.filter(m => !parts.some(p => p.id == m.id)).flatMap(m => [m.product, ...choices(s, m.id, held).map(c => c.product)].flatMap(p => partFor(s, p, held) ?? []))
      .map(p => ({ p, band: as([...parts, p]) })).filter(x => !genre || playing(x.band) == genre).map(x => ({ p: x.p, sound: sound(x.band, crowd) })).sort((x, y) => y.sound - x.sound)[0];
    if (!more) break; parts.push(more.p);
  }
  return parts;
}

/** Puts these people on stage with these instruments, and everyone else on the sofa. */
export function arrange(s: State, parts: Part[] | null, held: string | null = null): boolean {
  const b = s.band; if (!canChange(b) || !parts?.length) return false;
  for (const p of parts) { const m = find(b, p.id)!; if (m.product != p.product || m.grade != p.grade) give(s, p.id, p.product, p.grade, held); }
  const rows = inRows(b, parts).map(p => find(b, p.id)!), rest = b.members.filter(m => !rows.includes(m));
  for (const m of b.members) m.stage = rows.includes(m); b.members = [...rows, ...rest];
  return true;
}

/** A genre they have played before, with one tap. */
export const canSetUp = (s: State, id: string, held: string | null = null) => canChange(s.band) && s.band.genres.includes(id) && playing(s.band)?.id != id && !!lineup(s, GENRE[id]!, held);
export const setUp = (s: State, id: string, held: string | null = null): boolean => canSetUp(s, id, held) && arrange(s, lineup(s, GENRE[id]!, held), held);

/** A spot with nobody to stand on it would be money wasted. */
export const wantsSpot = (b: BandState) => b.members.length > b.spots;
export const nextSpot = (b: BandState) => SPOTS_FOR_SALE[b.spots - FIRST_SPOTS] ?? null;
export function openSpot(s: State): boolean {
  const b = s.band, next = b && nextSpot(b);
  if (!b || !next || !wantsSpot(b) || fameLevel(s.fame) < next.level || !pay(s, next.cost)) return false;
  b.spots++;
  return true;
}
