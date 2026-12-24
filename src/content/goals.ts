// One goal is shown at a time. The list is the tutorial first and a source of rewards later.
// 'count' goals start counting when they appear. The others look at the shop, so work already done counts.

export type GoalTest =
  | { kind: 'count'; stat: 'helped' | 'ordered' | 'unpacked' | 'sold' | 'tuned' | 'visitors'; n: number }
  | { kind: 'product'; id: string }
  | { kind: 'department'; id: string }
  | { kind: 'upgrades'; n: number }
  /** This many products at this grade or better. */
  | { kind: 'grade'; grade: number; n: number }
  | { kind: 'fame'; level: number };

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
];
