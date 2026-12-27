/** @jsxImportSource preact */
// Mock screens for city venues and tours, built from the game's own screens, art and rules. See README.md.
// Run `npm run dev` and open /docs/tours/screens.html#tours (or any other name in SCREENS). Add ?plain to leave out the buttons on top.
import './art.ts';
import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-800.css';
import '../../src/styles.css';
import './screens.css';
import { render, type ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { INK } from '../../src/art/draw.ts';
import { art, artUrl, crowdUrl } from '../../src/art/sprites.ts';
import { MEMBERS } from '../../src/content/band.ts';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { FAME_CROWD, FAME_LEVELS, FAME_SPEED } from '../../src/content/fame.ts';
import { FINDS, FOUND } from '../../src/content/finds.ts';
import { GOALS } from '../../src/content/goals.ts';
import { OPENS_NEXT, VENUES } from '../../src/content/venues.ts';
import { Crowd } from '../../src/scene/crowd.ts';
import { Garage } from '../../src/scene/garage.ts';
import { drawStreet, GARAGE, GROUND } from '../../src/scene/street.ts';
import { arrange, formBand, lineup, reward, starsAt } from '../../src/sim/band.ts';
import { fameLevel, newDept, newGame } from '../../src/sim/state.ts';
import { state } from '../../src/store.ts';
import { BandPanel, Portrait, ReviewSheet, ShowsSheet } from '../../src/ui/band.tsx';
import { Collection } from '../../src/ui/finds.tsx';
import { Act, Fame, FameGain, Gets, Pic, Stars, Title } from '../../src/ui/bits.tsx';
import { duration, money } from '../../src/ui/format.ts';
import { CARDS_A_TRIP, NEW_VENUES, ROUTES, type Route } from './tours.ts';
import { cardUrl } from './cards.ts';

// ---- somebody who has nearly everything

const s = newGame(0); s.fame = 47_600_000; s.cash = 63_400_000; s.goal.index = GOALS.length; s.depts = DEPARTMENTS.map(d => { const x = newDept(d.id, 8); x.staff = 3; x.shelves.forEach(sh => { sh.open = true; sh.stock = 120; sh.grade = 3; }); return x; }); s.kiosk = { snacks: 5, benches: 4, lamps: 3 };
s.finds.owned = FINDS.map(f => f.product).filter(p => !['harp', 'synth'].includes(p)); formBand(s, 'Slightly Flat');
const b = s.band!; b.spots = 6; b.venues = VENUES.length; b.slots = 5; b.goal = 99; b.gear = { bus: 5, amps: 5, posters: 5 }; b.stats.shows = 90; b.genres = ['picnic', 'campfire', 'garage', 'goat', 'swamp', 'parade', 'lounge']; b.songs = ['Mild Thunder', 'The Fridge Hum', 'Soup Weather', 'Goose on a Train', 'Left Sock'].map((name, i) => ({ name, stars: i < 3 ? 5 : 4, plays: [1, 3, 8, 2, 4][i]! })); b.members.forEach(m => { m.skill = 5; }); arrange(s, lineup(s, null));
Object.assign(state, s);

/** How many postcards of each route are here, the trip that is on, and how far it is. */
const cards: Record<string, number> = { lake: 4, coast: 2, long: 0 }; let trip: Route | null = ROUTES[1]!, done = .3, shown: [Route, number] = [ROUTES[1]!, 2];
/** What pays the most fame now. A tour is worth some of those. */
const best = () => VENUES.slice(0, b.venues).map(v => reward(b, v, starsAt(b, v))).sort((x, y) => y.fame - x.fame)[0]!;
const tidy = (n: number) => { const k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 2); return Math.round(n / k) * k; };
const pays = (r: Route) => { const p = best(); return { cash: tidy(p.cash), fame: tidy(p.fame * r.shows) }; };
const opened = (r: Route) => VENUES.findIndex(v => v.id == r.opens) < b.venues - 1 || r.id != 'long';

// ---- pieces

/** The clock with hours in words, for anything as long as a tour. */
const Hours = ({ s }: { s: number }) => <span class="time"><svg viewBox="0 0 9 9" width="11" height="11"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd" /></svg>{s % 3600 < 60 && s >= 3600 ? Math.round(s / 3600) + ' h' : duration(s)}</span>;

