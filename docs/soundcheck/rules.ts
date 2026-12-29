// The rules of Sound check, as proposed in README.md: every box, and what a board adds up to. No browser code.
// Sound runs the way people read: along a row from left to right, then on to the row below.

export interface Person { id: string; shop: string; /** 0 for the shop's cheapest instrument, 2 for its dearest. */ tier: number; charm: number; /** Part of the genre that is playing. */ genre: boolean; /** What they bring, with the setlist in it. */ start: number }
export interface Box { k: string; level: number }
export type Cell = Box | null;

/** Level 2 takes two boxes and level 3 takes four, so the second step costs twice as much as the first. */
export const TOP = 3;
/** Something for each of the three levels. */
type Three<T> = readonly [T, T, T];

/** Where a box is, for working out what it adds. */
export interface At { p: Person; row: number; col: number; /** 0 for level 1. */ l: number; cells: Cell[][]; /** What was added so far, row by row. */ added: number[][] }
const near = (a: At) => [a.cells[a.row]![a.col - 1], a.cells[a.row]![a.col + 1], a.cells[a.row - 1]?.[a.col], a.cells[a.row + 1]?.[a.col]].filter(x => x != null).length;
const before = (a: At) => a.cells[a.row]!.slice(0, a.col).filter(Boolean).length;
const shops = (a: At) => new Set(a.cells.flat().flatMap(x => x && KINDS[x.k]!.sort == 'shop' ? [x.k] : [])).size;

export interface Kind { name: string; sort: 'shop' | 'place' | 'neighbor' | 'person'; /** Fame level from which it turns up. */ from: number; /** What it does, at each level. */ says: Three<string>; adds: (a: At) => number }
const three = <T,>(f: (l: number) => T): Three<T> => [f(0), f(1), f(2)];

/** Good in one case, and a little something in every other. */
const GOOD = [3, 6, 10] as const, ELSE = [1, 2, 3] as const;
const picky = (when: string, fits: (a: At) => boolean) => ({ says: three(l => `+${GOOD[l]} ${when}, or +${ELSE[l]}`), adds: (a: At) => (fits(a) ? GOOD : ELSE)[a.l]! });
const own = (shop: string) => picky(`on ${shop}`, a => a.p.shop == shop);
/** So much for every one of something. */
const each = (n: Three<number>, what: string, count: (a: At) => number) => ({ says: three(l => `+${n[l]} for every ${what}`), adds: (a: At) => n[a.l]! * count(a) });
/** Copies grow slowly, because what they copy grows too. A copy of a copy is worth nothing, or walls of echoes would beat everything else. */
const COPY = [1, 1.5, 2] as const, again = (b: Cell | undefined, n = 0, l: number) => b && b.k != 'echo' && b.k != 'mirror' ? Math.round(n * COPY[l]!) : 0;
const copies = (which: string): Three<string> => [`Repeats the box ${which} it`, `Repeats the box ${which} it 1.5 times`, `Repeats the box ${which} it twice`];
const GOOSE = [7, 12, 18] as const, FUZZ = [4, 7, 11] as const, SHARE = [.5, .75, 1] as const, MORE = ['', ', and 3 more', ', and 6 more'] as const;

