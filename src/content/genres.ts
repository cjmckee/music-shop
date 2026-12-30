// Genres: instruments that are worth more together. A show played with all of them on stage brings more cash and fame, and each genre
// has one boost of its own at the sound check. In the order they become possible. tests/genres.test.ts checks the rules for a new one:
// never two products from one shop, never only favorites, and every product is in at least one.

import { ELSE, GOOD, KINDS, near, type Box, type Cell, type Player } from './boxes.ts';

/** The sound check as a boost sees it: only what can be heard, with what every box adds by itself. */
export interface Board { people: Player[]; cells: Cell[][]; added: number[][] }
/** Something a boost adds to a row, and the places that earned it, as [row, place]. */
export interface Gain { row: number; n: number; from: [number, number][] }
/** One thing the sound check rewards while this genre is on stage. It comes after the boxes, so nothing copies it or passes it on. */
export interface Boost { says: string; gains: (b: Board) => Gain[] }
export interface Genre {
  id: string; name: string;
  /** Products that must all be on stage. Never two from one shop, because each musician only plays what their own shop sells. */
  plays: string[];
  boost: Boost;
}

/** So much more from every box of some sort. */
const boxes = (more: (x: Box, row: number, col: number, b: Board) => number) => (b: Board): Gain[] => b.cells.flatMap((r, row) => r.flatMap((x, col) => { const n = x ? more(x, row, col, b) : 0; return n ? [{ row, n, from: [[row, col]] as [number, number][] }] : []; }));
/** So much for every row with three boxes that go together. */
const rows = (n: number, fit: (r: Box[]) => boolean) => (b: Board): Gain[] => b.cells.flatMap((r, row) => { const full = r.filter(x => x != null); return full.length == 3 && fit(full) ? [{ row, n, from: r.map((_, col) => [row, col] as [number, number]) }] : []; });
/** The same box, at any level. */
const same = (...r: (Cell | undefined)[]) => r.every(x => x && x.k == r[0]!.k);
const different = (xs: unknown[]) => new Set(xs).size == xs.length;

const COLUMN = 10, SNACK = 5, SOFA = 5;
export const GENRES: Genre[] = [
  { id: 'picnic', name: 'Picnic Punk', plays: ['ukulele', 'tambourine'], boost: { says: "Toy amps: +4 on the cheapest instruments", gains: boxes((x, row, _, b) => x.k == 'toy' && b.people[row]!.cheap ? 4 : 0) } },
  { id: 'campfire', name: 'Campfire Pop', plays: ['acoustic', 'bongos'], boost: { says: 'Every Echo adds 3 more', gains: boxes(x => x.k == 'echo' ? 3 : 0) } },
  { id: 'garage', name: 'Garage Rock', plays: ['electric', 'drums'], boost: { says: 'Every Fuzz adds 3 more', gains: boxes(x => x.k == 'fuzz' ? 3 : 0) } },
  { id: 'elevator', name: 'Elevator Samba', plays: ['acoustic', 'bongos', 'trumpet'], boost: { says: `+${COLUMN} for three of the same box in a column`, gains: b => {
    // six in a column are two threes, and four are still only one
    const found: Gain[] = []; for (let col = 0; col < 3; col++) for (let row = 0; row + 2 < b.cells.length; row++) if (same(b.cells[row]![col], b.cells[row + 1]![col], b.cells[row + 2]![col])) { found.push({ row: row + 2, n: COLUMN, from: [[row, col], [row + 1, col], [row + 2, col]] }); row += 2; }
    return found;
  } } },
  { id: 'parade', name: 'Lost Parade', plays: ['ukulele', 'drums', 'tuba'], boost: { says: 'Shop boxes work fully on any instrument', gains: boxes((x, row, _, b) => { const { shop } = KINDS[x.k]!; return shop && shop != b.people[row]!.shop ? GOOD[x.level - 1]! - ELSE[x.level - 1]! : 0; }) } },
  { id: 'school', name: 'School Metal', plays: ['electric', 'drums', 'recorder'], boost: { says: '+10 for levels 1, 2 and 3 in one row', gains: rows(10, r => different(r.map(x => x.level))) } },
  // the goat ate one. Never for every empty place: then a board without any boxes would beat a good one
  { id: 'goat', name: 'Goat Polka', plays: ['trombone', 'clarinet', 'accordion'], boost: { says: `+${SNACK} for every row with just one empty place`, gains: b => b.cells.flatMap((r, row) => r.filter(x => !x).length == 1 ? [{ row, n: SNACK, from: [[row, r.findIndex(x => !x)]] as [number, number][] }] : []) } },
  { id: 'lounge', name: 'Lounge Fever', plays: ['bongos', 'sax', 'grand'], boost: { says: `+${SOFA} for the same box at both ends of a row`, gains: b => b.cells.flatMap((r, row) => r.length > 1 && same(r[0], r.at(-1)) ? [{ row, n: SOFA, from: [[row, 0], [row, r.length - 1]] as [number, number][] }] : []) } },
  { id: 'robot', name: 'Robot Disco', plays: ['tambourine', 'melodica', 'drummachine'], boost: { says: '+10 for three of the same box in a row', gains: rows(10, r => same(...r)) } },
  { id: 'swamp', name: 'Swamp Rave', plays: ['tuba', 'synth', 'banjo'], boost: { says: 'Power strips: +2 for every box that touches them', gains: boxes((x, row, col, b) => x.k == 'strip' ? 2 * near({ row, col, cells: b.cells }) : 0) } },
  { id: 'noise', name: 'Noise Complaint', plays: ['tambourine', 'trombone', 'decks', 'bagpipes'], boost: { says: 'Every level 3 box adds 6 more', gains: boxes(x => x.level == 3 ? 6 : 0) } },
  { id: 'train', name: 'Sad Train', plays: ['acoustic', 'recorder', 'harmonica', 'violin'], boost: { says: '+7 for three different shop boxes in a row', gains: rows(7, r => r.every(x => KINDS[x.k]!.shop) && different(r.map(x => x.k))) } },
  { id: 'tuxedo', name: 'Tuxedo Punk', plays: ['electric', 'clarinet', 'grand', 'cello'], boost: { says: '+4 for three boxes of the same level in a row', gains: rows(4, r => r.every(x => x.level == r[0]!.level)) } },
  { id: 'harp', name: 'Heavy Harp', plays: ['electric', 'drums', 'synth', 'harp'], boost: { says: "Speaker towers: +10 on the most expensive instruments", gains: boxes((x, row, _, b) => x.k == 'tower' && b.people[row]!.dear ? 10 : 0) } },
];
export const GENRE: Record<string, Genre> = Object.fromEntries(GENRES.map(g => [g.id, g]));

/** Share added to the cash and fame of a show, by how many instruments the genre takes. */
export const GENRE_PAY: Record<number, number> = { 2: .1, 3: .2, 4: .3 };
export const genrePay = (g: Genre) => GENRE_PAY[g.plays.length]!;
