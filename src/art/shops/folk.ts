import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, NIGHT, NIGHT_DARK, PEARL, PEARL_DARK, sprite, type Pen } from '../draw.ts';
import type { ShopArt } from '../shops.ts';

const IVORY = '#fff1d0', IVORY_DARK = '#e0c48c', RED = '#d8404a', NAVY = '#33406a';

/** Red tartan at a point of the cloth: 0 to 2 for lit, plain and shaded. */
const PLAID = [['#f0605f', '#a83c58', '#46578a'], [RED, '#8f2f4c', NAVY], ['#a82f42', '#6b2542', '#262c50']] as const;
const SETT = 34, wide = (t: number) => (t % SETT + SETT) % SETT < 11 ? 1 : 0;
/** One pixel wide wherever the cloth bends: a line is drawn where it passes between this pixel and the next. */
const crosses = (t: number, next: number, at: number) => Math.floor((t - at) / SETT) != Math.floor((next - at) / SETT), thin = (t: number, next: number) => crosses(t, next, 5.5) ? GOLD : crosses(t, next, 22.5) ? IVORY : '';


/** A leaning wooden pipe with ivory rings, from its open top to where it goes into the bag. Rings are shares of its length. */
function pipe(p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, rings: number[]) {
  const at = (y: number) => Math.round(x0 + (x1 - x0) * (y - y0) / (y1 - y0) - w / 2);
  const row = (y: number, h: number, more: number, c: string, light: string, dark: string) => { for (let i = 0; i < h; i++) { const x = at(y + i) - more, n = w + more * 2; p.r(x, y + i, n, 1, c); p.r(x + 2, y + i, 2, 1, light); p.r(x + n - 3, y + i, 3, 1, dark); } };
  row(y0, y1 - y0, 0, '#6b4030', '#a06a4a', '#472a26');
  // thinner where one part slides into the next
  rings.forEach(r => { const y = Math.round(y0 + (y1 - y0) * r); row(y, 7, -1, '#d8d4e8', '#fff', '#8d88a5'); row(y + 7, 6, 2, IVORY, '#fff', IVORY_DARK); row(y + 13, 2, 1, GOLD, GOLD_LIGHT, GOLD_DARK); });
  row(y0 + 2, 9, 3, IVORY, '#fff', IVORY_DARK); row(y0 + 11, 2, 1, GOLD, GOLD_LIGHT, GOLD_DARK); p.e(x0, y0 + 2, w / 2 + 3, 3, '#fff'); p.e(x0, y0 + 2, w / 2, 1.8, INK);
}
/** A green and gold cord that hangs from one pipe to the next. */
function cord(p: Pen, x0: number, y0: number, x1: number, y1: number, sag: number) { for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)); p.r(x, y - 1, 1, 4, INK); p.r(x, y, 1, 2, Math.floor(x / 3) % 2 ? '#3a9455' : GOLD); } }
function tassel(p: Pen, x: number, y: number) { p.r(x - 2, y, 5, 4, GOLD); p.r(x - 3, y + 4, 7, 2, '#2d7a48'); p.r(x - 3, y + 6, 7, 7, '#3a9455'); for (const i of [-2, 0, 2]) p.r(x + i, y + 6, 1, 8, '#6ac87a'); }

