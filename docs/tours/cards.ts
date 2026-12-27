import { building, bus, tree } from '../../src/art/buildings.ts';
import { GOLD, INK } from '../../src/art/draw.ts';
import { person } from '../../src/art/people.ts';
import { player } from '../../src/art/player.ts';
import { art } from '../../src/art/sprites.ts';
import { MEMBERS } from '../../src/content/band.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';

// The pictures on the postcards, 72 x 48, from the game's own art and a duck.

const W = 72, H = 48, /** Drawn this much bigger, so that words stay sharp. */ K = 4;
type G = CanvasRenderingContext2D;
const tools = (g: G) => {
  const R = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const E = (cx: number, cy: number, rx: number, ry: number, c: string) => { for (let y = -Math.floor(ry); y <= ry; y++) { const v = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .5)) ** 2))); R(cx - v, cy + y, v * 2 + 1, 1, c); } };
  const sky = (a: string, b: string, to = 30) => { R(0, 0, W, to, b); R(0, 0, W, Math.round(to * .4), a); for (let x = 0; x < W; x += 2) R(x, Math.round(to * .4), 1, 1, a); };
  const pic = (id: string, x: number, y: number, size = 24, grade = 0) => g.drawImage(art(id, grade), x, y, size, size);
  const who = (id: string, x: number, y: number) => g.drawImage(person(MEMBERS[id]!.look), x, y);
  const duck = (x: number, y: number, k = 1, flip = false) => { const Q = (a: number, b: number, w: number, h: number, c: string) => R(x + (flip ? -a - w : a) * k, y + b * k, w * k, h * k, c);
    Q(-1, 3, 11, 5, INK); Q(0, 2, 9, 7, INK); Q(6, -3, 6, 7, INK); Q(12, -1, 3, 3, INK); Q(0, 3, 9, 5, '#fff'); Q(-1, 4, 1, 2, '#fff'); Q(7, -2, 4, 6, '#fff'); Q(11, 0, 3, 1, '#ff8f2e'); Q(9, -1, 1, 1, INK); Q(2, 5, 5, 1, '#d8d4e8'); };
  const ride = (level: number, x: number, y: number, w: number) => { const b = bus(level); g.drawImage(b, x, y, w, Math.round(b.height * w / b.width)); };
  const say = (t: string, x: number, y: number, size: number, c: string) => { g.font = `400 ${size}px "Jersey 10",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
  return { g, R, E, sky, pic, who, duck, ride, say };
};
type T = ReturnType<typeof tools>;
const hills = ({ E }: T, c: string, y = 30) => { E(12, y + 3, 20, 9, c); E(50, y + 4, 26, 11, c); };
const stars = ({ R }: T) => { for (const [x, y] of [[5, 3], [13, 17], [21, 6], [27, 13], [34, 2], [41, 9], [48, 4], [55, 12], [61, 3], [68, 8], [9, 25], [66, 19]] as const) R(x, y, 1, 1, '#fff'); };

const SCENES: Record<string, ((t: T) => void)[]> = {
  lake: [
    t => { t.sky('#7dd3f8', '#c8f0fb'); hills(t, '#58b75a', 22); t.R(0, 24, W, 24, '#3a9455'); t.E(38, 35, 31, 10, '#2f8fd0'); t.E(38, 35, 29, 8, '#3aa7f0'); for (const [x, y] of [[20, 32], [50, 38], [30, 40]] as const) t.R(x, y, 6, 1, '#bfeaff'); t.ride(3, 2, 14, 24); t.duck(40, 31); },
    t => { t.sky('#8a62b8', '#f59a8a', 22); t.E(56, 18, 6, 6, '#fff0a8'); t.R(0, 20, W, 5, '#3a6a4a'); t.ride(3, 6, 12, 16); t.R(0, 24, W, 24, '#4a7ac0'); for (let i = 0; i < 6; i++) t.R(50 + i % 2 * 5, 26 + i * 3, 10 - i, 1, '#ffd0a0'); t.duck(24, 30, 2); },
    t => { t.R(0, 0, W, H, '#3b2d63'); t.R(0, 0, W, 4, '#d63d3f'); for (let x = 0; x < W; x += 6) t.R(x, 4, 3, 2, '#d63d3f'); for (const [x, c] of [[14, '#fff0a855'], [58, '#ff8fb855']] as const) for (let y = 4; y < 27; y++) t.R(x - y / 3, y, Math.round(y / 1.5), 1, c); t.R(6, 26, 60, 4, '#e08a1e'); ['dot', 'gus', 'wim'].forEach((id, i) => player(t.g, MEMBERS[id]!.look, MEMBERS[id]!.plays, 0, 19 + i * 17, 25, i > 1, 0)); t.R(0, 30, W, 18, '#2b2140'); ['#8a4b2a', '#ffc53d', '#3b2a3f', '#d8d4e8', '#ff6f91'].forEach((c, i) => { const x = [4, 17, 47, 60, 69][i]!; t.E(x, 41, 5, 5, c); t.R(x - 6, 45, 13, 3, '#5f5578'); }); t.duck(28, 36, 1); },
    t => { t.R(0, 0, W, H, '#b8604a'); for (let y = 0; y < H; y += 6) for (let x = y % 12 ? 0 : 6; x < W; x += 12) { t.R(x, y, 11, 5, '#c9705a'); } t.R(17, 3, 38, 43, INK); t.R(18, 4, 36, 41, '#ffe08a'); t.say('LIVE', 36, 9, 9, '#d63d3f'); t.duck(27, 19, 1.5); ['dot', 'moe', 'gus'].forEach((id, i) => t.g.drawImage(person(MEMBERS[id]!.look), 0, 0, 18, 18, 22 + i * 10, 34, 9, 9)); },
    t => { t.R(0, 0, W, 38, '#ffd0dc'); for (let x = 0; x < W; x += 8) t.R(x, 0, 3, 38, '#ffb8ca'); t.R(0, 36, W, 12, '#b8432a'); t.R(0, 36, W, 2, '#7a2f24'); t.R(33, 4, 26, 34, INK); t.R(34, 5, 24, 33, '#8a4b2a'); t.R(37, 21, 18, 14, '#a45f38'); t.pic('star', 38, 5, 16); t.R(54, 22, 2, 2, GOLD); t.duck(10, 32); t.R(26, 31, 1, 4, INK); t.R(23, 34, 9, 8, INK); t.R(24, 35, 7, 6, '#38c7c0'); },
    t => { t.sky('#7dd3f8', '#c8f0fb', 38); t.R(0, 40, W, 8, '#5f5578'); for (let x = 2; x < W; x += 16) t.R(x, 44, 8, 1, '#fff'); t.R(5, 6, 62, 32, INK); t.R(6, 7, 60, 30, '#a06bf0'); t.R(6, 30, 60, 3, GOLD); t.R(41, 11, 22, 16, INK); t.R(42, 12, 20, 14, '#bff0ff'); for (const x of [10, 25]) { t.R(x, 12, 12, 11, INK); t.R(x + 1, 13, 10, 9, '#bff0ff'); } t.g.drawImage(person(MEMBERS.gus!.look), 0, 0, 18, 14, 7, 9, 18, 14); t.g.drawImage(person(MEMBERS.dot!.look), 0, 0, 18, 14, 22, 9, 18, 14); t.duck(45, 18); for (const x of [18, 54]) { t.E(x, 38, 6, 6, INK); t.E(x, 38, 3, 3, '#d8d4e8'); } },
  ],
  coast: [
    t => { t.sky('#7dd3f8', '#ffe6b0', 34); t.R(0, 34, W, 14, '#8d88a5'); t.R(0, 34, W, 1, INK); t.R(4, 8, 38, 6, INK); t.R(5, 9, 36, 4, '#d63d3f'); t.R(9, 14, 2, 22, INK); t.R(35, 14, 2, 22, INK); t.R(17, 22, 10, 15, INK); t.R(18, 23, 8, 13, '#ff6a5a'); t.R(19, 25, 6, 4, '#fff'); t.who('moe', 26, 14); t.ride(3, 50, 27, 28); t.R(45, 38, 4, 2, '#d8d4e8'); t.R(41, 36, 3, 2, '#d8d4e8'); },
    t => { t.sky('#1b1a4b', '#3a3080', 36); stars(t); t.R(0, 36, W, 12, '#4a4468'); t.R(20, 18, 52, 20, INK); t.R(21, 19, 51, 18, '#e8a0b8'); t.R(20, 16, 52, 3, '#38c7c0'); for (const x of [26, 56]) { t.R(x, 23, 11, 15, INK); t.R(x + 1, 24, 9, 14, x == 26 ? '#fff0a8' : '#5b3a4a'); } t.R(41, 24, 11, 8, INK); t.R(42, 25, 9, 6, '#fff0a8'); t.who('moe', 23, 15); t.R(4, 8, 2, 30, INK); t.R(2, 5, 16, 9, INK); t.R(3, 6, 14, 7, '#ff6a5a'); t.say('MOTEL', 10, 9.5, 7, '#fff'); },
    t => { t.sky('#ff9a5c', '#ffd08a', 28); t.E(54, 13, 6, 6, '#fff0a8'); t.R(0, 28, W, 20, '#e8b060'); t.E(12, 30, 16, 4, '#d99a4a'); for (const [x, y, h] of [[62, 14, 20], [6, 18, 14]] as const) { t.R(x, y, 5, h, INK); t.R(x + 1, y + 1, 3, h - 1, '#3a9455'); t.R(x - 4, y + 5, 4, 3, '#3a9455'); t.R(x - 4, y + 2, 2, 4, '#3a9455'); t.R(x + 5, y + 7, 3, 2, '#3a9455'); } t.who('moe', 27, 13); t.R(17, 31, 38, 11, INK); t.R(18, 32, 36, 3, '#f2b872'); t.R(18, 35, 36, 6, '#b8743a'); for (const x of [19, 43]) t.pic('cactus', x, 20, 13); t.say('$5', 36, 38, 8, '#fff'); },
    t => { t.sky('#7dd3f8', '#c8f0fb', 38); t.R(0, 38, W, 10, '#58b75a'); t.E(37, 32, 27, 11, INK); t.R(10, 16, 55, 16, INK); t.R(11, 16, 53, 16, '#e8344e'); t.E(37, 32, 26, 10, '#e8344e'); for (let i = 0; i < 7; i++) { t.g.fillStyle = '#fff'; const x = 11 + i * 8; for (let y = 0; y < 18; y++) t.R(x + (y < 9 ? y / 2 : 9 - y / 2), 20 + y, 1, 1, '#fff'); } t.E(37, 15, 27, 7, INK); t.E(37, 15, 26, 6, '#fff1d0'); t.g.drawImage(person(MEMBERS.moe!.look, 0), 0, 0, 18, 15, 28, 3, 18, 15); t.say('z', 50, 8, 9, INK); t.say('Z', 56, 4, 11, INK); },
    t => { t.sky('#7dd3f8', '#e4f7fd', 34); for (const [x, h] of [[14, 20], [38, 27], [60, 18]] as const) for (let i = 0; i < h; i++) t.R(x - i * .7, 34 - h + i, Math.round(i * 1.4) + 1, 1, i < 6 ? '#fff' : '#8d88b8'); t.R(0, 34, W, 14, '#5f5578'); for (let x = 3; x < W; x += 14) t.R(x, 44, 7, 1, '#fff'); t.ride(3, 32, 27, 36); t.pic('van', 3, 21, 22); },
    t => { t.sky('#ff8f6a', '#ffd08a', 24); t.E(36, 21, 9, 9, '#fff0a8'); t.R(0, 22, W, 14, '#3a7ac0'); for (let i = 0; i < 5; i++) t.R(28 + i % 2 * 3, 24 + i * 2, 14 - i * 2, 1, '#ffe08a'); t.E(20, 48, 60, 13, '#f2d08a'); player(t.g, MEMBERS.moe!.look, 'bongos', 0, 24, 44, false, 0); t.R(56, 26, 2, 15, '#8a4b2a'); for (const [a, b] of [[-7, 2], [3, 2], [-5, -2], [1, -2]] as const) t.R(57 + a, 25 + b, 6, 2, '#1f9d63'); },
  ],
  long: [
    t => { t.sky('#7dd3f8', '#ffe6b0', 32); for (const [x, h] of [[20, 22], [54, 28]] as const) for (let i = 0; i < h; i++) { t.R(x - i, 34 - h + i, i * 2 + 1, 1, '#e8b860'); t.R(x, 34 - h + i, i + 1, 1, '#c98f3e'); } t.R(0, 32, W, 16, '#f2d08a'); t.R(0, 32, W, 1, '#c98f3e'); t.pic('cat', 25, 22, 24); },
    t => { t.sky('#a8c8e8', '#e4f0fb', 30); for (const x of [8, 62]) { t.g.drawImage(tree(), x - 14, 2, 28, 34); } t.R(0, 30, W, 18, '#f4f8ff'); t.E(50, 32, 16, 4, '#fff'); for (let i = 0; i < 30; i++) t.R(i * 31 % 71, (i * i * 7 + i * 5) % 47, 1, 1, '#fff'); t.pic('cat', 25, 20, 24); t.R(30, 17, 13, 7, INK); t.R(31, 18, 11, 3, '#d63d3f'); t.R(31, 21, 11, 2, '#fff'); t.R(35, 13, 4, 5, INK); t.R(36, 14, 2, 3, '#fff'); },
    t => { t.R(0, 0, W, H, '#7a1f35'); for (let x = 0; x < W; x += 7) t.R(x, 0, 2, 22, '#5e1628'); t.R(0, 0, W, 5, GOLD); t.R(0, 20, W, 3, '#e08a1e'); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 1 + i * 12 + r * -4, y = 26 + r * 11; t.R(x, y, 11, 10, INK); t.R(x + 1, y + 1, 9, 9, '#d63d3f'); if ((i + r) % 2 == 0 && !(r == 0 && i == 2)) t.E(x + 5, y - 1, 3, 3, ['#8a4b2a', '#d8d4e8', '#ffc53d'][i % 3]!); } t.pic('cat', 20, 11, 20); },
    t => { t.sky('#1b1a4b', '#2c2866', 40); stars(t); t.R(16, 2, 40, 40, INK); t.R(17, 3, 38, 39, '#c98253'); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const lit = x == 1 && y == 0; t.R(20 + x * 17, 11 + y * 15, 14, 12, INK); t.R(21 + x * 17, 12 + y * 15, 12, 10, lit ? '#fff0a8' : '#4a4468'); } t.g.drawImage(art('cat'), 5, 3, 14, 12, 38, 12, 12, 10); t.say('HOTEL', 36, 7, 7, '#fff'); t.R(0, 41, W, 7, '#4a4468'); t.ride(3, 1, 34, 26); t.say('z', 24, 31, 8, '#fff'); t.say('Z', 7, 28, 10, '#fff'); },
    t => { t.sky('#8a62b8', '#f59a8a', 32); hills(t, '#5a7a5a', 28); t.R(0, 33, W, 15, '#7a9a5a'); for (let y = 0; y < 15; y++) t.R(34 - y, 33 + y, 6 + y * 2, 1, '#8d88a5'); t.R(50, 8, 3, 32, INK); for (const [x, y, w, l, s] of [[36, 9, 30, 1, 'Home?'], [40, 17, 28, 0, 'Home'], [34, 25, 28, 1, 'Home!']] as const) { t.R(x, y, w, 8, INK); t.R(x + 1, y + 1, w - 2, 6, '#f2b872'); t.R(l ? x - 2 : x + w, y + 2, 2, 4, INK); t.say(s, x + w / 2, y + 4, 7, INK); } t.pic('cat', 7, 23, 22); },
    t => { t.sky('#1b1a4b', '#3a3080', 40); stars(t); const b = building('strings', DEPARTMENTS[0]!.colors); t.g.drawImage(b, 0, Math.round(b.height * .52), b.width, Math.round(b.height * .48), 4, 2, 64, 40); t.R(0, 40, W, 8, '#8d88a5'); t.R(0, 40, W, 1, INK); t.pic('cat', 24, 21, 24); },
  ],
};

const made = new Map<string, string>();
export function cardUrl(route: string, i: number): string {
  const key = route + i; let u = made.get(key); if (u) return u;
  const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d')!; g.scale(K, K); g.imageSmoothingEnabled = false; SCENES[route]![i]!(tools(g)); made.set(key, u = c.toDataURL()); return u;
}
