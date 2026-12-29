// Sound check on its own, to find out whether arranging boxes is any fun. Not part of the game: see README.md.
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './play.css';
import { sprite } from '../../src/art/draw.ts';
import { portraitUrl } from '../../src/art/player.ts';
import { artUrl } from '../../src/art/sprites.ts';
import { MEMBERS } from '../../src/content/band.ts';
import { PRODUCTS } from '../../src/content/departments.ts';
import { PICS } from './boxes.ts';
import { joins, KINDS, LADDER, passesAt, starsFor, work, type Box, type Cell, type Person } from './rules.ts';

const BAND = [['dot', 'strings', 'ukulele', 0, 2, 1.2], ['moe', 'percussion', 'bongos', 1, 1, 1], ['gus', 'brass', 'tuba', 2, 3, 1.1], ['wim', 'woodwind', 'sax', 2, 4, 1], ['cosima', 'keys', 'grand', 2, 5, .9], ['vee', 'electronic', 'synth', 1, 1, .8]] as const;
/** Lounge Fever, once all three are there. */
const GENRE = ['moe', 'wim', 'cosima'], FREE = 6, OPENS = 4;

interface Game { at: number; order: string[]; cells: Cell[][]; spare: Box[]; passes: number; drawn: number; extra: number; offer: Box[] | null; big: boolean }
let g: Game, sel: string | null = null, tell = '', before = 0;
const any = (n: number) => Math.floor(Math.random() * n), KEY = 'sound-check-try';
const venue = () => LADDER[g.at]!;
function people(v = venue()): Person[] {
  const here = BAND.slice(0, v.rows), all = here.reduce((n, b) => n + b[5], 0), start = here.map(b => Math.round(v.people * b[5] / all)); start[0]! += v.people - start.reduce((n, x) => n + x, 0);
  return g.order.map(id => { const i = here.findIndex(b => b[0] == id), [, shop, , tier, charm] = here[i]!; return { id, shop, tier, charm, genre: v.rows > 4 && GENRE.includes(id), start: start[i]! }; });
}
const now = () => work(people(), g.cells);

function draw3(level: number): Box[] {
  // a shop's own box only turns up once somebody from there plays
  const shops = BAND.slice(0, venue().rows).map(b => b[1] as string), pool = Object.entries(KINDS).filter(([id, k]) => k.from <= level && (k.sort != 'shop' || shops.some(s => ({ strings: 'strings', cowbell: 'percussion', plunger: 'brass', reed: 'woodwind', metronome: 'keys', button: 'electronic' } as Record<string, string>)[id] == s))).map(([id]) => id), out: Box[] = [];
  while (out.length < 3) { const k = pool[any(pool.length)]!; if (!out.some(o => o.k == k)) out.push({ k, level: 1 }); } return out;
}
const levelNow = () => { let l = 6; while (passesAt(l) < g.drawn) l++; return l; };

/** Goes on to a venue: more people, longer rows and the passes earned on the way. */
function go(at: number) {
  const v = LADDER[at]!, had = at ? LADDER[at - 1]!.passes : 0; g.at = at; g.passes += v.passes - had;
  for (const b of BAND.slice(0, v.rows)) if (!g.order.includes(b[0])) g.order.push(b[0]);
  g.cells = Array.from({ length: v.rows }, (_, i) => Array.from({ length: v.cols }, (_, j) => g.cells[i]?.[j] ?? null));
}
function begin(big: boolean) {
  g = { at: 0, order: [], cells: [], spare: [], passes: 0, drawn: 0, extra: 0, offer: null, big }; sel = null; go(0);
  if (big) { // what somebody has at the county fair, dropped on the board without a thought
    for (let i = 1; i < 6; i++) go(i); g.passes = 5; g.drawn = 26; const bag: Box[] = [];
    for (let i = 0; i < 26; i++) { const three = draw3(21), b = three.find(x => bag.some(y => joins(x, y))) ?? three[any(3)]!, same = bag.find(y => y.level < 3 && joins(b, y)); if (same) same.level++; else bag.push(b); }
    bag.sort(() => Math.random() - .5); g.cells = g.cells.map(r => r.map(() => bag.pop() ?? null)); g.spare = bag.slice(0, FREE);
  }
  tell = big ? 'Six people and a mess. Drag the boxes around.' : 'Use your passes. Then drag the boxes around.'; before = now().total; paint();
}

