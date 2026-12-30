import { useState } from 'preact/hooks';
import { cardUrl } from '../art/cards.ts';
import { artUrl, crowdUrl } from '../art/sprites.ts';
import { bus } from '../art/buildings.ts';
import { sfx } from '../audio/sound.ts';
import { MEMBERS } from '../content/band.ts';
import { FIRST_PASS } from '../content/boxes.ts';
import { FAME_CROWD, FAME_SPEED } from '../content/fame.ts';
import { ROUTE, ROUTES } from '../content/tours.ts';
import { OPENS_NEXT, VENUES } from '../content/venues.ts';
import { game } from '../game.ts';
import { cardsAhead, isOpen, tourPays, tourTime, type NewCard, type TourResult } from '../sim/tours.ts';
import { isAway } from '../sim/band.ts';
import { open, show, state } from '../store.ts';
import { FoundGenre, Improved, Portrait, ShowsSheet, SoundStep, Tired } from './band.tsx';
import { Act, Fame, FameGain, Pic, Title } from './bits.tsx';
import { hours, money } from './format.ts';

// Tours: choosing one, the way there, and the postcards that come from it.

/** Shows, with the tours beside them once there is one. */
export function PlaySheet() {
  const [on, setOn] = useState<'shows' | 'tours'>('shows'); if (!ROUTES.some(r => isOpen(state.band!, r))) return <ShowsSheet />;
  return <div class="kinds"><div class="tabs" role="tablist">{([['shows', 'Shows'], ['tours', 'Tours']] as const).map(([id, name]) => <button key={id} role="tab" aria-selected={on == id} onClick={() => { sfx.tap(); setOn(id); }}>{name}</button>)}</div>{on == 'shows' ? <ShowsSheet /> : <Tours />}</div>;
}
function Tours() {
  const b = state.band!;
  return <><Title>Play a show</Title><div class="ladder">{ROUTES.map(r => {
    const pays = tourPays(b, r), have = b.cards[r.id]!, venue = VENUES.find(v => v.id == r.opens)!.name;
    return isOpen(b, r) ? <div class="row route" key={r.id} data-route={r.id}><Pic id={r.id} /><div><h3>{r.name}</h3><span class="cards" role="img" aria-label={`${have} of ${r.cards.length} postcards`}>{r.cards.map((_, i) => <u key={i} class={i < have ? 'on' : ''} />)}</span><small class="earns">{money(pays.cash)}<Fame n={pays.fame} /></small></div>
      <Act kind="hot" time={tourTime(r)} words disabled={isAway(b)} aria-label={`Go on tour: ${r.name}, ${hours(tourTime(r))}`} onClick={() => game.leave(r.id)}>Go</Act></div>
      : <div class="row route shut" key={r.id}><Pic id={r.id} locked /><div><h3>{r.name}</h3></div><button class="btn act" disabled aria-label={`Opens after ${OPENS_NEXT} stars at the ${venue.toLowerCase()}`}><span class="key">{Array.from({ length: OPENS_NEXT }, (_, n) => <Pic key={n} id="star" size={20} />)}</span><small>{venue}</small></button></div>;
  })}</div></>;
}

/** The way there, with the bus on it, and the postcards it still brings. It hangs in the garage, which is empty until they are back. */
export function Trip() {
  const b = state.band!, t = b.tour!, done = 1 - t.left / t.total, look = bus(b.gear.bus);
  return <div class="trip"><h3>{ROUTE[t.route]!.name}</h3><span class="road" aria-hidden="true">{cardsAhead(b) > 0 && [.5, 1].map(at => <img key={at} class={'px stop' + (done >= at ? '' : ' off')} src={artUrl('postcard')} width={26} height={26} style={{ left: at * 100 + '%' }} alt="" />)}<img class="px" src={busUrl(b.gear.bus)} width={Math.round(look.width * .62)} height={Math.round(look.height * .92 * .7)} style={{ left: done * 100 + '%' }} alt="" /></span></div>;
}
const buses = new Map<number, string>();
const busUrl = (level: number) => { let u = buses.get(level); if (!u) buses.set(level, u = bus(level).toDataURL()); return u; };

const Mail = ({ at }: { at: NewCard }) => { const { from, text } = ROUTE[at.route]!.cards[at.card]!; return <div class="mail"><img class="px" src={cardUrl(at.route, at.card)} alt="" /><div><span>{text}</span><span class="signed"><Portrait id={from} size={44} />{MEMBERS[from]!.name}</span></div></div>; };
/** fresh: it was in the mailbox a moment ago. */
export const CardSheet = ({ at, fresh = false }: { at: NewCard; fresh?: boolean }) => <><Title>{ROUTE[at.route]!.name}</Title><Mail at={at} />{fresh && <button class="btn wide" onClick={() => { open(null); show('book', 'cards'); }}>Into the Book</button>}</>;

export const TourSheet = ({ result: r }: { result: TourResult }) => <><h2 id="sheet-title">The band is back!</h2>{r.card ? <Mail at={r.card} /> : <div class="center"><Pic id={r.route.id} size={96} /><h3>{r.route.name}</h3></div>}
  <div class="gain"><div class="pay">+{money(r.cash)}</div><div class="pay"><FameGain n={r.fame} /></div></div>
  <Tired songs={r.tired} /><Improved ids={r.improved} /><SoundStep sound={r.sound} />{r.found && <FoundGenre genre={r.found} />}
  <button class="btn wide stick" onClick={() => open(null)}>Unload the bus</button></>;

/** The page in the Book: three places for each route, and three more once those are full. */
export const Postcards = () => <>{ROUTES.map(r => { const have = state.band!.cards[r.id]!;
  return <div class="wall" key={r.id}><div class="top"><h3>{r.name}</h3><span>{have} / {r.cards.length}</span></div><div>{r.cards.slice(0, have >= 3 ? 6 : 3).map((c, card) => card < have ? <button key={card} data-card={r.id + card} aria-label={c.text} onClick={() => game.readCard({ route: r.id, card })}><img class="px" src={cardUrl(r.id, card)} alt="" /></button> : <i key={card} role="img" aria-label="Not here yet" />)}</div></div>; })}</>;

/** Several Fame Levels at once. */
export const LevelsSheet = ({ from, to }: { from: number; to: number }) => { const passes = state.band ? to - Math.max(from, FIRST_PASS - 1) : 0; return <><h2 id="sheet-title">Fame level {to}!</h2><div class="levels"><Pic id="fame" size={72} /><b><small>{from}</small><i class="to" role="img" aria-label=" to " />{to}</b></div>
  <div class="row perk"><Pic id="coin" /><h3>Sales</h3><b>+{Math.round((to - from) * FAME_SPEED * 100)}%</b></div><div class="row perk"><img class="px" src={crowdUrl()} width={42} height={42} alt="" /><h3>Customers</h3><b>+{Math.round((to - from) * FAME_CROWD * 100)}%</b></div>
  {passes > 0 && <div class="row perk"><Pic id="pass" /><h3>Backstage passes</h3><b>+{passes}</b></div>}
  <button class="btn wide" onClick={() => open(null)}>Wave to everybody</button></>; };