const Kinds = ({ on, children }: { on: 'shows' | 'tours'; children: ComponentChildren }) => <div class="kinds">{children}<div class="tabs" role="tablist"><button role="tab" aria-selected={on == 'shows'} data-to="shows">Shows</button><button role="tab" aria-selected={on == 'tours'} data-to="tours">Tours</button></div></div>;
const Tours = () => <Kinds on="tours"><Title>Play a show</Title><div class="ladder">{ROUTES.map(r => { const p = pays(r), v = VENUES.find(v => v.id == r.opens)!;
  return opened(r) ? <div class="row route" key={r.id}><Pic id={r.id} /><div><h3>{r.name}</h3><span class="cards" role="img" aria-label={`${cards[r.id]} of ${r.cards.length} postcards`}>{r.cards.map((_, i) => <u key={i} class={i < cards[r.id]! ? 'on' : ''} />)}</span><small class="earns">{money(p.cash)}<Fame n={p.fame} /></small></div><button class="btn act hot" data-leave={r.id}>Go<small><Hours s={r.hours * 3600} /></small></button></div>
    : <div class="row route shut" key={r.id}><Pic id={r.id} locked /><div><h3>{r.name}</h3></div><button class="btn act" disabled><span class="key">{Array.from({ length: OPENS_NEXT }, (_, n) => <Pic key={n} id="star" size={20} />)}</span><small>{v.name}</small></button></div>; })}</div></Kinds>;
const Mail = ({ route: r, i }: { route: Route; i: number }) => <div class="mail"><img class="px" src={cardUrl(r.id, i)} alt="" /><div><span>{r.cards[i]!.text}</span><span class="stamp"><Portrait id={r.cards[i]!.from} size={44} />{MEMBERS[r.cards[i]!.from]!.name}</span></div></div>;
const CardSheet = () => <><Title>{shown[0].name}</Title><Mail route={shown[0]} i={shown[1]} /><button class="btn wide" data-to="cards">Into the Book</button></>;
const Back = () => { const r = trip ?? ROUTES[1]!, p = pays(r); return <><h2 id="sheet-title">The band is back!</h2><Mail route={r} i={Math.min(r.cards.length, Math.max(CARDS_A_TRIP, cards[r.id]!)) - 1} /><div class="gain"><div class="pay">+{money(p.cash)}</div><div class="pay"><FameGain n={p.fame} /></div></div><button class="btn wide stick" data-unload>Unload the bus</button></>; };
const FROM = 26, Levels = () => { const now = fameLevel(state.fame), up = now - FROM; return <><h2 id="sheet-title">Fame level {now}!</h2><div class="levels"><Pic id="fame" size={72} /><b><small>{FROM}</small><i class="to" />{now}</b></div>
  <div class="row perk"><Pic id="coin" /><h3>Sales</h3><b>+{Math.round(up * FAME_SPEED * 100)}%</b></div><div class="row perk"><img class="px" src={crowdUrl()} width={42} height={42} alt="" /><h3>Customers</h3><b>+{Math.round(up * FAME_CROWD * 100)}%</b></div><button class="btn wide" data-to="street">Wave to everybody</button></>; };
const Postcards = () => <>{ROUTES.map(r => <div class="wall" key={r.id}><div class="top"><h3>{r.name}</h3><span>{cards[r.id]} / {r.cards.length}</span></div><div>{r.cards.slice(0, Math.max(3, Math.ceil(cards[r.id]! / 3) * 3)).map((c, i) => i < cards[r.id]! ? <button key={i} data-card={`${r.id}.${i}`} aria-label={c.text}><img class="px" src={cardUrl(r.id, i)} alt="" /></button> : <button key={i} disabled aria-label="Not here yet" />)}</div></div>)}</>;
const Book = ({ on }: { on: 'finds' | 'cards' }) => <section class="book"><div class="tabs pages four" role="tablist"><button role="tab" aria-selected={false}>Goals</button><button role="tab" aria-selected={on == 'finds'} data-to="finds">Finds</button><button role="tab" aria-selected={false}>Albums</button><button role="tab" aria-selected={on == 'cards'} data-to="cards">Postcards</button></div>{on == 'cards' ? <Postcards /> : <Collection />}</section>;

/** The way there, with the bus on it. */
const Trip = () => { const r = trip!; return <button class="trip" data-skip><h3>{r.name}</h3><Hours s={r.hours * 3600 * (1 - done)} /><span class="road">{[.5, 1].map(at => <img key={at} class={'px stop' + (done >= at ? '' : ' off')} src={artUrl('postcard')} width={26} height={26} style={{ left: at * 100 + '%' }} alt="" />)}<img class="px" src={artUrl('bus')} width={34} height={34} style={{ left: done * 100 + '%' }} alt="" /></span></button>; };
const onTour = () => { b.show = trip ? { venue: 'concert', stars: 5, total: trip.hours * 3600, left: trip.hours * 3600 * (1 - done) } : null; };

