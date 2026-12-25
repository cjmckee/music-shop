// Still mockups of the staff and upgrade screens, built from the game's own art and styles. See README.md.
// Run `npm run dev` and open /docs/upgrades/screens.html#asleep (or any other name in SCREENS).
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { GOLD, INK, sprite, type Pen } from '../../src/art/draw.ts';
import { person } from '../../src/art/people.ts';
import { art, artUrl } from '../../src/art/sprites.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { Crowd, LOT } from '../../src/scene/crowd.ts';
import { Garage } from '../../src/scene/garage.ts';
import { drawStreet, GARAGE, GROUND, lotCamera, type Frame } from '../../src/scene/street.ts';
import { arrive } from '../../src/sim/roster.ts';
import { newDept, newGame, type State } from '../../src/sim/state.ts';
import { STAFF } from './staff.ts';

// ---- New little pictures ----

const PICS: Record<string, (p: Pen) => void> = {
  moon: p => { for (let y = 2; y < 22; y++) for (let x = 2; x < 22; x++) if (Math.hypot(x - 11, y - 11.5) < 9.5 && Math.hypot(x - 15.5, y - 9) > 7.5) p.r(x, y, 1, 1, '#ffe08a'); p.r(16, 6, 2, 2, GOLD); },
  amps: p => { for (const y of [2, 12]) { p.r(4, y, 16, 10, '#4a3f5c'); p.r(5, y + 1, 14, 1, '#6a5f80'); p.e(12, y + 5.5, 4, 3.6, INK); p.e(12, y + 5.5, 2, 1.8, '#8d82a8'); p.r(17, y + 2, 1, 1, '#ff6a5a'); } },
  posters: p => { p.r(3, 3, 11, 15, '#ff8fb8'); p.r(5, 5, 7, 2, INK); p.r(5, 9, 7, 5, '#fff1d0'); p.r(10, 7, 11, 15, GOLD); p.r(12, 9, 7, 2, INK); p.r(14, 13, 3, 5, '#d63d3f'); p.r(13, 14, 5, 3, '#d63d3f'); },
  bus: p => { p.r(1, 5, 22, 13, '#a06bf0'); p.r(1, 5, 22, 2, '#cbb8ff'); for (const x of [3, 8, 13]) p.r(x, 9, 4, 4, '#bff0ff'); p.r(18, 9, 5, 5, '#bff0ff'); p.r(1, 15, 22, 1, GOLD); p.e(6, 19, 2.6, 2.6, '#3f3858'); p.e(18, 19, 2.6, 2.6, '#3f3858'); },
  snacks: p => { p.r(6, 9, 12, 12, '#fff'); for (const x of [6, 10, 14]) p.r(x, 9, 2, 12, '#e8344e'); for (const [x, y] of [[7, 7], [11, 5], [15, 7], [9, 4], [13, 8]]) p.e(x!, y!, 2.6, 2.6, '#ffe9a8'); },
  benches: p => { p.r(2, 7, 20, 3, '#d9924a'); p.r(2, 12, 20, 3, '#f2b872'); p.r(4, 15, 2, 6, '#5f5578'); p.r(18, 15, 2, 6, '#5f5578'); p.r(4, 5, 2, 10, '#5f5578'); p.r(18, 5, 2, 10, '#5f5578'); },
  lamps: p => { p.r(11, 9, 2, 13, '#5f5578'); p.r(8, 21, 8, 2, '#5f5578'); p.r(8, 2, 8, 8, '#ffe08a'); p.r(7, 1, 10, 2, '#5f5578'); p.r(10, 4, 4, 4, '#fff'); },
};
const drawn = Object.fromEntries(Object.entries(PICS).map(([id, f]) => [id, sprite(24, 24, f)]));
const pic = (id: string, size = 48, grade = 0) => `<img class="px" src="${drawn[id]?.toDataURL() ?? artUrl(id, grade)}" width="${size}" height="${size}" alt="">`;
/** The best grade with a gold star and the owner's scribble on it. */
function signed(id: string) {
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false;
  g.fillStyle = GOLD; for (const [x, y] of [[4, 8], [40, 6], [43, 30], [2, 32]]) { g.fillRect(x!, y! - 3, 2, 8); g.fillRect(x! - 3, y!, 8, 2); }
  g.drawImage(art(id, 3), 4, 4, 40, 40); g.drawImage(art('star'), 27, 27, 20, 20);
  return `<img class="px" src="${c.toDataURL()}" width="48" height="48" alt="">`;
}

