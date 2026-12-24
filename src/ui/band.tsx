import { useMemo, useState } from 'preact/hooks';
import { sfx } from '../audio/sound.ts';
import { portraitUrl } from '../art/player.ts';
import { BAND_NAMES, FOUNDERS, MEMBERS, NAME_LENGTH, POSTER_SECONDS, PRACTICE, SONG_LINES, SONG_SECONDS } from '../content/band.ts';
import { GRADES } from '../content/grades.ts';
import { PRODUCTS } from '../content/departments.ts';
import { OPENS_NEXT, RUSH_SPEED, VENUES } from '../content/venues.ts';
import { game } from '../game.ts';
import { canChange, canMove, choices, cleanName, memberSound, newFaces, nextSpot, onSofa, onStage, posterCost, reward, setlist, showTime, slotCost, sound, starsAt, type NewSong, type ShowResult } from '../sim/band.ts';
import { gradeOfProduct } from '../sim/requests.ts';
import { fameLevel, type BandMember } from '../sim/state.ts';
import { open, state } from '../store.ts';
import { Act, CrowdSize, Fame, FameGain, Pic, Pips, Stars, Time, Title } from './bits.tsx';
import { duration, money } from './format.ts';

const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;

/** Someone from the band, holding what they play. */
export function Portrait({ id, size, product, grade = 0 }: { id: string; size: number; product?: string; grade?: number }) {
  const m = MEMBERS[id]!;
  return <img class="px" src={portraitUrl(id, m.look, product ?? m.plays, grade)} width={size} height={Math.round(size * 30 / 28)} alt="" draggable={false} />;
}

export function MeetSheet() {
  const [name, setName] = useState(''), first = useMemo(() => any(BAND_NAMES), []), [typed, setTyped] = useState(false), value = typed ? name : first;
  const set = (n: string) => { setName(n); setTyped(true); };
  return <><h2 id="sheet-title">Caught jamming!</h2>
    <div class="picks duo">{FOUNDERS.map(id => <div class="pick still" key={id}><Portrait id={id} size={84} /><b>{MEMBERS[id]!.name}</b><small>{PRODUCTS[MEMBERS[id]!.plays]!.name}</small></div>)}</div>
    <div class="say">"We can explain. No, we can't. Can we stay?"</div>
    <div class="name"><label for="band-name"><b>Name the band</b></label><span><input id="band-name" value={value} maxLength={NAME_LENGTH} autocomplete="off" onInput={e => set(e.currentTarget.value)} /><button class="btn alt" onClick={() => { sfx.tap(); set(any(BAND_NAMES.filter(n => n != value))); }}>Random</button></span></div>
    <button class="btn wide" disabled={!cleanName(value)} onClick={() => game.nameBand(value)}>Welcome to the garage</button></>;
}

export function BandPanel() {
  const b = state.band!, { show, writing, poster } = b, slot = slotCost(b);
  return <section class="band" aria-label="The band"><div class="top"><h2>{b.name}</h2><span class="tag">Sound {sound(b)}</span></div>
    <div class="two">
      {!show ? <button class="btn hot" onClick={() => open({ kind: 'shows' })}>Play a show</button>
        : show.left ? <button class="btn" disabled aria-label={`Playing a show, ${duration(show.left)}`}><Pic id="van" size={24} /><small><Time s={show.left} /></small></button>
          : <button class="btn hot" onClick={() => game.collectShow()}>They are back!</button>}
      {!writing ? <button class="btn gold" onClick={() => game.write()}>Write a song<small><Time s={SONG_SECONDS} /></small></button>
        : writing.left ? <button class="btn" disabled aria-label={`Writing a song, ${duration(writing.left)}`}><Pic id="note" size={24} /><small><Time s={writing.left} /></small></button>
          : <button class="btn gold" onClick={() => open({ kind: 'jam' })}>Finish the song</button>}
    </div>
    <div class="set"><div class="top"><h3>Setlist</h3>{slot != null && <button class="slot" disabled={state.cash < slot} aria-label={`Room for another song, ${money(slot)}`} onClick={() => game.openSlot()}>+ {money(slot)}</button>}</div>{setlist(b).map(x => <div key={x.name}><b>{x.name}</b><Stars n={x.stars} /></div>)}</div>
    {poster ? poster.left ? <button class="btn wide" disabled aria-label={`The poster is up, ${duration(poster.left)}`}><Pic id="poster" size={24} /><small><Time s={poster.left} /></small></button>
      : <button class="btn hot wide" onClick={() => open({ kind: 'faces' })}>See who came</button>
      : newFaces(state).length > 0 && <button class="btn alt wide" disabled={state.cash < posterCost(b)} onClick={() => game.putUpPoster()}>Put up a poster<small><span>{money(posterCost(b))}</span><Time s={POSTER_SECONDS} /></small></button>}
  </section>;
}

