import { PICS } from './boxes.ts';
import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, NIGHT, NIGHT_DARK, PEARL, PEARL_DARK, sprite, type Pen } from './draw.ts';
import { SIGNED } from '../content/grades.ts';
import { FOUND } from '../content/finds.ts';
import { FIND_LOOK, MARKET_ART } from './finds.ts';
import { TOUR_ART } from './tours.ts';
import { SHOP_ART, type Finish } from './shops.ts';

// Every product needs an entry here with the same id. All are 24 x 24.
const acousticGuitar = (p: Pen) => {
  p.r(11, 3, 2, 10, '#7a4022'); p.r(10, 1, 4, 3, '#c26a24');
  p.e(12, 11.5, 4.2, 3.2, '#f2a344'); p.e(12, 17.5, 6, 5, '#f2a344'); p.e(13.5, 18.5, 4, 3.5, '#c26a24'); p.e(12, 17, 5, 4, '#f2a344');
  p.e(12, 14.5, 1.8, 1.8, INK); p.r(10, 19, 4, 1, INK); p.r(12, 4, 1, 15, '#fff3d6'); p.r(8, 15, 1, 3, '#fff3d6');
};

const lit = (p: Pen, xs: number[], y: number, h = 3) => xs.forEach(x => p.r(x, y, 3, h, '#ffe08a'));

const star = (p: Pen, color: string, light: string) => { [[11, 2], [11, 2], [10, 4], [10, 4], [9, 6], [9, 6], [2, 20], [3, 18], [4, 16], [6, 12], [6, 12], [6, 12], [5, 14], [5, 14], [4, 7], [4, 6], [4, 5]].forEach(([x = 0, w = 0], i) => p.r(x, i + 3, w, 1, color)); p.r(15, 15, 5, 5, color); p.r(14, 17, 2, 1, color); p.r(10, 8, 2, 5, light); };

