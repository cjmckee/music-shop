import {
  BIG_CROWD, CAST, CHARM_FAME, FIRST_SONG, FIRST_SPOTS, FOUNDERS, MAX_SLOTS, MEMBERS, NAME_LENGTH, POSTER_ANSWERS, POSTER_COST, POSTER_GROWTH, POSTER_MAX, POSTER_SECONDS,
  PRACTICE, PRACTICE_SECONDS, SLOTS_FOR_SALE, SONG_SECONDS, SONG_SOUND, SONGS, SPOTS_FOR_SALE,
} from '../content/band.ts';
import { DEPARTMENTS } from '../content/departments.ts';
import { BAND_LEVEL } from '../content/fame.ts';
import { NOISE_GOAL } from '../content/goals.ts';
import { FIRST_SHOW, OPENS_NEXT, RUSH_SECONDS, RUSH_STARS, STAR_BONUS, VENUES, type Venue } from '../content/venues.ts';
import { pay } from './actions.ts';
import { shuffled } from './requests.ts';
import { deptDef, fameLevel, type BandMember, type BandState, type State } from './state.ts';

// The band. Like the shop's actions, everything here returns whether it happened and changes nothing when it did not.
// Nothing about the lineup can change between sending the band off and collecting the show.

/** Someone is making noise in the garage. */
export const bandWaiting = (s: State) => !s.band && s.depts.length > 1 && fameLevel(s.fame) >= BAND_LEVEL;
/** Shown as plain text everywhere. Counts whole characters, so an emoji is never cut in half. */
export const cleanName = (name: string) => [...name.replace(/\s+/g, ' ').trim()].slice(0, NAME_LENGTH).join('').trim();

const arrive = (id: string, stage: boolean): BandMember => ({ id, skill: MEMBERS[id]!.skill, practice: 0, product: MEMBERS[id]!.plays, grade: 0, stage });

export function formBand(s: State, typed: string): boolean {
  const name = cleanName(typed);
  if (!bandWaiting(s) || !name) return false;
  s.band = {
    name, members: FOUNDERS.map(id => arrive(id, true)), spots: FIRST_SPOTS, slots: 1, venues: 1, songs: [{ name: FIRST_SONG, stars: 1 }],
    show: null, writing: null, poster: null, posters: 0, rush: null, goal: 0, stats: { shows: 0, songs: 0, gifts: 0, recruits: 0 },
  };
  s.cash += NOISE_GOAL.cash; s.fame += NOISE_GOAL.fame;
  return true;
}

// ---- Sound, stars and rewards ----

export const onStage = (b: BandState) => b.members.filter(m => m.stage);
export const onSofa = (b: BandState) => b.members.filter(m => !m.stage);
export const setlist = (b: BandState) => b.songs.slice(0, b.slots);
const soldAt = (dept: string, product: string) => !!DEPARTMENTS.find(d => d.id == dept)?.products.some(p => p.id == product);

/** What one person adds, before the setlist and quirks. */
export const memberSound = (m: BandMember) => m.skill + m.grade + (m.product == MEMBERS[m.id]!.plays ? 1 : 0);

export function sound(b: BandState, crowd = 0): number {
  const on = onStage(b), strings = on.filter(m => soldAt('strings', m.product));
  const quirks = on.reduce((n, m) => { const q = MEMBERS[m.id]!.quirk; return n + (q.solo && strings.length == 1 && strings[0] == m ? q.solo : 0) + (q.crowd && crowd > BIG_CROWD ? q.crowd : 0) + (q.fan ? on.filter(m => soldAt(q.fan!, m.product)).length : 0); }, 0);
  const stars = setlist(b).reduce((n, x) => n + x.stars, 0);
  // whole numbers until the end, so rounding down is exact
  return Math.floor((on.reduce((n, m) => n + memberSound(m), 0) + quirks) * (100 + SONG_SOUND * stars) / 100);
}

export const starsAt = (b: BandState, v: Venue) => { const n = sound(b, v.crowd); return v.sound.filter(need => n >= need).length; };

