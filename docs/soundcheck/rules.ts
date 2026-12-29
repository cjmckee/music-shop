// The rules of Sound check, as proposed in README.md: every box, and what a board adds up to. No browser code.
// Sound runs the way people read: along a row from left to right, then on to the row below.

export interface Person { id: string; shop: string; /** 0 for the shop's cheapest instrument, 2 for its dearest. */ tier: number; charm: number; /** Part of the genre that is playing. */ genre: boolean; /** What they bring, with the setlist in it. */ start: number }
export interface Box { k: string; level: number }
export type Cell = Box | null;

/** Where a box is, for working out what it adds. */
export interface At { p: Person; row: number; col: number; rows: number; cols: number; cells: Cell[][]; /** What was added so far, row by row. */ added: number[][] }
const near = (a: At) => [a.cells[a.row]![a.col - 1], a.cells[a.row]![a.col + 1], a.cells[a.row - 1]?.[a.col], a.cells[a.row + 1]?.[a.col]].filter(x => x != null).length;
const before = (a: At) => a.cells[a.row]!.slice(0, a.col).filter(Boolean).length;
/** What a box added, once, however often it was joined. A copy of a copy is worth nothing. Otherwise walls of echoes beat everything else. */
const copy = (b: Cell | undefined, n = 0) => b && b.k != 'echo' && b.k != 'mirror' ? n / times(b.level) : 0;
const own = (shop: string) => (a: At) => a.p.shop == shop ? 3 : 1;

export interface Kind { name: string; sort: 'shop' | 'place' | 'neighbor' | 'person'; /** Fame level from which it turns up. */ from: number; says: string; /** What it adds before it is joined with another. */ adds: (a: At) => number }
export const KINDS: Record<string, Kind> = {
  strings: { name: 'New strings', sort: 'shop', from: 6, says: '+1, or +3 on strings', adds: own('strings') },
  cowbell: { name: 'Cowbell', sort: 'shop', from: 6, says: '+1, or +3 on percussion', adds: own('percussion') },
  plunger: { name: 'Plunger', sort: 'shop', from: 6, says: '+1, or +3 on brass', adds: own('brass') },
  reed: { name: 'Spare reed', sort: 'shop', from: 10, says: '+1, or +3 on woodwind', adds: own('woodwind') },
  metronome: { name: 'Metronome', sort: 'shop', from: 13, says: '+1, or +3 on keys', adds: own('keys') },
  button: { name: 'Red button', sort: 'shop', from: 16, says: '+1, or +3 on electronic', adds: own('electronic') },
  bellows: { name: 'Bellows', sort: 'shop', from: 19, says: '+1, or +3 on folk', adds: own('folk') },
  rosin: { name: 'Rosin', sort: 'shop', from: 22, says: '+1, or +3 on orchestra', adds: own('orchestra') },

  plug: { name: 'Big plug', sort: 'place', from: 6, says: '+3 in the first place, or +1', adds: a => a.col ? 1 : 3 },
  finale: { name: 'Big finish', sort: 'place', from: 8, says: '+2 for every box before it in the row', adds: a => 2 * before(a) },
  cable: { name: 'Long cable', sort: 'place', from: 6, says: '+2 for every empty place in the row', adds: a => 2 * a.cells[a.row]!.filter(x => !x).length },
  goose: { name: 'Goose', sort: 'place', from: 12, says: '+7, or nothing when something touches it', adds: a => near(a) ? 0 : 7 },

  echo: { name: 'Echo', sort: 'neighbor', from: 6, says: 'Repeats the box before it, once', adds: a => copy(a.cells[a.row]![a.col - 1], a.added[a.row]![a.col - 1]) },
  mirror: { name: 'Mirror', sort: 'neighbor', from: 14, says: 'Repeats the box above it, once', adds: a => copy(a.cells[a.row - 1]?.[a.col], a.added[a.row - 1]?.[a.col]) },
  strip: { name: 'Power strip', sort: 'neighbor', from: 9, says: '+1 for every box that touches it', adds: near },
  fuzz: { name: 'Fuzz', sort: 'neighbor', from: 6, says: '+4, and -1 for the rows above and below', adds: () => 4 },
  splitter: { name: 'Splitter', sort: 'neighbor', from: 11, says: 'Half of the row so far, for the row below', adds: () => 0 },
  choir: { name: 'Choir', sort: 'neighbor', from: 15, says: '+1 for every different shop box on the board', adds: a => new Set(a.cells.flat().flatMap(x => x && KINDS[x.k]!.sort == 'shop' ? [x.k] : [])).size },

  toy: { name: 'Toy amp', sort: 'person', from: 7, says: "+3 on a shop's cheapest instrument, or +1", adds: a => a.p.tier == 0 ? 3 : 1 },
  tower: { name: 'Speaker tower', sort: 'person', from: 17, says: "+3 on a shop's dearest instrument, or +1", adds: a => a.p.tier == 2 ? 3 : 1 },
  spotlight: { name: 'Spotlight', sort: 'person', from: 13, says: 'As much as their charm', adds: a => a.p.charm },
  jukebox: { name: 'Jukebox', sort: 'person', from: 17, says: '+3 for somebody in the genre, or nothing', adds: a => a.p.genre ? 3 : 0 },
};