const ART = {
  ukulele: (p: Pen) => { p.r(11, 7, 2, 6, '#8a4b2a'); p.r(10, 5, 4, 3, '#ff8fb8'); p.e(12, 14, 3.2, 2.6, '#38c7c0'); p.e(12, 18.5, 4.6, 4, '#38c7c0'); p.e(13.5, 19.5, 3, 2.6, '#1f9a9c'); p.e(12, 18, 3.6, 3, '#38c7c0'); p.e(12, 16, 1.4, 1.4, INK); p.r(10, 20, 4, 1, INK); p.r(9, 17, 1, 2, '#c9fff5'); },
  acoustic: acousticGuitar,
  electric: (p: Pen) => { p.r(11, 2, 2, 11, '#d99a5b'); p.r(10, 1, 5, 3, '#e8344e'); p.e(12, 17.5, 6, 5, '#e8344e'); p.l(7, 11, 9, 15, 3, '#e8344e'); p.l(17, 12, 15, 15, 3, '#e8344e'); p.e(14, 19, 3.5, 2.8, '#b01e3e'); p.r(10, 13, 4, 7, '#fff'); p.r(10, 14, 4, 1, INK); p.r(10, 17, 4, 1, INK); p.r(15, 19, 1, 1, GOLD); p.r(8, 16, 1, 2, '#ff9aa8'); },
  tambourine: (p: Pen) => { p.e(12, 13, 9.5, 9, '#d9743a'); p.e(12, 13, 7.4, 7, '#fff1d0'); p.e(13, 14.5, 5.5, 5, '#ffe2a8'); for (const [x, y] of [[2, 11], [19, 11], [11, 3], [11, 20], [5, 5], [16, 5], [5, 18], [16, 18]] as [number, number][]) p.r(x, y, 3, 2, GOLD); },
  bongos: (p: Pen) => { p.r(3, 9, 8, 12, '#e2603b'); p.r(8, 9, 3, 12, '#b8432a'); p.r(13, 11, 8, 10, '#f0913a'); p.r(18, 11, 3, 10, '#c76d24'); p.r(10, 14, 4, 3, '#6a6480'); p.e(7, 9, 4.4, 2.4, '#fff1d0'); p.e(17, 11, 4.4, 2.4, '#fff1d0'); p.r(3, 18, 8, 1, GOLD); p.r(13, 18, 8, 1, GOLD); },
  drums: (p: Pen) => { p.r(2, 8, 1, 14, '#8d88a5'); p.r(21, 7, 1, 15, '#8d88a5'); p.r(1, 6, 7, 2, GOLD); p.r(16, 5, 7, 2, GOLD); p.r(7, 7, 5, 5, '#3aa7f0'); p.r(13, 7, 5, 5, '#3aa7f0'); p.r(7, 6, 5, 2, '#fff'); p.r(13, 6, 5, 2, '#fff'); p.e(12, 16, 6.6, 6, '#2478d0'); p.e(12, 16, 5, 4.6, '#fff'); p.e(12, 16, 2, 2, '#ff6a5a'); p.r(2, 14, 5, 5, '#3aa7f0'); p.r(2, 13, 5, 2, '#fff'); },
  trumpet: (p: Pen) => { p.l(2, 11, 16, 11, 2, GOLD); p.l(5, 16, 15, 16, 2, GOLD_DARK); p.r(4, 12, 2, 4, GOLD); p.r(15, 12, 2, 4, GOLD_DARK); for (const x of [8, 11, 14]) { p.r(x - 1, 9, 2, 8, GOLD); p.r(x - 1, 6, 2, 2, '#fff'); } p.r(17, 9, 2, 5, GOLD); p.r(19, 7, 1, 9, GOLD); p.r(20, 5, 2, 13, GOLD_LIGHT); p.r(1, 10, 1, 4, GOLD_LIGHT); },
  // the long slide sticks out past the bell
  trombone: (p: Pen) => { p.r(3, 7, 11, 2, GOLD); p.r(2, 8, 2, 7, GOLD); p.r(3, 14, 4, 2, GOLD_DARK); p.r(14, 6, 2, 4, GOLD); p.r(16, 4, 1, 8, GOLD); p.r(17, 2, 2, 12, GOLD_LIGHT); p.r(6, 9, 1, 10, GOLD_DARK); p.r(6, 14, 16, 1, GOLD); p.r(6, 18, 16, 1, GOLD_DARK); p.r(21, 14, 2, 5, GOLD_LIGHT); p.r(10, 14, 2, 5, '#fff'); p.r(6, 12, 2, 2, '#fff'); },
  tuba: (p: Pen) => { p.e(13, 4, 8.5, 2.8, GOLD); p.e(13, 3.6, 6, 1.4, GOLD_DARK); p.r(10, 6, 7, 4, GOLD); p.r(11, 9, 5, 6, GOLD); p.e(12, 16, 8, 6.4, GOLD); p.e(12.5, 16.5, 5, 3.6, GOLD_DARK); p.e(12, 16, 3, 2, '#7a4022'); for (const x of [8, 11, 14]) p.r(x, 12, 2, 5, GOLD_LIGHT); p.l(4, 11, 4, 15, 2, GOLD); p.r(3, 9, 3, 2, '#fff'); p.r(10, 8, 1, 6, GOLD_LIGHT); },
  sock: (p: Pen) => { p.r(8, 3, 7, 12, '#ff8fb8'); p.r(8, 3, 7, 3, '#fff'); p.r(8, 8, 7, 2, '#fff'); p.e(9, 17, 6.5, 4, '#ff8fb8'); p.e(4.5, 17.5, 2.4, 3, '#a06bf0'); p.r(12, 14, 3, 5, '#a06bf0'); },
  catface: (p: Pen) => { p.r(3, 6, 18, 15, '#f0913a'); p.r(3, 2, 5, 5, '#f0913a'); p.r(16, 2, 5, 5, '#f0913a'); p.r(7, 11, 2, 4, INK); p.r(15, 11, 2, 4, INK); p.r(10, 15, 4, 2, '#ff6f91'); p.r(9, 6, 2, 2, '#b8602e'); p.r(13, 6, 2, 4, '#b8602e'); },
  cat: (p: Pen) => { p.e(12, 17, 6, 5, '#f0913a'); p.r(7, 6, 10, 8, '#f0913a'); p.r(7, 4, 3, 3, '#f0913a'); p.r(14, 4, 3, 3, '#f0913a'); p.r(9, 9, 1, 2, INK); p.r(14, 9, 1, 2, INK); p.r(11, 11, 2, 1, '#ff6f91'); p.r(10, 16, 4, 5, '#fff1d0'); p.l(18, 20, 21, 15, 2, '#f0913a'); p.r(10, 6, 1, 1, '#b8602e'); p.r(12, 6, 1, 2, '#b8602e'); },
  sandwich: (p: Pen) => { p.r(3, 7, 18, 4, '#e0a055'); p.r(4, 6, 16, 1, '#f2c383'); p.r(2, 11, 20, 2, '#58c75a'); p.r(3, 13, 18, 2, '#ff6a5a'); p.r(3, 15, 18, 1, GOLD); p.r(3, 16, 18, 4, '#e0a055'); p.r(16, 8, 5, 3, '#c98440'); },
  crate: (p: Pen) => { p.r(3, 6, 18, 16, '#d9924a'); p.r(3, 6, 18, 2, '#f2b872'); p.r(3, 13, 18, 1, '#a8622c'); p.r(3, 6, 2, 16, '#b8743a'); p.r(19, 6, 2, 16, '#b8743a'); p.r(11, 9, 5, 1, '#fff'); p.r(11, 9, 1, 6, '#fff'); p.r(15, 9, 1, 5, '#fff'); p.r(9, 14, 3, 3, '#fff'); p.r(13, 13, 3, 3, '#fff'); },
  note: (p: Pen) => { p.r(8, 4, 11, 3, '#fff'); p.r(8, 4, 2, 13, '#fff'); p.r(17, 4, 2, 11, '#fff'); p.e(7, 17.5, 3.4, 2.8, '#fff'); p.e(16, 15.5, 3.4, 2.8, '#fff'); },
  star: (p: Pen) => star(p, GOLD, GOLD_LIGHT),
  /** Fame is purple, so it is never mistaken for a rating. */
  fame: (p: Pen) => star(p, '#a06bf0', '#dcc6ff'),
  coin: (p: Pen) => { p.e(12, 12, 9, 9, GOLD); p.e(12, 12, 6.5, 6.5, GOLD_DARK); p.e(12, 12, 5.6, 5.6, GOLD); p.r(11, 7, 2, 10, '#a85a10'); p.r(9, 8, 6, 2, '#a85a10'); p.r(9, 11, 6, 2, '#a85a10'); p.r(9, 14, 6, 2, '#a85a10'); p.r(6, 6, 2, 3, GOLD_LIGHT); },
  gear: (p: Pen) => { p.r(10, 2, 4, 20, '#fff'); p.r(2, 10, 20, 4, '#fff'); p.l(5, 5, 18, 18, 4, '#fff'); p.l(18, 5, 5, 18, 4, '#fff'); p.e(12, 12, 7.5, 7.5, '#fff'); p.e(12, 12, 3.4, 3.4, INK); },
  van: (p: Pen) => { p.r(1, 6, 14, 12, '#fff'); p.r(1, 6, 14, 2, '#ff6a5a'); p.r(16, 10, 7, 8, '#ff6a5a'); p.r(17, 11, 5, 3, '#bff0ff'); p.e(6, 18.5, 2.6, 2.6, '#3f3858'); p.e(18, 18.5, 2.6, 2.6, '#3f3858'); },
  shelves: (p: Pen) => { for (const y of [6, 13, 20]) p.r(2, y, 20, 2, '#b8743a'); p.r(2, 2, 2, 20, '#8a4b2a'); p.r(20, 2, 2, 20, '#8a4b2a'); p.r(6, 2, 4, 4, GOLD); p.r(13, 3, 5, 3, '#38c7c0'); p.r(6, 10, 6, 3, '#ff6a5a'); p.r(14, 9, 4, 4, '#a06bf0'); p.r(7, 16, 4, 4, '#58b75a'); p.r(13, 17, 5, 3, GOLD); },
  window: (p: Pen) => { p.r(2, 3, 20, 5, '#ff6a5a'); for (let x = 4; x < 22; x += 6) p.r(x, 3, 3, 5, '#fff'); p.r(3, 8, 18, 13, '#fff1d0'); p.r(5, 10, 14, 9, '#a5e2fa'); p.l(7, 17, 12, 11, 1, '#fff'); p.l(10, 17, 15, 11, 1, '#fff'); },
  moon: (p: Pen) => { for (let y = 2; y < 22; y++) for (let x = 2; x < 22; x++) if (Math.hypot(x - 11, y - 11.5) < 9.5 && Math.hypot(x - 15.5, y - 9) > 7.5) p.r(x, y, 1, 1, '#ffe08a'); p.r(16, 6, 2, 2, GOLD); },
  amps: (p: Pen) => { for (const y of [2, 12]) { p.r(4, y, 16, 10, '#4a3f5c'); p.r(5, y + 1, 14, 1, '#6a5f80'); p.e(12, y + 5.5, 4, 3.6, INK); p.e(12, y + 5.5, 2, 1.8, '#8d82a8'); p.r(17, y + 2, 1, 1, '#ff6a5a'); } },
  posters: (p: Pen) => { p.r(3, 3, 11, 15, '#ff8fb8'); p.r(5, 5, 7, 2, INK); p.r(5, 9, 7, 5, '#fff1d0'); p.r(10, 7, 11, 15, GOLD); p.r(12, 9, 7, 2, INK); p.r(14, 13, 3, 5, '#d63d3f'); p.r(13, 14, 5, 3, '#d63d3f'); },
  bus: (p: Pen) => { p.r(1, 5, 22, 13, '#a06bf0'); p.r(1, 5, 22, 2, '#cbb8ff'); for (const x of [3, 8, 13]) p.r(x, 9, 4, 4, '#bff0ff'); p.r(18, 9, 5, 5, '#bff0ff'); p.r(1, 15, 22, 1, GOLD); p.e(6, 19, 2.6, 2.6, '#3f3858'); p.e(18, 19, 2.6, 2.6, '#3f3858'); },
  snacks: (p: Pen) => { p.r(6, 9, 12, 12, '#fff'); for (const x of [6, 10, 14]) p.r(x, 9, 2, 12, '#e8344e'); for (const [x, y] of [[7, 7], [11, 5], [15, 7], [9, 4], [13, 8]] as [number, number][]) p.e(x, y, 2.6, 2.6, '#ffe9a8'); },
  benches: (p: Pen) => { p.r(2, 7, 20, 3, '#d9924a'); p.r(2, 12, 20, 3, '#f2b872'); p.r(4, 15, 2, 6, '#5f5578'); p.r(18, 15, 2, 6, '#5f5578'); p.r(4, 5, 2, 10, '#5f5578'); p.r(18, 5, 2, 10, '#5f5578'); },
  rhymes: (p: Pen) => { p.r(4, 3, 16, 18, '#d63d3f'); p.r(4, 3, 3, 18, '#8f2438'); p.r(9, 6, 9, 6, '#fff1d0'); p.r(10, 7, 5, 1, INK); p.r(10, 9, 7, 1, INK); p.r(19, 5, 1, 15, '#fff1d0'); p.r(13, 14, 2, 8, GOLD); },
  tape: (p: Pen) => { p.r(2, 5, 20, 15, '#5f5578'); p.r(3, 6, 18, 1, '#8d82a8'); p.e(8, 11, 3.6, 3.6, '#fff1d0'); p.e(16, 11, 3.6, 3.6, '#fff1d0'); p.e(8, 11, 1.4, 1.4, INK); p.e(16, 11, 1.4, 1.4, INK); p.r(5, 17, 3, 2, '#ff6a5a'); p.r(9, 17, 3, 2, '#fff'); p.r(13, 17, 3, 2, '#fff'); },
  lamps: (p: Pen) => { p.r(11, 9, 2, 13, '#5f5578'); p.r(8, 21, 8, 2, '#5f5578'); p.r(8, 2, 8, 8, '#ffe08a'); p.r(7, 1, 10, 2, '#5f5578'); p.r(10, 4, 4, 4, '#fff'); },
  record: (p: Pen) => { p.e(12, 12, 10, 10, INK); p.e(12, 12, 7.5, 7.5, '#4a3f5c'); p.e(12, 12, 6.5, 6.5, INK); p.e(12, 12, 3.6, 3.6, '#ff6a5a'); p.r(11, 11, 2, 2, '#fff'); },
  // venues, each visibly bigger than the last
  // a rug and a microphone
  floor: (p: Pen) => { p.e(12, 19, 9, 3, '#c94f6d'); p.e(12, 19, 6, 1.8, '#e0738c'); p.r(11, 9, 2, 10, '#8d88a5'); p.e(12, 7, 2.6, 2.8, '#5f5578'); p.r(11, 5, 1, 2, '#c6cde2'); },
  // a string of lights over a fence
  yard: (p: Pen) => { p.r(2, 6, 2, 16, '#8a4b2a'); p.r(20, 6, 2, 16, '#8a4b2a'); for (let x = 4; x < 20; x++) p.r(x, 6 + Math.round(3 * Math.sin((x - 3) / 17 * Math.PI)), 1, 1, INK); [[6, GOLD], [11, '#ff6a5a'], [16, '#7dd3f8']].forEach(([x, c]) => p.r(x as number, 9 + (x == 11 ? 1 : 0), 2, 3, c as string)); for (let x = 2; x < 22; x += 4) { p.r(x, 15, 3, 7, '#f2b872'); p.r(x + 3, 17, 1, 2, '#b8743a'); } },
  // a small shop with an awning and a cup
  coffee: (p: Pen) => { p.r(3, 9, 18, 13, '#fff1d0'); for (let x = 2; x < 22; x += 4) { p.r(x, 8, 2, 4, '#1f9d63'); p.r(x + 2, 8, 2, 4, '#fff'); } p.r(5, 14, 7, 5, '#a5e2fa'); p.r(15, 14, 4, 8, '#8a4b2a'); p.r(9, 2, 6, 5, '#fff'); p.r(15, 3, 2, 3, '#fff'); p.r(10, 3, 4, 1, '#8a4b2a'); },
  // two floors and a neon sign
  bar: (p: Pen) => { p.r(3, 5, 18, 17, '#b8432a'); p.r(2, 3, 20, 3, '#7a2f24'); lit(p, [5, 10, 15], 8); p.r(4, 13, 16, 3, INK); p.r(6, 14, 3, 1, '#ff8fb8'); p.r(10, 14, 4, 1, '#7dd3f8'); p.r(15, 14, 3, 1, '#ff8fb8'); p.r(10, 17, 4, 5, '#5b3a4a'); lit(p, [5, 16], 18); },
  // a hall with searchlights and a big marquee
  club: (p: Pen) => { p.l(5, 9, 1, 1, 2, '#fff0a8'); p.l(18, 9, 22, 1, 2, '#fff0a8'); p.r(1, 9, 22, 13, '#7a55c0'); p.r(6, 5, 12, 5, '#7a55c0'); p.r(8, 2, 8, 4, GOLD); p.r(11, 3, 2, 2, '#ff6a5a'); p.r(2, 12, 20, 4, '#fff'); for (let x = 2; x < 22; x += 3) p.r(x, 11, 1, 1, GOLD); for (let x = 4; x < 20; x += 4) p.r(x, 13, 3, 1, INK); p.r(8, 17, 8, 5, INK); lit(p, [3, 18], 18, 4); },
  /** Town hall: a clock tower over columns. */
  hall: (p: Pen) => { p.r(9, 2, 6, 9, '#fff1d0'); for (let i = 0; i < 4; i++) p.r(9 + i, 1 - i + 1, 6 - i * 2, 1, '#d63d3f'); p.e(12, 6, 2.2, 2.2, '#fff'); p.r(12, 4, 1, 3, INK); p.r(12, 6, 2, 1, INK); for (let i = 0; i < 4; i++) p.r(2 + i * 2, 11 - i, 20 - i * 4, 1, '#d63d3f'); p.r(9, 8, 6, 3, '#fff1d0'); p.r(2, 12, 20, 8, '#fff1d0'); for (const x of [3, 7, 15, 19]) p.r(x, 13, 2, 7, '#c9b48a'); p.r(10, 14, 4, 6, '#8a4b2a'); p.r(1, 20, 22, 2, '#b8b2cc'); },
  /** County fair: a striped tent and a big wheel. */
  fair: (p: Pen) => { p.e(7, 9, 6.5, 6.5, '#8d88a5'); p.e(7, 9, 5, 5, '#d8ecfb'); p.l(7, 4, 7, 14, 1, '#8d88a5'); p.l(2, 9, 12, 9, 1, '#8d88a5'); [[7, 3, '#ff6a5a'], [13, 9, GOLD], [7, 15, '#7dd3f8'], [1, 9, '#58b75a']].forEach(([x, y, c]) => p.r((x as number) - 1, (y as number) - 1, 3, 3, c as string)); p.l(7, 10, 4, 21, 1, '#8d88a5'); p.l(7, 10, 10, 21, 1, '#8d88a5'); for (let i = 0; i < 5; i++) p.r(16 - i, 9 + i, 1 + i * 2, 1, '#e8344e'); for (let x = 11; x < 22; x++) p.r(x, 14, 1, 8, (x - 11) % 4 < 2 ? '#e8344e' : '#fff'); p.r(16, 6, 1, 3, INK); p.r(17, 6, 3, 2, GOLD); p.r(15, 17, 3, 5, INK); },
  /** Concert hall: a gold dome over red curtains. */
  concert: (p: Pen) => { p.e(12, 9, 8, 6, GOLD); p.e(9.5, 7, 2, 2, '#fff0a8'); p.r(11, 1, 2, 3, GOLD); p.r(2, 9, 20, 13, '#fff1d0'); p.r(1, 9, 22, 2, '#d99a1f'); p.r(6, 12, 12, 9, '#7a1f35'); p.r(6, 12, 3, 9, '#e8344e'); p.r(15, 12, 3, 9, '#e8344e'); p.r(6, 12, 12, 2, '#e8344e'); p.r(9, 19, 6, 2, '#ffe08a'); for (const x of [3, 19]) p.r(x, 12, 2, 9, '#d9c08a'); p.r(1, 21, 22, 1, '#b8b2cc'); },
} as const;
const LATER: Record<string, (p: Pen) => void> = Object.assign({}, PICS, MARKET_ART, TOUR_ART, ...Object.values(SHOP_ART).map(a => a.sprites));
export const hasArt = (id: string) => id in ART || id in LATER;

