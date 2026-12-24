import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { FAME_LEVELS } from '../content/fame.ts';
import { game } from '../game.ts';
import { Scene } from '../scene/scene.ts';
import { nextDepartment } from '../sim/actions.ts';
import { currentGoal } from '../sim/goals.ts';
import { deptDef, fameLevel } from '../sim/state.ts';
import { open, state, ui, useGame, type Sheet } from '../store.ts';
import { Pic } from './bits.tsx';
import { clock, money } from './format.ts';
import { AwaySheet, BuildSheet, DeptSheet, EmptySheet, RequestSheet, SettingsSheet, TuneSheet, VisitorSheet } from './sheets.tsx';

/** Counts towards the real amount so money visibly pours in. */
function useRolling(target: number) {
  const [shown, setShown] = useState(target), at = useRef(target);
  useEffect(() => { let id = 0; const f = () => { const gap = target - at.current; at.current = Math.abs(gap) < 1 ? target : at.current + gap * .18; setShown(at.current); if (at.current != target) id = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(id); }, [target]);
  return shown;
}

function Hud() {
  const level = fameLevel(state.fame), from = FAME_LEVELS[level - 1]!, to = FAME_LEVELS[level], cash = useRolling(state.cash);
  return <header id="hud"><div id="cash"><Pic id="coin" size={28} alt="Cash" /><b>{money(cash)}</b></div>
    <div id="fame"><Pic id="star" size={28} /><div><b>Fame level {level}</b><i class="bar"><s style={{ width: (to ? (state.fame - from) / (to - from) * 100 : 100) + '%' }} /></i></div></div>
    <button id="settings" aria-label="Settings" onClick={() => open({ kind: 'settings' })}><Pic id="gear" size={28} /></button></header>;
}

function GoalBar() {
  const v = currentGoal(state);
  if (!v) return <div id="goal"><Pic id="star" size={28} /><b>You finished every goal. The cat is impressed.</b></div>;
  return <button id="goal" class={v.done ? 'done' : ''} onClick={() => game.tapGoal()}><Pic id="star" size={28} /><b>{v.goal.text}</b><span>{v.done ? 'Claim ' + money(v.goal.cash) : v.need > 1 ? `${v.have} of ${v.need}` : money(v.goal.cash)}</span></button>;
}

function Content({ s }: { s: Sheet }) {
  switch (s.kind) {
    case 'dept': return <DeptSheet dept={s.dept} />;
    case 'build': return <BuildSheet />;
    case 'request': return <RequestSheet actor={s.actor} request={s.request} />;
    case 'tune': return <TuneSheet actor={s.actor} />;
    case 'empty': return <EmptySheet actor={s.actor} />;
    case 'visitor': return <VisitorSheet actor={s.actor} id={s.id} offer={s.offer} />;
    case 'away': return <AwaySheet report={s.report} />;
    case 'settings': return <SettingsSheet />;
  }
}

function SheetFrame({ s }: { s: Sheet }) {
  const box = useRef<HTMLElement>(null);
  // before the panel is painted, so a quick Escape is never lost
  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null; box.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key == 'Escape') return open(null); if (e.key != 'Tab' || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled),textarea')], first = all[0], last = all.at(-1), now = document.activeElement;
      if (e.shiftKey && (now == first || now == box.current)) { e.preventDefault(); last?.focus(); } else if (!e.shiftKey && now == last) { e.preventDefault(); first?.focus(); }
    };
    addEventListener('keydown', key); return () => { removeEventListener('keydown', key); before?.focus?.({ preventScroll: true }); };
  }, []);
  return <><div id="shade" onClick={() => open(null)} /><section id="sheet" ref={box} role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1}><Content s={s} /></section></>;
}

let sheetKey = 0, lastSheet: Sheet | null = null;
export function App() {
  useGame(); const canvas = useRef<HTMLCanvasElement>(null), s = ui.sheet;
  // a new key per sheet resets its answers; the same object keeps them while the game redraws
  if (s != lastSheet) { lastSheet = s; sheetKey++; }
  useEffect(() => {
    game.start(new Scene(canvas.current!, state.stats.helped + state.stats.missed == 0, state.depts.length, { dept: dept => open({ kind: 'dept', dept }), unpack: (d, i, x, y) => game.unpack(d, i, x, y), serve: a => game.serve(a), build: () => game.tapLot(), garage: () => game.tapGarage() }));
  }, []);
  return <main id="game"><Hud />
    <div id="scene"><canvas ref={canvas} aria-hidden="true" />
      {state.boost > 0 && <div id="boost"><Pic id="star" size={24} />Sales x2<b>{clock(state.boost)}</b></div>}
      <nav class="keys" aria-label="Shop controls"><button onClick={() => game.serveNext()}>Help a customer</button>{state.depts.map((d, i) => <button key={d.id} onClick={() => open({ kind: 'dept', dept: i })}>Manage {deptDef(d).name}</button>)}{nextDepartment(state) && <button onClick={() => game.tapLot()}>Build next shop</button>}</nav></div>
    <GoalBar />
    <div id="toast" class={ui.toast ? 'on' : ''} role="status">{ui.toast}</div>
    {s && <SheetFrame key={sheetKey} s={s} />}
    <div id="pops" aria-hidden="true">{ui.pops.map(p => <b key={p.id} class={p.fame ? 'fame' : ''} style={{ left: p.x + 'px', top: p.y + 'px' }}>{p.text}{p.fame && <Pic id="star" size={24} />}</b>)}</div>
  </main>;
}
