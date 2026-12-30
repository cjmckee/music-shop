import type { JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { sfx } from '../audio/sound.ts';
import { MEMBERS, SONG_SOUND } from '../content/band.ts';
import { FIRST_PASS, KINDS, PLACES, SPARES, TOP, TRADE, type Box } from '../content/boxes.ts';
import { PRODUCTS } from '../content/departments.ts';
import { VENUES } from '../content/venues.ts';
import { game } from '../game.ts';
import { playing, setlistStars, sound, soundcheck, starsAt } from '../sim/band.ts';
import { boxAt, hasTwin, join, joins, passes, placesIn, shelfFull } from '../sim/soundcheck.ts';
import { fameLevel } from '../sim/state.ts';
import { notify, open, placeOf, state, ui } from '../store.ts';
import { NextStar, Portrait } from './band.tsx';
import { Lock, NeedsLevel, Pic, Stars, Title } from './bits.tsx';

// The sound check: everybody on stage with a row of their own, and what their boxes add to it. Something is picked up with a tap or
// dragged, and whatever it can do turns green.

const Level = ({ n }: { n: number }) => <i class={'lv' + (n == TOP ? ' top' : '')}>Lv {n}</i>;
const Change = ({ n }: { n: number }) => n ? <em class={n < 0 ? 'less' : ''}>{n > 0 ? '+' : '-'}{Math.abs(n)}</em> : null;

/** A place for a box, with or without one. adds: only for a box that can be heard. earns: it is part of what the genre adds. */
function Spot({ at, adds, earns }: { at: string; adds?: number; earns?: boolean }) {
  const b = state.band!, box = boxAt(b, placeOf(at)), held = ui.hold && ui.hold[0] != 'p' && ui.hold != at ? boxAt(b, placeOf(ui.hold)) : null, same = !!box && !!held && joins(box, held), giving = at[0] == 's' && ui.giving;
  const look = [box ? '' : 'empty', earns ? 'earns' : '', ui.hold == at ? ui.dragging ? 'lifted' : 'held' : '', same ? 'same' : '', same || box && !ui.hold && hasTwin(b, box) ? 'pair' : '', box && giving ? giving.includes(+at.slice(2)) ? 'gone' : 'give' : ''].filter(Boolean).join(' ');
  const name = box && [KINDS[box.k]!.name, box.level > 1 && `level ${box.level}`, adds != null && box.k != 'splitter' && `adds ${adds}`, same && 'join them', earns && 'counts for the genre'].filter(Boolean).join(', ');
  return <button class={'spot ' + look} data-at={at} aria-label={name || (earns ? 'Empty place, counts for the genre' : 'Empty place')} aria-pressed={giving ? giving.includes(+at.slice(2)) : ui.hold == at} onClick={() => game.tapPlace(at)}>
    {box && <Pic id={box.k} size={40} />}{box && box.level > 1 && <Level n={box.level} />}{box && adds != null && (box.k == 'splitter' ? <b class="down" /> : <b class={adds ? '' : 'none'}>{adds ? '+' + adds : 0}</b>)}</button>;
}

/** What it does now, and what it would do joined with the other one. */
const Says = ({ box }: { box: Box }) => { const k = KINDS[box.k]!, next = hasTwin(state.band!, box) ? join(box) : null;
  return <><b>{k.name}</b>{box.level > 1 && <Level n={box.level} />}<span>{k.says[box.level - 1]}</span>{next && <span class="then"><Level n={next.level} /> {k.says[next.level - 1]}</span>}</>; };

/** Whatever is in hand, or else what to do next. locked: the row of a lock that was tapped. */
function Below({ locked }: { locked: number | null }) {
  const b = state.band!, { hold, giving } = ui, box = hold && hold[0] != 'p' ? boxAt(b, placeOf(hold)) : null, n = passes(state), m = hold?.[0] == 'p' ? soundcheck(b).people[+hold.slice(2)]?.m : null, spare = b.check.spare.length;
  if (box) return <div class="info" aria-live="polite"><Says box={box} /></div>;
  if (m) return <div class="info" aria-live="polite"><b>{MEMBERS[m.id]!.name}</b><span>Charm {MEMBERS[m.id]!.charm}</span><button class="btn alt" aria-label={`Change what ${MEMBERS[m.id]!.name} plays: ${PRODUCTS[m.product]!.name}`} onClick={() => { sfx.tap(); open({ kind: 'member', id: m.id, back: true }); }}><Pic id={m.product} grade={m.grade} size={34} />Change</button></div>;
  if (giving) return <div class="two"><button class="btn alt" onClick={() => game.giveBoxes(false)}>Keep them</button><button class="btn gold" disabled={giving.length < TRADE} onClick={() => game.tradeBoxes()}>Trade {giving.length} of {TRADE}<small><Pic id="pass" size={20} />for a pass</small></button></div>;
  if (locked != null) return <div class="info why" aria-live="polite"><Lock /><span>Amps level {locked + 1} opens this.</span><button class="btn gold" onClick={() => { sfx.tap(); open({ kind: 'gear', back: true }); }}><Pic id="amps" size={26} />Upgrades</button></div>;
  if (shelfFull(b)) return <button class="btn gold wide" onClick={() => game.giveBoxes(true)}>Shelf full<small>Trade {TRADE} for <Pic id="pass" size={20} alt="a pass" /></small></button>;
  if (n > 0) return <button class="btn gold wide" onClick={() => game.newBox()}>New box<small><Pic id="pass" size={20} alt="Passes: " />{n} left</small></button>;
  const next = <div class="soon"><Pic id="pass" size={30} alt="Next pass:" /><NeedsLevel n={Math.max(FIRST_PASS, fameLevel(state.fame) + 1)} /></div>;
  return spare < TRADE ? next : <div class="two">{next}<button class="btn alt" onClick={() => game.giveBoxes(true)}>Trade {TRADE}<small><Pic id="pass" size={20} />for a pass</small></button></div>;
}

/** Boxes and people can be dragged as well as tapped. The picture under the finger is not part of the panel, so nothing cuts it off. */
function useDrag(root: { current: HTMLElement | null }) {
  useEffect(() => {
    const el = root.current!; let from: { at: string; x: number; y: number } | null = null, ghost: HTMLElement | null = null, over: Element | null = null, done = false;
    const under = (e: PointerEvent) => document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest<HTMLElement>('[data-at]')).find(x => x && (x.dataset.at![0] == 'p') == (from!.at[0] == 'p')) ?? null;
    const end = () => { ghost?.remove(); over?.classList.remove('over'); from = ghost = over = null; };
    const down = (e: PointerEvent) => { done = false; const at = (e.target as HTMLElement).closest<HTMLElement>('[data-at]')?.dataset.at; if (at && !ui.giving && game.canHold(at)) from = { at, x: e.clientX, y: e.clientY }; };
    const go = (e: PointerEvent) => {
      if (!from) return;
      if (!ghost) {
        if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 7) return;
        ghost = document.createElement('div'); ghost.id = 'ghost'; ghost.append(el.querySelector(`[data-at="${from.at}"] img`)!.cloneNode()); document.body.append(ghost); done = true; ui.hold = from.at; ui.dragging = true; sfx.tap(); notify();
      }
      ghost.style.transform = `translate(${e.clientX - 28}px,${e.clientY - 44}px)`;
      const now = under(e); if (now != over) { over?.classList.remove('over'); now?.classList.add('over'); over = now; }
    };
    const up = (e: PointerEvent) => { if (!from) return; const { at } = from, to = ghost && under(e)?.dataset.at, dragged = !!ghost; end(); if (dragged) game.drop(at, to || at); };
    const stop = () => { if (!from) return; const dragged = !!ghost, { at } = from; end(); if (dragged) game.drop(at, at); };
    // the click that comes after a drag is not a tap
    const click = (e: MouseEvent) => { if (done) { e.stopPropagation(); done = false; } };
    el.addEventListener('pointerdown', down); el.addEventListener('click', click, true); addEventListener('pointermove', go); addEventListener('pointerup', up); addEventListener('pointercancel', stop);
    return () => { end(); el.removeEventListener('pointerdown', down); el.removeEventListener('click', click, true); removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); };
  }, []);
}

