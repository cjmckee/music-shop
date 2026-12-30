// One goal is shown at a time. The list is the tutorial first and a source of rewards later.
// 'count' goals start counting when they appear, except with 'ever'. The others look at the shop, so work already done counts.

import { FINDS } from './finds.ts';
import { GENRES } from './genres.ts';
import { SHOPS } from './shops.ts';
import { ALL_CARDS } from './tours.ts';
import { SHOP_NAME } from './names.ts';

export type GoalTest =
  | { kind: 'count'; stat: 'helped' | 'ordered' | 'unpacked' | 'sold' | 'tuned' | 'visitors'; n: number; /** Counts from the start of the game, so work already done counts too. */ ever?: true }
  | { kind: 'product'; id: string }
  | { kind: 'department'; id: string }
  | { kind: 'upgrades'; n: number }
  /** This many products at this grade or better. */
  | { kind: 'grade'; grade: number; n: number }
  | { kind: 'fame'; level: number }
  /** This one product at this grade or better. */
  | { kind: 'quality'; id: string; grade: number }
  /** At least one repair in this many shops. */
  | { kind: 'repairs'; n: number }
  /** Somebody hired in this many shops. */
  | { kind: 'staff'; n: number }
  /** A second van in this many shops. */
  | { kind: 'vans'; n: number }
  /** Anything from the kiosk. */
  | { kind: 'kiosk' }
  /** This many rare finds. */
  | { kind: 'finds'; n: number }
  /** One of them in a shop window. */
  | { kind: 'onShow' };

export interface Goal {
  text: string;
  hint: string;
  test: GoalTest;
  cash: number;
  fame: number;
}

const FLYER = 'Get 4 or 5 stars at the coffee shop or anywhere bigger, and the band brings home a flyer.';
const HELP = 'Tap a customer with a speech bubble, then pick what they are describing.';

