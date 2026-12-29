import { useMemo, useState } from 'preact/hooks';
import { sfx } from '../audio/sound.ts';
import { portraitUrl } from '../art/player.ts';
import { BAND_NAMES, CHARM_FAME, FOUNDERS, HIT, MEMBERS, SCORES, TAKES, MAX_SKILL, MAX_SLOTS, NAME_LENGTH, PRACTICE, SONG_LINES, SONG_SECONDS, SONG_SOUND } from '../content/band.ts';
import { GEAR, SHOW_GEAR, SONG_GEAR, type Extra, type GearId } from '../content/extras.ts';
import { GENRES, genrePay, type Genre } from '../content/genres.ts';
import { FIND, FLYER_STARS, FOUND } from '../content/finds.ts';
import { GRADES } from '../content/grades.ts';
import { PRODUCTS } from '../content/departments.ts';
import { OPENS_NEXT, RUSH_SPEED, VENUES, type Venue } from '../content/venues.ts';
import { game } from '../game.ts';
import { canChange, canMove, canSetUp, cleanName, genresFor, isAway, memberSound, nextOut, partFor, playing, choices, gearCost, nextSpot, onSofa, onStage, reward, showTime, slotCost, sound, soundParts, stageSkill, starsAt, starsNow, type Go, type NewSong, type ShowResult } from '../sim/band.ts';
import { venuesAsked } from '../sim/board.ts';
import { tableFrom } from '../sim/finds.ts';
import { gradeOfProduct } from '../sim/requests.ts';
import { fameLevel, type BandMember, type Song } from '../sim/state.ts';
import { open, state } from '../store.ts';
import { AlbumIcon } from './albums.tsx';
import { Act, Bonus, CrowdSize, Extras, Fame, FameGain, FameShare, Lock, NeedsLevel, Pic, Pips, Stars, Time, Title } from './bits.tsx';
import { duration, money } from './format.ts';
import { Trip } from './tours.tsx';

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
  const b = state.band!, { show, writing, tour } = b, genre = playing(b), touring = !!tour && tour.left > 0;
  return <section class={'band' + (touring ? ' touring' : '')} aria-label="The band"><div class="top"><h2>{b.name}</h2><button class="tag" onClick={() => { sfx.tap(); open({ kind: 'sound' }); }}>Sound {sound(b)}</button><button class="gear" aria-label="Gear for the garage" onClick={() => { sfx.tap(); open({ kind: 'gear' }); }}><Pic id="amps" size={24} /></button></div>
    {touring ? <Trip /> : <button class={'genre' + (genre ? ' lit' : '')} onClick={() => { sfx.tap(); open({ kind: 'genres' }); }}><Pic id="record" size={28} /><b>{!genre ? 'Genres' : b.genres.includes(genre.id) ? genre.name : '?'}</b>{genre ? <Bonus share={genrePay(genre)} /> : <span>{b.genres.length} / {GENRES.length}</span>}</button>}
    <div class={touring ? 'one' : 'two'}>
      {touring ? null : tour ? <button class="btn hot" onClick={() => game.collectTour()}>They are back!</button> : !show ? <button class="btn hot" onClick={() => open({ kind: 'shows' })}>Play a show</button>
        : show.left ? <button class="btn" disabled aria-label={`Playing a show, ${duration(show.left)}`}><Pic id="van" size={24} /><small><Time s={show.left} /></small></button>
          : <button class="btn hot" onClick={() => game.collectShow()}>They are back!</button>}
      {!writing ? <button class="btn gold" onClick={() => game.write()}>Write a song<small><Time s={SONG_SECONDS} /></small></button>
        : writing.left ? <button class="btn" disabled aria-label={`Writing a song, ${duration(writing.left)}`}><Pic id="note" size={24} /><small><Time s={writing.left} /></small></button>
          : <button class="btn gold" onClick={() => open({ kind: 'jam' })}>Finish the song</button>}
    </div>
    <Setlist />
  </section>;
}

