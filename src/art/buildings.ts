import { GOLD, GOLD_DARK, GOLD_LIGHT, INK, sprite, type Pen } from './draw.ts';

// Each department is a building shaped like a giant instrument, 160 x 230 with the ground at the bottom.
// The lower 54 rows are covered by the shop window. More buildings are in docs/mockup/views.js.
export const BUILDING_W = 160, BUILDING_H = 230;

const BUILDINGS: Record<string, (p: Pen) => void> = {
  strings(p: Pen) {
    p.r(70, 0, 20, 92, '#8a4b2a'); p.r(86, 0, 4, 92, '#6b3820'); for (let y = 24; y < 80; y += 11) p.r(70, y, 20, 2, '#d8d4e8'); p.r(62, 0, 36, 17, '#6b3820'); p.r(64, 0, 32, 3, '#8a4b2a'); for (const y of [3, 10]) { p.r(55, y, 7, 5, '#fff1d0'); p.r(98, y, 7, 5, '#fff1d0'); }
    p.e(80, 108, 54, 38, '#c26a24'); p.e(80, 182, 78, 66, '#c26a24'); p.e(78, 106, 49, 33, '#f2a344'); p.e(78, 180, 72, 60, '#f2a344'); p.e(52, 92, 9, 6, '#ffc77d'); p.e(26, 158, 7, 14, '#ffc77d');
    p.e(80, 126, 23, 19, '#fff1d0'); p.e(80, 126, 19, 15.5, '#7a2f1a'); p.e(80, 127, 16, 12.5, INK); p.r(50, 151, 60, 8, '#6b3820'); p.r(52, 152, 56, 2, '#8a4b2a'); for (const x of [73, 77, 81, 85]) p.r(x, 17, 1, 136, '#fff6df');
  },
  percussion(p: Pen) {
    p.l(34, 14, 112, 92, 7, '#d9924a'); p.l(34, 13, 110, 89, 2, '#f2b872'); p.e(32, 12, 9, 8, '#f2b872'); p.l(126, 14, 48, 92, 7, '#d9924a'); p.l(125, 13, 50, 88, 2, '#f2b872'); p.e(128, 12, 9, 8, '#f2b872');
    p.r(6, 104, 148, 126, '#e2453f'); p.r(130, 104, 24, 126, '#b8302f'); p.r(14, 104, 8, 126, '#ff7a6a'); p.e(80, 112, 76, 22, GOLD_DARK); p.r(4, 98, 152, 14, GOLD_DARK); p.e(80, 107, 76, 22, GOLD); p.r(4, 96, 152, 11, GOLD); p.e(80, 96, 76, 21, '#fff1d0'); p.e(78, 95, 66, 16, '#fffaf0'); p.e(80, 96, 24, 6, '#ffe2a8');
    for (let i = 0; i < 6; i++) { const x = 10 + i * 24; p.l(x, 134, x + 11, 168, 2, '#fff'); p.l(x + 11, 168, x + 22, 134, 2, '#fff'); } p.r(4, 166, 152, 9, GOLD); p.r(4, 173, 152, 2, GOLD_DARK);
  },
  brass(p: Pen) {
    p.l(18, 150, 18, 104, 7, GOLD_DARK); p.l(18, 104, 34, 98, 7, GOLD_DARK); p.r(28, 92, 14, 12, '#fff');
    for (let y = 34; y < 130; y++) { const v = 15 + Math.max(0, (92 - y) / 58) ** 2.2 * 34; p.r(Math.round(106 - v), y, Math.round(v * 2), 1, GOLD); p.r(Math.round(106 + v * .45), y, Math.round(v * .55), 1, GOLD_DARK); p.r(Math.round(106 - v * .8), y, 3, 1, GOLD_LIGHT); }
    p.e(106, 34, 50, 13, GOLD_LIGHT); p.e(106, 34, 44, 9, '#a85a10'); p.e(106, 36, 36, 6, '#6b3820'); p.e(80, 182, 78, 66, GOLD_DARK); p.e(77, 179, 72, 61, GOLD); p.e(78, 172, 52, 40, GOLD_DARK); p.e(76, 170, 46, 35, GOLD); p.e(26, 156, 6, 15, GOLD_LIGHT);
    for (let i = 0; i < 3; i++) { p.r(46 + i * 15, 92, 9, 58, GOLD_DARK); p.r(46 + i * 15, 92, 4, 58, GOLD_LIGHT); p.r(44 + i * 15, 84, 13, 8, '#fff'); }
  },
  woodwind(p: Pen) {
    for (let i = 0; i < 7; i++) { const x = 8 + i * 21, y = 12 + i * 17; p.r(x, y, 20, 230 - y, '#e0a860'); p.r(x + 14, y, 6, 230 - y, '#b87c3c'); p.r(x + 3, y, 3, 230 - y, '#f8d49a'); p.e(x + 10, y + 2, 10, 5, '#f8d49a'); p.e(x + 10, y + 2, 7, 3, '#5b3a2a'); p.r(x + 19, y + 6, 2, 230 - y, '#8a5a2c'); }
    for (const y of [132, 160]) { p.r(5, y, 150, 11, '#3a9455'); p.r(5, y, 150, 3, '#6ac87a'); for (let x = 10; x < 150; x += 14) p.l(x, y + 10, x + 6, y, 1, '#fff1d0'); } p.e(14, 128, 9, 5, '#58c75a'); p.e(26, 124, 7, 5, '#6ad86a');
    // a nest on the tallest pipe that anyone can see, and somebody at home in it
    p.r(26, 19, 28, 6, '#8a5a2c'); p.r(29, 23, 22, 5, '#6b3820'); for (const x of [28, 35, 42, 49]) p.l(x, 24, x + 4, 19, 1, '#c98440');
    p.e(40, 13, 6, 5.5, '#ff8f6a'); p.r(46, 12, 4, 2, GOLD); p.r(42, 10, 2, 2, INK); p.e(37, 15, 3.4, 2.6, '#d9603a');
  },
  // only its outline shows for now, on the empty lot
  keys(p: Pen) {
    for (let y = 8; y < 74; y++) { const v = Math.round((y - 8) * 1.55); p.r(Math.max(10, 118 - v), y, Math.min(110, v) - 0 + 4, 1, y < 12 ? '#ff9cc8' : '#c94a86'); } p.l(134, 24, 134, 74, 3, GOLD); p.r(6, 74, 148, 156, '#e0609c'); p.r(136, 74, 18, 156, '#b83c78'); p.r(2, 70, 156, 9, '#ff9cc8'); p.r(2, 77, 156, 3, '#a83068');
    p.r(38, 86, 84, 36, '#fff6df'); for (const y of [93, 99, 105, 111]) p.r(42, y, 76, 1, '#8d88a5'); for (const [x, y] of [[50, 104], [64, 98], [78, 107], [92, 95], [106, 101]] as const) { p.e(x, y, 3.4, 2.6, INK); p.r(x + 2, y - 10, 1, 10, INK); }
    p.r(2, 132, 156, 38, INK); for (let i = 0; i < 17; i++) { p.r(4 + i * 9, 134, 8, 34, '#fff'); p.r(4 + i * 9, 164, 8, 4, '#d8d4e8'); } for (let i = 0; i < 16; i++) if (i % 7 != 2 && i % 7 != 6) p.r(10 + i * 9, 134, 5, 20, INK);
  },
};

