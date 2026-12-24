import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, NIGHT, NIGHT_DARK, PEARL, PEARL_DARK } from '../draw.ts';
import type { ShopArt } from '../shops.ts';

const VELVET = '#b3223f', VELVET_DARK = '#7f1532', VELVET_LIGHT = '#d9455c', SHADE = '#a85a10';
/** So faint that the sky shows through, but enough to keep the outline off the strings. */
const AIR = '#ffffff02';

// The harp: a pillar on the left, a neck that dips and rises to the shoulder, and a soundboard leaning back.
const neckTop = (x: number) => { const q = (x - 30) / 112; return Math.round(33 + 30 * Math.sin(Math.min(1, q * 1.45) * Math.PI * .62) - 26 * Math.max(0, q - .5) ** 1.1 * 1.6); };
const boardTop = (x: number) => Math.round(150 - (x - 34) * .79);
/** Every string from left to right. Real harps have red and blue ones so players do not get lost. */
const HARP = Array.from({ length: 13 }, (_, i) => { const x = 41 + i * 7, top = neckTop(x) + 12; return { x, top, h: boardTop(x) - top, color: i % 7 == 1 ? '#e8344e' : i % 7 == 4 ? '#3a6fd0' : '#fffaf0' }; });

export const orchestra: ShopArt = {
  building(p) {
    for (let x = 35; x < 133; x++) { const y = neckTop(x) + 13; if (boardTop(x) - y > 1) p.r(x, y, 1, boardTop(x) - y - 1, AIR); }
    for (const s of HARP) { p.r(s.x, s.top, 1, s.h, s.color); p.r(s.x + 1, s.top, 1, s.h, '#8a6a4a'); }
    // the soundboard, with a painted garland
    for (let x = 26; x < 146; x++) { const y = boardTop(x); p.r(x, y, 1, 24, GOLD); p.r(x, y, 1, 3, GOLD_LIGHT); p.r(x, y + 15, 1, 9, GOLD_DARK); p.r(x, y + 23, 1, 1, SHADE); }
    for (let x = 42; x < 138; x += 12) { const y = boardTop(x) + 9; p.r(x - 3, y + 1, 3, 2, '#58b75a'); p.r(x + 3, y - 2, 3, 2, '#58b75a'); p.r(x - 1, y - 1, 4, 3, VELVET_LIGHT); p.r(x, y - 2, 2, 5, VELVET_LIGHT); p.r(x, y, 2, 1, GOLD_LIGHT); }
    // the neck, and the scroll at its shoulder
    p.e(141, 60, 13, 14, GOLD_DARK); p.e(140, 58, 12, 12, GOLD);
    for (let x = 28; x < 137; x++) { const y = neckTop(x); p.r(x, y, 1, 13, GOLD); p.r(x, y, 1, 3, GOLD_LIGHT); p.r(x, y + 10, 1, 3, GOLD_DARK); }
    p.e(141, 58, 7, 7, GOLD_DARK); p.e(141, 58, 5, 5, GOLD_LIGHT); p.e(141, 58, 2.6, 2.6, VELVET);
    for (const s of HARP) { p.r(s.x - 1, s.top - 6, 3, 3, '#fff'); p.r(s.x - 1, s.top - 4, 3, 1, '#c9b8e8'); }
    // the pillar, fluted and wound with a velvet ribbon
    p.r(12, 34, 22, 118, GOLD); p.r(14, 34, 3, 118, GOLD_LIGHT); p.r(20, 34, 2, 118, GOLD_DARK); p.r(25, 34, 2, 118, GOLD_DARK); p.r(30, 34, 4, 118, GOLD_DARK);
    for (let y = 50; y < 140; y += 22) { for (let i = 0; i < 22; i++) { p.r(12 + i, y + 8 - Math.round(i * .5), 1, 7, VELVET); p.r(12 + i, y + 8 - Math.round(i * .5), 1, 2, VELVET_LIGHT); } }
    // its crown
    p.r(8, 28, 30, 8, GOLD_DARK); p.r(8, 28, 30, 3, GOLD_LIGHT);
    for (let y = 10; y < 28; y++) { const v = 13 + Math.round((28 - y) * .22); p.r(23 - v, y, v * 2, 1, GOLD); p.r(23 + v - 6, y, 6, 1, GOLD_DARK); p.r(23 - v + 2, y, 3, 1, GOLD_LIGHT); }
    for (const [i, x] of [6, 14.5, 23, 31.5, 40].entries()) { const up = i == 2 ? 1 : i % 2 ? 5 : 3; for (let q = 0; q < 6; q++) p.r(Math.round(x) - q, up + 3 + q * 2, q * 2, 14 - q * 2 > 2 ? 3 : 2, q > 4 ? GOLD : GOLD_LIGHT); p.e(x + .5, up + 2, 2.6, 2.6, i % 2 ? '#a06bf0' : VELVET_LIGHT); p.r(Math.floor(x) - 1, up, 1, 1, '#fff'); }
    p.e(23, 21, 4, 4, INK); p.e(23, 21, 3, 3, VELVET_LIGHT); p.r(21, 19, 2, 1, '#fff'); for (const x of [13, 33]) { p.e(x, 21, 2.4, 2.4, '#3a6fd0'); p.r(x - 1, 20, 1, 1, '#fff'); }
    // a composer who has seen it all
    p.r(112, 138, 24, 4, '#c9b8e8'); p.r(115, 134, 18, 4, PEARL); p.r(114, 127, 20, 8, PEARL); p.r(128, 127, 6, 8, PEARL_DARK); p.r(120, 122, 8, 7, PEARL_DARK); p.e(124, 111, 11, 9, '#fff'); p.e(115, 117, 5, 6, '#fff'); p.e(133, 117, 4, 5, '#e3dbf7'); p.r(118, 109, 13, 15, PEARL); p.r(128, 111, 3, 12, PEARL_DARK); p.r(118, 107, 12, 3, '#fff');
    p.r(119, 113, 4, 1, INK); p.r(125, 113, 4, 1, INK); p.r(121, 115, 1, 2, INK); p.r(126, 115, 1, 2, INK); p.r(123, 115, 2, 4, PEARL_DARK); p.r(121, 121, 6, 1, INK); p.r(120, 130, 3, 2, VELVET); p.r(124, 130, 3, 2, VELVET); p.r(122, 131, 3, 1, VELVET);
    // the foot: gold steps over velvet curtains
    p.r(8, 142, 144, 6, GOLD); p.r(8, 142, 144, 2, GOLD_LIGHT); p.r(8, 146, 144, 2, GOLD_DARK); p.r(2, 148, 156, 82, VELVET); for (let x = 4; x < 156; x += 8) p.r(x, 148, 3, 82, VELVET_DARK); p.r(2, 148, 156, 7, GOLD); p.r(2, 148, 156, 2, GOLD_LIGHT); p.r(2, 153, 156, 2, GOLD_DARK);
    for (let i = 0; i < 6; i++) { const x = 15 + i * 26; for (let q = -12; q <= 12; q++) { const h = Math.round(11 * Math.sqrt(1 - (q / 13) ** 2)); p.r(x + q, 155, 1, h, VELVET_LIGHT); p.r(x + q, 155 + h, 1, 2, GOLD); } }
    for (let i = 0; i < 7; i++) { const x = 2 + i * 26; p.r(Math.min(154, x - (i ? 1 : 0)), 155, 4, 5, GOLD); p.r(Math.min(154, x - (i ? 1 : 0)), 160, 4, 5, GOLD_DARK); }
    p.r(2, 170, 8, 60, GOLD); p.r(4, 170, 2, 60, GOLD_LIGHT); p.r(150, 170, 8, 60, GOLD); p.r(155, 170, 3, 60, GOLD_DARK);
  },
  // the carpet lies on the pavement, a shimmer runs along the strings, and then the crown glints
  live(g, x, gy, time, still) {
    const box = (bx: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x + bx, gy + y, w, h); };
    box(20, 1, 120, 14, '#8d88a5'); box(21, 1, 118, 13, VELVET_DARK); for (const e of [22, 136]) { box(e, 1, 2, 13, GOLD); for (let y = 1; y < 14; y += 2) box(e < 50 ? 20 : 139, y, 1, 1, GOLD_LIGHT); }
    const t = time % 9; if (still || t > 2.4) return; g.fillStyle = '#fff';
    HARP.forEach((s, i) => { const q = 1 - Math.abs(t * 9 - i) / 2.5; if (q <= 0) return; g.globalAlpha = q; g.fillRect(x + s.x - 1, gy - 230 + s.top, 3, s.h); }); g.globalAlpha = 1;
    if (t > 1.7) { const r = t > 1.9 && t < 2.2 ? 5 : 3; box(23 - r, -209, r * 2 + 1, 1, '#fff'); box(23, -209 - r, 1, r * 2 + 1, '#fff'); box(22, -210, 3, 3, '#fff'); }
  },
  // a velvet cushion with gold tassels
  mat(p) {
    p.r(4, 1, 18, 8, GOLD); p.r(3, 2, 20, 6, GOLD); p.r(5, 2, 16, 6, VELVET_LIGHT); p.r(4, 3, 18, 4, VELVET_LIGHT); p.r(6, 2, 9, 1, '#ff9aa8'); p.r(5, 3, 3, 1, '#ff9aa8'); p.r(12, 4, 3, 2, GOLD);
    for (const [x, y] of [[2, 1], [22, 1], [2, 8], [22, 8]] as const) p.r(x, y, 2, 1, GOLD_LIGHT);
  },
  sprites: {
  // small and slanted, as if already on its way to a chin
  violin: (p) => {
    p.l(13, 11, 19, 5, 2, '#c9562b'); p.l(12, 11, 18, 5, 1, INK); p.r(19, 2, 3, 3, '#c9562b'); p.r(20, 3, 1, 1, '#ec8a4c'); p.r(17, 3, 1, 1, '#fff1d0'); p.r(21, 6, 1, 1, '#fff1d0');
    p.e(7.6, 16.4, 5, 4.8, '#c9562b'); p.e(12.6, 11.4, 3.8, 3.6, '#c9562b'); p.e(7, 15.8, 3.6, 3.4, '#ec8a4c'); p.e(12, 11, 2.4, 2.2, '#ec8a4c'); p.l(8, 13, 11, 16, 1, '#ec8a4c'); p.l(10, 13, 17, 6, 1, INK); p.l(4, 19, 6, 17, 2, INK); p.r(6, 13, 1, 2, INK); p.r(10, 17, 2, 1, INK); p.l(7, 16, 10, 13, 1, '#fff1d0');
    p.l(12, 22, 22, 12, 1, '#fff1d0'); p.r(12, 21, 2, 2, '#8a4b2a');
  },
  // big and upright, standing on its pin with the bow beside it
  cello: (p) => {
    p.r(9, 0, 3, 2, '#8c3a20'); p.r(8, 2, 1, 1, '#fff1d0'); p.r(12, 2, 1, 1, '#fff1d0'); p.r(9, 2, 3, 6, '#8c3a20'); p.r(10, 21, 1, 3, '#d8d4e8');
    p.r(6, 7, 9, 4, '#8c3a20'); p.r(5, 8, 11, 2, '#8c3a20'); p.r(8, 10, 5, 4, '#8c3a20'); p.r(5, 13, 11, 8, '#8c3a20'); p.r(4, 14, 13, 5, '#8c3a20'); p.r(6, 20, 9, 2, '#8c3a20');
    p.r(6, 8, 7, 2, '#b85a30'); p.r(8, 10, 4, 4, '#b85a30'); p.r(5, 14, 8, 5, '#b85a30'); p.r(6, 13, 6, 7, '#b85a30');
    p.r(10, 2, 1, 10, INK); p.r(10, 17, 1, 4, INK); p.r(7, 13, 1, 4, INK); p.r(13, 13, 1, 4, INK); p.r(9, 15, 3, 1, '#fff1d0'); p.r(10, 12, 1, 5, '#fff1d0');
    p.r(20, 2, 1, 19, '#fff1d0'); p.r(19, 17, 2, 3, '#8a4b2a');
  },
  // no outline between the strings, so they stay clear
  harp: (p) => {
    for (let x = 5; x < 19; x++) p.r(x, 5, 1, Math.max(1, 21 - x), AIR); for (const x of [7, 9, 11, 13, 15]) p.r(x, 6, 1, 20 - x, x == 11 ? '#e8344e' : '#8a6a4a');
    p.l(6, 21, 21, 6, 3, GOLD_DARK); p.l(6, 20, 20, 6, 2, GOLD); p.l(5, 4, 11, 6, 2, GOLD); p.l(11, 6, 16, 3, 2, GOLD); p.l(16, 3, 20, 4, 2, GOLD); p.r(19, 3, 4, 4, GOLD_LIGHT); p.r(20, 4, 2, 2, GOLD_DARK);
    p.r(2, 4, 3, 17, GOLD); p.r(2, 4, 1, 17, GOLD_LIGHT); for (const x of [1, 3, 5]) p.r(x, 1, 1, 3, GOLD_LIGHT); p.r(1, 3, 5, 2, GOLD_LIGHT); p.r(1, 20, 12, 3, GOLD_DARK); p.r(1, 20, 12, 1, GOLD_LIGHT);
  },
  },
  // the first two colors of each also paint the big close-up in the repair
  finishes: {
  violin: { from: ['#ec8a4c', '#c9562b', '#8a4b2a'], to: [['#5fc4d8', '#2f88a8', '#8a4b2a'], [PEARL, PEARL_DARK, GOLD], ['#7a64d6', NIGHT, GOLD]], stars: [[9, 19], [14, 12]] },
  cello: { from: ['#b85a30', '#8c3a20', '#8a4b2a'], to: [['#ee6a78', '#b8344e', '#8a4b2a'], [PEARL, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[7, 9], [6, 18], [14, 18]] },
  harp: { from: [GOLD, GOLD_DARK, GOLD_LIGHT], to: [['#d8e2ee', '#9aa8bd', '#fff'], [PEARL, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[3, 8], [3, 12], [3, 16]] },
  },
};
