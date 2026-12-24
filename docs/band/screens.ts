// Still mockups of the band screens, built from the game's own art and styles. See README.md.
// Run `npm run dev` and open /docs/band/screens.html#home (or any other name in SCREENS).
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { INK } from '../../src/art/draw.ts';
import { person, type Look } from '../../src/art/people.ts';
import { art, artUrl } from '../../src/art/sprites.ts';
import { Crowd } from '../../src/scene/crowd.ts';
import { drawStreet, GARAGE, GROUND, lotCamera, type Frame } from '../../src/scene/street.ts';
import { newDept, newGame } from '../../src/sim/state.ts';
import { clock } from '../../src/ui/format.ts';
import { CAST, type Member } from './cast.ts';
import { crowdUrl, VENUES, venueUrl } from './venues.ts';

const pic = (id: string, size = 48, grade = 0) => `<img class="px" src="${artUrl(id, grade)}" width="${size}" height="${size}" alt="">`;
const pips = (n: number, of = 5) => `<span class="pips">${Array.from({ length: of }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</span>`;
const stars = (n: number, size = 22) => `<span class="stars" role="img" aria-label="${n} of 5 stars">${Array.from({ length: 5 }, (_, i) => `<img class="px${i < n ? '' : ' locked'}" src="${artUrl('star')}" width="${size}" height="${size}" alt="">`).join('')}</span>`;
const time = (s: number) => `<span class="time"><svg viewBox="0 0 9 9" width="11" height="11"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd" /></svg>${clock(s)}</span>`;
/** Fame, in the same small one-colour style as the clock, so it is never mistaken for the gold rating stars. */
const fame = (n: number) => `<span class="time" aria-label="${n} fame"><svg viewBox="0 0 9 9" width="11" height="11"><path d="M4 0h1v2h1v1h3v1H8v1H7v2h1v2H7V8H6V7H3v1H2v1H1V7h1V5H1V4H0V3h3V2h1z" fill="currentColor" /></svg>${n.toLocaleString('en-US')}</span>`;
/** What a button takes: cost, then time. Always in this order. */
const takes = (cost = '', secs = 0) => `<small>${cost && `<span>${cost}</span>`}${secs ? time(secs) : ''}</small>`;
const venuePic = (id: string, size = 48, off = false) => `<img class="px${off ? ' locked' : ''}" src="${venueUrl(id)}" width="${size}" height="${size}" alt="">`;
const crowd = (n: number) => `<span class="crowd" aria-label="Crowd of ${n}"><img class="px" src="${crowdUrl()}" width="14" height="14" alt="">${n}</span>`;
const title = (t: string) => `<div class="top"><h2>${t}</h2><button class="x" aria-label="Close">x</button></div>`;

/** Someone holding what they play. */
function player(g: CanvasRenderingContext2D, m: Member, x: number, y: number, grade = 0, flip = false) {
  g.fillStyle = '#0004'; g.fillRect(x - 7, y - 1, 14, 2);
  g.save(); g.translate(x, y - 25); if (flip) g.scale(-1, 1); g.drawImage(person(m.look), -9, 0); g.restore();
  g.drawImage(art(m.plays, grade), x - 8 + (flip ? -3 : 3), y - 16, 17, 17);
}
function portrait(m: Member, size: number, grade = 0) {
  const c = document.createElement('canvas'); c.width = 28; c.height = 30; player(c.getContext('2d')!, m, 13, 28, grade);
  return `<img class="px" src="${c.toDataURL()}" width="${size}" height="${Math.round(size * 30 / 28)}" alt="${m.name}">`;
}

