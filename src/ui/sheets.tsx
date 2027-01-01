import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { nextTrack, nowPlaying, playTrack, previousTrack, wakeMusic } from '../audio/music.ts';
import { sfx, wake } from '../audio/sound.ts';
import { CREDIT, TRACKS } from '../content/music.ts';
import { KIOSK } from '../content/extras.ts';
import { HELP_FAME } from '../content/fame.ts';
import { PRODUCTS, type Product } from '../content/departments.ts';
import { RUSH_SPEED } from '../content/venues.ts';
import { AWAY, HAPPY, NOT_FOR_SALE, WRONG } from '../content/text.ts';
import { GRADES, MAX_GRADE, SIGNED } from '../content/grades.ts';
import { BOOST_SECONDS, COFFEE_FAME, VISITORS, type VisitorId } from '../content/visitors.ts';
import { MAX_UPGRADE, MAX_VANS, UPGRADES, type UpgradeId } from '../content/upgrades.ts';
import { MAX_TRAINING, STAFF } from '../content/staff.ts';
import { CAST, MAX_SKILL, MEMBERS } from '../content/band.ts';
import { game } from '../game.ts';
import type { Actor } from '../scene/crowd.ts';
import { nextDepartment } from '../sim/actions.ts';
import type { Offer } from '../sim/visitors.ts';
import type { AwayReport } from '../sim/advance.ts';
import { gradeOfProduct, type Request } from '../sim/requests.ts';
import { comingTo, deliveryTime, gradeCost, helpPrice, kioskCost, orderSize, quote, secondVanCost, signCost, signer, unitCost, unitPrice, upgradeCost, vanFree } from '../sim/rules.ts';
import { findsOf } from '../sim/finds.ts';
import { asleep, staffCost, staffOffered } from '../sim/staff.ts';
import { deptDef, fameLevel, newGame } from '../sim/state.ts';
import { offline } from '../offline/songs.ts';
import { notify, open, saveSettings, state, toast, ui } from '../store.ts';
import { Act, Extras, Face, FameGain, NeedsLevel, Pic, Pips, Step, Time, Title, Words } from './bits.tsx';
import { Window } from './finds.tsx';
import { duration, money } from './format.ts';
import { Backup } from './backup.tsx';
import { CheckButton, CopyCode, PasteCode } from './home.tsx';
import { addHome, askHome } from '../offline/home.ts';
import { version } from '../../package.json';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;

const TABS = { stock: 'Stock', upgrades: 'Upgrades', staff: 'Staff', window: 'Window' };
export function DeptSheet({ dept, first = 'stock' }: { dept: number; first?: keyof typeof TABS }) {
  const d = state.depts[dept]!, def = deptDef(d), [tab, setTab] = useState(first), tabs = (['stock', 'upgrades', 'staff', 'window'] as const).filter(t => t == 'staff' ? staffOffered(state) : t != 'window' || findsOf(state, dept).length);
  return <>
    <Title><Words t={def.name} /></Title>
    <div class={'tabs' + ['', '', '', ' three', ' four'][tabs.length]} role="tablist">{tabs.map(t => <button key={t} role="tab" aria-selected={t == tab} onClick={() => { sfx.tap(); setTab(t); }}>{TABS[t]}</button>)}</div>
    {tab == 'stock' ? <Stock dept={dept} /> : tab == 'upgrades' ? <Upgrades dept={dept} /> : tab == 'staff' ? <Staff dept={dept} /> : <Window dept={dept} />}
  </>;
}

function Stock({ dept }: { dept: number }) {
  const d = state.depts[dept]!, def = deptDef(d);
  return <>
    {def.products.map((p, i) => {
      const sh = d.shelves[i]!, coming = comingTo(d, i);
      if (!sh.open) return <div class="row" key={p.id}><Pic id={p.id} locked /><div><h3>{p.name}</h3></div>
        <Act kind="gold" cost={money(p.unlock)} disabled={!d.shelves[i - 1]!.open || state.cash < p.unlock} onClick={() => game.unlock(dept, i)}>Unlock</Act></div>;
      const q = quote(state, d, p), time = deliveryTime(d, p, q.units);
      return <div class="row" key={p.id}><span class="goodie"><Pic id={p.id} grade={sh.grade} />{state.band?.rush?.products.includes(p.id) && <b role="img" aria-label="Sales rush">x{RUSH_SPEED}</b>}</span><div><h3>{p.name}</h3><small>{money(unitPrice(p, sh.grade))} each</small><span class="meter"><span><i style={{ width: Math.min(100, sh.stock / orderSize(d, p) * 100) + '%' }} /></span><b aria-label={`${sh.stock} left`}>{sh.stock}</b></span></div>
        {sh.crate ? <Act kind="gold" onClick={() => game.unpack(dept, i)}>Unpack {sh.crate}</Act>
          : coming ? <Act kind="van" time={coming.left} aria-label={`On its way, ${duration(coming.left)}`} disabled><Pic id="van" size={24} /></Act>
            : <Act cost={q.free ? 'Free' : money(q.cost)} time={time} disabled={!vanFree(d) || q.cost > state.cash} onClick={() => game.order(dept, i)}>{q.free ? 'Beg for' : 'Order'} {q.units}</Act>}
      </div>;
    })}
  </>;
}

