// Mock screens for rare finds, built from the game's own art and styles. See README.md. Digging really works.
// Run `npm run dev` and open /docs/finds/screens.html#market (or any other name in SCREENS). Add ?plain to leave out the buttons on top.
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { INK, sprite, type Pen } from '../../src/art/draw.ts';
import { person } from '../../src/art/people.ts';
import { art, artUrl, paintOf } from '../../src/art/sprites.ts';
import { MEMBERS, CAST } from '../../src/content/band.ts';
import { DEPARTMENTS, PRODUCTS } from '../../src/content/departments.ts';
import { STAR_BONUS, VENUES, type Venue } from '../../src/content/venues.ts';
import { Crowd } from '../../src/scene/crowd.ts';
import { Garage } from '../../src/scene/garage.ts';
import { drawStreet, GROUND } from '../../src/scene/street.ts';
import { arrive } from '../../src/sim/roster.ts';
import { newDept, newGame, type State } from '../../src/sim/state.ts';
import { duration, money as short } from '../../src/ui/format.ts';
import { COLLECTOR, COLLECTOR_PAYS, FINDS, FLYER_STARS, RARITY, SIZE, TABLES, TAPS, type Find, type Rarity, type Table } from './finds.ts';

const FIND = Object.fromEntries(FINDS.map(f => [f.product, f])), RARITIES = Object.keys(RARITY) as Rarity[];
const money = (n: number) => '$' + n.toLocaleString('en-US'), any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;
const shopOf = (f: Find) => DEPARTMENTS.find(d => d.products.some(p => p.id == f.product))!, playerOf = (f: Find) => CAST[DEPARTMENTS.indexOf(shopOf(f))]!;

// ---- art

