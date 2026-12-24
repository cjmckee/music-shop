{
const $ = q => document.querySelector(q), calm = matchMedia('(prefers-reduced-motion: reduce)');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rnd = (a, b) => a + Math.random() * (b - a), shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const money = n => '$' + (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'k' : Math.round(n).toLocaleString('en-US'));
const I = k => { const [n, buy, sell, batch, t, un, real, clues, joke] = ITEMS[k]; return { n, buy, sell, batch, t, un, real, clues, joke }; };
$('#coin').src = url('coin'); $('#starimg').src = url('star'); $('#noteimg').src = url('note'); $('#busimg').src = url('bus');

// ---------- sound ----------
let ac, sound = true;
function tone(m, d = .12, type = 'square', v = .05, at = 0) {
  if (!sound || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const sfx = { tap: () => tone(76, .05), coin: () => { tone(83, .06); tone(88, .16, 'square', .05, .06); }, good: () => [72, 76, 79, 84].forEach((n, i) => tone(n, .12, 'square', .05, i * .07)), meh: () => { tone(64, .12); tone(60, .2, 'square', .05, .12); }, thud: () => tone(38, .15, 'triangle', .2), fan: () => [72, 72, 72, 76, 79, 84].forEach((n, i) => tone(n, i == 5 ? .5 : .12, 'square', .06, i * .11)) };
addEventListener('pointerdown', () => { try { ac ??= new AudioContext(); if (ac.state == 'suspended') ac.resume(); } catch { } }, true);
$('#snd').onclick = () => { sound = !sound; $('#snd').setAttribute('aria-pressed', sound); sfx.coin(); };

// ---------- state ----------
// Optional alternative looks (views.js). Without that file the tower is drawn.
let style = 'tower'; const V = () => typeof VIEWS == 'undefined' ? null : VIEWS[style];
let G, P, cam = 0, vel = 0, tab = 'shop', overLoop = null, sheetEnd = null;
const lvl = f => FAME.filter(x => f >= x).length;
function load(id) {
  P = PHASES.find(p => p.id == id) || PHASES[0];
  G = { cash: P.cash, shown: P.cash, fame: P.fame, floors: P.floors.map((s, i) => ({ d: DEPTS[i], slots: DEPTS[i].items.map((k, j) => ({ k, stock: s[j] ?? 0, open: s[j] != null, crate: false })), job: null, drop: 0, staff: look() })),
    folk: [], tabs: [...P.tabs], basement: P.basement, bandName: 'The Loose Strings', band: (P.band || []).map(m => ({ ...MEMBERS[m] })), songs: (P.songs || []).map(s => [...s]), rare: null, genres: new Set(), goal: 0, prog: 0, tour: null, toured: false, askAt: 1.2, vipAt: 14, t: 0, build: null };
  if (P.id != 'opening-day') { G.floors[0].slots[0].crate = true; if (G.floors[2]) G.floors[2].slots[1].crate = true; }
  genre(); closeSheet(); closeOver(); show('shop'); vel = 0; gl = null; home0();
  if (typeof VIEWS != 'undefined' && DEPTS[G.floors.length]) G.cash = G.shown = Math.max(G.cash, DEPTS[G.floors.length].cost * 1.2);
  document.body.style.setProperty('--page', V()?.page || P.page);
  $('#phases').innerHTML = PHASES.map(p => `<button data-p="${p.id}" ${p == P ? 'aria-current="true"' : ''}>${p.tab}</button>`).join('');
  $('#about').innerHTML = `<h2>${P.title}</h2><p>${P.when}. ${P.text}</p><h3>Things to try</h3><ul>${P.tryit.map(t => `<li>${t}</li>`).join('')}</ul>`;
  hud(); goal(); tabs(); keys(); away(); { const f = fit(cv); VW = f.w; VH = f.h; home0(); }
  if (P.away) { const [t, n, c] = P.away; sheet(`<div class="top"><h2>While you were away</h2></div><div class="ask">${img('coin', 72)}<div class="say">${t} passed. ${n} instruments found new homes.<div class="pay">+${money(c)}</div></div></div><p>One delivery is waiting at the door. The cat signed for it.</p><button class="btn wide" data-x>Open the shop</button>`, null, () => earn(c, 0)); }
}
$('#phases').onclick = e => { const b = e.target.closest('[data-p]'); if (b) go(b.dataset.p); };
function go(id) { history.replaceState(null, '', '#' + id); load(id); }
addEventListener('hashchange', () => load(location.hash.slice(1)));

function earn(c, f, x, y) {
  const was = lvl(G.fame); G.cash += c; G.fame += f; hud();
  if (c) pop((c > 0 ? '+' : '-') + money(Math.abs(c)), x, y); if (f) setTimeout(() => pop('+' + f + ' fame', x, (y ?? 120) + 26, 'f'), 160);
  if (lvl(G.fame) > was) { sfx.fan(); toast(`Fame level ${lvl(G.fame)}! Stock now sells 5% faster.`); }
}
function pop(t, x, y, c = '') { const b = document.createElement('b'); b.className = c; b.textContent = t; const w = $('#game').clientWidth; b.style.left = Math.min(w - 60, Math.max(60, x ?? w / 2)) + 'px'; b.style.top = (y ?? 120) + 'px'; $('#fx').append(b); setTimeout(() => b.remove(), 1000); }
let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2800); }
function hud() { const l = lvl(G.fame), a = FAME[l - 1], b = FAME[l] ?? a * 1.3; $('#lv').textContent = 'Fame level ' + l; $('#famebar').style.width = (G.fame - a) / (b - a) * 100 + '%'; }
function goal() {
  const g = P.goals[G.goal], e = $('#goal'); e.classList.remove('done');
  if (!g) { e.innerHTML = P.next ? `${img('star', 28)}<b>${P.title}: done!</b><span>Next stage</span>` : `${img('star', 28)}<b>That is everything in the mockup.</b><span>Start over</span>`; e.classList.add('done'); return; }
  const d = G.prog >= g[2]; e.innerHTML = `${img('star', 28)}<b>${g[0]}</b><span>${d ? 'Claim ' + money(g[3]) : g[2] > 1 ? G.prog + ' of ' + g[2] : money(g[3])}</span>`; e.classList.toggle('done', d);
}
$('#goal').onclick = () => {
  const g = P.goals[G.goal]; if (!g) return go(P.next || 'opening-day');
  if (G.prog < g[2]) { hint(g[1]); return; }
  sfx.good(); G.goal++; G.prog = P.goals[G.goal]?.[1] == 'tour' && G.toured ? 1 : 0; const y = $('#goal').offsetTop - 40; earn(g[3], g[4], null, y); goal();
};
function hint(ev) {
  const h = { help: 'Tap a customer with a speech bubble.', order: 'Tap the shop floor to see what you can order.', shelve: 'Tap a crate when it lands on a shelf.', unlock: 'Tap the shop floor, then unlock a new instrument.', build: 'Scroll up to the roof and tap the building site.', tune: 'Look for a customer holding a guitar.', meet: 'Tap the basement.', song: 'Open the Band tab, then Write a song.', show: 'Open the Band tab, then Play a show.', swap: 'Open the Band tab and tap Swap on a member.', dig: 'Open the Book tab, then Flea market.', send: 'Open the Band tab, then Go on tour.', tour: 'They are on the road. The bus parks outside when they are back.', audition: 'Open the Band tab, then Audition.' }; toast(h[ev]);
  if (ev == 'build') glide(-(G.floors.length + 1) * FH - 40); if (ev == 'meet') glide(1e4);
}
function did(ev) { const g = P.goals[G.goal]; if (g && g[1] == ev && G.prog < g[2]) { G.prog++; if (G.prog >= g[2]) setTimeout(sfx.tap, 300); goal(); } }

// ---------- sheets, tabs ----------
let back; function sheet(html, bind, end) { $('#toast').classList.remove('on'); back ??= document.activeElement; const s = $('#sheet'); s.innerHTML = html; s.hidden = $('#shade').hidden = false; s.style.animation = 'none'; s.offsetWidth; s.style.animation = ''; sheetEnd = end; s.querySelectorAll('[data-x]').forEach(b => b.onclick = closeSheet); bind?.(s); s.scrollTop = 0; s.querySelector('button,input')?.focus({ preventScroll: true }); }
function closeSheet() { if ($('#sheet').hidden) return; $('#sheet').hidden = $('#shade').hidden = true; const f = sheetEnd; sheetEnd = null; f?.(); back?.focus?.({ preventScroll: true }); back = null; }
$('#shade').onclick = closeSheet; addEventListener('keydown', e => { if (e.key == 'Escape') closeSheet(); });
const X = '<button class="x" data-x aria-label="Close">x</button>';
const NAMES = { shop: ['Shop', 'crate'], band: ['Band', 'note'], book: ['Book', 'star'] };
function tabs() { $('#tabs').innerHTML = G.tabs.map(t => `<button data-t="${t}" ${t == tab ? 'aria-current="page"' : ''}>${img(NAMES[t][1], 28)}${NAMES[t][0]}</button>`).join(''); }
$('#tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { sfx.tap(); show(b.dataset.t); } };
function show(t) { tab = t; tabs(); const p = $('#panel'); p.hidden = t == 'shop'; if (t == 'band') bandPanel(); if (t == 'book') bookPanel(); p.scrollTop = 0; }
function keys() { // keyboard route to the canvas
  $('#keys').innerHTML = G.floors.map((f, i) => `<button data-f="${i}">Manage ${f.d.n}</button>`).join('') + `<button data-c>Help a customer</button><button data-u>Unpack deliveries</button>` + (G.basement ? '<button data-b>Open basement</button>' : '') + (DEPTS[G.floors.length] ? '<button data-n>Build next floor</button>' : '');
}
$('#keys').onclick = e => { const d = e.target.dataset; if (d.f) dept(+d.f); if ('c' in d) { const c = G.folk.find(c => c.st == 'ask'); c ? serve(c) : toast('Nobody needs help right now.'); } if ('u' in d) G.floors.forEach(f => f.slots.forEach(s => s.crate && shelve(f, s))); if ('b' in d) basement(); if ('n' in d) buildSheet(); };

// ---------- shop ----------
function dept(i) {
  const f = G.floors[i]; sfx.tap();
  sheet(`<div class="top"><h2>${f.d.n}</h2>${X}</div>` + f.slots.map((s, j) => {
    const it = I(s.k); if (!s.open) { const can = f.slots[j - 1].open; return `<div class="row"><span style="filter:brightness(0);opacity:.3">${img(s.k, 56)}</span><div><h3>${it.n}</h3><small>${can ? it.joke : 'Unlock the ' + I(f.slots[j - 1].k).n.toLowerCase() + ' first'}</small></div><button class="btn gold" data-u="${j}" ${!can || G.cash < it.un ? 'disabled' : ''}>Unlock<small>${money(it.un)}</small></button></div>`; }
    const c = it.buy * it.batch, busy = f.job, mine = busy?.s == s;
    return `<div class="row">${img(s.k, 56)}<div><h3>${it.n}</h3><small>${s.stock} on the shelf, sells for ${money(it.sell)}</small><span class="meter"><i style="width:${Math.min(100, s.stock / it.batch * 100)}%"></i></span></div>${s.crate ? `<button class="btn gold" data-s="${j}">Unpack<small>${it.batch} waiting</small></button>` : `<button class="btn" data-o="${j}" ${busy || G.cash < c ? 'disabled' : ''}>${mine ? 'On its way' : busy ? 'Van is busy' : 'Order ' + it.batch}<small>${mine || busy ? 'One at a time' : money(c) + ', ' + it.real}</small></button>`}</div>`;
  }).join(''), s => s.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.o) { const sl = f.slots[d.o], it = I(sl.k); G.cash -= it.buy * it.batch; f.job = { s: sl, t: 0, T: it.t }; sfx.coin(); did('order'); closeSheet(); toast(`${it.batch} x ${it.n} on the way.`); }
    if (d.u) { const sl = f.slots[d.u]; G.cash -= I(sl.k).un; sl.open = true; sl.stock = 3; sfx.fan(); did('unlock'); dept(i); toast(`New on the shelf: ${I(sl.k).n}. Three free samples included.`); }
    if (d.s) { shelve(f, f.slots[d.s]); dept(i); }
  });
}
function shelve(f, s, x, y) { s.crate = false; s.stock += I(s.k).batch; sfx.thud(); setTimeout(sfx.tap, 90); pop('+' + I(s.k).batch, x, y); did('shelve'); }
function buildSheet() {
  const d = DEPTS[G.floors.length]; if (!d || G.build) return; sfx.tap();
  sheet(`<div class="top"><h2>Build: ${d.n}</h2>${X}</div><div class="picks">${d.items.map(k => `<div class="pick" style="background:${d.wall};box-shadow:none">${img(k, 60)}${I(k).n}</div>`).join('')}</div><p>A new floor means a new crowd and its own delivery van.</p><button class="btn wide" id="bb" ${G.cash < d.cost ? 'disabled' : ''}>Build it<small>${money(d.cost)}${G.cash < d.cost ? ', not enough cash yet' : ''}</small></button>`,
    s => s.querySelector('#bb').onclick = () => { G.cash -= d.cost; G.build = { d, t: 0 }; closeSheet(); sfx.thud(); toNew(); });
}
function serve(c) {
  if (c.st != 'ask') return; c.st = 'served'; sfx.tap();
  const face = `<img class="px" src="${person(c.o).toDataURL()}" width="72" height="104" alt="Customer">`, leave = () => { c.st = 'out'; };
  if (c.kind == 'vip') {
    const v = c.vip; G.floors.forEach(f => { if (v == 'roadie' && f.job) f.job.t = f.job.T; }); if (v == 'critic') G.rush = 12;
    sheet(`<div class="top"><h2>${v == 'roadie' ? 'A roadie!' : 'A critic!'}</h2>${X}</div><div class="ask">${face}<div class="say">${v == 'roadie' ? '"Saw your van stuck in traffic. So I carried it."' : '"Adequate. I shall tell everyone."'}</div></div><p>${v == 'roadie' ? 'All deliveries on the road arrive now.' : 'Customers rush in for a little while.'}</p><button class="btn wide" data-x>Thank them</button>`, null, () => { leave(); earn(0, 5); }); return;
  }
  if (c.kind == 'tune') return tune(c, face, leave);
  const f = G.floors[c.f], open = G.floors.flatMap(f => f.slots.filter(s => s.open && s.stock > 0)), here = f.slots.filter(s => s.open && s.stock > 0), w = here.length ? pick(here) : pick(open);
  if (!w) { sheet(`<div class="ask">${face}<div class="say">"Your shelves are empty. Is this an art gallery?"</div></div><button class="btn wide" data-x>Order something</button>`, null, leave); return; }
  const others = shuffle(open.filter(s => s != w)).slice(0, 2).map(s => s.k); for (const j of ['cat', 'sandwich']) if (others.length < 2) others.push(j);
  const it = I(w.k);
  sheet(`<div class="ask">${face}<div class="say">"${pick(it.clues)}"</div></div><div class="picks">${shuffle([w.k, ...others]).map(k => `<button class="pick" data-k="${k}">${img(k, 72)}${JOKES[k] || I(k).n}<small>${JOKES[k] ? 'Not for sale' : money(I(k).sell)}</small></button>`).join('')}</div><div id="out"></div>`, s => {
    s.querySelectorAll('.pick').forEach(b => b.onclick = () => {
      const k = b.dataset.k, ok = k == w.k; s.querySelectorAll('.pick').forEach(q => { q.disabled = true; if (q != b) q.classList.add('off'); }); b.classList.add(ok ? 'good' : 'bad');
      const pay = ok ? it.sell : 0; if (ok) w.stock--; else s.querySelector(`[data-k="${w.k}"]`).classList.replace('off', 'was');
      ok ? sfx.good() : sfx.meh(); s.querySelector('#out').innerHTML = `<div class="ask" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="pay ${ok ? '' : 'no'}">${ok ? '+' + money(pay) + ' <em>+2 fame</em>' : 'No sale'}</div><span>${ok ? pick(GOODS) : JOKEBAD[k] || pick(BADS)}</span></div><button class="btn" data-x>${ok ? 'Next!' : 'Oh well'}</button></div>`;
      s.querySelector('#out [data-x]').onclick = closeSheet; s.querySelector('#out [data-x]').focus(); sheetEnd = () => { leave(); if (ok) { earn(pay, 2); did('help'); } };
    });
  }, () => { c.st = 'out'; });
}
function tune(c, face, leave) {
  let on = true, x = 0; const t0 = performance.now();
  sheet(`<div class="top"><h2>Tune it up</h2>${X}</div><div class="ask">${face}<div class="say">"It sounds like a bag of geese. Help."</div></div><div class="gauge"><i></i></div><button class="btn wide" id="stop">Stop in the green</button><div id="out"></div>`, s => {
    const n = s.querySelector('.gauge i'); (function f() { if (!on || !n.isConnected) return; x = 50 + 46 * Math.sin((performance.now() - t0) / 620); n.style.left = x + '%'; requestAnimationFrame(f); })();
    s.querySelector('#stop').onclick = e => { on = false; const d = Math.abs(x - 50), ok = d < 7, tip = Math.round(20 + 5 * lvl(G.fame)) * (ok ? 3 : 1); tone(69 + (x - 50) / 12, .6, 'triangle', .15); e.target.remove(); setTimeout(ok ? sfx.good : sfx.meh, 450);
      s.querySelector('#out').innerHTML = `<div class="ask" style="grid-template-columns:minmax(0,1fr) auto"><div><div class="pay">+${money(tip)} tip${ok ? ' <em>+2 fame</em>' : ''}</div>${ok ? '"That is a real note! I am crying."' : '"Fewer geese now. Thank you."'}</div><button class="btn">Done</button></div>`; const b = s.querySelector('#out button'); b.onclick = closeSheet; b.focus(); sheetEnd = () => { leave(); earn(tip, ok ? 2 : 0); did('tune'); }; };
  }, () => { on = false; leave(); });
}

