// Alternative looks for the shop. Each view draws the same game state in a different world.
// k = { g, w, h, T, dt, cam, G, P, hit, still, R, txt, bubble, player, act }
const lerp = (a, b, t) => a + (b - a) * t;
function ell(g, cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = -Math.floor(ry); y <= ry; y++) { const v = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); g.fillRect(Math.round(cx) - v, Math.round(cy) + y, v * 2, 1); } }
function walker(k, c, x, y, dir = c.dir) {
  const { g, T } = k, mv = c.st == 'in' || c.st == 'out'; x = Math.round(x); y = Math.round(y);
  k.R(g, x - 6, y - 1, 12, 2, '#0003'); g.save(); g.translate(x, y - 25); if (dir < 0) g.scale(-1, 1); g.drawImage(person(c.o, mv ? 1 + Math.floor(T * 7 + c.id) % 2 : 0), -9, 0); g.restore();
  if (c.kind == 'tune') g.drawImage(S.acoustic, 0, 0, 24, 24, x + 1, y - 19, 18, 18); if (c.bought) g.drawImage(S[c.bought], 0, 0, 24, 24, x - 7, y - 40, 14, 14);
}
function asking(k, c, x, y) { if (c.st != 'ask') return; x = Math.round(x); y = Math.round(y); k.bubble(k.g, x, y - 24 + (k.still ? 0 : Math.round(Math.sin(k.T * 5) * 1.4)), c.kind == 'vip' ? 'star' : c.kind == 'tune' ? 'note' : '?', c.kind == 'tune' ? '#a06bf0' : '#fff'); k.hit(x - 15, y - 50, 30, 52, () => k.act.serve(c)); }
function stand(k, fl, s, x, y, o = {}) { // x = centre, y = foot of the table
  const { g, R, T, hit } = k, top = o.top || '#fff1d0', side = o.side || '#d9b98a', H = o.h ?? 9, b = ITEMS[s.k][3], iy = y - H - 22; x = Math.round(x); y = Math.round(y);
  R(g, x - 13, y - H - 1, 26, H + 2, INK); R(g, x - 12, y - H, 24, H, side); R(g, x - 12, y - H, 24, 3, top); if (s.open) { R(g, x - 9, y - 4, 18, 3, '#0004'); R(g, x - 9, y - 4, Math.round(18 * Math.min(1, s.stock / b)), 3, s.stock < b * .25 ? '#e8344e' : '#1f9d63'); }
  g.globalAlpha = s.open ? s.stock > 0 ? 1 : .28 : .2; g.drawImage(S[s.k], x - 12, y - H - 22); g.globalAlpha = 1;
  if (!s.open) { R(g, x - 5, y - H - 11, 10, 8, INK); R(g, x - 3, y - H - 14, 6, 4, INK); R(g, x - 2, y - H - 13, 4, 3, top); R(g, x - 1, y - H - 9, 2, 3, GOLD); }
  const jb = fl.job?.s == s; if (jb) { R(g, x - 13, y - H - 26, 26, 5, INK); R(g, x - 12, y - H - 25, 24, 3, '#fff'); R(g, x - 12, y - H - 25, Math.round(24 * fl.job.t / fl.job.T), 3, '#3aa7f0'); }
  hit(x - 14, y - H - 26, 28, H + 30, () => k.act.dept(k.G.floors.indexOf(fl)));
  if (s.crate) { s.fall = Math.min(1, (s.fall ?? 0) + k.dt * 3); g.drawImage(S.crate, x - 12, Math.round(y - H - 21 + (s.fall < 1 ? -(1 - s.fall) * 26 : k.still ? 0 : -Math.abs(Math.sin(T * 4)) * 3))); hit(x - 15, y - H - 28, 31, H + 34, (px, py) => { k.act.shelve(fl, s, px, py); s.fall = 0; }); }
  else if (s.open && !s.stock && !jb && !fl.job) k.bubble(g, x, y - H - 16, '!', '#ffe08a');
}
function notes(k, x, y, n = 3) { for (let i = 0; i < n; i++) { const q = k.still ? i / n : (k.T * .45 + i / n) % 1; k.g.globalAlpha = 1 - q; k.g.drawImage(S.note, 0, 0, 24, 24, Math.round(x + i * 10 - 14 + Math.sin(q * 6) * 4), Math.round(y - q * 34), 14, 14); } k.g.globalAlpha = 1; }

