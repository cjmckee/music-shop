// The rules of Sound check, as proposed in README.md: every box, and what a board adds up to. No browser code.
// Sound runs the way people read: along a row from left to right, then on to the row below.

export interface Person { id: string; shop: string; /** 0 for the shop's cheapest instrument, 2 for its dearest. */ tier: number; charm: number; /** Part of the genre that is playing. */ genre: boolean; /** What they bring, with the setlist in it. */ start: number }
export interface Box { k: string; level: number }
export type Cell = Box | null;

/** Where a box is, for working out what it adds. */
export interface At { p: Person; row: number; col: number; rows: number; cols: number; level: number; cells: Cell[][]; /** What was added so far, row by row. */ added: number[][] }
const near = (a: At) => [a.cells[a.row]![a.col - 1], a.cells[a.row]![a.col + 1], a.cells[a.row - 1]?.[a.col], a.cells[a.row + 1]?.[a.col]].filter(x => x != null).length;
const before = (a: At) => a.cells[a.row]!.slice(0, a.col).filter(Boolean).length;
/** A copy of a copy is worth nothing. Otherwise a wall of echoes beats everything else. */
const copy = (a: At, b: Cell | undefined, n = 0) => b && b.k != 'echo' && b.k != 'mirror' ? n + a.level - 1 : 0;
const own = (shop: string) => (a: At) => a.level * (a.p.shop == shop ? 3 : 1);

export interface Kind { name: string; sort: 'shop' | 'place' | 'neighbor' | 'person'; /** Fame level from which it turns up. */ from: number; says: string; adds: (a: At) => number }
export const KINDS: Record<string, Kind> = {
  strings: { name: 'New strings', sort: 'shop', from: 6, says: '+1, or +3 on strings', adds: own('strings') },
  cowbell: { name: 'Cowbell', sort: 'shop', from: 6, says: '+1, or +3 on percussion', adds: own('percussion') },
  plunger: { name: 'Plunger', sort: 'shop', from: 6, says: '+1, or +3 on brass', adds: own('brass') },
  reed: { name: 'Spare reed', sort: 'shop', from: 10, says: '+1, or +3 on woodwind', adds: own('woodwind') },
  metronome: { name: 'Metronome', sort: 'shop', from: 13, says: '+1, or +3 on keys', adds: own('keys') },
  button: { name: 'Red button', sort: 'shop', from: 16, says: '+1, or +3 on electronic', adds: own('electronic') },
  bellows: { name: 'Bellows', sort: 'shop', from: 19, says: '+1, or +3 on folk', adds: own('folk') },
  rosin: { name: 'Rosin', sort: 'shop', from: 22, says: '+1, or +3 on orchestra', adds: own('orchestra') },

  plug: { name: 'Big plug', sort: 'place', from: 6, says: '+3 in the first place, or +1', adds: a => a.level * (a.col ? 1 : 3) },
  finale: { name: 'Big finish', sort: 'place', from: 8, says: '+2 for every box before it in the row', adds: a => 2 * before(a) + (before(a) ? a.level - 1 : 0) },
  cable: { name: 'Long cable', sort: 'place', from: 6, says: '+2 for every empty place in the row', adds: a => 2 * a.level * a.cells[a.row]!.filter(x => !x).length },
  goose: { name: 'Goose', sort: 'place', from: 12, says: '+7, or nothing when something touches it', adds: a => near(a) ? 0 : 7 * a.level },

  echo: { name: 'Echo', sort: 'neighbor', from: 6, says: 'Again what the box before it added', adds: a => copy(a, a.cells[a.row]![a.col - 1], a.added[a.row]![a.col - 1]) },
  mirror: { name: 'Mirror', sort: 'neighbor', from: 14, says: 'The same as the box above it', adds: a => copy(a, a.cells[a.row - 1]?.[a.col], a.added[a.row - 1]?.[a.col]) },
  strip: { name: 'Power strip', sort: 'neighbor', from: 9, says: '+1 for every box that touches it', adds: a => a.level * near(a) },
  fuzz: { name: 'Fuzz', sort: 'neighbor', from: 6, says: '+4, and -1 for the rows above and below', adds: a => 3 + a.level },
  splitter: { name: 'Splitter', sort: 'neighbor', from: 11, says: 'Half of the row so far, for the row below', adds: () => 0 },
  choir: { name: 'Choir', sort: 'neighbor', from: 15, says: '+1 for every different shop box on the board', adds: a => new Set(a.cells.flat().flatMap(x => x && KINDS[x.k]!.sort == 'shop' ? [x.k] : [])).size + a.level - 1 },

  toy: { name: 'Toy amp', sort: 'person', from: 7, says: "+3 on a shop's cheapest instrument, or +1", adds: a => a.level * (a.p.tier == 0 ? 3 : 1) },
  tower: { name: 'Speaker tower', sort: 'person', from: 17, says: "+3 on a shop's dearest instrument, or +1", adds: a => a.level * (a.p.tier == 2 ? 3 : 1) },
  spotlight: { name: 'Spotlight', sort: 'person', from: 13, says: 'As much as their charm', adds: a => a.p.charm + a.level - 1 },
  jukebox: { name: 'Jukebox', sort: 'person', from: 17, says: '+3 for somebody in the genre, or nothing', adds: a => a.p.genre ? 3 * a.level : 0 },
};