/** What a show with this many stars pays, with the charm and quirks of whoever is on stage. */
export function reward(b: BandState, v: Venue, stars: number): { cash: number; fame: number } {
  const on = onStage(b).map(m => MEMBERS[m.id]!), k = 1 + STAR_BONUS * (stars - 1), add = (f: (m: typeof on[number]) => number) => on.reduce((n, m) => n + f(m), 0);
  return { cash: Math.round(v.cash * k * (1 + add(m => m.quirk.cash ?? 0))), fame: Math.round(v.fame * k * (1 + add(m => m.charm * CHARM_FAME + (m.quirk.fame ?? 0)))) };
}

// ---- Shows ----

export const showTime = (b: BandState, v: Venue) => b.stats.shows ? Math.round(v.time * (1 - Math.max(0, ...onStage(b).map(m => MEMBERS[m.id]!.quirk.short ?? 0)))) : FIRST_SHOW;

export function play(s: State, venue: string): boolean {
  const b = s.band, i = VENUES.findIndex(v => v.id == venue), v = VENUES[i];
  if (!b || !v || i >= b.venues || b.show) return false;
  const total = showTime(b, v);
  b.show = { venue, stars: starsAt(b, v), total, left: total };
  return true;
}

export interface ShowResult { venue: Venue; stars: number; cash: number; fame: number; improved: string[]; rush: BandState['rush']; opened: Venue | null }

/** Everything a show brings is given here, so nothing is missed while away. */
export function collectShow(s: State): ShowResult | null {
  const b = s.band, show = b?.show;
  if (!b || !show || show.left > 0) return null;
  const venue = VENUES.find(v => v.id == show.venue)!, { stars } = show, { cash, fame } = reward(b, venue, stars), improved: string[] = [], on = onStage(b), coach = Math.max(1, ...on.map(m => MEMBERS[m.id]!.quirk.coach ?? 1));
  for (const m of on) {
    const def = MEMBERS[m.id]!, before = m.skill; m.practice += venue.time / PRACTICE_SECONDS * (def.quirk.learn ?? 1) * coach;
    while (m.skill < def.max && m.practice >= PRACTICE[m.skill - 1]!) { m.practice -= PRACTICE[m.skill - 1]!; m.skill++; }
    if (m.skill >= def.max) m.practice = 0;
    if (m.skill > before) improved.push(m.id);
  }
  let rush: BandState['rush'] = null;
  if (stars >= RUSH_STARS) b.rush = rush = { products: [...new Set(on.map(m => m.product))], left: RUSH_SECONDS * on.reduce((n, m) => n * (MEMBERS[m.id]!.quirk.rush ?? 1), 1) };
  let opened: Venue | null = null;
  if (stars >= OPENS_NEXT && VENUES.indexOf(venue) == b.venues - 1 && VENUES[b.venues]) opened = VENUES[b.venues++]!;
  s.cash += cash; s.fame += fame; b.stats.shows++; b.show = null;
  return { venue, stars, cash, fame, improved, rush: rush && { ...rush }, opened };
}

// ---- Songs ----

/** Best first. No more are kept than the longest setlist can hold. */
export const sortSongs = (songs: BandState['songs']) => [...songs].sort((a, b) => b.stars - a.stars).slice(0, MAX_SLOTS);

export function write(s: State): boolean {
  if (!s.band || s.band.writing) return false;
  s.band.writing = { total: SONG_SECONDS, left: SONG_SECONDS };
  return true;
}

export interface NewSong { name: string; stars: number; /** Good enough for the setlist. */ made: boolean }

/**
 * A song is as good as the people on stage: their average skill, rounded down. Playing the minigame well adds a star.
 * No luck, so new members write poor songs and better ones come with practice.
 */
export function songStars(b: BandState, played: boolean): number {
  const on = onStage(b), skill = Math.floor(on.reduce((n, m) => n + m.skill, 0) / on.length);
  return Math.min(5, skill + on.reduce((n, m) => n + (MEMBERS[m.id]!.quirk.songs ?? 0), 0) + (played ? 1 : 0));
}

/** played: the minigame went well. */
export function collectSong(s: State, rnd: () => number, played: boolean): NewSong | null {
  const b = s.band;
  if (!b?.writing || b.writing.left > 0) return null;
  const names = SONGS.filter(n => !b.songs.some(x => x.name == n)), song = { name: names[Math.floor(rnd() * names.length)]!, stars: songStars(b, played) };
  // on a tie the newer one goes first, so new songs get heard
  b.songs = sortSongs([song, ...b.songs]); b.writing = null; b.stats.songs++;
  return { ...song, made: setlist(b).includes(song) };
}

