// Every box of the sound check, from src/content/boxes.ts, and the pass that buys them. 24 by 24, like all sprites.
import { GOLD, GOLD_DARK, INK, type Pen } from './draw.ts';

const box = (color: string, face: (p: Pen) => void) => (p: Pen) => { p.r(3, 1, 18, 22, color); p.r(3, 1, 18, 1, '#ffffff66'); p.r(3, 19, 18, 4, '#0003'); p.r(1, 10, 2, 4, '#8d88a5'); p.r(21, 10, 2, 4, '#8d88a5'); face(p); };
export const PICS: Record<string, (p: Pen) => void> = {
  strings: box('#ffb36b', p => { p.e(12, 10, 6, 6, INK); p.e(12, 10, 4.6, 4.6, '#fff1d0'); p.e(12, 10, 2.6, 2.6, INK); p.e(12, 10, 1.4, 1.4, '#ffb36b'); p.l(17, 13, 19, 17, 1, INK); }),
  cowbell: box('#ff8a7a', p => { p.r(10, 3, 4, 2, INK); p.r(8, 5, 8, 11, INK); p.r(6, 13, 12, 4, INK); p.r(9, 6, 6, 9, GOLD); p.r(7, 14, 10, 2, GOLD); p.r(13, 6, 2, 9, GOLD_DARK); }),
  plunger: box('#ffe08a', p => { p.r(11, 3, 3, 8, INK); p.r(12, 3, 1, 8, '#d9924a'); p.e(12.5, 14, 6, 4.5, INK); p.e(12.5, 13.5, 4.6, 3.2, '#d63d3f'); p.r(6, 15, 13, 2, INK); }),
  reed: box('#8fe0a0', p => { p.r(9, 3, 7, 14, INK); p.r(10, 4, 5, 6, '#fff1d0'); p.r(10, 10, 5, 6, '#d9b26a'); }),
  metronome: box('#cbb8ff', p => { for (let y = 0; y < 13; y++) p.r(11 - Math.floor(y / 3), 4 + y, 3 + Math.floor(y / 3) * 2, 1, INK); for (let y = 1; y < 12; y++) p.r(12 - Math.floor(y / 3), 4 + y, 1 + Math.floor(y / 3) * 2, 1, '#d9924a'); p.l(12, 14, 16, 5, 1, '#fff'); p.r(14, 7, 3, 2, GOLD); }),
  button: box('#8fd6f5', p => { p.e(12, 12, 7, 5, INK); p.e(12, 11.5, 5.6, 3.8, '#8d88a5'); p.e(12, 9.5, 4.6, 4, INK); p.e(12, 9, 3.6, 3, '#e8344e'); p.r(10, 7, 3, 1, '#ffb3bd'); }),
  echo: box('#5fd3c4', p => { for (const [x, c] of [[13, '#2a9d97'], [10, '#38c7c0'], [7, '#fff']] as const) { p.r(x + 3, 4, 1, 8, c); p.r(x, 11, 4, 3, c); } }),
  fuzz: box('#b05ad6', p => { for (let i = 0; i < 14; i++) p.r(5 + i, [10, 6, 12, 5, 13, 8, 4, 14, 6, 11, 5, 13, 7, 10][i]!, 1, 4, '#fff'); }),
  splitter: box('#c6cde2', p => { p.r(6, 5, 6, 2, INK); p.r(11, 5, 2, 11, INK); p.r(11, 9, 7, 2, INK); p.r(16, 8, 2, 4, INK); p.r(10, 14, 4, 2, INK); }),
  bellows: box('#d9b26a', p => { p.r(5, 5, 3, 12, INK); p.r(16, 5, 3, 12, INK); for (let i = 0; i < 4; i++) { p.r(8 + i * 2, 6, 1, 10, '#d63d3f'); p.r(9 + i * 2, 5, 1, 12, '#fff'); } }),
  rosin: box('#e3a0c0', p => { p.e(12, 11, 6.5, 6, INK); p.e(12, 11, 5, 4.6, '#e08a1e'); p.e(10.5, 9.5, 2, 1.6, '#fff0a8'); }),
  plug: box('#ffd34d', p => { p.r(8, 9, 8, 8, INK); p.r(9, 10, 6, 6, '#fff'); p.r(9, 4, 2, 5, INK); p.r(13, 4, 2, 5, INK); p.r(11, 16, 2, 3, INK); }),
  finale: box('#ff6a5a', p => { for (const [x, y] of [[12, 3], [12, 17], [5, 10], [19, 10], [7, 5], [17, 5], [7, 15], [17, 15]]) p.l(12, 10, x!, y!, 1, GOLD); p.e(12.5, 10.5, 3, 3, '#fff'); }),
  cable: box('#9fb4d8', p => { for (const [a, b] of [[6.5, '#2b2140'], [4.8, '#9fb4d8'], [3.4, '#2b2140'], [1.8, '#9fb4d8']] as const) p.e(12, 10.5, a, a, b); p.r(12, 16, 8, 2, INK); }),
  goose: box('#a8e0f0', p => { p.e(11, 14, 6, 3.6, '#fff'); p.r(14, 5, 3, 9, '#fff'); p.r(15, 3, 3, 4, '#fff'); p.r(18, 5, 3, 2, '#f0913a'); p.r(16, 4, 1, 1, INK); p.r(9, 13, 5, 1, '#c6cde2'); }),
  mirror: box('#d8d4e8', p => { p.e(12, 9, 5.5, 6.5, INK); p.e(12, 9, 4.2, 5.2, '#bff0ff'); p.l(10, 9, 13, 6, 1, '#fff'); p.r(11, 15, 2, 4, INK); }),
  strip: box('#f4f1ff', p => { p.r(5, 6, 14, 9, INK); for (const x of [6, 11, 16]) { p.r(x, 8, 2, 5, '#fff'); p.r(x, 9, 1, 1, INK); p.r(x + 1, 11, 1, 1, '#d63d3f'); } }),
  choir: box('#ffb3bd', p => { for (const [x, y, c] of [[7, 9, '#ffd3ae'], [17, 9, '#c98253'], [12, 7, '#8f5636']] as const) { p.e(x + .5, y, 3, 3, c); p.r(x - 2, y + 3, 5, 6, '#7a3fd0'); p.r(x, y + 1, 1, 1, INK); } }),
  toy: box('#7fe0b0', p => { p.r(7, 6, 10, 11, INK); p.r(8, 7, 8, 9, '#ff8fb8'); p.e(12, 12, 3, 3, INK); p.e(12, 12, 1.5, 1.5, '#fff'); p.r(9, 8, 1, 1, GOLD); p.r(11, 8, 1, 1, GOLD); }),
  tower: box('#8d82a8', p => { p.r(6, 2, 12, 17, INK); p.r(7, 3, 10, 15, '#4a3f5c'); p.e(12, 6.5, 3, 2.6, '#cbb8ff'); p.e(12, 13, 4.4, 4.2, '#cbb8ff'); p.e(12, 13, 2, 2, INK); }),
  spotlight: box('#5a46b8', p => { for (let y = 0; y < 11; y++) p.r(11 - Math.floor(y / 2), 7 + y, 3 + Math.floor(y / 2) * 2, 1, '#ffe08a'); p.r(8, 3, 9, 4, INK); p.r(9, 4, 7, 2, '#fff'); }),
  jukebox: box('#e2603b', p => { p.e(12, 8, 6.5, 6, INK); p.r(6, 8, 13, 10, INK); p.e(12, 8, 5, 4.6, GOLD); p.r(7, 9, 11, 8, '#d63d3f'); p.r(9, 7, 6, 4, '#bff0ff'); p.r(9, 13, 6, 1, GOLD); p.r(9, 15, 6, 1, GOLD); }),
  pass: p => { p.l(8, 1, 12, 8, 2, '#d63d3f'); p.l(16, 1, 12, 8, 2, '#d63d3f'); p.r(5, 8, 14, 15, '#fff'); p.r(5, 8, 14, 4, '#7a3fd0'); p.r(10, 9, 4, 1, INK); p.r(11, 13, 2, 8, GOLD); p.r(8, 15, 8, 2, GOLD); p.r(9, 18, 6, 1, GOLD); },
};