/** What every box adds, what other rows do to a row, and what every row and the whole board come to. */
export function work(people: Person[], cells: Cell[][]) {
  const rows = people.length, cols = cells[0]!.length, added = cells.map(r => r.map(() => 0)), from = people.map(() => 0);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const b = cells[i]![j]; if (!b) continue;
    added[i]![j] = KINDS[b.k]!.adds({ p: people[i]!, row: i, col: j, rows, cols, level: b.level, cells, added });
    if (b.k == 'fuzz') for (const x of [i - 1, i + 1]) if (x >= 0 && x < rows) from[x]! -= b.level;
    if (b.k == 'splitter' && i + 1 < rows) from[i + 1]! += Math.floor(added[i]!.slice(0, j).reduce((n, x) => n + x, 0) / 2) + b.level - 1;
  }
  const out = people.map((p, i) => Math.max(0, p.start + from[i]! + added[i]!.reduce((n, x) => n + x, 0)));
  return { added, from, out, total: out.reduce((n, x) => n + x, 0) };
}
/** Two of the same make one of the next level. */
export const joins = (a: Box, b: Box) => a.k == b.k && a.level == b.level;
export const passesAt = (level: number) => { let n = 0; for (let l = 6; l <= level; l++) n += 1 + Math.floor((l - 6) / 10); return n; };

/**
 * Every venue after the shop floor. The band and the passes are what the robots of tools/bots.ts have when they get 4 stars there
 * today, in the middle of nine runs. people: what the band brings with its setlist and without amps. need: Sound for 2 to 5 stars.
 */
export interface Venue { id: string; name: string; passes: number; rows: number; cols: number; people: number; need: [number, number, number, number]; today: number }
const at = (id: string, name: string, passes: number, rows: number, cols: number, people: number, today: number, need: Venue['need']): Venue => ({ id, name, passes, rows, cols, people, today, need });
export const LADDER = [
  at('yard', 'Backyard party', 3, 2, 2, 18, 16, [17, 20, 24, 28]), at('coffee', 'Coffee shop', 7, 3, 3, 30, 31, [34, 42, 50, 59]), at('bar', 'Corner bar', 10, 4, 3, 49, 50, [59, 68, 79, 91]),
  at('club', 'Music club', 18, 5, 3, 77, 76, [100, 114, 131, 151]), at('hall', 'Town hall', 23, 5, 3, 91, 89, [133, 142, 152, 167]), at('fair', 'County fair', 31, 6, 3, 110, 107, [162, 174, 188, 205]),
  at('concert', 'Concert hall', 48, 6, 3, 126, 127, [190, 201, 216, 234]), at('stadium', 'Stadium', 57, 6, 3, 132, 141, [222, 233, 245, 258]), at('radio', 'Radio session', 72, 6, 3, 145, 157, [246, 256, 270, 286]), at('festival', 'Festival', 105, 6, 3, 152, 172, [279, 288, 300, 311]),
];
export const starsFor = (v: Venue, sound: number) => 1 + v.need.filter(n => sound >= n).length;
