import { useMemo, useState } from 'preact/hooks';
import { sfx } from '../audio/sound.ts';
import { portraitUrl } from '../art/player.ts';
import { BAND_NAMES, FOUNDERS, MEMBERS, NAME_LENGTH, SONG_LINES, SONG_SECONDS } from '../content/band.ts';
import { PRODUCTS } from '../content/departments.ts';
import { OPENS_NEXT, RUSH_SPEED, VENUES } from '../content/venues.ts';
import { game } from '../game.ts';
import { cleanName, reward, setlist, showTime, sound, starsAt, type NewSong, type ShowResult } from '../sim/band.ts';
import { gradeOfProduct } from '../sim/requests.ts';
import { open, state } from '../store.ts';
import { Act, CrowdSize, Fame, Pic, Pips, Stars, Time, Title } from './bits.tsx';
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
  const b = state.band!, { show, writing } = b;
  return <section class="band" aria-label="The band"><div class="top"><h2>{b.name}</h2><span class="tag">Sound {sound(b)}</span></div>
    <div class="two">
      {!show ? <button class="btn hot" onClick={() => open({ kind: 'shows' })}>Play a show</button>
        : show.left ? <button class="btn" disabled aria-label={`Playing a show, ${duration(show.left)}`}><Pic id="van" size={24} /><small><Time s={show.left} /></small></button>
          : <button class="btn hot" onClick={() => game.collectShow()}>They are back!</button>}
      {!writing ? <button class="btn gold" onClick={() => game.write()}>Write a song<small><Time s={SONG_SECONDS} /></small></button>
        : writing.left ? <button class="btn" disabled aria-label={`Writing a song, ${duration(writing.left)}`}><Pic id="note" size={24} /><small><Time s={writing.left} /></small></button>
          : <button class="btn gold" onClick={() => game.finishSong(false)}>Finish the song</button>}
    </div>
    <div class="set"><h3>Setlist</h3>{setlist(b).map(x => <div key={x.name}><b>{x.name}</b><Stars n={x.stars} /></div>)}</div>
  </section>;
}

export function ShowsSheet() {
  const b = state.band!;
  return <><Title>Play a show</Title><div class="ladder">{VENUES.map((v, i) => {
    const stars = starsAt(b, v), pay = reward(b, v, stars), open = i < b.venues;
    return <div key={v.id} class={'row venue' + (open ? '' : ' shut')}><Pic id={v.id} locked={!open} /><div><h3>{v.name}</h3><CrowdSize n={v.crowd} />{open && <><Stars n={stars} /><small>{money(pay.cash)}, {pay.fame} fame</small></>}</div>
      {open ? <Act kind="hot" cost={v.cost ? money(v.cost) : 'Free'} time={showTime(b, v)} disabled={!!b.show || state.cash < v.cost} aria-label={`Go to the ${v.name.toLowerCase()}, ${v.cost ? money(v.cost) : 'free'}, ${duration(showTime(b, v))}`} onClick={() => game.play(v.id)}>Go</Act>
        : i == b.venues && <button class="btn act" disabled aria-label={`Opens after ${OPENS_NEXT} stars at the ${VENUES[i - 1]!.name.toLowerCase()}`}><span class="key">{Array.from({ length: OPENS_NEXT }, (_, n) => <Pic key={n} id="star" size={20} />)}</span><small>{VENUES[i - 1]!.name}</small></button>}</div>;
  })}</div></>;
}

export function ReviewSheet({ result: r }: { result: ShowResult }) {
  const [line, who] = r.venue.reviews[r.stars - 1]!;
  return <><h2 id="sheet-title">The band is back!</h2><div class="center"><Stars n={r.stars} size={44} /></div><div class="say">"{line}"<br /><small>{who}</small></div>
    <div class="gain"><div class="pay">+{money(r.cash)}</div><div class="pay"><Fame n={r.fame} /></div></div>
    {r.rush && <div class="row rush"><span>{r.rush.products.map(id => <Pic key={id} id={id} size={r.rush!.products.length > 2 ? 32 : 48} grade={gradeOfProduct(state, id)} />)}</span><div class="pay"><Pic id="coin" size={24} alt="Sales " />x{RUSH_SPEED} <Time s={r.rush.left} /></div></div>}
    {r.improved.length > 0 && <div class="row grew">{r.improved.map(id => { const m = state.band!.members.find(m => m.id == id); return m && <div key={id}><Portrait id={id} size={48} product={m.product} grade={m.grade} /><span class="hidden">{MEMBERS[id]!.name}</span><Pips level={m.skill} of={MEMBERS[id]!.max} /><b class="up">+1</b></div>; })}</div>}
    {r.opened && <div class="row fresh"><Pic id={r.opened.id} /><div><h3>{r.opened.name}</h3><CrowdSize n={r.opened.crowd} /></div><b>New!</b></div>}
    <button class="btn wide stick" onClick={() => open(null)}>Unload the van</button></>;
}

export function NewSongSheet({ song }: { song: NewSong }) {
  return <><h2 id="sheet-title">{song.name}</h2><div class="center"><Stars n={song.stars} size={44} /></div><div class="say">{SONG_LINES[song.stars - 1]}</div>
    <button class="btn wide" onClick={() => open(null)}>{song.made ? 'Add to the setlist' : 'Never play it again'}</button></>;
}
