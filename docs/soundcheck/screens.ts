// Rough screens for Sound check, laid over the running game. See README.md. shoot.mjs opens the game with a prepared
// save, loads this file into the page and calls draw(). Nothing here is part of the game.
import './screens.css';
import { sprite } from '../../src/art/draw.ts';
import { PICS } from './boxes.ts';
import { portraitUrl } from '../../src/art/player.ts';
import { artUrl } from '../../src/art/sprites.ts';
import { MEMBERS, SONG_SOUND } from '../../src/content/band.ts';
import { DEPARTMENTS, PRODUCTS } from '../../src/content/departments.ts';

// ---- The boxes ----

const drawn: Record<string, string> = Object.fromEntries(Object.entries(PICS).map(([id, f]) => [id, sprite(24, 24, f).toDataURL()]));
const pic = (id: string, size: number) => `<img class="px" src="${drawn[id] ?? artUrl(id, 0)}" width="${size}" height="${size}" alt="">`;

interface Kind { name: string; /** The shop it counts double for. */ shop?: string }
const KINDS: Record<string, Kind> = {
  strings: { name: 'New strings', shop: 'strings' }, cowbell: { name: 'Cowbell', shop: 'percussion' }, plunger: { name: 'Plunger', shop: 'brass' }, reed: { name: 'Spare reed', shop: 'woodwind' },
  metronome: { name: 'Metronome', shop: 'keys' }, button: { name: 'Red button', shop: 'electronic' }, echo: { name: 'Echo' }, fuzz: { name: 'Fuzz' }, splitter: { name: 'Splitter' },
};
interface Box { k: string; level: number }
export interface Row { id: string; product: string; grade: number; base: number; boxes: (Box | null)[] }
const shopOf = (product: string) => DEPARTMENTS.find(d => d.products.some(p => p.id == product))!.id;

/** What every box adds, and every row in the end. Left to right, then what rows do to each other. */
export function work(rows: Row[]) {
  const adds = rows.map(r => { let last = 0; return r.boxes.map(b => { if (!b) return 0; const k = KINDS[b.k]!, by = 2 ** (b.level - 1); return last = b.k == 'echo' ? last : b.k == 'fuzz' ? 3 * by : k.shop ? by * (k.shop == shopOf(r.product) ? 2 : 1) : 0; }); });
  const from = rows.map((_, i) => {
    const near = [i - 1, i + 1].reduce((n, j) => n - (rows[j]?.boxes.reduce((m, b) => m + (b?.k == 'fuzz' ? b.level : 0), 0) ?? 0), 0);
    const above = rows[i - 1], at = above?.boxes.findIndex(b => b?.k == 'splitter') ?? -1;
    return near + (at < 0 ? 0 : Math.floor(adds[i - 1]!.slice(0, at).reduce((n, x) => n + x, 0) / 2));
  });
  return { adds, from, out: rows.map((r, i) => r.base + from[i]! + adds[i]!.reduce((n, x) => n + x, 0)) };
}
/** With the game's own rule for the setlist and the amps. */
export const total = (rows: Row[], stars: number, amps: number) => amps + Math.floor(work(rows).out.reduce((n, x) => n + x, 0) * (100 + SONG_SOUND * stars) / 100);

// ---- The screens ----

const cell = (b: Box | null, adds: number, cls = '') => b ? `<span class="slot-box ${cls}">${pic(b.k, 40)}${b.level > 1 ? `<i class="lv">${b.level}</i>` : ''}${adds ? `<b>+${adds}</b>` : b.k == 'splitter' ? '<b class="down">&#9662;</b>' : ''}</span>` : `<span class="slot-box empty ${cls}"></span>`;
const sheet = (html: string) => { document.querySelector('#shade')?.remove(); document.querySelector('#sheet')?.remove(); const g = document.querySelector('#game')!; g.insertAdjacentHTML('beforeend', `<div id="shade"></div><section id="sheet" class="check" style="animation:none">${html}</section>`); };
const title = (t: string, tag: string) => `<div class="top"><h2>${t}</h2><span class="tag">${tag}</span><button class="x">x</button></div>`;