// ---- Places: "row,place" on the board, "s,3" among the spares, "p,2" for a person ----
const get = (at: string): Cell => { const [a, b] = at.split(','); return a == 's' ? g.spare[+b!] ?? null : g.cells[+a!]![+b!]!; };
const put = (at: string, box: Cell) => { const [a, b] = at.split(','); if (a == 's') { if (box) g.spare[+b!] = box; else delete g.spare[+b!]; } else g.cells[+a!]![+b!] = box; };
function move(from: string, to: string) {
  sel = null; if (from == to) return paint();
  if (from[0] == 'p' || to[0] == 'p') { if (from[0] == to[0]) { const a = +from.slice(2), b = +to.slice(2); [g.order[a], g.order[b]] = [g.order[b]!, g.order[a]!]; } return changed(); }
  if (to[0] == 's' && !get(to)) to = 's,' + g.spare.length;
  const a = get(from), b = get(to); if (!a) return paint();
  if (b && joins(a, b)) { put(to, { k: b.k, level: b.level + 1 }); put(from, null); tell = `${KINDS[b.k]!.name}, level ${b.level + 1}`; } else { put(to, a); put(from, b); tell = about(a); }
  g.spare = g.spare.filter(Boolean); changed();
}
const about = (b: Box) => { const k = KINDS[b.k]!; return `<b>${k.name}${b.level > 1 ? ' ' + b.level : ''}</b> ${k.says}`; };
/** Everything about somebody that a box can care about. */
const who = (i: number) => { const p = people()[i]!, b = BAND.find(b => b[0] == p.id)!; return `<b>${MEMBERS[p.id]!.name}</b> ${PRODUCTS[b[2]]!.name}, ${['the cheapest', 'neither cheap nor dear', 'the dearest'][p.tier]} in the shop. Charm ${p.charm}${p.genre ? ', in the genre' : ''}`; };
function changed() { const n = now().total, d = n - before; before = n; paint(); if (d) { const t = document.querySelector('#total')!; t.insertAdjacentHTML('beforeend', `<em class="${d < 0 ? 'less' : ''}">${d > 0 ? '+' : '&minus;'}${Math.abs(d)}</em>`); } }

// ---- The screen ----
const drawn = Object.fromEntries(Object.entries(PICS).map(([id, f]) => [id, sprite(24, 24, f).toDataURL()])), pic = (id: string, size: number, alt = '') => `<img class="px" src="${drawn[id] ?? artUrl(id, 0)}" width="${size}" height="${size}" alt="${alt}" draggable="false">`;
const face = (id: string, w = 42) => { const b = BAND.find(b => b[0] == id)!; return `<img class="px" src="${portraitUrl(id, MEMBERS[id]!.look, b[2], 1)}" width="${w}" height="${Math.round(w * 30 / 28)}" alt="${MEMBERS[id]!.name}" draggable="false">`; };
const cell = (b: Cell, at: string, adds: number | null) => `<button class="spot ${b ? '' : 'empty'} ${sel == at ? 'held' : ''} ${b && sel && sel[0] != 'p' && sel != at && get(sel) && joins(get(sel)!, b) ? 'same' : ''}" data-at="${at}" aria-label="${b ? `${KINDS[b.k]!.name}, level ${b.level}` : 'Empty place'}">${b ? pic(b.k, 40) + (b.level > 1 ? `<i class="lv">${b.level}</i>` : '') : ''}${adds == null || !b ? '' : b.k == 'splitter' ? '<b class="down">&#9662;</b>' : `<b class="${adds ? '' : 'none'}">${adds ? '+' + adds : 0}</b>`}</button>`;