const painted = new Map<string, HTMLCanvasElement>();
/** The instrument in the colors of the find, with its odd detail. */
function findArt(f: Find): HTMLCanvasElement {
  let c = painted.get(f.product); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d')!; g.drawImage(art(f.product), 0, 0);
  const rgb = (h: string) => { if (h.length == 4) h = '#' + [...h.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const from = paintOf(f.product, 0).map(rgb), to = f.paint.map(rgb), px = g.getImageData(0, 0, 24, 24);
  for (let i = 0; i < px.data.length; i += 4) { const at = from.findIndex(c => c.every((v, k) => v == px.data[i + k])); if (at >= 0 && px.data[i + 3]) to[at]!.forEach((v, k) => { px.data[i + k] = v; }); }
  g.putImageData(px, 0, 0); if (f.detail) g.drawImage(sprite(24, 24, f.detail, '#0000'), 0, 0);
  painted.set(f.product, c); return c;
}
const findUrl = (f: Find) => findArt(f).toDataURL();
const holding = (f: Find) => { const c = document.createElement('canvas'); c.width = 28; c.height = 30; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.fillStyle = '#0004'; g.fillRect(6, 27, 14, 2); g.drawImage(person(playerOf(f).look), 4, 3); g.drawImage(findArt(f), 8, 12, 17, 17); return c.toDataURL(); };

/** What lies on the tables. */
const JUNK: Record<string, (p: Pen) => void> = {
  boot: p => { p.r(7, 3, 8, 12, '#8a4b2a'); p.r(7, 3, 8, 2, '#c9803f'); p.e(14, 17, 7, 4, '#8a4b2a'); p.r(6, 20, 16, 2, '#3b2a2a'); for (const y of [7, 10, 13]) p.r(12, y, 4, 1, '#fff1d0'); },
  teapot: p => { p.e(11, 14, 7, 6.5, '#7dd3f8'); p.l(18, 14, 22, 9, 2, '#7dd3f8'); p.r(1, 11, 2, 6, '#5a9fd8'); p.r(2, 10, 3, 2, '#5a9fd8'); p.r(2, 16, 3, 2, '#5a9fd8'); p.r(6, 7, 10, 2, '#5a9fd8'); p.r(10, 4, 3, 3, '#ff8fb8'); p.e(11, 14, 2.4, 2.4, '#ff8fb8'); p.r(7, 11, 1, 4, '#fff'); },
  clock: p => { p.e(12, 13, 8.5, 8.5, '#ff6a5a'); p.e(12, 13, 6.4, 6.4, '#fff'); p.r(12, 9, 1, 5, INK); p.r(12, 13, 4, 1, INK); p.e(6, 4, 2.6, 2.2, '#ffc53d'); p.e(18, 4, 2.6, 2.2, '#ffc53d'); p.r(5, 21, 3, 2, '#5f5578'); p.r(16, 21, 3, 2, '#5f5578'); },
  toaster: p => { p.r(6, 3, 5, 7, '#e0a055'); p.r(13, 4, 5, 6, '#e0a055'); p.r(3, 9, 18, 11, '#c6cde2'); p.r(3, 9, 18, 2, '#f4f1ff'); p.r(4, 20, 16, 2, '#5f5578'); p.r(20, 12, 2, 3, INK); p.r(6, 14, 7, 1, '#8d95b0'); },
  cactus: p => { p.r(9, 3, 6, 13, '#58b75a'); p.r(4, 7, 3, 6, '#58b75a'); p.r(4, 11, 6, 2, '#58b75a'); p.r(17, 5, 3, 6, '#58b75a'); p.r(14, 9, 6, 2, '#58b75a'); p.r(10, 5, 1, 9, '#a6e06a'); p.r(6, 16, 12, 6, '#d9743a'); p.r(5, 15, 14, 2, '#f0913a'); p.r(11, 1, 3, 2, '#ff8fb8'); },
  painting: p => { p.r(2, 4, 20, 17, '#ffc53d'); p.r(4, 6, 16, 13, '#a5e2fa'); p.e(8, 18, 6, 4, '#58b75a'); p.e(16, 19, 5, 4, '#3a9455'); p.r(4, 19, 16, 2, '#ffc53d'); p.r(15, 8, 3, 3, '#fff0a0'); },
  bear: p => { p.e(12, 9, 7, 6, '#c98253'); p.e(6, 4, 2.6, 2.6, '#c98253'); p.e(18, 4, 2.6, 2.6, '#c98253'); p.e(12, 18, 6, 5, '#c98253'); p.e(12, 11, 3, 2.4, '#ffe2a8'); p.r(9, 7, 1, 2, INK); p.r(14, 7, 2, 2, '#fff'); p.r(11, 10, 2, 1, INK); p.e(12, 19, 3, 3, '#ffe2a8'); },
  book: p => { p.r(4, 3, 15, 18, '#a06bf0'); p.r(4, 3, 3, 18, '#7a3fd0'); p.r(6, 19, 13, 2, '#fff'); p.r(9, 7, 7, 2, '#ffc53d'); p.r(10, 11, 5, 1, '#dcc6ff'); },
  shoebox: p => { p.r(3, 10, 18, 12, '#d9924a'); p.r(2, 7, 20, 4, '#f2b872'); p.r(6, 14, 7, 4, '#fff'); p.r(7, 15, 5, 1, '#e8344e'); p.l(15, 6, 19, 3, 2, '#c98253'); p.r(7, 4, 5, 3, '#7dd3f8'); },
  clearance: p => { p.r(2, 12, 10, 10, '#d9924a'); p.r(2, 12, 10, 2, '#f2b872'); p.r(12, 9, 10, 13, '#b8743a'); p.r(12, 9, 10, 2, '#d9924a'); p.r(4, 4, 8, 8, '#d9924a'); p.r(4, 4, 8, 2, '#f2b872'); p.r(15, 3, 1, 6, '#5f5578'); p.r(13, 2, 5, 3, '#ffe08a'); p.r(6, 16, 3, 2, '#fff'); p.r(15, 14, 4, 3, '#fff'); },
  estate: p => { p.r(11, 1, 2, 5, '#8d88a5'); p.r(4, 10, 16, 2, '#ffc53d'); p.r(11, 5, 2, 10, '#ffc53d'); for (const x of [3, 11, 19]) { p.r(x, 7, 2, 3, '#fff'); p.r(x, 5, 2, 2, '#ffe08a'); } for (const [x, y] of [[4, 13], [8, 14], [15, 14], [19, 13]] as const) p.r(x, y, 1, 3, '#bff0ff'); p.e(12, 17, 3, 3, '#bff0ff'); p.r(11, 20, 2, 2, '#fff'); },
  flyer: p => { p.r(4, 2, 16, 20, '#ffe08a'); p.r(4, 2, 16, 5, '#a06bf0'); p.r(6, 4, 12, 1, '#fff'); p.r(6, 15, 8, 1, '#8a5230'); p.r(6, 18, 11, 1, '#8a5230'); p.r(8, 9, 8, 4, '#38c7c0'); p.r(10, 9, 2, 4, '#fff1d0'); p.r(14, 9, 2, 4, '#fff1d0'); p.r(17, 19, 3, 3, '#e0b050'); },
  hand: p => { p.r(9, 2, 3, 11, '#ffd3ae'); p.r(12, 8, 3, 6, '#ffd3ae'); p.r(15, 9, 3, 6, '#ffd3ae'); p.r(6, 11, 12, 8, '#ffd3ae'); p.r(4, 10, 3, 5, '#ffd3ae'); p.r(8, 19, 9, 3, '#3aa7f0'); },
  glass: p => { p.e(10, 10, 7.5, 7.5, '#8a4b2a'); p.e(10, 10, 5.6, 5.6, '#bff0ff'); p.r(7, 7, 2, 3, '#fff'); p.l(16, 16, 21, 21, 3, '#8a4b2a'); },
  shopBook: p => { p.r(2, 5, 9, 15, '#fff1d0'); p.r(13, 5, 9, 15, '#fff1d0'); p.r(1, 4, 1, 17, '#d63d3f'); p.r(22, 4, 1, 17, '#d63d3f'); p.r(1, 20, 22, 2, '#d63d3f'); p.r(11, 4, 2, 17, '#e0c48c'); for (const y of [8, 11, 14]) { p.r(4, y, 5, 1, '#8d88a5'); p.r(15, y, 5, 1, '#8d88a5'); } },
};
const own = new Map<string, HTMLCanvasElement>();
const junk = (id: string) => { let c = own.get(id); if (!c) own.set(id, c = sprite(24, 24, JUNK[id]!)); return c; };
/** With things the game already has. */
const HEAP = ['boot', 'teapot', 'clock', 'toaster', 'cactus', 'painting', 'bear', 'book', 'sock', 'sandwich', 'snail', 'teeth', 'sausage'];
const thing = (id: string) => id in JUNK ? junk(id).toDataURL() : artUrl(id);

/** The bare table under what was lifted. near: 1 beside the treasure, where it was polished, to 3 far away, under dust and cobwebs. */
const boards = new Map<number, string>();
function board(near: number): string {
  let u = boards.get(near); if (u) return u;
  const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d')!, R = (x: number, y: number, w: number, h: number, k: string) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  let seed = 5; const at = (n: number) => (seed = seed * 16807 % 2147483647) % n;
  R(0, 0, 24, 24, '#a8683a'); for (const y of [7, 15, 23]) R(0, y, 24, 1, '#7a4022'); R(5, 3, 6, 1, '#8a5230'); R(13, 11, 7, 1, '#8a5230'); R(3, 19, 8, 1, '#8a5230');
  if (near == 1) for (const [x, y, s] of [[6, 5, 2], [16, 13, 3], [8, 17, 1]] as const) { R(x - s, y, s * 2 + 1, 1, '#fff6b0'); R(x, y - s, 1, s * 2 + 1, '#fff6b0'); }
  if (near == 2) for (let i = 0; i < 60; i++) R(at(23), at(24), 1 + at(2), 1, i % 3 ? '#cfc8dd' : '#b9b2c9');
  if (near == 3) { R(0, 0, 24, 24, '#b9b2c9'); for (let i = 0; i < 40; i++) R(at(23), at(24), 2, 1, i % 2 ? '#d6d0e2' : '#a39bb8'); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { g.fillRect(i, 0, 1, 1); g.fillRect(0, i, 1, 1); g.fillRect(i, i, 1, 1); } for (const r of [4, 8, 11]) for (let i = 0; i <= r; i++) g.fillRect(i, r - i, 1, 1); }
  boards.set(near, u = c.toDataURL()); return u;
}

// ---- pieces

const img = (src: string, size: number, cls = '', alt = '') => `<img class="px ${cls}" src="${src}" width="${size}" height="${size}" alt="${alt}">`;
const pic = (id: string, size = 48, cls = '') => img(artUrl(id), size, cls);
const CLOCK = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd"/></svg>';
const title = (t: string) => `<div class="top"><h2>${t}</h2><button class="x" aria-label="Close">x</button></div>`;
const sheet = (html: string) => `<div id="shade"></div><section id="sheet" style="animation:none">${html}</section>`;
const tag = (r: Rarity) => `<span class="rarity" style="--of:${RARITY[r].color}">${RARITY[r].name}</span>`;

/** Finds the player has, and where each one is. null: nowhere, so the Collector may come for it. */
type Place = 'band' | 'window' | 'sold' | null;
const OWNED: Record<string, Place> = { ukulele: 'band', acoustic: null, electric: 'window', tambourine: 'window', drums: null, trumpet: 'sold', tuba: 'band', trombone: 'window', clarinet: 'window', sax: null, melodica: 'window', grand: 'band', drummachine: 'window', harmonica: 'sold' };

const odds = (t: Table) => { const all = RARITIES.filter(r => t.found[r]); return `<span class="odds">${all.map(r => `<i style="--of:${RARITY[r].color};flex:${t.found[r]}"></i>`).join('')}</span><div class="holds">${all.map(r => `<span style="color:${RARITY[r].color}">${RARITY[r].name}</span>`).join(', ')}</div>`; };
/** The table that is in town. A newer flyer brings another one in its place. */
let town = TABLES[2]!;
const market = () => sheet(title('Flea market') + `<div class="ladder"><div class="row stall">${img(thing(town.id), 48)}<div><h3>${town.name}</h3>${odds(town)}</div><button class="btn act gold" data-dig="${town.id}">Dig<small>${money(town.price)}</small></button></div></div>`);

/** Where to play, and which flyer it brings. */
const STARS: Record<string, number> = { coffee: 5, bar: 5, club: 5, hall: 5, fair: 5, concert: 4 }, brings = (v: Venue) => TABLES.find(t => t.venues.includes(v.id));
const pay = (v: Venue, n: number) => ({ cash: v.cash * (1 + STAR_BONUS * (n - 1)), fame: v.fame * (1 + STAR_BONUS * (n - 1)) }), stars = (n: number, size: number) => `<span class="stars">${Array.from({ length: 5 }, (_, i) => pic('star', size, i < n ? '' : 'locked')).join('')}</span>`;
const timed = (n: number) => `<span class="time">${pic('fame', 16)}${n.toLocaleString('en-US')}</span>`;
let went = VENUES[7]!, got = 4;
const shows = () => sheet(title('Play a show') + `<div class="ladder">${VENUES.slice(3).map(v => { const n = STARS[v.id]!, t = brings(v)!, p = pay(v, n);
  return `<div class="row venue"><span class="flyer">${pic(v.id)}${img(thing(t.id), 28, n < FLYER_STARS ? 'locked' : '')}</span><div><h3>${v.name}</h3><span class="rating">${stars(n, 20)}</span><small class="earns">${short(p.cash)}${timed(p.fame)}</small></div><button class="btn act hot" data-play="${v.id}">Go<small><span class="time">${CLOCK}${duration(v.time)}</span></small></button></div>`; }).join('')}</div>`);
const review = () => { const p = pay(went, got), [line, who] = went.reviews[got - 1]!, t = brings(went)!; return sheet(`<h2>The band is back!</h2><div class="center">${stars(got, 44)}</div><div class="say">"${line}"<br><small>${who}</small></div><div class="gain"><div class="pay">+${short(p.cash)}</div><div class="pay"><em class="time">+${timed(p.fame)}</em></div></div>
  ${got >= FLYER_STARS ? `<div class="row fresh"><span class="flyer">${img(thing('flyer'), 48)}${img(thing(t.id), 26)}</span><div><h3>Flea market</h3><small>${t.name}</small></div><b>In town!</b></div>` : ''}<button class="btn wide" data-go="${got >= FLYER_STARS ? 'street' : 'empty'}">Unload the van</button>`); };

/** The two places for a find, with what each one gives. */
function homes(f: Find, at: Place) {
  const r = RARITY[f.rarity], m = playerOf(f), d = shopOf(f), skill = 5, before = skill + 3 + (m.plays == f.product ? 1 : 0), after = skill + r.sound + (m.plays == f.product ? 1 : 0);
  const there = FINDS.find(o => o != f && shopOf(o) == d && OWNED[o.product] == 'window'), sales = at != 'window' && there ? `+${RARITY[there.rarity].window}%<i class="to"></i>` : '';
  return `<div class="homes"><button class="pick${at == 'band' ? ' now' : ''}"><img class="px" src="${holding(f)}" width="56" height="60" alt=""><b>${m.name}</b><small>Sound ${at == 'band' ? after : `${before}<i class="to"></i>${after}`}</small></button>
    <button class="pick${at == 'window' ? ' now' : ''}"><span class="glass" style="--wall:${d.colors.wall}">${img(findUrl(f), 48)}</span><b>${d.name} window</b><small>Sales ${sales}+${r.window}%</small></button></div>`;
}
const detail = (f: Find, at: Place, fresh = false, lucky = true) => (fresh ? `<h2>${lucky ? 'Found it!' : 'Something, anyway'}</h2>` : title(PRODUCTS[f.product]!.name)) + `<div class="prize ${f.rarity}">${img(findUrl(f), fresh ? 120 : 96)}<h3>${f.name}</h3>${tag(f.rarity)}</div><div class="say small">${f.line}</div>${homes(f, at)}` + (fresh ? `<button class="btn wide" data-go="book">Into the Book</button>` : '');

const book = () => `<section class="book"><div class="top"><h2>The Book</h2><span>${Object.keys(OWNED).length} / ${FINDS.length}</span></div><div class="case">${DEPARTMENTS.map(d => `<div class="shelf" style="--trim:${d.colors.trim}"><h3>${d.name}</h3><div>${d.products.map(p => {
  const f = FIND[p.id]!, seen = p.id in OWNED, at = OWNED[p.id];
  if (!seen) return `<button aria-label="Not found yet">${pic(p.id, 48, 'locked')}<u style="--of:#0000"></u></button>`;
  const where = at == 'band' ? `<span class="at"><img class="px" src="${face(playerOf(f).look)}" width="22" height="22" alt=""></span>` : at == 'window' ? `<span class="at" style="background:${d.colors.wall}">${pic('window', 18)}</span>` : at == 'sold' ? `<span class="at">${pic('coin', 18)}</span>` : '';
  return `<button class="${at == 'sold' ? 'sold' : ''}" data-find="${p.id}">${img(findUrl(f), 48)}<u style="--of:${RARITY[f.rarity].color}"></u>${where}</button>`;
}).join('')}</div></div>`).join('')}</div></section>`;
const face = (look: Parameters<typeof person>[0]) => { const c = document.createElement('canvas'); c.width = c.height = 11; c.getContext('2d')!.drawImage(person(look), -4, -4); return c.toDataURL(); };

/** Gus, choosing what to play: what his shop sells, and the finds that are his. */
function member() {
  const m = MEMBERS.gus!, held = FIND.tuba!, pips = (n: number, of: number) => `<span class="pips">${Array.from({ length: of }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</span>`;
  const pick = (src: string, n: number, cls = '', of = '') => `<button class="pick ${cls}" style="--of:${of}">${img(src, 48)}<b>Sound ${n}</b></button>`;
  return title(m.name) + `<div class="ask"><img class="px" src="${holding(held)}" width="90" height="96" alt=""><div class="stats"><div><b>Skill</b>${pips(5, 5)}</div><div><b>Charm</b>${pips(3, 3)}</div></div></div><div class="say small">${m.line} <b>${m.quirkText}.</b></div>
    <div class="picks four">${pick(findUrl(held), 12, 'now')}${pick(findUrl(FIND.trombone!), 10, 'rare', RARITY.rare.color)}${pick(artUrl('tuba', 4), 10)}${pick(artUrl('trombone', 3), 8)}${pick(artUrl('trumpet', 3), 8)}</div><button class="btn alt wide">Rest on the sofa</button>`;
}
const collector = (done = false) => { const f = FIND.sax!, pay = money(RARITY[f.rarity].price * COLLECTOR_PAYS); return sheet(title(COLLECTOR.name) + `<div class="ask"><img class="px" src="${person(COLLECTOR.look).toDataURL()}" width="72" height="104" alt=""><div class="say">${done ? COLLECTOR.thanks[0] : COLLECTOR.lines[0]}</div></div>` + (done ? `<div class="ask end"><div class="pay">+${pay}</div><button class="btn" data-go="book">Lovely</button></div>`
  : `<div class="row" style="grid-template-columns:auto 1fr">${img(findUrl(f), 48)}<div><h3>${f.name}</h3>${tag(f.rarity)}</div></div><button class="btn gold wide" data-go="sold">Sell it<small>${pay}</small></button><button class="btn alt wide" data-go="window">Keep it</button>`)); };

// ---- digging

let dig = { table: TABLES[0]!, at: 0, heap: [] as string[], open: new Set<number>(), last: -1, over: false, prize: FINDS[0]! };
const near = (i: number) => Math.max(1, Math.min(3, Math.max(Math.abs(i % SIZE - dig.at % SIZE), Math.abs(Math.floor(i / SIZE) - Math.floor(dig.at / SIZE)))));
function startDig(id: string, at = Math.floor(Math.random() * SIZE * SIZE)) {
  let before = ''; const heap = Array.from({ length: SIZE * SIZE }, () => before = any(HEAP.filter(h => h != before)));
  dig = { table: TABLES.find(t => t.id == id)!, at, heap, open: new Set(), last: -1, over: false, prize: FINDS[0]! };
}
function draw(lucky: boolean) { const odds = lucky ? dig.table.found : dig.table.grabbed; let n = Math.random() * 100; const r = RARITIES.find(r => (n -= odds[r]) < 0) ?? 'common'; dig.prize = any(FINDS.filter(f => f.rarity == r)); }
const digging = () => sheet(`<div class="top"><h2>${dig.table.name}</h2><span class="taps" role="img" aria-label="${TAPS - dig.open.size} taps left">${Array.from({ length: TAPS }, (_, i) => img(thing('hand'), 24, i >= TAPS - dig.open.size ? 'used' : '')).join('')}</span></div>
  <div class="junk">${dig.heap.map((id, i) => { const open = dig.open.has(i), hit = open && i == dig.at; return `<button data-cell="${i}" class="${hit ? 'hit' : ''}" ${open ? 'disabled ' : ''}style="${open ? `background-image:url(${board(near(i))})` : ''}" aria-label="${open ? ['', 'Polished', 'A little dusty', 'Very dusty'][near(i)] : 'Lift'}">${hit ? img(findUrl(dig.prize), 48) : open ? '' : img(thing(id), 48)}${i == dig.last && !hit ? img(thing(id), 48, 'lift') : ''}</button>`; }).join('')}</div><button class="btn alt wide" data-grab>Grab something</button>`);
function lift(i: number) {
  if (dig.over || dig.open.has(i)) return; dig.open.add(i); dig.last = i; const hit = i == dig.at;
  if (hit || dig.open.size == TAPS) { dig.over = true; draw(hit); setTimeout(() => { if (name() == 'dig') { lucky = hit; location.hash = 'found'; } }, hit ? 1000 : 700); }
  show();
}
let lucky = true;

// ---- the street

function state(): State {
  const s = newGame(0); s.fame = 2_000_000; s.depts = DEPARTMENTS.map(d => { const x = newDept(d.id, 9); x.staff = 3; x.shelves.forEach((sh, j) => { sh.open = true; sh.stock = 40; sh.grade = 3 - j % 2; }); return x; }); s.kiosk = { snacks: 4, benches: 3, lamps: 2 };
  s.band = { name: 'Slightly Flat', members: CAST.map(m => arrive(m.id, ['dot', 'gus', 'cosima', 'vee'].includes(m.id))), spots: 4, slots: 3, venues: 6, songs: [], genres: [], show: null, writing: null, gear: { bus: 2, amps: 4, posters: 2 }, rush: null, goal: 9, stats: { shows: 30, songs: 12, gifts: 9 } };
  return s;
}
const STALL = -330;
function street(c: HTMLCanvasElement, where: 'market' | 'shop' | 'empty', visitor = false) {
  const k = Math.max(1, Math.floor(c.width / 178)), g = c.getContext('2d')!, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), gy = h - GROUND, cam = where != 'shop' ? STALL - 22 : (160 - w) / 2 + 170 * 2; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
  const R = (x: number, y: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); }, T = (t: string, x: number, y: number, size: number, color: string) => { g.font = `400 ${size}px "Jersey 10"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(t, x, y); };
  drawStreet({ g, w, h, time: 1, dt: 0, cam, hour: 12, still: true, state: state(), crowd: new Crowd(false, 8, 9), hits: [], crateHits: [], taps: {} as never, fx: { crates: new Map(), shelving: new Map(), vans: [], building: null } });
  if (where == 'market') {
    const x = Math.round(STALL - cam), at = (id: string, dx: number, dy: number, s = 16) => g.drawImage(id in JUNK ? junk(id) : art(id), x + dx, gy - dy, s, s);
    // poles and a patched cloth
    for (const p of [2, 91]) R(x + p, gy - 62, 3, 62, INK); g.drawImage(person({ skin: '#8f5636', hair: '#d8d4e8', style: 1, top: '#ff8fb8', legs: '#5b3a4a' }), x + 39, gy - 45);
    R(x - 4, gy - 72, 104, 17, INK); for (let i = 0; i < 102; i++) { const c = ['#38c7c0', '#fff1d0'][Math.floor(i / 9) % 2]!; R(x - 3 + i, gy - 71, 1, Math.floor(i / 9) % 2 ? 13 : 15, c); } R(x + 12, gy - 68, 8, 7, '#ff8fb8'); R(x + 71, gy - 66, 7, 6, '#ffc53d');
    R(x + 20, gy - 88, 56, 15, INK); R(x + 21, gy - 87, 54, 13, '#a06bf0'); T('Flea market', x + 48, gy - 80, 13, '#fff');
    // the table, with a cloth, and more under it
    R(x + 2, gy - 22, 92, 22, INK); R(x + 3, gy - 21, 90, 5, '#f2b872'); R(x + 3, gy - 16, 90, 16, '#d63d3f'); for (let i = 0; i < 90; i += 10) R(x + 3 + i, gy - 16, 5, 16, '#b8302f');
    at('teapot', 4, 36); at('clock', 20, 36); at('bear', 60, 37); at('cactus', 76, 37); at('painting', -14, 18, 20); at('shoebox', 92, 17, 20); at('boot', 104, 32);
    R(x + 86, gy - 114, 28, 26, INK); R(x + 87, gy - 113, 26, 24, '#fff'); R(x + 98, gy - 88, 4, 4, INK); R(x + 99, gy - 89, 2, 3, '#fff'); g.drawImage(junk(town.id), x + 88, gy - 113);
  } else if (where == 'empty') {
    // nothing but a notice board, with what is left of old flyers
    const x = Math.round(STALL - cam) + 28; for (const p of [2, 39]) R(x + p, gy - 40, 3, 40, INK); R(x - 1, gy - 43, 46, 29, INK); R(x, gy - 42, 44, 27, '#c98253'); R(x, gy - 42, 44, 2, '#e0a055');
    for (const [dx, dy, w, h, c] of [[4, 36, 9, 12, '#ffe08a'], [16, 37, 8, 7, '#ffd0dc'], [30, 35, 10, 5, '#a5e2fa'], [18, 26, 9, 7, '#fff1d0'], [32, 26, 8, 8, '#ffe08a']] as const) { R(x + dx, gy - dy, w, h, c); R(x + dx + w - 2, gy - dy + h - 2, 2, 2, '#c98253'); R(x + dx + (w >> 1), gy - dy, 1, 1, '#d63d3f'); }
  } else {
    // a find has its own glass case in the shop window, over the shelves
    const x = Math.round(340 - cam) + 53, f = FIND.trombone!; R(x + 12, gy - 51, 28, 27, INK); R(x + 13, gy - 50, 26, 25, '#ffc53d'); R(x + 15, gy - 48, 22, 21, '#fff6df'); g.drawImage(findArt(f), x + 14, gy - 50);
    if (visitor) { const at = x - 39; g.drawImage(person(COLLECTOR.look), at - 9, gy - 16); R(at - 11, gy - 37, 22, 20, INK); R(at - 10, gy - 36, 20, 18, '#fff3b8'); R(at - 2, gy - 18, 4, 3, INK); g.drawImage(art('star'), at - 8, gy - 35, 16, 16); }
  }
}

// ---- the screens

interface Screen { label: string; tab?: 'shop' | 'band' | 'book'; cash?: string; goal?: string; street?: 'market' | 'shop' | 'empty'; visitor?: boolean; over?: () => string }
const SCREENS: Record<string, Screen> = {
  empty: { label: 'Not in town', street: 'empty', goal: 'Find something at the flea market' },
  shows: { label: 'Shows', tab: 'band', over: shows },
  review: { label: 'Flyer', tab: 'band', over: review },
  street: { label: 'In town', street: 'market', goal: 'Find something at the flea market' },
  market: { label: 'The table', street: 'market', over: () => market() },
  dig: { label: 'Dig', street: 'market', over: digging },
  found: { label: 'Found', street: 'market', over: () => sheet(detail(dig.prize, null, true, lucky)) },
  book: { label: 'The Book', tab: 'book' },
  find: { label: 'A find', tab: 'book', over: () => sheet(detail(FIND[shown]!, OWNED[shown] ?? null)) },
  window: { label: 'In a window', street: 'shop', visitor: true },
  member: { label: 'Gus', tab: 'band', over: () => sheet(member()) },
  collector: { label: 'Collector', street: 'shop', over: () => collector() },
  sold: { label: 'Sold', street: 'shop', cash: '$32,900,000', over: () => collector(true) },
  all: { label: 'All 24' },
};
let shown = 'tuba';
const name = () => location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'empty', TOUR = !location.search.includes('plain');

function show() {
  const id = name(), s = SCREENS[id]!, app = document.getElementById('app')!, tab = s.tab ?? 'shop'; app.className = id == 'all' ? 'all' : '';
  if (TOUR) { document.body.className = 'tour'; let bar = document.getElementById('tour'); if (!bar) { bar = document.createElement('nav'); bar.id = 'tour'; document.body.prepend(bar); } bar.innerHTML = Object.entries(SCREENS).map(([k, x]) => `<a href="#${k}" class="${k == id ? 'on' : ''}">${x.label}</a>`).join(''); const on = bar.querySelector<HTMLElement>('.on')!; bar.scrollLeft = on.offsetLeft - innerWidth / 2 + on.offsetWidth / 2; }
  if (id == 'all') { app.innerHTML = `<div class="every">${FINDS.map(f => `<div class="row">${img(findUrl(f), 72)}<div>${tag(f.rarity)}<h3>${f.name}</h3><p>${f.line}</p></div></div>`).join('')}</div>`; document.body.dataset.ready = '1'; return; }
  const goal = s.goal ?? 'Find all 24 things for the Book';
  app.innerHTML = `<main id="game" class="has-tabs${tab == 'shop' ? '' : ' on-' + tab}"><header id="hud"><div id="cash">${pic('coin', 28)}<b>${s.cash ?? '$31,400,000'}</b></div><div id="fame">${pic('fame', 28)}<div><b>Fame level 25</b><i class="bar"><s style="width:55%"></s></i></div></div><button id="settings">${pic('gear', 28)}</button></header>
    ${tab == 'book' ? book() : '<div id="scene"><canvas></canvas></div>'}${tab == 'band' ? '<section class="band"><div class="top"><h2>Slightly Flat</h2><span class="tag">Sound 148</span></div><div style="height:200px"></div></section>' : ''}<button id="goal">${pic('star', 28)}<b>${goal}</b><span>${goal.includes('24') ? `${Object.keys(OWNED).length} of 24` : '$100,000'}</span></button>
    <nav id="tabs">${([['shop', 'Shop', artUrl('crate')], ['band', 'Band', artUrl('note')], ['book', 'Book', thing('shopBook')]] as const).map(([k, n, i]) => `<button class="${k == tab ? 'on' : ''}" data-go="${k == 'book' ? 'book' : k == 'shop' ? 'empty' : 'shows'}">${img(i, 26)}${n}</button>`).join('')}</nav>${s.over?.() ?? ''}</main>`;
  const c = app.querySelector<HTMLCanvasElement>('#scene canvas'); if (c) { const k = Math.min(devicePixelRatio || 1, 3); c.width = c.clientWidth * k; c.height = c.clientHeight * k; tab == 'band' ? new Garage(c, { member() {}, spot() {}, box() {}, sofa() {}, gear() {} }).draw(state()) : street(c, s.street ?? 'market', s.visitor); }
  document.body.dataset.ready = '1';
}
addEventListener('click', e => {
  const t = (e.target as Element).closest<HTMLElement>('[data-dig],[data-cell],[data-grab],[data-go],[data-play],[data-find],#shade,.x,#scene'); if (!t) return;
  if (t.dataset.dig) { startDig(t.dataset.dig); location.hash = 'dig'; } else if (t.dataset.cell) lift(+t.dataset.cell);
  else if ('grab' in t.dataset) { draw(false); lucky = false; location.hash = 'found'; } else if (t.dataset.go) location.hash = t.dataset.go; else if (t.dataset.find) { shown = t.dataset.find; location.hash = 'find'; }
  else if (t.dataset.play) { went = VENUES.find(v => v.id == t.dataset.play)!; got = STARS[went.id]!; if (got >= FLYER_STARS) town = brings(went)!; location.hash = 'review'; }
  else if (t.id == 'scene') location.hash = { window: 'collector', empty: 'shows', street: 'market' }[name()] ?? name(); else location.hash = SCREENS[name()]!.tab == 'book' ? 'book' : { collector: 'window', shows: 'empty', member: 'empty', review: 'street' }[name()] ?? 'street';
});
addEventListener('hashchange', () => { if (name() == 'dig' && dig.over) startDig(town.id); show(); }); addEventListener('resize', show);
// a dig half way, and a good one, for the pictures
startDig('estate', 13); if (!TOUR) for (const i of [20, 6, 17]) dig.open.add(i); dig.prize = FIND.bongos!;
await document.fonts.load('400 20px "Jersey 10"'); await document.fonts.load('600 16px Nunito'); await document.fonts.load('800 16px Nunito'); show();