const pips = (n: number, of = 5) => `<span class="pips">${Array.from({ length: of }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</span>`;
const act = (verb: string, cost: string, kind = 'gold') => `<button class="btn act ${kind}">${verb}<small><span>${cost}</span></small></button>`;
const maxed = '<button class="btn act" disabled>Maxed</button>', to = '<i class="to"></i>';
const row = (picture: string, name: string, line: string, dots: string, button: string) => `<div class="row">${picture}<div><h3>${name}</h3><small>${line}</small>${dots}</div>${button}</div>`;
const title = (t: string) => `<div class="top"><h2>${t}</h2><button class="x" aria-label="Close">x</button></div>`;
const tabs = (on: string) => `<div class="tabs three">${['Stock', 'Upgrades', 'Staff'].map(t => `<button aria-selected="${t == on}">${t}</button>`).join('')}</div>`;
const sheet = (html: string) => `<div id="shade"></div><section id="sheet" style="animation:none">${html}</section>`;
const face = (i: number, size = 90) => `<img class="px" src="${person({ ...STAFF[i]!.look, apron: DEPARTMENTS[i]!.colors.trim }).toDataURL()}" width="${size * 18 / 26}" height="${size}" alt="">`;

// ---- The street and the garage ----

const BRASS = 2;
function save(shops: number): State {
  const s = newGame(0); s.fame = 5200; s.cash = 64_200;
  s.depts = DEPARTMENTS.slice(0, shops).map(d => { const x = newDept(d.id, 9); x.shelves.forEach((sh, j) => { sh.open = true; sh.stock = 6 + j * 2; }); return x; });
  s.band = { name: 'Slightly Flat', members: ['dot', 'moe', 'gus'].map(id => ({ ...arrive(id, true), grade: 1 })), spots: 4, slots: 2, venues: 3, songs: [], show: null, writing: null, rush: null, goal: 9, stats: { shows: 9, songs: 4, gifts: 3 } };
  return s;
}

/** awake: which shops have somebody hired. Everyone else is asleep at the counter. */
function street(c: HTMLCanvasElement, s: State, cam: number | null, awake: number[], hour = 12) {
  const k = Math.max(1, Math.floor(c.width / 178)), g = c.getContext('2d')!, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), at = cam ?? lotCamera(BRASS, w), gy = h - GROUND;
  g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
  const none = () => {}, taps = { dept: none, unpack: none, serve: none, build: none, garage: none, glide: none };
  drawStreet({ g, w, h, time: 1, dt: 0, cam: at, hour, still: true, state: s, crowd: new Crowd(s.depts.length, 1, false), staff: STAFF.map(x => x.look), hits: [], crateHits: [], taps, fx: { crates: new Map(), vans: [], building: null } } as Frame);
  s.depts.forEach((_, i) => {
    if (awake.includes(i)) return;
    const x = Math.round(i * LOT - at) + 122, y = gy - 32, z = (t: string, dx: number, dy: number, size: number) => { g.font = `400 ${size}px "Jersey 10"`; g.textAlign = 'center'; g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(t, x + dx, y + dy); g.fillStyle = '#fff'; g.fillText(t, x + dx, y + dy); };
    // eyes shut
    g.fillStyle = STAFF[i]!.look.skin; g.fillRect(x + 8, y + 9, 1, 1); g.fillRect(x + 12, y + 9, 1, 1); g.fillStyle = INK; g.fillRect(x + 7, y + 10, 2, 1); g.fillRect(x + 11, y + 10, 2, 1);
    z('z', 17, 3, 11); z('Z', 23, -5, 15); z('Z', 29, -16, 20);
  });
  return { g, gy, at };
}
/** A small hut left of the garage. */
function kiosk(g: CanvasRenderingContext2D, x: number, gy: number) {
  const R = (a: number, b: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(gy + b), w, h); };
  R(4, -46, 56, 46, INK); R(5, -45, 54, 45, '#38c7c0'); for (let i = 0; i < 54; i += 9) R(5 + i, -18, 1, 18, '#2a9d97'); R(9, -40, 46, 22, INK); R(10, -39, 44, 20, '#fff1d0');
  g.drawImage(person({ skin: '#f0b083', hair: '#d8d4e8', style: 2, top: '#ff8fb8', legs: '#5b3a4a', apron: '#fff' }), 0, 0, 18, 18, x + 16, gy - 37, 18, 18); g.drawImage(drawn.snacks!, x + 36, gy - 36, 17, 17);
  R(6, -19, 52, 5, INK); R(7, -18, 50, 3, '#f2b872'); R(0, -58, 64, 15, INK); for (let i = 0; i < 62; i++) R(1 + i, -57, 1, 11 + (Math.floor(i / 8) % 2 ? 0 : 2), Math.floor(i / 8) % 2 ? '#fff' : '#ff6a5a');
  R(14, -73, 36, 14, INK); R(15, -72, 34, 12, GOLD); g.font = '400 12px "Jersey 10"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('Kiosk', x + 32, gy - 65.5);
  g.drawImage(drawn.lamps!, x - 26, gy - 46, 24, 46); g.drawImage(drawn.benches!, x - 54, gy - 24, 26, 26);
}

