import type { Look } from '../art/people.ts';

// Everyone who can join the band, and the words and prices around them. To add someone, add an entry.

/** One small bonus. It only counts while that person is on stage. */
export interface Quirk {
  /** Share added to the fame or cash of every show. */
  fame?: number; cash?: number;
  /** Stars added to every new song. */
  songs?: number;
  /** The sales rush lasts, or practice counts, this many times as much. */
  rush?: number; learn?: number;
  /** Sound added when nobody else on stage plays strings, or when the crowd is over BIG_CROWD. */
  solo?: number; crowd?: number;
  /** 1 Sound added for everyone on stage who plays something from this shop. */
  fan?: string;
  /** Everyone's practice counts this many times as much. */
  coach?: number;
  /** Shows take this share less time. */
  short?: number;
}
export interface Member {
  id: string; name: string;
  /** Favorite product, which they arrive with. */
  plays: string;
  /** Skill to start with, and as good as they will ever get. */
  skill: number; max: number; charm: number;
  line: string; quirk: Quirk; quirkText: string;
  /** Fame Level from which they answer posters, if the shop sells their favorite. 0: here from the start. */
  level: number; look: Look;
}

export const CAST: Member[] = [
  { id: 'dot', name: 'Dot', plays: 'ukulele', skill: 1, max: 3, charm: 2, level: 0, line: 'Always late. The entrance is incredible.', quirk: { fame: .05 }, quirkText: '+5% fame', look: { skin: '#c98253', hair: '#ff6f91', style: 1, top: '#ffc53d', legs: '#3f4a80' } },
  { id: 'moe', name: 'Moe', plays: 'bongos', skill: 1, max: 3, charm: 1, level: 0, line: 'Refuses to look at the audience. They love it.', quirk: { cash: .05 }, quirkText: '+5% cash', look: { skin: '#ffd3ae', hair: '#8a4b2a', style: 4, top: '#58b75a', legs: '#5b3a4a' } },
  { id: 'theo', name: 'Theo', plays: 'acoustic', skill: 2, max: 4, charm: 4, level: 6, line: 'Knows one song. Now you do too.', quirk: { songs: 1 }, quirkText: '+1 star for songs', look: { skin: '#8f5636', hair: '#3b2a3f', style: 3, top: '#38c7c0', legs: '#7a5a3a' } },
  { id: 'harold', name: 'Harold', plays: 'drums', skill: 3, max: 4, charm: 1, level: 6, line: 'Retired accountant. Has counted everyone in since 1974.', quirk: { cash: .15 }, quirkText: '+15% cash', look: { skin: '#ffd3ae', hair: '#d8d4e8', style: 0, top: '#3aa7f0', legs: '#4a4468' } },
  { id: 'nan', name: 'Nan', plays: 'tambourine', skill: 1, max: 4, charm: 5, level: 6, line: "Somebody's nan. Nobody knows whose.", quirk: { rush: 2 }, quirkText: 'Sales rush lasts x2', look: { skin: '#f0b083', hair: '#d8d4e8', style: 2, top: '#ff8fb8', legs: '#5b3a4a' } },
  { id: 'olive', name: 'Olive', plays: 'bongos', skill: 2, max: 4, charm: 3, level: 6, line: 'Practices at 4 am. Sorry.', quirk: { learn: 2 }, quirkText: 'Learns x2', look: { skin: '#8f5636', hair: '#3aa7f0', style: 5, top: '#a06bf0', legs: '#3f4a80' } },
  { id: 'bex', name: 'Bex', plays: 'electric', skill: 3, max: 5, charm: 3, level: 8, line: 'Only solos. Even in conversation.', quirk: { solo: 2 }, quirkText: '+2 Sound if the only strings', look: { skin: '#f0b083', hair: '#e2603b', style: 2, top: '#3b3350', legs: '#3f4a80' } },
  { id: 'vic', name: 'Vic', plays: 'electric', skill: 4, max: 5, charm: 1, level: 8, line: 'Asked to leave three villages. One was next door.', quirk: { crowd: 2 }, quirkText: '+2 Sound for crowds over 50', look: { skin: '#6b3f2a', hair: '#58b75a', style: 3, top: '#ff6a5a', legs: '#4a4468' } },
  // anyone answers only once the shop with their favorite is open
  { id: 'gus', name: 'Gus', plays: 'tuba', skill: 4, max: 5, charm: 3, level: 9, line: 'Names every tuba. This one is Karen.', quirk: { fan: 'brass' }, quirkText: '+1 Sound per brass player', look: { skin: '#8f5636', hair: '#3b2a3f', style: 2, top: '#3aa7f0', legs: '#4a4468' } },
  { id: 'juno', name: 'Juno', plays: 'trumpet', skill: 2, max: 5, charm: 5, level: 9, line: 'Announces own arrival. With the trumpet.', quirk: { fame: .1 }, quirkText: '+10% fame', look: { skin: '#c98253', hair: '#58b75a', style: 0, top: '#f4f1ff', legs: '#5b3a4a' } },
  { id: 'bea', name: 'Bea', plays: 'trombone', skill: 3, max: 4, charm: 2, level: 9, line: 'Needs more room than anyone else. Takes it.', quirk: { short: .2 }, quirkText: 'Shows take 20% less time', look: { skin: '#f0b083', hair: '#e2603b', style: 5, top: '#58b75a', legs: '#7a5a3a' } },
  { id: 'pip', name: 'Pip', plays: 'sax', skill: 3, max: 5, charm: 5, level: 11, line: 'Winks mid-solo. Has walked off a stage.', quirk: { fame: .15 }, quirkText: '+15% fame', look: { skin: '#6b3f2a', hair: '#f2b33d', style: 6, top: '#ff8fb8', legs: '#7a5a3a' } },
  { id: 'opal', name: 'Opal', plays: 'clarinet', skill: 4, max: 5, charm: 2, level: 11, line: 'Taught by a snake. The snake was stricter.', quirk: { coach: 2 }, quirkText: 'Everyone learns x2', look: { skin: '#ffd3ae', hair: '#3b2a3f', style: 1, top: '#4a4468', legs: '#3f4a80' } },
  { id: 'wim', name: 'Wim', plays: 'recorder', skill: 1, max: 5, charm: 4, level: 11, line: 'Only plays Hot Cross Buns. It is devastating.', quirk: { fan: 'strings' }, quirkText: '+1 Sound per string player', look: { skin: '#f0b083', hair: '#f2b33d', style: 0, top: '#38c7c0', legs: '#5b3a4a' } },
];
export const MEMBERS: Record<string, Member> = Object.fromEntries(CAST.map(m => [m.id, m]));

/** Dot and Moe always come first. They turn up as customers from this Fame Level. */
export const FOUNDERS = ['dot', 'moe'], REGULARS_LEVEL = 3;
export const BIG_CROWD = 50;
/** Each point of charm on stage adds this much to the fame of a show. */
export const CHARM_FAME = .02;
/** One point of practice per this many seconds of show, and the points needed to leave each skill level, from level 1. */
export const PRACTICE_SECONDS = 300, PRACTICE = [2, 3, 7, 13];

/** Stage spots to begin with. The sofa has room for everybody. */
export const FIRST_SPOTS = 2;
/** Stage spots after the first two, and setlist slots after the first. */
export const SPOTS_FOR_SALE = [{ cost: 6000, level: 6 }, { cost: 30000, level: 7 }, { cost: 60000, level: 10 }], SLOTS_FOR_SALE = [4000, 15000];
export const MAX_SPOTS = FIRST_SPOTS + SPOTS_FOR_SALE.length, MAX_SLOTS = 1 + SLOTS_FOR_SALE.length;

export const POSTER_COST = 1000, POSTER_GROWTH = 4, POSTER_MAX = 16000, POSTER_SECONDS = 600, POSTER_ANSWERS = 3;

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
