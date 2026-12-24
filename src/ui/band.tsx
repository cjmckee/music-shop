import { useMemo, useState } from 'preact/hooks';
import { sfx } from '../audio/sound.ts';
import { portraitUrl } from '../art/player.ts';
import { BAND_NAMES, FOUNDERS, MEMBERS, NAME_LENGTH } from '../content/band.ts';
import { PRODUCTS } from '../content/departments.ts';
import { game } from '../game.ts';
import { cleanName, sound } from '../sim/band.ts';
import { state } from '../store.ts';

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
  const b = state.band!;
  return <section class="band" aria-label="The band"><div class="top"><h2>{b.name}</h2><span class="tag">Sound {sound(b)}</span></div></section>;
}
