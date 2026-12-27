import type { Venue } from '../../src/content/venues.ts';

// Every new name, text and number of step 3. A proposal: nothing here is in the game. The pictures are in art.ts.

export const NEW_VENUES: Venue[] = [
  {
    id: 'stadium', name: 'Stadium', crowd: 40000, time: 4500, cash: 1100000, fame: 450000, sound: [0, 130, 138, 147, 157], sign: ['Home', 'game'],
    reviews: [['We came for the football. We still want the football.', 'A man with a scarf'], ['I went for a snack at the best part. Both times.', 'Seat 14,202'], ['The wave went around twice. Once on purpose.', 'The scoreboard lady'], ['Nobody scored. Nobody noticed.', 'The goalkeeper'], ['I gave them extra time. I may do that.', 'The referee']],
  },
  {
    id: 'radio', name: 'Radio session', crowd: 500000, time: 5400, cash: 3300000, fame: 1400000, sound: [0, 150, 158, 167, 177], sign: ['On', 'air'],
    reviews: [['I thought it was the weather report. Bad weather.', 'A taxi driver'], ['One person called. Wrong number. He stayed on.', 'The radio host'], ['I burned the soup. No regrets.', "Somebody's grandmother"], ['Every car pulled over to listen. That was my whole evening.', 'The traffic lady'], ['We played it again instead of the news. Nothing happened today anyway.', 'The news reader']],
  },
  {
    id: 'festival', name: 'Festival', crowd: 1000000, time: 7200, cash: 11000000, fame: 4500000, sound: [0, 170, 177, 184, 190], sign: ['In a', 'field'],
    reviews: [['We were in the wrong field. It was better there.', 'Two lost campers'], ['Something clapped. I think it was the mud.', 'A man in one boot'], ['My tent blew away. I let it.', 'A happy camper'], ['It rained. Nobody can say when it started.', 'The umbrella seller'], ['They are naming the field after them. It used to be called Field.', 'The farmer']],
  },
];

export interface Card { from: string; text: string }
export interface Route {
  id: string; name: string; hours: number;
  /** 4 stars here opens it. */
  opens: string;
  /** The fame of this many of the player's best shows. The cash is always that of one. */
  shows: number;
  sign: [string, string]; cards: Card[];
}
/** Each route has a running joke, told in order. */
export const ROUTES: Route[] = [
  { id: 'lake', name: 'Around the lake', hours: 2, opens: 'stadium', shows: 1.5, sign: ['Round the', 'lake'], cards: [
    { from: 'dot', text: 'The lake is very round. A duck is looking at us.' },
    { from: 'gus', text: 'Other side of the lake. Same duck. We drove, and it did not hurry.' },
    { from: 'vee', text: 'The duck came to the show. It had a ticket. I checked.' },
    { from: 'moe', text: 'The duck is on the poster now. Above us.' },
    { from: 'cosima', text: 'The duck has asked for a room of its own. With a star on the door.' },
    { from: 'gus', text: 'The duck is driving. It is going fine.' }] },
  { id: 'coast', name: 'Coast to coast', hours: 8, opens: 'radio', shows: 4, sign: ['Gone', 'far'], cards: [
    { from: 'dot', text: 'We forgot Moe at the gas station. He did not notice either.' },
    { from: 'vee', text: 'Moe was at the motel before us. He has the good room.' },
    { from: 'gus', text: 'Forgot Moe again. We went back. He sold us a cactus.' },
    { from: 'fergus', text: 'This is the biggest drum in the world. Moe is asleep in it.' },
    { from: 'dot', text: 'Everybody is on the bus. We counted twice. Moe is driving behind us.' },
    { from: 'moe', text: 'I am at the sea. Has anybody seen the band?' }] },
  { id: 'long', name: 'The long way home', hours: 24, opens: 'festival', shows: 10, sign: ['Back', 'one day'], cards: [
    { from: 'wim', text: 'We met a cat that looks just like yours.' },
    { from: 'dot', text: 'Same cat, other country. It has a hat now.' },
    { from: 'cosima', text: 'The cat sat in the front row. It left before the last song.' },
    { from: 'gus', text: 'The hotel had one room left. The cat got it.' },
    { from: 'vee', text: 'We asked the cat for the way home. It knows. It will not say.' },
    { from: 'seraphina', text: 'The cat got home before us. Please act surprised.' }] },
];
/** New postcards from each trip: one half way, and one when they are back. */
export const CARDS_A_TRIP = 2;