export const KINDS: Record<string, Kind> = {
  strings: { name: 'New strings', sort: 'shop', from: 6, ...own('strings') },
  cowbell: { name: 'Cowbell', sort: 'shop', from: 6, ...own('percussion') },
  plunger: { name: 'Plunger', sort: 'shop', from: 6, ...own('brass') },
  reed: { name: 'Spare reed', sort: 'shop', from: 10, ...own('woodwind') },
  metronome: { name: 'Metronome', sort: 'shop', from: 13, ...own('keys') },
  button: { name: 'Red button', sort: 'shop', from: 16, ...own('electronic') },
  bellows: { name: 'Bellows', sort: 'shop', from: 19, ...own('folk') },
  rosin: { name: 'Rosin', sort: 'shop', from: 22, ...own('orchestra') },

  plug: { name: 'Big plug', sort: 'place', from: 6, ...picky('in the first place', a => !a.col) },
  finale: { name: 'Big finish', sort: 'place', from: 8, ...each([2, 3, 5], 'box before it in the row', before) },
  cable: { name: 'Long cable', sort: 'place', from: 6, ...each([2, 4, 6], 'empty place in the row', a => a.cells[a.row]!.filter(x => !x).length) },
  goose: { name: 'Goose', sort: 'place', from: 12, says: three(l => `+${GOOSE[l]}, or nothing when something touches it`), adds: a => near(a) ? 0 : GOOSE[a.l]! },

  echo: { name: 'Echo', sort: 'neighbor', from: 6, says: copies('before'), adds: a => again(a.cells[a.row]![a.col - 1], a.added[a.row]![a.col - 1], a.l) },
  mirror: { name: 'Mirror', sort: 'neighbor', from: 14, says: copies('above'), adds: a => again(a.cells[a.row - 1]?.[a.col], a.added[a.row - 1]?.[a.col], a.l) },
  strip: { name: 'Power strip', sort: 'neighbor', from: 9, ...each([1, 2, 3], 'box that touches it', near) },
  fuzz: { name: 'Fuzz', sort: 'neighbor', from: 6, says: three(l => `+${FUZZ[l]}, and -1 for the rows above and below`), adds: a => FUZZ[a.l]! },
  splitter: { name: 'Splitter', sort: 'neighbor', from: 11, says: three(l => `${['Half', 'Three quarters', 'All'][l]} of what the boxes before it added, for the row below`), adds: () => 0 },
  choir: { name: 'Choir', sort: 'neighbor', from: 15, says: three(l => `+1 for every different shop box on the board${MORE[l]}`), adds: a => shops(a) + 3 * a.l },

  toy: { name: 'Toy amp', sort: 'person', from: 7, ...picky("on a shop's cheapest instrument", a => a.p.tier == 0) },
  tower: { name: 'Speaker tower', sort: 'person', from: 17, ...picky("on a shop's dearest instrument", a => a.p.tier == 2) },
  spotlight: { name: 'Spotlight', sort: 'person', from: 13, says: three(l => `As much as their charm${MORE[l]}`), adds: a => a.p.charm + 3 * a.l },
  jukebox: { name: 'Jukebox', sort: 'person', from: 17, says: three(l => `+${GOOD[l]} for somebody in the genre, or nothing`), adds: a => a.p.genre ? GOOD[a.l]! : 0 },
};

/** What every box adds, what other rows do to a row, and what every row and the whole board come to. */
export function work(people: Person[], cells: Cell[][]) {
  const rows = people.length, cols = cells[0]!.length, added = cells.map(r => r.map(() => 0)), from = people.map(() => 0);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const b = cells[i]![j]; if (!b) continue; const l = b.level - 1;
    added[i]![j] = KINDS[b.k]!.adds({ p: people[i]!, row: i, col: j, l, cells, added });
    if (b.k == 'fuzz') for (const x of [i - 1, i + 1]) if (x >= 0 && x < rows) from[x]! -= 1;
    if (b.k == 'splitter' && i + 1 < rows) from[i + 1]! += Math.floor(added[i]!.slice(0, j).reduce((n, x) => n + x, 0) * SHARE[l]!);
  }
  const out = people.map((p, i) => Math.max(0, p.start + from[i]! + added[i]!.reduce((n, x) => n + x, 0)));
  return { added, from, out, total: out.reduce((n, x) => n + x, 0) };
}
/** Two of the same kind and level join into one of the next level. */
export const joins = (a: Box, b: Box) => a.k == b.k && a.level == b.level && a.level < TOP;
export const join = (b: Box): Box => ({ k: b.k, level: b.level + 1 });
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
  at('club', 'Music club', 14, 5, 3, 77, 76, [98, 112, 126, 138]), at('hall', 'Town hall', 17, 5, 3, 91, 89, [128, 138, 148, 160]), at('fair', 'County fair', 20, 6, 3, 110, 107, [150, 164, 178, 194]),
  at('concert', 'Concert hall', 27, 6, 3, 126, 127, [180, 196, 212, 232]), at('stadium', 'Stadium', 29, 6, 3, 132, 141, [214, 219, 226, 244]), at('radio', 'Radio session', 33, 6, 3, 145, 157, [228, 239, 250, 274]), at('festival', 'Festival', 38, 6, 3, 152, 172, [252, 261, 270, 296]),
];
export const starsFor = (v: Venue, sound: number) => 1 + v.need.filter(n => sound >= n).length;