// ---------- the building ----------
const cv = $('#cv'), cx = cv.getContext('2d'), FH = 62, BW = 172; let sc = 2, VW = 180, VH = 300, hits = [];
const vh = () => VH, dpr = () => Math.min(devicePixelRatio || 1, 3);
function fit(c, want = 178) { const r = c.getBoundingClientRect(), w = Math.max(1, Math.round(r.width * dpr())), h = Math.max(1, Math.round(r.height * dpr())); if (c.width != w || c.height != h) { c.width = w; c.height = h; } const s = Math.max(1, Math.floor(w / want)), g = c.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); g.imageSmoothingEnabled = false; return { g, s, w: Math.ceil(w / s), h: Math.ceil(h / s) }; }
const topY = () => -(G.floors.length + 1) * FH - 60, botY = () => G.basement ? 86 : 30;
function clampCam() { const v = V()?.bounds(VW, VH, G); if (V()) { if (v) cam = Math.max(v[0], Math.min(v[1], cam)); return; } const a = topY(), b = botY() - VH; cam = b < a ? b : Math.max(a, Math.min(b, cam)); }
function home0() { cam = V() ? V().start(VW, VH, G) : P.basement == 'noise' ? 84 - VH : 30 - VH; clampCam(); }
function toNew() { if (V()) { const y = V().next(VW, VH, G); if (y != null) { const b = V().bounds(VW, VH, G); gl = Math.max(b[0], Math.min(b[1], y)); } } else glide(-(G.floors.length + 1) * FH - 40); }
let gl = null; function glide(y) { gl = Math.max(topY(), Math.min(Math.max(topY(), botY() - VH), y)); }
function txt(g, t, x, y, size = 7, col = '#fff', al = 'left') { g.font = `400 ${size * 1.3}px "Jersey 10",Impact,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); }
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function bubble(g, x, y, art, col = '#fff') { R(g, x - 10, y - 21, 20, 18, INK); R(g, x - 11, y - 20, 22, 16, INK); R(g, x - 10, y - 20, 20, 16, col); R(g, x - 2, y - 4, 4, 3, INK); R(g, x - 1, y - 4, 2, 2, col); if (S[art]) g.drawImage(S[art], 0, 0, 24, 24, x - 8, y - 20, 16, 16); else txt(g, art, x, y - 11.5, 14, '#d63d3f', 'center'); }
const PXX = [38, 74, 110];
function drawScene(dt) {
  if (V()) {
    const f = fit(cv); sc = f.s; VW = f.w; VH = f.h; hits = []; const v = V();
    if (gl != null) { cam += (gl - cam) * Math.min(1, dt * 7); if (Math.abs(gl - cam) < .6) gl = null; } else if (!drag) { cam += vel * dt; vel *= Math.pow(.02, dt); if (v.spin && !calm.matches) cam -= dt * 9; } clampCam();
    return v.draw({ g: cx, w: VW, h: VH, T: G.t, dt, cam, G, P, R, txt, bubble, player, money, tone, still: calm.matches, hit: (x, y, w, h, fn) => hits.push([x, y, w, h, fn]), act: { dept, shelve, serve, build: buildSheet, basement, welcome, home, glide: x => { sfx.tap(); const b = v.bounds(VW, VH, G); gl = Math.max(b[0], Math.min(b[1], x)); } } });
  }
  const f = fit(cv); sc = f.s; VW = f.w; VH = f.h; hits = []; const g = cx, T = G.t, bx = Math.floor((VW - BW) / 2);
  if (gl != null) { cam += (gl - cam) * Math.min(1, dt * 7); if (Math.abs(gl - cam) < .6) gl = null; } else if (!drag) { cam += vel * dt; vel *= Math.pow(.02, dt); }
  clampCam(); const cy = Math.round(cam), Y = y => y - cy, hit = (x, y, w, h, fn) => hits.push([x, y, w, h, fn]);
  // sky, sun or moon, clouds, skyline
  const night = P.id == 'on-tour', dusk = P.id == 'the-band', gy = Y(0);
  P.sky.forEach((c, i) => R(g, 0, Math.floor(VH * i / 5), VW, Math.ceil(VH / 5) + 1, c));
  for (let i = 1; i < 5; i++) for (let x = i % 2 * 2; x < VW; x += 4) R(g, x, Math.floor(VH * i / 5) - 2, 2, 2, P.sky[i]);
  if (night) for (let i = 0; i < 60; i++) R(g, i * 47 % VW, i * 83 % Math.max(1, Math.floor(VH * .8)), 1, 1, (i * 7 + Math.floor(T * 2)) % 9 ? '#fff' : '#8f86d8');
  const sx = VW - 34, sy = Math.max(20, Y(topY() + 40) * .5); g.fillStyle = night ? '#fff6d8' : dusk ? '#ffe08a' : '#fff0a0'; g.beginPath(); for (let a = -11; a <= 11; a++) { const w = Math.floor(Math.sqrt(121 - a * a)); g.fillRect(sx - w, Math.round(sy + a), w * 2, 1); } if (night) { R(g, sx - 5, sy - 4, 4, 4, '#e6dcb8'); R(g, sx + 3, sy + 3, 3, 3, '#e6dcb8'); }
  for (let i = 0; i < 4; i++) { const x = ((i * 71 + (calm.matches ? 0 : T * (2 + i))) % (VW + 60)) - 40, y = 26 + i * 47 - cam * .06 % 20, c = night ? '#4a3f8c' : dusk ? '#e8a0b0' : '#fff'; R(g, x, y, 34, 7, c); R(g, x + 6, y - 5, 18, 6, c); R(g, x + 12, y - 8, 8, 4, c); R(g, x, y + 5, 34, 2, night ? '#3a3080' : dusk ? '#c878a8' : '#d8f0fb'); }
  const sk = gy * .9 + VH * .06, far = night ? '#2f2870' : dusk ? '#a85a98' : P.id == 'growing-shop' ? '#8fc0d8' : '#8ed4ec', near = night ? '#211c56' : dusk ? '#7d4490' : P.id == 'growing-shop' ? '#6aa6c4' : '#64bfe0';
  for (let i = 0; i < 13; i++) { const h = 46 + i * 37 % 58; R(g, i * 17 - 6, sk - h, 15, h + 200, far); if (night || dusk) for (let k = 0; k < 4; k++) if ((i + k) % 3) R(g, i * 17 - 2, sk - h + 6 + k * 9, 3, 4, '#ffd98a'); }
  for (let i = 0; i < 9; i++) { const h = 20 + i * 53 % 34; R(g, i * 25 - 10, sk - h, 23, h + 200, near); }
  // ground
  R(g, 0, gy, VW, 400, '#8a5a3c'); R(g, 0, gy, VW, 7, '#b9b3cc'); R(g, 0, gy, VW, 1, '#e6e2f2'); for (let x = 0; x < VW; x += 22) R(g, x, gy, 1, 7, '#8d88a5'); R(g, 0, gy + 7, VW, 2, '#5e3a28');
  for (let i = 0; i < 26; i++) R(g, i * 59 % VW, gy + 14 + i * 31 % 90, 5 + i % 3 * 2, 3, i % 2 ? '#a06e4a' : '#734a30');
  if (G.basement) drawBasement(g, bx, gy + 9, T, hit); else { R(g, bx + 12, gy + 24, 9, 3, '#fff1d0'); R(g, bx + 10, gy + 22, 3, 3, '#fff1d0'); R(g, bx + 20, gy + 26, 3, 3, '#fff1d0'); }
  // floors
  const n = G.floors.length;
  G.floors.forEach((fl, i) => {
    const y = gy - (i + 1) * FH; if (y > VH || y + FH < 0) return; const d = fl.d;
    R(g, bx - 1, y, BW + 2, FH, INK); R(g, bx + 1, y + 1, BW - 2, FH - 6, d.wall); for (let x = 6; x < BW - 2; x += 12) R(g, bx + x, y + 1, 5, FH - 6, d.wall2); R(g, bx + 1, y + FH - 17, BW - 2, 12, d.trim); R(g, bx + 1, y + FH - 18, BW - 2, 1, '#fff8'); R(g, bx, y + FH - 5, BW, 4, '#f4ead8'); R(g, bx, y + FH - 2, BW, 1, '#c9b89a');
    R(g, bx + 5, y + 21, 17, 36, INK); R(g, bx + 6, y + 22, 15, 35, i ? '#7a4022' : '#7fd8f0'); R(g, bx + 8, y + 25, 11, 13, i ? '#9a5a32' : '#d8f6ff'); R(g, bx + 17, y + 41, 2, 3, GOLD);
    const nw = d.n.length * 4.7 + 9; R(g, bx + 4, y + 3, nw, 13, INK); R(g, bx + 5, y + 4, nw - 2, 11, d.trim); txt(g, d.n, bx + 4 + nw / 2, y + 9.6, 8.5, '#fff', 'center');
    R(g, bx + 92, y + 1, 1, 5, INK); R(g, bx + 88, y + 5, 9, 4, '#fff6d8'); R(g, bx + 86, y + 8, 13, 1, INK);
    hit(bx, y, BW, FH, () => dept(i));
    fl.slots.forEach((s, j) => {
      const x = bx + PXX[j], b = I(s.k).batch; R(g, x - 13, y + 46, 27, 11, INK); R(g, x - 12, y + 47, 25, 10, '#fff1d0'); R(g, x - 12, y + 47, 25, 2, '#fff'); R(g, x - 9, y + 51, 19, 3, '#cbb894');
      if (s.open) R(g, x - 9, y + 51, Math.round(19 * Math.min(1, s.stock / b)), 3, s.stock < b * .25 ? '#e8344e' : '#1f9d63');
      if (s.open && s.stock > 0) g.drawImage(S[s.k], x - 12, y + 23); else { g.globalAlpha = s.open ? .28 : .16; g.drawImage(S[s.k], x - 12, y + 23); g.globalAlpha = 1; if (!s.open) { R(g, x - 4, y + 34, 9, 7, INK); R(g, x - 2, y + 31, 5, 3, INK); R(g, x - 1, y + 32, 3, 2, d.wall); R(g, x, y + 36, 1, 3, GOLD); } }
      const jb = fl.job?.s == s; if (jb) { R(g, x - 12, y + 19, 25, 5, INK); R(g, x - 11, y + 20, 23, 3, '#fff'); R(g, x - 11, y + 20, Math.round(23 * fl.job.t / fl.job.T), 3, '#3aa7f0'); }
      if (s.crate) { s.fall = Math.min(1, (s.fall ?? 0) + dt * 3); const bob = s.fall < 1 ? -(1 - s.fall) * 26 : calm.matches ? 0 : -Math.abs(Math.sin(T * 4)) * 3; g.drawImage(S.crate, x - 12, Math.round(y + 24 + bob)); hit(x - 15, y + 17, 31, 40, (px, py) => { shelve(fl, s, px, py); s.fall = 0; }); }
      else if (s.open && !s.stock && !jb && !fl.job) bubble(g, x, y + 27, '!', '#ffe08a');
    });
    const kx = bx + 150; g.drawImage(person({ ...fl.staff, apron: d.trim }, 0), kx - 8, y + 26 + (calm.matches ? 0 : Math.floor(T * 1.5 + i) % 2)); R(g, kx - 16, y + 43, 34, 14, INK); R(g, kx - 15, y + 44, 32, 13, '#b8743a'); R(g, kx - 15, y + 44, 32, 2, '#f2b872'); R(g, kx - 12, y + 37, 9, 7, INK); R(g, kx - 11, y + 38, 7, 5, '#8d88a5'); R(g, kx - 10, y + 39, 4, 2, '#7ff0c0');
    if (!i) g.drawImage(S.cat, 0, 0, 24, 24, kx + 3, y + 29, 16, 16);
  });
  // people
  for (const c of G.folk) { const y = gy - c.f * FH - 5; if (y < -40 || y > VH + 60) continue; const mv = c.st == 'in' || c.st == 'out', fr = mv ? 1 + Math.floor(T * 7 + c.id) % 2 : 0, x = bx + Math.round(c.x); g.save(); g.translate(x, y - 25); if (c.dir < 0) g.scale(-1, 1); g.drawImage(person(c.o, fr), -9, 0); g.restore();
    if (c.kind == 'tune') g.drawImage(S.acoustic, 0, 0, 24, 24, x + 1, y - 19, 18, 18); if (c.bought) g.drawImage(S[c.bought], 0, 0, 24, 24, x - 7, y - 40, 14, 14);
    if (c.st == 'ask') { const b = calm.matches ? 0 : Math.round(Math.sin(T * 5) * 1.4); bubble(g, x, y - 24 + b, c.kind == 'vip' ? 'star' : c.kind == 'tune' ? 'note' : '?', c.kind == 'tune' ? '#a06bf0' : '#fff'); hit(x - 15, y - 50, 30, 50, () => serve(c)); } }
  if (home()) { const x = bx + 22; g.drawImage(S.bus, 0, 0, 24, 24, x, gy - 38, 48, 48); bubble(g, x + 24, gy - 34 + (calm.matches ? 0 : Math.round(Math.sin(T * 5) * 1.4)), 'star', '#ffe08a'); hit(x, gy - 56, 48, 64, welcome); }
  // roof: next floor, sign
  const ry = gy - n * FH, nx = DEPTS[n];
  R(g, bx - 4, ry - 5, BW + 8, 6, INK); R(g, bx - 3, ry - 4, BW + 6, 4, '#d63d3f'); R(g, bx - 3, ry - 4, BW + 6, 1, '#ff8a78');
  if (G.build) { const h = Math.round(FH * Math.min(1, G.build.t)); R(g, bx, ry - h, BW, h, INK); R(g, bx + 1, ry - h + 1, BW - 2, Math.max(0, h - 6), G.build.d.wall); for (let i = 0; i < 6; i++) R(g, bx + rnd(0, BW), ry - h + rnd(-6, 6), 4, 4, '#fff'); }
  else if (nx) { const dy = ry - 46; for (const x of [bx + 8, bx + 58, bx + 112, bx + 162]) R(g, x, dy + 4, 2, 37, '#a8622c'); R(g, bx + 4, dy + 8, BW - 8, 2, GOLD2); R(g, bx + 4, dy + 26, BW - 8, 2, GOLD2); const ok = G.cash >= nx.cost; R(g, bx + 30, dy + 3, BW - 60, 29, INK); R(g, bx + 31, dy + 4, BW - 62, 27, ok ? '#1f9d63' : '#5f5578'); R(g, bx + 31, dy + 28, BW - 62, 3, '#0003'); txt(g, 'Build ' + nx.n, VW / 2, dy + 12, 9.5, '#fff', 'center'); txt(g, money(nx.cost), VW / 2, dy + 22, 8.5, '#ffe08a', 'center'); hit(bx, dy, BW, 44, buildSheet); }
  const by = ry - (nx || G.build ? 78 : 34) - (G.build ? Math.round(FH * Math.min(1, G.build.t)) - 46 : 0); R(g, bx + 40, by + 20, 3, nx ? 14 : 10, INK); R(g, bx + BW - 43, by + 20, 3, nx ? 14 : 10, INK); R(g, bx + 22, by - 3, BW - 44, 24, INK); R(g, bx + 24, by - 1, BW - 48, 20, night ? '#4a2a9a' : '#d63d3f'); for (let i = 0; i < 16; i++) { const l = calm.matches || (i + Math.floor(T * 3)) % 2 ? '#fff0a8' : GOLD2; R(g, bx + 26 + i * 8, by, 2, 2, l); R(g, bx + 26 + i * 8, by + 16, 2, 2, l); } txt(g, 'Music Shop', VW / 2, by + 9.5, 14, '#fff', 'center');
  // lamp post
  R(g, 1, gy - 34, 2, 34, INK); R(g, 0, gy - 38, 5, 5, night || dusk ? '#fff0a8' : '#fff');
}
function drawBasement(g, bx, y, T, hit) {
  const open = G.basement == 'open'; R(g, bx, y, BW, 62, INK); R(g, bx + 1, y + 1, BW - 2, 60, open ? '#8a4a5e' : '#2a2038'); if (open) for (let r = 0; r < 8; r++) for (let x = 0; x < 12 - r % 2; x++) R(g, bx + 3 + x * 14 + r % 2 * 7, y + 3 + r * 6, 12, 1, '#a05c70');
  R(g, bx + 1, y + 54, BW - 2, 7, open ? '#5b3040' : '#1c152a');
  if (open) { R(g, bx + 18, y + 54, BW - 36, 4, '#d63d3f'); R(g, bx + 18, y + 57, BW - 36, 1, GOLD); for (let i = 0; i < 20; i++) R(g, bx + 5 + i * 8.5, y + 5 + Math.round(3 * Math.sin(i * .8)), 2, 2, ['#ffe08a', '#ff8fb8', '#7ff0e0'][(i + Math.floor(T * 2)) % 3]); if (G.tour) { R(g, bx + 52, y + 26, 68, 18, INK); R(g, bx + 53, y + 27, 66, 16, '#fff1d0'); txt(g, 'Gone touring', bx + 86, y + 35.5, 8.5, INK, 'center'); } else G.band.forEach((m, i) => player(g, m.o, m.inst, bx + BW / 2 + (i - (G.band.length - 1) / 2) * 34, y + 57, calm.matches ? 0 : T + i * .3)); txt(g, 'Rehearsal room', bx + 6, y + 17, 7.5, '#ffd9e4'); }
  else { for (const [x, d] of [[60, 0], [108, 1]]) { const b = Math.floor(T * 5 + d) % 2; R(g, bx + x, y + 28 + b, 10, 10, '#4a3a62'); R(g, bx + x - 2, y + 38 + b, 14, 16, '#4a3a62'); R(g, bx + x + 2, y + 32 + b, 2, 2, '#ffe08a'); R(g, bx + x + 7, y + 32 + b, 2, 2, '#ffe08a'); } for (let i = 0; i < 3; i++) { const q = calm.matches ? i / 3 : (T * .5 + i / 3) % 1; g.globalAlpha = 1 - q; g.drawImage(S.note, 0, 0, 24, 24, Math.round(bx + 66 + i * 20), Math.round(y + 24 - q * 26), 14, 14); } g.globalAlpha = 1; bubble(g, bx + BW / 2, y + 24, '?'); }
  hit(bx, y, BW, 62, basement);
}
function tick(dt) {
  G.t += dt; G.shown += (G.cash - G.shown) * Math.min(1, dt * 9); if (Math.abs(G.cash - G.shown) < 1) G.shown = G.cash; const c = money(G.shown); if ($('#cashn').textContent != c) $('#cashn').textContent = c;
  if (G.build && (G.build.t += dt * .7) >= 1.1) { const d = G.build.d; G.floors.push({ d, slots: d.items.map((k, j) => ({ k, stock: j ? 0 : 8, open: !j, crate: false })), job: null, staff: look() }); G.build = null; sfx.fan(); toast(`${d.n} is open for business!`); did('build'); keys(); }
  for (const f of G.floors) if (f.job && (f.job.t += dt) >= f.job.T) { f.job.s.crate = true; f.job.s.fall = 0; f.job = null; sfx.thud(); if (!$('#sheet').hidden && $('#sheet h2')?.textContent == f.d.n) dept(G.floors.indexOf(f)); }
  tourTick(dt);
  if (!$('#sheet').hidden || !$('#over').hidden) return;
  G.rush = Math.max(0, (G.rush || 0) - dt); G.askAt -= dt; G.vipAt -= dt;
  const add = (kind, f, extra) => G.folk.push({ id: Math.random() * 9, o: look(), f, x: 13, dir: 1, st: 'in', kind, to: rnd(44, 126), t: 0, ...extra }), n = G.floors.length;
  if (G.askAt <= 0) { G.askAt = rnd(3.5, 6); if (G.folk.filter(c => c.st == 'ask' || (c.kind != 'shop' && c.st == 'in')).length < Math.min(3, 1 + n)) { const wantTune = P.goals[G.goal]?.[1] == 'tune' && !G.folk.some(c => c.kind == 'tune'); add(wantTune || (P.id != 'opening-day' && Math.random() < .2) ? 'tune' : 'help', Math.floor(Math.random() * n)); } }
  if (G.vipAt <= 0 && P.id != 'opening-day') { G.vipAt = 40; add('vip', 0, { vip: pick(['roadie', 'critic']) }); }
  if (G.folk.length < n * 2 + (G.rush ? 4 : 0) && Math.random() < dt * (G.rush ? 2 : .5)) add('shop', Math.floor(Math.random() * n));
  for (const c of G.folk) {
    if (c.st == 'in') { c.dir = 1; c.x += dt * 26; if (c.x >= c.to) { c.st = c.kind == 'shop' ? 'look' : 'ask'; c.t = 0; } }
    else if (c.st == 'ask') { if ((c.t += dt) > 40) c.st = 'out'; }
    else if (c.st == 'look') { if ((c.t += dt) > 1.6) { const s = shuffle(G.floors[c.f].slots.filter(s => s.open && s.stock > 0))[0]; c.st = 'out'; if (s) { s.stock--; c.bought = s.k; G.cash += I(s.k).sell; G.fame += 1; hud(); if (tab == 'shop') { const r = sc / dpr(), [ax, ay] = V() ? V().at(c, VW, VH, cam) : [(VW - BW) / 2 + c.x, -c.f * FH - 40 - cam]; if (ax > -10 && ax < VW + 10) pop('+' + money(I(s.k).sell), ax * r, $('#scene').offsetTop + ay * r); sfx.coin(); } } } }
    else if (c.st == 'out') { c.dir = -1; c.x -= dt * 30; }
  }
  G.folk = G.folk.filter(c => c.x > 11);
}
let drag = null; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drag = { y: V()?.axis == 'x' ? e.clientX : e.clientY, cam, moved: 0, t: e.timeStamp, ly: V()?.axis == 'x' ? e.clientX : e.clientY }; vel = 0; gl = null; };
cv.onpointermove = e => { if (!drag) return; const at = V()?.axis == 'x' ? e.clientX : e.clientY, k = dpr() / sc, d = at - drag.y; drag.moved = Math.max(drag.moved, Math.abs(d)); if (drag.moved > 8) { cam = drag.cam - d * k; vel = -(at - drag.ly) * k / Math.max(.008, (e.timeStamp - drag.t) / 1000); if (V()?.spin && Math.abs(at - drag.ly) > 5) tone(50 + Math.random() * 30, .04, 'sawtooth', .025); drag.ly = at; drag.t = e.timeStamp; } };
cv.onpointerup = e => { const d = drag; drag = null; if (!d || d.moved > 8) return; const r = cv.getBoundingClientRect(), k = dpr() / sc, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, h = hits.findLast(h => x >= h[0] && y >= h[1] && x < h[0] + h[2] && y < h[1] + h[3]); h?.[4](e.clientX - r.left, e.clientY - r.top + $('#scene').offsetTop); };
cv.onpointercancel = () => drag = null; cv.addEventListener('wheel', e => { e.preventDefault(); gl = null; cam += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * dpr() / sc; }, { passive: false });

// ---------- the band ----------
function genre() { const have = new Set(G.band.map(m => m.inst)), g = GENRES.find(g => g[1].every(k => have.has(k))); if (g) G.genres.add(g[0]); return g; }
function basement() {
  if (G.basement == 'open') { sfx.tap(); return show('band'); }
  sfx.good(); const duo = ['dot', 'moe'].map(k => MEMBERS[k]);
  sheet(`<h2>Caught jamming!</h2><div class="picks" style="grid-template-columns:1fr 1fr">${duo.map(m => `<div class="pick" style="box-shadow:none;cursor:auto"><img class="px" src="${faceUrl(m.o, m.inst)}" width="90" height="96" alt="">${m.n}<small>${I(m.inst).n}</small></div>`).join('')}</div><p>Two regulars have been hiding down here since closing time. They are not bad. They are not good. They need a name.</p><div class="name"><input id="bn" maxlength="24" aria-label="Band name" value="${pick(BANDS)}"><button class="btn alt" id="dice">Shuffle</button></div><button class="btn wide" id="ok">Start the band</button>`, s => {
    const i = s.querySelector('#bn'); s.querySelector('#dice').onclick = () => { sfx.tap(); i.value = pick(BANDS.filter(b => b != i.value)); };
    s.querySelector('#ok').onclick = () => { G.bandName = i.value.trim() || BANDS[0]; G.basement = 'open'; G.band = duo.map(m => ({ ...m })); genre(); G.tabs = ['shop', 'band']; closeSheet(); tabs(); sfx.fan(); did('meet'); toast(`${G.bandName} now live in your basement.`); };
  });
}
const pips = (n, v) => `<div class="pips"><span>${n}</span>${[1, 2, 3, 4, 5].map(i => `<u class="${i <= v ? 'on' : ''}"></u>`).join('')}</div>`;
const stars = (n, px = 20) => `<span class="stars" role="img" aria-label="${n} of 5 stars">${[1, 2, 3, 4, 5].map(i => `<img class="px ${i > n ? 'no' : ''}" src="${url('star')}" width="${px}" height="${px}" alt="">`).join('')}</span>`;
function bandPanel() {
  const gn = genre(), p = $('#panel'), has = G.songs.length, tour = P.id == 'on-tour';
  p.innerHTML = `<canvas id="room" role="img" aria-label="The band rehearsing"></canvas><div><div class="split"><h2>${esc(G.bandName)}</h2><span class="tag">${gn ? gn[0] : 'Unclassifiable'}</span></div>
  ${G.tour ? `<button class="btn wide ${home() ? 'gold' : 'alt'}" data-a="tour">${home() ? 'Welcome them home' : 'Read their postcards'}<small id="${home() ? '' : 'tleft'}">${home() ? 'The bus is outside' : 'Home in ' + left()}</small></button>` : ''}
  <div class="two"><button class="btn gold" data-a="song">Write a song<small>${G.tour ? 'To learn on the bus' : 'Takes 8 min'}</small></button><button class="btn hot" data-a="show" ${has && !G.tour ? '' : 'disabled'}>Play a show<small>${G.tour ? 'Band is on tour' : has ? 'Pick a venue' : 'Needs a song first'}</small></button>${tour ? `${G.tour ? '' : '<button class="btn" data-a="tour">Go on tour<small>From 30 min</small></button>'}<button class="btn alt" data-a="audition" ${G.tour ? 'style="grid-column:1/-1"' : ''}>Audition<small>Find a new member</small></button>` : ''}</div>
  <h3>Members</h3>${G.band.map((m, i) => `<div class="row"><img class="px" src="${faceUrl(m.o, m.inst)}" width="75" height="80" alt=""><div><h3>${m.n}</h3>${pips('Skill', m.skill)}${pips('Charm', m.charm)}<small>${m.trait}</small></div><button class="btn alt" data-w="${i}" ${G.tour ? 'disabled' : ''} style="min-width:76px" aria-label="Swap ${m.n}'s instrument">Swap</button></div>`).join('')}
  <h3>Setlist</h3>${has ? G.songs.map(s => `<div class="split"><b>${s[0]}</b>${stars(s[1])}</div>`).join('') : '<p>No songs yet. The band has been humming the fridge.</p>'}</div>`;
}
$('#panel').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; sfx.tap(); const a = b.dataset.a; if (a == 'song') songGame(); if (a == 'show') venues(); if (a == 'tour') tourSheet(); if (a == 'audition') auditionGame(); if (a == 'dig') digGame(); if (b.dataset.w) swap(+b.dataset.w); };
function swap(i) {
  const m = G.band[i], opts = [...(G.rare ? [{ k: G.rare.k, rare: G.rare }] : []), ...G.floors.flatMap(f => f.slots.filter(s => s.open && s.stock > 0 && s.k != m.inst))];
  sheet(`<div class="top"><h2>${m.n} plays the ${I2(m.inst).toLowerCase()}</h2>${X}</div><p>Give them something from the shop. You could also just sell it.</p>${opts.map((o, j) => { const t = G.band.map((b, q) => q == i ? o.k : b.inst), g = GENRES.find(g => g[1].every(k => t.includes(k))); return `<div class="row">${img(o.k, 52)}<div><h3>${o.rare ? o.rare.n : I(o.k).n}</h3><small>${o.rare ? o.rare.tag + ', worth ' + money(o.rare.worth) : 'Worth ' + money(I(o.k).sell)}${g && !G.genres.has(g[0]) ? '. Something new could happen...' : ''}</small></div><button class="btn" data-j="${j}">Give</button></div>`; }).join('')}`, s => s.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
    const o = opts[b.dataset.j], known = new Set(G.genres); if (o.rare) { G.rare = null; m.skill = 5; } else o.stock--; m.inst = o.k; const g = genre(); sheetEnd = null; closeSheet(); bandPanel(); did('swap');
    if (g && !known.has(g[0])) { sfx.fan(); sheet(`<h2>New genre: ${g[0]}</h2><div class="picks">${g[1].map(k => `<div class="pick" style="background:#ffe08a;box-shadow:none">${img(k, 64)}${I2(k)}</div>`).join('')}</div><p>${g[2]} Shows now pay 15% more with this lineup.</p><button class="btn wide" data-x>Embrace it</button>`); } else { sfx.good(); toast(`${m.n} hugs the ${I2(o.k).toLowerCase()}.`); }
  }));
}
const I2 = k => k == 'banjo' ? 'Banjo' : I(k).n;
function venues() {
  const l = lvl(G.fame); sheet(`<div class="top"><h2>Play a show</h2>${X}</div>${VENUES.filter((v, i) => v.lv <= l + 2 && (P.id != 'on-tour' || i > 1)).map(v => { const no = v.lv > l; return `<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>${v.n}</h3><small>${no ? `Opens at fame level ${v.lv}` : `${v.dur}. Pays about ${money(v.cash)} and ${v.fame} fame`}</small></div><button class="btn hot" data-v="${VENUES.indexOf(v)}" ${no || G.cash < v.cost ? 'disabled' : ''}>${no ? 'Locked' : 'Play'}<small>${v.cost ? money(v.cost) : 'Free'}</small></button></div>`; }).join('')}`, s => s.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = VENUES[b.dataset.v]; G.cash -= v.cost; back = null; sheetEnd = null; closeSheet(); showGame(v); }));
}

// ---------- full-screen moments ----------
function over(title, sub, mid, foot, skip) { const o = $('#over'); o.hidden = false; o.innerHTML = `<header><div><h2>${title}</h2><small>${sub}</small></div>${skip ? `<button class="skip">${skip}</button>` : ''}</header><div class="mid">${mid}</div><footer>${foot}</footer>`; return o; }
function closeOver() { overLoop = null; $('#over').hidden = true; $('#over').innerHTML = ''; if (tab != 'shop') show(tab); }
function result(html, label, fn) { overLoop = null; const r = document.createElement('div'); r.className = 'result'; r.innerHTML = html + `<button class="btn gold">${label}</button>`; $('#over .mid').append(r); $('#over footer').style.visibility = 'hidden'; $('#over .skip')?.remove(); const b = r.querySelector('.btn'); b.focus(); b.onclick = () => { closeOver(); fn?.(); }; }

const LANE = ['#ff7a6a', '#ffc53d', '#4fd8c0'];
function songGame() {
  const name = pick(SONGS.filter(s => !G.songs.some(q => q[0] == s))) || 'Untitled Number Nine', bt = 60 / 104, lead = 3;
  const tune = [[0, 0, 60], [1, 1, 64], [2, 2, 67], [3, 1, 64], [4, 0, 62], [5, 1, 65], [6, 2, 69], [6.5, 2, 69], [7, 1, 65], [8, 0, 64], [9, 2, 67], [10, 1, 72], [11, 2, 71], [12, 0, 69], [12.5, 1, 67], [13, 2, 65], [14, 1, 64], [15, 0, 62], [16, 0, 60], [17, 1, 64], [18, 2, 67], [18.5, 1, 69], [19, 2, 72], [20, 0, 72]].map(([b, l, m]) => ({ t: lead + b * bt, l, m, s: 0 }));
  let hit = 0, combo = 0, msg = '', mt = 0, t = 0, beat = -1; const flash = [0, 0, 0], end = t => { $('#over .pads').onpointerdown = null; done(Math.max(2, 1 + Math.round(4 * hit / tune.length))); };
  const done = n => { sfx.fan(); result(`<h2>${name}</h2>${stars(n, 40)}<p>${n >= 5 ? 'A masterpiece. Nobody will understand it for years.' : n >= 4 ? 'Catchy. Someone will hate you for it by Friday.' : 'It has a beginning, a middle and a point where it stops.'}</p><p>Writing time saved: ${n >= 4 ? '6' : '3'} of 8 minutes</p>`, 'Add to the setlist', () => { G.songs.push([name, n]); did('song'); show('band'); earn(0, 10); }); };
  const o = over('Write a song', 'Tap a pad when its note reaches the line', '<canvas></canvas>', `<div class="pads">${LANE.map((c, i) => `<button class="pad" data-l="${i}" style="background:${c}" aria-label="Lane ${i + 1}">${i + 1}</button>`).join('')}</div>`, 'Let the band do it');
  o.querySelector('.skip').onclick = () => done(2 + Math.floor(Math.random() * 2));
  const strike = l => { flash[l] = 1; const n = tune.find(n => !n.s && n.l == l && Math.abs(n.t - t) < .22); if (n) { const e = Math.abs(n.t - t); n.s = 1; hit++; combo++; msg = e < .09 ? 'Perfect!' : 'Nice'; mt = .5; tone(n.m + 12, .28, 'square', .07); tone(n.m, .3, 'triangle', .14); } else { tone(41, .07, 'sawtooth', .04); combo = 0; } };
  const pads = o.querySelector('.pads'); pads.onpointerdown = e => { const b = e.target.closest('.pad'); if (b) { e.preventDefault(); strike(+b.dataset.l); } }; pads.onclick = e => { if (!e.detail) { const b = e.target.closest('.pad'); if (b) strike(+b.dataset.l); } }; pads.onkeydown = e => { if ('123'.includes(e.key)) strike(e.key - 1); }; pads.querySelector('button').focus({ preventScroll: true });
  const c = o.querySelector('canvas'); overLoop = dt => {
    t += dt; const { g, w, h } = fit(c), y0 = h - 22, sp = 62, lw = Math.floor((w - 20) / 3), b = Math.floor((t - lead) / bt); if (b != beat) { beat = b; if (t > lead - 4 * bt) tone(b % 2 ? 45 : 33, .08, 'triangle', .16); }
    R(g, 0, 0, w, h, '#241a44'); for (let i = 0; i < 3; i++) { const x = 10 + i * lw; R(g, x + 1, 0, lw - 2, h, i % 2 ? '#33275e' : '#2d2254'); if (flash[i] > 0) { g.globalAlpha = flash[i] * .35; R(g, x + 1, 0, lw - 2, h, LANE[i]); g.globalAlpha = 1; flash[i] -= dt * 4; } R(g, x + 3, y0 - 9, lw - 6, 18, INK); R(g, x + 5, y0 - 7, lw - 10, 14, '#4a3c80'); }
    for (let k = 0; k < 14; k++) { const y = y0 - ((k * bt + lead - t % (bt * 14)) % (14 * bt)) * sp; R(g, 10, y, w - 20, 1, '#ffffff18'); } R(g, 10, y0, w - 20, 1, '#fff');
    for (const n of tune) { if (!n.s && t - n.t > .24) { n.s = 2; combo = 0; } if (n.s) continue; const x = 10 + n.l * lw + lw / 2, y = y0 - (n.t - t) * sp; if (y < -12) continue; R(g, x - 15, y - 7, 30, 14, INK); R(g, x - 14, y - 6, 28, 12, LANE[n.l]); R(g, x - 14, y - 6, 28, 3, '#ffffff88'); g.drawImage(S.note, 0, 0, 24, 24, Math.round(x - 7), Math.round(y - 7), 14, 14); }
    G.band.forEach((m, i) => player(g, m.o, m.inst, w / 2 + (i - (G.band.length - 1) / 2) * 34, 34, calm.matches ? 0 : t, combo > 5 && !calm.matches ? Math.abs(Math.sin(t * 8)) * 3 : 0));
    if (t < lead - .4) txt(g, 'Ready...', w / 2, h / 2, 18, '#fff', 'center'); if ((mt -= dt) > 0) txt(g, msg, w / 2, h / 2, 16, '#ffe08a', 'center'); if (combo > 3) txt(g, combo + ' in a row', w / 2, 46, 9, '#7ff0e0', 'center');
    if (t > lead + 21.5 * bt) end();
  };
}
function stage(g, w, h, t, bg, hype) {
  const [wall, wall2, fl] = [['#ffb59c', '#ffa588', '#c26a24'], ['#8a5a3c', '#7a4e34', '#c98a52'], ['#4aa86a', '#3f965e', '#8a6a3c'], ['#5b2a4a', '#4e2340', '#7a4a2a'], ['#d99a5b', '#cc8c4e', '#e8b878'], ['#7a1f3a', '#6a1830', '#a8622c']][bg], sy = Math.round(h * .56);
  R(g, 0, 0, w, h, wall); for (let x = 0; x < w; x += 16) R(g, x, 0, 8, h, wall2); R(g, 0, 0, w, 10, INK); for (let i = 0; i < 6; i++) { const x = 15 + i * (w - 30) / 5, a = calm.matches ? 0 : Math.sin(t * 2 + i) * 18; g.globalAlpha = .16 + hype * .18; g.fillStyle = ['#ffe08a', '#ff8fb8', '#7ff0e0'][i % 3]; g.beginPath(); g.moveTo(x, 10); g.lineTo(x - 26 + a, sy); g.lineTo(x + 26 + a, sy); g.fill(); g.globalAlpha = 1; R(g, x - 4, 6, 9, 7, '#6a6480'); R(g, x - 3, 12, 7, 2, ['#ffe08a', '#ff8fb8', '#7ff0e0'][i % 3]); }
  R(g, 0, sy - 2, w, 14, INK); R(g, 0, sy - 1, w, 12, fl); R(g, 0, sy - 1, w, 2, '#ffffff55'); for (let x = 0; x < w; x += 20) R(g, x, sy + 1, 1, 10, '#0002'); R(g, 0, sy + 12, w, h, '#241a44');
  for (const x of [2, w - 24]) { R(g, x, sy - 36, 22, 36, INK); R(g, x + 4, sy - 33, 14, 12, '#5f5578'); R(g, x + 7, sy - 30, 8, 6, '#2b2140'); R(g, x + 3, sy - 19, 16, 16, '#5f5578'); R(g, x + 6, sy - 16, 10, 10, '#2b2140'); }
  const n = G.band.length, gap = Math.min(38, (w - 70) / Math.max(1, n - .4)); G.band.forEach((m, i) => player(g, m.o, m.inst, w / 2 + (i - (n - 1) / 2) * gap, sy + 6, calm.matches ? 0 : t * 1.5 + i * .4, calm.matches ? 0 : Math.abs(Math.sin(t * 6 + i)) * hype * 7));
}
function showGame(v) {
  let t = 0, taps = 0, hype = .15; const T = 9, crowd = [...Array(34)].map((_, i) => ({ o: look(), x: rnd(0, 1), r: i % 3, p: rnd(0, 6) })), fly = [], o = over(esc(G.bandName), 'Live at ' + v.n, '<canvas></canvas>', '<b>Tap the crowd to cheer</b><span class="meter" style="height:16px;background:#241a44"><i id="hy" style="background:#ffc53d"></i></span>', 'Skip to the end');
  const c = o.querySelector('canvas'), cheer = e => { taps++; hype = Math.min(1, hype + .07); tone(pick([72, 74, 76, 79, 81]), .08, 'square', .04); const r = c.getBoundingClientRect(); fly.push({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, t: 0, a: pick(['star', 'note', 'boot', 'note']) }); }; c.onpointerdown = cheer;
  const sum = G.band.reduce((s, m) => s + m.skill + m.charm , 0), best = Math.max(...G.songs.map(s => s[1])), gn = genre();
  const end = () => { const sc = sum * (1 + best * .12) * (gn ? 1.15 : 1) * (1 + .2 * hype), n = Math.max(2, Math.min(5, Math.round(1.9 * sc / v.diff))), k = [0, 0, .7, 1, 1.3, 1.7][n], cash = Math.round(v.cash * k), fame = Math.round(v.fame * k); sfx.fan(); result(`<small style="color:#ffe08a;font-size:16px">The Daily Noise</small>${stars(n, 44)}<p>${REVIEWS.find(r => r[0] == n)[1]}</p><div class="pay" style="color:#7ff0b0">+${money(cash)} <em style="color:#ffc53d">+${fame} fame</em></div>`, 'Pack up the van', () => { earn(cash, fame); did('show'); if (P.id == 'the-band') setTimeout(() => toast('New fans are heading for your shop.'), 1500); G.rush = 10; }); }; o.querySelector('.skip').onclick = end;
  let bt = 0; const riff = [60, 64, 67, 72, 69, 67, 64, 62]; overLoop = dt => {
    t += dt; hype = Math.max(.1, hype - dt * .09); $('#hy').style.width = hype * 100 + '%'; if (t > bt * .24) { tone(riff[bt % 8] + (Math.floor(bt / 8) % 2 ? 5 : 0), .16, 'square', .035); if (bt % 2 == 0) tone(36, .09, 'triangle', .16); bt++; }
    const { g, w, h } = fit(c); stage(g, w, h, t, v.bg, hype); const sy = Math.round(h * .56) + 20; for (const p of crowd) { const y = sy + 12 + p.r * Math.max(16, (h - sy - 30) / 3), j = calm.matches ? 0 : Math.abs(Math.sin(t * 7 + p.p)) * hype * 9; g.drawImage(person(p.o, 0), Math.round(p.x * (w - 14)), Math.round(y - j)); }
    for (const f of fly) { f.t += dt; g.drawImage(S[f.a], Math.round(f.x * w - 12), Math.round(f.y * h - 12 - f.t * 70)); } while (fly[0]?.t > 1.2) fly.shift(); if (t > T) end();
  };
}
function auditionGame() {
  const who = pick(RECRUITS.filter(r => !G.band.some(b => b.n == r.n))) ; if (!who || G.band.length >= 6) return toast('The basement is full. Someone is already sleeping in the tuba.');
  const N = [60, 64, 67, 72], C = ['#ff7a6a', '#ffc53d', '#4fd8c0', '#a98bff'], seq = [...Array(5)].map(() => Math.floor(Math.random() * 4)); let i = -1, play = true, stop = false;
  const o = over('Audition', 'Watch the riff, then play it back', `<div class="pads four">${C.map((c, j) => `<button class="pad" data-l="${j}" style="background:${c}" aria-label="Pad ${j + 1}">${j + 1}</button>`).join('')}</div>`, `<div class="split"><img class="px" src="${faceUrl(who.o, who.inst)}" width="75" height="80" alt=""><b id="am" role="status">"Copy this. If you can."</b></div>`, 'Just hire them'), pad = j => o.querySelector(`[data-l="${j}"]`);
  const lit = j => { pad(j)?.classList.add('lit'); tone(N[j], .3, 'square', .07); setTimeout(() => pad(j)?.classList.remove('lit'), 260); }, end = n => { stop = true; sfx.fan(); const m = { ...who, skill: Math.min(5, who.skill + (n == 5 ? 1 : 0)) }; result(`<img class="px" src="${faceUrl(m.o, m.inst)}" width="120" height="128" alt=""><h2>${m.n} joins!</h2><p>${m.trait}</p><p>${n == 5 ? 'Perfect riff: +1 skill' : 'You missed a note. ' + m.n + ' respects the honesty.'}</p>`, 'Welcome aboard', () => { G.band.push(m); did('audition'); show('band'); }); };
  o.querySelector('.skip').onclick = () => end(0); let k = 0; setTimeout(function f() { if (stop || !o.contains(pad(0))) return; if (k < 5) { lit(seq[k++]); setTimeout(f, 520); } else { play = false; i = 0; $('#am').textContent = 'Your turn. 0 of 5'; } }, 900);
  o.querySelector('.pads').onclick = e => { const b = e.target.closest('.pad'); if (!b || play || stop) return; const j = +b.dataset.l; lit(j); if (j != seq[i]) { play = true; sfx.meh(); return setTimeout(() => end(i), 600); } i++; $('#am').textContent = `Your turn. ${i} of 5`; if (i == 5) { play = true; setTimeout(() => end(5), 450); } };
}
function digGame() {
  if (G.rare || G.band.some(m => m.inst == 'banjo')) return toast('The market is closed. Come back tomorrow, says the raccoon.');
  const win = Math.floor(Math.random() * 16), junk = ['boot', 'lamp', 'mug']; let left = 6;
  const o = over('Flea market', 'Something good is under all this. Warm tiles are close.', `<div class="dig">${[...Array(16)].map((_, i) => `<button data-i="${i}" aria-label="Box ${i + 1}">${img('crate', 46)}</button>`).join('')}</div>`, '<b id="dl" role="status">6 digs left</b>', 'Leave');
  o.querySelector('.skip').onclick = closeOver;
  const T = TREASURE, found = () => { sfx.fan(); result(`${img(T.k, 120)}<span class="tag" style="color:#2b2140">${T.tag}</span><h2>${T.n}</h2><p>${T.story}</p><p>Worth ${money(T.worth)}. Or it could make someone in the band very happy.</p>`, 'Keep it for the band', () => { G.rare = T; did('dig'); show('band'); toast('Tap Swap to hand it to someone.'); }); const s = document.createElement('button'); s.className = 'btn'; s.textContent = 'Sell it for ' + money(T.worth); s.onclick = () => { closeOver(); earn(T.worth, 5); did('dig'); }; $('#over .result').append(s); };
  o.querySelector('.dig').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || left < 1) return; const i = +b.dataset.i; b.disabled = true; left--; if (i == win) { left = 0; b.className = 'win'; b.innerHTML = img(T.k, 46); sfx.good(); return setTimeout(found, 700); }
    const d = Math.max(Math.abs(i % 4 - win % 4), Math.abs((i >> 2) - (win >> 2))); b.className = 'w' + (4 - d); b.innerHTML = img(pick(junk), 34) + ['', 'Hot', 'Warm', 'Cold'][d]; tone(80 - d * 8, .12); $('#dl').textContent = left ? `${left} dig${left > 1 ? 's' : ''} left` : 'Out of digs';
    if (!left) { const w = o.querySelector(`[data-i="${win}"]`); setTimeout(() => { w.className = 'win'; w.innerHTML = img(T.k, 46); }, 500); setTimeout(() => result(`${img('boot', 96)}<h2>So close</h2><p>You bought a boot. In the real game the market restocks later. Here you can go again.</p>`, 'Dig again', digGame), 1500); } };
}
// Touring is a background job: send them, keep playing, tap the bus when it is back.
const left = () => { const m = Math.ceil(G.tour.r.mins * (1 - G.tour.t / G.tour.r.secs)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : m + ' min'; }, home = () => G.tour && G.tour.t >= G.tour.r.secs;
function tourSheet() {
  if (G.tour) return home() ? welcome() : diary(); const l = lvl(G.fame);
  sheet(`<div class="top"><h2>Go on tour</h2>${X}</div><p>The band drives off and you carry on with the shop. They cannot play shows while they are away.</p>${TOURS.map((r, i) => { const no = r.lv > l; return `<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><h3>${r.n}, ${r.len}</h3><small>${no ? 'Opens at fame level ' + r.lv : `Brings home ${money(r.cash)} and ${r.fame} fame`}</small></div><button class="btn" data-r="${i}" ${no || G.cash < r.cost ? 'disabled' : ''}>${no ? 'Locked' : 'Send'}<small>${money(r.cost)}</small></button></div>`; }).join('')}`,
    s => s.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const r = TOURS[b.dataset.r]; G.cash -= r.cost; G.tour = { r, t: 0, seen: 0 }; closeSheet(); sfx.fan(); show('shop'); away(); did('send'); toast('Off they go! Back in ' + r.len + '.'); }));
}
const cards = n => G.tour.r.cards.slice(0, n).map(([t, m]) => `<div class="card"><h3>${t}</h3>${m}</div>`).join('');
function diary() { sheet(`<div class="top"><h2>Postcards</h2>${X}</div><p>${esc(G.bandName)} will be home in <b id="dleft">${left()}</b>.</p>${G.tour.seen ? cards(G.tour.seen) : '<p>Nothing yet. They only just found second gear.</p>'}<button class="btn wide" data-x>Back to work</button>`); }
function welcome() {
  const r = G.tour.r; sheet(`<h2>The band is home!</h2>${cards(3)}<div class="split"><span class="pay">+${money(r.cash)} <em>+${r.fame} fame</em></span>${img('bus', 64)}</div><button class="btn wide" data-x>Unload the bus</button>`, null, () => { G.tour = null; G.toured = true; away(); G.rush = 14; earn(r.cash, r.fame); did('tour'); if (tab == 'band') bandPanel(); });
}
function away() { const e = $('#away'), b = home(); e.hidden = !G.tour; if (!G.tour) return; e.classList.toggle('home', b); e.querySelector('span').textContent = b ? 'The band is home!' : 'On tour, ' + left(); e.querySelector('i').style.width = Math.min(100, G.tour.t / G.tour.r.secs * 100) + '%'; }
function tourTick(dt) {
  const q = G.tour; if (!q || home()) return; q.t += dt; const n = Math.min(3, Math.floor(q.t / q.r.secs * 3.6)), busy = !$('#sheet').hidden || !$('#over').hidden;
  if (n > q.seen) { q.seen = n; if (!busy) { sfx.tap(); toast('Postcard from ' + q.r.cards[n - 1][0]); } }
  away(); if ($('#dleft')) $('#dleft').textContent = left(); if ($('#tleft')) $('#tleft').textContent = 'Home in ' + left();
  if (home()) { sfx.fan(); if (tab == 'band' && !busy) bandPanel(); if ($('#dleft')) closeSheet(); }
}
$('#away').onclick = () => { sfx.tap(); tourSheet(); };
function drawRoad(g, w, h, x, sign) {
  const H = Math.round(h * .74), q = ['#ffb36b', '#ff8f7a', '#d86a98', '#8a4fb0', '#3d2a80']; q.forEach((_, k) => R(g, 0, H * k / 5, w, H / 5 + 1, q[4 - k])); g.fillStyle = '#ffe9a0'; for (let a = -13; a <= 13; a++) { const v = Math.floor(Math.sqrt(169 - a * a)); g.fillRect(Math.round(w * .74) - v, H - 24 + a, v * 2, 1); }
  for (const [sp, a, hh, col] of [[.15, 90, 34, '#a84f90'], [.35, 70, 22, '#7a3a86'], [.7, 46, 12, '#4f2a6a']]) for (let k = -1; k < w / a + 2; k++) { const px = k * a - (x * sp) % a; for (let z = 0; z < hh; z += 2) { const ww = a * .9 * Math.sqrt(1 - z / hh); R(g, px + a / 2 - ww / 2, H - z - 2, Math.round(ww), 6, col); } }
  R(g, 0, H, w, h, '#3f3858'); R(g, 0, H, w, 2, '#6a6480'); for (let k = -1; k < w / 26 + 1; k++) R(g, k * 26 - x % 26, H + 13, 14, 2, '#ffe08a');
  const tx = Math.round(w - x % (w + 160)); R(g, tx, H - 16, 2, 17, INK); R(g, tx + 40, H - 16, 2, 17, INK); R(g, tx - 7, H - 31, 56, 16, INK); R(g, tx - 6, H - 30, 54, 14, '#1f9d63'); txt(g, sign, tx + 21, H - 22.5, 7.5, '#fff', 'center');
  g.drawImage(S.bus, 0, 0, 24, 24, Math.round(w * .3) - 24, H - 32 + (calm.matches ? 0 : Math.floor(x / 8) % 2), 48, 48);
}
function bookPanel() {
  const own = new Set(G.floors.flatMap(f => f.slots.filter(s => s.open).map(s => s.k))), all = DEPTS.flatMap(d => d.items), bj = G.rare || G.band.some(m => m.inst == 'banjo');
  $('#panel').innerHTML = `<div><div class="split"><h2>Flea market</h2></div><p>One dig a day. You never know what is under the lamps.</p><button class="btn gold wide" data-a="dig">Go digging</button><div class="split"><h2>Instruments</h2><b>${own.size + (bj ? 1 : 0)} of ${all.length + 1}</b></div><div class="grid">${all.map(k => `<div class="${own.has(k) ? '' : 'un'}">${img(k, 48)}${own.has(k) ? I(k).n : '???'}</div>`).join('')}<div class="${bj ? 'rare' : 'un'}">${img('banjo', 48)}${bj ? 'Haunted Banjo' : 'A rare one'}</div></div><div class="split"><h2>Genres found</h2><b>${G.genres.size} of ${GENRES.length}</b></div>${GENRES.map(g => { const k = G.genres.has(g[0]); return `<div class="split"><b>${k ? g[0] : '???'}</b><span style="display:flex;gap:4px">${g[1].map(q => `<span style="${k ? '' : 'filter:brightness(0);opacity:.25'}">${img(q, 36)}</span>`).join('')}</span></div>`; }).join('')}</div>`;
}

// ---------- loop ----------
let last = 0; function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; tick(dt);
  if (!$('#over').hidden) overLoop?.(dt);
  else if (tab == 'shop') drawScene(dt);
  else if (tab == 'band' && $('#room')) { const { g, w, h } = fit($('#room')); if (G.tour && !home()) drawRoad(g, w, h, G.t * 60, G.tour.r.cards[Math.min(2, G.tour.seen)][0]); else { R(g, 0, 0, w, h, '#241a30'); g.save(); g.translate(0, Math.round((h - 62) / 2)); drawBasement(g, Math.floor((w - BW) / 2), 0, G.t, () => { }); g.restore(); } }
  requestAnimationFrame(frame);
}
window.shop = { style(s) { style = s; $('#game').dataset.style = s; closeSheet(); closeOver(); const f = fit(cv); VW = f.w; VH = f.h; vel = 0; gl = null; show('shop'); home0(); document.body.style.setProperty('--page', V()?.page || P.page); }, go };
load(location.hash.slice(1)); { const f = fit(cv); VW = f.w; VH = f.h; home0(); }
requestAnimationFrame(frame);
}
