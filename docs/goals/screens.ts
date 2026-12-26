// Mock screens for the goals page, built from the game's own art and styles. See README.md.
// Run `npm run dev` and open /docs/goals/screens.html#board (or any other name in SCREENS). Add ?plain to leave out the buttons on top.
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { INK, sprite } from '../../src/art/draw.ts';
import { person, type Look } from '../../src/art/people.ts';
import { art, artUrl } from '../../src/art/sprites.ts';
import { CAST } from '../../src/content/band.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { FIND, FINDS, FOUND, RARITIES, RARITY } from '../../src/content/finds.ts';
import { Crowd } from '../../src/scene/crowd.ts';
import { drawStreet, GROUND } from '../../src/scene/street.ts';
import { arrive } from '../../src/sim/roster.ts';
import { newDept, newGame, type State } from '../../src/sim/state.ts';
import { duration } from '../../src/ui/format.ts';
import { EVENTS, PAYS, REFILL_HOURS, REQUEST_PAYS, SIDE, type Ask } from './goals.ts';

const SHOPS = 7, FAME = 11750, money = (n: number) => '$' + n.toLocaleString('en-US');

// ---- art

/** A piece of paper on a pin. */
const paper = sprite(24, 24, p => { p.r(4, 4, 16, 18, '#fffaf0'); p.r(4, 19, 16, 3, '#e0d2b4'); p.r(7, 10, 10, 2, '#8d88a5'); p.r(7, 14, 7, 2, '#8d88a5'); p.e(12, 5, 3, 3, '#ff6a5a'); p.r(11, 3, 1, 1, '#fff'); });

// ---- pieces

const img = (src: string, size: number, cls = '', alt = '') => `<img class="px ${cls}" src="${src}" width="${size}" height="${size}" alt="${alt}">`;
const pic = (id: string, size = 48, cls = '') => img(artUrl(id), size, cls);
const CLOCK = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd"/></svg>';
const STAR = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M4 0h1v2h1v1h3v1H8v1H7v2h1v2H7V8H6V7H3v1H2v1H1V7h1V5H1V4H0V3h3V2h1z" fill="currentColor"/></svg>';
const face = (look: Look, size = 4) => `<img class="px" src="${person(look).toDataURL()}" width="${18 * size}" height="${26 * size}" alt="">`;
const title = (t: string) => `<div class="top"><h2>${t}</h2><button class="x" aria-label="Close">x</button></div>`;
const sheet = (html: string, cls = '') => `<div id="shade"></div><section id="sheet" class="${cls}" style="animation:none">${html}</section>`;
const pays = (request: boolean) => ({ cash: PAYS[SHOPS]! * (request ? REQUEST_PAYS : 1), fame: FAME * (request ? REQUEST_PAYS : 1) });
const earns = (request: boolean) => { const p = pays(request); return `<span class="earns">${money(p.cash)}<span class="time">${STAR}${p.fame.toLocaleString('en-US')}</span></span>`; };

// ---- what is on the board

interface Pin { ask: Ask; have: number; request?: boolean; done?: boolean }
let next = 3, soon = 0;
/** A number is the hours until something new hangs there. */
const pins: (Pin | number)[] = [{ ask: SIDE[0]!, have: 12 }, { ask: SIDE[1]!, have: 0 }, { ask: SIDE[2]!, have: 0 }];
let request: Pin | null = null, looking: Pin = pins[1] as Pin, cash = 612400;