/** What one sells for and what one costs to order, now and at the next grade. */
const Prices = ({ p, grade, next }: { p: Product; grade: number; next: number | null }) => <>{([['coin', 'Sells for ', unitPrice], ['van', 'Costs ', unitCost]] as const).map(([id, alt, price]) => <span class="price" key={id}><Pic id={id} size={18} alt={alt} /><Step now={money(price(p, grade))} next={next && money(price(p, next))} /></span>)}</>;
/** Nothing more to buy, but the musician of this shop signs their favorite once they are good enough. */
const willSign = (dept: number, shelf: number) => { const d = state.depts[dept]!, m = CAST[dept]!; return d.shelves[shelf]!.grade == MAX_GRADE && deptDef(d).products[shelf]!.id == m.plays && state.band?.members.some(x => x.id == m.id) ? m : null; };
function Upgrades({ dept }: { dept: number }) {
  const d = state.depts[dept]!, def = deptDef(d);
  return <>
    <h3>Quality</h3>
    {def.products.map((p, i) => {
      const { open, grade } = d.shelves[i]!, who = signer(state, dept, i), cost = who ? signCost(state, dept, i) : gradeCost(d, i), next = cost == null ? null : GRADES[grade + 1]!;
      if (!open) return null;
      // the last step belongs to the musician of this shop
      if (who) return <div class="row" key={p.id}><Pic id={p.id} grade={SIGNED} /><div><h3>Signed by {MEMBERS[who]!.name}</h3><Prices p={p} grade={grade} next={next && SIGNED} /><Pips level={grade} of={SIGNED} /></div>
        {cost == null ? <Act disabled>Maxed</Act> : <Act kind="gold" cost={money(cost)} disabled={state.cash < cost} aria-label={`Get the ${p.name} signed, ${money(cost)}`} onClick={() => game.sign(dept, i)}>Sign</Act>}</div>;
      const later = willSign(dept, i);
      return <div class="row" key={p.id}><Pic id={p.id} grade={grade} /><div><h3>{p.name}</h3><Prices p={p} grade={grade} next={later ? SIGNED : next && grade + 1} /><Pips level={grade} of={later ? SIGNED : MAX_GRADE} /></div>
        {later ? <button class="btn act" disabled aria-label={`${later.name} signs it at skill ${MAX_SKILL}`}>Sign<small>{later.name}<Pips level={MAX_SKILL} of={MAX_SKILL} /></small></button> : cost == null || !next ? <Act disabled>Maxed</Act> : <Act kind="gold" cost={money(cost)} disabled={state.cash < cost} aria-label={`Make ${p.name} ${next.name}, ${money(cost)}`} onClick={() => game.improve(dept, i)}>Improve</Act>}</div>;
    })}
    <h3>This shop</h3>
    {UPGRADES.map(u => {
      const level = d.upgrades[u.id], cost = upgradeCost(d, u.id), second = secondVanCost(state, dept);
      // once it is as fast as it gets, the van makes room for another
      if (u.id == 'van' && level >= MAX_UPGRADE) return <div class="row" key="second"><Pic id="van" size={48} /><div><h3>Second van</h3><Step now={d.vans} next={second == null ? null : MAX_VANS} of="deliveries at once" /></div>
        {second == null ? <Act disabled>Maxed</Act> : <Act kind="gold" cost={money(second)} disabled={state.cash < second} aria-label={`Buy a second van, ${money(second)}`} onClick={() => game.buyVan(dept)}>Buy</Act>}</div>;
      return <div class="row" key={u.id}><Pic id={u.id} size={48} /><div><h3>{u.name}</h3><Step now={u.gain(level)} next={cost == null ? null : u.gain(level + 1)} of={u.of} /><Pips level={level} of={MAX_UPGRADE} /></div>
        {cost == null ? <Act disabled>Maxed</Act> : <Act kind="gold" cost={money(cost)} disabled={state.cash < cost} aria-label={`Upgrade: ${u.name}, ${money(cost)}`} onClick={() => game.upgrade(dept, u.id as UpgradeId)}>Upgrade</Act>}</div>;
    })}
  </>;
}