/** Joining two of the same makes one that does the work of both, so it never costs anything and frees a place. */
export const times = (level: number) => 2 ** (level - 1);

/** What every box adds, what other rows do to a row, and what every row and the whole board come to. */
export function work(people: Person[], cells: Cell[][]) {
  const rows = people.length, cols = cells[0]!.length, added = cells.map(r => r.map(() => 0)), from = people.map(() => 0);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const b = cells[i]![j]; if (!b) continue; const n = times(b.level);
    added[i]![j] = n * KINDS[b.k]!.adds({ p: people[i]!, row: i, col: j, rows, cols, cells, added });
    if (b.k == 'fuzz') for (const x of [i - 1, i + 1]) if (x >= 0 && x < rows) from[x]! -= n;
    if (b.k == 'splitter' && i + 1 < rows) from[i + 1]! += n * Math.floor(added[i]!.slice(0, j).reduce((n, x) => n + x, 0) / 2);
  }
  const out = people.map((p, i) => Math.max(0, p.start + from[i]! + added[i]!.reduce((n, x) => n + x, 0)));
  return { added, from, out, total: out.reduce((n, x) => n + x, 0) };
}
/** Two of the same make one of the next level. */
export const joins = (a: Box, b: Box) => a.k == b.k && a.level == b.level;
/** One for every fame level from 6 on. */
export const passesAt = (level: number) => Math.max(0, level - 5);

/**
 * Every venue after the shop floor. The band and the passes are what the robots of tools/bots.ts have when they get 4 stars there
 * today, in the middle of nine runs. people: what the band brings with its setlist and without amps. need: Sound for 2 to 5 stars.
 */
export interface Venue { id: string; name: string; passes: number; rows: number; cols: number; people: number; need: [number, number, number, number]; today: number }
const at = (id: string, name: string, passes: number, rows: number, cols: number, people: number, today: number, need: Venue['need']): Venue => ({ id, name, passes, rows, cols, people, today, need });
export const LADDER = [
  at('yard', 'Backyard party', 3, 2, 2, 18, 16, [17, 20, 24, 28]), at('coffee', 'Coffee shop', 7, 3, 3, 30, 31, [34, 42, 50, 59]), at('bar', 'Corner bar', 10, 4, 3, 49, 50, [59, 68, 79, 91]),
  at('club', 'Music club', 14, 5, 3, 77, 76, [98, 110, 124, 136]), at('hall', 'Town hall', 17, 5, 3, 91, 89, [128, 137, 146, 158]), at('fair', 'County fair', 20, 6, 3, 110, 107, [152, 164, 177, 190]),
  at('concert', 'Concert hall', 27, 6, 3, 126, 127, [182, 196, 212, 226]), at('stadium', 'Stadium', 29, 6, 3, 132, 141, [214, 220, 226, 240]), at('radio', 'Radio session', 33, 6, 3, 145, 157, [230, 238, 246, 264]), at('festival', 'Festival', 38, 6, 3, 152, 172, [250, 260, 270, 290]),
];
export const starsFor = (v: Venue, sound: number) => 1 + v.need.filter(n => sound >= n).length;