const GUIDES = [['crate', 'Start selling bagpipes', money(400000)], ['note', 'Get 4 stars at the county fair', money(500000)], ['album', 'Find 12 things for the Book', '5 of 12']] as const;
const note = (p: Pin | number, i: number) => typeof p == 'number' ? `<button class="wait" data-soon="${i}">${CLOCK}${duration(p * 3600)}</button>` : `<${p.done ? 'div' : 'button'} class="note${p.request ? ' request' : ''}${p.done ? ' ready' : ''}" data-pin="${i}">${pic(p.ask.pic)}<div><h3>${p.ask.text}</h3>${p.ask.need && !p.done ? `<div class="meter"><span><i style="width:${p.have / p.ask.need * 100}%"></i></span><b>${p.have} of ${p.ask.need}</b></div>` : ''}${earns(!!p.request)}</div>${p.done ? `<button class="btn act gold" data-claim="${i}">Claim</button></div>` : '<span class="go">&gt;</span></button>'}`;
const all = () => [...(request ? [request] : []), ...pins];
/** Without a find yet, the Book has no goal of its own and nothing to switch to. */
const hanging = (early = false) => `<div class="guides">${GUIDES.slice(0, early ? 2 : 3).map(([icon, text, right]) => `<button class="guide">${pic(icon, 26)}<b>${text}</b><span>${right}</span></button>`).join('')}</div>${all().map((p, i) => note(p, i)).join('')}`;
const ready = () => all().some(p => typeof p != 'number' && p.done);
/** The pages of the Book. More can join them later. */
const switcher = (on: 'goals' | 'finds') => `<div class="tabs pages" role="tablist">${([['goals', 'Goals', 'board'], ['finds', 'Collection', 'finds']] as const).map(([k, n, to]) => `<button role="tab" aria-selected="${k == on}" data-to="${to}">${n}${k == 'goals' && k != on && ready() ? '<i></i>' : ''}</button>`).join('')}</div>`;
const board = (early: boolean) => `<div id="scene"><section class="board">${early ? '<div class="top"><h2>Goals</h2></div>' : switcher('goals')}${hanging(early)}</section></div>`;
const OWNED = ['tambourine', 'recorder', 'melodica', 'violin', 'trombone'];
const collection = () => `<div id="scene"><section class="book">${switcher('finds')}${RARITIES.map(r => { const of = FINDS.filter(f => f.rarity == r);
  return `<div class="shelf" style="--of:${RARITY[r].color}"><div class="top"><h3>${RARITY[r].name}</h3><span>${of.filter(f => OWNED.includes(f.product)).length} / ${of.length}</span></div><div>${of.map(f => OWNED.includes(f.product) ? `<button data-find="${f.product}">${img(artUrl(f.product, FOUND), 48)}</button>` : `<button aria-label="Not found yet">${pic(f.product, 48, 'locked')}</button>`).join('')}</div></div>`; }).join('')}</section></div>`;
let shown = 'trombone';
const find = () => { const f = FIND[shown]!; return sheet(title('In the Book') + `<div class="prize ${f.rarity}">${img(artUrl(f.product, FOUND), 96)}<h3>${f.name}</h3><span class="rarity" style="--of:${RARITY[f.rarity].color}">${RARITY[f.rarity].name}</span></div><div class="say small">${f.line}</div>`); };
const detail = (p: Pin, fresh = false) => sheet(title(p.ask.who) + `<div class="ask">${face(p.ask.look)}<div class="say">${p.ask.line}</div></div><div class="row" style="grid-template-columns:auto 1fr">${pic(p.ask.pic)}<div><h3>${p.ask.text}</h3>${p.ask.need && !fresh ? `<div class="meter"><span><i style="width:${p.have / p.ask.need * 100}%"></i></span><b>${p.have} of ${p.ask.need}</b></div>` : ''}${earns(!!p.request)}</div></div>
  ${p.ask.takes ? `<div class="need">${p.ask.takes.map(id => `<span>${pic(id)}</span>`).join('')}</div>` : ''}<div class="two"><button class="btn alt" data-no>No thanks</button><button class="btn" data-${fresh ? 'yes' : 'go'}>${fresh ? 'Pin it up' : p.ask.of == 'band' ? 'To the band' : 'To the shop'}</button></div>`);

// ---- the street