const MID = 74;
/** The pipes at one moment of a breath: 0 is out and FULL is in. Only the bag grows, and it always covers the smaller one. */
function pipes(p: Pen, breath: number) {
  pipe(p, 12, 48, 32, 112, 8, [.42]); pipe(p, 42, 34, 54, 108, 11, [.42]); pipe(p, 73, 22, 76, 108, 11, [.45]); pipe(p, 112, 1, 98, 112, 13, [.26, .62]);
  cord(p, 47, 71, 74, 69, 5); cord(p, 76, 69, 103, 66, 5); tassel(p, 61, 75); tassel(p, 89, 72);
  // the chanter, with holes for giant fingers
  for (let y = 124; y < 166; y++) { const x = Math.round(138 + (y - 124) * .28); p.r(x - 5, y, 11, 1, '#6b4030'); p.r(x - 3, y, 2, 1, '#a06a4a'); p.r(x + 3, y, 3, 1, '#472a26'); } for (let i = 0; i < 3; i++) p.r(141 + i * 3, 138 + i * 9, 4, 4, INK); p.r(143, 164, 15, 2, GOLD); p.r(143, 166, 16, 6, IVORY); p.r(145, 166, 2, 6, '#fff'); p.r(155, 166, 4, 6, IVORY_DARK);
  // a sheep who found the softest seat in town, and goes up and down with it
  const s = 99 - breath, wool = '#fff6e6', shade = '#e6d5bc', face = '#4a4058'; for (const [x, y, r] of [[112, 1, 5], [117, -4, 6], [124, -4, 6], [113, 7, 6], [121, 3, 9], [121, 8, 9]] as const) p.e(x, s + y, r, r, wool); p.e(118, s + 11, 10, 4, shade); p.r(111, s - 1, 3, 1, shade); p.r(116, s - 5, 3, 1, shade); p.r(118, s + 2, 3, 1, shade); p.r(112, s + 5, 3, 1, shade);
  p.e(129, s + 1, 5, 6.5, face); p.r(123, s - 3, 4, 3, face); p.r(133, s - 3, 3, 3, face); p.r(127, s - 1, 2, 2, '#fff'); p.r(131, s - 1, 2, 2, '#fff'); p.r(128, s, 1, 1, INK); p.r(132, s, 1, 1, INK); p.r(128, s + 5, 3, 1, '#ff9aa8'); p.e(128.5, s - 5, 4.5, 3, '#fff');
  // the bag. Its cloth bulges towards you, so the pattern closes up at the edges
  const cy = 156, rx = 68, ry = 66 + breath;
  for (let y = cy - ry; y < 230; y++) {
    const dy = (y + .5 - cy) / (y < cy ? ry : 90), grow = breath * Math.max(0, Math.min(1, (158 - y) / 40)), half = Math.sqrt(Math.max(0, 1 - dy * dy)) * (rx + grow * .7), down = (y: number) => Math.asin(Math.max(-1, Math.min(1, (y + .5 - cy) / (y < cy ? ry : 90)))) * 62 - breath * .8, v = down(y), across = (x: number) => Math.asin(Math.max(-1, Math.min(1, (x + .5 - MID) / (rx + 3)))) * 62;
    for (let x = Math.round(MID - half); x < Math.round(MID + half); x++) { const dx = (x + .5 - MID) / (rx + 3), lit = ((x - 52) / 40) ** 2 + ((y - 122 + breath) / (22 + breath)) ** 2 < 1; p.r(x, y, 1, 1, thin(across(x), across(x + 1)) || thin(v, down(y + 1)) || PLAID[lit ? 0 : dx * .9 + dy * .42 > .56 ? 2 : 1][wide(across(x)) + wide(v)]!); }
  }
  // where each pipe goes in
  for (const [x, y, w] of [[31, 104, 12], [54, 95, 16], [76, 90, 16], [98, 93, 18], [138, 121, 14]] as const) { const t = y - breath; p.e(x, t + 9, w / 2 + 2, 4, '#7a2338'); p.r(x - w / 2, t, w, 9, '#2d7a48'); p.r(x - w / 2, t, w, 2, GOLD); p.r(x - w / 2 + 2, t + 2, 2, 7, '#6ac87a'); p.r(x + w / 2 - 3, t + 2, 3, 7, '#1f5a36'); }
}