export type SpriteId = keyof typeof ART;

let head: string | undefined;
/** One person, for the size of a crowd. */
export const crowdUrl = () => head ??= sprite(14, 14, p => { p.e(7, 4, 2.6, 2.6, '#5f5578'); p.e(7, 12.5, 5, 4.2, '#5f5578'); }, '#5f557800').toDataURL();

let grumpyFace: HTMLCanvasElement | undefined;
/** Small enough to float above a head without scaling. */
export const grumpy = () => grumpyFace ??= sprite(17, 16, p => {
  p.e(8.5, 8, 7.4, 6.9, '#f0503f'); p.r(4, 3, 4, 1, '#ff9a8a');
  p.r(3, 5, 2, 1, INK); p.r(4, 6, 3, 1, INK); p.r(12, 5, 2, 1, INK); p.r(10, 6, 3, 1, INK);
  p.r(5, 7, 2, 2, INK); p.r(10, 7, 2, 2, INK); p.r(6, 11, 5, 1, INK); p.r(5, 12, 1, 1, INK); p.r(11, 12, 1, 1, INK);
});

let bareShelf: HTMLCanvasElement | undefined;
/** The same, for someone who found the whole shop sold out: a bookcase with nothing on it, crossed out. */
export const soldOut = () => bareShelf ??= sprite(17, 17, p => {
  p.r(1, 1, 15, 15, '#b8743a'); p.r(1, 1, 15, 1, '#f2b872'); p.r(3, 3, 11, 5, '#fff1d0'); p.r(3, 9, 11, 5, '#fff1d0'); p.r(3, 3, 11, 1, '#e0c48c'); p.r(3, 9, 11, 1, '#e0c48c');
  for (let i = 0; i < 9; i++) { p.r(3 + i, 4 + i, 3, 1, '#e8344e'); p.r(11 - i, 4 + i, 3, 1, '#e8344e'); }
});

