// The boxes of the sound check: what a backstage pass buys. Each stands somewhere in a row between a musician and the speakers.
// Sound runs the way people read: along a row from left to right, then on to the row below. src/sim/soundcheck.ts adds it all up.
// A new one needs a picture in src/art/boxes.ts.

import { MAX_SPOTS } from './band.ts';

/** A row for everybody on stage. It starts with two places, and an amp adds a third to one row after the other. */
export const ROWS = MAX_SPOTS, FIRST_PLACES = 2, PLACES = 3;
/** Boxes that wait on the shelf, and how many of them get a new pass. */
export const SPARES = 6, TRADE = 3;
/** From here on, every Fame Level brings a pass. */
export const FIRST_PASS = 6;
/** What a pass gives to pick from. */
export const OFFER = 3;
/** Two level 1s make a level 2, and two of those a level 3, so the second step costs twice as much as the first. */
export const TOP = 3;

export interface Player { shop: string; /** The cheapest and the dearest instrument of their shop. */ cheap: boolean; dear: boolean; charm: number; /** Part of the genre that is playing. */ genre: boolean; /** What they bring, with the setlist in it. */ start: number }
export interface Box { k: string; level: number }
export type Cell = Box | null;

/** Something for each of the levels. */
type Three<T> = readonly [T, T, T];

/** Where a box is, for working out what it adds. */
export interface At { p: Player; row: number; col: number; /** 0 for level 1. */ l: number; cells: Cell[][]; /** What was added so far, row by row. */ added: number[][] }
export const near = (a: Pick<At, 'row' | 'col' | 'cells'>) => [a.cells[a.row]![a.col - 1], a.cells[a.row]![a.col + 1], a.cells[a.row - 1]?.[a.col], a.cells[a.row + 1]?.[a.col]].filter(x => x != null).length;
const before = (a: At) => a.cells[a.row]!.slice(0, a.col).filter(Boolean).length;
const shops = (a: At) => new Set(a.cells.flat().flatMap(x => x && KINDS[x.k]!.shop ? [x.k] : [])).size;

export interface Kind { name: string; /** Whose box it is. It only turns up once their musician is in the band. */ shop?: string; /** Fame Level from which it turns up. */ from: number; /** What it does, at each level. */ says: Three<string>; adds: (a: At) => number }
const three = <T,>(f: (l: number) => T): Three<T> => [f(0), f(1), f(2)];

/** Good in one case, and a little something in every other. */
export const GOOD = [3, 6, 10] as const, ELSE = [1, 2, 3] as const;
const picky = (when: string, fits: (a: At) => boolean) => ({ says: three(l => `+${GOOD[l]} ${when}, or +${ELSE[l]}`), adds: (a: At) => (fits(a) ? GOOD : ELSE)[a.l]! });
const own = (shop: string) => ({ shop, ...picky(`on ${shop}`, a => a.p.shop == shop) });
/** So much for every one of something. */
const each = (n: Three<number>, what: string, count: (a: At) => number) => ({ says: three(l => `+${n[l]} for every ${what}`), adds: (a: At) => n[a.l]! * count(a) });
/** Copies grow slowly, because what they copy grows too. A copy of a copy is worth nothing, or walls of echoes would beat everything else. */
const COPY = [1, 1.5, 2] as const, again = (b: Cell | undefined, n = 0, l: number) => b && b.k != 'echo' && b.k != 'mirror' ? Math.round(n * COPY[l]!) : 0;
const copies = (which: string): Three<string> => [`Repeats the box ${which} it`, `Repeats the box ${which} it 1.5 times`, `Repeats the box ${which} it twice`];
const GOOSE = [7, 12, 18] as const, FUZZ = [4, 7, 11] as const, SHARE = [.5, .75, 1] as const, MORE = ['', ', and 3 more', ', and 6 more'] as const;

export const KINDS: Record<string, Kind> = {
  strings: { name: 'New strings', from: 6, ...own('strings') },
  cowbell: { name: 'Cowbell', from: 6, ...own('percussion') },
  plunger: { name: 'Plunger', from: 6, ...own('brass') },
  reed: { name: 'Spare reed', from: 10, ...own('woodwind') },
  metronome: { name: 'Metronome', from: 13, ...own('keys') },
  button: { name: 'Red button', from: 16, ...own('electronic') },
  bellows: { name: 'Bellows', from: 19, ...own('folk') },
  rosin: { name: 'Rosin', from: 22, ...own('orchestra') },

  plug: { name: 'Big plug', from: 6, ...picky('in the first place', a => !a.col) },
  finale: { name: 'Big finish', from: 8, ...each([2, 3, 5], 'box before it in the row', before) },
  cable: { name: 'Long cable', from: 6, ...each([2, 4, 6], 'empty place in the row', a => a.cells[a.row]!.filter(x => !x).length) },
  goose: { name: 'Goose', from: 12, says: three(l => `+${GOOSE[l]}, or nothing when something touches it`), adds: a => near(a) ? 0 : GOOSE[a.l]! },

  echo: { name: 'Echo', from: 6, says: copies('before'), adds: a => again(a.cells[a.row]![a.col - 1], a.added[a.row]![a.col - 1], a.l) },
  mirror: { name: 'Mirror', from: 14, says: copies('above'), adds: a => again(a.cells[a.row - 1]?.[a.col], a.added[a.row - 1]?.[a.col], a.l) },
  strip: { name: 'Power strip', from: 9, ...each([1, 2, 3], 'box that touches it', near) },
  fuzz: { name: 'Fuzz', from: 6, says: three(l => `+${FUZZ[l]}, and -1 for the rows above and below`), adds: a => FUZZ[a.l]! },
  splitter: { name: 'Splitter', from: 11, says: three(l => `${['Half', 'Three quarters', 'All'][l]} of what comes before it, for the row below`), adds: () => 0 },
  choir: { name: 'Choir', from: 15, says: three(l => `+1 for every different shop box${MORE[l]}`), adds: a => shops(a) + 3 * a.l },

  toy: { name: 'Toy amp', from: 7, ...picky("on a shop's cheapest instrument", a => a.p.cheap) },
  tower: { name: 'Speaker tower', from: 17, ...picky("on a shop's most expensive instrument", a => a.p.dear) },
  spotlight: { name: 'Spotlight', from: 13, says: three(l => `As much as their charm${MORE[l]}`), adds: a => a.p.charm + 3 * a.l },
  jukebox: { name: 'Jukebox', from: 17, says: three(l => `+${GOOD[l]} for somebody in the genre, or nothing`), adds: a => a.p.genre ? GOOD[a.l]! : 0 },
};

/** How much of what came before it a splitter passes on. */
export const SPLIT = SHARE;
