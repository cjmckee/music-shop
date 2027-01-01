import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { FAME_LEVELS } from '../content/fame.ts';
import { sfx } from '../audio/sound.ts';
import { catHelps, game, goalHere, mustPlace, tipNow } from '../game.ts';
import { MEMBERS } from '../content/band.ts';
import { RUSH_SPEED, VENUES } from '../content/venues.ts';
import { inTown } from '../sim/finds.ts';
import { Garage } from '../scene/garage.ts';
import { Scene } from '../scene/scene.ts';
import { marketCalls } from '../scene/street.ts';
import { AskedSheet, bookCalls, BookPanel, NoteSheet } from './board.tsx';
import { AlbumSheet, FillingSheet } from './albums.tsx';
import { DigSheet, FindSheet, MarketSheet } from './finds.tsx';
import { STAFF } from '../content/staff.ts';
import { nextDepartment } from '../sim/actions.ts';
import { isAway, nextSpot, onStage } from '../sim/band.ts';
import { passes, shelfFull } from '../sim/soundcheck.ts';
import { staffOffered } from '../sim/staff.ts';
import { bandGoal } from '../sim/goals.ts';
import { ROUTE } from '../content/tours.ts';
import { kioskOpen } from '../sim/rules.ts';
import { gradeOfProduct } from '../sim/requests.ts';
import { deptDef, fameLevel } from '../sim/state.ts';
import { hasBook, onBand, onBook, open, show, state, ui, useGame, type Sheet } from '../store.ts';
import { BandPanel, GearSheet, GenresSheet, JoinedSheet, MeetSheet, MemberSheet, NewSongSheet, ReviewSheet, SofaSheet, SpotSheet, SwapSheet } from './band.tsx';
import { Fame, Gets, Pic, Words } from './bits.tsx';
import { clock, hours, money } from './format.ts';
import { CardSheet, LevelsSheet, PlaySheet, TourSheet, Trip } from './tours.tsx';
import { CatSays } from './cat.tsx';
import { FameSheet } from './fame.tsx';
import { OfferSheet, SoundSheet } from './soundcheck.tsx';
import { FixSheet } from './fix.tsx';
import { JamSheet } from './song.tsx';
import { BringSheet, HomeSheet, UpdateBanner, UpdateButton } from './home.tsx';
import { startBackup } from '../offline/backup.ts';
import { bringShop, keepSave } from '../offline/home.ts';
import { CodeSheet, ShopsSheet } from './backup.tsx';
import { AwaySheet, BuildSheet, DeptSheet, EmptySheet, KioskSheet, RequestSheet, SettingsSheet, VisitorSheet } from './sheets.tsx';

/** Counts towards the real amount so money visibly pours in. */
function useRolling(target: number) {
  const [shown, setShown] = useState(target), at = useRef(target);
  useEffect(() => { let id = 0; const f = () => { const gap = target - at.current; at.current = Math.abs(gap) < 1 ? target : at.current + gap * .18; setShown(at.current); if (at.current != target) id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id); }, [target]);
  return shown;
}

function Hud() {
  const level = fameLevel(state.fame), from = FAME_LEVELS[level - 1]!, to = FAME_LEVELS[level], cash = useRolling(state.cash);
  return <header id="hud"><div id="cash"><Pic id="coin" size={28} alt="Cash" /><b>{money(cash)}</b></div>
    <button id="fame" onClick={() => { sfx.tap(); open({ kind: 'fame' }); }}><Pic id="fame" size={28} /><div><b>Fame level {level}</b><i class="bar"><s style={{ width: (to ? (state.fame - from) / (to - from) * 100 : 100) + '%' }} /></i></div></button>
    <button id="settings" aria-label="Settings" onClick={() => open({ kind: 'settings' })}><Pic id="gear" size={28} /></button></header>;
}

/** One goal at a time, whichever belongs here. */
function GoalBar() {
  const v = goalHere();
  // nothing to aim for: the bar goes away and the street gets the room, until there is something to say again
  if (!v) return null;
  return <button id="goal" class={'guide' + (v.done ? ' done' : '')} onClick={() => game.tapGoal()}><Pic id="star" size={28} /><span><b><Words t={v.goal.text} /></b><Gets {...v.goal} {...v} /></span>{v.done ? <u>Claim</u> : catHelps(v) && <Pic id="catface" size={36} alt="Ask the cat" />}</button>;
}

/** Something about the band is ready to be collected. */
const bandCalls = () => { const b = state.band; return !!b && ([b.show, b.writing, b.tour].some(t => t?.left == 0) || passes(state) > 0 && !shelfFull(b) || !!bandGoal(state)?.done); };
const Tabs = () => <nav id="tabs" aria-label="Places">{([['shop', 'Shop', 'crate'], ['band', 'Band', 'note'], ...(hasBook() ? [['book', 'Book', 'album']] as const : [])] as const).map(([id, name, icon]) => { const dot = ui.tab != id && (id == 'band' ? bandCalls() : id == 'book' ? bookCalls() : marketCalls(state) || !!state.band?.mail.length);
  return <button key={id} class={ui.tab == id ? 'on' : ''} aria-current={ui.tab == id ? 'page' : undefined} onClick={() => { sfx.tap(); show(id); }}><Pic id={icon} size={26} />{name}{dot && <i role="img" aria-label=" is ready" />}</button>; })}</nav>;

