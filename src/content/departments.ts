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
];

/** The next lot on the street. Shown as an outline until its milestone arrives. */
export const NEXT_LOT = { id: 'brass', name: 'Brass' };

export const PRODUCTS: Record<string, Product> = Object.fromEntries(DEPARTMENTS.flatMap(d => d.products.map(p => [p.id, p])));