function Street({ mail }: { mail: boolean }) {
  const at = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = at.current!, dpr = Math.min(devicePixelRatio || 1, 3); c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr;
    const k = Math.max(1, Math.floor(c.width / 178)), g = c.getContext('2d')!, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), gy = h - GROUND, cam = GARAGE - (w - 100) / 2, R = (x: number, y: number, w: number, h: number, color: string) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; const old = VENUES[7]!.sign; if (trip) VENUES[7]!.sign = trip.sign; onTour();
    drawStreet({ g, w, h, time: 1, dt: 0, cam, hour: 12, still: true, state, crowd: new Crowd(false, 8, 12), hits: [], crateHits: [], taps: {} as never, fx: { crates: new Map(), shelving: new Map(), vans: [], building: null } }); VENUES[7]!.sign = old;
    // the mailbox stands beside the door, and the flag is up when there is something in it
    if (trip) { const x = Math.round(GARAGE - cam) + 100; g.drawImage(art('mailbox'), x, gy - 25, 26, 26); if (mail) { R(x - 1, gy - 58, 28, 26, INK); R(x, gy - 57, 26, 24, '#ffe08a'); R(x + 11, gy - 33, 4, 3, INK); g.drawImage(art('postcard'), x + 1, gy - 57); } }
  }, []);
  return <canvas ref={at} data-to={mail ? 'card' : 'away'} />;
}
const Inside = () => { const at = useRef<HTMLCanvasElement>(null); useEffect(() => { onTour(); const real = b.members; if (b.show) b.members = real.map(m => ({ ...m, stage: true })); new Garage(at.current!, {} as never).draw(state); b.members = real; }); return <canvas ref={at} class="garage" />; };

// ---- the screens

interface Screen { label: string; tab: 'shop' | 'band' | 'book'; page?: 'finds' | 'cards'; mail?: boolean; home?: boolean; over?: () => ComponentChildren }
const SCREENS: Record<string, Screen> = {
  levels: { label: 'More levels', tab: 'shop', home: true, over: () => <Levels /> },
  shows: { label: 'New venues', tab: 'band', home: true, over: () => <Kinds on="shows"><ShowsSheet /></Kinds> },
  review: { label: 'A review', tab: 'band', home: true, over: () => { const v = NEW_VENUES[2]!, r = reward(b, v, 4); return <ReviewSheet result={{ venue: v, stars: 4, ...r, improved: [], rush: null, opened: null, found: null, flyer: null } as never} />; } },
  tours: { label: 'Tours', tab: 'band', home: true, over: () => <Tours /> },
  away: { label: 'On the way', tab: 'band' },
  street: { label: 'Mail', tab: 'shop', mail: true },
  card: { label: 'A postcard', tab: 'shop', over: () => <CardSheet /> },
  back: { label: 'Back home', tab: 'band', over: () => <Back /> },
  cards: { label: 'The Book', tab: 'book', page: 'cards' },
  finds: { label: '', tab: 'book', page: 'finds' },
  all: { label: 'All texts', tab: 'shop' },
};
const name = () => location.hash.slice(1) in SCREENS ? location.hash.slice(1) : 'tours', TOUR = !location.search.includes('plain');

const All = () => <div class="every"><h1>New venues</h1>{NEW_VENUES.map(v => <div key={v.id}><div class="row" style="grid-template-columns:auto 1fr"><Pic id={v.id} /><div><h3>{v.name}</h3><small class="earns">{money(v.cash)}<Fame n={v.fame} /></small></div></div><div class="rev">{v.reviews.map(([line, who], i) => <p key={i}><Stars n={i + 1} /><br />"{line}"<br /><small>{who}</small></p>)}</div></div>)}
  <h1>Postcards</h1>{ROUTES.map(r => <div key={r.id}><h2>{r.name}</h2><div class="six">{r.cards.map((_, i) => <Mail key={i} route={r} i={i} />)}</div></div>)}</div>;