/** Newest song first, so the one that leaves next is at the bottom. Every slot there is: with a song, waiting for one, for sale, or locked until the one before it is bought. */
function Setlist() {
  const b = state.band!, { songs } = b, out = nextOut(b), cost = slotCost(b), later = MAX_SLOTS - b.slots - 1;
  return <div class="set"><div class="top"><h3>Setlist</h3><span class="soft" role="img" aria-label={`${songs.length} of ${b.slots} open slots filled`}>{songs.length} / {b.slots}</span></div>
    {songs.toReversed().map(x => <div key={x.name} class={(starsNow(x) >= HIT ? 'hit' : '') + (x == out ? ' out' : '')}>{x == out && <span class="hidden">Next to go: </span>}<b>{x.name}</b><Stars n={starsNow(x)} was={x.stars} /></div>)}
    {Array.from({ length: b.slots - songs.length }, (_, i) => <div key={i} class="free">Free slot</div>)}
    {cost != null && <div class="shut-slots"><button class="slot" disabled={state.cash < cost} aria-label={`Unlock song slot ${b.slots + 1}, ${money(cost)}`} onClick={() => game.openSlot()}><Lock /><span>Song slot {b.slots + 1}</span><b>{money(cost)}</b></button>
      {later > 0 && <span class="later" role="img" aria-label={`${later} more locked`}>{Array.from({ length: later }, (_, i) => <i key={i}><Lock /></i>)}</span>}</div>}</div>;
}

/** Everything Sound is made of. The numbers add up to it, and most lead to where they can go up. */
export function SoundSheet() {
  const b = state.band!, { people, stars, setlist, amps } = soundParts(b);
  return <><Title tag={sound(b)}>Sound</Title><div class="parts">
    {people.map(({ m, adds }) => <button key={m.id} onClick={() => { sfx.tap(); open({ kind: 'member', id: m.id }); }}><Portrait id={m.id} size={40} product={m.product} grade={m.grade} /><span><b>{MEMBERS[m.id]!.name}</b><Pips level={m.skill} of={MAX_SKILL} part={partOf(m)} /></span><Pic id={m.product} grade={m.grade} size={32} /><u>+{adds}</u></button>)}
    <div><Pic id="note" size={36} /><span><b>Setlist</b><span class="sum">{stars}<Pic id="star" size={18} alt=" stars" /></span></span><small>+{stars * SONG_SOUND}%</small><u>+{setlist}</u></div>
    <button onClick={() => { sfx.tap(); open({ kind: 'gear' }); }}><Pic id="amps" size={36} /><span><b>Amps</b><Pips level={b.gear.amps} of={GEAR.find(x => x.id == 'amps')!.levels} /></span><i /><u>+{amps}</u></button></div></>;
}
/** What a show or a song did to it. */
export const SoundStep = ({ sound: [from, to] }: { sound: [number, number] }) => from == to ? null : <div class={'change' + (to < from ? ' down' : '')}><Pic id="amps" size={28} /><b>Sound</b>{from}<i class="to" role="img" aria-label=" to " />{to}</div>;
/** Their Sound for this crowd, and what one more star takes. */
const NextStar = ({ have, need }: { have: number; need: number }) => <span class="meter louder" role="img" aria-label={`Sound ${have} of ${need} for one more star`}><span><i style={{ width: have / need * 100 + '%' }} /></span><b>{have} of {need}</b></span>;

export function GearSheet() {
  const b = state.band!, list = (all: Extra<GearId>[]) => <Extras all={all} level={id => b.gear[id]} cost={id => gearCost(b, id)} buy={id => game.buyGear(id)} />;
  return <><Title>The garage</Title><div class="ladder goods"><h3>Every show</h3>{list(SHOW_GEAR)}<h3>Stars for every song</h3>{list(SONG_GEAR)}</div></>;
}

/** Everything the open shops could play. Not played yet: no name, and only what the newest shop sells is not a shadow. */
export function GenresSheet() {
  const b = state.band!, now = playing(b);
  return <><Title>Genres</Title><div class="top"><h3>While they are on stage</h3><span class="soft">{b.genres.length} / {GENRES.length}</span></div><div class="ladder">{genresFor(state).map(g => {
    const known = b.genres.includes(g.id), on = g == now;
    return <div key={g.id} class={'row style' + (on ? ' lit' : '')} data-genre={g.id}><span class="plays">{g.plays.map((p, i) => { const seen = known || on || i == g.plays.length - 1; return <span key={p} class={known && !on && !partFor(state, p) ? 'out' : ''}><Pic id={p} size={30} locked={!seen} alt={seen ? PRODUCTS[p]!.name : 'Something else'} /></span>; })}</span>
      <div><h3>{known ? g.name : '?'}</h3><Bonus share={genrePay(g)} /></div>
      {on ? <Act disabled>On stage</Act> : known && <Act kind="gold" time={b.show?.left || undefined} disabled={!canSetUp(state, g.id)} aria-label={`Set up: ${g.name}`} onClick={() => game.setUp(g.id)}>Set up</Act>}</div>;
  })}</div></>;
}

