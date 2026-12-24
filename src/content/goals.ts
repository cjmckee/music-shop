// One goal is shown at a time. The list is the tutorial first and a source of rewards later.
// 'count' goals start counting when they appear. The others look at the shop, so work already done counts.

export type GoalTest =
  | { kind: 'count'; stat: 'helped' | 'ordered' | 'unpacked' | 'sold' | 'tuned' | 'visitors'; n: number }
  | { kind: 'product'; id: string }
  | { kind: 'department'; id: string }
  | { kind: 'upgrades'; n: number }
  /** This many products at this grade or better. */
  | { kind: 'grade'; grade: number; n: number }
  | { kind: 'fame'; level: number }
  /** This one product at this grade or better. */
  | { kind: 'quality'; id: string; grade: number }
  /** At least one repair in this many shops. */
  | { kind: 'repairs'; n: number };

export interface Goal {
  text: string;
  hint: string;
  test: GoalTest;
  cash: number;
  fame: number;
}

const HELP = 'Tap a customer with a speech bubble, then pick what they are describing.';

// Saves remember a goal by its position. Add new ones at the end, or shift old saves in src/sim/save.ts.
export const GOALS: Goal[] = [
  { text: 'Help your first customer', hint: HELP, test: { kind: 'count', stat: 'helped', n: 1 }, cash: 20, fame: 2 },
  { text: 'Order more ukuleles', hint: 'Tap a shelf to see what you can order.', test: { kind: 'count', stat: 'ordered', n: 1 }, cash: 20, fame: 2 },
  { text: 'Unpack the delivery', hint: 'The van is on its way. Tap the crate when it lands.', test: { kind: 'count', stat: 'unpacked', n: 1 }, cash: 30, fame: 3 },
  { text: 'Help 3 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 3 }, cash: 40, fame: 5 },
  { text: 'Start selling acoustic guitars', hint: 'Tap a shelf, then unlock the acoustic guitar.', test: { kind: 'product', id: 'acoustic' }, cash: 60, fame: 5 },
  { text: 'Upgrade the Strings shop', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 1 }, cash: 60, fame: 5 },
  { text: 'Raise an instrument to Standard', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 1, n: 1 }, cash: 80, fame: 8 },
  { text: 'Sell 25 instruments', hint: 'Keep the shelves full and customers do the rest.', test: { kind: 'count', stat: 'sold', n: 25 }, cash: 80, fame: 8 },
  { text: 'Start selling electric guitars', hint: 'Tap a shelf, then unlock the electric guitar.', test: { kind: 'product', id: 'electric' }, cash: 120, fame: 10 },
  { text: 'Tune a guitar', hint: 'Look for a customer holding a sad guitar.', test: { kind: 'count', stat: 'tuned', n: 1 }, cash: 80, fame: 8 },
  { text: 'Reach fame level 4', hint: 'Every sale earns fame. Helping people earns more.', test: { kind: 'fame', level: 4 }, cash: 150, fame: 10 },
  { text: 'Buy 3 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 3 }, cash: 200, fame: 10 },
  { text: 'Help 10 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 10 }, cash: 200, fame: 10 },
  { text: 'Welcome a special visitor', hint: 'Look for a gold star above someone on the street. They drop by every few minutes.', test: { kind: 'count', stat: 'visitors', n: 1 }, cash: 250, fame: 10 },
  { text: 'Open the Percussion shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'percussion' }, cash: 400, fame: 20 },
  { text: 'Start selling bongos', hint: 'Tap a shelf in Percussion, then unlock them.', test: { kind: 'product', id: 'bongos' }, cash: 300, fame: 15 },
  { text: 'Reach fame level 5', hint: 'Every sale earns fame. Helping people earns more.', test: { kind: 'fame', level: 5 }, cash: 400, fame: 15 },
  { text: 'Sell 100 instruments', hint: 'Keep the shelves full and customers do the rest.', test: { kind: 'count', stat: 'sold', n: 100 }, cash: 500, fame: 20 },
  { text: 'Start selling drum kits', hint: 'Tap a shelf in Percussion, then unlock the drum kit.', test: { kind: 'product', id: 'drums' }, cash: 800, fame: 25 },
  { text: 'Buy 12 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 12 }, cash: 1500, fame: 30 },
  { text: 'Raise 3 instruments to Pro', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 2, n: 3 }, cash: 2500, fame: 40 },
  { text: 'Offer a Custom instrument', hint: 'Custom is the best quality there is. Klaus is waiting.', test: { kind: 'grade', grade: 3, n: 1 }, cash: 4000, fame: 50 },
  { text: 'Repair 5 things', hint: 'Look for customers holding something broken.', test: { kind: 'count', stat: 'tuned', n: 5 }, cash: 1000, fame: 40 },
  { text: 'Help 25 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 25 }, cash: 1500, fame: 40 },
  { text: 'Buy 24 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 24 }, cash: 2000, fame: 50 },
  { text: 'Open the Brass shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'brass' }, cash: 3000, fame: 60 },
  { text: 'Repair something in 3 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 3 }, cash: 3000, fame: 60 },
  { text: 'Start selling trombones', hint: 'Tap a shelf in Brass, then unlock the trombone.', test: { kind: 'product', id: 'trombone' }, cash: 4000, fame: 80 },
  { text: 'Start selling tubas', hint: 'Tap a shelf in Brass, then unlock the tuba.', test: { kind: 'product', id: 'tuba' }, cash: 5000, fame: 80 },
  { text: 'Raise 6 instruments to Custom', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 3, n: 6 }, cash: 6000, fame: 100 },
  { text: 'Buy 30 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 30 }, cash: 8000, fame: 100 },
  { text: 'Raise the tuba to Pro', hint: 'Tap a shelf in Brass, open Upgrades, then look under Quality.', test: { kind: 'quality', id: 'tuba', grade: 2 }, cash: 10000, fame: 150 },
  { text: 'Help 100 customers', hint: HELP, test: { kind: 'count', stat: 'helped', n: 100 }, cash: 10000, fame: 200 },
  { text: 'Buy 45 upgrades', hint: 'Tap a shelf, then open Upgrades.', test: { kind: 'upgrades', n: 45 }, cash: 15000, fame: 250 },
  { text: 'Open the Woodwind shop', hint: 'Swipe left to the empty lot next door.', test: { kind: 'department', id: 'woodwind' }, cash: 15000, fame: 300 },
  { text: 'Repair something in 4 shops', hint: 'Look for customers holding something broken.', test: { kind: 'repairs', n: 4 }, cash: 15000, fame: 300 },
  { text: 'Start selling clarinets', hint: 'Tap a shelf in Woodwind, then unlock the clarinet.', test: { kind: 'product', id: 'clarinet' }, cash: 20000, fame: 400 },
  { text: 'Start selling saxophones', hint: 'Tap a shelf in Woodwind, then unlock the saxophone.', test: { kind: 'product', id: 'sax' }, cash: 30000, fame: 500 },
  { text: 'Raise 12 instruments to Custom', hint: 'Tap a shelf, open Upgrades, then look under Quality.', test: { kind: 'grade', grade: 3, n: 12 }, cash: 50000, fame: 800 },
];

/** The noise in the garage takes over the shop's goal bar until the band has a name. Paid at once. */
export const NOISE_GOAL = { text: 'Find out what that noise is', cash: 500, fame: 20 };

// The band has a list of its own, so nobody has to finish the shop's goals first. Work already done always counts,
// so no goal can become impossible.
export type BandTest =
  | { kind: 'count'; stat: 'shows' | 'songs' | 'gifts' | 'recruits' }
  /** 4 stars there, which opens the next one. */
  | { kind: 'venue'; id: string }
  /** Someone else has taken a founder's place on stage. */
  | { kind: 'replace' };
export interface BandGoal { text: string; hint: string; test: BandTest; cash: number; fame: number }

const BETTER = 'Tap someone to give them a better instrument, and write songs.';
export const BAND_GOALS: BandGoal[] = [
  { text: 'Play your first show', hint: 'Tap Play a show.', test: { kind: 'count', stat: 'shows' }, cash: 500, fame: 20 },
  { text: 'Write a song', hint: 'Tap Write a song.', test: { kind: 'count', stat: 'songs' }, cash: 600, fame: 25 },
  { text: 'Give someone a better instrument', hint: 'Tap someone in the band.', test: { kind: 'count', stat: 'gifts' }, cash: 600, fame: 25 },
  { text: 'Get 4 stars at the shop floor', hint: BETTER, test: { kind: 'venue', id: 'floor' }, cash: 800, fame: 40 },
  { text: 'Get 4 stars at the backyard party', hint: BETTER, test: { kind: 'venue', id: 'yard' }, cash: 1500, fame: 60 },
  { text: 'Find a third member', hint: 'Put up a poster. People answer from fame level 6.', test: { kind: 'count', stat: 'recruits' }, cash: 1500, fame: 60 },
  { text: 'Get 4 stars at the coffee shop', hint: BETTER, test: { kind: 'venue', id: 'coffee' }, cash: 2000, fame: 80 },
  { text: 'Replace Dot or Moe', hint: 'Someone else on stage, one of them on the sofa.', test: { kind: 'replace' }, cash: 3000, fame: 80 },
  { text: 'Get 4 stars at the corner bar', hint: BETTER, test: { kind: 'venue', id: 'bar' }, cash: 5000, fame: 120 },
];
