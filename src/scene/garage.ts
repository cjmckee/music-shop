import { INK } from '../art/draw.ts';
import { person } from '../art/people.ts';
import { player } from '../art/player.ts';
import { art } from '../art/sprites.ts';
import { MAX_SPOTS, MEMBERS } from '../content/band.ts';
import { isAway, memberSound, nextSpot, onSofa, onStage, wantsSpot } from '../sim/band.ts';
import { fameLevel } from '../sim/state.ts';
import type { State } from '../sim/state.ts';
import { timeOfDay, type Hit } from './street.ts';

/** Room for each person on the sofa, and its whole width. It stands behind the stage, so heads stay in view. */
const SEATS = 6, SEAT = 16, SOFA_W = SEATS * SEAT + 8;

export interface GarageTaps { member(id: string): void; spot(): void; crates(): void; /** Too many people on the sofa to tap just one. */ sofa(): void; /** The amps, the posters or the window. */ gear(): void }

/** Paper and picture. */
const POSTERS: [string, string][] = [['#ff8fb8', 'ukulele'], ['#8fe0a0', 'bongos'], ['#7dd3f8', 'tuba'], ['#cbb8ff', 'cat'], ['#ffe08a', 'star']];

/** Short enough for a sign on a crate. */
const price = (n: number) => '$' + (n >= 1e6 ? n / 1e6 + 'M' : n / 1e3 + 'k');

const SKY = { day: ['#7dd3f8', '#c8f0fb'], dusk: ['#8a62b8', '#f59a8a'], night: ['#1b1a4b', '#3a3080'] } as const;

/** The inside of the garage, at the top of the Band tab: the stage on a rug, the sofa, and crates on the spots not opened yet. */
export class Garage {
  private hits: Hit[] = []; private calm = matchMedia('(prefers-reduced-motion: reduce)');
  constructor(private canvas: HTMLCanvasElement, private taps: GarageTaps) {
    canvas.addEventListener('click', e => {
      const r = canvas.getBoundingClientRect(), k = canvas.width / Math.max(1, canvas.clientWidth) / this.scale, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      this.hits.findLast(h => x >= h[0] && y >= h[1] && x < h[0] + h[2] && y < h[1] + h[3])?.[4](e.clientX, e.clientY);
    });
  }
  private scale = 2; private crate: [number, number, number, number] | null = null;
  /** Where the first crates are on the page. Null when there are none. */
  firstCrate(): DOMRect | null { if (!this.crate) return null; const [x, y, w, h] = this.crate, r = this.canvas.getBoundingClientRect(), k = this.canvas.clientWidth / Math.max(1, this.canvas.width) * this.scale; return new DOMRect(r.left + x * k, r.top + y * k, w * k, h * k); }

