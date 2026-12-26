import { GOLD, INK, type Pen } from './draw.ts';

// The looks of rare finds, and everything at the flea market.

/** paint: colors that take the place of the instrument's own, in the order of its finish. detail: something odd that fits the story, drawn on top. */
export const FIND_LOOK: Record<string, { paint: string[]; detail: (p: Pen) => void }> = {
  ukulele: { paint: ['#6f8fd0', '#4a66a8', '#c3d4f7', '#8d88a5'],
    detail: p => { p.r(10, 17, 1, 1, INK); p.r(13, 17, 1, 1, INK); p.r(17, 17, 2, 3, '#7dd3f8'); p.r(18, 16, 1, 1, '#7dd3f8'); } },
  acoustic: { paint: ['#a8683a', '#5f3a2a', '#3b2a2a'],
    detail: p => { p.r(6, 20, 3, 2, '#2b2140'); p.r(7, 19, 1, 1, '#ff8a3c'); p.r(16, 19, 2, 2, '#2b2140'); p.r(17, 18, 1, 1, '#ff8a3c'); p.l(19, 10, 19, 18, 1, '#c98253'); p.r(18, 7, 3, 4, '#fff'); p.r(18, 9, 3, 1, '#d9a066'); } },
  electric: { paint: ['#ff8a3c', '#c95a1e', '#ffd0a0', '#fff6b0'],
    detail: p => { p.l(15, 13, 18, 11, 1, '#fff'); p.r(17, 6, 6, 7, '#fff1d0'); p.r(19, 7, 1, 5, '#d63d3f'); p.r(20, 7, 1, 1, '#d63d3f'); p.r(20, 9, 1, 1, '#d63d3f'); p.r(20, 11, 1, 1, '#d63d3f'); p.r(21, 8, 1, 1, '#d63d3f'); p.r(21, 10, 1, 1, '#d63d3f'); } },
  tambourine: { paint: ['#a06bf0', '#ffd0f0'],
    detail: p => { p.r(8, 12, 3, 1, INK); p.r(14, 12, 3, 1, INK); p.e(12.5, 16.5, 1.6, 1.8, INK); } },
  bongos: { paint: ['#c6cde2', '#8d95b0', '#dfe4f2', '#a4abc4'],
    detail: p => { for (const [x, y] of [[5, 13], [8, 16], [15, 15], [18, 19]] as const) { p.r(x, y, 2, 2, '#8d95b0'); p.r(x, y, 1, 1, '#6d7590'); } p.r(17, 3, 1, 7, '#8d88a5'); p.r(18, 3, 4, 3, '#ff6a5a'); } },
  drums: { paint: ['#b8a58a', '#8a7558', '#fff1d0'],
    detail: p => { p.r(6, 3, 6, 3, '#a5d8ff'); p.r(5, 4, 8, 2, '#d0ebff'); p.r(14, 3, 5, 3, '#ffd0e0'); p.r(13, 4, 7, 2, '#ffe6ef'); p.r(8, 13, 8, 6, '#d0ebff'); p.r(9, 12, 6, 8, '#d0ebff'); p.r(9, 14, 6, 1, '#a5d8ff'); p.r(9, 17, 6, 1, '#a5d8ff'); } },
  trumpet: { paint: ['#ff9a5c', '#c9603a', '#ffd0a8'],
    detail: p => { p.l(8, 13, 12, 15, 2, '#ffe2c0'); p.l(8, 15, 12, 13, 2, '#ffe2c0'); p.r(10, 14, 1, 1, '#d99a6a'); p.r(20, 9, 2, 3, INK); } },
  trombone: { paint: ['#c6cde2', '#8d95b0', '#f4f6fc'],
    detail: p => { p.r(8, 9, 6, 6, '#fff1d0'); p.e(11, 12, 2.2, 2.2, GOLD); p.r(11, 11, 1, 3, INK); } },
  tuba: { paint: ['#e88aa8', '#b8567a', '#ffd0dc'],
    detail: p => { p.r(13, 15, 9, 7, '#fff'); p.r(14, 17, 6, 1, '#8d88a5'); p.r(14, 19, 4, 1, '#8d88a5'); p.r(16, 13, 2, 3, '#d63d3f'); } },
  recorder: { paint: ['#d9d2bd', '#a89f85', '#8a8068', '#ebe5d2'],
    detail: p => { p.r(10, 13, 1, 2, '#6b6350'); p.r(11, 14, 1, 1, '#6b6350'); p.r(8, 20, 3, 2, '#58b75a'); p.r(13, 5, 3, 1, '#58b75a'); p.r(15, 6, 1, 3, '#3a9455'); p.r(14, 16, 2, 1, '#58b75a'); } },
  clarinet: { paint: ['#2f6f8a', '#5fa8c4', '#24566c', '#fff1d0'],
    detail: p => { p.r(8, 5, 3, 4, '#d63d3f'); p.r(13, 5, 3, 4, '#d63d3f'); p.r(11, 6, 2, 2, '#8a1f2f'); } },
  sax: { paint: ['#4a5fc0', '#2f3d8a', '#a8b8ff'],
    detail: p => { p.r(14, 2, 8, 3, '#d8d4e8'); p.r(16, 1, 4, 2, '#fff'); for (const [x, y] of [[15, 6], [18, 7], [21, 6]] as const) p.r(x, y, 1, 2, '#7dd3f8'); } },
  melodica: { paint: ['#e8544e', '#ffb0a0', '#a82f2f', '#fff1d0'],
    detail: p => { p.r(2, 4, 2, 5, '#e8544e'); p.r(2, 10, 1, 2, '#e8544e'); } },
  accordion: { paint: ['#5a6fc0', '#a8b8f0', '#33407a', '#fff1d0'],
    detail: p => { p.r(16, 8, 2, 1, INK); p.r(20, 8, 1, 1, INK); p.r(1, 3, 6, 2, '#fff'); p.r(2, 1, 4, 2, '#ff8fb8'); p.r(5, 0, 3, 2, '#ff8fb8'); p.r(8, 1, 2, 2, '#fff'); } },
  grand: { paint: ['#b9b4d6', '#dcd8f0', '#fff', '#7fe8d8'],
    detail: p => { p.r(12, 5, 2, 3, INK); p.r(16, 5, 2, 3, INK); p.r(14, 9, 2, 1, INK); } },
  drummachine: { paint: ['#c9b48a', '#ebdcb8', '#8a7550'],
    detail: p => { p.r(4, 6, 9, 5, '#16323a'); p.e(8.5, 8.5, 2.6, 2.6, '#fff'); p.r(8, 7, 1, 2, INK); p.r(8, 8, 2, 1, INK); } },
  synth: { paint: ['#d8d4e8', '#fff', '#8d88a5'],
    detail: p => { p.r(3, 8, 18, 9, '#eceaf6'); p.r(3, 16, 18, 1, '#b8b2cc'); p.r(7, 9, 10, 7, GOLD); p.e(12, 12.5, 4.2, 3, '#a82f2f'); p.e(12, 11.8, 4.2, 2.6, '#e8344e'); p.r(10, 10, 2, 1, '#ff9aa8'); } },
  decks: { paint: ['#ffd0e0', '#fff', '#d98aa8'],
    detail: p => { p.r(11, 3, 1, 1, '#e8344e'); p.r(13, 3, 1, 1, '#e8344e'); p.r(11, 4, 3, 1, '#e8344e'); p.r(12, 5, 1, 1, '#e8344e'); for (const [x, y, c] of [[3, 17, GOLD], [7, 18, '#38c7c0'], [16, 18, '#a06bf0'], [20, 17, GOLD]] as const) p.r(x, y, 1, 1, c); } },
  harmonica: { paint: ['#a5d8ff', '#5a9fd8', '#fff', '#fff1d0'],
    detail: p => { for (const [x, y, r] of [[5, 5, 2.4], [18, 4, 2.8], [12, 3, 1.5]] as const) { p.e(x, y, r, r, '#d0ebff'); p.r(Math.floor(x) - 1, Math.floor(y) - 1, 1, 1, '#fff'); } } },
  banjo: { paint: ['#7fae4a', '#d8d4e8', '#a8683a', '#6b4030'],
    detail: p => { p.r(3, 5, 2, 4, '#fff1d0'); p.r(2, 4, 2, 2, '#fff1d0'); p.r(12, 5, 2, 3, '#fff1d0'); p.r(6, 12, 1, 2, INK); p.r(10, 12, 1, 2, INK); } },
  bagpipes: { paint: ['#2f8a8a', '#1d5560', '#8fe0c0', '#4a4a3a', '#d8f0e0'],
    detail: p => { p.r(4, 13, 5, 3, '#ff8a3c'); p.r(2, 12, 2, 1, '#ff8a3c'); p.r(2, 16, 2, 1, '#ff8a3c'); p.r(3, 13, 1, 3, '#ff8a3c'); p.r(8, 13, 1, 1, INK); } },
  violin: { paint: ['#a5c46a', '#6f8f3e', '#5b4a2a'],
    detail: p => { p.l(3, 2, 6, 7, 2, '#3aa7f0'); p.l(9, 2, 7, 7, 2, '#d63d3f'); p.e(6.5, 9, 3.2, 3.2, '#d8d4e8'); p.r(6, 7, 2, 1, INK); p.r(7, 8, 1, 1, INK); p.r(6, 9, 1, 1, INK); p.r(6, 10, 2, 1, INK); } },
  cello: { paint: ['#4a7fd0', '#2f5aa0', '#c9803f'],
    detail: p => { p.r(8, 18, 3, 2, '#ffc53d'); p.r(13, 19, 3, 2, '#ff8fb8'); p.r(13, 10, 3, 2, '#7ff0b0'); p.r(9, 11, 2, 2, '#fff'); } },
  harp: { paint: ['#3b3350', '#2b2140', '#8d88a5'],
    detail: p => { for (const x of [3.5, 11.5]) { p.e(x, 21, 3, 2.8, '#2b2140'); p.e(x, 21, 1.4, 1.4, '#d8d4e8'); } p.r(1, 12, 3, 1, '#fff'); p.r(0, 15, 3, 1, '#fff'); p.r(1, 18, 3, 1, '#fff'); } },
};

