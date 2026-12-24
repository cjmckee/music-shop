import { useMemo, useRef, useState } from 'preact/hooks';
import { SHOP_ART } from '../../art/shops.ts';
import { tone } from '../../audio/sound.ts';
import { gradeOfProduct } from '../../sim/requests.ts';
import { state } from '../../store.ts';
import { Pic } from '../bits.tsx';
import { useFrames, type Job } from './job.ts';
import './restring.css';

const COLORS = ['#ff6a5a', '#ffd84d', '#4fd08a', '#4fb4ff'], NOTES = [55, 62, 69, 76], X = [34, 90, 146, 202];
/** Where a string leaves its peg, how near a pin counts, how far a finger moves before it is a drag, and how long a pluck rings. */
const TOP = 30, REACH = 28, DRAG = 8, RING = 1.1;
type Point = [x: number, y: number];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Drag the loose end down to its own pin, or tap the peg and then a pin. Any other pin holds it too, but crooked. */
export function Restring({ product, over, done }: Job) {
  const harp = product == 'harp', pinY = (i: number) => harp ? 186 - i * 15 : 182;
  const grade = gradeOfProduct(state, product), paint = useMemo(() => { const f = SHOP_ART.orchestra!.finishes[product]!; return grade ? f.to[grade - 1]! : f.from; }, []);
  const gone = useMemo(() => Math.floor(Math.random() * 4), []), home: Point = [X[gone]!, TOP + 24];
  const [end, setEnd] = useState<Point | null>(null), [held, setHeld] = useState(false), [ready, setReady] = useState(false), [tied, setTied] = useState(-1), [ring, setRing] = useState({ i: -1, t: 0 });
  const stage = useRef<HTMLDivElement>(null), from = useRef<Point | null>(null), moved = useRef(false), ended = useRef(false);

  useFrames(ring.i >= 0, dt => setRing(r => r.t + dt > RING ? { i: -1, t: 0 } : { i: r.i, t: r.t + dt }));
  // let go in the middle of nowhere: the end springs back up
  useFrames(!!end && !held, dt => { if (!end) return; const k = calm() ? 1 : Math.min(1, dt * 16), at: Point = [end[0] + (home[0] - end[0]) * k, end[1] + (home[1] - end[1]) * k]; setEnd(Math.hypot(at[0] - home[0], at[1] - home[1]) < 2 ? null : at); });

  const pluck = (i: number, note = NOTES[i]!) => { tone(note, .9, 'triangle', .16); tone(note + 12, .5, 'triangle', .05, .02); if (!calm()) setRing({ i, t: 0 }); };
  const tie = (i: number) => { if (ended.current) return; ended.current = true; from.current = null; setHeld(false); setReady(false); setEnd(null); setTied(i); pluck(gone, i == gone ? NOTES[gone] : 49); done(i == gone); };
  const near = ([x, y]: Point) => X.map((px, i) => ({ i, far: Math.hypot(px - x, pinY(i) - y) })).filter(p => p.far <= REACH).sort((a, b) => a.far - b.far)[0]?.i ?? -1;
  const point = (e: PointerEvent): Point => { const r = stage.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  const down = (e: PointerEvent) => { moved.current = false; if (over || from.current) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); from.current = point(e); };
  const move = (e: PointerEvent) => {
    const start = from.current; if (!start) return; const at = point(e);
    if (!moved.current && Math.hypot(at[0] - start[0], at[1] - start[1]) < DRAG) return;
    moved.current = true; setHeld(true); setReady(false); setEnd(at); if (near(at) == gone) tie(gone);
  };
  const up = (e: PointerEvent) => { if (!from.current) return; from.current = null; setHeld(false); if (moved.current) { const i = near(point(e)); if (i >= 0) tie(i); else tone(50, .12, 'triangle', .1); } };
  const cancel = () => { from.current = null; setHeld(false); };
  // a tap, a key, or the click that follows a drag
  const press = (e: MouseEvent, act: () => void) => { if (e.detail && moved.current) { moved.current = false; return; } act(); };

  const bow = (i: number) => ring.i == i ? 11 * Math.exp(-3.5 * ring.t) * Math.cos(ring.t * 55) : 0;
  const line = (i: number, to = i) => `M${X[i]} ${TOP}Q${(X[i]! + X[to]!) / 2 + bow(i) * 2} ${(TOP + pinY(to)) / 2} ${X[to]} ${pinY(to)}`;
  const string = (i: number, d: string, dy = 0) => <g transform={`translate(0 ${dy})`}><path d={d} stroke="#2b2140" stroke-width="9" /><path d={d} stroke={COLORS[i]} stroke-width="4" /></g>;
  const x = X[gone]!, y = pinY(gone), side = gone > 1 ? -1 : 1, [wood, dark] = paint;
  return <div class="job restring"><Pic id={product} size={72} grade={grade} />
    <div class="stage" ref={stage}>
      <svg width="236" height="212" aria-hidden="true">
        {harp ? <><path d="M3 9Q118 54 233 9V-20H3Z" style={{ fill: wood }} stroke="#2b2140" stroke-width="3" /><path d="M3 168L233 108V240H3Z" style={{ fill: wood }} stroke="#2b2140" stroke-width="3" /><path d="M6 226L230 166" stroke={dark} stroke-width="12" /></>
          : <><rect x="4" y="-20" width="228" height="252" fill={wood} stroke="#2b2140" stroke-width="3" /><path d="M10 0V212M226 0V212" stroke={dark} stroke-width="9" /><rect x="4" y="-20" width="228" height="60" fill={dark} stroke="#2b2140" stroke-width="3" /><rect x="4" y="162" width="228" height="80" fill="#3f3858" stroke="#2b2140" stroke-width="3" />
            {[62, 174].map((fx, i) => <path key={fx} d={`M${fx + (i ? -5 : 5)} 72q${i ? 9 : -9} -4 ${i ? 7 : -7} 10l${i ? -4 : 4} 36q${i ? -2 : 2} 14 ${i ? 7 : -7} 10`} stroke="#2b2140" stroke-width="5" />)}</>}
        {X.map((_, i) => i != gone && <g key={i}>{string(i, line(i))}</g>)}
        {tied < 0 && <path d={`M${x} ${TOP + 34}V${y - 60}`} stroke="#fff" stroke-width="3" stroke-dasharray="1 9" />}
        {tied != gone && string(gone, `M${x} ${y}v-22q0 -14 ${side * 9} -20t${side * 2} -16t${side * -12} 2t${side * 7} 7`)}
        {tied < 0 ? end || ready ? null : <g class="hint">{string(gone, `M${x} ${TOP}V${home[1]}`)}</g> : string(gone, line(gone, tied))}
        {tied < 0 && (end ? string(gone, `M${x} ${TOP}L${end[0]} ${end[1]}`) : ready ? string(gone, `M${x} ${TOP}V${home[1] + 22}`) : null)}
        {tied < 0 && <g class={end || ready ? '' : 'hint'}><circle cx={end ? end[0] : x} cy={end ? end[1] : home[1] + (ready ? 22 : 0)} r={end ? 11 : 8} fill="#fff" stroke="#2b2140" stroke-width="3" /></g>}
      </svg>
      {X.map((px, i) => <button key={'peg' + i} class={'peg' + (i == gone && !over && !end && !ready ? ' next' : '')} style={{ left: px + 'px', '--c': COLORS[i] }} disabled={over} aria-label={`Peg ${i + 1}${i == gone ? ', its string snapped' : ''}`} aria-pressed={i == gone ? ready : undefined}
        onPointerDown={i == gone ? down : undefined} onPointerMove={i == gone ? move : undefined} onPointerUp={i == gone ? up : undefined} onPointerCancel={i == gone ? cancel : undefined} onContextMenu={e => e.preventDefault()}
        onClick={e => press(e, () => { if (i != gone) return pluck(i); setReady(r => !r); tone(67, .08, 'triangle', .1); })}><u /></button>)}
      {X.map((px, i) => <button key={'pin' + i} class={'pin' + (i == gone && !over && (end || ready) ? ' next' : '')} style={{ left: px + 'px', top: pinY(i) + 'px', '--c': COLORS[i] }} disabled={over} aria-label={`Pin ${i + 1}${i == gone ? ', no string' : ''}`}
        onClick={() => { if (ready) tie(i); else if (i != gone) pluck(i); }}><u /></button>)}
    </div></div>;
}
