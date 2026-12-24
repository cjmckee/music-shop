import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { sfx } from '../audio/sound.ts';
import { HELP_FAME } from '../content/fame.ts';
import { casesFor, REPAIRS } from '../content/repairs.ts';
import { game } from '../game.ts';
import type { Actor } from '../scene/crowd.ts';
import { deptDef } from '../sim/state.ts';
import { open, state } from '../store.ts';
import { JOBS } from './jobs.tsx';
import { Face, FameGain, Title } from './bits.tsx';
import { money } from './format.ts';

const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]!;

/** Someone brought in something broken. What to do about it depends on the shop. */
export function FixSheet({ actor }: { actor: Actor }) {
  const dept = deptDef(state.depts[actor.dept]!).id, def = REPAIRS[dept]!, Work = JOBS[def.job]!, why = useMemo(() => any(casesFor(dept, actor.broken!)), []), [result, setResult] = useState<{ good: boolean; paid: number } | null>(null), reply = useMemo(() => result && (result.good ? why.good : any(def.bad)), [result]), next = useRef<HTMLButtonElement>(null);
  const done = (good: boolean) => { if (result) return; setTimeout(good ? sfx.good : sfx.bad, 350); setResult({ good, paid: game.repair(actor, good) }); };
  useEffect(() => { if (result) next.current?.focus({ preventScroll: true }); }, [result]);
  return <><Title>{def.title}</Title><div class="ask"><Face look={actor.look} /><div class="say">{why.ask}</div></div>
    <Work product={actor.broken!} stuck={why.stuck} over={!!result} done={done} />
    {result && <div class="ask end" role="status"><div><div class="pay">+{money(result.paid)} {result.good && <FameGain n={HELP_FAME} />}</div>{reply}</div><button ref={next} class="btn" onClick={() => open(null)}>Done</button></div>}</>;
}