const ROWS = 5;
/** A few at a time: the newest ones and what comes next. Below them the older ones that a goal asks for, or that bring a table nobody else does. */
function venuesToShow() {
  const b = state.band!, first = Math.max(0, Math.min(VENUES.length, b.venues + 2) - ROWS), newest = VENUES.slice(first, first + ROWS), older = VENUES.slice(0, Math.min(first, b.venues)), asked = venuesAsked(state), brings = (v: Venue) => tableFrom(state, v.id)?.id;
  return [...newest, ...older.filter((v, i) => asked.includes(v.id) || brings(v) && ![...older.slice(i + 1), ...newest].some(w => brings(w) == brings(v)))];
}
export function ShowsSheet() {
  const b = state.band!;
  return <><Title>Play a show</Title><div class="ladder">{venuesToShow().map(v => {
    const i = VENUES.indexOf(v);
    const stars = starsAt(b, v), pay = reward(b, v, stars), open = i < b.venues, table = open && tableFrom(state, v.id);
    return <div key={v.id} class={'row venue' + (open ? '' : ' shut')}><span class="flyer"><Pic id={v.id} locked={!open} />{table && stars >= FLYER_STARS && <Pic id={table.id} size={28} alt={`Brings the flea market: ${table.name}`} />}</span><div><h3>{v.name}</h3>{open ? <span class="rating"><Stars n={stars} /><CrowdSize n={v.crowd} /></span> : <CrowdSize n={v.crowd} />}{open && <>{stars < v.sound.length && <NextStar have={sound(b, v.crowd)} need={v.sound[stars]!} />}<small class="earns">{money(pay.cash)}<Fame n={pay.fame} /></small></>}</div>
      {open ? <Act kind="hot" time={showTime(b, v)} disabled={isAway(b)} aria-label={`Go to the ${v.name.toLowerCase()}, ${duration(showTime(b, v))}`} onClick={() => game.play(v.id)}>Go</Act>
        : i == b.venues && <button class="btn act" disabled aria-label={`Opens after ${OPENS_NEXT} stars at the ${VENUES[i - 1]!.name.toLowerCase()}`}><span class="key">{Array.from({ length: OPENS_NEXT }, (_, n) => <Pic key={n} id="star" size={20} />)}</span><small>{VENUES[i - 1]!.name}</small></button>}</div>;
  })}</div></>;
}

// What a show and a tour both bring home, besides cash and fame.
export const Tired = ({ songs }: { songs: Song[] }) => songs.length ? <div class="lines tired">{songs.map(x => <div key={x.name}><b>{x.name}</b><Stars n={starsNow(x)} was={x.stars} /></div>)}</div> : null;
export const Improved = ({ ids }: { ids: string[] }) => ids.length ? <div class={'row grew' + (ids.length > 4 ? ' many' : '')}>{ids.map(id => { const m = state.band!.members.find(m => m.id == id); return m && <div key={id}><Portrait id={id} size={48} product={m.product} grade={m.grade} /><span class="hidden">{MEMBERS[id]!.name}</span><Pips level={m.skill} of={MAX_SKILL} /><b class="up">+1</b></div>; })}</div> : null;
export const FoundGenre = ({ genre }: { genre: Genre }) => <div class="row fresh"><Pic id="record" /><div><h3>{genre.name}</h3><Bonus share={genrePay(genre)} /></div><b>New!</b></div>;

