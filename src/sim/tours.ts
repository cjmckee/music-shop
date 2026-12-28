import { ROUTE, type Route } from '../content/tours.ts';
import { VENUES, type Venue } from '../content/venues.ts';
import { isAway, playing, practise, reward, sound, starsAt, wear } from './band.ts';
import type { Genre } from '../content/genres.ts';
import type { BandState, Song, State } from './state.ts';

// Tours: long trips that are planned once and pay once. Like the shop's actions, everything returns whether it happened
// and changes nothing when it did not. The shops, songwriting and gear carry on without the band.

/** Those stars opened the next venue too, so that is enough to know. */
export const isOpen = (b: BandState, r: Route) => b.venues > VENUES.findIndex(v => v.id == r.opens) + 1;
/** The show that would bring the most fame now. A tour pays by it, so an early route never gets worthless. */
export function bestShow(b: BandState): { venue: Venue; cash: number; fame: number } {
  return VENUES.slice(0, b.venues).map(venue => ({ venue, ...reward(b, venue, starsAt(b, venue)) })).reduce((x, y) => y.fame > x.fame ? y : x);
}
/** Three digits, so that a button can show all of it. */
const short = (n: number) => { const k = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 2); return Math.round(n / k) * k; };
/** The shop earns the money and the band earns the fame, so the cash is that of one show. */
export const tourPays = (b: BandState, r: Route) => { const { cash, fame } = bestShow(b); return { cash: short(cash), fame: short(fame * r.shows) }; };
/** Always the time on the button. The bus and Gus do not change it, so "back in the morning" can be relied on. */
export const tourTime = (r: Route) => r.hours * 3600;

export function leave(s: State, id: string): boolean {
  const b = s.band, r = ROUTE[id];
  if (!b || !r || !isOpen(b, r) || isAway(b)) return false;
  b.tour = { route: id, ...tourPays(b, r), songs: b.songs.map(x => x.name), mailed: false, total: tourTime(r), left: tourTime(r) };
  return true;
}

export interface NewCard { route: string; card: number }
/** The next one of this route. Null once they are all here. */
function nextCard(b: BandState, route: string): NewCard | null {
  const card = b.cards[route]!; if (card >= ROUTE[route]!.cards.length) return null;
  b.cards[route] = card + 1; return { route, card };
}
/** How many this trip still brings, for the stops on the way. */
export const cardsAhead = (b: BandState) => b.tour ? Math.min(b.tour.mailed ? 1 : 2, ROUTE[b.tour.route]!.cards.length - b.cards[b.tour.route]!) : 0;
/** Half way there is something in the mailbox. True when it has just arrived. */
export function sendMail(b: BandState): boolean {
  const t = b.tour; if (!t || t.mailed || t.left > t.total / 2) return false;
  t.mailed = true; const card = nextCard(b, t.route); if (card) b.mail.push(card); return !!card;
}
/** Taken out of the mailbox, or looked at in the Book. */
export const read = (b: BandState, at: NewCard) => { b.mail = b.mail.filter(x => x.route != at.route || x.card != at.card); };

export interface TourResult { route: Route; cash: number; fame: number; card: NewCard | null; improved: string[]; found: Genre | null; tired: Song[]; /** Their Sound before and after. */ sound: [number, number] }
/** However long it was, the songs wear out and everybody learns as much as from one show. */
export function collectTour(s: State): TourResult | null {
  const b = s.band, t = b?.tour;
  if (!b || !t || t.left > 0) return null;
  sendMail(b);
  const route = ROUTE[t.route]!, { cash, fame } = t, genre = playing(b), found = genre && !b.genres.includes(genre.id) ? genre : null, before = sound(b), improved = practise(b, bestShow(b).venue.time);
  s.cash += cash; s.fame += fame; b.stats.tours++; b.tour = null; const tired = wear(b, t.songs); if (found) b.genres.push(found.id);
  return { route, cash, fame, card: nextCard(b, route.id), improved, found, tired, sound: [before, sound(b)] };
}
export const cardsHere = (b: BandState) => Object.values(b.cards).reduce((n, x) => n + x, 0);
