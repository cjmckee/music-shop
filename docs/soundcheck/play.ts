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
import { DEPARTMENTS, PRODUCTS } from '../../src/content/departments.ts';
import { GENRES } from '../../src/content/genres.ts';
import { PICS } from './boxes.ts';
import { join, joins, KINDS, LADDER, passesAt, starsFor, TOP, work, type Box, type Cell, type Person } from './rules.ts';

/** Who, their shop, what they play at first, and their share of what the band brings. */
const BAND = [['dot', 'strings', 'ukulele', 1.2], ['moe', 'percussion', 'bongos', 1], ['gus', 'brass', 'tuba', 1.1], ['wim', 'woodwind', 'sax', 1], ['cosima', 'keys', 'grand', .9], ['vee', 'electronic', 'synth', .8]] as const;
const FREE = 6, OPENS = 4, sells = (shop: string) => DEPARTMENTS.find(d => d.id == shop)!.products.map(p => p.id);

const root = document.querySelector<HTMLElement>('#play')!;
interface Game { at: number; order: string[]; plays: Record<string, string>; cells: Cell[][]; spare: Box[]; passes: number; drawn: number; extra: number; offer: Box[] | null; big: boolean; heard?: string[] }
let g: Game, sel: string | null = null, tell = '', before = 0, /** The spares picked to trade in, while somebody is picking. */ giving: number[] | null = null, /** The cat has just spoken, and waits for something to happen. */ rest = false;
const any = (n: number) => Math.floor(Math.random() * n), KEY = 'sound-check-try-2';
const venue = () => LADDER[g.at]!;
function people(v = venue()): Person[] {
  const here = BAND.slice(0, v.rows), all = here.reduce((n, b) => n + b[3], 0), start = here.map(b => Math.round(v.people * b[3] / all)), style = genre(); start[0]! += v.people - start.reduce((n, x) => n + x, 0);
  return g.order.map(id => { const i = here.findIndex(b => b[0] == id), shop = here[i]![1]; return { id, shop, tier: sells(shop).indexOf(g.plays[id]!), charm: MEMBERS[id]!.charm, genre: !!style?.plays.includes(g.plays[id]!), start: start[i]! }; });
}
/** The biggest one they can play as they stand there, as in the game. */
const genre = () => GENRES.filter(x => x.plays.every(p => g.order.some(id => g.plays[id] == p))).sort((a, b) => b.plays.length - a.plays.length)[0] ?? null;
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
  for (const b of BAND.slice(0, v.rows)) if (!g.order.includes(b[0])) { g.order.push(b[0]); g.plays[b[0]] = b[2]; }
  g.cells = Array.from({ length: v.rows }, (_, i) => Array.from({ length: v.cols }, (_, j) => g.cells[i]?.[j] ?? null));
}
function begin(big: boolean) {
  rest = false;  const heard = big ? g?.heard ?? ['pass'] : []; giving = null;
  g = { at: 0, order: [], plays: {}, cells: [], spare: [], passes: 0, drawn: 0, extra: 0, offer: null, big, heard: big ? [...new Set(['pass', ...heard])] : [] }; sel = null; go(0);
  if (big) { // what somebody has at the county fair, dropped on the board without a thought
    for (let i = 1; i < 6; i++) go(i); g.passes = 4; g.drawn = 16; const bag: Box[] = [], by = people(), places = g.cells.flatMap((r, i) => r.map((_, j) => [i, j] as const));
    // every box was picked by somebody sensible, and only then did they all fall off
    for (let i = 0; i < 16; i++) {
      let best = -1e9, done = () => {};
      for (const b of draw3(21)) for (const [y, x] of places) {
        const was = g.cells[y]![x]!; if (was && !joins(b, was)) continue; const next = was ? join(was) : b; g.cells[y]![x] = next;
        const n = work(by, g.cells).total + Math.random() / 2; g.cells[y]![x] = was; if (n > best) { best = n; done = () => { g.cells[y]![x] = next; }; }
      } done();
    }
    bag.push(...g.cells.flat().filter(b => b != null));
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
  if (b && joins(a, b)) { put(to, join(b)); put(from, null); tell = about(join(b)); } else { put(to, a); put(from, b); tell = about(a); }
  g.spare = g.spare.filter(Boolean); changed();
}
const LV = (b: Box) => `<i class="lv ${b.level == TOP ? 'top' : ''}">Lv ${b.level}</i>`;
const about = (b: Box) => { const k = KINDS[b.k]!; return `<b>${k.name}</b> ${b.level > 1 ? LV(b) : ''}<span>${k.says[b.level - 1]}</span>`; };
const boxes = () => [...g.cells.flat(), ...g.spare].filter(b => b != null);
/** What comes out when it is joined, if there is another one like it. */
const twin = (b: Box) => boxes().some(x => x != b && joins(x, b)) ? join(b) : null;
/** Everything about somebody that a box can care about. */
const who = (i: number) => { const p = people()[i]!, plays = g.plays[p.id]!; return `<b>${MEMBERS[p.id]!.name}</b> Charm ${p.charm}<span class="swap">${sells(p.shop).map(x => `<button data-play="${p.id},${x}" aria-pressed="${x == plays}" aria-label="${PRODUCTS[x]!.name}">${pic(x, 34)}</button>`).join('')}</span>`; };
function changed() { rest = false; const n = now().total, d = n - before; before = n; paint(); if (d) { const t = document.querySelector('#total')!; t.insertAdjacentHTML('beforeend', `<em class="${d < 0 ? 'less' : ''}">${d > 0 ? '+' : '&minus;'}${Math.abs(d)}</em>`); } }

// ---- The screen ----
const drawn = Object.fromEntries(Object.entries(PICS).map(([id, f]) => [id, sprite(24, 24, f).toDataURL()])), pic = (id: string, size: number, alt = '') => `<img class="px" src="${drawn[id] ?? artUrl(id, 0)}" width="${size}" height="${size}" alt="${alt}" draggable="false">`;
const face = (id: string, w = 42) => `<img class="px" src="${portraitUrl(id, MEMBERS[id]!.look, g.plays[id]!, 1)}" width="${w}" height="${Math.round(w * 30 / 28)}" alt="${MEMBERS[id]!.name}" draggable="false">`;
const cell = (b: Cell, at: string, adds: number | null) => `<button class="spot ${b ? '' : 'empty'} ${sel == at ? 'held' : ''} ${b && sel && sel[0] != 'p' && sel != at && get(sel) && joins(get(sel)!, b) ? 'same' : ''}" data-at="${at}" aria-label="${b ? `${KINDS[b.k]!.name}${b.level > 1 ? `, level ${b.level}` : ''}` : 'Empty place'}">${b ? pic(b.k, 40) + (b.level > 1 ? LV(b) : '') : ''}${adds == null || !b ? '' : b.k == 'splitter' ? '<b class="down">&#9662;</b>' : `<b class="${adds ? '' : 'none'}">${adds ? '+' + adds : 0}</b>`}</button>`;

/** What is in hand decides what turns green. A spare has nothing to gain from another place on the shelf. */
const carries = (at: string) => at[0] == 'p' ? 'people' : at[0] == 's' ? 'carry' : 'carry down';

function paint() {
  const v = venue(), w = now(), stars = starsFor(v, w.total), need = v.need[stars - 1], last = g.at == LADDER.length - 1, by = people(), style = genre(), held = sel && sel[0] != 'p' ? get(sel) : null;
  try { localStorage.setItem(KEY, JSON.stringify(g)); } catch { /* it starts again next time */ }
  root.className = sel ? carries(sel) : ''; root.innerHTML = `<div class="tabs"><button data-new="small" aria-selected="${!g.big}">New band</button><button data-new="big" aria-selected="${g.big}">Big band</button></div>
    <div class="row where">${pic(v.id, 48)}<div><h3>${v.name}</h3><span class="stars" role="img" aria-label="${stars} of 5 stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i < stars ? '' : 'off'}">${pic('star', 22)}</span>`).join('')}</span></div><div id="total"><small>Sound</small><b>${w.total}</b></div>
      <span class="meter"><span><i style="width:${need ? Math.min(100, w.total / need * 100) : 100}%"></i></span><b>${need ? `${w.total} of ${need}` : 'All five'}</b></span></div>
    <div class="rack">${v.rows > 2 ? `<div class="style">${pic('record', 22)}${style ? style.name : 'No genre'}</div>` : ''}${by.map((p, i) => `<div class="wire" style="--n:${v.cols}"><button class="who ${sel == 'p,' + i ? 'held' : ''}" data-at="p,${i}">${face(p.id)}${p.genre ? `<i>${pic('record', 18, 'in the genre')}</i>` : ''}</button><u>${p.start}${w.from[i] ? `<em class="${w.from[i]! < 0 ? 'less' : ''}">${w.from[i]! > 0 ? '+' : '&minus;'}${Math.abs(w.from[i]!)}</em>` : ''}</u>${g.cells[i]!.map((b, j) => cell(b, `${i},${j}`, w.added[i]![j]!)).join('')}<u class="out">${w.out[i]}</u></div>`).join('')}</div>
    <div class="spare"><h3>Spare</h3><div>${Array.from({ length: FREE }, (_, i) => cell(g.spare[i] ?? null, `s,${i}`, null)).join('')}</div></div>
    <div class="info" aria-live="polite">${tell}${held && twin(held) ? `<span class="then">${LV(twin(held)!)} ${KINDS[held.k]!.says[twin(held)!.level - 1]}</span>` : ''}</div>
    <div class="two">${giving ? `<button class="btn alt" data-do="keep">Keep them</button><button class="btn gold" data-do="trade" ${giving.length == 3 ? '' : 'disabled'}>Trade ${giving.length} of 3<small>${pic('pass', 20)}for a pass</small></button></div>` : `${g.spare.length >= FREE ? `<button class="btn gold" data-do="give">Shelf full<small>Trade 3 for ${pic('pass', 20, 'a pass')}</small></button>` : g.passes ? `<button class="btn gold" data-do="draw">New box<small>${pic('pass', 20)}${g.passes} left</small></button>` : g.spare.length > 2 ? `<button class="btn gold" data-do="give">Trade 3<small>${pic('pass', 20)}for a pass</small></button>` : `<button class="btn alt" data-do="more">One more pass<small>${g.extra ? `${g.extra} extra so far` : 'If you are stuck'}</small></button>`}
      ${last ? `<button class="btn hot" disabled>${stars >= OPENS ? 'You did it!' : 'The last one'}</button>` : `<button class="btn hot" data-do="next" ${stars >= OPENS ? '' : 'disabled'}>${stars >= OPENS ? 'Next venue' : '4 stars needed'}<small>${LADDER[g.at + 1]!.name}</small></button>`}</div>`}
    ${g.offer ? `<div id="shade"></div><section id="sheet"><div class="top"><h2>Keep one</h2><span class="tag">${by.map(p => face(p.id, 28)).join('')}</span></div><div class="picks">${g.offer.map((b, i) => `<button class="pick" data-take="${i}">${pic(b.k, 72)}<b>${KINDS[b.k]!.name}</b><small>${KINDS[b.k]!.says[0]}</small>${twin(b) ? `<span class="have">Makes Lv ${twin(b)!.level}</span>` : ''}</button>`).join('')}</div></section>` : ''}`;
  if (giving) root.querySelectorAll('[data-at^="s,"]').forEach((s, i) => { if (g.spare[i]) s.classList.add(giving!.includes(i) ? 'gone' : 'give'); });
  catSays();
}

// ---- The cat, as in src/ui/cat.tsx ----
interface Tip { text: string; reply: string; at: () => Element | null | undefined; now: () => boolean; /** Also with a box in hand. */ held?: true }
const TIPS: Record<'join' | 'pass' | 'move', Tip> = {
  /** The first time two boxes can be joined, most often with the second one in hand. */
  join: { text: 'You have two of these! Put one on the other and it gets better. Level 3 is the best there is, not counting me.', reply: 'Join them', held: true, now: () => boxes().some(twin) && (!sel || !!root.querySelector('.same')),
    at: () => root.querySelector('.same') ?? [...root.querySelectorAll<HTMLElement>('[data-at]')].find(x => x.dataset.at![0] != 'p' && get(x.dataset.at!) && twin(get(x.dataset.at!)!)) },
  /** With the first pass. */
  pass: { text: 'A fan sent a pass. It buys a box, and boxes make the band louder. I prefer them empty.', reply: 'One box, please', at: () => root.querySelector('.two .gold'), now: () => g.passes > 0 && !g.drawn },
  /** Once two boxes are plugged in and nothing is in hand. */
  move: { text: 'Nothing is glued down. Move a box and watch its number. I do this with glasses.', reply: 'Let me try', at: () => root.querySelector('.rack'), now: () => g.cells.flat().filter(Boolean).length > 1 },
};
function catSays() {
  const id = (Object.keys(TIPS) as (keyof typeof TIPS)[]).find(id => !g.heard?.includes(id) && TIPS[id].now()); if (!id || rest || sel && !TIPS[id].held || g.offer || giving) return;
  const t = TIPS[id], thing = t.at(); if (!thing) return; thing.scrollIntoView({ block: 'nearest' }); const r = thing.getBoundingClientRect(), left = root.getBoundingClientRect().left;
  root.insertAdjacentHTML('beforeend', `<div class="cat ${r.top + r.height / 2 > innerHeight * .55 ? 'high' : ''}"><i class="light" style="left:${r.left - left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px"></i><section role="dialog" aria-modal="true" aria-label="The cat">${pic('cat', 96)}<p>${t.text}</p><button class="btn wide" data-heard="${id}">${t.reply}</button></section></div>`);
  root.querySelector<HTMLElement>('.cat button')!.focus({ preventScroll: true });
}

root.addEventListener('click', e => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!t) { if (sel && !dragged) { sel = null; paint(); } return; } const { do: act, new: fresh, take, play, heard } = t.dataset;
  if (heard) { (g.heard ??= []).push(heard); rest = true; return paint(); }
  if (play) { const [id, x] = play.split(','); g.plays[id!] = x!; tell = who(g.order.indexOf(id!)); return changed(); }
  if (fresh) return begin(fresh == 'big');
  if (take) { const b = g.offer![+take]!; g.offer = null; g.passes--; g.drawn++; g.spare.push(b); /* straight into the hand, so the board shows where it can go */ sel = `s,${g.spare.length - 1}`; tell = about(b); return changed(); }
  if (act == 'draw') { g.offer = draw3(levelNow()); sel = null; return paint(); }
  if (act == 'more') { g.passes++; g.extra++; return paint(); }
  if (act == 'give') { giving = []; sel = null; tell = 'Which three can go?'; return paint(); }
  if (act == 'keep') { giving = null; tell = ''; return paint(); }
  if (act == 'trade') { g.spare = g.spare.filter((_, i) => !giving!.includes(i)); giving = null; g.passes++; tell = 'One pass, good as new.'; return changed(); }
  if (act == 'next') { go(g.at + 1); sel = null; tell = venue().rows > LADDER[g.at - 1]!.rows ? `${MEMBERS[g.order.at(-1)!]!.name} joins, and brings a row.` : 'More passes, and a pickier crowd.'; before = now().total; return paint(); }
  // a tap, or Enter: pick something up, then say where it goes
  const at = t.dataset.at; if (!at || dragged) return;
  if (giving) { const i = +at.slice(2); if (at[0] != 's' || !g.spare[i]) return; if (giving.includes(i)) giving = giving.filter(x => x != i); else if (giving.length < 3) giving.push(i); tell = about(g.spare[i]!); return paint(); }
  if (sel) return move(sel, at);
  if (at[0] == 'p' || get(at)) { sel = at; tell = at[0] == 'p' ? who(+at.slice(2)) : about(get(at)!); paint(); }
});
let drag: { at: string; x: number; y: number; ghost: HTMLElement | null } | null = null, dragged = false;
root.addEventListener('pointerdown', e => { dragged = false; if (giving) return; const t = (e.target as HTMLElement).closest<HTMLElement>('[data-at]'); if (t && (t.dataset.at![0] == 'p' || get(t.dataset.at!))) drag = { at: t.dataset.at!, x: e.clientX, y: e.clientY, ghost: null }; });
addEventListener('pointermove', e => {
  if (!drag) return; if (!drag.ghost) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; const from = root.querySelector(`[data-at="${drag.at}"]`)!; dragged = true; sel = null; drag.ghost = document.createElement('div'); drag.ghost.id = 'ghost'; drag.ghost.append(from.querySelector('img')!.cloneNode()); document.body.append(drag.ghost); from.classList.add('lifted'); root.className = carries(drag.at); if (drag.at[0] != 'p') { tell = about(get(drag.at)!); root.querySelector('.info')!.innerHTML = tell; for (const s of root.querySelectorAll<HTMLElement>('[data-at]')) { const b = s.dataset.at![0] == 'p' || s.dataset.at == drag.at ? null : get(s.dataset.at!); if (b && joins(b, get(drag.at)!)) s.classList.add('same'); } } }
  drag.ghost.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 44}px)`;
  const over = under(e); root.querySelectorAll('.over').forEach(x => x.classList.remove('over')); over?.classList.add('over');
});
const under = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest<HTMLElement>('[data-at]')).find(x => x && (x.dataset.at![0] == 'p') == (drag!.at[0] == 'p')) ?? null;
addEventListener('pointerup', e => { const d = drag; if (d?.ghost) { d.ghost.remove(); const to = under(e); drag = null; move(d.at, to?.dataset.at ?? d.at); setTimeout(() => { dragged = false; }); } drag = null; });
addEventListener('pointercancel', () => { drag?.ghost?.remove(); drag = null; dragged = false; paint(); });

let saved: Game | null = null; try { saved = JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { /* a new one */ }
if (saved?.order?.length && saved.plays && saved.cells.length == LADDER[saved.at]?.rows) { g = saved; for (const b of boxes()) b.level = Math.min(TOP, b.level); before = now().total; tell = 'Where you left off.'; paint(); } else begin(false);
// what is lit up has to be measured again when the letters arrive or the window changes
const again = () => { if (root.querySelector('.cat')) paint(); }; document.fonts.ready.then(again); addEventListener('resize', again);
