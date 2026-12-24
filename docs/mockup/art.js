// Pixel art made in code. Every sprite gets the same dark outline so the set looks consistent.
const INK = '#2b2140';
function spr(w, h, draw, line = INK) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  const p = {
    r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); },
    e(cx, cy, rx, ry, col) {
      g.fillStyle = col;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++)
        if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) g.fillRect(x, y, 1, 1);
    },
    l(x0, y0, x1, y1, t, col) {
      g.fillStyle = col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
      for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (t - 1) / 2), t, t);
    }
  };
  draw(p);
  if (line) {
    const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = line;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
  }
  return c;
}
const GOLD = '#ffc53d', GOLD2 = '#e08a1e', GOLD3 = '#fff0a8';
const guitar = (body, dark, neck) => p => {
  p.r(11, 3, 2, 10, neck); p.r(10, 1, 4, 3, dark);
  p.e(12, 11.5, 4.2, 3.2, body); p.e(12, 17.5, 6, 5, body); p.e(13.5, 18.5, 4, 3.5, dark); p.e(12, 17, 5, 4, body);
  p.e(12, 14.5, 1.8, 1.8, INK); p.r(10, 19, 4, 1, INK); p.r(12, 4, 1, 15, '#fff3d6'); p.r(8, 15, 1, 3, '#fff3d6');
};
const keysRow = (p, x, y, n, h) => { p.r(x, y, n * 2, h, '#fff'); for (let i = 0; i < n; i++) { p.r(x + i * 2 + 1, y, 1, h, '#c9c3dd'); if (i % 3 != 2) p.r(x + i * 2 + 1, y, 1, Math.ceil(h / 2), INK); } };
const ART = {
  ukulele: p => { p.r(11, 7, 2, 6, '#8a4b2a'); p.r(10, 5, 4, 3, '#ff8fb8'); p.e(12, 14, 3.2, 2.6, '#38c7c0'); p.e(12, 18.5, 4.6, 4, '#38c7c0'); p.e(13.5, 19.5, 3, 2.6, '#1f9a9c'); p.e(12, 18, 3.6, 3, '#38c7c0'); p.e(12, 16, 1.4, 1.4, INK); p.r(10, 20, 4, 1, INK); p.r(9, 17, 1, 2, '#c9fff5'); },
  acoustic: guitar('#f2a344', '#c26a24', '#7a4022'),
  electric: p => { p.r(11, 2, 2, 11, '#d99a5b'); p.r(10, 1, 5, 3, '#e8344e'); p.e(12, 17.5, 6, 5, '#e8344e'); p.l(7, 11, 9, 15, 3, '#e8344e'); p.l(17, 12, 15, 15, 3, '#e8344e'); p.e(14, 19, 3.5, 2.8, '#b01e3e'); p.r(10, 13, 4, 7, '#fff'); p.r(10, 14, 4, 1, INK); p.r(10, 17, 4, 1, INK); p.r(15, 19, 1, 1, GOLD); p.r(8, 16, 1, 2, '#ff9aa8'); },
  banjo: p => { p.r(11, 2, 2, 11, '#7a4022'); p.r(10, 1, 4, 3, '#5b3fa0'); p.e(12, 16.5, 6.4, 6, '#7b5cd6'); p.e(12, 16.5, 5, 4.7, '#fff6df'); p.r(10, 19, 4, 1, INK); p.r(12, 4, 1, 15, '#c9c3dd'); p.r(9, 15, 1, 1, '#7b5cd6'); p.r(14, 15, 1, 1, '#7b5cd6'); },
  tambourine: p => { p.e(12, 13, 9.5, 9, '#d9743a'); p.e(12, 13, 7.4, 7, '#fff1d0'); p.e(13, 14.5, 5.5, 5, '#ffe2a8'); for (const [x, y] of [[2, 11], [19, 11], [11, 3], [11, 20], [5, 5], [16, 5], [5, 18], [16, 18]]) p.r(x, y, 3, 2, GOLD); },
  bongos: p => { p.r(3, 9, 8, 12, '#e2603b'); p.r(8, 9, 3, 12, '#b8432a'); p.r(13, 11, 8, 10, '#f0913a'); p.r(18, 11, 3, 10, '#c76d24'); p.r(10, 14, 4, 3, '#6a6480'); p.e(7, 9, 4.4, 2.4, '#fff1d0'); p.e(17, 11, 4.4, 2.4, '#fff1d0'); p.r(3, 18, 8, 1, GOLD); p.r(13, 18, 8, 1, GOLD); },
  drums: p => { p.r(2, 8, 1, 14, '#8d88a5'); p.r(21, 7, 1, 15, '#8d88a5'); p.r(1, 6, 7, 2, GOLD); p.r(16, 5, 7, 2, GOLD); p.r(7, 7, 5, 5, '#3aa7f0'); p.r(13, 7, 5, 5, '#3aa7f0'); p.r(7, 6, 5, 2, '#fff'); p.r(13, 6, 5, 2, '#fff'); p.e(12, 16, 6.6, 6, '#2478d0'); p.e(12, 16, 5, 4.6, '#fff'); p.e(12, 16, 2, 2, '#ff6a5a'); p.r(2, 14, 5, 5, '#3aa7f0'); p.r(2, 13, 5, 2, '#fff'); },
  bugle: p => { p.l(3, 11, 14, 11, 2, '#f2a344'); p.l(6, 16, 14, 16, 2, '#f2a344'); p.l(5, 12, 5, 15, 2, '#f2a344'); p.l(14, 12, 14, 15, 2, '#c26a24'); p.r(15, 9, 2, 5, '#f2a344'); p.r(17, 8, 2, 7, '#f2a344'); p.r(19, 6, 2, 11, '#ffc77d'); p.r(2, 10, 1, 4, '#fff'); p.r(9, 17, 1, 4, '#e8344e'); p.r(11, 17, 1, 3, '#e8344e'); },
  trumpet: p => { p.l(2, 11, 16, 11, 2, GOLD); p.l(5, 16, 15, 16, 2, GOLD2); p.r(4, 12, 2, 4, GOLD); p.r(15, 12, 2, 4, GOLD2); for (const x of [8, 11, 14]) { p.r(x - 1, 9, 2, 8, GOLD); p.r(x - 1, 6, 2, 2, '#fff'); } p.r(17, 9, 2, 5, GOLD); p.r(19, 7, 1, 9, GOLD); p.r(20, 5, 2, 13, GOLD3); p.r(1, 10, 1, 4, GOLD3); },
  tuba: p => { p.e(13, 4, 8.5, 2.8, GOLD); p.e(13, 3.6, 6, 1.4, GOLD2); p.r(10, 6, 7, 4, GOLD); p.r(11, 9, 5, 6, GOLD); p.e(12, 16, 8, 6.4, GOLD); p.e(12.5, 16.5, 5, 3.6, GOLD2); p.e(12, 16, 3, 2, '#7a4022'); for (const x of [8, 11, 14]) p.r(x, 12, 2, 5, GOLD3); p.l(4, 11, 4, 15, 2, GOLD); p.r(3, 9, 3, 2, '#fff'); p.r(10, 8, 1, 6, GOLD3); },
  recorder: p => { p.r(10, 2, 4, 3, '#a8663a'); p.r(9, 4, 6, 3, '#fff1d0'); p.r(10, 7, 4, 13, '#ffe2a8'); p.r(13, 7, 1, 13, '#e0b878'); p.r(9, 19, 6, 3, '#fff1d0'); p.r(11, 6, 2, 1, INK); for (let y = 9; y < 19; y += 2) p.r(11, y, 1, 1, INK); },
  clarinet: p => { p.r(11, 1, 2, 4, '#57506e'); p.r(10, 5, 4, 14, '#3f3858'); p.r(10, 5, 1, 14, '#6d668a'); p.r(9, 19, 6, 1, '#d8d4e8'); p.r(8, 20, 8, 3, '#3f3858'); p.r(10, 5, 4, 1, '#d8d4e8'); p.r(10, 12, 4, 1, '#d8d4e8'); for (const y of [7, 9, 14, 16]) { p.r(13, y, 2, 1, '#d8d4e8'); p.r(12, y, 1, 1, '#fff'); } },
  sax: p => { p.l(3, 4, 8, 3, 2, GOLD); p.r(2, 4, 2, 2, INK); p.l(9, 4, 9, 17, 3, GOLD); p.e(12.5, 18, 5.2, 4.6, GOLD); p.e(13, 16, 1.6, 2, '#0000'); p.l(16, 17, 17, 11, 4, GOLD); p.r(14, 9, 8, 3, GOLD3); p.r(15, 10, 6, 1, GOLD2); for (const y of [7, 10, 13]) p.r(10, y, 2, 2, '#fff'); p.r(8, 5, 1, 12, GOLD3); p.l(12, 21, 16, 20, 1, GOLD2); },
  melodica: p => { p.r(3, 9, 18, 10, '#ff6f91'); p.r(3, 9, 18, 2, '#ffa3b8'); keysRow(p, 4, 12, 8, 6); p.r(1, 12, 2, 3, '#fff'); p.l(1, 12, 1, 6, 1, '#fff'); },
  accordion: p => { p.r(2, 5, 6, 16, '#d83a5e'); p.r(16, 5, 6, 16, '#d83a5e'); for (let i = 0; i < 4; i++) { p.r(8 + i * 2, 6, 1, 14, '#fff1d0'); p.r(9 + i * 2, 7, 1, 12, '#7a2145'); } p.r(3, 7, 3, 12, '#fff'); for (let y = 8; y < 19; y += 2) p.r(3, y, 2, 1, INK); for (let y = 8; y < 19; y += 3) { p.r(18, y, 1, 1, GOLD); p.r(20, y, 1, 1, GOLD); } p.r(2, 5, 6, 1, '#ff8aa0'); p.r(16, 5, 6, 1, '#ff8aa0'); },
  grand: p => { p.l(4, 11, 19, 2, 2, '#4b4470'); for (let i = 0; i < 9; i++) p.r(5 + i, 11 - Math.floor(i * .55), 14 - i, 1, '#6d64a0'); p.r(16, 4, 1, 8, '#8d88a5'); p.r(2, 11, 20, 5, '#4b4470'); p.r(2, 11, 20, 1, '#8078b0'); keysRow(p, 3, 13, 9, 3); p.r(3, 17, 2, 5, '#4b4470'); p.r(19, 17, 2, 5, '#4b4470'); p.r(11, 17, 1, 4, GOLD); },
  drummachine: p => { p.r(2, 7, 20, 14, '#e6e2f2'); p.r(2, 19, 20, 2, '#b3adc9'); p.r(4, 9, 8, 3, '#ff5a4f'); p.r(5, 10, 2, 1, '#fff'); p.r(14, 9, 2, 2, INK); p.r(18, 9, 2, 2, INK); const c = ['#ff7a4f', '#ffc53d', '#3fd0a0', '#3aa7f0', '#a06bf0']; for (let i = 0; i < 10; i++) p.r(4 + (i % 5) * 3 + (i % 5), 13 + Math.floor(i / 5) * 3, 2, 2, c[i % 5]); },
  synth: p => { p.r(1, 8, 22, 11, '#5236a8'); p.r(1, 8, 22, 1, '#9a7cf5'); for (let i = 0; i < 4; i++) p.r(3 + i * 3, 10, 2, 2, ['#ff7ac0', '#ffc53d', '#4fe0d0', '#fff'][i]); p.r(16, 10, 5, 2, '#4fe0d0'); keysRow(p, 2, 13, 10, 5); p.l(4, 20, 8, 22, 1, '#8d88a5'); p.l(19, 20, 15, 22, 1, '#8d88a5'); },
  theremin: p => { p.r(18, 1, 1, 12, '#d8d4e8'); p.r(17, 1, 3, 1, '#fff'); p.r(3, 13, 18, 6, '#b8602e'); p.r(3, 13, 18, 1, '#e89a5c'); p.r(6, 15, 2, 2, GOLD); p.r(10, 15, 2, 2, GOLD); p.r(11, 19, 2, 4, '#8d88a5'); p.l(3, 15, 0, 15, 1, '#d8d4e8'); p.l(1, 10, 1, 16, 1, '#d8d4e8'); p.l(1, 10, 4, 10, 1, '#d8d4e8'); p.r(21, 5, 1, 1, '#4fe0d0'); p.r(22, 7, 1, 1, '#4fe0d0'); p.r(15, 6, 1, 1, '#4fe0d0'); },
  // not instruments
  cat: p => { p.e(12, 17, 6, 5, '#f0913a'); p.r(7, 6, 10, 8, '#f0913a'); p.r(7, 4, 3, 3, '#f0913a'); p.r(14, 4, 3, 3, '#f0913a'); p.r(9, 9, 1, 2, INK); p.r(14, 9, 1, 2, INK); p.r(11, 11, 2, 1, '#ff6f91'); p.r(10, 16, 4, 5, '#fff1d0'); p.l(18, 20, 21, 15, 2, '#f0913a'); p.r(10, 6, 1, 1, '#b8602e'); p.r(12, 6, 1, 2, '#b8602e'); },
  sandwich: p => { p.r(3, 7, 18, 4, '#e0a055'); p.r(4, 6, 16, 1, '#f2c383'); p.r(2, 11, 20, 2, '#58c75a'); p.r(3, 13, 18, 2, '#ff6a5a'); p.r(3, 15, 18, 1, GOLD); p.r(3, 16, 18, 4, '#e0a055'); p.r(16, 8, 5, 3, '#c98440'); },
  crate: p => { p.r(3, 6, 18, 16, '#d9924a'); p.r(3, 6, 18, 2, '#f2b872'); p.r(3, 13, 18, 1, '#a8622c'); p.r(3, 6, 2, 16, '#b8743a'); p.r(19, 6, 2, 16, '#b8743a'); p.r(11, 9, 5, 1, '#fff'); p.r(11, 9, 1, 6, '#fff'); p.r(15, 9, 1, 5, '#fff'); p.r(9, 14, 3, 3, '#fff'); p.r(13, 13, 3, 3, '#fff'); },
  bus: p => { p.r(1, 6, 22, 13, '#ff6a5a'); p.r(1, 6, 22, 2, '#ff9c8a'); p.r(3, 9, 4, 4, '#bff0ff'); p.r(8, 9, 4, 4, '#bff0ff'); p.r(13, 9, 4, 4, '#bff0ff'); p.r(19, 9, 4, 6, '#bff0ff'); p.r(1, 15, 17, 1, '#fff'); p.r(4, 3, 9, 3, '#7a4022'); p.e(6, 19.5, 2.6, 2.6, '#3f3858'); p.e(18, 19.5, 2.6, 2.6, '#3f3858'); p.r(5, 19, 2, 1, '#fff'); p.r(17, 19, 2, 1, '#fff'); },
  boot: p => { p.r(7, 4, 7, 12, '#a8663a'); p.r(7, 14, 13, 5, '#a8663a'); p.r(7, 19, 13, 2, '#5b3a2a'); p.r(7, 4, 7, 2, '#d9924a'); for (const y of [8, 10, 12]) p.r(12, y, 3, 1, '#fff1d0'); },
  lamp: p => { p.r(8, 3, 8, 3, '#ff8fb8'); p.r(6, 6, 12, 4, '#ff8fb8'); p.r(6, 9, 12, 1, '#fff'); p.r(11, 10, 2, 9, GOLD2); p.r(7, 19, 10, 2, GOLD2); },
  mug: p => { p.r(5, 7, 11, 13, '#4fb8e8'); p.r(16, 9, 4, 2, '#4fb8e8'); p.r(18, 10, 2, 6, '#4fb8e8'); p.r(16, 15, 4, 2, '#4fb8e8'); p.r(6, 8, 9, 2, '#7a4022'); p.r(7, 13, 5, 3, '#fff'); },
  note: p => { p.r(8, 4, 11, 3, '#fff'); p.r(8, 4, 2, 13, '#fff'); p.r(17, 4, 2, 11, '#fff'); p.e(7, 17.5, 3.4, 2.8, '#fff'); p.e(16, 15.5, 3.4, 2.8, '#fff'); },
  star: p => { [[11, 2], [11, 2], [10, 4], [10, 4], [9, 6], [9, 6], [2, 20], [3, 18], [4, 16], [6, 12], [6, 12], [6, 12], [5, 14], [5, 14], [4, 7], [4, 6], [4, 5]].forEach(([x, w], i) => p.r(x, i + 3, w, 1, GOLD)); p.r(15, 15, 5, 5, GOLD); p.r(14, 17, 2, 1, GOLD); p.r(10, 8, 2, 5, GOLD3); },
  coin: p => { p.e(12, 12, 9, 9, GOLD); p.e(12, 12, 6.5, 6.5, GOLD2); p.e(12, 12, 5.6, 5.6, GOLD); p.r(11, 7, 2, 10, '#a85a10'); p.r(9, 8, 6, 2, '#a85a10'); p.r(9, 11, 6, 2, '#a85a10'); p.r(9, 14, 6, 2, '#a85a10'); p.r(6, 6, 2, 3, GOLD3); }
};
const S = {}; for (const k in ART) S[k] = spr(24, 24, ART[k]);
const urls = {}; const url = k => urls[k] ??= S[k].toDataURL();
const img = (k, n = 48, alt = '') => `<img class="px" src="${url(k)}" width="${n}" height="${n}" alt="${alt}">`;

