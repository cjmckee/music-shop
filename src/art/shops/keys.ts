import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, NIGHT, NIGHT_DARK, PEARL, PEARL_DARK, type Pen } from '../draw.ts';
import type { ShopArt } from '../shops.ts';

const BODY = '#d9538f', SHADE = '#a83068', SHINE = '#ff9cc8';
/** The piano seen from above, tail up: how wide it is at each height. The left side is straight and the right one has the famous curve. */
const HINGE = 40, TOP = 8, FRONT = 122;
const width = (y: number) => {
  const t = Math.min(1, Math.max(0, (y - 38) / 58)), curve = 50 + 64 * t * t * (3 - 2 * t), tail = y < TOP + 16 ? Math.sqrt(1 - ((TOP + 16 - y) / 17) ** 2) : 1;
  return Math.round(curve * (.35 + .65 * tail));
};
/** The white keys of the front, also used to press one down. */
const KEY_Y = 130, KEY_H = 32, WHITES = 15, keyX = (i: number) => 5 + i * 10, black = (i: number) => i < WHITES - 1 && i % 7 != 2 && i % 7 != 6;
const littleKeys = (p: Pen, x: number, y: number, n: number, h: number) => { p.r(x, y, n * 2 + 1, h, '#fff'); for (let i = 0; i < n; i++) if (i % 4 != 3) p.r(x + i * 2 + 1, y, 1, Math.ceil(h / 2), INK); };
/** Where the candles burn, from the left edge and up from the ground. */
const FLAMES = [[9, 135], [19, 141], [29, 135], [127, 135], [137, 141], [147, 135]] as const;

