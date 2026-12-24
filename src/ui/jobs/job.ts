import { useEffect, useRef } from 'preact/hooks';

/** What every repair job gets. over: it is finished, so show the result and no button. Call done once, with whether it went well. */
export interface Job { product: string; /** The sprite named by the customer's complaint, if it has one. */ stuck?: string; over: boolean; done: (good: boolean) => void }

/** Runs every frame until off, with the seconds since the last one. */
export function useFrames(on: boolean, step: (dt: number) => void) {
  const latest = useRef(step); latest.current = step;
  useEffect(() => { if (!on) return; let id = 0, last = performance.now(); const f = (now: number) => { const dt = Math.min(.1, (now - last) / 1000); last = now; id = requestAnimationFrame(f); latest.current(dt); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [on]);
}