/** In hand, a box from the board can also go on the shelf, and a spare has nothing to gain from another place there. */
const carries = () => !ui.hold ? '' : ui.hold[0] == 'p' ? ' people' : ui.hold[0] == 's' ? ' carry' : ' carry down';

export function SoundSheet() {
  const b = state.band!, { people, added, from, extra, gains, out, total } = soundcheck(b), v = VENUES[b.venues - 1]!, stars = starsAt(b, v), genre = playing(b), met = !!genre && b.genres.includes(genre.id), root = useRef<HTMLDivElement>(null), [locked, lock] = useState<number | null>(null);
  const known = fameLevel(state.fame) >= FIRST_PASS, earns = new Set(gains.flatMap(g => g.from.map(String))); useDrag(root);
  return <><Title tag={total}>Sound</Title>
    <div class={'check' + carries()} ref={root} onClick={e => { if (!(e.target as HTMLElement).closest('.closed')) lock(null); if (ui.hold && !(e.target as HTMLElement).closest('button')) { ui.hold = null; notify(); } }}>
      <div class="aim"><Pic id={v.id} size={32} alt={v.name} /><Stars n={stars} />{stars < v.sound.length && <NextStar have={sound(b, v.crowd)} need={v.sound[stars]!} />}</div>
      <div class="rack"><div class="playing"><Pic id="record" size={22} alt="Genre: " /><span>{!genre ? 'No genre' : met ? genre.name : '?'}</span><Pic id="note" size={22} alt="Setlist: " /><b>+{setlistStars(b) * SONG_SOUND}%</b>{known && met && <small>{genre.boost.says}</small>}</div>
        {Array.from({ length: b.spots }, (_, row) => { const p = people[row];
          return <div class={'wire' + (known ? '' : ' bare')} key={row}>
            {p ? <button class={'who' + (ui.hold == 'p,' + row ? ui.dragging ? ' lifted' : ' held' : '')} data-at={'p,' + row} aria-label={`${MEMBERS[p.m.id]!.name}, brings ${p.start}`} aria-pressed={ui.hold == 'p,' + row} onClick={() => game.tapPlace('p,' + row)}><Portrait id={p.m.id} size={42} product={p.m.product} grade={p.m.grade} />{p.genre && <i><Pic id="record" size={18} alt=" in the genre" /></i>}</button>
              : <button class="who nobody" aria-label="Free stage spot" onClick={() => game.tapSpot()} />}
            {known ? <>{p ? <u>{p.start}<span><Change n={from[row]!} />{extra[row] ? <em class="boost">+{extra[row]}</em> : null}</span></u> : <span />}
              {Array.from({ length: PLACES }, (_, i) => i < placesIn(b, row) ? <Spot key={i} at={`${row},${i}`} adds={added[row]?.[i]} earns={earns.has(`${row},${i}`)} /> : <button class={'spot closed' + (row == b.gear.amps ? ' next' : '') + (locked == row ? ' asked' : '')} key={i} aria-label={`Locked: Amps level ${row + 1} opens this place`} onClick={() => { if (ui.giving) return; sfx.tap(); ui.hold = null; lock(row); notify(); }}>{row == b.gear.amps && <Pic id="amps" size={30} />}<Lock /></button>)}</>
              : <b>{p && MEMBERS[p.m.id]!.name}</b>}
            {p && <u class="out">{out[row]}</u>}</div>; })}</div>
      {known && <div class="spares"><h3>Spare</h3><div>{Array.from({ length: SPARES }, (_, i) => <Spot key={i} at={`s,${i}`} />)}</div></div>}
      <div class="below"><Below locked={locked} /></div>
    </div></>;
}

/** The boxes a pass brings. Closing it loses nothing: the same ones are there next time. */
export function OfferSheet(): JSX.Element | null {
  const b = state.band!, { offer } = b.check; if (!offer) return null;
  return <><Title leave={() => open({ kind: 'sound' })}>Keep one</Title><div class="picks boxes">{offer.map(k => { const box: Box = { k, level: 1 }, twin = hasTwin(b, box);
    return <button class="pick" data-box={k} key={k} onClick={() => game.keepBox(k)}><Pic id={k} size={72} /><b>{KINDS[k]!.name}</b><small>{KINDS[k]!.says[0]}</small>{twin && <span class="have">Makes <Level n={2} /></span>}</button>; })}</div></>;
}
