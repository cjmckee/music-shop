import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { sfx, tone } from '../../audio/sound.ts';
import { gradeOfProduct } from '../../sim/requests.ts';
import { state } from '../../store.ts';
import { Pic } from '../bits.tsx';
import type { Job } from './job.ts';
import './pull.css';

/** One octave of white keys, and how long a good one stays down. */
const NOTES = [60, 62, 64, 65, 67, 69, 71], NAMES = 'CDEFGAB', DOWN = 170;
/** Pixels up before the stuck key comes free, and before a good one snaps, which takes a much longer pull. */
const FREE = 16, SNAP = 34;

/** Play along the keys: tapped, or slid across. The one that does not come back up has something under it. */
export function Pull({ product, stuck, over, done }: Job) {
  const jam = useMemo(() => 1 + Math.floor(Math.random() * (NOTES.length - 2)), []);
  const [down, setDown] = useState<number[]>([]), [jammed, setJammed] = useState(false), [broke, setBroke] = useState(-1);
  const row = useRef<HTMLDivElement>(null), finger = useRef<{ key: number; x: number; y: number; first: boolean } | null>(null), timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const lift = (i: number, px: number) => (row.current?.children[i] as HTMLElement | undefined)?.style.setProperty('--lift', px + 'px');
  const free = () => { finger.current = null; lift(jam, 0); tone(NOTES[jam]! + 12, .3, 'triangle', .15); done(true); };
  const snap = (i: number) => { finger.current = null; lift(i, 0); setBroke(i); tone(33, .15, 'sawtooth', .08); done(false); };
  const play = (i: number) => {
    if (i == jam) { if (!jammed) { setJammed(true); sfx.thud(); tone(NOTES[i]! - 1, .12, 'triangle', .1); } return; }
    tone(NOTES[i]!, .45, 'triangle', .15); setDown(d => [...d, i]); timers.current.push(setTimeout(() => setDown(d => { const at = d.indexOf(i); return d.filter((_, n) => n != at); }), DOWN) as unknown as number);
  };
  /** Pressing the stuck key again also gets it out, for anyone who cannot drag. */
  const press = (i: number) => { if (over) return; if (i == jam && jammed) free(); else play(i); };
  const pull = (i: number) => { if (over) return; if (i == jam) free(); else snap(i); };
  const under = (x: number) => { const r = row.current!.getBoundingClientRect(); return Math.min(NOTES.length - 1, Math.max(0, Math.floor((x - r.left) / r.width * NOTES.length))); };

  return <div class={'job pull ' + product}><Pic id={product} size={72} grade={gradeOfProduct(state, product)} />
    <div class="keybed" ref={row}
      onPointerDown={e => { if (over || finger.current) return; e.currentTarget.setPointerCapture(e.pointerId); const key = under(e.clientX); finger.current = { key, x: e.clientX, y: e.clientY, first: !(key == jam && jammed) }; if (finger.current.first) play(key); }}
      onPointerMove={e => {
        const f = finger.current; if (!f || over) return;
        const key = under(e.clientX), up = f.y - e.clientY, across = Math.abs(e.clientX - f.x);
        if (key != f.key && up < across) { lift(f.key, 0); finger.current = { key, x: e.clientX, y: e.clientY, first: true }; play(key); return; }
        const pulled = up > across ? Math.max(0, up) : 0;
        if (pulled >= (f.key == jam ? FREE : SNAP)) pull(f.key); else lift(f.key, f.key == jam ? pulled : pulled / 3);
      }}
      // a tap on the key that is already down lets go here without having moved
      onPointerUp={() => { const f = finger.current; finger.current = null; if (!f || over) return; lift(f.key, 0); if (!f.first) press(f.key); }}
      onPointerCancel={() => { if (finger.current) lift(finger.current.key, 0); finger.current = null; }}
      onContextMenu={e => e.preventDefault()}>
      {NOTES.map((_, i) => <button key={i} disabled={over} class={(i == jam && jammed && (!over || broke >= 0) ? 'jam ' : '') + (i == jam && over && broke < 0 ? 'right ' : '') + (i == broke ? 'broke ' : '') + (down.includes(i) ? 'down' : '')}
        aria-label={`Key ${NAMES[i]}${i == jam && jammed ? ', it stays down' : ''}`}
        onClick={e => { if (!e.detail) press(i); }}
        onKeyDown={e => { if (e.key == 'ArrowUp') { e.preventDefault(); pull(i); } if (e.key == 'ArrowLeft' || e.key == 'ArrowRight') { e.preventDefault(); (row.current!.children[i + (e.key == 'ArrowLeft' ? -1 : 1)] as HTMLElement | undefined)?.focus(); } }}><u /></button>)}
    </div>
    {over && broke < 0 && stuck && <span class="found" style={{ '--from': (jam + .5) / NOTES.length * (row.current?.clientWidth ?? 0) + 'px' }}><Pic id={stuck} size={72} alt={stuck} /></span>}</div>;
}
