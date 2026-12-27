// Still mockups of the genre screens, built from the game's own art and styles. See README.md.
// Run `npm run dev` and open /docs/genres/screens.html#band (or any other name in SCREENS).
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { sprite, type Pen } from '../../src/art/draw.ts';
import { artUrl } from '../../src/art/sprites.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { Garage } from '../../src/scene/garage.ts';
import { VENUES } from '../../src/content/venues.ts';
import { reward, sound, starsAt } from '../../src/sim/band.ts';
import { arrive } from '../../src/sim/roster.ts';
import { newDept, newGame, type State } from '../../src/sim/state.ts';
import { GENRES, type Genre } from '../../src/content/genres.ts';

/** A record. Gray while nothing is playing. */
const record = (label: string) => sprite(24, 24, (p: Pen) => { p.e(12, 12, 10, 10, '#2b2140'); p.e(12, 12, 7.5, 7.5, '#4a3f5c'); p.e(12, 12, 6.5, 6.5, '#2b2140'); p.e(12, 12, 3.6, 3.6, label); p.r(11, 11, 2, 2, '#fff'); }).toDataURL();
const RECORD = record('#ff6a5a');
const img = (src: string, size: number, locked = false) => `<img class="px${locked ? ' locked' : ''}" src="${src}" width="${size}" height="${size}" alt="">`;
const pic = (id: string, size = 48, locked = false) => img(artUrl(id), size, locked);
const FAME = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M4 0h1v2h1v1h3v1H8v1H7v2h1v2H7V8H6V7H3v1H2v1H1V7h1V5H1V4H0V3h3V2h1z" fill="currentColor"/></svg>', CLOCK = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd"/></svg>';
const stars = (n: number, size = 18) => `<span class="stars">${Array.from({ length: 5 }, (_, i) => pic('star', size, i >= n)).join('')}</span>`;
const title = (t: string) => `<div class="top"><h2>${t}</h2><button class="x" aria-label="Close">x</button></div>`;
const sheet = (html: string) => `<div id="shade"></div><section id="sheet" style="animation:none">${html}</section>`;
const PAY: Record<number, string> = { 2: '+10%', 3: '+20%', 4: '+30%' };
/** What a genre adds, in the colors of cash and fame. */
const pay = (g: Genre) => `<span class="bonus"><b>${PAY[g.plays.length]}</b>${pic('coin', 20)}<i>${FAME}</i></span>`;

const SONGS: [string, number][] = [['Mild Thunder', 5], ['The Fridge Hum', 4], ['Goose on a Train', 4]];
const band = (plays: string[], spots: number): State => {
  const s = newGame(0); s.fame = 2_400_000; s.depts = DEPARTMENTS.slice(0, 7).map(d => { const x = newDept(d.id, 9); x.shelves.forEach(sh => { sh.open = true; }); return x; });
  const who = ['dot', 'moe', 'gus', 'wim', 'cosima', 'vee', 'fergus'], on = ['cosima', 'gus', 'vee', 'fergus', 'dot'].slice(0, spots);
  const all = who.map(id => { const m = { ...arrive(id, on.includes(id)), grade: 3, skill: 5 }, mine = DEPARTMENTS.find(d => d.products.some(p => p.id == m.product))!; m.product = plays.find(p => mine.products.some(x => x.id == p)) ?? m.product; return m; });
  s.band = { name: 'Slightly Flat', members: all, spots, slots: 3, venues: 6, genres: [], kept: [], songs: SONGS.map(([name, stars]) => ({ name, stars, plays: 0 })), show: null, writing: null, gear: { bus: 2, amps: 4, posters: 2 }, rush: null, goal: 9, stats: { shows: 30, songs: 12, gifts: 9, hits: 0 } };
  return s;
};
const garage = (plays: string[]) => (c: HTMLCanvasElement) => new Garage(c, { member() {}, spot() {}, box() {}, sofa() {}, gear() {} }).draw(band(plays, 5));
const swamp = GENRES.find(g => g.id == 'swamp')!, found = ['nap', 'garage', 'parade', 'lounge', 'swamp'];