function state(): State {
  const s = newGame(0); s.fame = 700_000; s.depts = DEPARTMENTS.slice(0, SHOPS).map(d => { const x = newDept(d.id, 9); x.staff = 3; x.shelves.forEach((sh, j) => { sh.open = d.id != 'folk' || j < 2; sh.stock = 40; sh.grade = 3 - j % 2; }); return x; }); s.kiosk = { snacks: 4, benches: 3, lamps: 2 };
  s.band = { name: 'Slightly Flat', members: CAST.slice(0, SHOPS).map(m => arrive(m.id, ['dot', 'gus', 'cosima', 'vee'].includes(m.id))), spots: 4, slots: 3, venues: 7, songs: [], genres: [], show: null, writing: null, gear: { bus: 2, amps: 4, posters: 2 }, rush: null, goal: 14, stats: { shows: 30, songs: 12, gifts: 9 } };
  return s;
}
function street(c: HTMLCanvasElement, who: Look | null) {
  const k = Math.max(1, Math.floor(c.width / 178)), g = c.getContext('2d')!, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), gy = h - GROUND, cam = (160 - w) / 2 + 170 * 2; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
  const R = (x: number, y: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };
  drawStreet({ g, w, h, time: 1, dt: 0, cam, hour: 12, still: true, state: state(), crowd: new Crowd(false, SHOPS, 9), hits: [], crateHits: [], taps: {} as never, fx: { crates: new Map(), shelving: new Map(), vans: [], building: null } });
  if (who) { const at = Math.round(340 - cam) + 14; g.drawImage(person(who), at - 9, gy - 16); R(at - 11, gy - 37, 22, 20, INK); R(at - 10, gy - 36, 20, 18, '#ffe08a'); R(at - 2, gy - 18, 4, 3, INK); g.drawImage(paper, at - 9, gy - 36, 18, 18); }
}

// ---- the screens

interface Screen { label: string; page?: 'early' | 'goals' | 'finds'; who?: boolean; over?: () => string }
let offered: Pin = { ask: EVENTS[0]!, have: 0, request: true };
const SCREENS: Record<string, Screen> = {
  early: { label: 'Before a find', page: 'early' },
  board: { label: 'Goals', page: 'goals' },
  finds: { label: 'Collection', page: 'finds' },
  find: { label: 'A find', page: 'finds', over: find },
  note: { label: 'A note', page: 'goals', over: () => detail(looking) },
  street: { label: 'Somebody asks', who: true },
  request: { label: 'A request', who: true, over: () => detail(offered, true) },
  all: { label: 'All ideas' },
};
const name = () => location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'board', TOUR = !location.search.includes('plain');