export interface Board { rows: Row[]; stars: number; amps: number; cols: number; spare: Box[]; passes: number; colCost: number; same?: string }
export function board(o: Board) {
  const w = work(o.rows), lit = (b: Box | null) => b && o.same == b.k + b.level ? 'same' : '';
  sheet(title('Sound check', String(total(o.rows, o.stars, o.amps))) + `<div class="rack">${o.rows.map((r, i) => `<div class="wire"><img class="px" src="${portraitUrl(r.id, MEMBERS[r.id]!.look, r.product, r.grade)}" width="42" height="45" alt=""><u>${r.base}${w.from[i] ? `<em class="${w.from[i]! < 0 ? 'less' : ''}">${w.from[i]! > 0 ? '+' : '&minus;'}${Math.abs(w.from[i]!)}</em>` : ''}</u>
    ${r.boxes.map((b, j) => cell(b, w.adds[i]![j]!, lit(b))).join('')}${o.cols < 4 ? '<span class="slot-box shut"></span>' : ''}<u class="out">${w.out[i]}</u></div>`).join('')}</div>
    <div class="into"><span>${pic('note', 28)}<b>+${o.stars * SONG_SOUND}%</b></span><span>${pic('amps', 28)}<b>+${o.amps}</b></span>${o.cols < 4 ? `<button class="more">One more place <i>${pic('pass', 22)}${o.colCost}</i></button>` : ''}</div>
    ${o.spare.length ? `<div class="spare"><h3>Spare</h3>${o.spare.map(b => cell(b, 0, lit(b))).join('')}</div>` : ''}
    <div class="two"><button class="btn hot">Sound check!</button><button class="btn gold" ${o.passes ? '' : 'disabled'}>New box<small><i class="cost">${pic('pass', 20)}1</i><span>You have ${o.passes}</span></small></button></div>`);
}

/** One pass, three boxes. */
export function choose() {
  const kin = (shop: string) => `<span class="kin">${DEPARTMENTS.find(d => d.id == shop)!.products.map(p => pic(p.id, 24)).join('')}</span>`;
  const card = (k: string, big: string, rest: string) => `<button class="pick">${pic(k, 72)}<b>${KINDS[k]!.name}</b><span class="big">${big}</span>${rest}</button>`;
  sheet(`<div class="top"><h2>Fame level 6!</h2><span class="tag passes">${pic('pass', 24)}1</span></div><div class="say small">"My brother works at the door. Take one, he will not notice."<br><small>A fan</small></div><h3>Keep one</h3>
    <div class="picks">${card('cowbell', '+1', `<span class="big two-x">+2</span>${kin('percussion')}`)}${card('fuzz', '+3', '<span class="bad">&minus;1 above<br>&minus;1 below</span>')}${card('plunger', '+1', `<span class="big two-x">+2</span>${kin('brass')}`)}</div>`);
}

/** One row from the picture of a week, number by number. */
export function near(o: Board, i: number, notes: [string, string][]) {
  const w = work(o.rows), r = o.rows[i]!, line = (img: string, text: string, n: number | string, cls = '') => `<li class="${cls}">${img}<span>${text}</span><b>${n}</b></li>`;
  return `<div class="near check"><div class="rack"><div class="wire"><img class="px" src="${portraitUrl(r.id, MEMBERS[r.id]!.look, r.product, r.grade)}" width="42" height="45" alt=""><u>${r.base}<em>+${w.from[i]}</em></u>${r.boxes.map((b, j) => cell(b, w.adds[i]![j]!)).join('')}<u class="out">${w.out[i]}</u></div></div>
    <ol>${line(`<img class="px" src="${portraitUrl(r.id, MEMBERS[r.id]!.look, r.product, r.grade)}" width="37" height="40" alt="">`, notes[0]![1], r.base)}${notes.slice(1).map(([k, t], j) => line(pic(k, 38), t, '+' + (k == 'splitter' ? w.from[i] : w.adds[i]![j - 1]))).join('')}${line(pic('amps', 34), 'What the tuba puts into the amp', w.out[i]!, 'sum')}</ol></div>`;
}
/** A number, a heading and a line above a picture. */
export function caption(n: number, head: string, text: string, below: string) { document.body.innerHTML = `<div id="shot" style="width:390px"><div class="cap"><i>${n}</i><span><b>${head}</b>${text}</span></div>${below}</div>`; document.body.style.overflow = 'auto'; }

/** The way in: the Sound button on the Band tab, with a pass waiting. */
export function badge() { const t = document.querySelector('.band .tag')!; t.insertAdjacentHTML('beforeend', `<i class="has">${pic('pass', 26)}</i>`); t.classList.add('ring'); }
Object.assign(window, { check: { board, choose, badge, near, caption, work, total, name: (p: string) => PRODUCTS[p]!.name } });
