// Still mock screens for songs that wear out, hits and albums, built from the game's own art and styles. See README.md.
// Run `npm run dev` and open /docs/songs/screens.html, or #jam or any other name in SCREENS. Add ?plain to leave out the buttons on top.
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { INK } from '../../src/art/draw.ts';
import { portraitUrl } from '../../src/art/player.ts';
import { artUrl } from '../../src/art/sprites.ts';
import { MEMBERS, SONG_LINES } from '../../src/content/band.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { VENUES } from '../../src/content/venues.ts';
import { Garage } from '../../src/scene/garage.ts';
import { reward, sound, starsAt } from '../../src/sim/band.ts';
import { arrive } from '../../src/sim/roster.ts';
import { newDept, newGame, type State } from '../../src/sim/state.ts';
import { ALBUM_FAME, ALBUM_LINES, ALBUM_SONGS, ALBUMS } from './songs.ts';

const pic = (id: string, size = 48, cls = '') => `<img class="px ${cls}" src="${artUrl(id)}" width="${size}" height="${size}" alt="">`;
const FAME = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M4 0h1v2h1v1h3v1H8v1H7v2h1v2H7V8H6V7H3v1H2v1H1V7h1V5H1V4H0V3h3V2h1z" fill="currentColor"/></svg>', CLOCK = '<svg viewBox="0 0 9 9" width="11" height="11"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd"/></svg>';
/** now: stars left. was: stars when it was new, which stay visible in gray. */
const stars = (now: number, was = now, size = 18) => `<span class="stars">${Array.from({ length: 5 }, (_, i) => pic('star', size, i < now ? '' : i < was ? 'worn' : 'locked')).join('')}</span>`;
const title = (t: string) => `<div class="top"><h2>${t}</h2><button class="x" aria-label="Close">x</button></div>`;
const sheet = (html: string) => `<div id="shade"></div><section id="sheet" style="animation:none">${html}</section>`;
const more = (n: number) => `<span class="more">+${n}%${FAME}</span>`;

interface Song { name: string; now: number; was: number }
const SET: Song[] = [{ name: 'The Duck Knows', now: 5, was: 5 }, { name: 'Wet Sock Blues', now: 4, was: 5 }, { name: 'Please Hold', now: 3, was: 3 }, { name: 'Gary Has the Keys', now: 2, was: 4 }];
const AFTER: Song[] = [{ name: 'A Bee in the Tuba', now: 5, was: 5 }, ...SET.slice(0, 3)];

interface Album { songs: [string, number][]; art: string; bg: string }
const DONE: Album[] = [
  { art: 'ukulele', bg: 'repeating-linear-gradient(45deg,#4fd8c0 0 9px,#38b8a4 9px 18px)', songs: [['The Fridge Hum', 1], ['Moist Handshake', 2], ['Two Left Sandals', 3], ['The Wrong Bus', 2], ['Reply All', 3]] },
  { art: 'tuba', bg: 'radial-gradient(#ffc53d 0 30%,#ff8a3c 31% 55%,#d63d3f 56%)', songs: [['Eleven Spoons', 4], ['Soup Weather', 4], ['Laminated', 3], ['Middle Seat', 5], ['Gary Has the Keys', 4]] },
];
const rate = (a: Album) => Math.round(a.songs.reduce((n, [, s]) => n + s, 0) / ALBUM_SONGS), gives = (a: Album) => Math.round(rate(a) * ALBUM_FAME * 100);
const cover = (a: Album | null, size: number) => a ? `<span class="cover" style="--s:${size}px;--bg:${a.bg}">${pic('record')}<span>${pic(a.art)}</span></span>` : `<span class="cover todo" style="--s:${size}px">${pic('record', 48, 'locked')}<span></span></span>`;

const state = (songs: Song[]): State => {
  const s = newGame(0), on = ['wim', 'gus', 'cosima', 'dot', 'moe']; s.fame = 700_000; s.depts = DEPARTMENTS.slice(0, 6).map(d => { const x = newDept(d.id, 9); x.shelves.forEach(sh => { sh.open = true; }); return x; });
  s.band = { name: 'Slightly Flat', members: ['dot', 'moe', 'gus', 'wim', 'cosima', 'vee'].map(id => ({ ...arrive(id, on.includes(id)), grade: 3, skill: 5 })), spots: 5, slots: 4, venues: 6, genres: ['nap', 'garage', 'parade', 'lounge'], songs: songs.map(x => ({ name: x.name, stars: x.now })), show: null, writing: null, gear: { bus: 2, amps: 4, posters: 2 }, rush: null, goal: 9, stats: { shows: 30, songs: 32, gifts: 9 } };
  return s;
};
const panel = (songs: Song[], ready: boolean) => `<section class="band"><div class="top"><h2>Slightly Flat</h2><span class="tag">Sound ${sound(state(songs).band!)}</span><button class="gear">${pic('amps', 24)}</button></div>
  <button class="genre">${pic('record', 28)}<b>Genres</b><span>4 / 14</span></button>
  <div class="two"><button class="btn hot" data-to="review">Play a show</button><button class="btn gold" data-to="jam">${ready ? 'Finish the song' : `Write a song<small><span class="time">${CLOCK}8:00</span></small>`}</button></div>
  <div class="set"><div class="top"><h3>Setlist</h3><span class="soft">4 / 4</span></div>${songs.map(x => `<div class="${x.now == 5 ? 'hit' : ''}"><b>${x.name}</b>${stars(x.now, x.was)}</div>`).join('')}</div></section>`;

