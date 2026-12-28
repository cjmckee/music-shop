import type { Look } from '../art/people.ts';
import { SHOPS } from './shops.ts';

// The band: one musician for each shop, who joins when it opens, and the words and prices around them.

/** One small bonus. It only counts while that person is on stage. */
export interface Quirk {
  /** Share added to the fame or cash of every show. */
  fame?: number; cash?: number;
  /** More tries at every new song. */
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
/**
 * Chance in percent that one try at a song gets 1 to 5 stars, by the average skill on stage from 1 to MAX_SKILL. Between
 * two whole numbers it is a mix of both rows. The band has one try, and Wim and every level of the tape recorder add one. The best counts, and the
 * minigame can add a star on top.
 */
export const SONG_ODDS = [[55, 33, 10, 2, 0], [36, 37, 20, 6, 1], [21, 34, 29, 12, 4], [11, 27, 35, 19, 8], [6, 20, 36, 25, 13]];
/** What the songwriting game is worth: the share of the notes it takes, and the percent chance of one more star, before the rhyme book. */
export const SCORES = [{ name: 'Shaky', from: 0, chance: 10 }, { name: 'Good', from: .5, chance: 30 }, { name: 'Great', from: .85, chance: 50 }];
/** What the tape recorder adds, one for each level. */
export const TAKES = ['Take two', 'Take three'];
/** Notes lost by a tap where there is none. Otherwise tapping everything all the time would be the best way to play. */
export const WRONG_TAP = .5;
/** A song with this many stars is a hit. */
export const HIT = 5;
/** A song loses a star every this many shows it is played at, this many at most. */
export const WEAR_SHOWS = 6, MAX_WEAR = 2;
/** Every star in the setlist adds this many percent to Sound. */
export const SONG_SOUND = 5;
export const FIRST_SONG = 'The Fridge Hum';
/** Short enough for the setlist on the smallest phone. When all have been used, they come back with a 2 behind them. */
export const SONGS = [
  'Parking Ticket Ballad', 'Moist Handshake', 'My Cat Has a Lawyer', 'Two Left Sandals', 'Ode to a Broken Lift', 'Kevin (Give It Back)', 'Soup Weather', 'I Tuned It Yesterday',
  'Low Battery Love', 'The Wrong Bus', 'Nobody Asked, Brenda', 'Wet Sock Blues', 'Reply All', 'Eleven Spoons', 'That Was Not My Dog', 'Free Trial Heart',
  'The Plumber Never Called', 'Slow Dance with a Trolley', 'Nine Percent Rain', 'Left on the Roof Rack', 'Who Ate the Setlist?', 'Goodnight, Photocopier', 'Allergic to June', 'One Glove',
  'Terms and Conditions', 'The Duck Knows', 'Middle Seat', 'Lukewarm', 'My Other Van Also Broke', 'Password Needs a Number', 'Please Hold', 'Beige Alert',
  'A Bee in the Tuba', 'Sorry About the Fence', 'Half a Sandwich', 'Waltz for a Lost Remote', 'Best Before Tuesday', 'Unexpected Item', 'Gary Has the Keys', 'Third Floor, No Lift',
  'Laminated', 'You Again', 'Polite Applause', 'Crumbs', 'Drive Slowly, There Is Cake', 'Mostly Harmony', 'Everyone Forgot the Bridge', 'Ballad of the Spare Chair',
  'It Was Like That Already', 'Mild Panic', 'No Socks, No Service', 'The Goose Is Back', 'Four Chords and a Fine', 'Dad Found the Drums', 'Umbrella for One', 'Tuesday Again',
  'Out of Office', 'Small Boat, Big Piano', 'The Cat Counted Us In', 'Ask Me After Soup',
  'Wrong Key, Right Door', 'Cold Toast Serenade', 'Borrowed Tent', 'Nobody Saw the Swan', 'Seven Left Gloves', 'The Kettle Knows', 'Half Price Moon', 'Do Not Bend',
  'Sit Down, Gerald', 'Rain Check, Again', 'Two Chairs, One Cushion', 'The Neighbors Voted', 'Cheese Before Midnight', 'Load-Bearing Tambourine', 'My Dentist Can Dance', 'A Very Long Receipt',
  'The Pigeon Was First', 'Microwave Sunrise', 'Forty Minutes to Dave', 'No Ball Games', 'Batteries Not Included', 'The Other Umbrella', 'Wipe Your Feet', 'Slightly Used Heart',
  'Press Nine for Love', 'The Sofa Wins', 'Keep Refrigerated', 'Banjo in the Bath', 'I Waved at a Stranger', 'Shake Well Before Use', 'Grandma Plays Bass', 'Not My Casserole',
  'The Map Was Upside Down', 'Late Fee Lullaby', 'Who Fed the Drummer?', 'Wrong Birthday Cake', 'The Moth Got In', 'Mind the Accordion', 'Thursday Took My Hat', 'One More Biscuit',
  'The Printer Is Crying', 'Assembly Required', 'Who Moved the Ladder?', 'Pickle Jar Promise', 'Squeaky Shopping Cart', 'Hello, Traffic Cone', 'Everything Is Damp', 'Do Not Feed the Tenor',
  'Spare Key, Wrong Frog', 'Bring Your Own Spoon', 'The Clock Is Wrong', 'Asleep in Aisle Four', 'Twelve Unread Messages', 'The Goldfish Remembers', 'Hold My Triangle', 'Knock Twice, Then Leave',
  'Emergency Karaoke', 'Caution: Wet Floor', 'Elbow Room', 'The Van Smells of Onions',
];

/** What the band says about a new song with 1 to 5 stars. */
export const SONG_LINES = ['It exists.', 'It has a beginning, a middle and a point where it stops.', 'The chorus is good. The rest is near the chorus.', 'Catchy. Someone will hate you for it by Friday.', 'A masterpiece. Nobody will understand it for years.'];

export const BAND_NAMES = ['The Loose Strings', 'Dad and the Discounts', 'Final Clearance', 'The Refund Policy', 'Ask for a Manager', 'Slightly Flat', 'The Extended Warranty', 'Garage Sale', 'No Refunds', 'The Lost Receipts'];
export const NAME_LENGTH = 24;