const shopWindow = (p: Pen, c: { wall: string; stripe: string; trim: string }) => {
  p.r(12, 176, 136, 54, INK); p.r(14, 178, 132, 52, c.wall); for (let x = 18; x < 142; x += 12) p.r(x, 178, 5, 52, c.stripe);
  p.r(14, 219, 132, 11, c.trim); p.r(14, 218, 132, 1, '#ffffff88');
};

const cache = new Map<string, HTMLCanvasElement>();
export function building(id: string, colors: { wall: string; stripe: string; trim: string }): HTMLCanvasElement {
  let c = cache.get(id);
  if (!c) cache.set(id, c = sprite(BUILDING_W, BUILDING_H, p => { BUILDINGS[id]!(p); shopWindow(p, colors); }));
  return c;
}
/** A white silhouette for a lot that is still empty. */
export function outline(id: string): HTMLCanvasElement {
  const key = id + ':outline'; let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = BUILDING_W; c.height = BUILDING_H; const g = c.getContext('2d')!;
    g.drawImage(sprite(BUILDING_W, BUILDING_H, BUILDINGS[id]!), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); cache.set(key, c);
  }
  return c;
}

let vanSprite: HTMLCanvasElement | undefined, treeSprite: HTMLCanvasElement | undefined;
export const van = () => vanSprite ??= sprite(42, 26, p => { p.r(1, 4, 27, 17, '#fff'); p.r(1, 4, 27, 3, '#ff6a5a'); p.r(28, 9, 12, 12, '#ff6a5a'); p.r(30, 11, 8, 6, '#bff0ff'); p.r(1, 18, 39, 3, '#d63d3f'); p.r(12, 9, 6, 2, INK); p.r(12, 9, 1, 6, INK); p.r(17, 9, 1, 5, INK); p.r(10, 14, 3, 2, INK); p.r(15, 13, 3, 2, INK); p.e(9, 21.5, 3.5, 3.5, '#3f3858'); p.e(32, 21.5, 3.5, 3.5, '#3f3858'); p.r(8, 21, 2, 1, '#fff'); p.r(31, 21, 2, 1, '#fff'); });
export const tree = () => treeSprite ??= sprite(34, 60, p => { p.r(15, 34, 5, 26, '#8a4b2a'); p.e(17, 22, 15, 15, '#3fa35a'); p.e(14, 18, 10, 9, '#66c873'); p.e(24, 28, 6, 5, '#2d8048'); });