export const slotCost = (b: BandState): number | null => SLOTS_FOR_SALE[b.slots - 1] ?? null;
export function openSlot(s: State): boolean {
  const b = s.band, cost = b && slotCost(b);
  if (!b || cost == null || !pay(s, cost)) return false;
  b.slots++;
  return true;
}

// ---- Members ----

const find = (b: BandState | null, id: string) => b?.members.find(m => m.id == id);
/** The band can only be changed while everyone is in the garage. */
export const canChange = (b: BandState | null): b is BandState => !!b && !b.show;

/** Where a product is sold, open or not. */
function shelfOf(s: State, product: string) {
  for (const d of s.depts) { const i = deptDef(d).products.findIndex(p => p.id == product); if (i >= 0) return d.shelves[i]!; }
  return null;
}

const MANY = 7;
/** What someone could play instead of what they hold: anything in stock that differs from it. held: the one a customer is being offered. */
export function choices(s: State, id: string, held: string | null = null): { product: string; grade: number }[] {
  const m = find(s.band, id);
  if (!m) return [];
  return s.depts.flatMap(d => d.shelves.flatMap((sh, i) => { const product = deptDef(d).products[i]!.id; return sh.open && sh.stock > (product == held ? 1 : 0) && (product != m.product || sh.grade != m.grade) ? [{ product, grade: sh.grade }] : []; }));
}
/** What to show of those. With many shops open that would be a wall of instruments, so each shop only offers its best for this person. */
export function offers(s: State, id: string): { product: string; grade: number }[] {
  const all = choices(s, id), m = find(s.band, id); if (!m || all.length <= MANY) return all;
  const worth = (c: { product: string; grade: number }) => memberSound({ ...m, ...c });
  return s.depts.flatMap(d => { const own = deptDef(d).products.map(p => p.id), here = all.filter(c => own.includes(c.product)); return here.length ? [here.reduce((a, b) => worth(b) >= worth(a) ? b : a)] : []; });
}

/** Takes one from the shelf, and the old one goes back in its place. */
export function give(s: State, id: string, product: string, held: string | null = null): boolean {
  const b = s.band, m = find(b, id), c = choices(s, id, held).find(c => c.product == product);
  if (!canChange(b) || !m || !c) return false;
  const before = memberSound(m), old = shelfOf(s, m.product);
  shelfOf(s, product)!.stock--; if (old) old.stock++;
  m.product = product; m.grade = c.grade; if (memberSound(m) > before) b.stats.gifts++;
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

export const nextSpot = (b: BandState) => SPOTS_FOR_SALE[b.spots - FIRST_SPOTS] ?? null;
export function openSpot(s: State): boolean {
  const b = s.band, next = b && nextSpot(b);
  if (!b || !next || fameLevel(s.fame) < next.level || !pay(s, next.cost)) return false;
  b.spots++;
  return true;
}

// ---- Finding new ones ----

export const posterCost = (b: BandState) => Math.min(POSTER_MAX, POSTER_COST * POSTER_GROWTH ** b.posters);
/** Who might answer a poster now. */
export const newFaces = (s: State): string[] => s.band ? CAST.filter(m => fameLevel(s.fame) >= m.level && !find(s.band, m.id) && s.depts.some(d => soldAt(d.id, m.plays))).map(m => m.id) : [];

export function putUpPoster(s: State, rnd: () => number): boolean {
  const b = s.band, who = newFaces(s);
  if (!b || b.poster || !who.length || !pay(s, posterCost(b))) return false;
  b.poster = { total: POSTER_SECONDS, left: POSTER_SECONDS, answers: shuffled(who, rnd).slice(0, POSTER_ANSWERS) }; b.posters++;
  return true;
}
/** Pick nobody. They may answer a later poster. */
export function turnDown(s: State): boolean {
  if (!s.band?.poster || s.band.poster.left > 0) return false;
  s.band.poster = null;
  return true;
}

/** Takes on someone who answered. They get a free stage spot, or else join the others on the sofa. */
export function recruit(s: State, id: string): boolean {
  const b = s.band, p = b?.poster;
  if (!canChange(b) || !p || p.left > 0 || !p.answers.includes(id) || find(b, id)) return false;
  b.members.push(arrive(id, freeStage(b))); b.poster = null; b.stats.recruits++;
  return true;
}