export function ShowsSheet() {
  const b = state.band!;
  return <><Title>Play a show</Title><div class="ladder">{VENUES.map((v, i) => {
    const stars = starsAt(b, v), pay = reward(b, v, stars), open = i < b.venues;
    return <div key={v.id} class={'row venue' + (open ? '' : ' shut')}><Pic id={v.id} locked={!open} /><div><h3>{v.name}</h3>{open ? <span class="rating"><Stars n={stars} /><CrowdSize n={v.crowd} /></span> : <CrowdSize n={v.crowd} />}{open && <><small class="earns">{money(pay.cash)}<Fame n={pay.fame} /></small></>}</div>
      {open ? <Act kind="hot" cost={v.cost ? money(v.cost) : 'Free'} time={showTime(b, v)} disabled={!!b.show || state.cash < v.cost} aria-label={`Go to the ${v.name.toLowerCase()}, ${v.cost ? money(v.cost) : 'free'}, ${duration(showTime(b, v))}`} onClick={() => game.play(v.id)}>Go</Act>
        : i == b.venues && <button class="btn act" disabled aria-label={`Opens after ${OPENS_NEXT} stars at the ${VENUES[i - 1]!.name.toLowerCase()}`}><span class="key">{Array.from({ length: OPENS_NEXT }, (_, n) => <Pic key={n} id="star" size={20} />)}</span><small>{VENUES[i - 1]!.name}</small></button>}</div>;
  })}</div></>;
}

export function ReviewSheet({ result: r }: { result: ShowResult }) {
  const [line, who] = r.venue.reviews[r.stars - 1]!;
  return <><h2 id="sheet-title">The band is back!</h2><div class="center"><Stars n={r.stars} size={44} /></div><div class="say">"{line}"<br /><small>{who}</small></div>
    <div class="gain"><div class="pay">+{money(r.cash)}</div><div class="pay"><FameGain n={r.fame} /></div></div>
    {r.rush && <div class="row rush"><span>{r.rush.products.map(id => <Pic key={id} id={id} size={r.rush!.products.length > 2 ? 32 : 48} grade={gradeOfProduct(state, id)} />)}</span><div class="pay"><Pic id="coin" size={24} alt="Sales " />x{RUSH_SPEED} <Time s={r.rush.left} /></div></div>}
    {r.improved.length > 0 && <div class="row grew">{r.improved.map(id => { const m = state.band!.members.find(m => m.id == id); return m && <div key={id}><Portrait id={id} size={48} product={m.product} grade={m.grade} /><span class="hidden">{MEMBERS[id]!.name}</span><Pips level={m.skill} of={MEMBERS[id]!.max} /><b class="up">+1</b></div>; })}</div>}
    {r.opened && <div class="row fresh"><Pic id={r.opened.id} /><div><h3>{r.opened.name}</h3><CrowdSize n={r.opened.crowd} /></div><b>New!</b></div>}
    <button class="btn wide stick" onClick={() => open(null)}>Unload the van</button></>;
}

export function NewSongSheet({ song }: { song: NewSong }) {
  return <><h2 id="sheet-title">{song.name}</h2><div class="center"><Stars n={song.stars} size={44} /></div><div class="say">{SONG_LINES[song.stars - 1]}</div>
    <button class="btn wide" onClick={() => open(null)}>{song.made ? 'Add to the setlist' : 'Never play it again'}</button></>;
}

const partOf = (m: BandMember) => m.skill < MEMBERS[m.id]!.max ? Math.min(1, m.practice / PRACTICE[m.skill - 1]!) : 0;

