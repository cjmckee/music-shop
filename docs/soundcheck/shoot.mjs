// Takes the pictures in this folder. `npx vite --port 5199` in one window, then `npx vite-node docs/soundcheck/shoot.mjs`.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { TOLD } from '../../src/content/cat.ts';
import { formBand, memberSound, soundParts, sound } from '../../src/sim/band.ts';
import { arrive } from '../../src/sim/roster.ts';
import { fameLevel, newDept, newGame } from '../../src/sim/state.ts';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const OUT = new URL('.', import.meta.url).pathname, SIZE = (process.env.SIZE ?? '390x760').split('x').map(Number);

/** Just past the first shows: Dot, Moe and the shop floor. louder: what the box adds, lent from the amps so the game itself shows the stars. */
function early() {
  const s = newGame(Date.now()); s.fame = 1350; s.cash = 5200; s.stats.helped = 40; s.goal.index = 20; s.depts.push(newDept('percussion', 9));
  formBand(s, 'Slightly Flat'); s.band.stats.shows = 1; s.band.goal = 3; s.band.genres = []; return s;
}
/** A week in, for somebody who looks in three times a day: six shops and fame level 21. */
function week() {
  const s = newGame(Date.now()); s.fame = 240000; s.cash = 1.1e6; s.stats.helped = 90; s.depts = DEPARTMENTS.slice(0, 6).map(d => newDept(d.id, 9)); s.goal.index = 60;
  formBand(s, 'Slightly Flat'); const b = s.band; b.members = ['dot', 'moe', 'gus', 'wim', 'cosima', 'vee'].map((id, i) => ({ ...arrive(id, true), skill: [5, 5, 5, 4, 4, 3][i], grade: [3, 2, 2, 2, 1, 1][i] }));
  b.spots = 6; b.slots = 4; b.venues = 6; b.gear.amps = 3; b.goal = 16; b.stats.shows = 20; b.songs = [['Soup Weather', 4], ['Wet Sock Blues', 3], ['Lukewarm', 4], ['One Glove', 3]].map(([name, stars]) => ({ name, stars, plays: 0 })); return s;
}
const rowsOf = (s, boxes) => s.band.members.filter(m => m.stage).map((m, i) => ({ id: m.id, product: m.product, grade: m.grade, base: memberSound(m), boxes: boxes[i] }));
const b = (k, level = 1) => ({ k, level });

const browser = await chromium.launch();
async function shot(name, s, over) {
  const p = await browser.newPage({ viewport: { width: SIZE[0], height: SIZE[1] }, deviceScaleFactor: 2, hasTouch: true }); p.on('pageerror', e => console.log(name, e.message));
  s.level = fameLevel(s.fame); s.tips = Object.keys(TOLD); s.seen = Date.now();
  await p.addInitScript(v => localStorage.setItem('music-shop-save', v), JSON.stringify(s)); await p.goto('http://localhost:5199/'); await p.waitForTimeout(700);
  await p.locator('#tabs button', { hasText: 'Band' }).click(); await p.addScriptTag({ type: 'module', url: '/docs/soundcheck/screens.ts' }); await p.waitForFunction(() => window.check); await over(p); await p.waitForTimeout(400);
  const f = await p.evaluate(() => { const e = document.querySelector('#sheet'); return e && [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]; }); console.log(name, 'over by', f);
  await p.screenshot({ path: `${process.env.TO ?? OUT}/${name}.png` }); await p.close();
}
const show = (fn, o) => p => p.evaluate(([fn, o]) => { const t = o && window.check.total(o.rows, o.stars, o.amps); window.check[fn](o); return t; }, [fn, o]).then(t => t != null && console.log('  Sound', t));

const e = early(), louder = early(); louder.band.gear.amps = 1; console.log('Sound', sound(e.band), 'to', sound(louder.band));
const w = week(), parts = soundParts(w.band); console.log('a week in, without boxes', sound(w.band));
const first = { rows: rowsOf(e, [[null, null, null], [b('cowbell'), null, null]]), stars: 1, amps: 0, cols: 3, spare: [], passes: 0, colCost: 3 };
const later = { rows: rowsOf(w, [
  [b('strings', 2), b('echo'), null, null], [b('cowbell', 2), b('splitter'), null, null], [b('plunger', 2), b('echo'), null, null],
  [b('reed'), b('strings'), null, null], [b('metronome', 2), null, null, null], [b('button', 2), b('echo'), b('fuzz'), null]]), stars: parts.stars, amps: parts.amps, cols: 4, spare: [b('reed')], passes: 2, colCost: 0, same: 'reed1' };
const shows = p => p.getByRole('button', { name: 'Play a show' }).click();
await shot('1-band', e, show('badge')); await shot('2-choose', early(), show('choose')); await shot('3-board', early(), show('board', first)); await shot('4-show', louder, shows); await shot('5-week', w, show('board', later));

// the same pictures with a line above them
if (!process.env.TO) {
  const p = await browser.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2 }); await p.goto('http://localhost:5199/'); await p.waitForTimeout(500); await p.addScriptTag({ type: 'module', url: '/docs/soundcheck/screens.ts' }); await p.waitForFunction(() => window.check);
  const save = async name => { await p.waitForTimeout(300); await p.locator('#shot').screenshot({ path: `${OUT}/${name}.png` }); };
  const said = [
    ['1-band', 'It starts on the Band tab', 'A new fame level brought a backstage pass. It hangs on the Sound button you already have.'],
    ['2-choose', 'A pass buys one box of three', 'The cowbell counts double on drums. Fuzz is louder, but bothers the rows beside it.'],
    ['3-board', 'You decide where it goes', 'A row for each person on stage. The cowbell takes Moe from 2 to 4, so Sound goes from 4 to 6.'],
    ['4-show', 'It counts at every show', 'Sound 6 is 2 stars at the shop floor. Before the cowbell it was 1.'],
    ['5-week', 'About a week later', 'Six people, stronger boxes, and combinations. Two reeds glow because they can be joined.'],
  ];
  for (const [i, [name, head, text]] of said.entries()) { const url = 'data:image/png;base64,' + readFileSync(`${OUT}/${name}.png`).toString('base64'); await p.evaluate(([n, h, t, u]) => window.check.caption(n, h, t, `<img src="${u}" width="390" style="display:block">`), [i + 1, head, text, url]); await save(name); }
  await p.evaluate(([o]) => window.check.caption(6, 'The tuba, from close by', 'The sound runs from left to right, and every box adds something.', window.check.near(o, 2, [['', 'Gus and his tuba, as today'], ['splitter', 'Moe has a splitter in the row above. It sends down half of what his cowbell adds'], ['plunger', 'A plunger at level 2 adds 2. On brass it counts double'], ['echo', 'Echo does the box before it once more']])), [later]); await save('6-close');
}
await browser.close();
