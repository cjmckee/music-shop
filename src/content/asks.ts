import type { Look } from '../art/people.ts';
import { MEMBERS } from './band.ts';
import { DEPARTMENTS, PRODUCTS } from './departments.ts';
import { GENRE } from './genres.ts';
import { VENUES } from './venues.ts';
import { SHOP_NAME } from './names.ts';

// What people ask for on the goals page. Side goals come in kinds, and the game fills in the instrument, shop, genre,
// venue or musician. Requests are written by hand, each for one exact setup. src/sim/board.ts decides what can be asked.

/** Everything here has to be true at once. For shows, that is when the band comes home. */
export type AskTest =
  | { on: 'sold'; product: string }
  | { on: 'helped'; shop: string }
  | { on: 'repaired'; shop: string }
  | { on: 'song'; stars: number }
  | { on: 'show'; stars?: number; venue?: string; genre?: string; /** Products on stage. */ with?: string[]; without?: string; /** People on stage, at most. */ most?: number; who?: string; /** Somebody plays a rare find. */ find?: boolean };
export interface Ask { who: string; look: Look; line: string; text: string; /** The picture on the note. */ pic: string; need: number; test: AskTest }

const SKIN = ['#ffd3ae', '#f0b083', '#c98253', '#8f5636'];
const look = (skin: number, hair: string, style: number, top: string, legs: string): Look => ({ skin: SKIN[skin]!, hair, style, top, legs });

const low = (name: string) => name.startsWith('DJ') ? name : name.toLowerCase(), many = (name: string) => low(name) + (name.endsWith('s') ? '' : 's');
const one = (name: string) => (name.endsWith('s') ? '' : /^[AEIO]/.test(name) ? 'an ' : 'a ') + low(name);
const shop = (id: string) => DEPARTMENTS.find(d => d.id == id)!, venue = (id: string) => VENUES.find(v => v.id == id)!;
/** About two and a half deliveries, in tens. */
const lots = (product: string) => Math.round(PRODUCTS[product]!.batch / 4) * 10;

/** of: what the game filled in. */
export const KINDS = {
  sell: (of: string): Ask => ({ ...(of == 'recorder' ? { who: 'The music teacher', look: look(1, '#8a4b2a', 3, '#58b75a', '#7a5a3a'), line: 'So many children, so many recorders, one wall.' } : { who: 'The town clerk', look: look(1, '#8d88a5', 3, '#5f5578', '#3b3350'), line: `The council voted for more ${many(PRODUCTS[of]!.name)}. It was close.` }), text: `Sell ${lots(of)} ${many(PRODUCTS[of]!.name)}`, pic: of, need: lots(of), test: { on: 'sold', product: of } }),
  help: (of: string): Ask => ({ who: 'The postman', look: look(3, '#3b2a3f', 2, '#3aa7f0', '#3f4a80'), line: `People keep asking me about ${many(shop(of).products[0]!.name)}. I deliver letters.`, text: `Help 8 customers at ${shop(of).name}`, pic: shop(of).products[0]!.id, need: 8, test: { on: 'helped', shop: of } }),
  repair: (of: string): Ask => ({ who: 'The bouncer', look: look(3, '#2b2140', 0, '#2b2140', '#2b2140'), line: 'I only leaned on it.', text: `Repair 4 things at ${shop(of).name}`, pic: shop(of).products.at(-1)!.id, need: 4, test: { on: 'repaired', shop: of } }),
  genre: (of: string): Ask => ({ who: 'The pig man', look: look(0, '#d8d4e8', 4, '#58b75a', '#7a5a3a'), line: of == 'goat' ? 'The pigs like a polka. They were very clear about it.' : `The pigs want ${GENRE[of]!.name}. They were very clear about it.`, text: `Play ${GENRE[of]!.name}`, pic: GENRE[of]!.plays.at(-1)!, need: 1, test: { on: 'show', genre: of } }),
  few: (_: string): Ask => ({ who: 'A neighbor', look: look(2, '#3b2a3f', 1, '#ff8fb8', '#3f4a80'), line: 'Fewer people, please. I count them through the wall.', text: 'Get 3 stars with only 2 on stage', pic: 'yard', need: 1, test: { on: 'show', stars: 3, most: 2 } }),
  with: (of: string): Ask => ({ who: 'The barbecue guy', look: look(1, '#8a4b2a', 6, '#d63d3f', '#4a4468'), line: `${PRODUCTS[of]!.name} and sausages. I will not explain it.`, text: `Get 4 stars with ${one(PRODUCTS[of]!.name)} on stage`, pic: of, need: 1, test: { on: 'show', stars: 4, with: [of] } }),
  without: (_: string): Ask => ({ who: 'The librarian', look: look(2, '#8d88a5', 3, '#38c7c0', '#5b3a4a'), line: 'No drums. I can still hear the last ones.', text: 'Get 4 stars without drums', pic: 'hall', need: 1, test: { on: 'show', stars: 4, without: 'drums' } }),
  song: (_: string): Ask => ({ who: 'The jukebox guy', look: look(0, '#e08a1e', 5, '#a06bf0', '#3b3350'), line: 'The jukebox is bored. You can hear it sigh between songs.', text: 'Write a song with 4 stars', pic: 'note', need: 1, test: { on: 'song', stars: 4 } }),
  member: (of: string): Ask => ({ who: `${MEMBERS[of]!.name}'s mother`, look: look(3, '#d8d4e8', 1, '#ffc53d', '#5b3a4a'), line: `Is ${MEMBERS[of]!.name} eating? I want to see for myself.`, text: `Get 4 stars with ${MEMBERS[of]!.name} on stage`, pic: 'club', need: 1, test: { on: 'show', stars: 4, who: of } }),
  venue: (of: string): Ask => ({ who: 'The carrot cake lady', look: look(0, '#ff6f91', 1, '#f0913a', '#5f5578'), line: 'Cake sells better when you play. I have a graph.', text: `Play at the ${venue(of).name.toLowerCase()}`, pic: of, need: 1, test: { on: 'show', venue: of } }),
  find: (_: string): Ask => ({ who: 'The lighting person', look: look(2, '#3aa7f0', 2, '#2b2140', '#4a4468'), line: 'Bring something odd. I have a light for it.', text: 'Play a show with a find on stage', pic: 'album', need: 1, test: { on: 'show', find: true } }),
};
export type Kind = keyof typeof KINDS;