export function MemberSheet({ id }: { id: string }) {
  const b = state.band!, m = b.members.find(m => m.id == id);
  if (!m) return null;
  const def = MEMBERS[id]!, now = memberSound(m), worth = (c: { product: string; grade: number }) => memberSound({ ...m, ...c }), others = choices(state, id).sort((x, y) => worth(y) - worth(x)), best = Math.max(now + 1, ...others.map(worth));
  // with nobody to take the last place on stage, there is nothing to choose
  const stuck = !canMove(b, id) && !(m.stage ? onSofa(b) : onStage(b)).length;
  return <><Title>{def.name}</Title><div class="ask"><Portrait id={id} size={90} product={m.product} grade={m.grade} /><div class="stats"><div><b>Skill</b><Pips level={m.skill} of={def.max} part={partOf(m)} /></div><div><b>Charm</b><Pips level={def.charm} of={def.charm} /></div></div></div>
    <div class="say small">{def.line} <b>{def.quirkText}.</b></div>
    <div class={'picks' + (others.length > 2 ? ' four' : '')}><div class="pick now" aria-label={`Now: ${GRADES[m.grade]!.name} ${PRODUCTS[m.product]!.name}, Sound ${now}`} role="img"><Pic id={m.product} grade={m.grade} size={others.length > 2 ? 48 : 72} /><b>Sound {now}</b></div>
      {others.map(c => <button key={c.product} data-item={c.product} class={'pick' + (worth(c) == best ? ' good' : '')} disabled={!canChange(b)} aria-label={`${GRADES[c.grade]!.name} ${PRODUCTS[c.product]!.name}, Sound ${worth(c)}`} onClick={() => game.give(id, c.product)}><Pic id={c.product} grade={c.grade} size={others.length > 2 ? 48 : 72} /><b>Sound {worth(c)}</b></button>)}</div>
    <button class="btn alt wide" disabled={!canChange(b) || stuck} onClick={() => game.move(id)}>{m.stage ? 'Rest on the sofa' : 'Go on stage'}</button></>;
}

/** A few people to choose from. */
const Choose = ({ who, pick }: { who: BandMember[]; pick: (id: string) => void }) => <div class={'picks' + (who.length > 3 ? ' four' : '')}>{who.map(m => <button key={m.id} class="pick" data-member={m.id} disabled={!canChange(state.band)} onClick={() => pick(m.id)}><Portrait id={m.id} size={who.length > 3 ? 44 : 56} product={m.product} grade={m.grade} /><b>{MEMBERS[m.id]!.name}</b><Pips level={m.skill} of={MEMBERS[m.id]!.max} /></button>)}</div>;

export function SwapSheet({ id }: { id: string | null }) {
  const b = state.band!, onto = !id || !b.members.find(m => m.id == id)?.stage;
  return <><Title>{id ? `Swap ${MEMBERS[id]!.name} with` : 'Go on stage'}</Title><Choose who={id && onto ? onStage(b) : onSofa(b)} pick={other => game.swap(id, other)} /></>;
}

export function SpotSheet() {
  const next = nextSpot(state.band!);
  if (!next) return null;
  const ready = fameLevel(state.fame) >= next.level;
  return <><Title>Move the boxes</Title><div class="center"><Pic id="crate" size={96} /></div>
    <button class="btn gold wide" disabled={!ready || state.cash < next.cost} onClick={() => game.openSpot()}>Make a stage spot<small><span>{money(next.cost)}</span>{!ready && <span class="time"><Pic id="fame" size={16} />Fame level {next.level}</span>}</small></button></>;
}

/** Someone who could join. */
function Newcomer({ id, pick }: { id: string; pick?: () => void }) {
  const m = MEMBERS[id]!;
  return <div class="row who"><Portrait id={id} size={62} /><div><h3>{m.name} <small>{PRODUCTS[m.plays]!.name}</small></h3><div class="mini"><span>Skill</span><Pips level={m.skill} of={m.max} /><span>Charm</span><Pips level={m.charm} of={m.charm} /></div></div>
    {pick && <button class="btn act" disabled={!canChange(state.band)} aria-label={`Pick ${m.name}`} onClick={pick}>Pick</button>}{pick && <p>{m.line} <b>{m.quirkText}.</b></p>}</div>;
}

export function FacesSheet() {
  return <><Title>Fresh faces</Title>{state.band!.poster?.answers.map(id => <Newcomer key={id} id={id} pick={() => game.recruit(id)} />)}
    <button class="btn alt wide" onClick={() => game.turnDown()}>None of these</button></>;
}

export function RoomSheet({ id }: { id: string }) {
  const b = state.band!, go = (out: string) => game.recruit(id, out);
  return <><Title>Make room for {MEMBERS[id]!.name}</Title><Newcomer id={id} /><h3>Stage</h3><Choose who={onStage(b)} pick={go} /><h3>Sofa</h3><Choose who={onSofa(b)} pick={go} /></>;
}