/** Whoever is at this counter: asleep until they are hired. */
function Staff({ dept }: { dept: number }) {
  const clerk = STAFF[dept]!, { staff } = state.depts[dept]!, cost = staffCost(state, dept), times = (n: number) => `${n} restock${n == 1 ? '' : 's'}`;
  return <>
    <div class="ask"><Face look={{ ...clerk.look, apron: deptDef(state.depts[dept]!).colors.trim }} alt="" asleep={asleep(state, dept)} size={3.5} /><div class="say"><h3>{clerk.name}</h3>{clerk.line}</div></div>
    <h3>This shop</h3>
    <div class="row"><Pic id="crate" /><div><h3>While you play</h3><small>Unpacks, and orders with your cash</small></div>
      {staff == null ? <Act kind="gold" cost={money(cost!)} disabled={state.cash < cost!} aria-label={`Hire ${clerk.name}, ${money(cost!)}`} onClick={() => game.hire(dept)}>Hire</Act> : <Act disabled>Hired</Act>}</div>
    {staff != null && <div class="row"><Pic id="moon" /><div><h3>While away</h3><Step now={cost == null ? times(staff) : staff} next={cost == null ? null : times(staff + 1)} /><Pips level={staff} of={MAX_TRAINING} /></div>
      {cost == null ? <Act disabled>Maxed</Act> : <Act kind="gold" cost={money(cost)} disabled={state.cash < cost} aria-label={`Train ${clerk.name}, ${money(cost)}`} onClick={() => game.train(dept)}>Train</Act>}</div>}
  </>;
}

export const KioskSheet = () => <><Title>The kiosk</Title><h3>Every shop</h3><Extras all={KIOSK} level={id => state.kiosk[id]} cost={id => kioskCost(state, id)} buy={id => game.buyKiosk(id)} /></>;

export function BuildSheet() {
  const d = nextDepartment(state);
  if (!d) return null;
  const famous = fameLevel(state.fame) >= d.level;
  return <><Title><Words t={`Build: ${d.name}`} /></Title><div class="picks">{d.products.map(p => <div class="pick still" key={p.id} style={{ background: d.colors.wall }}><Pic id={p.id} size={60} />{p.name}</div>)}</div>
    <button class="btn wide" disabled={!famous || state.cash < d.cost} onClick={() => game.build()}>Build it<small><span>{money(d.cost)}</span>{!famous && <NeedsLevel n={d.level} />}</small></button></>;
}

export function RequestSheet({ actor, request }: { actor: Actor; request: Request }) {
  const [picked, setPicked] = useState<string | null>(null), [paid, setPaid] = useState(0), right = picked == request.wanted && paid > 0;
  const reply = useMemo(() => right ? pick(HAPPY) : NOT_FOR_SALE.find(j => j.id == picked)?.reply ?? (picked == request.wanted ? 'Someone just bought the last one. I saw it happen.' : pick(WRONG)), [picked, right]);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (picked) next.current?.focus(); }, [picked]);
  return <>
    <h2 class="hidden" id="sheet-title">Help a customer</h2>
    <div class="ask"><Face look={actor.look} /><div class="say">{request.clue}</div></div>
    <div class="picks">{request.choices.map(id => {
      const joke = NOT_FOR_SALE.find(j => j.id == id), mood = !picked ? '' : id == picked ? right ? 'good' : 'bad' : id == request.wanted ? 'was' : 'off';
      return <button key={id} data-item={id} class={'pick ' + mood} disabled={!!picked} onClick={() => { setPaid(game.answer(actor, request, id)); setPicked(id); }}><Pic id={id} grade={gradeOfProduct(state, id)} size={72} />{joke?.name ?? PRODUCTS[id]!.name}<small>{joke ? 'Not for sale' : money(unitPrice(PRODUCTS[id]!, gradeOfProduct(state, id)))}</small></button>;
    })}</div>
    {picked && <div class="ask end" role="status"><div><div class={right ? 'pay' : 'pay no'}>{right ? <><span class="tip">+{money(paid)}<i aria-hidden="true">+{Math.round(helpPrice(state) * 100 - 100)}%</i></span> <FameGain n={HELP_FAME} /></> : 'No sale'}</div>{reply}</div><button ref={next} class="btn" onClick={() => open(null)}>{right ? 'Next!' : 'Oh well'}</button></div>}
  </>;
}