const panel = (g: Genre | null) => `<section class="band"><div class="top"><h2>Slightly Flat</h2><span class="tag">Sound ${sound(band(swamp.plays, 5).band!)}</span><button class="gear">${pic('amps', 24)}</button></div>
  <button class="genre${g ? ' lit' : ''}">${img(RECORD, 28)}<b>${g ? g.name : 'Genres'}</b>${g ? pay(g) : ''}</button>
  <div class="two"><button class="btn hot">Play a show</button><button class="btn gold">Write a song<small><span class="time">${CLOCK}8:00</span></small></button></div>
  <div class="set"><div class="top"><h3>Setlist</h3><button class="slot">+ $150,000</button></div>${SONGS.map(([n, k]) => `<div><b>${n}</b>${stars(k)}</div>`).join('')}</div></section>`;
const genre = (g: Genre) => { const known = found.includes(g.id), on = g == swamp; return `<div class="row style${on ? ' lit' : ''}"><span class="plays">${g.plays.map((p, i) => pic(p, 30, !known && i < g.plays.length - 1)).join('')}</span><div><h3>${known ? g.name : '?'}</h3>${pay(g)}</div>${known ? `<button class="btn act gold"${on ? ' disabled' : ''}>${on ? 'On stage' : 'Set up'}</button>` : ''}</div>`; };

const HALL = VENUES.find(v => v.id == 'hall')!, hall = reward(band(swamp.plays, 5).band!, HALL, starsAt(band(swamp.plays, 5).band!, HALL));
interface Screen { cash: string; level: number; plays: string[]; genre: Genre | null; over?: string }
const SCREENS: Record<string, Screen> = {
  band: { cash: '$1,240,000', level: 21, plays: swamp.plays, genre: swamp },
  genres: { cash: '$1,240,000', level: 21, plays: swamp.plays, genre: swamp, over: sheet(title('Genres') + `<h3>While they are on stage</h3><div class="ladder">${GENRES.slice(0, 10).reverse().map(genre).join('')}</div>`) },
  review: { cash: '$1,324,000', level: 21, plays: swamp.plays, genre: swamp, over: sheet(`<h2>The band is back!</h2><div class="center">${stars(starsAt(band(swamp.plays, 5).band!, HALL), 44)}</div><div class="say">"The frogs left early. They had notes."<br><small>The town clerk</small></div><div class="gain"><div class="pay">+$${hall.cash.toLocaleString('en-US')}</div><div class="pay"><em class="time">+${FAME}${Math.round(hall.fame).toLocaleString('en-US')}</em></div></div><div class="row fresh">${img(RECORD, 48)}<div><h3>${swamp.name}</h3>${pay(swamp)}</div><b>New!</b></div><button class="btn wide">Unload the van</button>`) },
};

async function show() {
  const s = SCREENS[location.hash.slice(1)] ?? SCREENS.band!, app = document.getElementById('app')!; await document.fonts.load('400 20px "Jersey 10"'); await document.fonts.load('600 16px Nunito');
  app.innerHTML = `<main id="game" class="has-tabs on-band"><header id="hud"><div id="cash">${pic('coin', 28)}<b>${s.cash}</b></div><div id="fame">${pic('fame', 28)}<div><b>Fame level ${s.level}</b><i class="bar"><s style="width:55%"></s></i></div></div><button id="settings">${pic('gear', 28)}</button></header><div id="scene"><canvas></canvas></div>${panel(s.genre)}<div></div><nav id="tabs"><button>${pic('crate', 26)}Shop</button><button class="on">${pic('note', 26)}Band</button></nav>${s.over ?? ''}</main>`;
  const c = app.querySelector('canvas')!; c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; garage(s.plays)(c); document.body.dataset.ready = '1';
}
addEventListener('hashchange', show); show();