/** The garage from the inside. boxed: spots not opened yet. */
function garage(c: HTMLCanvasElement, on: { m: Member; grade?: number }[], sofa: Member[], boxed: number) {
  const k = Math.max(1, Math.floor(c.width / 178)), g = c.getContext('2d')!, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), R = (x: number, y: number, W: number, H: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), W, H); };
  const E = (cx: number, cy: number, rx: number, ry: number, col: string) => { for (let y = -ry; y <= ry; y++) { const v = Math.floor(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); R(cx - v, cy + y, v * 2, 1, col); } };
  const T = (t: string, x: number, y: number, s: number, col: string) => { g.font = `400 ${s}px "Jersey 10"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };
  g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
  const floor = h - 32;
  R(0, 0, w, floor, '#6b4a8f'); for (let y = 8; y < floor; y += 9) R(0, y, w, 1, '#5c3e7d'); R(0, floor - 3, w, 3, '#47305f'); R(0, floor, w, h - floor, '#8a5a3c'); for (let x = 0; x < w; x += 18) R(x, floor, 1, h - floor, '#754a30'); R(0, floor, w, 1, '#a87350');
  // string lights
  for (let x = 0; x <= w; x += 2) R(x, 7 + 5 * Math.sin(x / w * Math.PI * 3) ** 2, 2, 1, INK);
  for (let i = 0; i < 12; i++) { const x = 6 + i * (w - 12) / 11, y = 9 + 5 * Math.sin(x / w * Math.PI * 3) ** 2; R(x - 1, y, 3, 3, ['#ffe08a', '#ff8fb8', '#7dd3f8', '#8fe0a0'][i % 4]!); }
  // a poster and a window
R(50, 17, 18, 24, INK); R(51, 18, 16, 22, '#ffc53d'); T('LOUD', 59, 23, 8, INK); g.drawImage(art('electric'), 53, 26, 12, 12);
  R(w - 35, 18, 28, 20, INK); R(w - 34, 19, 26, 18, '#f59a8a'); R(w - 34, 19, 26, 6, '#8a62b8'); R(w - 22, 19, 2, 18, INK);
  // sofa on the left, for anyone resting
  R(3, floor - 17, 38, 13, INK); R(4, floor - 16, 36, 12, '#2f8f86'); sofa.forEach((m, i) => g.drawImage(person(m.look), 7 + i * 15, floor - 25)); R(2, floor - 8, 40, 11, INK); R(3, floor - 7, 38, 9, '#38a79d'); R(2, floor - 12, 6, 15, INK); R(3, floor - 11, 4, 13, '#38a79d'); R(36, floor - 12, 6, 15, INK); R(37, floor - 11, 4, 13, '#38a79d');
  // rug, amps, spots
  const left = 52, gap = (w - left - 10) / 4; E(left + gap * 2, h - 13, Math.floor(gap * 2 + 2), 10, '#47305f'); E(left + gap * 2, h - 14, Math.floor(gap * 2), 9, '#c94f6d'); E(left + gap * 2, h - 14, Math.floor(gap * 2 - 5), 6, '#e0738c');
  for (const x of [left + gap * .8, left + gap * 2]) { R(x, floor - 18, 17, 19, INK); R(x + 1, floor - 17, 15, 17, '#4a3f5c'); E(x + 8, floor - 7, 5, 5, INK); E(x + 8, floor - 7, 3, 3, '#6a5f80'); R(x + 3, floor - 15, 2, 1, '#ff6a5a'); }
  for (let i = 0; i < 4; i++) {
    const x = left + gap * (i + .5), y = h - 10 + (i % 2 ? -2 : 1), o = on[i];
    if (o) player(g, o.m, x, y, o.grade, i > 1);
    else if (i >= 4 - boxed) { R(x - 9, y - 11, 18, 12, INK); R(x - 8, y - 10, 16, 10, '#d9924a'); R(x - 8, y - 6, 16, 1, '#a8622c'); R(x - 6, y - 19, 13, 9, INK); R(x - 5, y - 18, 11, 7, '#f2b872'); R(x - 1, y - 18, 3, 7, '#d9924a'); }
    else { R(x - 6, y - 1, 13, 2, '#8d3550'); T('+', x, y - 9, 20, '#fff'); }
  }
}

const strings = newDept('strings', 40), drums = newDept('percussion', 40);
strings.shelves.forEach((s, i) => { s.open = true; s.stock = 14; s.grade = [2, 1, 1][i]!; }); drums.shelves.forEach((s, i) => { s.open = i < 2; s.stock = s.open ? 9 : 0; });
const world = { ...newGame(0), cash: 6240, fame: 900, depts: [strings, drums] };

/** The street as the game draws it, with a little extra on top. x is measured along the street. */
function street(c: HTMLCanvasElement, cam: 'garage' | 'shop', hour: number, busy: number, extra?: (g: CanvasRenderingContext2D, X: (x: number) => number, gy: number) => void, state = world) {
  const k = Math.max(1, Math.floor(c.width / 178)), g = c.getContext('2d')!, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), at = cam == 'garage' ? GARAGE : lotCamera(0, w) - 8, crowd = new Crowd(false, 2);
  for (let i = 0; i < busy * 10; i++) crowd.update(.1, world, false);
  g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
  drawStreet({ g, w, h, time: 1.2, dt: 0, cam: at, hour, still: false, state, crowd, staff: [CAST.theo.look, CAST.olive.look], hits: [], crateHits: [], fx: { crates: new Map(), vans: [], building: null }, taps: {} as Frame['taps'] });
  extra?.(g, x => Math.round(x - at), h - GROUND);
}

const hud = (cash = '$6,240', level = 5) => `<header id="hud"><div id="cash">${pic('coin', 28)}<b>${cash}</b></div><div id="fame">${pic('star', 28)}<div><b>Fame level ${level}</b><i class="bar"><s style="width:42%"></s></i></div></div><button id="settings" aria-label="Settings">${pic('gear', 28)}</button></header>`;
const goal = (t: string, r: string) => `<button id="goal">${pic('star', 28)}<b>${t}</b><span>${r}</span></button>`;
const tabs = (on: 'Shop' | 'Band', dot = false) => `<nav id="tabs">${[['Shop', 'crate'], ['Band', 'note']].map(([n, i]) => `<button class="${n == on ? 'on' : ''}">${pic(i!, 26)}${n}${dot && n == 'Band' ? '<i></i>' : ''}</button>`).join('')}</nav>`;
const sheet = (s: string) => `<div id="shade"></div><section id="sheet">${s}</section>`;
const scene = (over = '') => `<div id="scene"><canvas></canvas>${over}</div>`;

type Draw = (c: HTMLCanvasElement) => void;
const home: Draw = c => garage(c, [{ m: CAST.dot, grade: 1 }, { m: CAST.moe }], [], 2);
const spare: Draw = c => garage(c, [{ m: CAST.dot, grade: 2 }, { m: CAST.moe, grade: 1 }], [], 1);
const full: Draw = c => garage(c, [{ m: CAST.theo, grade: 1 }, { m: CAST.harold, grade: 1 }, { m: CAST.bex, grade: 1 }], [CAST.dot, CAST.moe], 1);
const panel = (sound: number, body: string) => `<div class="band"><div class="top"><h2>The Loose Strings</h2><span class="tag">Sound ${sound}</span></div>${body}</div>`;
const actions = `<div class="two"><button class="btn hot">Play a show</button><button class="btn gold">Write a song${takes('', 480)}</button></div>`;
const setlist = (rows: [string, number][], slot = '') => `<div class="set"><h3>Setlist</h3>${rows.map(([n, s]) => `<div><b>${n}</b>${stars(s, 18)}</div>`).join('')}${slot ? `<button class="slot">+ ${slot}</button>` : ''}</div>`;
const poster = (cost: string) => `<button class="btn alt wide">Put up a poster${takes(cost, 600)}</button>`;
const homePanel = panel(6, actions + setlist([['The Fridge Hum', 1]], '$4,000') + poster('$1,000'));

const SCREENS: Record<string, { html: string; draw: Draw }> = {
  noise: { html: hud() + scene() + goal('Find out what that noise is', '$500'), draw: c => street(c, 'garage', 19, 30) },
  meet: {
    html: hud() + scene() + goal('Find out what that noise is', '$500') + sheet(`<h2>Caught jamming!</h2><div class="picks duo">${[CAST.dot, CAST.moe].map(m => `<div class="pick still">${portrait(m, 84)}<b>${m.name}</b><small>${m.playsName}</small></div>`).join('')}</div>
      <div class="say">"We can explain. No, we can't. Can we stay?"</div><label class="name"><b>Name the band</b><span><input value="The Loose Strings" maxlength="24" aria-label="Band name"><button class="btn alt" aria-label="Another name">Random</button></span></label><button class="btn wide">Welcome to the garage</button>`),
    draw: c => street(c, 'garage', 19, 30),
  },
  home: { html: hud() + scene() + homePanel + goal('Give Dot a better ukulele', '$600') + tabs('Band'), draw: home },
  member: {
    html: hud() + scene() + homePanel + goal('Give Dot a better ukulele', '$600') + tabs('Band') + sheet(`${title('Dot')}<div class="ask">${portrait(CAST.dot, 90, 1)}<div class="stats"><div><b>Skill</b>${pips(2, CAST.dot.max).replace('<u class=""','<u class="part"')}</div><div><b>Charm</b>${pips(CAST.dot.charm, CAST.dot.charm)}</div></div></div>
      <div class="say small">${CAST.dot.line} <b>${CAST.dot.effect}</b></div>
      <div class="picks">${[['ukulele', 1, 4, 'now'], ['ukulele', 2, 5, 'good'], ['electric', 1, 3, '']].map(([id, g, s, c]) => `<button class="pick ${c}">${pic(id as string, 72, g as number)}<b>Sound ${s}</b></button>`).join('')}</div>
      <button class="btn alt wide">Rest on the sofa</button>`), draw: home,
  },
  show: {
    html: hud() + scene() + panel(9, '') + goal('Get 4 stars at the backyard party', '$1,500') + tabs('Band') + sheet(`${title('Play a show')}<div class="ladder">${VENUES.map((v, i) => {
      const open = [[4, '$525', 56, 'Free', 300], [1, '$1,050', 111, '$300', 600]][i] as [number, string, number, string, number] | undefined;
      return `<div class="row venue${open ? '' : ' shut'}">${venuePic(v.id, 48, !open)}<div><h3>${v.name}</h3>${crowd(v.crowd)}${open ? stars(open[0], 18) + `<small class="earns">${open[1]}${fame(open[2])}</small>` : ''}</div>${open ? `<button class="btn hot act">Go${takes(open[3], open[4])}</button>`
        : i == 2 ? `<button class="btn act" disabled aria-label="Opens after 4 stars at the backyard party"><span class="key">${pic('star', 24).repeat(4)}</span><small>Backyard party</small></button>` : ''}</div>`;
    }).join('')}</div>`), draw: home,
  },
  away: {
    html: hud() + scene(`<div id="gig">${pic('note', 24)}Backyard party<b>8:12</b></div>`) + goal('Get 4 stars at the backyard party', '$1,500') + tabs('Shop'),
    draw: c => street(c, 'garage', 13, 25, (g, X, gy) => {
      const x = X(GARAGE + 54), box = (dx: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x + dx, gy + y, w, h); }, write = (t: string, y: number) => { g.font = '400 11px "Jersey 10"'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(t, x, gy + y); };
      box(-12, -46, 1, 8, INK); box(12, -46, 1, 8, INK); box(-31, -39, 62, 25, INK); box(-30, -38, 60, 23, '#ffe08a'); write('Out at', -30); write('a party', -20);
    }, { ...world, fame: 700 }),
  },
  review: {
    html: hud('$8,565') + scene() + goal('Get 4 stars at the backyard party', 'Claim $1,500') + tabs('Shop') + sheet(`<h2>The band is back!</h2><div class="center">${stars(4, 44)}</div><div class="say">"The fence is gone. Worth it."<br><small>Someone's uncle</small></div>
      <div class="gain"><div class="pay">+$2,625</div><div class="pay"><em>+${fame(278)}</em></div></div><div class="row rush">${pic('ukulele', 48, 2)}${pic('bongos', 48)}<div class="pay">Sales x1.5 ${time(600)}</div></div><div class="row">${portrait(CAST.moe, 48)}<div><h3>Moe</h3><div class="mini"><span>Skill</span>${pips(2, 3)}</div></div><b class="up">+1</b></div><div class="row fresh">${venuePic('coffee')}<div><h3>Coffee shop</h3>${crowd(40)}</div><b>New!</b></div><button class="btn wide">Unload the van</button>`),
    draw: c => street(c, 'garage', 13, 30),
  },
  poster: {
    html: hud('$34,100', 6) + scene() + panel(9, '') + goal('Find a third member', '$1,500') + tabs('Band') + sheet(`${title('Fresh faces')}${[CAST.theo, CAST.harold, CAST.nan].map(m => `<div class="row who">${portrait(m, 62)}<div><h3>${m.name} <small>${m.playsName}</small></h3><div class="mini"><span>Skill</span>${pips(m.skill, m.max)}<span>Charm</span>${pips(m.charm, m.charm)}</div></div><button class="btn act">Pick</button><p>${m.line} <b>${m.effect}</b></p></div>`).join('')}<button class="btn alt wide">None of these</button>`), draw: spare,
  },
  later: { html: hud('$34,100', 7) + scene() + panel(21, actions + setlist([['Moist Handshake', 4], ['Soup Weather', 3]], '$15,000') + poster('$4,000')) + goal('Get 4 stars at the coffee shop', '$2,000') + tabs('Band'), draw: full },
  swap: {
    html: hud('$34,100', 8) + scene() + panel(21, '') + goal('Replace Dot or Moe', '$3,000') + tabs('Band') + sheet(`${title('Make room for Vic')}<div class="row who">${portrait(CAST.vic, 62)}<div><h3>${CAST.vic.name} <small>${CAST.vic.playsName}</small></h3><div class="mini"><span>Skill</span>${pips(CAST.vic.skill, CAST.vic.max)}<span>Charm</span>${pips(CAST.vic.charm, CAST.vic.charm)}</div></div></div>
      ${[['Stage', [[CAST.theo, 3], [CAST.harold, 4], [CAST.bex, 3]]], ['Sofa', [[CAST.dot, 3], [CAST.moe, 3]]]].map(([where, who]) => `<h3>${where}</h3><div class="picks">${(who as [Member, number][]).map(([m, skill]) => `<button class="pick">${portrait(m, 56, 1)}<b>${m.name}</b>${pips(skill, m.max)}</button>`).join('')}</div>`).join('')}`), draw: full,
  },
};

const name = location.hash.slice(1), s = SCREENS[name] ?? SCREENS.home!;
document.getElementById('app')!.innerHTML = `<main id="game" class="${s.html.includes('class="band"') ? 'on-band' : ''}${s.html.includes('id="tabs"') ? ' has-tabs' : ''}">${s.html}</main>`;
addEventListener('hashchange', () => location.reload());
await Promise.all([document.fonts.load('20px "Jersey 10"'), document.fonts.load('600 16px Nunito')]);
const c = document.querySelector('canvas')!, dpr = Math.min(devicePixelRatio, 3); c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; s.draw(c);
document.body.dataset.ready = Object.keys(SCREENS).join();
