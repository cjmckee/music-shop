// Proposed side goals and requests. Nothing here is in the game yet. The rules and numbers are in README.md.
import type { Look } from '../../src/art/people.ts';

export interface Ask {
  who: string; look: Look; line: string; text: string;
  of: 'shop' | 'band';
  /** The picture on the note, and what it takes, for goals that name instruments. */
  pic: string; takes?: string[];
  /** For goals that count something. */
  need?: number;
}
const L = (skin: number, hair: string, style: number, top: string, legs: string): Look => ({ skin: ['#ffd3ae', '#f0b083', '#c98253', '#8f5636'][skin]!, hair, style, top, legs });

/** One example of every kind of side goal. The game would fill in the instrument, shop, genre, venue or musician. */
export const SIDE: Ask[] = [
  { of: 'shop', who: 'The town clerk', look: L(1, '#8d88a5', 3, '#5f5578', '#3b3350'), text: 'Sell 30 tubas', pic: 'tuba', need: 30, line: 'The council voted for more tubas. It was close.' },
  { of: 'band', who: 'The pig man', look: L(0, '#d8d4e8', 4, '#58b75a', '#7a5a3a'), text: 'Play Goat Polka', pic: 'accordion', takes: ['trombone', 'clarinet', 'accordion'], line: 'The pigs like a polka. They were very clear about it.' },
  { of: 'band', who: 'A neighbor', look: L(2, '#3b2a3f', 1, '#ff8fb8', '#3f4a80'), text: 'Get 3 stars with only 2 on stage', pic: 'yard', line: 'Fewer people, please. I count them through the wall.' },
  { of: 'shop', who: 'The postman', look: L(3, '#3b2a3f', 2, '#3aa7f0', '#3f4a80'), text: 'Help 8 customers at Strings', pic: 'acoustic', need: 8, line: 'People keep asking me about guitars. I deliver letters.' },
  { of: 'band', who: 'The barbecue guy', look: L(1, '#8a4b2a', 6, '#d63d3f', '#4a4468'), text: 'Get 4 stars with a banjo on stage', pic: 'banjo', takes: ['banjo'], line: 'Banjo and sausages. I will not explain it.' },
  { of: 'shop', who: 'The bouncer', look: L(3, '#2b2140', 0, '#2b2140', '#2b2140'), text: 'Repair 4 things at Percussion', pic: 'drums', need: 4, line: 'I only leaned on it.' },
  { of: 'band', who: 'The jukebox guy', look: L(0, '#e08a1e', 5, '#a06bf0', '#3b3350'), text: 'Write a song with 4 stars', pic: 'note', line: 'The jukebox is bored. You can hear it sigh between songs.' },
  { of: 'band', who: 'The librarian', look: L(2, '#8d88a5', 3, '#38c7c0', '#5b3a4a'), text: 'Get 4 stars without drums', pic: 'hall', line: 'No drums. I can still hear the last ones.' },
  { of: 'shop', who: 'The music teacher', look: L(1, '#8a4b2a', 3, '#58b75a', '#7a5a3a'), text: 'Sell 30 recorders', pic: 'recorder', need: 30, line: 'Thirty children, thirty recorders, one wall.' },
  { of: 'band', who: "Gus's mother", look: L(3, '#d8d4e8', 1, '#ffc53d', '#5b3a4a'), text: 'Get 4 stars with Gus on stage', pic: 'club', line: 'Is he eating? Put him where I can see him.' },
  { of: 'band', who: 'The carrot cake lady', look: L(0, '#ff6f91', 1, '#f0913a', '#5f5578'), text: 'Play at the coffee shop', pic: 'coffee', line: 'Cake sells better when you play. I have a graph.' },
  { of: 'band', who: 'The lighting person', look: L(2, '#3aa7f0', 2, '#2b2140', '#4a4468'), text: 'Play a show with a find on stage', pic: 'album', line: 'Bring something odd. I have a light for it.' },
];

/** Somebody walks up with one bigger request, for one exact setup. Each is written by hand. */
export const EVENTS: Ask[] = [
  { of: 'band', who: 'The mayor', look: L(2, '#8d88a5', 6, '#d63d3f', '#2b2140'), text: 'Play Lost Parade at the town hall', pic: 'hall', takes: ['ukulele', 'drums', 'tuba'], line: 'We are opening a bench. It has to be the biggest bench opening ever.' },
  { of: 'band', who: 'The goat farmer', look: L(1, '#ffc53d', 5, '#8a4b2a', '#3f4a80'), text: 'Play Goat Polka at the county fair', pic: 'fair', takes: ['trombone', 'clarinet', 'accordion'], line: 'My goat is getting married. He wants Goat Polka. So does she.' },
  { of: 'band', who: 'Somebody turning 100', look: L(0, '#d8d4e8', 1, '#a06bf0', '#5b3a4a'), text: 'Play Swamp Rave at the backyard party', pic: 'yard', takes: ['tuba', 'synth', 'banjo'], line: 'I am one hundred on Saturday. I want Swamp Rave.' },
  { of: 'band', who: 'The train driver', look: L(3, '#3b2a3f', 2, '#3f4a80', '#2b2140'), text: 'Play Sad Train at the corner bar', pic: 'bar', takes: ['acoustic', 'recorder', 'harmonica', 'violin'], line: 'Nobody cries on my train any more. Please help.' },
  { of: 'band', who: 'The film director', look: L(1, '#2b2140', 5, '#2b2140', '#5f5578'), text: 'Get 5 stars with a grand piano and a violin', pic: 'grand', takes: ['grand', 'violin'], line: 'It is a silent film. I need it loud.' },
  { of: 'shop', who: 'The ship captain', look: L(0, '#e08a1e', 4, '#3f4a80', '#fff'), text: 'Sell 40 accordions', pic: 'accordion', need: 40, line: 'Forty sailors, no accordions. You see the problem.' },
  { of: 'shop', who: 'The lighthouse keeper', look: L(2, '#d8d4e8', 6, '#ffc53d', '#3f4a80'), text: 'Repair 5 things at Brass', pic: 'trombone', need: 5, line: 'The foghorn is broken. Ships are turning up everywhere.' },
  { of: 'band', who: 'A lady in a box', look: L(0, '#8a4b2a', 1, '#ff6a5a', '#5b3a4a'), text: 'Get 4 stars at the concert hall with a harp and a tuba', pic: 'concert', takes: ['harp', 'tuba'], line: 'Our harp ran away with our tuba. I need both.' },
];

/** What a side goal pays, by how many shops are open: half of the guided goal for opening the newest one. */
export const PAYS: Record<number, number> = { 3: 1500, 4: 7500, 5: 20000, 6: 40000, 7: 100000, 8: 250000 };
export const REQUEST_PAYS = 3, REFILL_HOURS = 3;