const FULL = 4, BREATH = 6; let breaths: HTMLCanvasElement[] | undefined;
export const folk: ShopArt = {
  building: p => pipes(p, 0),
  // slowly in, slowly out, with a puff from the pipes
  live(g, x, gy, time, still) {
    if (still) return; const t = time % BREATH / BREATH, size = Math.round((1 - Math.cos(t * Math.PI * 2)) / 2 * FULL);
    breaths ??= Array.from({ length: FULL }, (_, i) => sprite(160, 163, p => pipes(p, i + 1))); if (size) g.drawImage(breaths[size - 1]!, x, gy - 230);
    const out = (t - .55) / .4; if (out < 0 || out > 1) return; g.globalAlpha = (1 - out) * .9; g.fillStyle = '#fff';
    for (const [px, py, r] of [[42, 34, 6], [73, 22, 6], [112, 1, 7]] as const) { const w = Math.round(r + out * 5), cx = x + px + Math.round(out * 5), cy = gy - 233 + py - Math.round(out * 14); g.fillRect(cx - w / 2 | 0, cy - w + 2, w, w - 2); g.fillRect((cx - w / 2 | 0) - 1, cy - w + 3, w + 2, w - 4); } g.globalAlpha = 1;
  },
  // a tartan picnic blanket
  mat(p) {
    p.r(4, 1, 18, 8, RED); for (const x of [2, 22]) for (const y of [1, 3, 5, 7]) p.r(x, y, 2, 1, IVORY); p.r(7, 1, 4, 8, '#8f2f4c'); p.r(16, 1, 4, 8, '#8f2f4c'); p.r(4, 3, 18, 3, '#8f2f4c'); p.r(7, 3, 4, 3, NAVY); p.r(16, 3, 4, 3, NAVY); p.r(13, 1, 1, 8, GOLD); p.r(4, 7, 18, 1, GOLD);
  },
  sprites: {
  harmonica: (p) => { p.r(4, 6, 16, 1, '#f2f8ff'); p.r(3, 7, 18, 3, '#c3d2e6'); p.r(4, 7, 16, 1, '#f2f8ff'); p.r(1, 10, 22, 5, '#e2453f'); for (let x = 4; x < 20; x += 3) p.r(x, 11, 2, 3, INK); p.r(3, 15, 18, 2, '#c3d2e6'); p.r(4, 17, 16, 1, '#8fa2bf'); p.r(7, 8, 10, 1, '#8fa2bf'); p.r(2, 12, 1, 1, '#f2f8ff'); p.r(21, 12, 1, 1, '#f2f8ff'); },
  banjo: (p) => { p.l(20, 3, 12, 11, 2, '#8a4b2a'); p.l(20, 2, 19, 4, 3, '#5b3a2a'); p.r(17, 2, 1, 1, '#fff'); p.r(21, 6, 1, 1, '#fff'); p.r(16, 9, 2, 1, '#fff'); p.e(8.5, 15.5, 7.6, 7.6, '#8a2f3f'); p.e(8.5, 15.5, 6, 6, '#fff6df'); for (const [x, y] of [[8, 8], [2, 11], [1, 17], [4, 21], [10, 22], [14, 18]] as const) p.r(x, y, 1, 1, '#d8d4e8'); p.l(18, 5, 6, 17, 1, '#8d88a5'); p.r(4, 16, 1, 1, INK); p.l(4, 16, 7, 19, 1, INK); p.r(5, 12, 3, 1, '#fff'); },
  bagpipes: (p) => { for (const [x, y] of [[4, 5], [9, 3], [14, 1]] as const) { p.r(x, y, 2, 12, '#6b4030'); p.r(x - 1, y, 4, 2, IVORY); p.r(x, y + 5, 2, 1, IVORY); } p.l(18, 13, 21, 21, 2, '#6b4030'); p.r(20, 21, 3, 2, IVORY); p.e(10, 16, 8.6, 5.8, RED); p.r(5, 11, 2, 10, NAVY); p.r(12, 10, 2, 12, NAVY); p.r(2, 15, 16, 2, NAVY); p.r(9, 11, 1, 11, GOLD); p.r(2, 19, 15, 1, GOLD); },
  // lost at the festival
  wristband: (p) => { p.l(18, 14, 21, 20, 3, '#ff5fa2'); p.r(20, 20, 3, 2, GOLD); p.e(12, 11.5, 10, 6, '#ff5fa2'); p.e(12, 9.5, 8, 3.2, INK); p.e(12, 9, 6.6, 2.2, '#a82f6e'); for (const x of [4, 7, 16, 19]) p.r(x, x == 7 || x == 16 ? 14 : 12, 1, 3, GOLD); p.r(9, 13, 6, 4, '#fff'); p.r(10, 14, 4, 1, INK); p.r(10, 16, 2, 1, '#a82f6e'); },
  peg: (p) => { p.r(11, 5, 3, 15, '#9aa8bd'); p.r(11, 5, 1, 15, '#f2f8ff'); p.r(12, 20, 1, 3, '#9aa8bd'); p.r(11, 2, 7, 3, '#9aa8bd'); p.r(11, 2, 6, 1, '#f2f8ff'); p.r(16, 4, 2, 4, '#9aa8bd'); p.r(10, 8, 5, 3, '#ff8a3c'); p.l(9, 10, 5, 12, 2, '#ff8a3c'); p.l(5, 12, 4, 17, 2, '#ff8a3c'); p.l(4, 18, 7, 20, 2, '#ff8a3c'); p.r(10, 8, 5, 1, '#ffc08a'); },
  sausage: (p) => { p.l(5, 9, 10, 14, 6, '#c9603a'); p.l(10, 14, 17, 15, 6, '#c9603a'); p.l(6, 8, 11, 12, 1, '#f0a070'); p.l(12, 12, 17, 13, 1, '#f0a070'); p.r(2, 7, 2, 2, '#8a3a20'); p.r(21, 14, 2, 2, '#8a3a20'); for (const x of [8, 12, 16]) p.l(x, 14, x + 1, 17, 1, '#8a3a20'); p.l(5, 13, 9, 17, 1, GOLD); p.l(9, 17, 18, 18, 1, GOLD); },
  },
  finishes: {
  harmonica: { from: ['#c3d2e6', '#8fa2bf', '#f2f8ff', '#e2453f'], to: [['#4fb8a8', '#2f8a80', '#c9fff0', GOLD], [PEARL, PEARL_DARK, '#fff', GOLD], [NIGHT, NIGHT_DARK, '#7a64d6', GOLD_DARK]], stars: [[5, 8], [18, 8], [11, 16]] },
  banjo: { from: ['#8a2f3f', '#d8d4e8', '#8a4b2a', '#5b3a2a'], to: [['#2f8ac0', '#fff', '#8a4b2a', '#5b3a2a'], [PEARL_DARK, GOLD, PEARL, GOLD], [NIGHT, GOLD, NIGHT, NIGHT_DARK]], stars: [[5, 14], [11, 18]] },
  bagpipes: { from: [RED, NAVY, GOLD, '#6b4030', IVORY], to: [['#3fa35a', '#1f4a6a', GOLD, '#6b4030', IVORY], [PEARL, PEARL_DARK, GOLD, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, '#7a64d6', NIGHT_DARK, GOLD]], stars: [[8, 13], [15, 18], [4, 18]] },
  },
};