export function ReviewSheet({ result: r }: { result: ShowResult }) {
  const [line, who] = r.venue.reviews[r.stars - 1]!;
  return <><h2 id="sheet-title">The band is back!</h2><div class="center"><Stars n={r.stars} size={44} /></div><div class="say">"{line}"<br /><small>{who}</small></div>
    <div class="gain"><div class="pay">+{money(r.cash)}</div><div class="pay"><FameGain n={r.fame} /></div></div>
    {r.rush && <div class="row rush"><span>{r.rush.products.map(id => <Pic key={id} id={id} size={r.rush!.products.length > 2 ? 32 : 48} grade={gradeOfProduct(state, id)} />)}</span><div><h3>Sales rush</h3><div class="pay">x{RUSH_SPEED} <Time s={r.rush.left} /></div></div></div>}
    <Tired songs={r.tired} /><Improved ids={r.improved} /><SoundStep sound={r.sound} />
    {r.found && <FoundGenre genre={r.found} />}
    {r.opened && <div class="row fresh"><Pic id={r.opened.id} /><div><h3>{r.opened.name}</h3><CrowdSize n={r.opened.crowd} /></div><b>New!</b></div>}
    {r.route && <div class="row fresh"><Pic id={r.route.id} /><div><h3>{r.route.name}</h3><small>Tour, {r.route.hours} h</small></div><b>New!</b></div>}
    {r.flyer && <div class="row fresh"><span class="flyer"><Pic id="flyer" /><Pic id={r.flyer.id} size={28} /></span><div><h3>Flea market</h3><small>{r.flyer.name}</small>{r.instead && <small>Instead of the {r.instead.name.toLowerCase()}</small>}</div><b>In town!</b></div>}
    <button class="btn wide stick" onClick={() => open(null)}>Unload the van</button></>;
}

/** Who had a go at a song: everybody together, everybody again on tape, or somebody with a try of their own. */
export const TryPic = ({ id, take, size = 26 }: Go & { size?: number }) => id ? <Portrait id={id} size={size + 8} /> : <Pic id={take == null ? 'note' : 'tape'} size={size} />;
export const tryName = ({ id, take }: Go) => id ? MEMBERS[id]!.name : take == null ? 'The band' : TAKES[take]!;

