import { useMemo, useRef, useState } from 'preact/hooks';
import { tone } from '../../audio/sound.ts';
import { gradeOfProduct } from '../../sim/requests.ts';
import { state } from '../../store.ts';
import { Pic } from '../bits.tsx';
import { useFrames, type Job } from './job.ts';
import './squeak.css';

const HOLES = 6;
/** Good holes let out a note now and then, the leaky one a puff of air. The holes themselves are the buttons. */
export function Squeak({ product, over, done }: Job) {
  const leak = useMemo(() => Math.floor(Math.random() * HOLES), []), [now, setNow] = useState({ hole: -1, n: 0 }), [picked, setPicked] = useState(-1), wait = useRef(.4);
  useFrames(!over, dt => { if ((wait.current -= dt) > 0) return; wait.current = .45; setNow(({ hole, n }) => { const others = Array.from({ length: HOLES }, (_, i) => i).filter(i => i != leak && i != hole), next = n % 2 ? leak : others[Math.floor(Math.random() * others.length)]!; return { hole: next, n: n + 1 }; }); });
  return <div class="job squeak"><Pic id={product} size={72} grade={gradeOfProduct(state, product)} />
    <div class="tube">{Array.from({ length: HOLES }, (_, i) => <button key={i} class={over && i == leak ? 'right' : i == picked ? 'wrong' : ''} disabled={over} aria-label={`Hole ${i + 1}${i == leak ? ', it hisses' : ''}`} onClick={() => { setPicked(i); tone(i == leak ? 76 : 71, .2, 'square', .05); done(i == leak); }}><u />{!over && now.hole == i && <i key={now.n} class={i == leak ? 'puff' : 'toot'}>{i == leak ? null : <Pic id="note" size={24} />}</i>}</button>)}</div></div>;
}