// Saves remember a goal by its position. Add new ones at the end, or shift old saves in src/sim/save.ts.
export const GOALS: Goal[] = [
  { text: 'Help your first customer', hint: HELP, test: { kind: 'count', stat: 'helped', n: 1 }, cash: 20, fame: 2 },
  { text: 'Order more ukuleles', hint: 'Tap a shelf to see what you can order.', test: { kind: 'count', stat: 'ordered', n: 1 }, cash: 20, fame: 2 },
  { text: 'Unpack the delivery', hint: 'The van is on its way. Tap the crate when it lands.', test: { kind: 'count', stat: 'unpacked', n: 1 }, cash: 30, fame: 3 },
  { text: 'Help 3 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 3 }, cash: 40, fame: 5 },
  { text: 'Start selling acoustic guitars', hint: 'Tap a shelf, then unlock the acoustic guitar.', test: { kind: 'product', id: 'acoustic' }, cash: 60, fame: 5 },
  { text: `Upgrade ${SHOP_NAME.strings}`, hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 1 }, cash: 60, fame: 5 },
  { text: 'Raise an instrument to Standard', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 1, n: 1 }, cash: 80, fame: 8 },
  { text: 'Sell 25 instruments', hint: 'Keep the shelves full and customers do the rest.', test: { kind: 'count', stat: 'sold', n: 25 }, cash: 80, fame: 8 },
  { text: 'Start selling electric guitars', hint: 'Tap a shelf, then unlock the electric guitar.', test: { kind: 'product', id: 'electric' }, cash: 120, fame: 10 },
  { text: 'Tune a guitar', hint: 'Look for a customer holding a sad guitar.', test: { kind: 'count', stat: 'tuned', n: 1 }, cash: 80, fame: 8 },
  { text: 'Reach fame level 4', hint: 'Every sale earns fame. Helping people earns more.', test: { kind: 'fame', level: 4 }, cash: 150, fame: 10 },
  { text: 'Buy 3 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 3 }, cash: 200, fame: 10 },
  { text: `Open ${SHOP_NAME.percussion}`, hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'percussion' }, cash: 400, fame: 20 },
  { text: 'Start selling bongos', hint: `Tap a shelf in ${SHOP_NAME.percussion}, then unlock them.`, test: { kind: 'product', id: 'bongos' }, cash: 300, fame: 15 },
  { text: 'Help 5 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 5 }, cash: 200, fame: 10 },
  { text: 'Reach fame level 5', hint: 'Every sale earns fame. Helping people earns more.', test: { kind: 'fame', level: 5 }, cash: 400, fame: 15 },
  { text: 'Welcome a special visitor', hint: 'Look for a gold star above someone on the street. They drop by every few minutes.', test: { kind: 'count', stat: 'visitors', n: 1, ever: true }, cash: 250, fame: 10 },
  { text: 'Sell 100 instruments', hint: 'Keep the shelves full and customers do the rest.', test: { kind: 'count', stat: 'sold', n: 100 }, cash: 500, fame: 20 },
  { text: 'Start selling drum kits', hint: `Tap a shelf in ${SHOP_NAME.percussion}, then unlock the drum kit.`, test: { kind: 'product', id: 'drums' }, cash: 800, fame: 25 },
  { text: 'Buy 12 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 12 }, cash: 1500, fame: 30 },
  { text: 'Buy something at the kiosk', hint: 'It is on the other side of the garage.', test: { kind: 'kiosk' }, cash: 2000, fame: 30 },
  { text: 'Raise 3 instruments to Pro', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 2, n: 3 }, cash: 2500, fame: 40 },
  { text: 'Offer a Custom instrument', hint: 'Custom is the best quality money can buy. Klaus is waiting.', test: { kind: 'grade', grade: 3, n: 1 }, cash: 4000, fame: 50 },
  { text: 'Repair 5 things', hint: 'Look for customers holding something broken.', test: { kind: 'count', stat: 'tuned', n: 5 }, cash: 1000, fame: 40 },
  { text: 'Help 15 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 15 }, cash: 1500, fame: 40 },
  { text: 'Buy 24 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 24 }, cash: 2000, fame: 50 },
  { text: `Open ${SHOP_NAME.brass}`, hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'brass' }, cash: 3000, fame: 60 },
  { text: 'Wake somebody up', hint: 'Tap somebody asleep at the counter.', test: { kind: 'staff', n: 1 }, cash: 3000, fame: 60 },
  { text: 'Repair something in 3 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 3 }, cash: 3000, fame: 60 },
  { text: 'Start selling trombones', hint: `Tap a shelf in ${SHOP_NAME.brass}, then unlock the trombone.`, test: { kind: 'product', id: 'trombone' }, cash: 4000, fame: 80 },
  { text: 'Start selling tubas', hint: `Tap a shelf in ${SHOP_NAME.brass}, then unlock the tuba.`, test: { kind: 'product', id: 'tuba' }, cash: 5000, fame: 80 },
  { text: 'Buy a second van', hint: 'Tap a shelf, open Upgrades, and make the van as fast as it gets.', test: { kind: 'vans', n: 1 }, cash: 5000, fame: 90 },
  { text: 'Raise 6 instruments to Custom', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 3, n: 6 }, cash: 6000, fame: 100 },
  { text: 'Buy 30 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 30 }, cash: 8000, fame: 100 },
  { text: 'Raise the tuba to Pro', hint: `Tap a shelf in ${SHOP_NAME.brass}, open Upgrades, then look under Quality.`, test: { kind: 'quality', id: 'tuba', grade: 2 }, cash: 10000, fame: 150 },
  ...SHOPS.flatMap(s => s.goals),
];

/** The noise in the garage takes over the shop's goal bar until the band has a name. Paid at once. */
// The Book has a goal of its own, next to those of the shop and the band, because finds start long before the shop's list ends.
// Each pays about half of one dig at the table it takes to get there. Saves remember these by position too.
export const BOOK_GOALS: Goal[] = [
  { text: 'Find something at the flea market', hint: FLYER, test: { kind: 'finds', n: 1 }, cash: 25000, fame: 500 },
  { text: 'Put a find in a shop window', hint: 'Tap something you found.', test: { kind: 'onShow' }, cash: 25000, fame: 500 },
  { text: 'Find 12 things for the Book', hint: FLYER, test: { kind: 'finds', n: 12 }, cash: 500000, fame: 6000 },
  { text: `Find all ${FINDS.length} things for the Book`, hint: FLYER, test: { kind: 'finds', n: FINDS.length }, cash: 10000000, fame: 60000 },
];

export const NOISE_GOAL = { text: 'Find out what that noise is', cash: 500, fame: 20 };

// The band has a list of its own, so nobody has to finish the shop's goals first. Work already done always counts,
// so no goal can become impossible.
export type BandTest =
  | { kind: 'count'; stat: 'shows' | 'songs' | 'gifts' }
  /** 4 stars there, which opens the next one. */
  | { kind: 'venue'; id: string }
  /** This many people in the band. */
  | { kind: 'members'; n: number }
  /** Anything for the garage. */
  | { kind: 'gear' }
  /** This many different genres played. */
  | { kind: 'genres'; n: number }
  /** A song with 5 stars. */
  | { kind: 'hit' }
  /** This many finished albums. */
  | { kind: 'albums'; n: number }
  /** The first one, counted in songs. */
  | { kind: 'album' }
  /** One more place on the stage than they began with. */
  | { kind: 'spot' }
  /** Back from any tour. */
  | { kind: 'tour' }
  /** This many different postcards. */
  | { kind: 'cards'; n: number };
export interface BandGoal { text: string; hint: string; test: BandTest; cash: number; fame: number }

const BETTER = 'Better instruments, better songs, and boxes. Tap Sound to plug those in.';
const ALBUM = 'Old songs go on an album when a new one takes their place. Keep writing.';
const RECORD = 'Tap the record to see which instruments go together.';
export const BAND_GOALS: BandGoal[] = [
  { text: 'Play your first show', hint: 'Tap Play a show.', test: { kind: 'count', stat: 'shows' }, cash: 500, fame: 20 },
  { text: 'Write a song', hint: 'Tap Write a song.', test: { kind: 'count', stat: 'songs' }, cash: 600, fame: 25 },
  { text: 'Give someone a better instrument', hint: 'Tap someone in the band.', test: { kind: 'count', stat: 'gifts' }, cash: 600, fame: 25 },
  { text: 'Get 4 stars at the shop floor', hint: BETTER, test: { kind: 'venue', id: 'floor' }, cash: 800, fame: 40 },
  { text: 'Get 4 stars at the backyard party', hint: BETTER, test: { kind: 'venue', id: 'yard' }, cash: 1500, fame: 60 },
  { text: 'Find a genre', hint: RECORD, test: { kind: 'genres', n: 1 }, cash: 1500, fame: 60 },
  { text: 'Find a third member', hint: 'Every new shop comes with a musician.', test: { kind: 'members', n: 3 }, cash: 1500, fame: 60 },
  { text: 'Make a stage spot', hint: 'Tap the crates with a price on them, beside the band.', test: { kind: 'spot' }, cash: 2000, fame: 80 },
  { text: 'Get 4 stars at the coffee shop', hint: BETTER, test: { kind: 'venue', id: 'coffee' }, cash: 2000, fame: 80 },
  { text: 'Finish an album', hint: ALBUM, test: { kind: 'album' }, cash: 2000, fame: 80 },
  { text: 'Buy something for the garage', hint: 'Tap Upgrades, next to the name of the band.', test: { kind: 'gear' }, cash: 2000, fame: 80 },
  { text: 'Find a fourth member', hint: 'Every new shop comes with a musician.', test: { kind: 'members', n: 4 }, cash: 3000, fame: 80 },
  { text: 'Get 4 stars at the corner bar', hint: BETTER, test: { kind: 'venue', id: 'bar' }, cash: 5000, fame: 120 },
  { text: 'Get 4 stars at the music club', hint: BETTER, test: { kind: 'venue', id: 'club' }, cash: 30000, fame: 3000 },
  { text: 'Go on a tour', hint: 'Tap Play a show, then Tours.', test: { kind: 'tour' }, cash: 30000, fame: 3000 },
  { text: 'Find 5 genres', hint: RECORD, test: { kind: 'genres', n: 5 }, cash: 30000, fame: 3000 },
  { text: 'Get 4 stars at the town hall', hint: BETTER, test: { kind: 'venue', id: 'hall' }, cash: 150000, fame: 10000 },
  { text: 'Get 4 stars at the county fair', hint: BETTER, test: { kind: 'venue', id: 'fair' }, cash: 500000, fame: 30000 },
  { text: `Find all ${GENRES.length} genres`, hint: RECORD, test: { kind: 'genres', n: GENRES.length }, cash: 1000000, fame: 60000 },
  { text: 'Write a hit', hint: 'Tap Write a song. A hit has 5 stars.', test: { kind: 'hit' }, cash: 150000, fame: 10000 },
  { text: 'Finish 5 albums', hint: ALBUM, test: { kind: 'albums', n: 5 }, cash: 1000000, fame: 60000 },
  { text: 'Get 4 stars at the concert hall', hint: BETTER, test: { kind: 'venue', id: 'concert' }, cash: 1500000, fame: 100000 },
  { text: 'Get 4 stars at the stadium', hint: BETTER, test: { kind: 'venue', id: 'stadium' }, cash: 5000000, fame: 300000 },
  { text: 'Get 4 stars at the radio session', hint: BETTER, test: { kind: 'venue', id: 'radio' }, cash: 15000000, fame: 900000 },
  { text: 'Get 4 stars at the festival', hint: BETTER, test: { kind: 'venue', id: 'festival' }, cash: 50000000, fame: 3000000 },
  { text: `Collect all ${ALL_CARDS} postcards`, hint: 'Every tour brings two, until you have them all.', test: { kind: 'cards', n: ALL_CARDS }, cash: 50000000, fame: 3000000 },
];
