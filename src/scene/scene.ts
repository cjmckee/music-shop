import type { State } from '../sim/state.ts';
import { Crowd, LOT } from './crowd.ts';
import { bounds, drawStreet, GARAGE, GROUND, lotCamera, vanX, type Frame, type Hit, type Taps } from './street.ts';

/** Virtual pixels that must fit across the screen. Sprites are scaled by whole numbers only. */
const MIN_WIDTH = 178;

/** Owns the canvas: size, camera, dragging and tapping. The drawing itself is in street.ts. */
export class Scene {
  crowd: Crowd;
  private g: CanvasRenderingContext2D; private scale = 2; private w = 180; private h = 300; private cam: number | null = null; private speed = 0; private target: number | null = null;
  private drag: { start: number; cam: number; last: number; t: number; moved: number } | null = null;
  private hits: Hit[] = []; private fx: Frame['fx'] = { crates: new Map(), shelving: new Map(), vans: [], building: null };
  private calm = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private canvas: HTMLCanvasElement, newPlayer: boolean, shops: number, level: number, private taps: Omit<Taps, 'glide'>) {
    this.g = canvas.getContext('2d')!; this.crowd = new Crowd(newPlayer, shops, level);
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); this.speed = 0; this.target = null; this.drag = { start: e.clientX, cam: this.cam ?? 0, last: e.clientX, t: e.timeStamp, moved: 0 }; });
    canvas.addEventListener('pointermove', e => {
      const d = this.drag; if (!d) return; const k = this.pixel(), by = e.clientX - d.start; d.moved = Math.max(d.moved, Math.abs(by)); if (d.moved < 8) return;
      this.cam = d.cam - by * k; this.speed = -(e.clientX - d.last) * k / Math.max(.008, (e.timeStamp - d.t) / 1000); d.last = e.clientX; d.t = e.timeStamp;
    });
    canvas.addEventListener('pointerup', e => { const d = this.drag; this.drag = null; if (d && d.moved < 8) this.tap(e); });
    canvas.addEventListener('pointercancel', () => { this.drag = null; });
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.target = null; this.cam = (this.cam ?? 0) + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * this.pixel(); }, { passive: false });
  }
  /** Virtual pixels per CSS pixel. */
  private pixel() { return this.canvas.width / Math.max(1, this.canvas.clientWidth) / this.scale; }
  private tap(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect(), k = this.pixel(), x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    this.hits.findLast(h => x >= h[0] && y >= h[1] && x < h[0] + h[2] && y < h[1] + h[3])?.[4](e.clientX, e.clientY);
  }
  glide(dept: number) { this.target = lotCamera(dept, this.w); }
  /** Music comes from the garage, long before anybody may look inside. */
  humming = false;
  goHome() { this.cam = null; }
  startBuilding(dept: number) { this.fx.building = { dept, t: 0 }; this.glide(dept); }
  /** unpacked: the staff have already dealt with it, so the crate is only shown for a moment. */
  delivered(dept: number, shelf: number, unpacked = false) { (unpacked ? this.fx.shelving : this.fx.crates).set(dept + ':' + shelf, 0); this.fx.vans.push({ x: dept * LOT + vanX(shelf), t: 0 }); }
  /** The band sets off. */
  leave(bus: number) { this.fx.vans.push({ x: GARAGE + 34, t: 0, bus }); }
  /** Page position of a place on the street, or null when it is off screen. */
  where(x: number): [number, number] | null {
    const v = x - (this.cam ?? 0), r = this.canvas.getBoundingClientRect(), k = this.pixel(); return v < 0 || v > this.w ? null : [r.left + v / k, r.top + (this.h - GROUND - 40) / k];
  }

  /** Everything that moves by itself. Runs on every tab, so the street is never frozen. True when a new building has just opened. */
  update(dt: number, state: State, paused: boolean): boolean {
    let opened = false; const b = this.fx.building; if (b && (b.t += dt * .7) >= 1) { this.fx.building = null; opened = true; }
    for (const v of this.fx.vans) v.t += dt; this.fx.vans = this.fx.vans.filter(v => v.t < 4);
    for (const [k, t] of this.fx.shelving) t > 1.4 ? this.fx.shelving.delete(k) : this.fx.shelving.set(k, t + dt);
    this.crowd.update(dt, state, paused);
    return opened;
  }

  draw(dt: number, state: State) {
    const c = this.canvas, dpr = Math.min(devicePixelRatio || 1, 3), W = Math.max(1, Math.round(c.clientWidth * dpr)), H = Math.max(1, Math.round(c.clientHeight * dpr));
    if (c.width != W || c.height != H) { c.width = W; c.height = H; }
    this.scale = Math.max(1, Math.floor(W / MIN_WIDTH)); this.w = Math.ceil(W / this.scale); this.h = Math.ceil(H / this.scale); this.g.setTransform(this.scale, 0, 0, this.scale, 0, 0); this.g.imageSmoothingEnabled = false;
    if (this.cam == null) this.cam = lotCamera(0, this.w);
    const [lo, hi] = bounds(state, this.w);
    if (this.target != null) { const to = Math.max(lo, Math.min(hi, this.target)); this.cam += (to - this.cam) * (this.calm.matches ? 1 : Math.min(1, dt * 7)); if (Math.abs(to - this.cam) < .6) this.target = null; }
    else if (!this.drag) { this.cam += this.speed * dt; this.speed *= .02 ** dt; }
    this.cam = Math.max(lo, Math.min(hi, this.cam));
    this.hits = [];
    const now = new Date();
    drawStreet({ g: this.g, w: this.w, h: this.h, time: performance.now() / 1000, dt, cam: this.cam, hour: now.getHours() + now.getMinutes() / 60, still: this.calm.matches, state, crowd: this.crowd, hits: this.hits, crateHits: [], taps: { ...this.taps, glide: i => this.glide(i) }, fx: this.fx, humming: this.humming });
  }
}
