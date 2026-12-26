import '@fontsource/jersey-10/latin-400.css';
import { building } from '../../src/art/buildings.ts';
import { INK } from '../../src/art/draw.ts';
import { art } from '../../src/art/sprites.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { Crowd } from '../../src/scene/crowd.ts';
import { drawStreet } from '../../src/scene/street.ts';
import { arrive } from '../../src/sim/roster.ts';
import { newDept, newGame } from '../../src/sim/state.ts';

// Draws the home screen icons and the picture that goes with a shared link, from the game's own art.
// tools/icons.ts opens this page and saves what it draws.

const NAME = ['Music', 'Alley'];

function canvas(w: number, h: number, scale: number) {
  const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = w; c.height = h; g.imageSmoothingEnabled = false; g.scale(scale, scale);
  return { c, g, w: Math.ceil(w / scale), h: Math.ceil(h / scale) };
}

/** The guitar shop from close by, with the cat in its window. scale: a whole number, to keep the pixels sharp. ground: rows of pavement and road below it. */
function icon(size: number, scale: number, ground: number) {
  const { c, g, w, h } = canvas(size, size, scale), gy = h - ground, x = Math.round((w - 160) / 2), d = DEPARTMENTS[0]!, sky = ['#5cc4f5', '#7dd3f8', '#a2e2fa', '#c8f0fb'];
  sky.forEach((color, i) => { g.fillStyle = color; g.fillRect(0, Math.floor(gy * i / 4), w, Math.ceil(gy / 4) + 1); });
  g.fillStyle = '#4a4468'; g.fillRect(0, gy, w, ground); g.fillStyle = '#c9c3dd'; g.fillRect(0, gy, w, 8); g.fillStyle = '#8d88a5'; g.fillRect(0, gy + 6, w, 2);
  g.drawImage(building(d.id, d.colors), x, gy - 230); g.drawImage(art('cat'), x + 56, gy - 47, 48, 48);
  return c;
}

/** The start of the street on a busy day, with the name in the sky above the garage. */
function share() {
  const { c, g, w, h } = canvas(1200, 630, 2), cam = -116, s = newGame(0), crowd = new Crowd(false, DEPARTMENTS.length, 9);
  s.fame = 5_000_000; s.kiosk = { snacks: 3, benches: 3, lamps: 2 };
  s.depts = DEPARTMENTS.map(d => { const x = newDept(d.id, 0); x.staff = 3; x.shelves.forEach(sh => { sh.open = true; sh.stock = 90; }); return x; });
  s.band = { name: 'x', members: ['dot', 'moe', 'gus', 'wim'].map(id => arrive(id, true)), spots: 4, slots: 1, venues: 1, songs: [], genres: [], show: null, writing: null, gear: { bus: 0, amps: 0, posters: 0 }, rush: null, goal: 0, stats: { shows: 1, songs: 0, gifts: 0 } };
  // the same people every time
  const random = Math.random; let seed = 7; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) crowd.update(.05, s, false); Math.random = random;
  // only who is in the picture, or bubbles would point to the others. The street should not look like a queue either
  crowd.actors = crowd.actors.filter((a, i) => a.x > cam + 8 && a.x < cam + w - 8 && (a.mode == 'ask' || i % 2));
  drawStreet({ g, w, h, time: 1, dt: 0, cam, hour: 12, still: true, state: s, crowd, hits: [], crateHits: [], taps: {} as never, fx: { crates: new Map(), shelving: new Map(), vans: [], building: null } });
  g.font = '400 68px "Jersey 10"'; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 9;
  NAME.forEach((t, i) => { g.strokeText(t, 84, 72 + i * 50); g.strokeText(t, 84, 76 + i * 50); });
  NAME.forEach((t, i) => { g.fillStyle = i ? '#ffc53d' : '#fff'; g.fillText(t, 84, 72 + i * 50); });
  return c;
}

Object.assign(window, { draw: async () => {
  await document.fonts.load('68px "Jersey 10"');
  // Android cuts the last one to a circle or another shape, so what matters stays in the middle
  const all = { 'icon-180': icon(180, 1, 18), 'icon-192': icon(192, 1, 24), 'icon-512': icon(512, 3, 16), 'icon-mask-512': icon(512, 2, 58), share: share() };
  return Object.entries(all).map(([name, c]) => [name, c.toDataURL('image/png')]);
} });
