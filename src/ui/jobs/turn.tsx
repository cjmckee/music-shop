import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { hum, tone } from '../../audio/sound.ts';
import { gradeOfProduct } from '../../sim/requests.ts';
import { state } from '../../store.ts';
import { Pic } from '../bits.tsx';
import { useFrames, type Job } from './job.ts';
import './turn.css';

/** The knob goes from 0 to 100, over this many degrees. It is quiet this close to the right spot, and good after this many seconds there. */
const SWEEP = 270, QUIET = 3.5, HOLD = .6, STEP = 3;
/** The screen, in its own big pixels. */
const W = 100, H = 28, MID = 14;

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** How bad the hum is, 0 to 1. */
const wobble = (off: number) => off <= QUIET ? 0 : Math.min(1, .1 + (off - QUIET) / 42);

function draw(c: HTMLCanvasElement, w: number, t: number, end: 'good' | 'bad' | null) {
  const g = c.getContext('2d')!, R = (x: number, y: number, a: number, b: number, color: string) => { g.fillStyle = color; g.fillRect(x, y, a, b); };
  R(0, 0, W, H, '#16233f'); for (let x = 9; x < W; x += 10) R(x, 0, 1, H, '#203459'); R(0, MID - 6, W, 1, '#203459'); R(0, MID + 7, W, 1, '#203459');
  if (end == 'bad') {
    // the fuse is gone, and it would like to lie down
    for (const x of [38, 58]) for (let i = 0; i < 5; i++) { R(x + i, 7 + i, 1, 1, '#ff8a7a'); R(x + 4 - i, 7 + i, 1, 1, '#ff8a7a'); }
    for (let x = 44; x < 57; x++) R(x, 18 + (x >> 1) % 2, 1, 2, '#ff8a7a'); return;
  }
  const color = w ? w > .5 ? '#ff7ac0' : '#ffd85e' : '#5ff0a8';
  // the flat line turns out to be a smile
  if (end == 'good') { R(0, MID + 3, 40, 2, color); R(60, MID + 3, 40, 2, color); for (const [x, y, n] of [[40, 4, 2], [42, 5, 3], [45, 6, 10], [55, 5, 3], [58, 4, 2]] as const) R(x, MID + y, n, 2, color); for (const x of [40, 57]) R(x, 6, 3, 5, color); return; }
  let last = MID; for (let x = 0; x < W; x++) { const y = Math.round(MID - .5 + w * 11 * (Math.sin(x * .32 + t * 9) * .72 + Math.sin(x * .83 - t * 13) * .28)); if (!x) last = y; R(x, Math.min(y, last), 1, Math.abs(y - last) + 2, color); last = y; }
}

/** Turn the knob until the line is flat. At the red end of it there is only a fuse. */
export function Turn({ product, over, done }: Job) {
  const right = useMemo(() => 42 + Math.random() * 42, []), at = useRef(14), [shown, setShown] = useState(14), [used, setUsed] = useState(false), [end, setEnd] = useState<'good' | 'bad' | null>(null);
  const screen = useRef<HTMLCanvasElement>(null), thing = useRef<HTMLSpanElement>(null), sound = useRef<ReturnType<typeof hum> | null>(null), t = useRef(0), flat = useRef(0), ended = useRef(false);
  const grip = useRef<{ x: number; y: number; around: boolean } | null>(null), w = wobble(Math.abs(shown - right));
  const finish = (good: boolean) => { if (ended.current) return; ended.current = true; grip.current = null; sound.current?.stop(); setEnd(good ? 'good' : 'bad'); if (good) tone(76, .3, 'triangle', .08); else { tone(31, .18, 'sawtooth', .1); tone(55, .06, 'square', .05); } done(good); };
  const turn = (by: number) => { if (ended.current) return; setUsed(true); at.current = Math.max(0, Math.min(100, at.current + by)); setShown(at.current); if (at.current >= 100) finish(false); };
  useEffect(() => { sound.current = hum(); return () => sound.current?.stop(); }, []);
  useEffect(() => { if (screen.current) draw(screen.current, w, t.current, end); }, [end, shown]);
  useFrames(!over, dt => {
    if (!screen.current) return;
    const now = wobble(Math.abs(at.current - right)), still = calm(); if (!still) t.current += dt * (.35 + now * .65);
    draw(screen.current, now, t.current, null); sound.current?.set(now); if (thing.current) thing.current.style.transform = still ? '' : `translate(${Math.round(Math.sin(t.current * 40) * now * 2)}px,0)`;
    flat.current = now ? 0 : flat.current + dt; if (flat.current >= HOLD) finish(true);
  });
  const middle = (e: PointerEvent) => { const b = (e.currentTarget as HTMLElement).getBoundingClientRect(); return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2, b.width / 2] as const; };
  const letGo = () => { if (!grip.current) return; grip.current = null; if (!wobble(Math.abs(at.current - right))) finish(true); };
  return <div class={'job turn' + (end ? ' ' + end : '')}><canvas ref={screen} width={W} height={H} aria-hidden="true" />
    <span class="what" ref={thing}><Pic id={product} size={84} grade={gradeOfProduct(state, product)} />{end == 'bad' && <><i /><i /><i /></>}</span>
    <div class={'knob' + (used || over ? '' : ' idle')} role="slider" tabIndex={over ? -1 : 0} aria-label="Knob" aria-disabled={over} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(shown)} aria-valuetext={end == 'bad' ? 'Pop' : w ? w > .5 ? 'It hums loudly' : 'It hums softly' : 'Quiet'}
      onPointerDown={e => { if (over || grip.current) return; e.currentTarget.setPointerCapture(e.pointerId); const [x, y, r] = middle(e); grip.current = { x, y, around: Math.hypot(x, y) > r * .4 }; }}
      onPointerMove={e => {
        const from = grip.current; if (!from) return; const [x, y] = middle(e);
        // around it from the rim, sideways or upwards from the middle
        if (from.around) { if (Math.hypot(x, y) < 14) return; const a = Math.atan2(from.x * y - from.y * x, from.x * x + from.y * y); turn(a * 180 / Math.PI / SWEEP * 100); } else turn((x - from.x - (y - from.y)) * .45);
        if (grip.current) { from.x = x; from.y = y; }
      }}
      onPointerUp={letGo} onPointerCancel={letGo}
      onKeyDown={e => { const by = { ArrowRight: STEP, ArrowUp: STEP, ArrowLeft: -STEP, ArrowDown: -STEP }[e.key]; if (by) { e.preventDefault(); turn(by); } }}>
      {Array.from({ length: 11 }, (_, i) => <u key={i} class={(i > 8 ? 'hot' : '') + (shown >= i * 10 ? ' on' : '')} style={{ transform: `rotate(${i * 27 - 135}deg)` }} />)}
      <b><s style={{ transform: `rotate(${shown * SWEEP / 100 - SWEEP / 2}deg)` }} /></b>
    </div></div>;
}
