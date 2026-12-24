// Everything the shop sells. To add a product or a department, add an entry here
// and its art in src/art. Prices and times are tuned with `npm run balance`.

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
  cost: number;
  products: Product[];
  /** Cost of each level of the three upgrades. */
  upgradeBase: number;
  colors: { wall: string; stripe: string; trim: string };
}

export const DEPARTMENTS: Department[] = [
  {
    id: 'strings', name: 'Strings', cost: 0, upgradeBase: 90,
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
        ],
      },
    ],
  },
  {
    id: 'percussion', name: 'Percussion', cost: 3200, upgradeBase: 500,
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
        ],
      },
    ],
  },
  {
    id: 'brass', name: 'Brass', cost: 25000, upgradeBase: 2000,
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
  {
    id: 'woodwind', name: 'Woodwind', cost: 90000, upgradeBase: 6000,
    colors: { wall: '#b5e8b0', stripe: '#9fdc9c', trim: '#3a9455' },
    products: [
      {
        id: 'recorder', name: 'Recorder', buy: 110, sell: 200, batch: 15, delivery: 90, interval: 15, unlock: 0, gradeCost: 2400,
        blurb: 'Hot Cross Buns is factory-installed.',
        clues: [
          'I teach thirty children. They will all play it at once. Pray for me.',
          'I want the first thing anyone ever learns, and the last thing anyone wants to hear.',
          'A plain tube with holes. No metal, no buttons, no dignity.',
          'I have one song in me and it is Hot Cross Buns.',
        ],
      },
      {
        id: 'clarinet', name: 'Clarinet', buy: 480, sell: 850, batch: 12, delivery: 720, interval: 45, unlock: 50000, gradeCost: 10000,
        blurb: 'Squeaks are a feature.',
        clues: [
          'Something long, black and elegant that squeaks. Like my cat.',
          'I need a straight black stick with silver bits. I own a cape.',
          'I want to charm a snake, but in an orchestra.',
          'Black, thin and very serious. I would also like the instrument to match me.',
        ],
      },
      {
        id: 'sax', name: 'Saxophone', buy: 1900, sell: 3300, batch: 10, delivery: 1200, interval: 135, unlock: 130000, gradeCost: 36000,
        blurb: 'Fog not included.',
        clues: [
          'I stand under streetlights a lot. I need something curvy and jazzy.',
          'I want to walk out of the fog and be smooth at people.',
          'It is golden, it is bent, and it winks at you. You know the one.',
          'I am a detective. It is always raining. What do I play by the window?',
        ],
      },
    ],
  },
];

/** The next lot on the street. Shown as an outline until its milestone arrives. */
export const NEXT_LOT = { id: 'keys', name: 'Keys' };

export const PRODUCTS: Record<string, Product> = Object.fromEntries(DEPARTMENTS.flatMap(d => d.products.map(p => [p.id, p])));