// ---------- giant instrument buildings, drawn once and cached (160 x 230, ground at the bottom) ----------
const VAN = spr(42, 26, p => { p.r(1, 4, 27, 17, '#fff'); p.r(1, 4, 27, 3, '#ff6a5a'); p.r(28, 9, 12, 12, '#ff6a5a'); p.r(30, 11, 8, 6, '#bff0ff'); p.r(1, 18, 39, 3, '#d63d3f'); p.r(12, 9, 6, 2, INK); p.r(12, 9, 1, 6, INK); p.r(17, 9, 1, 5, INK); p.r(10, 14, 3, 2, INK); p.r(15, 13, 3, 2, INK); p.e(9, 21.5, 3.5, 3.5, '#3f3858'); p.e(32, 21.5, 3.5, 3.5, '#3f3858'); p.r(8, 21, 2, 1, '#fff'); p.r(31, 21, 2, 1, '#fff'); });
const room = (p, d) => { p.r(12, 176, 136, 54, INK); p.r(14, 178, 132, 52, d.wall); for (let x = 18; x < 142; x += 12) p.r(x, 178, 5, 52, d.wall2); p.r(14, 219, 132, 11, d.trim); p.r(14, 218, 132, 1, '#ffffff88'); };
const BUILD = {
  strings(p) {
    p.r(70, 0, 20, 92, '#8a4b2a'); p.r(86, 0, 4, 92, '#6b3820'); for (let y = 24; y < 80; y += 11) p.r(70, y, 20, 2, '#d8d4e8'); p.r(62, 0, 36, 17, '#6b3820'); p.r(64, 0, 32, 3, '#8a4b2a'); for (const y of [3, 10]) { p.r(55, y, 7, 5, '#fff1d0'); p.r(98, y, 7, 5, '#fff1d0'); }
    p.e(80, 108, 54, 38, '#c26a24'); p.e(80, 182, 78, 66, '#c26a24'); p.e(78, 106, 49, 33, '#f2a344'); p.e(78, 180, 72, 60, '#f2a344'); p.e(52, 92, 9, 6, '#ffc77d'); p.e(26, 158, 7, 14, '#ffc77d');
    p.e(80, 126, 23, 19, '#fff1d0'); p.e(80, 126, 19, 15.5, '#7a2f1a'); p.e(80, 127, 16, 12.5, INK); p.r(50, 151, 60, 8, '#6b3820'); p.r(52, 152, 56, 2, '#8a4b2a'); for (const x of [73, 77, 81, 85]) p.r(x, 17, 1, 136, '#fff6df');
  },
  percussion(p) {
    p.l(34, 14, 112, 92, 7, '#d9924a'); p.l(34, 13, 110, 89, 2, '#f2b872'); p.e(32, 12, 9, 8, '#f2b872'); p.l(126, 14, 48, 92, 7, '#d9924a'); p.l(125, 13, 50, 88, 2, '#f2b872'); p.e(128, 12, 9, 8, '#f2b872');
    p.r(6, 104, 148, 126, '#e2453f'); p.r(130, 104, 24, 126, '#b8302f'); p.r(14, 104, 8, 126, '#ff7a6a'); p.e(80, 112, 76, 22, GOLD2); p.r(4, 98, 152, 14, GOLD2); p.e(80, 107, 76, 22, GOLD); p.r(4, 96, 152, 11, GOLD); p.e(80, 96, 76, 21, '#fff1d0'); p.e(78, 95, 66, 16, '#fffaf0'); p.e(80, 96, 24, 6, '#ffe2a8');
    for (let i = 0; i < 6; i++) { const x = 10 + i * 24; p.l(x, 134, x + 11, 168, 2, '#fff'); p.l(x + 11, 168, x + 22, 134, 2, '#fff'); } p.r(4, 166, 152, 9, GOLD); p.r(4, 173, 152, 2, GOLD2);
  },
  brass(p) {
    p.l(18, 150, 18, 104, 7, GOLD2); p.l(18, 104, 34, 98, 7, GOLD2); p.r(28, 92, 14, 12, '#fff');
    for (let y = 34; y < 130; y++) { const v = 15 + Math.max(0, (92 - y) / 58) ** 2.2 * 34; p.r(Math.round(106 - v), y, Math.round(v * 2), 1, GOLD); p.r(Math.round(106 + v * .45), y, Math.round(v * .55), 1, GOLD2); p.r(Math.round(106 - v * .8), y, 3, 1, GOLD3); }
    p.e(106, 34, 50, 13, GOLD3); p.e(106, 34, 44, 9, '#a85a10'); p.e(106, 36, 36, 6, '#6b3820'); p.e(80, 182, 78, 66, GOLD2); p.e(77, 179, 72, 61, GOLD); p.e(78, 172, 52, 40, GOLD2); p.e(76, 170, 46, 35, GOLD); p.e(26, 156, 6, 15, GOLD3);
    for (let i = 0; i < 3; i++) { p.r(46 + i * 15, 92, 9, 58, GOLD2); p.r(46 + i * 15, 92, 4, 58, GOLD3); p.r(44 + i * 15, 84, 13, 8, '#fff'); }
  },
  woodwind(p) {
    for (let i = 0; i < 7; i++) { const x = 8 + i * 21, y = 12 + i * 17; p.r(x, y, 20, 230 - y, '#e0a860'); p.r(x + 14, y, 6, 230 - y, '#b87c3c'); p.r(x + 3, y, 3, 230 - y, '#f8d49a'); p.e(x + 10, y + 2, 10, 5, '#f8d49a'); p.e(x + 10, y + 2, 7, 3, '#5b3a2a'); p.r(x + 19, y + 6, 2, 230 - y, '#8a5a2c'); }
    for (const y of [132, 160]) { p.r(5, y, 150, 11, '#3a9455'); p.r(5, y, 150, 3, '#6ac87a'); for (let x = 10; x < 150; x += 14) p.l(x, y + 10, x + 6, y, 1, '#fff1d0'); } p.e(14, 128, 9, 5, '#58c75a'); p.e(26, 124, 7, 5, '#6ad86a');
  },
  keys(p) {
    for (let y = 8; y < 74; y++) { const v = Math.round((y - 8) * 1.55); p.r(Math.max(10, 118 - v), y, Math.min(110, v) - 0 + 4, 1, y < 12 ? '#ff9cc8' : '#c94a86'); } p.l(134, 24, 134, 74, 3, GOLD); p.r(6, 74, 148, 156, '#e0609c'); p.r(136, 74, 18, 156, '#b83c78'); p.r(2, 70, 156, 9, '#ff9cc8'); p.r(2, 77, 156, 3, '#a83068');
    p.r(38, 86, 84, 36, '#fff6df'); for (const y of [93, 99, 105, 111]) p.r(42, y, 76, 1, '#8d88a5'); for (const [x, y] of [[50, 104], [64, 98], [78, 107], [92, 95], [106, 101]]) { p.e(x, y, 3.4, 2.6, INK); p.r(x + 2, y - 10, 1, 10, INK); }
    p.r(2, 132, 156, 38, INK); for (let i = 0; i < 17; i++) { p.r(4 + i * 9, 134, 8, 34, '#fff'); p.r(4 + i * 9, 164, 8, 4, '#d8d4e8'); } for (let i = 0; i < 16; i++) if (i % 7 != 2 && i % 7 != 6) p.r(10 + i * 9, 134, 5, 20, INK);
  },
  electronic(p) {
    p.l(134, 58, 154, 4, 2, '#d8d4e8'); p.e(154, 4, 3, 3, '#ff6f91'); p.r(28, 36, 104, 8, '#8d88a5'); p.r(28, 36, 8, 26, '#8d88a5'); p.r(124, 36, 8, 26, '#8d88a5'); p.r(4, 58, 152, 172, '#5236a8'); p.r(138, 58, 18, 172, '#3d2688'); p.r(4, 58, 152, 5, '#9a7cf5');
    for (const x of [38, 122]) { p.e(x, 120, 31, 31, '#d8d4e8'); p.e(x, 120, 28, 28, INK); p.e(x, 120, 23, 23, '#4a4468'); p.e(x, 120, 11, 11, INK); p.e(x - 3, 117, 5, 5, '#8d88a5'); } p.r(66, 92, 28, 58, INK); for (let i = 0; i < 6; i++) p.e(20 + i * 24, 76, 6, 6, ['#ff7ac0', '#ffc53d', '#4fe0d0', '#fff', '#ff7a4f', '#a5d8ff'][i]); p.r(8, 156, 144, 14, '#3d2688'); for (let i = 0; i < 9; i++) p.r(13 + i * 15, 159, 11, 8, i % 3 ? '#d8d4e8' : '#4fe0d0');
  }
};
const built = {}, building = d => built[d.id] ??= spr(160, 230, p => { BUILD[d.id](p); room(p, d); });
const ghosts = {}; function ghost(d) { if (ghosts[d.id]) return ghosts[d.id]; const s = building(d), c = document.createElement('canvas'); c.width = 160; c.height = 230; const g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 230); return ghosts[d.id] = c; }
const TREE = spr(34, 60, p => { p.r(15, 34, 5, 26, '#8a4b2a'); p.e(17, 22, 15, 15, '#3fa35a'); p.e(14, 18, 10, 9, '#66c873'); p.e(24, 28, 6, 5, '#2d8048'); });