export function VisitorSheet({ actor, id, offer }: { actor: Actor; id: VisitorId; offer: Offer | null }) {
  const v = VISITORS[id], [result, setResult] = useState<ComponentChildren>(null), line = useMemo(() => pick(v.lines), []), thanks = useMemo(() => pick(v.thanks), []);
  // the longest waits, so that a long street does not become a long list
  const orders = state.depts.flatMap((d, dept) => d.orders.filter(o => o.left > 0).map(order => ({ dept, order, p: deptDef(d).products[order.shelf]! }))).sort((a, b) => b.order.left - a.order.left).slice(0, 3);
  const shelf = offer && state.depts[offer.dept]!.shelves[offer.shelf]!, product = offer && deptDef(state.depts[offer.dept]!).products[offer.shelf]!;
  const act = () => {
    if (id == 'roadie' && orders.length) return orders.map(o => <button key={o.p.id} class="btn gold wide" onClick={() => { game.rush(actor, o.dept, o.order.shelf); setResult(`${o.order.units} x ${o.p.name} delivered`); }}>Fetch: {o.p.name}<small><Time s={o.order.left} /></small></button>);
    if (id == 'teacher' && offer && shelf && product && shelf.stock) return <button class="btn gold wide" onClick={() => { const n = shelf.stock; setResult(`+${money(game.sellAll(actor, offer))} for ${n}`); }}>Sell all {shelf.stock}: {product.name}<small>{money(shelf.stock * unitPrice(product, shelf.grade))}</small></button>;
    if (id == 'critic') return <button class="btn gold wide" onClick={() => { game.rave(actor); setResult(<>Sales x2 <Time s={BOOST_SECONDS} /></>); }}>Give them the tour<small>Sales x2 <Time s={BOOST_SECONDS} /></small></button>;
    return <button class="btn wide" onClick={() => { game.coffee(actor); setResult(<FameGain n={COFFEE_FAME} />); }}>Offer a coffee</button>;
  };
  return <><Title>{v.name}</Title><div class="ask"><Face look={v.look} /><div class="say">{result ? thanks : line}</div></div>
    {result ? <div class="ask end" role="status"><div class="pay">{result}</div><button class="btn" onClick={() => open(null)}>Lovely</button></div> : act()}</>;
}

export const EmptySheet = ({ actor }: { actor: Actor }) => <><Title>Awkward</Title><div class="ask"><Face look={actor.look} /><div class="say">{actor.regular ? `No ${PRODUCTS[MEMBERS[actor.regular]!.plays]!.name.toLowerCase()}? I only ever want one thing.` : 'Your shelves are empty. Is this an art gallery?'}</div></div><button class="btn wide" onClick={() => open({ kind: 'dept', dept: actor.dept })}>Order something</button></>;

export function AwaySheet({ report: r }: { report: AwayReport }) {
  const line = useMemo(() => pick(AWAY), []);
  return <><Title>While you were away</Title><div class="ask"><Pic id="coin" size={72} /><div class="say">{r.units ? `${r.units} instrument${r.units > 1 ? 's' : ''} found a new home.` : 'The shelves were empty.'}{r.cash > 0 && <div class="pay">+{money(r.cash)}</div>}</div></div>
    {r.restocked.some(n => n) && <div class="crew">{r.restocked.map((n, i) => n > 0 && <span key={i} role="img" aria-label={`${STAFF[i]!.name} restocked ${n} times`}><Face look={{ ...STAFF[i]!.look, apron: deptDef(state.depts[i]!).colors.trim }} alt="" size={2} /><Pic id="crate" size={24} />{n}</span>)}</div>}
    {r.mail && <div class="row fresh"><Pic id="postcard" /><h3>A postcard</h3><b>New!</b></div>}
    <p>{r.crates ? `${r.crates} crate${r.crates > 1 ? 's' : ''} to unpack. ` : ''}{r.capped ? `The cat closed up after ${r.hours} hours.` : line}</p><button class="btn wide" onClick={() => open(null)}>Open the shop</button></>;
}

