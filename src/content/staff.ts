import type { Look } from '../art/people.ts';

// Who stands at the counter of each shop, in street order. They were in the band's first cast, until every shop got one musician.
// They do nothing until they are paid. Then they unpack and restock their own shop, and never help customers: that is the fun part.

export interface Clerk { name: string; line: string; /** What it costs to hire them, once. Nobody is paid wages. */ cost: number; look: Look }

export const STAFF: Clerk[] = [
  { name: 'Theo', line: 'Knows one song. Now you do too.', cost: 2500, look: { skin: '#8f5636', hair: '#3b2a3f', style: 3, top: '#38c7c0', legs: '#7a5a3a' } },
  { name: 'Nan', line: "Somebody's nan. Nobody knows whose.", cost: 6000, look: { skin: '#f0b083', hair: '#d8d4e8', style: 2, top: '#ff8fb8', legs: '#5b3a4a' } },
  { name: 'Juno', line: 'Announces own arrival. With the trumpet.', cost: 25000, look: { skin: '#c98253', hair: '#58b75a', style: 0, top: '#f4f1ff', legs: '#5b3a4a' } },
  { name: 'Opal', line: 'Taught by a snake. The snake was stricter.', cost: 70000, look: { skin: '#ffd3ae', hair: '#3b2a3f', style: 1, top: '#4a4468', legs: '#3f4a80' } },
  { name: 'Olaf', line: 'Trained by nuns. Feared by nuns.', cost: 160000, look: { skin: '#ffd3ae', hair: '#e2603b', style: 4, top: '#4a4468', legs: '#7a5a3a' } },
  { name: 'Mags', line: 'In bed by nine. In the morning.', cost: 320000, look: { skin: '#f0b083', hair: '#d8d4e8', style: 6, top: '#a06bf0', legs: '#5b3a4a' } },
  { name: 'Hettie', line: 'Falls asleep with it in. Snores in tune.', cost: 650000, look: { skin: '#f0b083', hair: '#f2b33d', style: 1, top: '#a06bf0', legs: '#7a5a3a' } },
  { name: 'Barnaby', line: 'Hugs the cello for an hour. Then the concert is over.', cost: 1300000, look: { skin: '#6b3f2a', hair: '#d8d4e8', style: 4, top: '#2f8f83', legs: '#5b3a4a' } },
];

/** Everyone is wide awake until this many shops are open. Then they nod off, and can be hired. */
export const STAFF_SHOPS = 3;
/** The first training costs this share of hiring, and each one after it this many times the last. */
export const TRAINING_COST = .8, TRAINING_GROWTH = 1.6;
/** Each training is one more restock they do by themselves while the player is away. */
export const MAX_TRAINING = 5;
/** They restock a shelf once it is down to this share of a full order. */
export const RESTOCK_AT = .35;