export const keys: ShopArt = {
  building(p) {
    // the lid stands open to the left, narrower because we see it at an angle
    for (let y = TOP - 4; y < FRONT; y++) { const w = Math.round(width(Math.max(TOP, y + 2)) * .33); p.r(HINGE - w, y, w, 1, SHADE); p.r(HINGE - w, y, 3, 1, SHINE); if (w > 10) p.r(HINGE - w + 5, y, w - 9, 1, '#c24680'); }
    // the case, with a bright rim
    for (let y = TOP; y < FRONT + 8; y++) { const w = width(y); p.r(HINGE, y, w, 1, BODY); p.r(HINGE, y, 2, 1, SHINE); p.r(HINGE + w - 3, y, 3, 1, SHADE); }
    // inside it: the wooden floor, the golden frame and the strings
    for (let y = TOP + 6; y < FRONT - 4; y++) { const w = width(y - 5) - 11; if (w > 4) { p.r(HINGE + 5, y, w, 1, INK); p.r(HINGE + 6, y, w - 2, 1, GOLD); if (y > TOP + 9) p.r(HINGE + 9, y, Math.max(1, w - 8), 1, '#c9762e'); } }
    for (let i = 0; i < 12; i++) { const x = HINGE + 12 + i * 7; let top = TOP + 12; while (HINGE + width(top - 5) - 11 < x) top++; p.r(x, top, 1, FRONT - 6 - top, i < 4 ? '#ffb27a' : '#fff1d0'); }
    p.l(HINGE + 28, TOP + 10, HINGE + 28, FRONT - 8, 3, GOLD); p.l(HINGE + 30, TOP + 10, HINGE + 30, FRONT - 8, 1, GOLD_DARK); p.l(HINGE + 8, 68, HINGE + 98, 98, 3, GOLD); p.l(HINGE + 8, 70, HINGE + 97, 100, 1, GOLD_DARK);
    // the stick that holds the lid
    p.l(HINGE + 14, 66, 27, 32, 3, GOLD_DARK); p.l(HINGE + 14, 65, 27, 31, 2, GOLD_LIGHT); p.r(25, 30, 6, 3, GOLD); p.r(HINGE + 11, 65, 7, 3, GOLD);
    // the music on its stand
    p.r(54, 104, 62, 18, INK); p.r(56, 88, 28, 33, '#fff6df'); p.r(86, 88, 28, 33, '#fff6df'); p.r(84, 90, 2, 31, '#d8c49a'); for (const x of [59, 89]) for (const y of [94, 97, 106, 109]) p.r(x, y, 22, 1, '#b3adc9');
    for (const [x, y] of [[61, 97], [68, 94], [75, 98], [63, 109], [74, 106], [91, 95], [100, 98], [95, 107], [105, 110]] as const) { p.r(x, y - 1, 3, 2, INK); p.r(x + 2, y - 5, 1, 5, INK); }
    // a candlestick at each end of the music
    for (const x of [19, 137]) { p.r(x - 5, 117, 12, 3, GOLD_DARK); p.r(x - 4, 116, 10, 1, GOLD); p.r(x, 100, 2, 17, GOLD); p.r(x - 11, 108, 24, 2, GOLD); p.r(x - 11, 110, 24, 1, GOLD_DARK); }
    for (const [x, up] of FLAMES) { const y = 230 - up; p.r(x - 1, y + 3, 4, 8, '#fff'); p.r(x + 2, y + 3, 1, 8, '#d8d4e8'); p.r(x - 2, y + 11, 6, 2, GOLD); p.r(x, y - 1, 2, 4, '#ff9a3d'); p.r(x, y, 1, 2, GOLD_LIGHT); }
    // the front step: a cheek at each end and the keys between them
    p.r(0, 120, 160, 7, SHINE); p.r(0, 125, 160, 50, BODY); p.r(0, 171, 160, 5, SHADE); p.r(3, KEY_Y - 3, 154, KEY_H + 5, INK);
    for (let i = 0; i < WHITES; i++) { p.r(keyX(i), KEY_Y, 9, KEY_H, '#fff'); p.r(keyX(i), KEY_Y + KEY_H - 4, 9, 4, '#d8d4e8'); }
    for (let i = 0; i < WHITES; i++) if (black(i)) { p.r(keyX(i) + 6, KEY_Y - 1, 7, 18, INK); p.r(keyX(i) + 7, KEY_Y, 2, 14, '#5f5578'); }
    p.r(10, 176, 140, 54, SHADE); p.r(4, 176, 8, 54, BODY); p.r(4, 176, 2, 54, SHINE); p.r(148, 176, 8, 54, SHADE);
  },
  // it plays itself: one key goes down and a note floats off. The candles burn at night.
  live(g, x, gy, time, still, night) {
    if (night) FLAMES.forEach(([fx, up], i) => { const tall = still ? 0 : Math.floor(time * 3 + i * 1.7) % 3 == 0 ? 1 : 0; g.globalAlpha = .25; g.fillStyle = '#ffe08a'; g.fillRect(x + fx - 5, gy - up - 5, 12, 10); g.fillRect(x + fx - 3, gy - up - 7, 8, 14); g.globalAlpha = 1; g.fillStyle = '#fff0a8'; g.fillRect(x + fx, gy - up - 1 - tall, 2, 4 + tall); });
    const at = time % 7; if (still || at > 1.8) return;
    const i = [4, 9, 2, 12, 7][Math.floor(time / 7) % 5]!, kx = x + keyX(i), ky = gy - 230 + KEY_Y;
    if (at < .5) { g.fillStyle = '#ffd6e8'; g.fillRect(kx, ky + 18, 9, KEY_H - 18); g.fillStyle = INK; g.fillRect(kx, ky + 18, 9, 1); g.fillStyle = SHINE; g.fillRect(kx, ky + KEY_H - 2, 9, 2); }
    const q = at / 1.8, nx = Math.round(kx + 3 + Math.sin(q * 5) * 3), ny = Math.round(ky - 14 - q * 30); g.globalAlpha = Math.min(1, 2 - q * 2);
    g.fillStyle = INK; g.fillRect(nx + 1, ny - 1, 6, 4); g.fillRect(nx + 1, ny - 1, 3, 10); g.fillRect(nx - 3, ny + 5, 7, 5); g.fillStyle = '#fff'; g.fillRect(nx + 2, ny, 4, 2); g.fillRect(nx + 2, ny, 1, 8); g.fillRect(nx - 2, ny + 6, 5, 3); g.globalAlpha = 1;
  },
  // six keys that fell off the front
  mat(p) {
    for (let i = 0; i < 6; i++) { p.r(1 + i * 4, 1, 4, 8, '#fff'); p.r(4 + i * 4, 1, 1, 8, '#b3adc9'); p.r(1 + i * 4, 8, 3, 1, '#d8d4e8'); } for (const i of [0, 1, 3, 4]) p.r(4 + i * 4, 1, 2, 4, '#4a4468');
  },
  sprites: {
  melodica: (p) => { p.l(2, 6, 2, 14, 2, '#fff1d0'); p.r(1, 3, 3, 3, '#5f5578'); p.l(2, 14, 4, 15, 2, '#fff1d0'); p.r(5, 9, 18, 11, '#3fb8e8'); p.r(5, 9, 18, 2, '#a5e8ff'); p.r(5, 19, 18, 1, '#2484b0'); littleKeys(p, 6, 12, 7, 6); },
  accordion: (p) => { for (let i = 0; i < 4; i++) { p.r(8 + i * 2, 5 + i % 2, 1, 15, '#fff1d0'); p.r(9 + i * 2, 6, 1, 14, '#8a2145'); } p.r(1, 4, 7, 18, '#e8344e'); p.r(16, 4, 7, 18, '#e8344e'); p.r(1, 4, 7, 1, '#ff9aa8'); p.r(16, 4, 7, 1, '#ff9aa8'); p.r(2, 6, 4, 14, '#fff'); for (let y = 7; y < 19; y += 3) p.r(2, y, 2, 2, INK); for (let y = 7; y < 20; y += 3) { p.r(18, y, 1, 1, GOLD); p.r(20, y, 1, 1, GOLD); } },
  grand: (p) => { for (let i = 0; i < 8; i++) p.r(5 + i, 9 - i, 17 - i, 1, '#8078b0'); p.l(4, 10, 12, 2, 1, '#4b4470'); p.r(12, 2, 10, 1, '#4b4470'); p.r(18, 5, 1, 7, GOLD); p.r(4, 10, 14, 2, GOLD_DARK); p.r(1, 12, 22, 5, '#4b4470'); p.r(1, 12, 22, 1, '#a49ccc'); littleKeys(p, 2, 14, 5, 3); p.r(3, 17, 2, 5, '#4b4470'); p.r(20, 17, 2, 5, '#4b4470'); p.r(11, 17, 2, 4, '#4b4470'); p.r(10, 21, 4, 1, GOLD); },
  // what turns up under the keys
  music: (p) => { p.r(4, 2, 15, 20, '#fff6df'); p.r(17, 2, 2, 20, '#e0cfa4'); for (const y of [7, 9, 15, 17]) p.r(6, y, 11, 1, '#a49ccc'); for (const [x, y] of [[7, 8], [13, 7], [8, 15], [13, 17]] as const) { p.r(x, y, 3, 2, INK); p.r(x + 2, y - 4, 1, 5, INK); } },
  snail: (p) => { p.r(3, 18, 18, 3, '#ffd98a'); p.r(17, 12, 4, 8, '#ffd98a'); p.r(17, 7, 1, 5, '#ffd98a'); p.r(20, 7, 1, 5, '#ffd98a'); p.r(16, 6, 2, 2, INK); p.r(20, 6, 2, 2, INK); p.r(18, 16, 2, 1, '#a8402e'); p.e(10, 12.5, 6.8, 6.3, '#c9762e'); p.e(10, 12.5, 4.6, 4.2, '#ffb868'); p.e(10.5, 13, 2.4, 2.2, '#8a4b2a'); },
  teeth: (p) => { p.r(4, 4, 16, 6, '#ff8fb0'); p.r(3, 6, 18, 3, '#ff8fb0'); p.r(4, 16, 16, 5, '#ff8fb0'); p.r(3, 16, 18, 3, '#ff8fb0'); p.r(3, 11, 18, 4, '#7a2145'); for (let x = 4; x < 20; x += 4) { p.r(x, 8, 3, 4, '#fff'); p.r(x, 14, 3, 4, '#fff'); } p.r(6, 5, 5, 1, '#ffc4d6'); },
  bird: (p) => { p.e(11, 14, 7, 6, '#ffc53d'); p.e(15, 8, 5, 4.6, '#ffc53d'); p.r(19, 8, 3, 2, '#ff7a3d'); p.r(16, 6, 2, 2, INK); p.e(9, 14, 4, 3, '#e08a1e'); p.l(2, 11, 5, 14, 2, '#e08a1e'); p.r(9, 20, 1, 2, '#ff7a3d'); p.r(13, 20, 1, 2, '#ff7a3d'); p.r(14, 2, 1, 2, '#e08a1e'); },
  },
  finishes: {
  melodica: { from: ['#3fb8e8', '#a5e8ff', '#2484b0', '#fff1d0'], to: [['#5fc77a', '#c4f5c0', '#36904f', '#fff1d0'], [PEARL, '#fff', PEARL_DARK, GOLD], [NIGHT, '#7a64d6', NIGHT_DARK, GOLD]], stars: [[8, 10], [14, 10], [20, 10]] },
  accordion: { from: ['#e8344e', '#ff9aa8', '#8a2145', '#fff1d0'], to: [['#2f9a7a', '#8fe0c0', '#1d5a4a', '#fff1d0'], [PEARL, '#fff', PEARL_DARK, GOLD], [NIGHT, '#7a64d6', NIGHT_DARK, GOLD]], stars: [[19, 5], [21, 20], [7, 12]] },
  grand: { from: ['#4b4470', '#8078b0', '#a49ccc', GOLD_DARK], to: [['#9a4a24', '#d98a4a', '#f2b872', GOLD_DARK], [PEARL, '#fff', '#fff', GOLD], [NIGHT_DARK, NIGHT, '#7a64d6', GOLD]], stars: [[12, 4], [15, 6], [10, 7], [16, 15]] },
  },
};