/** Things on the tables, the tables themselves, and the Book. */
export const MARKET_ART: Record<string, (p: Pen) => void> = {
  /** A request, on paper with a pin. */
  paper: p => { p.r(4, 4, 16, 18, '#fffaf0'); p.r(4, 19, 16, 3, '#e0d2b4'); p.r(7, 10, 10, 2, '#8d88a5'); p.r(7, 14, 7, 2, '#8d88a5'); p.e(12, 5, 3, 3, '#ff6a5a'); p.r(11, 3, 1, 1, '#fff'); },
  boot: p => { p.r(7, 3, 8, 12, '#8a4b2a'); p.r(7, 3, 8, 2, '#c9803f'); p.e(14, 17, 7, 4, '#8a4b2a'); p.r(6, 20, 16, 2, '#3b2a2a'); for (const y of [7, 10, 13]) p.r(12, y, 4, 1, '#fff1d0'); },
  teapot: p => { p.e(11, 14, 7, 6.5, '#7dd3f8'); p.l(18, 14, 22, 9, 2, '#7dd3f8'); p.r(1, 11, 2, 6, '#5a9fd8'); p.r(2, 10, 3, 2, '#5a9fd8'); p.r(2, 16, 3, 2, '#5a9fd8'); p.r(6, 7, 10, 2, '#5a9fd8'); p.r(10, 4, 3, 3, '#ff8fb8'); p.e(11, 14, 2.4, 2.4, '#ff8fb8'); p.r(7, 11, 1, 4, '#fff'); },
  clock: p => { p.e(12, 13, 8.5, 8.5, '#ff6a5a'); p.e(12, 13, 6.4, 6.4, '#fff'); p.r(12, 9, 1, 5, INK); p.r(12, 13, 4, 1, INK); p.e(6, 4, 2.6, 2.2, '#ffc53d'); p.e(18, 4, 2.6, 2.2, '#ffc53d'); p.r(5, 21, 3, 2, '#5f5578'); p.r(16, 21, 3, 2, '#5f5578'); },
  toaster: p => { p.r(6, 3, 5, 7, '#e0a055'); p.r(13, 4, 5, 6, '#e0a055'); p.r(3, 9, 18, 11, '#c6cde2'); p.r(3, 9, 18, 2, '#f4f1ff'); p.r(4, 20, 16, 2, '#5f5578'); p.r(20, 12, 2, 3, INK); p.r(6, 14, 7, 1, '#8d95b0'); },
  cactus: p => { p.r(9, 3, 6, 13, '#58b75a'); p.r(4, 7, 3, 6, '#58b75a'); p.r(4, 11, 6, 2, '#58b75a'); p.r(17, 5, 3, 6, '#58b75a'); p.r(14, 9, 6, 2, '#58b75a'); p.r(10, 5, 1, 9, '#a6e06a'); p.r(6, 16, 12, 6, '#d9743a'); p.r(5, 15, 14, 2, '#f0913a'); p.r(11, 1, 3, 2, '#ff8fb8'); },
  painting: p => { p.r(2, 4, 20, 17, '#ffc53d'); p.r(4, 6, 16, 13, '#a5e2fa'); p.e(8, 18, 6, 4, '#58b75a'); p.e(16, 19, 5, 4, '#3a9455'); p.r(4, 19, 16, 2, '#ffc53d'); p.r(15, 8, 3, 3, '#fff0a0'); },
  bear: p => { p.e(12, 9, 7, 6, '#c98253'); p.e(6, 4, 2.6, 2.6, '#c98253'); p.e(18, 4, 2.6, 2.6, '#c98253'); p.e(12, 18, 6, 5, '#c98253'); p.e(12, 11, 3, 2.4, '#ffe2a8'); p.r(9, 7, 1, 2, INK); p.r(14, 7, 2, 2, '#fff'); p.r(11, 10, 2, 1, INK); p.e(12, 19, 3, 3, '#ffe2a8'); },
  shoebox: p => { p.r(3, 10, 18, 12, '#d9924a'); p.r(2, 7, 20, 4, '#f2b872'); p.r(6, 14, 7, 4, '#fff'); p.r(7, 15, 5, 1, '#e8344e'); p.l(15, 6, 19, 3, 2, '#c98253'); p.r(7, 4, 5, 3, '#7dd3f8'); },
  clearance: p => { p.r(2, 12, 10, 10, '#d9924a'); p.r(2, 12, 10, 2, '#f2b872'); p.r(12, 9, 10, 13, '#b8743a'); p.r(12, 9, 10, 2, '#d9924a'); p.r(4, 4, 8, 8, '#d9924a'); p.r(4, 4, 8, 2, '#f2b872'); p.r(15, 3, 1, 6, '#5f5578'); p.r(13, 2, 5, 3, '#ffe08a'); p.r(6, 16, 3, 2, '#fff'); p.r(15, 14, 4, 3, '#fff'); },
  estate: p => { p.r(11, 1, 2, 5, '#8d88a5'); p.r(4, 10, 16, 2, '#ffc53d'); p.r(11, 5, 2, 10, '#ffc53d'); for (const x of [3, 11, 19]) { p.r(x, 7, 2, 3, '#fff'); p.r(x, 5, 2, 2, '#ffe08a'); } for (const [x, y] of [[4, 13], [8, 14], [15, 14], [19, 13]] as const) p.r(x, y, 1, 3, '#bff0ff'); p.e(12, 17, 3, 3, '#bff0ff'); p.r(11, 20, 2, 2, '#fff'); },
  flyer: p => { p.r(4, 2, 16, 20, '#ffe08a'); p.r(4, 2, 16, 5, '#a06bf0'); p.r(6, 4, 12, 1, '#fff'); p.r(6, 15, 8, 1, '#8a5230'); p.r(6, 18, 11, 1, '#8a5230'); p.r(8, 9, 8, 4, '#38c7c0'); p.r(10, 9, 2, 4, '#fff1d0'); p.r(14, 9, 2, 4, '#fff1d0'); p.r(17, 19, 3, 3, '#e0b050'); },
  hand: p => { p.r(9, 2, 3, 11, '#ffd3ae'); p.r(12, 8, 3, 6, '#ffd3ae'); p.r(15, 9, 3, 6, '#ffd3ae'); p.r(6, 11, 12, 8, '#ffd3ae'); p.r(4, 10, 3, 5, '#ffd3ae'); p.r(8, 19, 9, 3, '#3aa7f0'); },
  novel: p => { p.r(4, 3, 15, 18, '#a06bf0'); p.r(4, 3, 3, 18, '#7a3fd0'); p.r(6, 19, 13, 2, '#fff'); p.r(9, 7, 7, 2, '#ffc53d'); p.r(10, 11, 5, 1, '#dcc6ff'); },
  album: p => { p.r(2, 5, 9, 15, '#fff1d0'); p.r(13, 5, 9, 15, '#fff1d0'); p.r(1, 4, 1, 17, '#d63d3f'); p.r(22, 4, 1, 17, '#d63d3f'); p.r(1, 20, 22, 2, '#d63d3f'); p.r(11, 4, 2, 17, '#e0c48c'); for (const y of [8, 11, 14]) { p.r(4, y, 5, 1, '#8d88a5'); p.r(15, y, 5, 1, '#8d88a5'); } },
};
/** What the junk on a table is, with some things the game already has. */
export const JUNK = ['boot', 'teapot', 'clock', 'toaster', 'cactus', 'painting', 'bear', 'novel', 'sock', 'sandwich', 'snail', 'teeth', 'sausage'];

