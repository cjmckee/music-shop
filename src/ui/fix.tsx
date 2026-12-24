import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { sfx, tone } from '../audio/sound.ts';
import { HELP_FAME } from '../content/fame.ts';
import { casesFor, REPAIRS } from '../content/repairs.ts';
import { game } from '../game.ts';
import type { Actor } from '../scene/crowd.ts';
import { gradeOfProduct } from '../sim/requests.ts';
import { deptDef } from '../sim/state.ts';
import { open, state } from '../store.ts';
import { Face, FameGain, Pic, Title } from './bits.tsx';
import { money } from './format.ts';

const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;
/** Runs every frame until off, with the seconds since the last one. */
function useFrames(on: boolean, step: (dt: number) => void) {
  const latest = useRef(step); latest.current = step;
  useEffect(() => { if (!on) return; let id = 0, last = performance.now(); const f = (now: number) => { const dt = Math.min(.1, (now - last) / 1000); last = now; id = requestAnimationFrame(f); latest.current(dt); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [on]);
}

interface Job { product: string; /** What is in the way, for a horn. */ stuck: string; over: boolean; done: (good: boolean) => void }

function Tune({ over, done }: Job) {
  const needle = useRef<HTMLElement>(null), at = useRef(4), t = useRef(0);
  useFrames(!over, dt => { t.current += dt; at.current = 50 - 46 * Math.cos(t.current / .62); if (needle.current) needle.current.style.left = at.current + '%'; });
  return <><div class="gauge"><i ref={needle} style={{ left: '4%' }} /></div>
    {!over && <button class="btn wide" onClick={() => { const off = at.current - 50; tone(69 + off / 12, .6, 'triangle', .15); done(Math.abs(off) < 7); }}>Stop!</button>}</>;
}

/** Percent of the gauge, and how fast it fills. Past 100 it pops. */
const TIGHT = [60, 86] as const, TIGHTEN = 45;
function Tighten({ product, over, done }: Job) {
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
function Blow({ product, stuck, over, done }: Job) {
  const meter = useRef<HTMLElement>(null), thing = useRef<HTMLSpanElement>(null), at = useRef(0), time = useRef(0), [out, setOut] = useState(false);
  const show = () => { if (meter.current) meter.current.style.width = Math.min(100, at.current) + '%'; if (thing.current) thing.current.style.setProperty('--out', String(Math.min(1, at.current / 100))); };
  useFrames(!over, dt => { if (!time.current) return; time.current += dt; at.current = Math.max(0, at.current - LEAK * dt); show(); if (time.current > AIR) done(false); });
  const blow = () => { time.current ||= .001; at.current += BREATH; tone(34 + at.current / 6, .18, 'sawtooth', .06); show(); if (at.current >= 100) { setOut(true); tone(72, .25, 'square', .05); done(true); } };
  return <><div class={'job blow ' + product + (out ? ' out' : '')}><span class="stuck" ref={thing}><Pic id={stuck} size={60} alt={out ? stuck : ''} /></span><span class="horn"><Pic id={product} size={144} grade={gradeOfProduct(state, product)} /></span></div>
    <span class="meter push"><span><i ref={meter} style={{ width: 0 }} /></span></span>
    {!over && <button class="btn wide" onPointerDown={e => { e.preventDefault(); blow(); }} onClick={e => { if (!e.detail) blow(); }}>Blow!</button>}</>;
}

const HOLES = 6;
/** Good holes let out a note now and then, the leaky one a puff of air. The holes themselves are the buttons. */
function Squeak({ product, over, done }: Job) {
  const leak = useMemo(() => Math.floor(Math.random() * HOLES), []), [now, setNow] = useState({ hole: -1, n: 0 }), [picked, setPicked] = useState(-1), wait = useRef(.4);
  useFrames(!over, dt => { if ((wait.current -= dt) > 0) return; wait.current = .45; setNow(({ hole, n }) => { const others = Array.from({ length: HOLES }, (_, i) => i).filter(i => i != leak && i != hole), next = n % 2 ? leak : others[Math.floor(Math.random() * others.length)]!; return { hole: next, n: n + 1 }; }); });
  return <div class="job squeak"><Pic id={product} size={72} grade={gradeOfProduct(state, product)} />
    <div class="tube">{Array.from({ length: HOLES }, (_, i) => <button key={i} class={over && i == leak ? 'right' : i == picked ? 'wrong' : ''} disabled={over} aria-label={`Hole ${i + 1}${i == leak ? ', it hisses' : ''}`} onClick={() => { setPicked(i); tone(i == leak ? 76 : 71, .2, 'square', .05); done(i == leak); }}><u />{!over && now.hole == i && <i key={now.n} class={i == leak ? 'puff' : 'toot'}>{i == leak ? null : <Pic id="note" size={24} />}</i>}</button>)}</div></div>;
}

const JOBS = { tune: Tune, tighten: Tighten, blow: Blow, squeak: Squeak };

/** Someone brought in something broken. What to do about it depends on the shop. */
export function FixSheet({ actor }: { actor: Actor }) {
  const dept = deptDef(state.depts[actor.dept]!).id, def = REPAIRS[dept]!, Work = JOBS[def.job], why = useMemo(() => any(casesFor(dept, actor.broken!)), []), [result, setResult] = useState<{ good: boolean; paid: number } | null>(null), reply = useMemo(() => result && (result.good ? why.good : any(def.bad)), [result]), next = useRef<HTMLButtonElement>(null);
  const done = (good: boolean) => { if (result) return; setTimeout(good ? sfx.good : sfx.bad, 350); setResult({ good, paid: game.repair(actor, good) }); };
  useEffect(() => { if (result) next.current?.focus({ preventScroll: true }); }, [result]);
  return <><Title>{def.title}</Title><div class="ask"><Face look={actor.look} /><div class="say">{why.ask}</div></div>
    <Work product={actor.broken!} stuck={why.stuck ?? 'sock'} over={!!result} done={done} />
    {result && <div class="ask end" role="status"><div><div class="pay">+{money(result.paid)} {result.good && <FameGain n={HELP_FAME} />}</div>{reply}</div><button ref={next} class="btn" onClick={() => open(null)}>Done</button></div>}</>;
}
