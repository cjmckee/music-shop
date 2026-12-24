import { useMemo, useRef, useState } from 'preact/hooks';
import { GOLD, INK, sprite } from '../../art/draw.ts';
import { art } from '../../art/sprites.ts';
import { tone } from '../../audio/sound.ts';
import { PRODUCTS } from '../../content/departments.ts';
import { gradeOfProduct } from '../../sim/requests.ts';
import { state } from '../../store.ts';
import { useFrames, type Job } from './job.ts';
import './rub.css';

/** The picture in its own pixels, each 4 on screen. Mud comes in cells of 2 x 2, as big as the pixels of the instrument. */
const W = 84, H = 54, CELL = 2, COLS = W / CELL, ROWS = H / CELL, LEFT = 18, TOP = 4;
/** Half the width of a finger, the mud that comes off per step of CELL pixels, and the share that has to go before the rest falls off. */
const REACH = 5.5, RUB = .24, ENOUGH = .85;
/** Times you can rub the same clean spot without touching any mud before the paint comes off, and when it starts to shine. */
const PAINT = 12, SHINE = 4;
/** Seconds the ending takes. */
const ENDING = 1.6;

let spongeSprite: HTMLCanvasElement | undefined;
const sponge = () => spongeSprite ??= sprite(17, 13, p => { p.r(2, 2, 13, 9, GOLD); p.r(1, 3, 15, 6, GOLD); p.r(2, 2, 12, 1, '#fff0a8'); p.r(1, 8, 15, 3, '#3a9455'); p.r(2, 10, 13, 1, '#2d7a48'); for (const [x, y] of [[4, 4], [8, 5], [12, 4], [6, 6], [10, 6]] as const) p.r(x, y, 1, 1, '#e08a1e'); });

interface Bit { x: number; y: number; vx: number; vy: number; color: string }
interface Spot { x: number; y: number }

/** What is under the mud, and how deep it is everywhere. */
function muddy(product: string, stuck: string | undefined) {
  const pixels = (id: string, grade = 0) => { const d = art(id, grade).getContext('2d')!.getImageData(0, 0, 24, 24).data; return (x: number, y: number) => x >= 0 && y >= 0 && x < 24 && y < 24 && d[(y * 24 + x) * 4 + 3]! > 0; };
  const body = pixels(product), thing = stuck ? pixels(stuck) : null, lumps = Array.from({ length: 16 * 12 }, () => Math.random());
  const lump = (x: number, y: number) => { const u = x / 3, v = y / 3, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (i: number, j: number) => lumps[j * 16 + i]!; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
  // it hides somewhere on the instrument, never off the edge of it
  let hidden: Spot = { x: 0, y: 0 }; for (let i = 0; i < 200; i++) { const x = 7 + Math.floor(Math.random() * 10), y = 7 + Math.floor(Math.random() * 10); hidden = { x: LEFT + x * CELL - 12, y: TOP + y * CELL - 12 }; if (body(x, y) && body(x - 2, y) && body(x + 2, y)) break; }
  const on = Array.from({ length: COLS * ROWS }, (_, i) => body(i % COLS - LEFT / CELL, Math.floor(i / COLS) - TOP / CELL));
  const under = (x: number, y: number) => on[y * COLS + x] || !!thing?.(x * CELL - hidden.x, y * CELL - hidden.y);
  const mud = Float32Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = i % COLS, y = Math.floor(i / COLS), deep = lump(x, y); let far = 9;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (x + a >= 0 && x + a < COLS && y + b >= 0 && y + b < ROWS && under(x + a, y + b)) far = Math.min(far, Math.hypot(a, b));
    // here and there a bit of it shows, but never what is hidden
    return !y || y == ROWS - 1 || far > 1 + deep * 2.4 || far == 0 && deep < .2 && !thing?.(x * CELL - hidden.x, y * CELL - hidden.y) ? 0 : 1 + deep * 1.6;
  });
  const cells = [...mud.keys()].filter(i => mud[i]);
  return { on, mud, hidden, total: cells.length, left: cells.length, grass: new Map(cells.filter(() => Math.random() < .028).map((i, n) => [i, n % 4 == 1])), wear: new Float32Array(COLS * ROWS) };
}