let emptyShelf: HTMLCanvasElement | undefined;
/** For the bubble over a shelf that has run out: the same bookcase, dark and bare, with a cobweb instead of a cross. */
export const outOfStock = () => emptyShelf ??= sprite(16, 14, p => {
  p.r(1, 1, 14, 12, '#b8743a'); p.r(1, 1, 14, 1, '#f2b872'); p.r(3, 3, 10, 5, '#6b3f2a'); p.r(3, 9, 10, 3, '#6b3f2a'); p.r(3, 3, 10, 1, '#4a2a20'); p.r(3, 9, 10, 1, '#4a2a20');
  for (const [x, y] of [[12, 3], [11, 4], [10, 5], [9, 6], [10, 3], [10, 4], [11, 5], [12, 5], [8, 3], [8, 4], [8, 5], [10, 7], [11, 7], [12, 7]] as const) p.r(x, y, 1, 1, '#f4f1ff');
});

// Better grades repaint the same drawing: Standard gets a new color, Pro is pearl and gold,
// and Custom is midnight purple with gold stars. The first list holds the original colors.
const FINISH: Record<string, Finish> = {
  ukulele: { from: ['#38c7c0', '#1f9a9c', '#c9fff5', '#ff8fb8'], to: [['#ff8a5c', '#d9603a', '#ffe0cc', '#fff1d0'], [PEARL, PEARL_DARK, '#fff', GOLD], [NIGHT, NIGHT_DARK, GOLD, GOLD]], stars: [[14, 14], [14, 18]] },
  acoustic: { from: ['#f2a344', '#c26a24', '#7a4022'], to: [['#5fb0ee', '#2f78b8', '#7a4022'], [PEARL, PEARL_DARK, GOLD_DARK], [NIGHT, NIGHT_DARK, GOLD_DARK]], stars: [[9, 11], [15, 16], [8, 18]] },
  electric: { from: ['#e8344e', '#b01e3e', '#ff9aa8', '#fff'], to: [['#2fa8c8', '#1d7594', '#b8f0fa', '#fff'], [PEARL, PEARL_DARK, '#fff', GOLD], [NIGHT, NIGHT_DARK, GOLD, GOLD_LIGHT]], stars: [[15, 16], [8, 20]] },
  tambourine: { from: ['#d9743a', '#ffe2a8'], to: [['#2fa89a', '#d8f5e4'], [PEARL_DARK, '#fff'], [NIGHT, GOLD_LIGHT]], stars: [[8, 6], [18, 17]] },
  bongos: { from: ['#e2603b', '#b8432a', '#f0913a', '#c76d24'], to: [['#38a7c7', '#23809c', '#5cc4a0', '#3a9878'], [PEARL, PEARL_DARK, PEARL, PEARL_DARK], [NIGHT, NIGHT_DARK, '#7a64d6', NIGHT]], stars: [[5, 14], [15, 15]] },
  drums: { from: ['#3aa7f0', '#2478d0', '#ff6a5a'], to: [['#ff8a5c', '#d9483a', '#3aa7f0'], [PEARL_DARK, '#9580d0', GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[9, 10], [15, 10], [4, 17]] },
  // brass is gold to begin with, so Standard is silver
  trumpet: { from: [GOLD, GOLD_DARK, GOLD_LIGHT], to: [['#d8e2ee', '#9aa8bd', '#fff'], [PEARL, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[6, 11], [12, 16]] },
  trombone: { from: [GOLD, GOLD_DARK, GOLD_LIGHT], to: [['#d8e2ee', '#9aa8bd', '#fff'], [PEARL, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[8, 7], [12, 7]] },
  tuba: { from: [GOLD, GOLD_DARK, GOLD_LIGHT], to: [['#d8e2ee', '#9aa8bd', '#fff'], [PEARL, PEARL_DARK, GOLD], [NIGHT, NIGHT_DARK, GOLD]], stars: [[7, 14], [16, 19]] },
  ...Object.assign({}, ...Object.values(SHOP_ART).map(a => a.finishes)),
};
export const hasFinishes = (id: string) => FINISH[id]?.to.length == 3;
/** Each musician's favorite once it is signed, in their own colors. In the order of the first list of its finish. */
const SIGNED_PAINT: Record<string, string[]> = {
  ukulele: ['#ff6f91', '#d1416a', '#ffd0dc', GOLD], bongos: ['#58b75a', '#337a40', '#a6e06a', '#6fa83e'], tuba: ['#3aa7f0', '#2270b8', GOLD_LIGHT], recorder: [GOLD, GOLD_DARK, '#38c7c0', GOLD_LIGHT],
  grand: ['#a81c38', '#e8344e', '#ff9aa8', GOLD], synth: ['#3aa7f0', '#bfeaff', '#f4f1ff'], bagpipes: ['#e2603b', '#3a9455', GOLD_LIGHT, '#6b4030', '#fff1d0'], harp: ['#ff9ec4', '#d9608f', '#fff'],
};
export const canBeSigned = (id: string) => SIGNED_PAINT[id]?.length == FINISH[id]!.from.length;
/** The colors that take the place of a product's own at this grade. */
export const paintOf = (id: string, grade: number): string[] => { const f = FINISH[id]!; return !grade ? f.from : grade == FOUND ? FIND_LOOK[id]!.paint : grade == SIGNED ? SIGNED_PAINT[id]! : f.to[grade - 1]!; };
/** A gold star in the corner, and a scribble in white. */
const signature = (p: Pen, [x, y]: [number, number]) => { for (const [i, up] of [0, 1, 0, 1, 1].entries()) p.r(x - 2 + i, y - up, 1, 1, '#fff'); [[3, 1], [3, 1], [0, 7], [1, 5], [2, 3], [1, 5], [1, 2], [4, 2]].forEach(([a = 0, w = 0], i) => p.r(16 + a, (i < 7 ? 15 + i : 21), w, 1, GOLD)); };

function repaint(p: Pen, id: string, grade: number): Pen {
  const f = FINISH[id];
  if (!f || !grade) return p;
  const paint = paintOf(id, grade), c = (color: string) => paint[f.from.indexOf(color)] ?? color;
  return { r: (x, y, w, h, k) => p.r(x, y, w, h, c(k)), e: (x, y, rx, ry, k) => p.e(x, y, rx, ry, c(k)), l: (x0, y0, x1, y1, t, k) => p.l(x0, y0, x1, y1, t, c(k)) };
}

const cache = new Map<string, HTMLCanvasElement>(), urls = new Map<string, string>();
export function art(id: string, grade = 0): HTMLCanvasElement {
  const key = id + grade; let c = cache.get(key);
  if (!c) {
    const draw = ART[id as SpriteId] ?? LATER[id]; if (!draw) throw new Error(`No sprite called ${id}`);
    cache.set(key, c = sprite(24, 24, p => { draw(repaint(p, id, grade)); if (grade == 3) for (const [x, y] of FINISH[id]?.stars ?? []) p.r(x, y, 1, 1, GOLD); if (grade == SIGNED) signature(p, FINISH[id]!.stars[0]!); if (grade == FOUND) FIND_LOOK[id]!.detail(p); }));
  }
  return c;
}
export function artUrl(id: string, grade = 0): string { const key = id + grade; let u = urls.get(key); if (!u) urls.set(key, u = art(id, grade).toDataURL()); return u; }
