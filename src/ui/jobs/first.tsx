import { useRef, useState } from 'preact/hooks';
import { tone } from '../../audio/sound.ts';
import { gradeOfProduct } from '../../sim/requests.ts';
import { state } from '../../store.ts';
import { Pic } from '../bits.tsx';
import { useFrames, type Job } from './job.ts';

// The jobs of the first three shops: Strings, Percussion and Brass.

export function Tune({ over, done }: Job) {
  const needle = useRef<HTMLElement>(null), at = useRef(4), t = useRef(0);
  useFrames(!over, dt => { t.current += dt; at.current = 50 - 46 * Math.cos(t.current / .62); if (needle.current) needle.current.style.left = at.current + '%'; });
  return <><div class="gauge"><i ref={needle} style={{ left: '4%' }} /></div>
    {!over && <button class="btn wide" onClick={() => { const off = at.current - 50; tone(69 + off / 12, .6, 'triangle', .15); done(Math.abs(off) < 7); }}>Stop!</button>}</>;
}

/** Percent of the gauge, and how fast it fills. Past 100 it pops. */
const TIGHT = [60, 86] as const, TIGHTEN = 45;
export function Tighten({ product, over, done }: Job) {
  const needle = useRef<HTMLElement>(null), at = useRef(4), held = useRef(false), used = useRef(false), [popped, setPopped] = useState(false);
  const start = () => { if (over) return; used.current = true; held.current = true; };
  const stop = () => { if (!held.current) return; held.current = false; const good = at.current >= TIGHT[0] && at.current <= TIGHT[1]; tone(good ? 45 : 38, .35, 'triangle', .25); done(good); };
  useFrames(!over, dt => { if (!held.current) return; at.current += dt * TIGHTEN; if (needle.current) needle.current.style.left = Math.min(98, at.current) + '%'; if (at.current >= 100) { held.current = false; setPopped(true); tone(30, .2, 'sawtooth', .1); done(false); } });
  return <><div class="job"><span class={popped ? 'pop' : ''}><Pic id={product} size={120} grade={gradeOfProduct(state, product)} /></span></div>
    <div class="gauge tight"><i ref={needle} style={{ left: '4%' }} /></div>
    {!over && <button class="btn wide" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); start(); }} onPointerUp={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}
      onKeyDown={e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); if (!e.repeat) start(); } }} onKeyUp={e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); stop(); } }}
      // some screen readers can only click, so then the first click holds and the second lets go
      onClick={() => { if (!used.current) start(); else if (held.current) stop(); }}>Hold to tighten</button>}</>;
}

/** Percent added by each breath, lost every second, and seconds before they run out of air. */
const BREATH = 11, LEAK = 10, AIR = 8;
export function Blow({ product, stuck, over, done }: Job) {
  const meter = useRef<HTMLElement>(null), thing = useRef<HTMLSpanElement>(null), at = useRef(0), time = useRef(0), [out, setOut] = useState(false);
  const show = () => { if (meter.current) meter.current.style.width = Math.min(100, at.current) + '%'; if (thing.current) thing.current.style.setProperty('--out', String(Math.min(1, at.current / 100))); };
  useFrames(!over, dt => { if (!time.current) return; time.current += dt; at.current = Math.max(0, at.current - LEAK * dt); show(); if (time.current > AIR) done(false); });
  const blow = () => { time.current ||= .001; at.current += BREATH; tone(34 + at.current / 6, .18, 'sawtooth', .06); show(); if (at.current >= 100) { setOut(true); tone(72, .25, 'square', .05); done(true); } };
  return <><div class={'job blow ' + product + (out ? ' out' : '')}><span class="stuck" ref={thing}><Pic id={stuck!} size={60} alt={out ? stuck : ''} /></span><span class="horn"><Pic id={product} size={144} grade={gradeOfProduct(state, product)} /></span></div>
    <span class="meter push"><span><i ref={meter} style={{ width: 0 }} /></span></span>
    {!over && <button class="btn wide" onPointerDown={e => { e.preventDefault(); blow(); }} onClick={e => { if (!e.detail) blow(); }}>Blow!</button>}</>;
}