/** The bare table under what was lifted. near: 1 beside the treasure, where it was polished, to 3 far away, under dust and cobwebs. */
const boards = new Map<number, string>();
export function boardUrl(near: number): string {
  let u = boards.get(near); if (u) return u;
  const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d')!, R = (x: number, y: number, w: number, h: number, k: string) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  let seed = 5; const at = (n: number) => (seed = seed * 16807 % 2147483647) % n;
  R(0, 0, 24, 24, '#a8683a'); for (const y of [7, 15, 23]) R(0, y, 24, 1, '#7a4022'); R(5, 3, 6, 1, '#8a5230'); R(13, 11, 7, 1, '#8a5230'); R(3, 19, 8, 1, '#8a5230');
  if (near == 1) for (const [x, y, s] of [[6, 5, 2], [16, 13, 3], [8, 17, 1]] as const) { R(x - s, y, s * 2 + 1, 1, '#fff6b0'); R(x, y - s, 1, s * 2 + 1, '#fff6b0'); }
  if (near == 2) for (let i = 0; i < 60; i++) R(at(23), at(24), 1 + at(2), 1, i % 3 ? '#cfc8dd' : '#b9b2c9');
  if (near == 3) { R(0, 0, 24, 24, '#b9b2c9'); for (let i = 0; i < 40; i++) R(at(23), at(24), 2, 1, i % 2 ? '#d6d0e2' : '#a39bb8'); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { g.fillRect(i, 0, 1, 1); g.fillRect(0, i, 1, 1); g.fillRect(i, i, 1, 1); } for (const r of [4, 8, 11]) for (let i = 0; i <= r; i++) g.fillRect(i, r - i, 1, 1); }
  boards.set(near, u = c.toDataURL()); return u;
}