export const REQUESTS: Record<string, Ask> = {
  bench: { who: 'The mayor', look: look(2, '#8d88a5', 6, '#d63d3f', '#2b2140'), line: 'We are opening a bench. It has to be the biggest bench opening ever.', text: 'Play Lost Parade at the town hall', pic: 'hall', need: 1, test: { on: 'show', genre: 'parade', venue: 'hall' } },
  goats: { who: 'The goat farmer', look: look(1, '#ffc53d', 5, '#8a4b2a', '#3f4a80'), line: 'My goat is getting married. He wants Goat Polka. So does she.', text: 'Play Goat Polka at the county fair', pic: 'fair', need: 1, test: { on: 'show', genre: 'goat', venue: 'fair' } },
  hundred: { who: 'Somebody turning 100', look: look(0, '#d8d4e8', 1, '#a06bf0', '#5b3a4a'), line: 'I am one hundred on Saturday. I want Swamp Rave.', text: 'Play Swamp Rave at the backyard party', pic: 'yard', need: 1, test: { on: 'show', genre: 'swamp', venue: 'yard' } },
  train: { who: 'The train driver', look: look(3, '#3b2a3f', 2, '#3f4a80', '#2b2140'), line: 'Nobody cries on my train any more. Please help.', text: 'Play Sad Train at the corner bar', pic: 'bar', need: 1, test: { on: 'show', genre: 'train', venue: 'bar' } },
  film: { who: 'The film director', look: look(1, '#2b2140', 5, '#2b2140', '#5f5578'), line: 'It is a silent film. I need it loud.', text: 'Get 5 stars with a grand piano and a violin', pic: 'grand', need: 1, test: { on: 'show', stars: 5, with: ['grand', 'violin'] } },
  sailors: { who: 'The ship captain', look: look(0, '#e08a1e', 4, '#3f4a80', '#fff'), line: 'Forty sailors, no accordions. You see the problem.', text: 'Sell 40 accordions', pic: 'accordion', need: 40, test: { on: 'sold', product: 'accordion' } },
  foghorn: { who: 'The lighthouse keeper', look: look(2, '#d8d4e8', 6, '#ffc53d', '#3f4a80'), line: 'The foghorn is broken. Ships are turning up everywhere.', text: `Repair 5 things at ${SHOP_NAME.brass}`, pic: 'trombone', need: 5, test: { on: 'repaired', shop: 'brass' } },
  harp: { who: 'A lady in a box', look: look(0, '#8a4b2a', 1, '#ff6a5a', '#5b3a4a'), line: 'Our harp ran away with our tuba. I need both.', text: 'Get 4 stars at the concert hall with a harp and a tuba', pic: 'concert', need: 1, test: { on: 'show', stars: 4, venue: 'concert', with: ['harp', 'tuba'] } },
};

/** Side goals open at once, the shops it takes, and the seconds until the next one hangs in an empty place. */
export const NOTES = 3, BOARD_SHOPS = 3, REFILL = 3 * 3600;
/** Seconds until the first request, until the next after one is done or turned down, and until looking again when none fits. */
export const FIRST_REQUEST = 1800, NEXT_REQUEST = 20 * 3600, LATER = 3600;
/** What a side goal pays, by shops open: half of the guided goal for opening the newest one. */
export const NOTE_CASH: Record<number, number> = { 3: 1500, 4: 7500, 5: 20000, 6: 40000, 7: 100000, 8: 250000 };
/** Its fame, as a share of a show with 1 star at the best venue that is open. A request pays this many times as much of both. */
export const NOTE_FAME = .25, REQUEST_PAYS = 3;
