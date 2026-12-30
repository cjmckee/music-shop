// Where the band can play, in order. Four stars at one opens the next. Every new venue must follow two rules,
// checked in tests/band.test.ts: 2 stars need more Sound than 4 stars at the venue before, and its fame per
// minute is about 2.5 times higher. Each needs a picture in src/art/sprites.ts.

export interface Venue {
  id: string; name: string; crowd: number;
  /** Length of a show in seconds. */
  time: number;
  /** What a show with 1 star brings in. The shop earns the money and the band earns the fame, so the cash is only a bonus. */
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
    id: 'floor', name: 'Shop floor', crowd: 5, time: 300, cash: 50, fame: 20, sound: [0, 6, 8, 11, 13], sign: ['Playing', 'in the shop'],
    reviews: [['I came in for a guitar strap. I left without one.', 'A former customer'], ['The cat stayed. That is something.', 'A man by the door'], ['They played songs. I clapped. We all did our jobs.', 'The postman'], ['I forgot what I came in for. Twice.', 'A regular'], ['I bought a drum kit. I live on a boat.', 'A woman, dancing']],
  },
  {
    id: 'yard', name: 'Backyard party', crowd: 20, time: 600, cash: 250, fame: 100, sound: [0, 21, 24, 29, 34], sign: ['Out at', 'a party'],
    reviews: [['It was my birthday. I would like another one.', 'The birthday boy, 46'], ['The dog sang along. The dog was better.', 'A neighbor'], ['Good volume. The sausages turned by themselves.', 'The barbecue guy'], ['The fence is gone. Worth it.', "Someone's uncle"], ['I called the police to complain. They are still dancing.', 'Next door']],
  },
  {
    id: 'coffee', name: 'Coffee shop', crowd: 40, time: 900, cash: 1000, fame: 375, sound: [0, 41, 51, 61, 72], sign: ['Out for', 'coffee'],
    reviews: [['I ordered a decaf and still could not sleep.', 'Table four'], ['I have heard worse. I live near a goose farm.', 'Table nine'], ['It went well with the carrot cake.', 'The carrot cake lady'], ['My coffee went cold and I did not care.', 'A novelist, page one'], ['I finished my novel. It is about them now.', 'A novelist']],
  },
  {
    id: 'bar', name: 'Corner bar', crowd: 100, time: 1200, cash: 3000, fame: 1200, sound: [0, 72, 83, 96, 111], sign: ['At the', 'bar'],
    reviews: [['The jukebox asked for its corner back.', 'The jukebox guy'], ['Nobody threw anything good.', 'The bartender'], ['Two people cried. One of them was happy.', 'The bouncer'], ['I stopped a darts final for this.', 'The darts champion'], ['The whole bar sang. I do not serve that much.', 'The bartender']],
  },
  {
    id: 'club', name: 'Music club', crowd: 300, time: 1800, cash: 10000, fame: 4500, sound: [0, 116, 132, 148, 163], sign: ['On stage', 'tonight'],
    reviews: [['Bold. Loud. Brief, I hoped.', 'The Daily Noise'], ['The lights were excellent.', 'The lighting person'], ['My feet moved without permission.', 'The Daily Noise'], ['I wrote four pages. The editor kept "wow".', 'The Daily Noise'], ['I have quit my job to follow them. Please send food.', 'Formerly The Daily Noise']],
  },
  {
    id: 'hall', name: 'Town hall', crowd: 800, time: 2400, cash: 35000, fame: 15000, sound: [0, 156, 168, 181, 195], sign: ['At the', 'town hall'],
    reviews: [['We voted. Please stop.', 'The council'], ['Better than the meeting about bins.', 'The bin committee'], ['The mayor tapped one foot. That is a record.', 'The town clerk'], ['It is now a holiday.', 'The mayor'], ['We are replacing the statue. It will be of them.', 'The mayor, crying']],
  },
  {
    id: 'fair', name: 'County fair', crowd: 3000, time: 3000, cash: 110000, fame: 47000, sound: [0, 183, 200, 217, 237], sign: ['Off to', 'the fair'],
    reviews: [['The pig race was louder.', 'The pig man'], ['My giant pumpkin and I have no comment.', 'A pumpkin farmer'], ['Nobody was sick on the big wheel. Too busy listening.', 'The big wheel lady'], ['The cows gave twice the milk.', 'A dairy farmer'], ['First prize. It was a cake contest.', 'The cake judge']],
  },
  {
    id: 'concert', name: 'Concert hall', crowd: 10000, time: 3600, cash: 350000, fame: 145000, sound: [0, 218, 232, 248, 270], sign: ['Sold', 'out!'],
    reviews: [['I coughed, and it was the best part.', 'Row three'], ['The chairs were velvet. I remember the chairs.', 'A critic in a cape'], ['I lowered my tiny glasses to see them better.', 'A lady in a box'], ['We stood up. Some of us had not stood in years.', 'The whole front row'], ['I threw roses. Then my hat. Then my shoes.', 'A critic in one sock']],
  },
  {
    id: 'stadium', name: 'Stadium', crowd: 40000, time: 4500, cash: 1100000, fame: 450000, sound: [0, 250, 258, 267, 286], sign: ['Home', 'game'],
    reviews: [['We came for the football. We still want the football.', 'A man with a scarf'], ['I went for a snack at the best part. Both times.', 'Seat 14,202'], ['The wave went around twice. Once on purpose.', 'The scoreboard lady'], ['Nobody scored. Nobody noticed.', 'The goalkeeper'], ['I blew the whistle for the end. Forty thousand people said no.', 'The referee']],
  },
  {
    id: 'radio', name: 'Radio session', crowd: 500000, time: 5400, cash: 3300000, fame: 1400000, sound: [0, 268, 276, 286, 308], sign: ['On', 'air'],
    reviews: [['I thought it was the weather report. Bad weather.', 'A taxi driver'], ['One person called. Wrong number. He stayed on.', 'The radio host'], ['I burned the soup. No regrets.', "Somebody's grandmother"], ['Every car pulled over to listen. That was my whole evening.', 'The traffic lady'], ['We played it again instead of the news. Nothing happened today anyway.', 'The news reader']],
  },
  {
    id: 'festival', name: 'Festival', crowd: 1000000, time: 7200, cash: 11000000, fame: 4500000, sound: [0, 287, 295, 304, 330], sign: ['In a', 'field'],
    reviews: [['We were in the wrong field. It was better there.', 'Two lost campers'], ['I lost a boot in the second song. I was trying to leave.', 'A man in one boot'], ['My tent blew away. I let it.', 'A happy camper'], ['It rained. Nobody can say when it started.', 'The umbrella seller'], ['They are naming the field after them. It used to be called Field.', 'The farmer']],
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