/** The left end of the street. */
const corner = (c: HTMLCanvasElement) => { const { g, gy, at } = street(c, save(3), GARAGE - 72, [0, 1, 2], 19); kiosk(g, GARAGE - 64 - at, gy); };

const hud = (cash: string, level: number) => `<header id="hud"><div id="cash">${pic('coin', 28)}<b>${cash}</b></div><div id="fame">${pic('fame', 28)}<div><b>Fame level ${level}</b><i class="bar"><s style="width:55%"></s></i></div></div><button id="settings">${pic('gear', 28)}</button></header>`;
const nav = (on: string) => `<nav id="tabs">${[['shop', 'Shop', 'crate'], ['band', 'Band', 'note']].map(([id, n, i]) => `<button class="${id == on ? 'on' : ''}">${pic(i!, 26)}${n}</button>`).join('')}</nav>`;

interface Screen { cash: string; level: number; tab?: string; scene: (c: HTMLCanvasElement) => void; over?: string }
const SCREENS: Record<string, Screen> = {
  asleep: { cash: '$26,340', level: 9, scene: c => street(c, save(3), null, []) },
  hire: { cash: '$26,340', level: 9, scene: c => street(c, save(3), null, []), over: sheet(title('Brass') + tabs('Staff') + `<div class="ask">${face(BRASS)}<div class="say">${STAFF[BRASS]!.line}</div></div>` + row(pic('crate'), STAFF[BRASS]!.name, 'Unpacks and restocks', '', act('Hire', '$25,000'))) },
  train: { cash: '$64,200', level: 10, scene: c => street(c, save(3), null, [0, 1, 2]), over: sheet(title('Brass') + tabs('Staff') + `<div class="ask">${face(BRASS)}<div class="say">${STAFF[BRASS]!.line}</div></div>` + row(pic('moon'), 'On their own', `2 restocks${to}3`, pips(2), act('Train', '$51,000'))) },
  shop: { cash: '$612,400', level: 14, scene: c => street(c, save(5), null, [0, 1, 2, 3, 4]), over: sheet(title('Brass') + tabs('Upgrades') + '<h3>Quality</h3>' + row(pic('trombone', 48, 2), 'Trombone', `$1,170${to}$1,560`, pips(2, 3), act('Improve', '$41,000')) + row(signed('tuba'), 'Signed by Gus', `$6,240${to}$9,360`, pips(3, 3), act('Sign', '$430,000')) + '<h3>This shop</h3>' + row(pic('van'), 'Second van', '2 deliveries at once', '', act('Buy', '$90,000')) + row(pic('shelves'), 'Deeper shelves', '+40% per order', pips(5), maxed)) },
  garage: { cash: '$146,800', level: 12, tab: 'band', scene: c => { new Garage(c, { member() {}, spot() {}, box() {}, sofa() {} }).draw(save(3)); }, over: sheet(title('The garage') + '<h3>Every show</h3>' + row(pic('bus'), 'Tour bus', `12%${to}18% shorter`, pips(2), act('Upgrade', '$82,000')) + row(pic('amps'), 'Amps', `+4${to}+6 Sound`, pips(2), act('Upgrade', '$120,000')) + row(pic('posters'), 'Posters', `+10%${to}+20% fame`, pips(1), act('Upgrade', '$32,000'))) },
  kiosk: { cash: '$71,900', level: 11, scene: corner },
  snacks: { cash: '$71,900', level: 11, scene: corner, over: sheet(title('The kiosk') + '<h3>Every shop</h3>' + row(pic('snacks'), 'Snacks', `+40%${to}+50% tip`, pips(2), act('Upgrade', '$61,000')) + row(pic('benches'), 'Benches', `Wait 70 s${to}80 s`, pips(1), act('Upgrade', '$28,000')) + row(pic('lamps'), 'Street lamps', `Away 6 h${to}8 h`, pips(1, 4), act('Upgrade', '$53,000'))) },
};

async function show() {
  const s = SCREENS[location.hash.slice(1)] ?? SCREENS.asleep!, app = document.getElementById('app')!; await document.fonts.load('400 20px "Jersey 10"'); await document.fonts.load('600 16px Nunito');
  app.innerHTML = `<main id="game" class="has-tabs">${hud(s.cash, s.level)}<div id="scene"><canvas></canvas></div><div></div>${nav(s.tab ?? 'shop')}${s.over ?? ''}</main>`;
  const c = app.querySelector('canvas')!; c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; s.scene(c); document.body.dataset.ready = '1';
}
addEventListener('hashchange', show); show();