function Content({ s }: { s: Sheet }) {
  switch (s.kind) {
    case 'dept': return <DeptSheet dept={s.dept} first={s.tab} />;
    case 'build': return <BuildSheet />;
    case 'request': return <RequestSheet actor={s.actor} request={s.request} />;
    case 'fix': return <FixSheet actor={s.actor} />;
    case 'empty': return <EmptySheet actor={s.actor} />;
    case 'visitor': return <VisitorSheet actor={s.actor} id={s.id} offer={s.offer} />;
    case 'meet': return <MeetSheet />;
    case 'shows': return <PlaySheet />;
    case 'tour': return <TourSheet result={s.result} />;
    case 'card': return <CardSheet at={s.at} fresh={s.fresh} />;
    case 'levels': return <LevelsSheet from={s.from} to={s.to} />;
    case 'member': return <MemberSheet id={s.id} back={s.back} />;
    case 'swap': return <SwapSheet id={s.id} />;
    case 'joined': return <JoinedSheet id={s.id} />;
    case 'sofa': return <SofaSheet />;
    case 'kiosk': return <KioskSheet />;
    case 'gear': return <GearSheet back={s.back} />;
    case 'genres': return <GenresSheet />;
    case 'spot': return <SpotSheet />;
    case 'review': return <ReviewSheet result={s.result} />;
    case 'market': return <MarketSheet />;
    case 'dig': return <DigSheet sheet={s} />;
    case 'find': return <FindSheet find={s.find} fresh={s.fresh} />;
    case 'note': return <NoteSheet note={s.note} />;
    case 'asked': return <AskedSheet actor={s.actor} id={s.id} />;
    case 'jam': return <JamSheet />;
    case 'song': return <NewSongSheet song={s.song} />;
    case 'album': return <AlbumSheet album={s.album} fresh={s.fresh} />;
    case 'away': return <AwaySheet report={s.report} />;
    case 'fame': return <FameSheet />;
    case 'sound': return <SoundSheet />;
    case 'offer': return <OfferSheet />;
    case 'filling': return <FillingSheet />;
    case 'settings': return <SettingsSheet />;
    case 'home': return <HomeSheet />;
    case 'bring': return <BringSheet />;
    case 'code': return <CodeSheet />;
    case 'shops': return <ShopsSheet s={s} />;
  }
}

function SheetFrame({ s }: { s: Sheet }) {
  // leaving the songwriting game ends it, so it takes the cross or Escape and not a stray tap
  const box = useRef<HTMLElement>(null), jam = s.kind == 'jam';
  // before the panel is painted, so a quick Escape is never lost
  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null; box.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      // whatever the cat says lies on top of this, and has keys of its own
      if (tipNow()) return;
      if (e.key == 'Escape') return jam ? game.finishSong(0) : mustPlace(s) ? undefined : ui.hold || ui.giving ? game.letGo() : open(s.kind == 'offer' || (s.kind == 'member' || s.kind == 'gear') && s.back ? { kind: 'sound' } : null); if (e.key != 'Tab' || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled),input,textarea')], first = all[0], last = all.at(-1), now = document.activeElement;
      if (e.shiftKey && (now == first || now == box.current)) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && now == last) { e.preventDefault(); first?.focus(); }
    };
    addEventListener('keydown', key); return () => { removeEventListener('keydown', key); before?.focus?.({ preventScroll: true }); };
  }, []);
  return <><div id="shade" onClick={() => { if (!jam && !mustPlace(s)) open(null); }} /><section id="sheet" ref={box} role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1}><Content s={s} /></section></>;
}

/** Whatever is running out on the street. */
function Pills() {
  const show = state.band?.show, tour = state.band?.tour, rush = state.band?.rush;
  return <div id="pills">{!!show && show.left > 0 && <div id="gig"><Pic id="note" size={24} />{VENUES.find(v => v.id == show.venue)!.name}<b>{clock(show.left)}</b></div>}{!!tour && tour.left > 0 && <div id="gig"><Pic id="note" size={24} />{ROUTE[tour.route]!.name}<b>{hours(tour.left)}</b></div>}
    {state.boost > 0 && <div id="boost"><Pic id="star" size={24} />Sales x2<b>{clock(state.boost)}</b></div>}
    {rush && <div id="rush">{rush.products.map(id => <Pic key={id} id={id} size={24} grade={gradeOfProduct(state, id)} />)}x{RUSH_SPEED}<b>{clock(rush.left)}</b></div>}</div>;
}

