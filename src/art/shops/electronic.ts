import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, NIGHT, NIGHT_DARK, PEARL, PEARL_DARK } from '../draw.ts';
import type { ShopArt } from '../shops.ts';

const PINK = '#ff5fa8', AQUA = '#3fe0d8', GLASS = '#16233f';
/** Pads on the building, dim in the paint and bright when their turn comes. */
const PADS = [['#a8356f', '#ff8ac4'], ['#a86a1c', '#ffd85e'], ['#1f8f8c', '#7ffff2'], ['#5f4bc4', '#b9a8ff']] as const;
const padAt = (i: number) => [71 + i % 4 * 18, 137 + (i >> 2) * 13] as const;
/** The bars on the screen when nothing moves, out of 7. */
const BARS = [3, 5, 6, 4, 5, 3, 2, 4];

export const electronic: ShopArt = {
  // a synthesizer stood on its end: keys down the left, everything that glows on the right
  building(p) {
    // two patch cables hang out of the side
    p.l(148, 54, 155, 60, 2, PINK); p.l(155, 60, 156, 84, 2, PINK); p.l(156, 84, 148, 92, 2, PINK); p.l(148, 74, 152, 78, 2, AQUA); p.l(152, 78, 152, 112, 2, AQUA); p.l(152, 112, 148, 118, 2, AQUA);
    p.r(10, 26, 140, 204, '#4b37a0'); p.r(142, 26, 8, 204, '#37277c'); p.r(62, 32, 2, 198, '#8a72ee');
    for (const [y, c] of [[53, PINK], [73, AQUA], [91, PINK], [117, AQUA]] as const) { p.r(144, y - 2, 6, 6, '#d8d4e8'); p.r(147, y, 3, 2, c); }
    // wooden end
    p.r(6, 22, 148, 11, '#c9803f'); p.r(6, 22, 148, 2, '#f0b070'); p.r(6, 30, 148, 3, '#8a4f26'); for (const [x, w] of [[14, 22], [46, 12], [70, 26], [128, 16]] as const) p.r(x, 27, w, 1, '#a8622c');
    // keys, seen from the side they are played on
    p.r(4, 33, 58, 197, INK); for (let i = 0; i < 14; i++) { const y = 34 + i * 14; p.r(5, y, 56, 13, '#fff'); p.r(5, y, 3, 13, '#cfc8e6'); p.r(5, y + 11, 56, 2, '#e2dcf4'); }
    for (let i = 0; i < 13; i++) if (i % 7 != 2 && i % 7 != 6) { const y = 43 + i * 14; p.r(30, y, 32, 9, INK); p.r(32, y + 1, 29, 3, '#57506e'); }
    // screen
    p.r(68, 37, 72, 36, INK); p.r(69, 38, 70, 1, '#8a72ee'); p.r(70, 40, 68, 31, GLASS); for (let y = 43; y < 70; y += 4) p.r(74, y, 60, 1, '#22365c');
    // knobs
    [[80, '#fff'], [104, GOLD], [128, PINK]].forEach(([x, c], i) => { const cx = x as number; for (const [dx, dy] of [[-11, 5], [-12, -2], [-8, -9], [0, -12], [8, -9], [12, -2], [11, 5]] as const) p.r(cx + dx - 1, 88 + dy, 2, 2, '#a99af0'); p.e(cx, 89.5, 9.5, 9.5, INK); p.e(cx, 88, 9, 9, '#cfc8e6'); p.e(cx, 87.5, 7, 7, c as string); const [dx, dy] = ([[-4, -4], [0, -6], [4, -3]] as const)[i]!; p.l(cx, 87, cx + dx, 87 + dy, 2, INK); });
    // sliders
    [8, 17, 3, 12, 20, 9].forEach((v, i) => { const x = 74 + i * 12; p.r(x - 1, 104, 5, 28, INK); p.r(x + 1, 107 + v, 1, 24 - v, i % 2 ? PINK : AQUA); p.r(x - 3, 104 + v, 9, 6, INK); p.r(x - 2, 105 + v, 7, 4, '#fff'); p.r(x - 2, 106 + v, 7, 1, i % 2 ? PINK : AQUA); });
    for (let i = 0; i < 8; i++) { const [x, y] = padAt(i); p.r(x - 1, y - 1, 16, 12, INK); p.r(x, y, 14, 10, PADS[i % 4]![0]); p.r(x, y, 14, 1, PADS[i % 4]![1]); }
    // whoever lives here has come up for air
    p.r(101, 9, 22, 13, '#d8e2ee'); p.r(101, 20, 22, 2, '#9aa8bd'); p.r(98, 13, 3, 6, PINK); p.r(123, 13, 3, 6, PINK); p.r(104, 12, 16, 7, GLASS); p.r(107, 14, 3, 3, AQUA); p.r(114, 14, 3, 3, AQUA); p.r(111, 7, 2, 2, '#9aa8bd'); p.r(110, 5, 4, 2, GOLD);
  },
  // the screen keeps time, the pads take turns, and at night it all glows and somebody plays the keys
  live(g, x, gy, time, still, night) {
    const top = gy - 230, R = (a: number, b: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x + a, top + b, w, h); }, beat = Math.floor(time * (night ? 4 : 2));
    if (night) { g.globalAlpha = .35; R(65, 34, 78, 3, AQUA); R(65, 73, 78, 3, AQUA); R(65, 37, 3, 36, AQUA); R(140, 37, 3, 36, AQUA); g.globalAlpha = 1; }
    BARS.forEach((calm, i) => {
      const n = still ? calm : 1 + Math.floor(Math.abs(Math.sin(time * (night ? 3.2 : 1.8) + i * 1.9) * .6 + Math.sin(time * 1.3 + i * .8) * .4) * (night ? 6.9 : 5)), b = 74 + i * 8;
      R(b, 69 - n * 4, 6, n * 4, AQUA); if (n > 4) R(b, 69 - n * 4, 6, (n - 4) * 4, GOLD); if (n > 6) R(b, 41, 6, 4, PINK);
    });
    for (let y = 44; y < 69; y += 4) R(74, y, 62, 1, GLASS);
    for (let i = 0; i < 8; i++) {
      if (still ? !night : night ? (i + beat) % 4 && (i * 3 + beat) % 8 : i != beat % 8) continue; const [a, b] = padAt(i), c = PADS[i % 4]![1];
      if (night) { g.globalAlpha = .3; R(a - 3, b - 3, 20, 16, c); g.globalAlpha = 1; } R(a, b, 14, 10, c); R(a + 2, b + 2, 5, 2, '#fff');
    }
    if (night) { const tune = [1, 4, 6, 4, 8, 6, 3, 5], k = 34 + (still ? 4 : tune[beat % 8]!) * 14; R(5, k, 25, 11, beat % 2 && !still ? AQUA : PINK); R(8, k + 2, 14, 2, '#fff'); g.globalAlpha = .35; R(108, 4, 8, 4, GOLD); R(110, 2, 4, 8, GOLD); g.globalAlpha = 1; }
    if (!still && time % 6 < .16) R(106, 14, 13, 3, GLASS);
  },
  // a record somebody dropped
  mat(p) {
    p.e(13, 5, 12, 4, '#3b3350'); p.e(13, 5, 9.6, 3, '#574c74'); p.e(13, 5, 8.6, 2.6, '#3b3350'); p.e(13, 5, 4.6, 1.6, PINK); p.r(12, 4, 2, 1, '#fff'); p.r(5, 3, 4, 1, '#a99af0'); p.r(17, 6, 4, 1, '#a99af0');
  },
  sprites: {
  drummachine: (p) => { p.r(2, 4, 20, 15, '#ff5f9e'); p.r(2, 4, 20, 1, '#ffb0d0'); p.r(2, 19, 20, 2, '#b8326c'); p.r(4, 6, 9, 4, GLASS); p.r(5, 8, 2, 1, AQUA); p.r(7, 7, 1, 1, AQUA); p.r(8, 8, 2, 1, AQUA); p.r(10, 7, 1, 1, AQUA); p.r(11, 8, 1, 1, AQUA); p.r(16, 7, 4, 2, INK); p.r(17, 6, 2, 4, INK); p.r(18, 6, 1, 2, '#fff'); [['#ff8a3c', '#ffe05e', '#fff', '#7ff0e8'], ['#ffe05e', '#fff', '#7ff0e8', '#ff8a3c']].forEach((row, j) => row.forEach((c, i) => { p.r(4 + i * 4, 11 + j * 4, 4, 3, INK); p.r(4 + i * 4, 11 + j * 4, 3, 3, c); })); },
  synth: (p) => { p.l(5, 18, 18, 22, 1, '#8d88a5'); p.l(18, 18, 5, 22, 1, '#8d88a5'); p.r(1, 6, 22, 12, '#6a45d8'); p.r(1, 6, 22, 1, '#a88cff'); p.r(1, 6, 2, 12, '#c9803f'); p.r(21, 6, 2, 12, '#c9803f'); [PINK, '#ffe05e', '#fff'].forEach((c, i) => p.r(4 + i * 3, 8, 2, 2, c)); p.r(14, 8, 6, 2, AQUA); p.r(3, 11, 18, 7, INK); for (let i = 0; i < 6; i++) p.r(3 + i * 3, 12, 2, 5, '#fff'); for (const x of [5, 8, 14, 17]) p.r(x - 1, 12, 2, 3, INK); },
  decks: (p) => { p.r(1, 4, 22, 14, '#aebfdc'); p.r(1, 4, 22, 1, '#e4ecfa'); p.r(1, 18, 22, 2, '#6f82ac'); for (const [x, c] of [[6, '#ff8a3c'], [17, '#3fe0d8']] as const) { p.e(x + .5, 11.5, 4.6, 4.6, INK); p.r(x - 3, 10, 1, 2, '#8d86aa'); p.r(x - 2, 9, 1, 1, '#8d86aa'); p.r(x + 3, 12, 1, 2, '#8d86aa'); p.r(x + 2, 14, 1, 1, '#8d86aa'); p.r(x - 1, 10, 3, 3, c); p.r(x, 11, 1, 1, '#fff'); p.l(x + 4, 6, x + 2, 9, 1, '#fff'); } p.r(11, 6, 2, 2, '#e8344e'); p.r(9, 17, 6, 1, '#5f5578'); p.r(12, 17, 2, 1, '#fff'); },
  },
  finishes: {
  drummachine: { from: ['#ff5f9e', '#ffb0d0', '#b8326c'], to: [['#38b8d8', '#a5ecfa', '#1f7f9c'], [PEARL, GOLD, PEARL_DARK], [NIGHT, '#7a64d6', NIGHT_DARK]], stars: [[21, 11], [21, 16], [14, 10]] },
  synth: { from: ['#6a45d8', '#a88cff', '#c9803f'], to: [['#e8544e', '#ff9c8a', '#8a4f26'], [PEARL, '#fff', GOLD], [NIGHT, '#7a64d6', GOLD_DARK]], stars: [[13, 7], [20, 10]] },
  decks: { from: ['#aebfdc', '#e4ecfa', '#6f82ac'], to: [['#7fd8a0', '#c9f5d9', '#3a9455'], [PEARL, GOLD, PEARL_DARK], [NIGHT, GOLD_LIGHT, NIGHT_DARK]], stars: [[2, 16], [21, 16], [2, 6]] },
  },
};