function paint() {
  const v = venue(), w = now(), stars = starsFor(v, w.total), need = v.need[stars - 1], last = g.at == LADDER.length - 1, by = people();
  try { localStorage.setItem(KEY, JSON.stringify(g)); } catch { /* it starts again next time */ }
  document.querySelector('#play')!.innerHTML = `<div class="tabs"><button data-new="small" aria-selected="${!g.big}">New band</button><button data-new="big" aria-selected="${g.big}">Big band</button></div>
    <div class="row where">${pic(v.id, 48)}<div><h3>${v.name}</h3><span class="stars" role="img" aria-label="${stars} of 5 stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i < stars ? '' : 'off'}">${pic('star', 22)}</span>`).join('')}</span></div><div id="total"><small>Sound</small><b>${w.total}</b></div>
      <span class="meter"><span><i style="width:${need ? Math.min(100, w.total / need * 100) : 100}%"></i></span><b>${need ? `${w.total} of ${need}` : 'All five'}</b></span></div>
    <div class="rack">${by.map((p, i) => `<div class="wire" style="--n:${v.cols}"><button class="who ${sel == 'p,' + i ? 'held' : ''}" data-at="p,${i}">${face(p.id)}${p.genre ? `<i>${pic('record', 18, 'in the genre')}</i>` : ''}</button><u>${p.start}${w.from[i] ? `<em class="${w.from[i]! < 0 ? 'less' : ''}">${w.from[i]! > 0 ? '+' : '&minus;'}${Math.abs(w.from[i]!)}</em>` : ''}</u>${g.cells[i]!.map((b, j) => cell(b, `${i},${j}`, w.added[i]![j]!)).join('')}<u class="out">${w.out[i]}</u></div>`).join('')}</div>
    <div class="spare"><h3>Spare</h3><div>${g.spare.map((b, i) => cell(b, `s,${i}`, null)).join('')}${g.spare.length < FREE ? cell(null, `s,${g.spare.length}`, null) : ''}</div>${g.spare.length > 2 ? `<button class="btn alt" data-do="trade">3 for${pic('pass', 24, 'a pass')}</button>` : ''}</div>
    <div class="info" aria-live="polite">${tell}</div>
    <div class="two">${g.passes ? `<button class="btn gold" data-do="draw" ${g.spare.length >= FREE ? 'disabled' : ''}>New box<small>${pic('pass', 20)}${g.passes} left</small></button>` : `<button class="btn alt" data-do="more">One more pass<small>${g.extra ? `${g.extra} extra so far` : 'If you are stuck'}</small></button>`}
      ${last ? `<button class="btn hot" disabled>${stars >= OPENS ? 'You did it!' : 'The last one'}</button>` : `<button class="btn hot" data-do="next" ${stars >= OPENS ? '' : 'disabled'}>${stars >= OPENS ? 'Next venue' : '4 stars needed'}<small>${LADDER[g.at + 1]!.name}</small></button>`}</div>
    ${g.offer ? `<div id="shade"></div><section id="sheet"><div class="top"><h2>Keep one</h2><span class="tag">${by.map(p => face(p.id, 28)).join('')}</span></div><div class="picks">${g.offer.map((b, i) => `<button class="pick" data-take="${i}">${pic(b.k, 72)}<b>${KINDS[b.k]!.name}</b><small>${KINDS[b.k]!.says}</small>${[...g.cells.flat(), ...g.spare].some(x => x && joins(x, b)) ? '<span class="have">You have one</span>' : ''}</button>`).join('')}</div></section>` : ''}`;
}

const root = document.querySelector<HTMLElement>('#play')!;
root.addEventListener('click', e => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!t) return; const { do: act, new: fresh, take } = t.dataset;
  if (fresh) return begin(fresh == 'big');
  if (take) { const b = g.offer![+take]!; g.offer = null; g.passes--; g.drawn++; g.spare.push(b); sel = null; tell = about(b); return changed(); }
  if (act == 'draw') { g.offer = draw3(levelNow()); return paint(); }
  if (act == 'more') { g.passes++; g.extra++; return paint(); }
  if (act == 'trade') { g.spare.sort((a, b) => a.level - b.level).splice(0, 3); g.passes++; sel = null; return changed(); }
  if (act == 'next') { go(g.at + 1); sel = null; tell = venue().rows > LADDER[g.at - 1]!.rows ? `${MEMBERS[g.order.at(-1)!]!.name} joins, and brings a row.` : 'More passes, and a pickier crowd.'; before = now().total; return paint(); }
  // a tap, or Enter: pick something up, then say where it goes
  const at = t.dataset.at; if (!at || dragged) return;
  if (sel) return move(sel, at);
  if (at[0] == 'p' || get(at)) { sel = at; tell = at[0] == 'p' ? who(+at.slice(2)) : about(get(at)!); paint(); }
});
let drag: { at: string; x: number; y: number; ghost: HTMLElement | null } | null = null, dragged = false;
root.addEventListener('pointerdown', e => { dragged = false; const t = (e.target as HTMLElement).closest<HTMLElement>('[data-at]'); if (t && (t.dataset.at![0] == 'p' || get(t.dataset.at!))) drag = { at: t.dataset.at!, x: e.clientX, y: e.clientY, ghost: null }; });
addEventListener('pointermove', e => {
  if (!drag) return; if (!drag.ghost) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const from = root.querySelector(`[data-at="${drag.at}"]`)!; dragged = true; sel = null; drag.ghost = document.createElement('div'); drag.ghost.id = 'ghost'; drag.ghost.append(from.querySelector('img')!.cloneNode()); document.body.append(drag.ghost); from.classList.add('lifted'); if (drag.at[0] != 'p') { tell = about(get(drag.at)!); root.querySelector('.info')!.innerHTML = tell; for (const s of root.querySelectorAll<HTMLElement>('[data-at]')) { const b = s.dataset.at![0] == 'p' || s.dataset.at == drag.at ? null : get(s.dataset.at!); if (b && joins(b, get(drag.at)!)) s.classList.add('same'); } } }
  drag.ghost.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 44}px)`;
  const over = under(e); root.querySelectorAll('.over').forEach(x => x.classList.remove('over')); over?.classList.add('over');
});
const under = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest<HTMLElement>('[data-at]')).find(x => x && (x.dataset.at![0] == 'p') == (drag!.at[0] == 'p')) ?? null;
addEventListener('pointerup', e => { const d = drag; if (d?.ghost) { d.ghost.remove(); const to = under(e); drag = null; move(d.at, to?.dataset.at ?? d.at); setTimeout(() => { dragged = false; }); } drag = null; });
addEventListener('pointercancel', () => { drag?.ghost?.remove(); drag = null; dragged = false; paint(); });

let saved: Game | null = null; try { saved = JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { /* a new one */ }
if (saved?.order?.length && saved.cells.length == LADDER[saved.at]?.rows) { g = saved; before = now().total; tell = 'Where you left off.'; paint(); } else begin(false);