/** This copy of the game is older than the save, so all it can do is make way for the new one. */
const Outdated = () => <main id="game" class="outdated"><section><Pic id="crate" size={96} /><h2>A new version is here</h2><UpdateButton /></section><div id="toast" class={ui.toast ? 'on' : ''} role="status">{ui.toast}</div></main>;

export function App() { useGame(); return ui.outdated ? <Outdated /> : <Game />; }

let sheetKey = 0, lastSheet: Sheet | null = null;
function Game() {
  const street = useRef<HTMLCanvasElement>(null), inside = useRef<HTMLCanvasElement>(null), s = ui.sheet, band = onBand(), book = onBook(), tip = tipNow();
  // a new key per sheet resets its answers; the same object keeps them while the game redraws
  if (s != lastSheet) { lastSheet = s; sheetKey++; }
  useEffect(() => {
    game.start(new Scene(street.current!, state.stats.helped + state.stats.missed == 0, state.depts.length, fameLevel(state.fame), { dept: dept => open({ kind: 'dept', dept }), staff: dept => { sfx.tap(); open({ kind: 'dept', dept, tab: 'staff' }); }, unpack: (d, i, x, y) => game.unpack(d, i, x, y), serve: a => game.serve(a), build: () => game.tapLot(), cat: () => game.tapCat(), garage: () => game.tapGarage(), kiosk: () => { sfx.tap(); open({ kind: 'kiosk' }); }, market: () => game.tapMarket(), mail: () => game.openMail() }),
      new Garage(inside.current!, { member: id => { sfx.tap(); open({ kind: 'member', id }); }, spot: () => game.tapSpot(), crates: () => game.tapCrates(), sofa: () => { sfx.tap(); open({ kind: 'sofa' }); }, gear: () => { sfx.tap(); open({ kind: 'gear' }); } }));
    if (bringShop()) open({ kind: 'bring' });
    keepSave();
    startBackup(() => !ui.sheet && !tipNow() && !ui.dragging);
  }, []);
  return <main id="game" class={`${state.band ? 'has-tabs' : ''}${band ? ' on-band' : ''}`}><Hud />
    {ui.fresh && !ui.later && !tip && <UpdateBanner />}
    <div id="scene"><canvas id="street" class={band || book ? 'off' : ''} ref={street} aria-hidden="true" /><canvas id="garage" class={band ? '' : 'off'} ref={inside} aria-hidden="true" />
      {!band && !book && <Pills />}{band && !!state.band!.tour?.left && <Trip />}
      {book ? <BookPanel /> : band ? <nav class="keys" aria-label="Band members">{state.band!.members.filter(m => !state.band!.tour && (!state.band!.show || !m.stage)).map(m => <button key={m.id} onClick={() => open({ kind: 'member', id: m.id })}>{MEMBERS[m.id]!.name}</button>)}
        {!isAway(state.band!) && onStage(state.band!).length < state.band!.spots && <button onClick={() => game.tapSpot()}>Free stage spot</button>}{nextSpot(state.band!) && <button onClick={() => game.tapCrates()}>Crates</button>}<button onClick={() => open({ kind: 'gear' })}>Amps and posters</button></nav>
        : <nav class="keys" aria-label="Shop controls"><button onClick={() => game.serveNext()}>Help a customer</button><button onClick={() => game.tapGarage()}>Garage</button>{!!state.band?.mail.length && <button onClick={() => game.openMail()}>Mailbox</button>}{kioskOpen(state) && <button onClick={() => open({ kind: 'kiosk' })}>Kiosk</button>}{inTown(state) && <button onClick={() => game.tapMarket()}>Flea market</button>}{state.depts.map((d, i) => <button key={d.id} onClick={() => open({ kind: 'dept', dept: i })}>Manage {deptDef(d).name}</button>)}{staffOffered(state) && state.depts.map((d, i) => <button key={d.id} onClick={() => open({ kind: 'dept', dept: i, tab: 'staff' })}>Staff: {STAFF[i]!.name}</button>)}{nextDepartment(state) && <button onClick={() => game.tapLot()}>Build next shop</button>}</nav>}</div>
    {band && <BandPanel />}
    <GoalBar />
    {state.band && <Tabs />}
    <div id="toast" class={(ui.toast ? 'on' : '') + (ui.byCat ? ' by-cat' : '')} role="status">{ui.byCat && <Pic id="catface" size={36} />}<span><Words t={ui.toast} /></span></div>
    {s && <SheetFrame key={sheetKey} s={s} />}
    {tip && <CatSays key={tip.text} tip={tip} />}
    <div id="pops" aria-hidden="true">{ui.pops.map(p => <b key={p.id} class={p.fame ? 'fame' : p.text.startsWith('+$') ? 'cash' : ''} style={{ left: p.x + 'px', top: p.y + 'px' }}>{p.fame ? <>+<Fame n={+p.text} /></> : p.text}</b>)}</div>
  </main>;
}