/** The songwriting game, a moment in. */
function jam(c: HTMLCanvasElement) {
  const k = Math.min(devicePixelRatio || 1, 3) * 2, W = c.clientWidth / 2, H = c.clientHeight / 2; c.width = W * k; c.height = H * k;
  const g = c.getContext('2d')!, lane = W / 3, line = H - 14, LANE = ['#ff7a6a', '#ffc53d', '#4fd8c0'], R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), h); };
  g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; R(0, 0, W, H, '#241a44');
  for (let i = 0; i < 3; i++) { R(i * lane + 1, 0, lane - 2, H, i % 2 ? '#33275e' : '#2d2254'); R(i * lane + 3, line - 8, lane - 6, 16, INK); R(i * lane + 5, line - 6, lane - 10, 12, '#4a3c80'); }
  R(0, line, W, 1, '#fff'); const note = new Image(); note.src = artUrl('note');
  const draw = () => { for (const [l, y] of [[0, .2], [1, .45], [2, .7]] as const) { const x = l * lane + lane / 2; R(x - 16, line * y - 7, 32, 14, INK); R(x - 15, line * y - 6, 30, 12, LANE[l]!); R(x - 15, line * y - 6, 30, 3, '#ffffff88'); g.drawImage(note, x - 7, Math.round(line * y - 7), 14, 14); } };
  note.complete && note.width ? draw() : note.onload = draw;
}
const wim = `<img class="px" src="${portraitUrl('wim', MEMBERS.wim!.look, 'recorder', 0)}" width="34" height="36" alt="Wim">`;
const drafts = (list: number[]) => { const best = Math.max(...list), at = list.indexOf(best); return `<div class="drafts">${list.map((n, i) => `<span class="${i == at ? 'best' : 'off'}">${i == 1 ? wim : pic(i ? 'star' : 'note', 26, i ? '' : 'dark')}${stars(n, n, 14)}</span>`).join('')}</div>`; };

const HALL = VENUES.find(v => v.id == 'hall')!, b = state(SET).band!, got = starsAt(b, HALL), pay = reward(b, HALL, got), [line, who] = HALL.reviews[got - 1]!;
const page = (inner: string) => `<div id="scene"><section class="book"><div class="tabs pages">${['Goals', 'Collection', 'Albums'].map(t => `<button aria-selected="${t == 'Albums'}">${t}</button>`).join('')}</div>${inner}</section></div><span></span>`;
const tracks = (a: Album) => `<div class="side">${a.songs.map(([n, k]) => `<div><b>${n}</b>${stars(k)}</div>`).join('')}</div>`;

