// Everything the shop sells. To add a product or a department, add an entry here
// and its art in src/art. Prices and times are tuned with `npm run balance`.

import { SHOPS } from './shops.ts';
import { SHOP_NAME } from './names.ts';

export interface Product {
  id: string;
  name: string;
  /** Unit cost, unit price, units per order. */
  buy: number;
  sell: number;
  batch: number;
  /** Delivery time and average time between sales, in seconds. */
  delivery: number;
  interval: number;
  /** Cost to add it to the shelf. 0 = comes with the department. */
  unlock: number;
  /** Cost of the first quality upgrade. Later ones cost more, see grades.ts. */
  gradeCost: number;
  blurb: string;
  /** Each clue must point clearly at this one product: a wrong pick costs the sale. */
  clues: string[];
}

export interface Department {
  id: string;
  name: string;
  /** What it is, plainly. For the robots and the playtest buttons, never in the game. */
  kind: string;
  cost: number;
  /** Fame Level it takes to open. The shops earn the cash and the band is the fast way to the fame, so players need both. */
  level: number;
  products: Product[];
  /** Cost of each level of the three upgrades. */
  upgradeBase: number;
  colors: { wall: string; stripe: string; trim: string };
}

export const DEPARTMENTS: Department[] = [
  {
    id: 'strings', name: SHOP_NAME.strings, kind: 'Strings', cost: 0, level: 1, upgradeBase: 90,
    colors: { wall: '#ffb59c', stripe: '#ffa588', trim: '#d9553f' },
    products: [
      {
        id: 'ukulele', name: 'Ukulele', buy: 10, sell: 18, batch: 10, delivery: 15, interval: 8, unlock: 0, gradeCost: 120,
        blurb: 'Legally, it cannot sound sad.',
        clues: [
          'Something small and stringy for the beach. My parrot is the judge.',
          'My hands are tiny, my budget is tinier, and I want to strum.',
          'I want a guitar, but make it adorable.',
          'Four strings. I counted my fingers and that is my limit.',
          'I am going to Hawaii with hand luggage only. What can I strum there?',
          'My guitar shrank in the wash and I liked it better. Do you sell them that size?',
          'I have a flower shirt and a hammock. What tiny thing do I strum?',
          'I want to strum a sad song and have it come out happy. Four strings, very small.',
        ],
      },
      {
        id: 'acoustic', name: 'Acoustic guitar', buy: 40, sell: 70, batch: 12, delivery: 90, interval: 20, unlock: 250, gradeCost: 450,
        blurb: 'Comes with one free campfire standoff.',
        clues: [
          'I know one song and I have six strings to play it on. Where is the campfire?',
          'I want to sit on a stool and sing about my truck. No plugs.',
          'Big, wooden, six strings. I will be playing it at parties uninvited.',
          'My ex loved unplugged concerts. I will need six strings and a balcony.',
          'The power went out and I still want to show off. Six strings, please.',
          'I am moving to a cabin with no electricity. I need a big guitar and a beard.',
          'I want the big wooden guitar with a hole in it. That is where I keep my picks.',
          "I will be singing at my cousin's wedding. Nobody asked. A full-size guitar, no cable.",
        ],
      },
      {
        id: 'electric', name: 'Electric guitar', buy: 130, sell: 225, batch: 12, delivery: 360, interval: 45, unlock: 700, gradeCost: 1200,
        blurb: 'Goes to eleven. Neighbours go to court.',
        clues: [
          'My neighbours are too happy. What has strings and plugs into a huge amp?',
          'I bought leather trousers. I need the guitar that goes with them.',
          'Something with strings that I can play behind my head, near lasers.',
          'I have a power socket, long hair and a lot of feelings.',
          'I want a guitar solo so long that people go home. It needs a cable.',
          'Six strings and a volume knob, please. My mother is about to be disappointed.',
          'I want to slide across a stage on my knees. What guitar do I hold, and where do I plug it in?',
          'My guitar only wakes up one street. Do you have one with a plug?',
        ],
      },
    ],
  },
  {
    id: 'percussion', name: SHOP_NAME.percussion, kind: 'Percussion', cost: 3200, level: 4, upgradeBase: 500,
    colors: { wall: '#ffe08a', stripe: '#ffd669', trim: '#d98a1e' },
    products: [
      {
        id: 'tambourine', name: 'Tambourine', buy: 14, sell: 26, batch: 15, delivery: 30, interval: 9, unlock: 0, gradeCost: 300,
        blurb: 'Ninety percent jingle, ten percent attitude.',
        clues: [
          'I want to be in a band but I refuse to practise. Can I just shake something?',
          'Something round that jingles when I hit it on my hip.',
          'I stand next to the singer and look mysterious. What do I hold?',
          'My cat has a bell. I would like to be louder than my cat.',
          'They let me join the choir if I promise not to sing. What can I shake instead?',
          'I have one free hand and no talent. Something with tiny cymbals around the edge.',
          'I want to sound like a bag of coins that is dancing. It should be round.',
          'Everyone in the band has a job except me. I would like to jingle.',
        ],
      },
      {
        id: 'bongos', name: 'Bongos', buy: 70, sell: 125, batch: 15, delivery: 180, interval: 25, unlock: 1800, gradeCost: 1500,
        blurb: 'Poetry sold separately.',
        clues: [
          'I just bought a beret. What do I tap while reading poetry?',
          'Two little drums. One for each hand. I am a simple person.',
          'I have a poem about soup. It needs something to tap between the verses.',
          'Something I can play with my palms, between my knees, on a beach.',
          'I want two drums that fit on my lap. I already have the goatee.',
          'I lost my sticks and I am not going to look. What little drums can I play by hand?',
          'One drum is lonely. I want a small one and a slightly smaller one, stuck together.',
          'My fingers tap on every table. The cafe has asked me to bring my own little drums.',
        ],
      },
      {
        id: 'drums', name: 'Drum kit', buy: 300, sell: 520, batch: 12, delivery: 900, interval: 70, unlock: 5000, gradeCost: 5000,
        blurb: 'Some assembly. Much regret.',
        clues: [
          "A gift for my sister's kids. We are in a feud. It needs cymbals.",
          'I would like to sit down, use all four limbs and be a problem.',
          'My garage is too quiet and I have two sticks.',
          'What is the most things I can hit at once?',
          'I want to sit behind everyone else and be louder than all of them. With sticks.',
          'I have two arms, two feet and a grudge. I want a drum for each of them.',
          'My neighbour bought a leaf blower. I need cymbals, a big drum and a stool.',
          'It should fill the whole van and have a pedal that goes boom.',
        ],
      },
    ],
  },
  {
    id: 'brass', name: SHOP_NAME.brass, kind: 'Brass', cost: 25000, level: 8, upgradeBase: 2000,
    colors: { wall: '#a5d8ff', stripe: '#8fcbfb', trim: '#2a78c8' },
    products: [
      {
        id: 'trumpet', name: 'Trumpet', buy: 50, sell: 92, batch: 15, delivery: 60, interval: 14, unlock: 0, gradeCost: 1100,
        blurb: 'Three buttons, infinite confidence.',
        clues: [
          'I make dramatic entrances. Something shiny with three buttons.',
          'I need my roommates awake at 5 am. Small, loud, golden.',
          'I want to announce the king. There is no king. I will announce lunch.',
          'Three buttons is the most I can handle. It must be heard from space.',
        ],
      },
      {
        id: 'trombone', name: 'Trombone', buy: 220, sell: 390, batch: 15, delivery: 480, interval: 40, unlock: 15000, gradeCost: 4500,
        blurb: 'Please stand back. Further.',
        clues: [
          'I want to hit the person in front of me, but musically. Does it slide?',
          'I need the noise that plays when someone falls over. Wah, wah, waaah.',
          'No buttons. I do not trust buttons. I want to pull a long tube in and out.',
          'My arms are very long and nobody appreciates it. What slides?',
        ],
      },
      {
        id: 'tuba', name: 'Tuba', buy: 900, sell: 1560, batch: 12, delivery: 1200, interval: 120, unlock: 40000, gradeCost: 16000,
        blurb: 'Technically a vehicle.',
        clues: [
          'I have huge lungs and a very strong back.',
          'I want to go oompah. I want the floor to go oompah too.',
          'What is the biggest thing I can hug and blow into?',
          'I need something that also works as a bath. Low notes, please.',
        ],
      },
    ],
  },
  // later shops have a file each
  ...SHOPS.map(s => s.department),
];

/** The next lot on the street, shown as an outline until it is built. Null once the street is complete. */
export const NEXT_LOT = null as { id: string; name: string } | null;

export const PRODUCTS: Record<string, Product> = Object.fromEntries(DEPARTMENTS.flatMap(d => d.products.map(p => [p.id, p])));
