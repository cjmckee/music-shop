// Where the band can play, in order. Four stars at one opens the next. Every new venue must follow two rules,
// checked in tests/band.test.ts: 2 stars need more Sound than 4 stars at the venue before, and its fame per
// minute is about 2.5 times higher. Each needs a picture in src/art/sprites.ts.

export interface Venue {
  id: string; name: string; crowd: number;
  /** Length of a show in seconds, and what it costs to get there. */
  time: number; cost: number;
  /** What a show with 1 star brings in. */
  cash: number; fame: number;
  /** Sound needed for 1, 2, 3, 4 and 5 stars. */
  sound: [number, number, number, number, number];
  /** The sign on the garage door while they are out. */
  sign: [string, string];
  /** What people said, and who, for 1 to 5 stars. */
  reviews: [string, string][];
}

export const VENUES: Venue[] = [
  {
    id: 'floor', name: 'Shop floor', crowd: 5, time: 300, cost: 0, cash: 200, fame: 20, sound: [0, 5, 7, 9, 11], sign: ['Playing', 'in the shop'],
    reviews: [['I came in for a guitar strap. I left without one.', 'A former customer'], ['The cat stayed. That is something.', 'A man by the door'], ['They played songs. I clapped. We all did our jobs.', 'The postman'], ['I forgot what I came in for. Twice.', 'A regular'], ['I bought a drum kit. I live on a boat.', 'A woman, dancing']],
  },
  {
    id: 'yard', name: 'Backyard party', crowd: 20, time: 600, cost: 300, cash: 1000, fame: 100, sound: [0, 11, 13, 16, 19], sign: ['Out at', 'a party'],
    reviews: [['It was my birthday. I would like another one.', 'The birthday boy, 46'], ['The dog sang along. The dog was better.', 'A neighbor'], ['Good volume. The sausages turned by themselves.', 'The barbecue guy'], ['The fence is gone. Worth it.', "Someone's uncle"], ['I called the police to complain. They are still dancing.', 'Next door']],
  },
  {
    id: 'coffee', name: 'Coffee shop', crowd: 40, time: 900, cost: 1000, cash: 4000, fame: 375, sound: [0, 21, 26, 31, 37], sign: ['Out for', 'coffee'],
    reviews: [['I ordered a decaf and still could not sleep.', 'Table four'], ['I have heard worse. I live near a goose farm.', 'Table nine'], ['It went well with the carrot cake.', 'The carrot cake lady'], ['My coffee went cold and I did not care.', 'A novelist, page one'], ['I finished my novel. It is about them now.', 'A novelist']],
  },
  {
    id: 'bar', name: 'Corner bar', crowd: 100, time: 1200, cost: 3000, cash: 12000, fame: 1200, sound: [0, 37, 43, 50, 58], sign: ['At the', 'bar'],
    reviews: [['The jukebox asked for its corner back.', 'The jukebox guy'], ['Nobody threw anything good.', 'The bartender'], ['Two people cried. One of them was happy.', 'The bouncer'], ['I stopped a darts final for this.', 'The darts champion'], ['The whole bar sang. I do not serve that much.', 'The bartender']],
  },
  {
    id: 'club', name: 'Music club', crowd: 300, time: 1800, cost: 10000, cash: 40000, fame: 4500, sound: [0, 58, 66, 76, 88], sign: ['On stage', 'tonight'],
    reviews: [['Bold. Loud. Brief, I hoped.', 'The Daily Noise'], ['The lights were excellent.', 'The lighting person'], ['My feet moved without permission.', 'The Daily Noise'], ['I wrote four pages. The editor kept "wow".', 'The Daily Noise'], ['I have quit my job to follow them. Please send food.', 'Formerly The Daily Noise']],
  },
];
/** This many stars opens the next venue. */
export const OPENS_NEXT = 4;
/** Each star after the first adds this much of the 1-star reward. */
export const STAR_BONUS = .5;
/** The very first show is over quickly, so a new band sees the whole loop at once. */
export const FIRST_SHOW = 60;
/** From this many stars, what the band played sells faster for a while. */
export const RUSH_STARS = 3, RUSH_SPEED = 1.5, RUSH_SECONDS = 600;