interface Screen { label: string; tab: 'band' | 'book'; songs?: Song[]; next: string; over?: string }
const SCREENS: Record<string, Screen> = {
  band: { label: 'Setlist', tab: 'band', next: 'jam' },
  jam: { label: 'Writing', tab: 'band', next: 'hit', over: sheet(title('Write a song') + `<div class="tries"><span>${pic('note', 28, 'dark')}</span><span>${wim}</span><span class="meter"><span><i style="width:64%"></i></span></span><span class="no">${pic('star', 28)}</span></div><canvas id="jam"></canvas><div class="pads">${['#ff7a6a', '#ffc53d', '#4fd8c0'].map((c, i) => `<button style="background:${c}">${i + 1}</button>`).join('')}</div><button class="btn alt wide" data-to="weak">Let the band do it</button>`) },
  hit: { label: 'A hit', tab: 'band', next: 'album', over: sheet(`<div class="hot-title"><u>It's a hit!</u><h2>A Bee in the Tuba</h2></div>${drafts([2, 3, 5])}<div class="center">${stars(5, 5, 44)}</div><div class="say">${SONG_LINES[4]}</div><div class="row moves kept"><div><h3>Gary Has the Keys</h3>${stars(4)}</div><span class="to"></span>${pic('album')}</div><button class="btn wide" data-to="album">Add to the setlist</button>`) },
  weak: { label: 'A weak one', tab: 'band', next: 'band', over: sheet(`<div class="hot-title"><h2>Lukewarm</h2></div>${drafts([1, 1])}<div class="center">${stars(1, 1, 44)}</div><div class="say">${SONG_LINES[0]}</div><button class="btn wide" data-to="band">Never play it again</button>`) },
  album: { label: 'An album', tab: 'band', songs: AFTER, next: 'albums', over: sheet(`<h2>The album is out!</h2><div class="big">${cover(DONE[1]!, 104)}<h3>${ALBUMS[1]}</h3>${stars(rate(DONE[1]!), undefined, 26)}</div><div class="say small">"${ALBUM_LINES[rate(DONE[1]!) - 1]}"</div>${tracks(DONE[1]!)}<div class="row"><b>Every show</b><span></span>${more(gives(DONE[1]!))}</div><button class="btn wide" data-to="albums">Into the Book</button>`) },
  albums: { label: 'Albums', tab: 'book', next: 'review' },
  review: { label: 'After a show', tab: 'band', next: 'band', over: sheet(`<h2>The band is back!</h2><div class="center">${stars(got, got, 44)}</div><div class="say">"${line}"<br><small>${who}</small></div><div class="gain"><div class="pay">+$${pay.cash.toLocaleString('en-US')}</div><div class="pay"><em class="time">+${FAME}${pay.fame.toLocaleString('en-US')}</em></div></div><div class="row moves">${pic('note', 40, 'dark')}<div><h3>Wet Sock Blues</h3>${stars(4, 5)}</div><b>-1</b></div><button class="btn wide" data-to="band">Unload the van</button>`) },
};
const total = DONE.reduce((n, a) => n + gives(a), 0);
const albums = () => page(`<div class="total"><b>Every show</b>${more(total)}</div>
  <div class="rec">${cover(null, 66)}<div><h3>${ALBUMS[2]}</h3><span class="dots">${Array.from({ length: ALBUM_SONGS }, (_, i) => `<u class="${i < 2 ? 'on' : ''}"></u>`).join('')}</span></div><b>2 of ${ALBUM_SONGS}</b></div>
  ${DONE.map((a, i) => `<button class="rec" data-to="album">${cover(a, 66)}<div><h3>${ALBUMS[i]}</h3>${stars(rate(a))}</div>${more(gives(a))}</button>`).reverse().join('')}`);

const name = () => location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'band';
function show() {
  const id = name(), s = SCREENS[id]!, songs = s.songs ?? SET, app = document.getElementById('app')!;
  if (!location.search.includes('plain')) { document.body.className = 'tour'; let bar = document.getElementById('tour'); if (!bar) { bar = document.createElement('nav'); bar.id = 'tour'; document.body.prepend(bar); } bar.innerHTML = Object.entries(SCREENS).map(([k, x]) => `<a href="#${k}" class="${k == id ? 'on' : ''}">${x.label}</a>`).join(''); }
  app.innerHTML = `<main id="game" class="has-tabs${s.tab == 'band' ? ' on-band' : ''}"><header id="hud"><div id="cash">${pic('coin', 28)}<b>$412,000</b></div><div id="fame">${pic('fame', 28)}<div><b>Fame level 24</b><i class="bar"><s style="width:55%"></s></i></div></div><button id="settings">${pic('gear', 28)}</button></header>
    ${s.tab == 'book' ? albums() : `<div id="scene"><canvas></canvas></div>${panel(songs, false)}<div></div>`}<nav id="tabs">${([['Shop', 'crate'], ['Band', 'note'], ['Book', 'album']] as const).map(([n, i]) => `<button class="${n.toLowerCase() == s.tab ? 'on' : ''}">${pic(i, 26)}${n}</button>`).join('')}</nav>${s.over ?? ''}</main>`;
  const c = app.querySelector<HTMLCanvasElement>('#scene canvas'), j = app.querySelector<HTMLCanvasElement>('#jam');
  if (c) { const k = Math.min(devicePixelRatio || 1, 3); c.width = c.clientWidth * k; c.height = c.clientHeight * k; new Garage(c, { member() {}, spot() {}, box() {}, sofa() {}, gear() {} }).draw(state(songs)); }
  if (j) jam(j); document.body.dataset.ready = id;
}
addEventListener('click', e => { const t = (e.target as Element).closest<HTMLElement>('[data-to],.x,.pads button'); if (t) location.hash = t.dataset.to ?? (t.matches('.x') ? 'band' : SCREENS[name()]!.next); });
addEventListener('hashchange', show); addEventListener('resize', show);
await document.fonts.load('400 20px "Jersey 10"'); await document.fonts.load('600 16px Nunito'); await document.fonts.load('800 16px Nunito'); show();
