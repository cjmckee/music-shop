import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { CRATES, OPENED } from '../content/cat.ts';
import { game, type Said } from '../game.ts';
import { ui } from '../store.ts';
import { Pic, Words } from './bits.tsx';

type Light = { x: number; y: number; w: number; h: number; /** In the lower half of the screen, so the cat sits above it. */ low: boolean };
/** What the cat is talking about, measured inside the game. */
function find(at: string | undefined): Light | null {
  const thing = at && at != CRATES ? document.querySelector(at) : null; thing?.scrollIntoView({ block: 'nearest' });
  const r = at == CRATES ? game.firstCrate() : thing?.getBoundingClientRect(), g = document.querySelector('#game')?.getBoundingClientRect();
  return r && g ? { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height, low: r.top + r.height / 2 - g.top > g.height * .55 } : null;
}
/** A panel under it slides in first, and the garage is only drawn with the next frame. */
const SETTLED = 220;

/** The cat sits on the edge of its panel and says one thing. Everything else waits, and is dark except for what it is about. */
export function CatSays({ tip }: { tip: Said }) {
  const panel = useRef<HTMLElement>(null), [light, setLight] = useState<Light | null>(null), opening = tip.id == OPENED;
  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null, look = () => setLight(find(tip.at)); look(); panel.current?.focus({ preventScroll: true });
    const later = setTimeout(look, SETTLED), key = (e: KeyboardEvent) => { if (e.key == 'Escape') game.heard(tip); if (e.key == 'Tab') { e.preventDefault(); panel.current?.querySelector('button')?.focus(); } };
    // on a slow phone the panel can take longer than that
    addEventListener('animationend', look); addEventListener('keydown', key); addEventListener('resize', look); return () => { removeEventListener('animationend', look); clearTimeout(later); removeEventListener('keydown', key); removeEventListener('resize', look); if (before?.isConnected) before.focus({ preventScroll: true }); };
  }, []);
  // on the second card the street shows the garage, below the cat
  return <div class={'cat' + (light?.low || opening && ui.card ? ' high' : '')}>
    {opening && !ui.card && <h1><span>Music </span><span>Alley</span></h1>}
    {light ? <i class="light" style={{ left: light.x - 5 + 'px', top: light.y - 5 + 'px', width: light.w + 10 + 'px', height: light.h + 10 + 'px' }} /> : !opening && <i class="dark" />}
    <section ref={panel} role="dialog" aria-modal="true" aria-label="The cat" tabIndex={-1}><Pic id="cat" size={96} /><p><Words t={tip.text} /></p><button class="btn wide" onClick={() => game.heard(tip)}>{tip.reply}</button></section></div>;
}