const VIEWS = {
  street: {
    axis: 'x', LW: 170, page: '#2f9fd8',
    bounds(w, h, G) { const n = G.floors.length + (DEPTS[G.floors.length] ? 1 : 0); return [-112, Math.max(-112, n * this.LW - w + 6)]; },
    start: (w, h, G) => G.basement == 'noise' ? -108 : (160 - w) / 2, next(w, h, G) { return G.floors.length * this.LW + (160 - w) / 2; },
    pos(c, w, h) { return [c.f * this.LW + 14 + c.x * 1.02, h - 46 + 11]; }, at(c, w, h, cam) { const p = this.pos(c, w, h); return [p[0] - cam, p[1] - 40]; },
    draw(k) {
      const { g, w, h, T, G, P, R, txt, hit, act, still } = k, cam = Math.round(k.cam), gy = h - 46, night = P.id == 'on-tour', dusk = P.id == 'the-band', X = x => Math.round(x - cam);
      P.sky.forEach((c, i) => R(g, 0, Math.floor(gy * i / 5), w, Math.ceil(gy / 5) + 1, c)); for (let i = 1; i < 5; i++) for (let x = i % 2 * 2; x < w; x += 4) R(g, x, Math.floor(gy * i / 5) - 2, 2, 2, P.sky[i]);
      if (night) for (let i = 0; i < 50; i++) R(g, i * 47 % w, i * 83 % Math.floor(gy * .7), 1, 1, '#fff'); ell(g, w - 30 - cam * .02, 26, 12, 12, night ? '#fff6d8' : dusk ? '#ffe08a' : '#fff0a0');
      for (let i = 0; i < 4; i++) { const x = ((i * 71 + (still ? 0 : T * (2 + i)) - cam * .08) % (w + 60) + w + 60) % (w + 60) - 40, y = 18 + i * 19, c = night ? '#4a3f8c' : dusk ? '#e8a0b0' : '#fff'; R(g, x, y, 34, 7, c); R(g, x + 6, y - 5, 18, 6, c); R(g, x + 12, y - 8, 8, 4, c); }
      const hill = (sp, y, rx, ry, c) => { for (let i = -2; i < 14; i++) { const x = i * rx * 1.3 - cam * sp; if (x > -rx && x < w + rx) ell(g, x, y, rx, ry, c); } }; hill(.15, gy, 60, 74, night ? '#2f2870' : dusk ? '#a85a98' : '#8ed4ec'); hill(.3, gy, 42, 42, night ? '#211c56' : dusk ? '#7d4490' : '#5cc48a');
      R(g, 0, gy, w, 16, '#c9c3dd'); R(g, 0, gy, w, 1, '#f4f1ff'); for (let x = -(cam % 24) - 24; x < w; x += 24) R(g, x, gy, 1, 14, '#a39dbb'); R(g, 0, gy + 13, w, 3, '#8d88a5'); R(g, 0, gy + 16, w, 30, '#4a4468'); for (let x = -(cam % 30) - 30; x < w; x += 30) R(g, x, gy + 30, 16, 2, '#ffe08a');
      // the garage
      const ax = X(-108); if (ax > -110) {
        R(g, ax, gy - 72, 100, 72, INK); R(g, ax + 1, gy - 71, 98, 71, '#8a5fb0'); for (let y = 6; y < 70; y += 7) R(g, ax + 1, gy - 71 + y, 98, 1, '#77509c'); for (let i = 0; i < 22; i++) { R(g, ax - 5 + i * 2.4, gy - 72 - i, 110 - i * 4.8, 1, i > 19 ? INK : '#d63d3f'); } R(g, ax - 6, gy - 73, 112, 3, INK); R(g, ax + 8, gy - 54, 84, 54, INK);
        if (G.basement == 'open' && !G.tour) { R(g, ax + 10, gy - 52, 80, 52, '#8a4a5e'); R(g, ax + 10, gy - 7, 80, 7, '#d63d3f'); for (let i = 0; i < 10; i++) R(g, ax + 13 + i * 8, gy - 49 + i % 2 * 2, 2, 2, ['#ffe08a', '#ff8fb8', '#7ff0e0'][(i + Math.floor(T * 2)) % 3]); G.band.forEach((m, i) => k.player(g, m.o, m.inst, ax + 50 + (i - (G.band.length - 1) / 2) * Math.min(32, 62 / Math.max(1, G.band.length - 1)), gy - 1, still ? 0 : T + i * .3)); }
        else if (G.basement == 'noise') { R(g, ax + 10, gy - 52, 80, 52, '#2a2038'); for (const x of [34, 66]) { R(g, ax + x - 5, gy - 22, 11, 22, '#4a3a62'); R(g, ax + x - 3, gy - 18, 2, 2, '#ffe08a'); R(g, ax + x + 2, gy - 18, 2, 2, '#ffe08a'); } notes(k, ax + 46, gy - 34); k.bubble(g, ax + 50, gy - 28, '?'); }
        else { for (let y = 0; y < 52; y += 10) { R(g, ax + 10, gy - 52 + y, 80, 9, '#f4f1ff'); R(g, ax + 10, gy - 45 + y, 80, 2, '#d8d4e8'); } if (G.tour) txt(g, 'Gone touring', ax + 50, gy - 27, 9, INK, 'center'); }
        R(g, ax + 28, gy - 68, 44, 11, INK); txt(g, 'The garage', ax + 50, gy - 62.5, 8, '#ffe08a', 'center'); if (G.basement) hit(ax, gy - 90, 100, 90, act.basement);
      }
      const n = G.floors.length, nx = DEPTS[n];
      G.floors.forEach((fl, i) => {
        const x = X(i * this.LW); if (x > w || x < -175) return; g.drawImage(building(fl.d), x, gy - 230); hit(x, gy - 215, 160, 215, () => act.dept(i));
        if (fl.d.id == 'brass') notes(k, x + 106, gy - 196); if (fl.d.id == 'woodwind') notes(k, x + 30, gy - 216, 2); if (fl.d.id == 'electronic') for (let b = 0; b < 5; b++) { const v = still ? 4 : 2 + Math.floor(Math.abs(Math.sin(T * 4 + b * 1.7)) * 7); for (let q = 0; q < v; q++) R(g, x + 68 + b * 5, gy - 85 - q * 6, 4, 4, q > 6 ? '#ff6f91' : q > 4 ? GOLD : '#4fe0a0'); }
        const nw = fl.d.n.length * 5.6 + 14; R(g, x + 80 - nw / 2, gy - 67, nw, 15, INK); R(g, x + 81 - nw / 2, gy - 66, nw - 2, 13, fl.d.trim); txt(g, fl.d.n, x + 80, gy - 59, 10, '#fff', 'center');
        g.drawImage(person({ ...fl.staff, apron: fl.d.trim }, 0), x + 122, gy - 32 + (still ? 0 : Math.floor(T * 1.5 + i) % 2)); R(g, x + 118, gy - 14, 28, 14, INK); R(g, x + 119, gy - 13, 27, 13, '#b8743a'); R(g, x + 119, gy - 13, 27, 2, '#f2b872');
        fl.slots.forEach((s, j) => stand(k, fl, s, x + 32 + j * 33, gy)); if (!i) g.drawImage(S.cat, 0, 0, 24, 24, x + 134, gy - 28, 16, 16);
        if (fl.job) { const v = Math.round(lerp(cam - 50, i * this.LW + 60, Math.min(1, fl.job.t / fl.job.T * 1.3))); g.drawImage(VAN, X(v), gy + 14 + (still || fl.job.t / fl.job.T > .77 ? 0 : Math.floor(T * 8) % 2)); }
        g.drawImage(TREE, x + 148, gy - 56);
      });
      if (nx || G.build) { const d = G.build?.d || nx, x = X(n * this.LW); if (G.build) { const q = Math.min(1, G.build.t); g.save(); g.beginPath(); g.rect(x, gy - 230, 160, 230); g.clip(); g.drawImage(building(d), x, gy - 230 + Math.round((1 - q) * 230)); g.restore(); for (let i = 0; i < 9; i++) ell(g, x + Math.random() * 160, gy - Math.random() * 10, 7, 6, '#fff'); }
        else { g.globalAlpha = night ? .16 : .34; g.drawImage(ghost(d), x, gy - 230); g.globalAlpha = 1; for (let i = 0; i < 13; i++) { R(g, x + 2 + i * 12, gy - 24, 9, 24, INK); R(g, x + 3 + i * 12, gy - 23, 7, 23, '#f2b872'); } R(g, x, gy - 17, 160, 4, INK); R(g, x, gy - 16, 160, 2, '#d9924a'); const ok = G.cash >= d.cost; R(g, x + 28, gy - 74, 104, 40, INK); R(g, x + 30, gy - 72, 100, 36, ok ? '#1f9d63' : '#5f5578'); R(g, x + 76, gy - 34, 5, 34, INK); txt(g, 'Build ' + d.n, x + 80, gy - 61, 10, '#fff', 'center'); txt(g, k.money(d.cost), x + 80, gy - 47, 10, '#ffe08a', 'center'); hit(x, gy - 200, 160, 200, act.build); } }
      for (const c of G.folk) { const p = this.pos(c, w, h); walker(k, c, X(p[0]), p[1]); } for (const c of G.folk) { const p = this.pos(c, w, h); asking(k, c, X(p[0]), p[1]); }
      for (const side of [-1, 1]) {
        const off = i => side < 0 ? X(i * this.LW) + 110 < 0 : X(i * this.LW) + 50 > w, lots = G.floors.map((f, i) => [i, G.folk.filter(c => c.f == i && c.st == 'ask').length + f.slots.filter(s => s.crate).length]).filter(([i, q]) => q && off(i)); if (!lots.length) continue;
        const tot = lots.reduce((a, b) => a + b[1], 0), near = side < 0 ? lots.at(-1)[0] : lots[0][0], x = side < 0 ? 3 : w - 33, y = gy - 108; R(g, x, y, 30, 22, INK); R(g, x + 1, y + 1, 28, 20, '#ffc53d'); R(g, x + 1, y + 18, 28, 3, GOLD2); for (let q = 0; q < 6; q++) R(g, side < 0 ? x + 4 + q : x + 25 - q, y + 10 - q, 1, q * 2 + 1, INK); txt(g, String(tot), side < 0 ? x + 19 : x + 11, y + 10, 12, INK, 'center'); hit(x - 4, y - 6, 38, 34, () => act.glide(near * this.LW + (160 - w) / 2));
      }
      if (act.home()) { const x = X(-60); g.drawImage(S.bus, 0, 0, 24, 24, x, gy - 10, 48, 48); k.bubble(g, x + 24, gy - 8, 'star', '#ffe08a'); hit(x, gy - 30, 48, 70, act.welcome); }
    }
  },

  floor: {
    axis: 'y', page: '#7a4a3a', H: 262,
    bounds(w, h) { return this.H <= h ? [Math.round((this.H - h) / 2), Math.round((this.H - h) / 2)] : [0, this.H - h]; }, start(w, h, G) { return G.basement == 'noise' ? 0 : 1e4; }, next(w, h, G) { return (2 - (G.floors.length >> 1)) * 52; },
    rug(i, w) { const bx = Math.floor((w - 176) / 2); return [bx + 3 + i % 2 * 88, 66 + (2 - (i >> 1)) * 52]; },
    pos(c, w) {
      const bx = Math.floor((w - 176) / 2), [x, y] = this.rug(c.f, w), tx = x + 8 + (c.to - 44) / 82 * 62, pts = [[bx + 122, 256], [bx + 88, 236], [bx + 88, y + 50], [tx, y + 50]], len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = len.reduce((a, b) => a + b, 0);
      let q = Math.max(0, Math.min(1, (c.x - 13) / (c.to - 13))) * tot, i = 0; while (i < 2 && q > len[i]) q -= len[i++]; const f = Math.min(1, q / (len[i] || 1)), a = pts[i], b = pts[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), (b[0] >= a[0] ? 1 : -1) * c.dir];
    },
    at(c, w, h, cam) { const p = this.pos(c, w); return [p[0], p[1] - 40 - cam]; },
    draw(k) {
      const { g, w, h, T, G, P, R, txt, hit, act, still } = k, bx = Math.floor((w - 176) / 2), o = -Math.round(k.cam), n = G.floors.length, nx = DEPTS[n], jobs = [];
      R(g, 0, 0, w, h, '#4f8a5a'); for (let i = 0; i < 80; i++) R(g, i * 67 % w, (i * 41 + o + 400) % h, 3, 1, '#62a06a'); R(g, 0, o + 258, w, 60, '#b9b3cc'); for (let x = 0; x < w; x += 20) R(g, x, o + 258, 1, 60, '#a39dbb');
      R(g, bx - 4, o, 184, 262, INK); R(g, bx - 2, o + 2, 180, 258, '#8a4b2a'); R(g, bx, o + 52, 176, 206, '#e0a565'); for (let y = 52; y < 258; y += 8) { R(g, bx, o + y, 176, 1, '#cf9050'); for (let x = y / 8 % 2 * 22; x < 176; x += 44) R(g, bx + x, o + y, 1, 8, '#cf9050'); }
      // back wall, windows, curtain stage
      R(g, bx, o + 3, 176, 50, '#2f8f8a'); for (let x = 4; x < 176; x += 10) R(g, bx + x, o + 3, 3, 50, '#2a827e'); R(g, bx, o + 44, 176, 9, '#8a4b2a'); R(g, bx, o + 44, 176, 2, '#c98a52');
      for (const x of [6, 146]) { R(g, bx + x, o + 10, 25, 26, INK); R(g, bx + x + 1, o + 11, 23, 24, '#fff1d0'); R(g, bx + x + 3, o + 13, 19, 20, P.sky[1]); R(g, bx + x + 3, o + 24, 19, 9, P.sky[3]); R(g, bx + x + 12, o + 13, 1, 20, '#fff1d0'); }
      R(g, bx + 38, o + 14, 100, 49, INK); const open = G.basement == 'open'; R(g, bx + 39, o + 15, 98, 47, open ? '#5b2a4a' : '#2a2038'); R(g, bx + 36, o + 56, 104, 8, INK); R(g, bx + 37, o + 57, 102, 6, '#c98a52'); R(g, bx + 37, o + 57, 102, 1, '#f2c383');
      if (open) { for (let i = 0; i < 12; i++) R(g, bx + 42 + i * 8, o + 25 + i % 2 * 2, 2, 2, ['#ffe08a', '#ff8fb8', '#7ff0e0'][(i + Math.floor(T * 2)) % 3]); if (G.tour) txt(g, 'Gone touring', bx + 88, o + 42, 9, '#ffe08a', 'center'); else G.band.forEach((m, i) => k.player(g, m.o, m.inst, bx + 88 + (i - (G.band.length - 1) / 2) * 23, o + 60, still ? 0 : T + i * .3)); for (const x of [39, 127]) { R(g, bx + x, o + 15, 10, 41, '#d63d3f'); for (let i = 0; i < 3; i++) R(g, bx + x + i * 4, o + 15, 1, 41, '#a82a38'); } }
      else { if (G.basement == 'noise') { for (const x of [74, 98]) { R(g, bx + x, o + 38, 2, 2, '#ffe08a'); R(g, bx + x + 5, o + 38, 2, 2, '#ffe08a'); } } const gap = G.basement == 'noise' ? 14 : 0; for (const s of [0, 1]) for (let i = 0; i < 49 - gap; i++) R(g, bx + (s ? 136 - i : 39 + i), o + 15, 1, 41, i % 7 < 2 ? '#a82a38' : '#d63d3f'); if (gap) { notes(k, bx + 86, o + 34); k.bubble(g, bx + 88, o + 36, '?'); } }
      R(g, bx + 34, o + 4, 108, 14, INK); R(g, bx + 35, o + 5, 106, 12, '#d63d3f'); txt(g, 'Music Shop', bx + 88, o + 11, 11, '#fff', 'center'); if (G.basement) hit(bx + 34, o, 108, 64, act.basement);
      for (let i = 0; i < 6; i++) {
        const [x, y0] = this.rug(i, w), y = y0 + o, d = DEPTS[i], bd = G.build && i == n;
        if (i < n || bd) { g.globalAlpha = bd ? Math.min(1, G.build.t) : 1; for (let q = 2; q < 48; q += 4) { R(g, x - 1, y + q, 2, 2, '#fff1d0'); R(g, x + 81, y + q, 2, 2, '#fff1d0'); } R(g, x + 1, y, 80, 50, d.trim); R(g, x + 3, y + 2, 76, 46, d.wall); R(g, x + 6, y + 5, 70, 40, d.wall2); R(g, x + 8, y + 7, 66, 36, d.wall); g.globalAlpha = 1; if (bd) for (let q = 0; q < 6; q++) ell(g, x + Math.random() * 80, y + Math.random() * 50, 7, 6, '#fff'); if (i < n) hit(x, y, 82, 52, () => act.dept(i)); }
        else { R(g, x - 2, y - 2, 86, 54, INK); const near = i == n; for (let r = 0; r < 7; r++) for (let q = -1; q < 7; q++) { const a = Math.max(x, x + q * 14 + r % 2 * 7), b = Math.min(x + 82, x + q * 14 + r % 2 * 7 + 13); if (b > a) R(g, a, y + r * 7.4, b - a, 6, near ? '#c4684a' : '#6a4a5a'); }
          if (near) { const ok = G.cash >= d.cost; R(g, x + 7, y + 8, 68, 34, INK); R(g, x + 8, y + 9, 66, 32, ok ? '#1f9d63' : '#5f5578'); txt(g, 'Knock through', x + 41, y + 16, 8, '#fff', 'center'); txt(g, d.n, x + 41, y + 25.5, 9.5, '#fff', 'center'); txt(g, k.money(d.cost), x + 41, y + 35, 8.5, '#ffe08a', 'center'); hit(x, y, 82, 50, act.build); } }
      }
      G.floors.forEach((fl, i) => { const [x, y0] = this.rug(i, w), y = y0 + o; fl.slots.forEach((s, j) => jobs.push([y0 + [34, 44, 34][j], () => stand(k, fl, s, x + 15 + j * 26, y + [34, 44, 34][j], { h: 8, top: '#fff6df', side: '#a8663a' })])); jobs.push([y0 + 49, () => { const nw = fl.d.n.length * 3.9 + 7; R(g, x + 3, y + 45, nw, 9, INK); R(g, x + 4, y + 46, nw - 2, 7, fl.d.trim); txt(g, fl.d.n, x + 3 + nw / 2, y + 49.8, 7, '#fff', 'center'); }]); });
      // till, plants, door
      jobs.push([240, () => { g.drawImage(person({ ...G.floors[0].staff, apron: '#d63d3f' }, 0), bx + 18, o + 219); }], [252, () => { R(g, bx + 4, o + 238, 60, 16, INK); R(g, bx + 5, o + 239, 58, 14, '#a8663a'); R(g, bx + 5, o + 239, 58, 5, '#f2c383'); R(g, bx + 38, o + 231, 13, 11, INK); R(g, bx + 39, o + 232, 11, 9, '#8d88a5'); R(g, bx + 41, o + 233, 7, 3, '#7ff0c0'); g.drawImage(S.cat, 0, 0, 24, 24, bx + 6, o + 226, 16, 16); }]);
      R(g, bx + 106, o + 250, 32, 12, '#fff1d0'); R(g, bx + 108, o + 246, 28, 8, '#4a9a8a'); txt(g, 'Hello', bx + 122, o + 250.4, 6, '#fff', 'center'); for (const x of [156]) jobs.push([252, () => { R(g, bx + x, o + 241, 13, 12, INK); R(g, bx + x + 1, o + 242, 11, 10, '#e2603b'); ell(g, bx + x + 6, o + 233, 10, 9, INK); ell(g, bx + x + 6, o + 233, 9, 8, '#3fa35a'); ell(g, bx + x + 3, o + 230, 4, 3, '#7ad884'); }]);
      for (const c of G.folk) { const p = this.pos(c, w); jobs.push([p[1], () => walker(k, c, p[0], p[1] + o, p[2])]); } jobs.sort((a, b) => a[0] - b[0]).forEach(j => j[1]()); for (const c of G.folk) { const p = this.pos(c, w); asking(k, c, p[0], p[1] + o); }
      if (act.home()) { g.drawImage(S.bus, 0, 0, 24, 24, bx + 60, o + 218, 48, 48); k.bubble(g, bx + 84, o + 222, 'star', '#ffe08a'); hit(bx + 60, o + 196, 48, 66, act.welcome); }
    }
  },

  record: {
    axis: 'x', spin: true, page: '#e8447a', RX: [86, 62, 39], GAP: 41, last: {},
    bounds: () => null, start: () => 0, next: () => null, tiers: G => Math.min(3, Math.ceil((G.floors.length + (DEPTS[G.floors.length] ? 1 : 0)) / 2)),
    ang(f, u, cam) { return f % 2 * Math.PI + u * Math.PI + (f >> 1) * .5 + cam / 62; }, y0: h => h - 78,
    spot(f, u, cam, w, h, inset) { const t = f >> 1, a = this.ang(f, u, cam), r = this.RX[t] - inset; return [w / 2 + Math.cos(a) * r, this.y0(h) - t * this.GAP + Math.sin(a) * r * .42, Math.sin(a), a]; },
    at(c, w, h, cam) { const p = this.spot(c.f, c.x / 130, cam, w, h, 2); return [p[0], p[1] - 40]; },
    burst(w, h, cy) { const id = w + 'x' + h; if (this.bid == id) return this.bc; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), col = ['#ff6f91', '#ff9a5c', '#ffc53d', '#ff9a5c']; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { g.fillStyle = col[Math.floor((Math.atan2(y - cy, x - w / 2) + Math.PI) / (Math.PI * 2) * 32) % 4]; g.fillRect(x, y, 1, 1); } this.bid = id; return this.bc = c; },
    draw(k) {
      this.GAP = Math.max(28, Math.min(41, Math.floor((k.h - 146) / 2))); const { g, w, h, T, G, R, txt, hit, act, still } = k, n = G.floors.length, nx = DEPTS[n], tc = this.tiers(G), Y0 = this.y0(h), cx = w / 2, cam = k.cam, front = [];
      g.drawImage(this.burst(w, h, Y0 - 50), 0, 0);
      // the turntable
      R(g, 0, Y0 - 8, w, h, INK); R(g, 0, Y0 - 6, w, 62, '#17a39a'); R(g, 0, Y0 - 6, w, 2, '#5fe0d0'); R(g, 0, Y0 + 56, w, 40, '#0f6f70'); R(g, 0, Y0 + 56, w, 2, '#5fe0d0'); ell(g, cx, Y0 + 18, 90, 38, '#0c5a5c');
      R(g, cx - 42, Y0 + 60, 84, 15, INK); R(g, cx - 41, Y0 + 61, 82, 13, '#fff1d0'); txt(g, 'Music Shop', cx, Y0 + 67.8, 11, '#d63d3f', 'center'); for (const x of [10, 26]) { ell(g, x + 2, Y0 + 67, 6, 6, INK); ell(g, x + 2, Y0 + 66, 5, 5, '#ffc53d'); } R(g, w - 34, Y0 + 64, 26, 5, INK); R(g, w - 34 + (still ? 8 : 8 + Math.round(Math.sin(T) * 6)), Y0 + 61, 5, 11, '#ff6f91');
      for (let t = 0; t < tc; t++) {
        const rx = this.RX[t], ry = rx * .42, y = Y0 - t * this.GAP, H = t ? this.GAP : 13; for (let x = -rx; x < rx; x++) { const u = Math.acos((x + .5) / rx), dep = [2 * t, 2 * t + 1].find(f => { const q = ((u - this.ang(f, 0, cam)) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return q < Math.PI; }), d = DEPTS[dep], on = dep < n, yy = y + Math.round(ry * Math.sin(u)); R(g, cx + x, yy, 1, H + 1, INK); R(g, cx + x, yy, 1, H - 1, x < -rx + 1 || x > rx - 2 ? INK : on ? x > rx * .55 ? d.trim : d.wall : '#8d88a5'); if (on) R(g, cx + x, yy + H - 5, 1, 3, d.trim); }
        ell(g, cx, y, rx, ry, INK); ell(g, cx, y, rx - 1.5, ry - 1.5, '#3f3560'); for (let r = rx - 5; r > (this.RX[t + 1] ?? 12); r -= 5) { ell(g, cx, y, r, r * .42, INK); ell(g, cx, y, r - 1.4, r * .42 - 1, '#3a3058'); } for (const s of [0, Math.PI]) for (let r = 14; r < rx - 2; r += 1) { const a = cam / 62 + s + .4; R(g, cx + Math.cos(a) * r, y + Math.sin(a) * r * .42, 2, 1, '#6a5f94'); }
        for (const f of [2 * t, 2 * t + 1]) { const fl = G.floors[f]; if (fl) fl.slots.forEach((s, j) => { const p = this.spot(f, (j + .5) / 3, cam, w, h, 9), fn = () => stand(k, fl, s, p[0], p[1] + 3, { h: 6, top: fl.d.wall, side: fl.d.trim }); p[2] < 0 ? fn() : front.push([t, p[1], fn]); const id = s.k, a = ((p[3] - .75) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI), was = this.last[id]; if (was != null && Math.abs(was - a) > 5 && s.open && s.stock > 0) { k.tone([60, 64, 67, 69, 72, 76, 79, 81, 84][(f * 2 + j * 3) % 9], .35, 'triangle', .09); s.ping = 1; } this.last[id] = a; if (s.ping > 0) { s.ping -= k.dt; const q = 1 - s.ping; front.push([-1, 999, () => { g.globalAlpha = Math.max(0, s.ping); g.drawImage(S.note, 0, 0, 24, 24, Math.round(p[0] - 7), Math.round(p[1] - 40 - q * 24), 14, 14); g.globalAlpha = 1; }]); } });
          if (f == n && nx) { const p = this.spot(f, .5, cam, w, h, 9), fn = () => { const x = Math.round(p[0]), y = Math.round(p[1]), ok = G.cash >= nx.cost, bw = 64; R(g, x - 1, y - 12, 3, 14, INK); R(g, x - bw / 2, y - 40, bw, 29, INK); R(g, x - bw / 2 + 1, y - 39, bw - 2, 27, ok ? '#1f9d63' : '#5f5578'); { txt(g, G.build ? 'Pressing...' : 'Add ' + nx.n, x, y - 31, 8.5, '#fff', 'center'); txt(g, k.money(nx.cost), x, y - 20, 8.5, '#ffe08a', 'center'); } hit(x - bw / 2, y - 44, bw, 46, act.build); }; p[2] < 0 ? fn() : front.push([t, p[1], fn]); } }
        for (const c of G.folk) if (c.f >> 1 == t) { const p = this.spot(c.f, c.x / 130, cam, w, h, 2), fn = () => { walker(k, c, p[0], p[1] + 2); asking(k, c, p[0], p[1] + 2); }; p[2] < 0 ? fn() : front.push([t, p[1] + 5, fn]); }
      }
      // on top: the band, or the cat
      const ty0 = Y0 - (tc - 1) * this.GAP, ty = G.basement == 'open' ? ty0 - 27 : ty0; if (ty != ty0) { R(g, cx - 25, ty, 50, 27, INK); ell(g, cx, ty0, 25, 9, INK); R(g, cx - 24, ty, 48, 27, '#d63d3f'); ell(g, cx, ty0 - 1, 24, 8, '#d63d3f'); for (let x = -20; x < 24; x += 10) R(g, cx + x, ty, 3, 27 + Math.sqrt(576 - x * x) * .3, '#ff8a78'); } ell(g, cx, ty, 25, 10.5, INK); ell(g, cx, ty, 23.5, 9.5, '#ffc53d'); ell(g, cx, ty, 17, 6.5, '#ff6f91');
      if (G.basement == 'open') { if (G.tour) { R(g, cx - 31, ty - 24, 62, 15, INK); R(g, cx - 30, ty - 23, 60, 13, '#fff1d0'); txt(g, 'Gone touring', cx, ty - 16.5, 8.5, INK, 'center'); } else { ell(g, cx, ty - 9, 40, 9, INK); ell(g, cx, ty - 10, 39, 8, '#ffc53d'); ell(g, cx, ty - 11, 36, 6.5, '#fff1d0'); G.band.forEach((m, i) => k.player(g, m.o, m.inst, cx + (i - (G.band.length - 1) / 2) * 19, ty - 8 + (i % 2) * 2, still ? 0 : T + i * .3)); } }
      else if (G.basement == 'noise') { R(g, cx - 19, ty - 29, 38, 31, INK); R(g, cx - 18, ty - 28, 36, 29, '#4a4468'); R(g, cx - 15, ty - 20, 30, 18, '#2a2038'); for (const x of [-9, 5]) { R(g, cx + x, ty - 12, 2, 2, '#ffe08a'); R(g, cx + x + 4, ty - 12, 2, 2, '#ffe08a'); } notes(k, cx, ty - 34); k.bubble(g, cx, ty - 28, '?'); } else g.drawImage(S.cat, cx - 12, ty - 20);
      if (G.basement) hit(cx - 34, ty - 48, 68, 48, act.basement); front.sort((a, b) => b[0] - a[0] || a[1] - b[1]).filter(f => f[0] >= 0).forEach(f => f[2]()); front.filter(f => f[0] < 0).forEach(f => f[2]());
      // the needle
      const px = w - 12, py = Y0 - 2, qx = cx + Math.cos(.75) * 90, qy = Y0 + Math.sin(.75) * 38 + 3; ell(g, px, py + 4, 11, 6, INK); ell(g, px, py + 3, 9.5, 5, '#d8d4e8'); g.fillStyle = INK; for (let i = 0; i <= 40; i++) g.fillRect(Math.round(lerp(px, qx, i / 40)) - 2, Math.round(lerp(py - 6, qy - 4, i / 40)) - 2, 5, 5); g.fillStyle = '#fff'; for (let i = 0; i <= 40; i++) g.fillRect(Math.round(lerp(px, qx, i / 40)) - 1, Math.round(lerp(py - 6, qy - 4, i / 40)) - 1, 3, 3); R(g, px - 5, py - 12, 11, 12, INK); R(g, px - 4, py - 11, 9, 10, '#ffc53d'); R(g, qx - 6, qy - 6, 11, 8, INK); R(g, qx - 5, qy - 5, 9, 6, '#ff6f91');
      if (act.home()) { g.drawImage(S.bus, 0, 0, 24, 24, 4, h - 58, 48, 48); k.bubble(g, 28, h - 56, 'star', '#ffe08a'); hit(4, h - 78, 48, 72, act.welcome); }
    }
  }
};