// A mat marks each free waiting spot. It lies flat on the pavement, so shapes are squashed, and it has
// a soft outline so it never competes with the people. Every department needs one with the same id.
export const MAT_W = 26, MAT_H = 10;
const MATS: Record<string, (p: Pen) => void> = {
  // a tortoiseshell guitar pick
  strings(p) {
    [[7, 12], [4, 18], [3, 20], [3, 20], [4, 18], [6, 14], [9, 8], [11, 4]].forEach(([x = 0, w = 0], i) => p.r(x, i + 1, w, 1, '#f0b04a'));
    p.r(5, 5, 5, 1, '#b8692a'); p.r(7, 6, 4, 1, '#b8692a'); p.r(15, 3, 6, 1, '#b8692a'); p.r(17, 4, 5, 1, '#b8692a'); p.r(14, 6, 4, 1, '#d98a36'); p.r(11, 7, 3, 1, '#d98a36');
    p.r(6, 2, 6, 1, '#ffe6b0'); p.r(4, 3, 3, 1, '#ffe6b0');
  },
  // a drum skin with gold lugs around the rim
  percussion(p) {
    p.e(13, 5, 12, 4, '#d63d3f'); p.e(13, 4.6, 10, 2.9, '#fff1d0'); p.e(13, 4.8, 4, 1.3, '#f2d9a4');
    for (const [x, y] of [[2, 4], [6, 1], [12, 1], [18, 1], [22, 4], [6, 7], [12, 8], [18, 7]] as const) p.r(x, y, 2, 1, GOLD);
  },
  // the bell of a tuba, polished
  brass(p) {
    p.e(13, 5, 12, 4, GOLD_DARK); p.e(13, 4.6, 11.4, 3.4, GOLD); p.e(13, 4.8, 7, 2.2, GOLD_DARK); p.e(13, 5, 5.6, 1.6, '#b8651a');
    p.r(5, 2, 6, 1, GOLD_LIGHT); p.r(3, 3, 3, 1, GOLD_LIGHT); p.r(17, 7, 4, 1, GOLD_LIGHT);
  },
  // a leaf fallen from the vines
  woodwind(p) {
    p.e(12, 5, 10, 3.8, '#58c75a'); p.r(21, 4, 4, 2, '#3a9455'); p.r(4, 5, 18, 1, '#3a9455'); for (const x of [7, 11, 15]) { p.r(x, 3, 1, 2, '#3a9455'); p.r(x, 6, 1, 2, '#3a9455'); } p.r(5, 3, 6, 1, '#a5ec9c');
  },
};
export const hasMat = (id: string) => id in MATS;
export function mat(id: string): HTMLCanvasElement {
  const key = id + ':mat'; let c = cache.get(key);
  if (!c) cache.set(key, c = sprite(MAT_W, MAT_H, MATS[id]!, '#8d88a5'));
  return c;
}