  draw(s: State) {
    const b = s.band, c = this.canvas; if (!b) return;
    const dpr = Math.min(devicePixelRatio || 1, 3), W = Math.max(1, Math.round(c.clientWidth * dpr)), H = Math.max(1, Math.round(c.clientHeight * dpr)); if (c.width != W || c.height != H) { c.width = W; c.height = H; }
    const k = this.scale = Math.max(1, Math.floor(W / 178)), g = c.getContext('2d')!, w = Math.ceil(W / k), h = Math.ceil(H / k), time = performance.now() / 1000, still = this.calm.matches;
    const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const E = (cx: number, cy: number, rx: number, ry: number, col: string) => { for (let y = -ry; y <= ry; y++) { const v = Math.floor(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); R(cx - v, cy + y, v * 2, 1, col); } };
    const T = (t: string, x: number, y: number, size: number, col: string) => { g.font = `400 ${size}px "Jersey 10",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); };
    // a small raised button, so what can be tapped looks like it
    const plate = (t: string, cx: number, y: number, col = '#fff', ink = INK, least = 15) => { g.font = '400 10px "Jersey 10",Impact,sans-serif'; const wide = Math.max(least, Math.ceil(g.measureText(t).width) + 6), x = Math.round(Math.min(w - wide - 1, Math.max(1, cx - wide / 2))); R(x + 1, y, wide - 2, 11, INK); R(x, y + 1, wide, 9, INK); R(x + 1, y + 1, wide - 2, 9, col); R(x + 1, y + 8, wide - 2, 2, '#0003'); T(t, x + wide / 2, y + 5, 10, ink); };
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; this.hits = []; this.crate = null;
    const floor = h - 36, away = isAway(b), sky = SKY[timeOfDay(new Date().getHours())];
    R(0, 0, w, floor, '#6b4a8f'); for (let y = 8; y < floor; y += 9) R(0, y, w, 1, '#5c3e7d'); R(0, floor - 3, w, 3, '#47305f'); R(0, floor, w, h - floor, '#8a5a3c'); for (let x = 0; x < w; x += 18) R(x, floor, 1, h - floor, '#754a30'); R(0, floor, w, 1, '#a87350');
    // string lights, posters, a window and amps
    const wave = (x: number) => 5 * Math.sin(x / w * Math.PI * 3) ** 2;
    for (let x = 0; x <= w; x += 2) R(x, 7 + wave(x), 2, 1, INK);
    for (let i = 0; i < 12; i++) { const x = 6 + i * (w - 12) / 11; R(x - 1, 9 + wave(x), 3, 3, ['#ffe08a', '#ff8fb8', '#7dd3f8', '#8fe0a0'][i % 4]!); }
    const wall = Math.max(16, Math.round(floor / 2) - 13);
    const poster = (x: number, y: number, paper: string, picture: string, word = '') => { R(x, y, 18, 24, INK); R(x + 1, y + 1, 16, 22, paper); if (word) T(word, x + 9, y + 6, 8, INK); else { R(x + 3, y + 3, 12, 2, INK); R(x + 3, y + 19, 12, 1, INK); } g.drawImage(art(picture), x + 3, y + (word ? 9 : 6), 12, 12); };
    poster(SOFA_W + 8, wall, '#ffc53d', 'electric', 'LOUD');
    // one more for every level, over the sofa
    POSTERS.slice(0, b.gear.posters).forEach(([paper, picture], i) => poster(5 + i * 20, wall + (i % 2 ? 3 : -2), paper, picture));
    // the bus is parked outside, and gets longer
    R(w - 35, wall, 28, 20, INK); R(w - 34, wall + 1, 26, 18, sky[1]); R(w - 34, wall + 1, 26, 6, sky[0]);
    if (b.gear.bus && !away) { const long = 6 + b.gear.bus * 4, x = w - 34, y = wall + 11; R(x, y, long, 6, '#a06bf0'); R(x, y + 4, long, 1, '#ffc53d'); for (let i = 1; i < long - 1; i += 3) R(x + i, y + 1, 2, 2, '#fff'); R(x + 2, y + 6, 2, 2, INK); R(x + long - 4, y + 6, 2, 2, INK); }
    R(w - 22, wall + 1, 2, 18, INK); this.hits.push([0, wall - 4, w, 32, () => this.taps.gear()]);
    // amps: one more for every level, in a row along the wall and then on top of each other. On a small phone they would hide the poster until there are more
    const row = floor > 60 || b.gear.amps ? 3 : 0, stack = Math.min(row * 2, 2 + b.gear.amps);
    for (let i = 0; i < stack; i++) { const x = SOFA_W + 10 + i % 3 * 20, y = floor - 18 - Math.floor(i / 3) * 18; R(x, y, 17, 19, INK); R(x + 1, y + 1, 15, 17, '#4a3f5c'); E(x + 8, y + 11, 5, 5, INK); E(x + 8, y + 11, 3, 3, '#6a5f80'); R(x + 3, y + 3, 2, 1, '#ff6a5a'); if (b.gear.amps > 4) { R(x, y, 17, 2, '#ffc53d'); if (!still && Math.floor(time * 3 + i) % 2) R(x + 12, y + 3, 2, 1, '#8fe0a0'); } }
    if (stack) this.hits.push([SOFA_W + 6, floor - (stack > 3 ? 38 : 20), 66, stack > 3 ? 40 : 22, () => this.taps.gear()]);
    // the sofa, for anyone resting
    R(3, floor - 17, SOFA_W - 2, 13, INK); R(4, floor - 16, SOFA_W - 4, 12, '#2f8f86');
    // six sit down and the others stand behind them, closer together the more there are
    const resting = b.tour ? [] : onSofa(b), many = resting.length > SEATS, back = resting.slice(SEATS), gapBack = Math.min(SEAT, (SEATS * SEAT - 10) / Math.max(1, back.length - 1));
    back.forEach((m, i) => g.drawImage(person(MEMBERS[m.id]!.look), Math.round(back.length < SEATS ? 13 + i * SEAT : 2 + i * gapBack), floor - 38));
    if (back.length) { R(3, floor - 17, SOFA_W - 2, 13, INK); R(4, floor - 16, SOFA_W - 4, 12, '#2f8f86'); }
    resting.slice(0, SEATS).forEach((m, i) => { g.drawImage(person(MEMBERS[m.id]!.look), 5 + i * SEAT, floor - 27); if (!many) this.hits.push([5 + i * SEAT, floor - 34, SEAT, 46, () => this.taps.member(m.id)]); });
    if (many) this.hits.push([2, floor - 40, SOFA_W, 52, () => this.taps.sofa()]);
    R(2, floor - 8, SOFA_W, 11, INK); R(3, floor - 7, SOFA_W - 2, 9, '#38a79d'); for (let i = 2; i < SEATS; i += 2) R(5 + i * SEAT, floor - 7, 1, 9, '#2f8f86'); for (const x of [2, SOFA_W - 4]) { R(x, floor - 12, 6, 15, INK); R(x + 1, floor - 11, 4, 13, '#38a79d'); }
    if (many) plate(`${resting.length} resting`, 26, floor - 8); else resting.forEach((m, i) => plate(`${memberSound(m)}`, 13 + i * SEAT, floor - 8));
    // the rug and the stage
    const left = 46, half = (w - left - 6) / 2, gap = half * 2 / MAX_SPOTS, mid = left + half; E(mid, h - 13, Math.floor(half + 2), 10, '#47305f'); E(mid, h - 14, Math.floor(half), 9, '#c94f6d'); E(mid, h - 14, Math.floor(half - 5), 6, '#e0738c');
    const on = away ? [] : onStage(b), next = wantsSpot(b) ? nextSpot(b) : null, ready = !!next && fameLevel(s.fame) >= next.level, buy = ready && s.cash >= next.cost;
    let sign: (() => void) | null = null;
    for (let i = 0; i < MAX_SPOTS; i++) {
      const x = Math.round(left + gap * (i + .5)), y = h - 14 + (i % 2 ? -2 : 0), m = on[i], hit = (tap: () => void) => this.hits.push([x - gap / 2, y - 27, gap, 40, tap]);
      if (m) { player(g, MEMBERS[m.id]!.look, m.product, m.grade, x, y, i > (MAX_SPOTS - 1) / 2, still ? 0 : Math.floor(time * 1.6 + i * .7) % 2); plate(`${memberSound(m)}`, x, y + 2); hit(() => this.taps.member(m.id)); }
      else if (i >= b.spots) { this.crate ??= [x - 10, y - 21, 20, 24]; R(x - 9, y - 11, 18, 12, INK); R(x - 8, y - 10, 16, 10, '#d9924a'); R(x - 8, y - 6, 16, 1, '#a8622c'); R(x - 6, y - 19, 13, 9, INK); R(x - 5, y - 18, 11, 7, '#f2b872'); R(x - 1, y - 18, 3, 7, '#d9924a'); hit(() => this.taps.crates());
        // only the next one is for sale, and its sign moves once it can be bought
        if (next && i == b.spots) { const up = buy && !still ? Math.round(Math.sin(time * 5) * 1.4) : 0; sign = () => plate(ready ? price(next.cost) : `Lv ${next.level}`, x, y - 32 + up, buy ? '#ffc53d' : '#d9d5e6', buy ? INK : '#5f5578'); this.hits.push([x - 14, y - 34, 28, 48, () => this.taps.crates()]); } }
      else if (!away) { R(x - 6, y - 1, 13, 2, '#8d3550'); plate('+', x, y - 12, '#ffc53d'); hit(() => this.taps.spot()); }
    }
    (sign as (() => void) | null)?.();
    // a song in the making
    if (b.writing && b.writing.left > 0) for (let i = 0; i < 3; i++) { const q = still ? i / 3 : (time * .45 + i / 3) % 1; g.globalAlpha = 1 - q; g.drawImage(art('note'), Math.round(mid - gap + i * 12 + Math.sin(q * 6) * 4), Math.round(floor - 12 - q * 30), 14, 14); g.globalAlpha = 1; }
  }
}