/** after: once the finger lifts, and for every step with the arrow keys. */
function Volume({ name, of, after }: { name: string; of: 'sound' | 'music'; after: () => void }) {
  const percent = Math.round(ui[of] * 100), says = percent ? `${percent}%` : 'Off';
  return <label><b>{name}</b><input id={`${of}-volume`} type="range" min="0" max="100" step="5" value={percent} aria-valuetext={says} style={{ '--at': `${percent}%` }} onInput={e => { ui[of] = +e.currentTarget.value / 100; saveSettings(); notify(); }} onChange={after} /><span>{says}</span></label>;
}
const OfflineSongs = () => <div class="offline"><button role="switch" aria-checked={offline.on} aria-describedby="songs-here" onClick={() => { ui.offline = !offline.on; saveSettings(); sfx.tap(); notify(); }}><b>Keep music offline</b><i /></button><small id="songs-here" role="status">{offline.says}</small></div>;
const Skip = ({ back, onClick }: { back?: boolean; onClick: () => void }) => <button class="skip" aria-label={back ? 'Previous song' : 'Next song'} onClick={onClick}><svg viewBox="0 0 9 9" width="27" height="27" aria-hidden="true"><path d="M1 0h1v1h1v1h1v1h1v1h1V0h2v9H6V5H5v1H4v1H3v1H2v1H1z" fill="currentColor" transform={back ? 'matrix(-1 0 0 1 9 0)' : undefined} /></svg></button>;
function Music() {
  const now = nowPlaying(), [all, setAll] = useState(false);
  return <>
    {now && <div class="row song"><Skip back onClick={previousTrack} /><div><small>Now playing {TRACKS.indexOf(now) + 1}/{TRACKS.length}</small><h3 id="song" aria-live="polite">{now.title}</h3><small>{CREDIT.artist}</small></div><Skip onClick={nextTrack} /></div>}
    <p class="credit">Music by {CREDIT.artist} (<a href={CREDIT.siteUrl} target="_blank" rel="noopener noreferrer">{CREDIT.site}</a>), licensed under <a href={CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer">{CREDIT.license}</a>. {CREDIT.changes}</p>
    {now && <button class="btn alt wide" aria-expanded={all} onClick={() => { sfx.tap(); setAll(!all); }}>{all ? 'Hide songs' : 'Choose a song'}</button>}
    {now && all && <div class="songs" role="group" aria-label="Songs">{TRACKS.map(t => <button key={t.id} aria-pressed={t == now} onClick={() => playTrack(t.id)}>{t.title}</button>)}</div>}
  </>;
}

export function SettingsSheet() {
  const [sure, setSure] = useState(false), home = addHome();
  return <><Title>Settings</Title>
    <div class="volumes"><Volume name="Sound" of="sound" after={() => { wake(); sfx.coin(); }} /><Volume name="Music" of="music" after={wakeMusic} /></div>
    {ui.music > 0 && offline.able && <OfflineSongs />}
    <Music />
    {home && <button class="btn gold wide" onClick={() => home == 'ask' ? askHome() : open({ kind: 'home' })}>Add to home screen</button>}
    {!ui.saving && <p class="warn">This browser is not letting the game save. Copy a save code.</p>}
    <Backup />
    <h3>Move to another device</h3>
    <CopyCode /><PasteCode sure />
    {import.meta.env.VITE_PLAYTEST && <><h3>Playtest</h3><div class="picks">{[1, 10, 60].map(n => <button key={n} class={'btn ' + (ui.speed == n ? 'gold' : 'alt')} aria-pressed={ui.speed == n} onClick={() => { ui.speed = n; open(ui.sheet); }}>{n}x</button>)}</div>
      <div class="picks">{(Object.keys(VISITORS) as VisitorId[]).map(id => <button key={id} class="btn alt" onClick={() => game.invite(id)}>{id[0]!.toUpperCase() + id.slice(1)}</button>)}</div>
      <div class="picks"><button class="btn alt" onClick={() => game.cheat.timers()}>Skip waits</button><button class="btn alt" onClick={() => game.cheat.cash(50_000)}>+$50k</button><button class="btn alt" onClick={() => game.cheat.fame()}>+1 level</button><button class="btn alt" onClick={() => game.cheat.cash(5_000_000)}>+$5M</button><button class="btn alt" onClick={() => game.cheat.away(4)}>Away 4 h</button><button class="btn alt" onClick={() => game.cheat.tips()}>Cat tips</button></div>
      <div class="picks">{state.depts.map((d, i) => <button key={d.id} class="btn alt" onClick={() => game.bringRepair(i)}>Fix {deptDef(d).kind}</button>)}</div></>}
    <h3>Start over</h3>{sure ? <button class="btn hot wide" onClick={() => { game.replace(newGame(Date.now())); toast('A fresh start. The cat remembers nothing.'); }}>Yes, delete my shop</button> : <button class="btn alt wide" onClick={() => setSure(true)}>Delete my shop</button>}
    {!import.meta.env.VITE_PLAYTEST && <><h3>Updates</h3><CheckButton /></>}
    <p id="version">v{version}</p>
  </>;
}