/** Rub the mud off with a finger. What was lost is under it. Rubbing on and on where it is already clean takes the paint off. */
export function Rub({ product, stuck, over, done }: Job) {
  const canvas = useRef<HTMLCanvasElement>(null), calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const it = useMemo(() => { const w = muddy(product, stuck); return { ...w, hand: { x: 58, y: 40 } as Spot, bits: [] as Bit[], bald: null as Spot | null, clean: false, found: false, finished: false, time: 0, end: 0, quiet: 0, touched: false }; }, []);
  const drag = useRef<{ id: number; moved: boolean; cleaned: boolean } | null>(null), [share, setShare] = useState(0), [still, setStill] = useState(false);

  /** Rubs one spot. Says whether any mud came off. */
  const press = (x: number, y: number, power: number, reach = REACH) => {
    let came = false, gone = 0, worn = 0; const r = reach / CELL, cx = x / CELL, cy = y / CELL, cells: number[] = [];
    for (let j = Math.max(0, Math.floor(cy - r)); j <= Math.min(ROWS - 1, cy + r); j++) for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(COLS - 1, cx + r); i++) if (Math.hypot(i + .5 - cx, j + .5 - cy) <= r) cells.push(j * COLS + i);
    for (const n of cells) {
      if (!it.mud[n]) continue; came = true; it.mud[n] = Math.max(0, it.mud[n]! - power); if (it.mud[n]) continue;
      gone++; if (!calm && it.bits.length < 60 && Math.random() < .5) it.bits.push({ x: n % COLS * CELL, y: Math.floor(n / COLS) * CELL, vx: (Math.random() - .5) * 30, vy: -10 - Math.random() * 20, color: Math.random() < .5 ? '#74492a' : '#5b3822' });
    }
    if (came) it.wear.fill(0); else for (const n of cells) if (it.on[n]) worn = Math.max(worn, it.wear[n]! += power / 1.2);
    it.left -= gone; const now = performance.now();
    if (now > it.quiet) { if (gone) { it.quiet = now + 55; tone(45 + Math.random() * 7 + 12 * (1 - it.left / it.total), .06, 'triangle', .09); } else if (!came && worn > 1) { it.quiet = now + 130; tone(84 + Math.min(12, worn), .07, 'sine', .035); } }
    return { came, worn };
  };
  const check = (worn: number) => {
    if (it.finished) return; const part = 1 - it.left / it.total; setShare(Math.floor(part * 10) * 10);
    if (part >= ENOUGH) {
      it.finished = it.clean = it.found = true; it.mud.forEach((m, n) => { if (m && !calm) it.bits.push({ x: n % COLS * CELL, y: Math.floor(n / COLS) * CELL, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14, color: '#74492a' }); }); it.mud.fill(0);
      [79, 84, 88].forEach((n, i) => tone(n, .3, 'sine', .06, i * .07)); done(true);
    } else if (worn > PAINT) { it.finished = true; it.bald = { ...it.hand }; it.mud.forEach((_, n) => { if (Math.hypot(n % COLS * CELL + 1 - it.hand.x, Math.floor(n / COLS) * CELL + 1 - it.hand.y) < 11) it.mud[n] = 0; });
      // what they lost gets out of the way, unless it is still stuck in the mud
      const x = Math.floor(it.hidden.x / CELL), y = Math.floor(it.hidden.y / CELL); let deep = 0; for (let j = 3; j < 9; j++) for (let i = 3; i < 9; i++) if (it.mud[(y + j) * COLS + x + i]) deep++; it.found = deep < 18; 
      tone(50, .25, 'sawtooth', .06); tone(43, .3, 'triangle', .15, .1); done(false); }
  };
  const start = () => { it.touched = true; };
  const rubTo = (x: number, y: number, power = RUB) => {
    if (it.finished) return false; start(); const { x: x0, y: y0 } = it.hand, n = Math.max(1, Math.round(Math.hypot(x - x0, y - y0) / CELL)); let came = false, worn = 0;
    for (let i = 1; i <= n; i++) { const p = press(x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, power); came ||= p.came; worn = Math.max(worn, p.worn); }
    it.hand = { x, y }; check(worn); return came;
  };
  /** Wipes the nearest patch, for keys, screen readers and anyone who only taps. */
  const next = () => {
    if (it.finished) return; start(); let best = -1, near = 1e9; it.mud.forEach((m, n) => { if (!m) return; const d = Math.hypot(n % COLS * CELL - it.hand.x, Math.floor(n / COLS) * CELL - it.hand.y); if (d < near) { near = d; best = n; } });
    if (best < 0) return; const x = best % COLS * CELL + 1, y = Math.floor(best / COLS) * CELL + 1, away = Math.min(1, 4 / Math.max(1, near)); it.hand = { x: x + (x - it.hand.x) * away, y: y + (y - it.hand.y) * away }; press(it.hand.x, it.hand.y, 9, REACH * 1.8); check(0);
  };
  const spot = (e: PointerEvent): Spot => { const r = canvas.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };

  useFrames(!still, dt => {
    it.time += dt; if (it.finished) it.end += calm ? ENDING : dt;
    for (const b of it.bits) { b.vy += 190 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } it.bits = it.bits.filter(b => b.y < H);
    const g = canvas.current?.getContext('2d'); if (!g) return; const R = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
    // a puddle that grows as the mud comes off
    const wet = 14 + Math.round((1 - it.left / it.total) * 14); R(42 - wet, 51, wet * 2, 2, '#c9b8a0'); R(45 - wet, 50, wet * 2 - 6, 4, '#c9b8a0');
    const hop = it.clean && !calm && it.end < .3 ? Math.round(Math.sin(it.end / .3 * Math.PI) * 3) : 0; g.drawImage(art(product, gradeOfProduct(state, product)), LEFT, TOP - hop, 48, 48);
    // the shine that warns, then the bald patch
    it.wear.forEach((w, n) => { if (w <= SHINE || it.bald || !it.on[n]) return; g.globalAlpha = Math.min(.75, (w - SHINE) / (PAINT - SHINE) * .75); R(n % COLS * CELL, Math.floor(n / COLS) * CELL, CELL, CELL, '#fff'); g.globalAlpha = 1; });
    if (it.bald) { const { x, y } = it.bald; it.on.forEach((on, n) => { if (!on || it.mud[n]) return; const a = n % COLS * CELL + 1 - x, b = Math.floor(n / COLS) * CELL + 1 - y, d = Math.hypot(a, b); if (d < 9) R(n % COLS * CELL, Math.floor(n / COLS) * CELL, CELL, CELL, d > 7 ? '#a8583e' : Math.hypot(a + 3, b + 3) < 2.4 ? '#fff' : '#ffd9bd'); }); }
    if (stuck) {
      // at the end it jumps out and stands beside the instrument, where it can be seen
      const t = it.found ? Math.min(1, it.end / .5) : 0, x = it.hidden.x + (W - 27 - it.hidden.x) * t, y = it.hidden.y + (H - 26 - it.hidden.y) * t - Math.sin(t * Math.PI) * 14; g.drawImage(art(stuck), Math.round(x), Math.round(y));
    }
    it.mud.forEach((m, n) => {
      if (!m) return; const x = n % COLS * CELL, y = Math.floor(n / COLS) * CELL; g.globalAlpha = m > .7 ? 1 : .8; R(x, y, CELL, CELL, m > 1.7 ? '#5b3822' : m > .7 ? '#74492a' : '#9a6a3e'); g.globalAlpha = 1;
      if (!it.mud[n - COLS]) R(x, y, CELL, 1, '#a9784a'); else if (!it.mud[n + COLS]) R(x, y + 1, CELL, 1, '#3f2617'); else if (m > .7 && n * 7919 % 23 == 0) R(x, y, 1, 1, '#c39464');
    });
    for (const [n, flower] of it.grass) { if (!it.mud[n]) continue; const x = n % COLS * CELL, y = Math.floor(n / COLS) * CELL; if (flower) { R(x - 1, y, 3, 1, '#fff'); R(x, y - 1, 1, 3, '#fff'); R(x, y, 1, 1, GOLD); } else { R(x, y - 2, 1, 3, '#58b75a'); R(x + 2, y - 1, 1, 2, '#58b75a'); R(x + 1, y, 1, 1, '#3a9455'); } }
    for (const b of it.bits) R(b.x, b.y, CELL, CELL, b.color);
    if (!it.finished) { const sway = it.touched || calm ? 0 : Math.sin(it.time * 4) * 4; g.drawImage(sponge(), Math.round(it.hand.x - 8 + sway), Math.round(it.hand.y - 6)); }
    if (it.clean) [[22, 12], [62, 8], [50, 44], [16, 36], [40, 6]].forEach(([x = 0, y = 0], i) => { const t = calm || it.end >= ENDING ? .5 : (it.end * 1.6 + i * .23) % 1, r = Math.round(Math.sin(t * Math.PI) * (3 + i % 2)); if (r < 1) return; R(x - r - 1, y - 1, r * 2 + 3, 3, INK); R(x - 1, y - r - 1, 3, r * 2 + 3, INK); R(x - r, y, r * 2 + 1, 1, '#fff'); R(x, y - r, 1, r * 2 + 1, '#fff'); R(x, y, 1, 1, GOLD); });
    if (it.finished && it.end >= ENDING) setStill(true);
  });

  const name = PRODUCTS[product]!.name.toLowerCase();
  return <><button class="job rub" disabled={over} aria-label={`Wipe the mud off the ${name}. ${over && it.clean ? 100 : share}% clean`}
    onPointerDown={e => { if (drag.current || it.finished) return; e.currentTarget.setPointerCapture(e.pointerId); const p = spot(e); it.hand = p; drag.current = { id: e.pointerId, moved: false, cleaned: rubTo(p.x, p.y, 1) }; }}
    onPointerMove={e => { const d = drag.current; if (d?.id != e.pointerId) return; const p = spot(e); if (Math.hypot(p.x - it.hand.x, p.y - it.hand.y) < 1) return; d.moved = true; if (rubTo(p.x, p.y)) d.cleaned = true; }}
    onPointerUp={e => { if (drag.current?.id == e.pointerId && (drag.current.moved || drag.current.cleaned)) drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
    // keys and screen readers click without a pointer. A tap on a clean spot reaches for the nearest mud
    onClick={e => { if (!e.detail || drag.current) next(); drag.current = null; }}
    onKeyDown={e => { const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? []; if (x == null || y == null) return; e.preventDefault(); rubTo(Math.max(3, Math.min(W - 3, it.hand.x + x * 6)), Math.max(3, Math.min(H - 3, it.hand.y + y * 6)), RUB * 2); }}
    onContextMenu={e => e.preventDefault()}><canvas ref={canvas} width={W} height={H} /></button>
    <span class="hidden" role="status">{share && !over ? `${share}% clean` : ''}</span></>;
}
