import { GOLD, INK, sprite, type Pen } from '../../src/art/draw.ts';

// The five venues in order. Each is visibly bigger than the last, and holds a bigger crowd. Move the pictures into src/art/sprites.ts.
const windows = (p: Pen, xs: number[], y: number, h = 3) => xs.forEach(x => p.r(x, y, 3, h, '#ffe08a'));
const PICTURES: Record<string, (p: Pen) => void> = {
  // a rug and a microphone
  floor: p => { p.e(12, 19, 9, 3, '#c94f6d'); p.e(12, 19, 6, 1.8, '#e0738c'); p.r(11, 9, 2, 10, '#8d88a5'); p.e(12, 7, 2.6, 2.8, '#5f5578'); p.r(11, 5, 1, 2, '#c6cde2'); },
  // a string of lights over a fence
  yard: p => { p.r(2, 6, 2, 16, '#8a4b2a'); p.r(20, 6, 2, 16, '#8a4b2a'); for (let x = 4; x < 20; x++) p.r(x, 6 + Math.round(3 * Math.sin((x - 3) / 17 * Math.PI)), 1, 1, INK); [[6, GOLD], [11, '#ff6a5a'], [16, '#7dd3f8']].forEach(([x, c]) => p.r(x as number, 9 + (x == 11 ? 1 : 0), 2, 3, c as string)); for (let x = 2; x < 22; x += 4) { p.r(x, 15, 3, 7, '#f2b872'); p.r(x + 3, 17, 1, 2, '#b8743a'); } },
  // a small shop with an awning and a cup
  coffee: p => { p.r(3, 9, 18, 13, '#fff1d0'); for (let x = 2; x < 22; x += 4) { p.r(x, 8, 2, 4, '#1f9d63'); p.r(x + 2, 8, 2, 4, '#fff'); } p.r(5, 14, 7, 5, '#a5e2fa'); p.r(15, 14, 4, 8, '#8a4b2a'); p.r(9, 2, 6, 5, '#fff'); p.r(15, 3, 2, 3, '#fff'); p.r(10, 3, 4, 1, '#8a4b2a'); },
  // two floors and a neon sign
  bar: p => { p.r(3, 5, 18, 17, '#b8432a'); p.r(2, 3, 20, 3, '#7a2f24'); windows(p, [5, 10, 15], 8); p.r(4, 13, 16, 3, INK); p.r(6, 14, 3, 1, '#ff8fb8'); p.r(10, 14, 4, 1, '#7dd3f8'); p.r(15, 14, 3, 1, '#ff8fb8'); p.r(10, 17, 4, 5, '#5b3a4a'); windows(p, [5, 16], 18); },
  // a hall with searchlights and a big marquee
  club: p => { p.l(5, 9, 1, 1, 2, '#fff0a8'); p.l(18, 9, 22, 1, 2, '#fff0a8'); p.r(1, 9, 22, 13, '#7a55c0'); p.r(6, 5, 12, 5, '#7a55c0'); p.r(8, 2, 8, 4, GOLD); p.r(11, 3, 2, 2, '#ff6a5a'); p.r(2, 12, 20, 4, '#fff'); for (let x = 2; x < 22; x += 3) p.r(x, 11, 1, 1, GOLD); for (let x = 4; x < 20; x += 4) p.r(x, 13, 3, 1, INK); p.r(8, 17, 8, 5, INK); windows(p, [3, 18], 18, 4); },
};
export interface Venue { id: string; name: string; crowd: number }
export const VENUES: Venue[] = [
  { id: 'floor', name: 'Shop floor', crowd: 5 }, { id: 'yard', name: 'Backyard party', crowd: 20 }, { id: 'coffee', name: 'Coffee shop', crowd: 40 },
  { id: 'bar', name: 'Corner bar', crowd: 100 }, { id: 'club', name: 'Music club', crowd: 300 },
];
export const venueUrl = (id: string) => sprite(24, 24, PICTURES[id]!).toDataURL();
export const crowdUrl = () => sprite(14, 14, p => { p.e(7, 4, 2.6, 2.6, '#5f5578'); p.e(7, 12.5, 5, 4.2, '#5f5578'); }, '#5f557800').toDataURL();
