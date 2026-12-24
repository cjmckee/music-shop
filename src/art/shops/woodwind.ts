import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, NIGHT, NIGHT_DARK, PEARL, PEARL_DARK } from '../draw.ts';
import type { ShopArt } from '../shops.ts';

export const woodwind: ShopArt = {
  building(p) {
    for (let i = 0; i < 7; i++) { const x = 8 + i * 21, y = 12 + i * 17; p.r(x, y, 20, 230 - y, '#e0a860'); p.r(x + 14, y, 6, 230 - y, '#b87c3c'); p.r(x + 3, y, 3, 230 - y, '#f8d49a'); p.e(x + 10, y + 2, 10, 5, '#f8d49a'); p.e(x + 10, y + 2, 7, 3, '#5b3a2a'); p.r(x + 19, y + 6, 2, 230 - y, '#8a5a2c'); }
    for (const y of [132, 160]) { p.r(5, y, 150, 11, '#3a9455'); p.r(5, y, 150, 3, '#6ac87a'); for (let x = 10; x < 150; x += 14) p.l(x, y + 10, x + 6, y, 1, '#fff1d0'); } p.e(14, 128, 9, 5, '#58c75a'); p.e(26, 124, 7, 5, '#6ad86a');
    // a nest on the tallest pipe that anyone can see, and somebody at home in it
    p.r(26, 19, 28, 6, '#8a5a2c'); p.r(29, 23, 22, 5, '#6b3820'); for (const x of [28, 35, 42, 49]) p.l(x, 24, x + 4, 19, 1, '#c98440');
    p.e(40, 13, 6, 5.5, '#ff8f6a'); p.r(46, 12, 4, 2, GOLD); p.r(42, 10, 2, 2, INK); p.e(37, 15, 3.4, 2.6, '#d9603a');
  },
  // the bird sings
  live(g, x, gy, time, still) {
    if (still || time % 9 > 2) return; const q = time % 9 / 2; g.globalAlpha = 1 - q; g.fillStyle = '#fff';
    for (const i of [0, 1]) { const nx = Math.round(x + 52 + i * 9 + q * 6), ny = Math.round(gy - 222 - q * 12 - i * 5); g.fillRect(nx, ny, 1, 6); g.fillRect(nx - 2, ny + 5, 3, 2); g.fillRect(nx, ny, 3, 1); } g.globalAlpha = 1;
  },
  // a leaf fallen from the vines
  mat(p) {
    p.e(12, 5, 10, 3.8, '#58c75a'); p.r(21, 4, 4, 2, '#3a9455'); p.r(4, 5, 18, 1, '#3a9455'); for (const x of [7, 11, 15]) { p.r(x, 3, 1, 2, '#3a9455'); p.r(x, 6, 1, 2, '#3a9455'); } p.r(5, 3, 6, 1, '#a5ec9c');
  },
  sprites: {
  recorder: (p) => { p.r(10, 2, 4, 3, '#a8663a'); p.r(9, 4, 6, 3, '#fff1d0'); p.r(10, 7, 4, 13, '#ffe2a8'); p.r(13, 7, 1, 13, '#e0b878'); p.r(9, 19, 6, 3, '#fff1d0'); p.r(11, 6, 2, 1, INK); for (let y = 9; y < 19; y += 2) p.r(11, y, 1, 1, INK); },
  clarinet: (p) => { p.r(11, 1, 2, 4, '#57506e'); p.r(10, 5, 4, 14, '#3f3858'); p.r(10, 5, 1, 14, '#6d668a'); p.r(9, 19, 6, 1, '#d8d4e8'); p.r(8, 20, 8, 3, '#3f3858'); p.r(10, 5, 4, 1, '#d8d4e8'); p.r(10, 12, 4, 1, '#d8d4e8'); for (const y of [7, 9, 14, 16]) { p.r(13, y, 2, 1, '#d8d4e8'); p.r(12, y, 1, 1, '#fff'); } },
  sax: (p) => { p.l(3, 4, 8, 3, 2, GOLD); p.r(2, 4, 2, 2, INK); p.l(9, 4, 9, 17, 3, GOLD); p.e(12.5, 18, 5.2, 4.6, GOLD); p.l(16, 17, 17, 11, 4, GOLD); p.r(14, 9, 8, 3, GOLD_LIGHT); p.r(15, 10, 6, 1, GOLD_DARK); for (const y of [7, 10, 13]) p.r(10, y, 2, 2, '#fff'); p.r(8, 5, 1, 12, GOLD_LIGHT); p.l(12, 21, 16, 20, 1, GOLD_DARK); },
  },
  finishes: {
  recorder: { from: ['#ffe2a8', '#e0b878', '#a8663a', '#fff1d0'], to: [['#8fd8f0', '#5ab0d0', '#2f78b8', '#fff'], [PEARL, PEARL_DARK, GOLD_DARK, GOLD], [NIGHT, NIGHT_DARK, NIGHT_DARK, GOLD]], stars: [[12, 8], [12, 16]] },
  clarinet: { from: ['#3f3858', '#6d668a', '#57506e', '#d8d4e8'], to: [['#8a3b2a', '#b8604a', '#6b2a1e', '#ffe2a8'], [PEARL, '#fff', PEARL_DARK, GOLD], [NIGHT, '#7a64d6', NIGHT_DARK, GOLD]], stars: [[11, 8], [11, 17]] },
  sax: { from: [GOLD, GOLD_DARK, GOLD_LIGHT], to: [['#d8e2ee', '#9aa8bd', '#fff'], [PEARL, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[12, 18], [10, 16]] },
  },
};
