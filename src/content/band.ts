import type { Look } from '../art/people.ts';
import { SHOPS } from './shops.ts';

// The band: one musician for each shop, who joins when it opens, and the words and prices around them.

/** One small bonus. It only counts while that person is on stage. */
export interface Quirk {
  /** Share added to the fame or cash of every show. */
  fame?: number; cash?: number;
  /** Stars added to every new song. */
  songs?: number;
  /** The sales rush lasts this many times as long. */
  rush?: number;
  /** Sound added when the crowd is over BIG_CROWD, or for everyone on stage. */
  crowd?: number; each?: number;
  /** Everyone's practice counts this many times as much. */
  coach?: number;
  /** Shows take this share less time. */
  short?: number;
}
export interface Member {
  id: string; name: string;
  /** Favorite product, which they arrive with. They play anything their own shop sells, and nothing else. */
  plays: string;
  /** Skill to start with. Everyone can reach MAX_SKILL. */
  skill: number; charm: number;
  line: string; quirk: Quirk; quirkText: string; look: Look;
}

/** One for each shop, in street order. */
export const CAST: Member[] = [
  { id: 'dot', name: 'Dot', plays: 'ukulele', skill: 1, charm: 2, line: 'Always late. The entrance is incredible.', quirk: { fame: .05 }, quirkText: '+5% fame', look: { skin: '#c98253', hair: '#ff6f91', style: 1, top: '#ffc53d', legs: '#3f4a80' } },
  { id: 'moe', name: 'Moe', plays: 'bongos', skill: 1, charm: 1, line: 'Refuses to look at the audience. They love it.', quirk: { cash: .05 }, quirkText: '+5% cash', look: { skin: '#ffd3ae', hair: '#8a4b2a', style: 4, top: '#58b75a', legs: '#5b3a4a' } },
  { id: 'gus', name: 'Gus', plays: 'tuba', skill: 2, charm: 3, line: 'Names every instrument. This one is Karen.', quirk: { short: .2 }, quirkText: 'Shows take 20% less time', look: { skin: '#8f5636', hair: '#3b2a3f', style: 2, top: '#3aa7f0', legs: '#4a4468' } },
  ...SHOPS.map(s => s.member),
];
export const MEMBERS: Record<string, Member> = Object.fromEntries(CAST.map(m => [m.id, m]));

/** The one product each shop's musician can sign. */
export const isFavorite = (product: string) => CAST.some(m => m.plays == product);

/** Dot and Moe always come first. They turn up as customers from this Fame Level. */
export const FOUNDERS = ['dot', 'moe'], REGULARS_LEVEL = 3;
export const BIG_CROWD = 50;
/** Each point of charm on stage adds this much to the fame of a show. */
export const CHARM_FAME = .02;
/** One point of practice per this many seconds of show, and the points needed to leave each skill level, from level 1. */
export const PRACTICE_SECONDS = 300, PRACTICE = [2, 3, 7, 13], MAX_SKILL = PRACTICE.length + 1;

/** Stage spots to begin with. The sofa has room for everybody. */
export const FIRST_SPOTS = 2;
/** Stage spots after the first two, and setlist slots after the first. */
export const SPOTS_FOR_SALE = [{ cost: 6000, level: 6 }, { cost: 30000, level: 7 }, { cost: 60000, level: 10 }, { cost: 800000, level: 18 }], SLOTS_FOR_SALE = [4000, 15000, 150000, 600000];
export const MAX_SPOTS = FIRST_SPOTS + SPOTS_FOR_SALE.length, MAX_SLOTS = 1 + SLOTS_FOR_SALE.length;

export const SONG_SECONDS = 480;
/** Every star in the setlist adds this many percent to Sound. */
export const SONG_SOUND = 5;
export const FIRST_SONG = 'The Fridge Hum';
export const SONGS = [
  'Parking Ticket Ballad', 'Moist Handshake', 'My Cat Has a Lawyer', 'Two Left Sandals', 'Ode to a Broken Lift', 'Kevin (Give It Back)', 'Soup Weather', 'I Tuned It Yesterday',
  'Low Battery Love', 'The Wrong Bus', 'Nobody Asked, Brenda', 'Wet Sock Blues', 'Reply All', 'Eleven Spoons', 'That Was Not My Dog', 'Free Trial Heart',
];

/** What the band says about a new song with 1 to 5 stars. */
export const SONG_LINES = ['It exists.', 'It has a beginning, a middle and a point where it stops.', 'The chorus is good. The rest is near the chorus.', 'Catchy. Someone will hate you for it by Friday.', 'A masterpiece. Nobody will understand it for years.'];

export const BAND_NAMES = ['The Loose Strings', 'Dad and the Discounts', 'Final Clearance', 'The Refund Policy', 'Ask for a Manager', 'Slightly Flat', 'The Extended Warranty', 'Garage Sale', 'No Refunds', 'The Lost Receipts'];
export const NAME_LENGTH = 24;
