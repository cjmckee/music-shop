import type { ComponentChildren } from 'preact';
import { artUrl, crowdUrl } from '../art/sprites.ts';
import { ASLEEP, person, type Look } from '../art/people.ts';
import type { Extra } from '../content/extras.ts';
import { SHOP_NAME } from '../content/names.ts';
import { open, state } from '../store.ts';
import { big, clock, hours, money } from './format.ts';

export const Pic = ({ id, size = 48, alt = '', locked = false, grade = 0 }: { id: string; grade?: number; size?: number; alt?: string; locked?: boolean }) => <img class={locked ? 'px locked' : 'px'} src={artUrl(id, grade)} width={size} height={size} alt={alt} draggable={false} />;
export const Face = ({ look, alt = 'Customer', asleep = false, size = 4 }: { look: Look; alt?: string; asleep?: boolean; /** Screen pixels for each of its own. */ size?: number }) => <img class="px" src={person(look, asleep ? ASLEEP : 0).toDataURL()} width={18 * size} height={26 * size} alt={alt} />;
export const Title = ({ children, tag, leave = () => open(null) }: { children: ComponentChildren; /** A number beside it. */ tag?: ComponentChildren; leave?: () => void }) => <div class="top"><h2 id="sheet-title">{children}</h2>{tag != null && <span class="tag">{tag}</span>}<button class="x" aria-label="Close" onClick={leave}>x</button></div>;

const SHOPS = Object.values(SHOP_NAME), AROUND = new RegExp(`(${SHOPS.join('|')})`);
/** Any text that can have the name of a shop in it. Shop names have a color of their own, so they read as names. */
export const Words = ({ t }: { t: string }) => <>{t.split(AROUND).map((x, i) => i % 2 ? <span class="shop" key={i}>{x}</span> : x)}</>;

/** words: in hours, for a tour. */
export const Time = ({ s, words = false }: { s: number; words?: boolean }) => <span class="time"><svg viewBox="0 0 9 9" width="11" height="11" aria-hidden="true"><path d="M3 0h3v1h2v2h1v3H8v2H6v1H3V8H1V6H0V3h1V1h2zM3 1v1H2v1H1v3h1v1h1v1h3V7h1V6h1V3H7V2H6V1zM4 2h1v2h2v1H4z" fill="currentColor" fill-rule="evenodd" /></svg>{words ? hours(s) : clock(s)}</span>;
const FameIcon = () => <svg viewBox="0 0 9 9" width="11" height="11" aria-hidden="true"><path d="M4 0h1v2h1v1h3v1H8v1H7v2h1v2H7V8H6V7H3v1H2v1H1V7h1V5H1V4H0V3h3V2h1z" fill="currentColor" /></svg>;
export const Lock = () => <svg viewBox="0 0 9 9" width="18" height="18" aria-hidden="true"><path d="M3 0h3v1h1v3h1v5H1V4h1V1h1zM3 1v3h3V1zM4 5h1v2H4z" fill="currentColor" fill-rule="evenodd" /></svg>;
/** An amount of fame. In one color like the clock, so it is never mistaken for the gold rating stars. */
export const Fame = ({ n }: { n: number }) => <span class="time" role="img" aria-label={`${n} fame`}><FameIcon />{big(n)}</span>;
/** A share added to the cash and fame of a show. */
export const Bonus = ({ share }: { share: number }) => <span class="bonus" role="img" aria-label={`+${Math.round(share * 100)}% cash and fame`}><b>+{Math.round(share * 100)}%</b><Pic id="coin" size={20} /><i><FameIcon /></i></span>;
/** Something that opens at a Fame Level the player has not reached. */
export const NeedsLevel = ({ n }: { n: number }) => <span class="time"><FameIcon />Fame level {n}</span>;
/** A share added to the fame of every show, for good. */
export const FameShare = ({ share }: { share: number }) => <span class="share" role="img" aria-label={`+${Math.round(share * 100)}% fame`}>+{Math.round(share * 100)}%<FameIcon /></span>;
export const FameGain = ({ n }: { n: number }) => <em class="time">+<Fame n={n} /></em>;

export const Stars = ({ n, was = n, size = 18 }: { n: number; /** Stars it had when it was new. The lost ones are white. */ was?: number; size?: number }) => <span class="stars" role="img" aria-label={`${n} of 5 stars` + (was > n ? `, ${was} when it was new` : '')}>{Array.from({ length: 5 }, (_, i) => i >= n && i < was ? <span key={i} class="worn"><Pic id="star" size={size} /></span> : <Pic key={i} id="star" size={size} locked={i >= n} />)}</span>;
export const CrowdSize = ({ n }: { n: number }) => <span class="crowd" role="img" aria-label={`Crowd of ${n}`}><img class="px" src={crowdUrl()} width={14} height={14} alt="" />{n < 1000 ? n : n < 1e6 ? n / 1000 + 'k' : n / 1e6 + 'M'}</span>;
/** Below the name of every goal: what it pays, then how far along it is when there is something to count. */
export const Gets = ({ cash, fame, have, need, done }: { cash: number; fame: number; have: number; need: number; done: boolean }) => <span class="gets"><b class="cash">{money(cash)}</b><b class="fame"><Fame n={fame} /></b>
  {need > 1 && !done && <span class="meter"><span><i style={{ width: have / need * 100 + '%' }} /></span><b>{have} of {need}</b></span>}</span>;
/** Today's number and the next one. */
export const Step = ({ now, next, of = '' }: { now: ComponentChildren; next?: ComponentChildren; of?: string }) => <small>{now}{next != null && <><i class="to" role="img" aria-label=" to " />{next}</>}{of && ' ' + of}</small>;
export const Pips = ({ level, of, part = 0 }: { level: number; of: number; /** Progress towards the next one, 0 to 1. */ part?: number }) => <span class="pips" role="img" aria-label={`Level ${level} of ${of}`}>{Array.from({ length: of }, (_, n) => <u key={n} class={n < level ? 'on' : ''}>{n == level && part > 0 && <s style={{ width: part * 100 + '%' }} />}</u>)}</span>;

/** Things from the garage or the kiosk, with what each one does now and at its next level. */
export const Extras = <Id extends string>({ all, level, cost, buy }: { all: Extra<Id>[]; level: (id: Id) => number; cost: (id: Id) => number | null; buy: (id: Id) => void }) => <>{all.map(x => {
  const l = level(x.id), c = cost(x.id);
  return <div class="row" key={x.id}><Pic id={x.id} /><div><h3>{x.name}</h3><Step now={x.gain(l)} next={c == null ? null : x.gain(l + 1)} of={x.of} /><Pips level={l} of={x.levels} /></div>
    {c == null ? <Act disabled>Maxed</Act> : <Act kind="gold" cost={money(c)} disabled={state.cash < c} aria-label={`Upgrade: ${x.name}, ${money(c)}`} onClick={() => buy(x.id)}>Upgrade</Act>}</div>;
})}</>;

/** The button at the end of a row: always the same size, with a verb on top and what it takes below. */
export const Act = ({ children, cost, time, words, kind = '', ...rest }: { children: ComponentChildren; cost?: string; time?: number; /** The time in hours. */ words?: boolean; kind?: string; disabled?: boolean; onClick?: () => void; 'aria-label'?: string }) =>
  <button class={`btn act ${kind}`} {...rest}>{children}{(cost || time != null) && <small>{cost && <span>{cost}</span>}{time != null && <Time s={time} words={words} />}</small>}</button>;
