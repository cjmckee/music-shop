import { GOLD, INK, type Pen } from '../../src/art/draw.ts';
import { MARKET_ART } from '../../src/art/finds.ts';
import { VENUES } from '../../src/content/venues.ts';
import { FAME_LEVELS } from '../../src/content/fame.ts';
import { NEW_VENUES } from './tours.ts';

// Puts the new things beside the game's own, so the real screens show them. Has to be the first import, before any screen looks.

VENUES.push(...NEW_VENUES);
// from here on without an end, in the same steps
while (FAME_LEVELS.length < 80) { const n = FAME_LEVELS.at(-1)! * 1.4, k = 10 ** (Math.floor(Math.log10(n)) - 1); FAME_LEVELS.push(Math.round(n / k) * k); }

const duck = (p: Pen, x: number, y: number) => { p.e(x, y, 3.4, 2.2, '#fff'); p.e(x + 2.5, y - 3, 1.9, 1.9, '#fff'); p.r(x + 4, y - 3, 2, 1, '#ff8f2e'); };
Object.assign(MARKET_ART, {
  stadium: (p: Pen) => { for (const x of [2, 20]) { p.r(x, 4, 2, 14, '#8d88a5'); p.r(x - 1, 2, 4, 4, '#fff0a8'); } p.e(12, 14, 11, 7.5, '#d8d4e8'); p.e(12, 13.5, 9, 5.6, '#d63d3f'); for (let i = 0; i < 9; i++) p.r(4 + i * 2, 9 + i * 5 % 3, 1, 1, ['#fff', GOLD, '#7dd3f8'][i % 3]!); p.e(12, 15, 6.5, 3.4, '#58b75a'); p.r(12, 12, 1, 6, '#c9f5d9'); p.r(8, 20, 8, 2, '#5f5578'); },
  radio: (p: Pen) => { p.e(12, 8, 5.5, 7, '#d8d4e8'); for (const y of [3, 6, 9]) p.r(7, y, 10, 1, '#8d88a5'); p.r(12, 1, 1, 11, '#8d88a5'); p.r(6, 12, 12, 2, GOLD); p.r(11, 14, 2, 3, '#5f5578'); p.r(3, 16, 18, 7, '#d63d3f'); p.r(5, 18, 3, 3, '#fff'); p.r(10, 18, 9, 1, '#fff'); p.r(10, 20, 6, 1, '#fff'); },
  festival: (p: Pen) => { p.r(1, 17, 22, 5, '#58b75a'); p.r(4, 7, 16, 11, '#3b2d85'); for (let i = 0; i < 6; i++) p.r(6 + i, 6 - i, 12 - i * 2, 1, i % 2 ? '#fff' : '#ff6a5a'); p.r(3, 7, 18, 2, GOLD); p.r(2, 8, 2, 11, '#8d88a5'); p.r(20, 8, 2, 11, '#8d88a5'); p.l(7, 9, 9, 15, 1, '#fff0a8'); p.l(17, 9, 15, 15, 1, '#ff8fb8'); p.r(6, 15, 12, 3, '#e08a1e'); for (const [x, c] of [[3, '#ff8fb8'], [10, '#7dd3f8'], [17, GOLD]] as const) { p.r(x, 20, 4, 2, c); p.r(x + 1, 19, 2, 1, c); } },
  lake: (p: Pen) => { p.e(12, 14, 11, 8, '#58b75a'); p.e(12, 14.5, 8.5, 5.6, '#3aa7f0'); p.r(7, 17, 4, 1, '#bfeaff'); p.r(14, 12, 3, 1, '#bfeaff'); p.r(3, 3, 2, 6, '#8a4b2a'); p.e(4, 4, 3, 3.5, '#1f9d63'); duck(p, 11, 15); },
  coast: (p: Pen) => { p.r(1, 2, 22, 20, '#ffb36b'); p.e(12, 9, 4.5, 4.5, '#fff0a8'); p.r(1, 9, 22, 5, '#3aa7f0'); p.r(9, 10, 6, 1, '#fff0a8'); p.r(1, 14, 22, 8, '#f2d08a'); for (let y = 0; y < 8; y++) p.r(11 - y, 14 + y, 3 + y * 2, 1, '#5f5578'); p.r(12, 16, 1, 2, '#fff'); p.r(12, 20, 1, 2, '#fff'); },
  long: (p: Pen) => { p.e(12, 12, 10.5, 10.5, '#3aa7f0'); p.e(8, 8, 4, 3.4, '#58b75a'); p.e(16, 13, 3.6, 4.4, '#58b75a'); p.e(8, 18, 3, 2, '#58b75a'); for (const [x, y] of [[3, 13], [5, 14], [7, 14], [9, 13], [11, 12], [13, 10], [15, 8], [17, 6]] as const) p.r(x, y, 1, 1, '#fff'); p.r(17, 3, 5, 4, '#d63d3f'); p.r(18, 2, 3, 1, '#d63d3f'); },
  postcard: (p: Pen) => { p.r(1, 5, 22, 15, '#fffaf0'); p.r(3, 7, 9, 11, '#7dd3f8'); p.r(3, 14, 9, 4, '#58b75a'); p.e(9, 9.5, 1.6, 1.6, GOLD); p.r(17, 7, 4, 4, '#ff6a5a'); p.r(14, 13, 7, 1, '#8d88a5'); p.r(14, 16, 5, 1, '#8d88a5'); },
  mailbox: (p: Pen) => { p.r(10, 13, 4, 10, '#8a4b2a'); p.r(3, 5, 17, 9, '#3aa7f0'); p.r(4, 4, 15, 1, '#3aa7f0'); p.r(3, 5, 5, 9, '#2270b8'); p.r(4, 8, 3, 1, INK); p.r(18, 1, 2, 7, '#ff6a5a'); p.r(20, 1, 3, 3, '#ff6a5a'); },
});