export function NewSongSheet({ song }: { song: NewSong }) {
  const top = Math.max(...song.tries.map(t => t.stars)), best = song.tries.findIndex(t => t.stars == top), { chance } = song, skill = stageSkill(state.band!);
  return <><div class="center">{song.stars >= HIT && <u class="stamp">It's a hit!</u>}<h2 id="sheet-title">{song.name}</h2></div>
    <div class="lines drafts">{song.tries.map((t, i) => <div key={i} class={i == best ? 'best' : ''}><TryPic {...t} size={18} /><b>{tryName(t)}{!t.id && t.take == null && <Pips level={Math.floor(skill)} of={MAX_SKILL} part={skill % 1} />}</b><Stars n={t.stars} /></div>)}
      <div class={song.extra ? 'best' : ''}><Pic id="hand" size={24} /><b>You</b><span class="score">{SCORES[song.score]!.name}{top < HIT && <span role="img" aria-label={`${chance}% chance of one more star: ${song.extra ? 'yes' : 'no'}`}>{chance}%<Pic id="star" size={18} locked={!song.extra} /></span>}</span></div></div>
    <div class="got"><Stars n={song.stars} size={44} /><SoundStep sound={song.sound} /></div><div class="say">{SONG_LINES[song.stars - 1]}</div>
    {song.kept.length > 0 && <div class="row kept"><small>Goes on an album</small><div class="lines">{song.kept.map(x => <div key={x.name}><b>{x.name}</b><Stars n={x.stars} /></div>)}</div><i class="to" role="img" aria-label=" to " /><AlbumIcon /></div>}
    <button class="btn wide stick" onClick={() => game.keepSong(song)}>Add to the setlist</button></>;
}

/** An instrument somebody can hold, for screen readers. */
const nameOf = (c: { product: string; grade: number }) => c.grade == FOUND ? FIND[c.product]!.name : `${GRADES[c.grade]!.name} ${PRODUCTS[c.product]!.name}`;
const partOf = (m: BandMember) => m.skill < MAX_SKILL ? Math.min(1, m.practice / PRACTICE[m.skill - 1]!) : 0;

/** What somebody is good at. All of it only counts on stage. */
const Good = ({ id, skill, part }: { id: string; skill: number; part?: number }) => { const { charm, quirkText } = MEMBERS[id]!; return <div class="stats"><h3>While on stage</h3><div><b>Skill</b><Pips level={skill} of={MAX_SKILL} part={part} /></div><div><b>Charm</b><Pips level={charm} of={charm} /><FameShare share={charm * CHARM_FAME} /></div><p>{quirkText}</p></div>; };

export function MemberSheet({ id }: { id: string }) {
  const b = state.band!, m = b.members.find(m => m.id == id);
  if (!m) return null;
  const def = MEMBERS[id]!, away = (b.show ?? b.tour)?.left, now = memberSound(m), worth = (c: { product: string; grade: number }) => memberSound({ ...m, ...c }), others = choices(state, id).sort((x, y) => worth(y) - worth(x)), best = Math.max(now + 1, ...others.map(worth));
  // with nobody to take the last place on stage, there is nothing to choose
  const stuck = !canMove(b, id) && !(m.stage ? onSofa(b) : onStage(b)).length;
  return <><Title>{def.name}</Title><div class="ask"><Portrait id={id} size={90} product={m.product} grade={m.grade} /><Good id={id} skill={m.skill} part={partOf(m)} /></div>
    <div class="say small">{def.line}</div>
    <div class={'picks' + (others.length > 2 ? ' four' : '')}><div class="pick now" aria-label={`Now: ${nameOf(m)}, Sound ${now}`} role="img"><Pic id={m.product} grade={m.grade} size={others.length > 2 ? 48 : 72} /><b>Sound {now}</b></div>
      {others.map(c => <button key={c.product + c.grade} data-item={c.grade == FOUND ? 'find-' + c.product : c.product} class={'pick' + (worth(c) == best ? ' good' : '')} disabled={!canChange(b)} aria-label={`${nameOf(c)}, Sound ${worth(c)}`} onClick={() => game.give(id, c.product, c.grade)}><Pic id={c.product} grade={c.grade} size={others.length > 2 ? 48 : 72} /><b>Sound {worth(c)}</b></button>)}</div>
    <button class="btn alt wide" disabled={!canChange(b) || stuck} onClick={() => game.move(id)}>{m.stage ? 'Rest on the sofa' : 'Go on stage'}{away != null && <small>{away ? <>Back in <Time s={away} words={!!b.tour} /></> : 'They are back!'}</small>}</button></>;
}

/** A few people to choose from. */
const Choose = ({ who, pick, always = false }: { who: BandMember[]; pick: (id: string) => void; /** Also while the band is away. */ always?: boolean }) => <div class={'picks' + (who.length > 3 ? ' four' : '')}>{who.map(m => <button key={m.id} class="pick" data-member={m.id} disabled={!always && !canChange(state.band)} onClick={() => pick(m.id)}><Portrait id={m.id} size={who.length > 3 ? 44 : 56} product={m.product} grade={m.grade} /><b>{MEMBERS[m.id]!.name}</b><Pips level={m.skill} of={MAX_SKILL} /></button>)}</div>;

export function SwapSheet({ id }: { id: string | null }) {
  const b = state.band!, onto = !id || !b.members.find(m => m.id == id)?.stage;
  return <><Title>{id ? `Swap ${MEMBERS[id]!.name} with` : 'Go on stage'}</Title><Choose who={id && onto ? onStage(b) : onSofa(b)} pick={other => game.swap(id, other)} /></>;
}

export function SpotSheet() {
  const next = nextSpot(state.band!);
  if (!next) return null;
  const ready = fameLevel(state.fame) >= next.level;
  return <><Title>Move the boxes</Title><div class="center"><Pic id="crate" size={96} /></div>
    <button class="btn gold wide" disabled={!ready || state.cash < next.cost} onClick={() => game.openSpot()}>Make a stage spot<small><span>{money(next.cost)}</span>{!ready && <NeedsLevel n={next.level} />}</small></button></>;
}

/** The musician who came with a new shop. They are already in the garage. */
export function JoinedSheet({ id }: { id: string }) {
  const m = MEMBERS[id]!;
  return <><h2 id="sheet-title">{m.name} joins the band!</h2><div class="ask"><Portrait id={id} size={90} /><Good id={id} skill={m.skill} /></div>
    <div class="say small">{m.line}</div>
    <button class="btn wide" onClick={() => open(null)}>Welcome to the garage</button></>;
}

export const SofaSheet = () => <><Title>On the sofa</Title><Choose who={onSofa(state.band!)} pick={id => open({ kind: 'member', id })} always /></>;