// People: big head, small body, mixed from parts.
const SK = ['#ffd3ae', '#f0b083', '#c98253', '#8f5636', '#6b3f2a'], HR = ['#3b2a3f', '#8a4b2a', '#f2b33d', '#e2603b', '#d8d4e8', '#3aa7f0', '#ff6f91', '#58b75a'],
  TP = ['#ff6a5a', '#3aa7f0', '#ffc53d', '#58b75a', '#a06bf0', '#ff8fb8', '#38c7c0', '#f4f1ff'], LG = ['#3f4a80', '#5b3a4a', '#4a4468', '#7a5a3a'];
const pick = a => a[Math.floor(Math.random() * a.length)];
const look = () => ({ s: pick(SK), h: pick(HR), k: Math.floor(Math.random() * 7), t: pick(TP), l: pick(LG) });
const people = new Map();
function person(o, f = 0) {
  const key = [o.s, o.h, o.k, o.t, o.l, o.apron, f].join(); if (people.has(key)) return people.get(key);
  const c = spr(18, 26, p => {
    const a = f == 1 ? 1 : 0, b = f == 2 ? 1 : 0;
    p.r(6, 20, 2, 4 - a, o.l); p.r(10, 20, 2, 4 - b, o.l); p.r(6, 23 - a, 3, 1, INK); p.r(10, 23 - b, 3, 1, INK);
    p.r(5, 14, 8, 7, o.t); p.r(4, 15, 1, 4, o.t); p.r(13, 15, 1, 4, o.t); p.r(4, 19, 1, 1, o.s); p.r(13, 19, 1, 1, o.s);
    if (o.apron) { p.r(6, 15, 6, 6, o.apron); p.r(7, 17, 4, 1, '#fff'); }
    p.r(5, 5, 8, 9, o.s); p.r(4, 6, 10, 7, o.s); p.r(8, 9, 1, 2, INK); p.r(12, 9, 1, 2, INK); p.r(6, 11, 2, 1, '#ff8f8a'); p.r(9, 12, 3, 1, '#a8402e');
    const h = o.h;
    if (o.k == 0) { p.r(4, 4, 10, 3, h); p.r(4, 6, 2, 4, h); }
    if (o.k == 1) { p.r(4, 3, 10, 4, h); p.r(3, 5, 3, 12, h); }
    if (o.k == 2) { p.e(9, 5, 7, 4.5, h); p.r(3, 6, 3, 4, h); }
    if (o.k == 3) { p.r(8, 1, 3, 6, h); p.r(6, 3, 6, 3, h); }
    if (o.k == 4) { p.r(4, 11, 10, 3, h); p.r(5, 14, 8, 2, h); p.r(9, 12, 3, 1, '#fff'); }
    if (o.k == 5) { p.r(4, 3, 10, 4, o.t); p.r(11, 6, 5, 1, o.t); p.r(4, 7, 1, 3, h); }
    if (o.k == 6) { p.e(8, 4, 7, 2.6, '#e8344e'); p.r(8, 1, 1, 1, '#e8344e'); p.r(4, 6, 2, 5, h); }
  });
  people.set(key, c); return c;
}
const turned = new Map();
function sideways(k) { // guitars are held across the body
  if (turned.has(k)) return turned.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.translate(24, 0); g.rotate(Math.PI / 2); g.drawImage(S[k], 0, 0); turned.set(k, c); return c;
}
const HELD = { ukulele: 1, acoustic: 1, electric: 1, banjo: 1 };
function player(g, o, inst, x, y, t = 0, hop = 0) { // x = centre, y = feet
  const b = Math.floor(t * 4) % 2 ? 1 : 0; y -= hop;
  g.drawImage(person(o, 0), x - 9, y - 25 + b);
  if (!inst) return;
  if (HELD[inst]) g.drawImage(sideways(inst), x - 14, y - 19 + b);
  else if (['drums', 'grand', 'synth', 'bongos', 'drummachine', 'theremin'].includes(inst)) g.drawImage(S[inst], x - 12, y - 20);
  else if (inst == 'tuba') g.drawImage(S[inst], x - 7, y - 23 + b);
  else g.drawImage(S[inst], x - 6, y - 19 + b);
}
function faceUrl(o, inst) {
  const c = document.createElement('canvas'); c.width = 30; c.height = 32; const g = c.getContext('2d'); player(g, o, inst, 14, 27); return c.toDataURL();
}