function App() {
  const id = name(), sc = SCREENS[id]!; if (id == 'all') return <All />;
  if (sc.home) b.show = null; else { trip ??= ROUTES[1]!; onTour(); }
  const level = fameLevel(state.fame), from = FAME_LEVELS[level - 1]!, to = FAME_LEVELS[level]!;
  return <main id="game" class="has-tabs"><header id="hud"><div id="cash"><Pic id="coin" size={28} /><b>{money(state.cash)}</b></div><div id="fame"><Pic id="fame" size={28} /><div><b>Fame level {level}</b><i class="bar"><s style={{ width: (state.fame - from) / (to - from) * 100 + '%' }} /></i></div></div><button id="settings"><Pic id="gear" size={28} /></button></header>
    <div id="scene">{sc.tab == 'band' ? <Inside key={id} /> : sc.tab == 'shop' ? <Street key={id} mail={!!sc.mail || id == 'card'} /> : <Book on={sc.page!} />}</div>
    {sc.tab == 'band' ? <div class={'panel' + (b.show ? ' touring' : '')}><BandPanel />{b.show && <Trip />}</div> : sc.tab == 'shop' ? <button id="goal" class="guide"><Pic id="star" size={28} /><span><b>Find all 24 things for the Book</b><Gets cash={1e7} fame={5000} have={22} need={24} done={false} /></span></button> : <span />}
    <nav id="tabs">{([['shop', 'Shop', 'crate', 'street'], ['band', 'Band', 'note', 'away'], ['book', 'Book', 'album', 'cards']] as const).map(([k, n, i, go]) => <button key={k} class={k == sc.tab ? 'on' : ''} data-to={go}><Pic id={i} size={26} />{n}</button>)}</nav>
    {sc.over && <><div id="shade" /><section id="sheet" key={id} style="animation:none">{sc.over()}</section></>}</main>;
}

/** Big numbers of fame and people, the way the game would write them from now on. */
function shorten(at: Element) {
  const walk = document.createTreeWalker(at, NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) n.textContent = n.textContent!.replace(/^\d{1,3}(,\d{3}){2,}$/, x => { const m = +x.replaceAll(',', '') / 1e6; return (m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : String(Math.round(m))) + 'M'; }).replace(/^1000k$/, '1M');
}

function show() {
  const id = name(), app = document.getElementById('app')!; app.className = id == 'all' ? 'all' : '';
  if (TOUR) { document.body.className = 'tour'; let bar = document.getElementById('tour'); if (!bar) { bar = document.createElement('nav'); bar.id = 'tour'; document.body.prepend(bar); } bar.innerHTML = Object.entries(SCREENS).filter(([, x]) => x.label).map(([k, x]) => `<a href="#${k}" class="${k == id ? 'on' : ''}">${x.label}</a>`).join(''); const on = bar.querySelector<HTMLElement>('.on'); if (on) bar.scrollLeft = on.offsetLeft - innerWidth / 2 + on.offsetWidth / 2; }
  render(null, app); render(<App />, app); shorten(app); document.body.dataset.ready = '1';
}
const go = (to: string) => { if (name() == to) show(); else location.hash = to; };
// the real screens would start the real game, so every tap is caught here first
addEventListener('click', e => {
  const t = (e.target as Element).closest<HTMLElement>('[data-to],[data-leave],[data-skip],[data-card],[data-unload],#shade,.x,button'); if (!t || t.closest('#tour')) return; e.stopPropagation(); if (name() == 'all') return;
  if (t.dataset.leave) { trip = ROUTES.find(r => r.id == t.dataset.leave)!; done = .06; go('away'); }
  // in the mock, a tap on the road skips ahead
  else if ('skip' in t.dataset) { if (done < .5) { done = .55; if (cards[trip!.id]! < 6) cards[trip!.id]!++; shown = [trip!, cards[trip!.id]! - 1]; go('street'); } else { done = 1; if (cards[trip!.id]! < 6) cards[trip!.id]!++; go('back'); } }
  else if ('unload' in t.dataset) { const p = pays(trip!); state.cash += p.cash; state.fame += p.fame; trip = null; go('tours'); }
  else if (t.dataset.card) { const [r, i] = t.dataset.card.split('.'); shown = [ROUTES.find(x => x.id == r)!, +i!]; go('card'); }
  else if (t.dataset.to) go(t.dataset.to);
  else if (t.id == 'shade' || t.classList.contains('x')) go({ shows: 'away', tours: 'away', card: 'street', levels: 'street' }[name()] ?? 'away');
  else if (t.textContent?.startsWith('Play a show')) go('shows');
}, true);
addEventListener('hashchange', show); addEventListener('resize', show);
await Promise.all(['400 20px "Jersey 10"', '600 16px Nunito', '800 16px Nunito'].map(f => document.fonts.load(f))); show();
