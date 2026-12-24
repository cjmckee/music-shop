export const INK = '#2b2140';
export const GOLD = '#ffc53d', GOLD_DARK = '#e08a1e', GOLD_LIGHT = '#fff0a8';

/** Paint for the best instruments: Pro is pearl and gold, Custom is midnight purple with gold stars. */
export const PEARL = '#f1ebff', PEARL_DARK = '#b9a9e6', NIGHT = '#5a46b8', NIGHT_DARK = '#3b2d85';

export interface Pen {
  r(x: number, y: number, w: number, h: number, color: string): void;
  e(cx: number, cy: number, rx: number, ry: number, color: string): void;
  l(x0: number, y0: number, x1: number, y1: number, thick: number, color: string): void;
}

/** Draws a sprite once and adds the dark outline every sprite in the game shares. */
export function sprite(w: number, h: number, draw: (p: Pen) => void, outline = INK): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  draw({
    r(x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); },
    e(cx, cy, rx, ry, color) {
      g.fillStyle = color;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) g.fillRect(x, y, 1, 1);
    },
    l(x0, y0, x1, y1, t, color) {
      g.fillStyle = color; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
      for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (t - 1) / 2), t, t);
    },
  });
  const d = g.getImageData(0, 0, w, h).data, on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3]! > 0;
  g.fillStyle = outline;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
  return c;
}