function show() {
  const id = name(), s = SCREENS[id]!, app = document.getElementById('app')!, tab = s.page ? 'book' : 'shop'; app.className = id == 'all' ? 'all' : '';
  if (TOUR) { document.body.className = 'tour'; let bar = document.getElementById('tour'); if (!bar) { bar = document.createElement('nav'); bar.id = 'tour'; document.body.prepend(bar); } bar.innerHTML = Object.entries(SCREENS).map(([k, x]) => `<a href="#${k}" class="${k == id ? 'on' : ''}">${x.label}</a>`).join(''); const on = bar.querySelector<HTMLElement>('.on')!; bar.scrollLeft = on.offsetLeft - innerWidth / 2 + on.offsetWidth / 2; }
  if (id == 'all') { const list = (asks: Ask[]) => asks.map(a => `<div class="row">${face(a.look, 2)}${pic(a.pic)}<div><h3>${a.text}</h3><p>${a.line}</p><small>${a.who}</small></div></div>`).join(''); app.innerHTML = `<div class="every"><h2>Side goals, one of each kind</h2>${list(SIDE)}<h2>Requests</h2>${list(EVENTS)}</div>`; document.body.dataset.ready = '1'; return; }
  const tabs = ([['shop', 'Shop', artUrl('crate')], ['band', 'Band', artUrl('note')], ['book', 'Book', artUrl('album')]] as const), scroll = app.querySelector('.board')?.scrollTop ?? 0;
  app.innerHTML = `<main id="game" class="has-tabs"><header id="hud"><div id="cash">${pic('coin', 28)}<b>${money(cash)}</b></div><div id="fame">${pic('fame', 28)}<div><b>Fame level 24</b><i class="bar"><s style="width:55%"></s></i></div></div><button id="settings">${pic('gear', 28)}</button></header>
    ${s.page == 'finds' ? collection() : s.page ? board(s.page == 'early') : '<div id="scene"><canvas></canvas></div>'}${s.page ? '<span></span>' : `<button id="goal" data-tab="book">${pic('star', 28)}<b>${GUIDES[0][1]}</b><span>${GUIDES[0][2]}</span></button>`}
    <nav id="tabs">${tabs.map(([k, n, i]) => `<button class="${k == tab ? 'on' : ''}" data-tab="${k}">${img(i, 26)}${n}${k == 'book' && k != tab && ready() ? '<i></i>' : ''}</button>`).join('')}</nav>${s.over?.() ?? ''}</main>`;
  const b = app.querySelector('.board'); if (b) b.scrollTop = scroll;
  const c = app.querySelector<HTMLCanvasElement>('#scene canvas'); if (c) { const k = Math.min(devicePixelRatio || 1, 3); c.width = c.clientWidth * k; c.height = c.clientHeight * k; street(c, s.who ? offered.ask.look : null); }
  document.body.dataset.ready = '1';
}
const go = (to: string) => { if (name() == to) show(); else location.hash = to; };
/** Takes something off the board. A side goal leaves its place empty for a while, a request does not. */
function takeDown(p: Pin) { if (p == request) request = null; else { const i = pins.indexOf(p); if (i >= 0) pins[i] = REFILL_HOURS; } }
addEventListener('click', e => {
  const t = (e.target as Element).closest<HTMLElement>('[data-claim],[data-soon],[data-pin],[data-no],[data-yes],[data-go],[data-tab],[data-to],[data-find],#shade,.x,#scene canvas'); if (!t) return;
  const home = name() == 'early' ? 'early' : 'board';
  if (t.dataset.claim) { const p = all()[+t.dataset.claim] as Pin; cash += pays(!!p.request).cash; takeDown(p); go(home); }
  // in the mock, a tap on the clock skips the wait, and going to the shop or band finishes the goal
  else if (t.dataset.soon) { const i = +t.dataset.soon - (request ? 1 : 0); pins[i] = { ask: SIDE[next++ % SIDE.length]!, have: 0 }; go(home); }
  else if (t.dataset.pin) { const p = all()[+t.dataset.pin] as Pin; if (p.done) return; looking = p; go('note'); }
  else if ('no' in t.dataset) { if (name() == 'note') takeDown(looking); else offered = { ask: EVENTS[++soon % EVENTS.length]!, have: 0, request: true }; go('board'); }
  else if ('yes' in t.dataset) { request = offered; offered = { ask: EVENTS[++soon % EVENTS.length]!, have: 0, request: true }; go('board'); }
  else if ('go' in t.dataset) { looking.done = true; looking.have = looking.ask.need ?? 0; go('board'); }
  else if (t.dataset.to) go(t.dataset.to); else if (t.dataset.find) { shown = t.dataset.find; go('find'); }
  else if (t.dataset.tab) { if (t.dataset.tab == 'book') go('board'); else if (t.dataset.tab == 'shop') go('street'); }
  else if (name() == 'street') go('request'); else go({ note: 'board', request: 'street', find: 'finds' }[name()] ?? name());
});
addEventListener('hashchange', show); addEventListener('resize', show);
if (location.search.includes('full')) { request = offered; (pins[0] as Pin).done = true; pins[2] = 2.25; }
await document.fonts.load('400 20px "Jersey 10"'); await document.fonts.load('600 16px Nunito'); await document.fonts.load('800 16px Nunito'); show();
