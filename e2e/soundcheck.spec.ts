import type { Page } from '@playwright/test';
import { OPENED, TIPS, type TipId } from '../src/content/cat.ts';
import { KINDS, type Box } from '../src/content/boxes.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { FAME_LEVELS } from '../src/content/fame.ts';
import { formBand } from '../src/sim/band.ts';
import { newDept, type State } from '../src/sim/state.ts';
import { expect, saved, start, test } from './play.ts';

// The sound check: a pass brings a box, boxes are tapped or dragged into place, two alike join, and three spares get a new pass.

const box = (k: string, level = 1): Box => ({ k, level }), sheet = (page: Page) => page.locator('#sheet'), at = (page: Page, place: string) => page.locator(`#sheet [data-at="${place}"]`), cat = (page: Page) => page.getByRole('dialog', { name: 'The cat', exact: true });
/** A band at this fame level, with these boxes on the board and on the shelf. Nothing in the setlist, so the numbers stay small. */
const band = (level: number, cells: (Box | null)[][] = [], spare: Box[] = [], more: (s: State) => void = () => {}) => (s: State) => {
  s.cash = 100_000; s.fame = 9000; s.stats.helped = 40; s.goal.index = 20; s.depts.push(...DEPARTMENTS.slice(1, 3).map(d => newDept(d.id, 8))); formBand(s, 'Test'); const b = s.band!; s.fame = FAME_LEVELS[level - 1]!; b.songs = []; b.stats.shows = 1; s.board.next = 3600;
  cells.forEach((r, i) => r.forEach((x, j) => { b.check.cells[i]![j] = x; })); b.check.spare = spare; b.check.drawn = cells.flat().filter(Boolean).length + spare.length; more(s);
};
const enter = async (page: Page) => { await page.locator('#tabs button', { hasText: 'Band' }).click(); await page.locator('.band .loud').click(); await expect(page.getByRole('heading', { name: 'Sound' })).toBeVisible(); await page.waitForTimeout(250); };
const total = (page: Page) => sheet(page).locator('.top .tag'), fits = async (page: Page) => expect(await sheet(page).evaluate(e => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth].map(n => Math.max(0, n)))).toEqual([0, 0]);
const drag = async (page: Page, from: string, to: string) => { const [a, b] = [(await at(page, from).boundingBox())!, (await at(page, to).boundingBox())!]; await page.mouse.move(a.x + 20, a.y + 20); await page.mouse.down(); await page.mouse.move(a.x + 40, a.y + 30, { steps: 3 }); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 }); return () => page.mouse.up(); };
/** Whether a place is green. */
const green = (page: Page, place: string) => at(page, place).evaluate(e => ['rgb(47, 143, 99)', 'rgb(169, 239, 198)'].includes(getComputedStyle(e).backgroundColor));

test('before the first pass there are only people, and level 6 brings one', async ({ page }) => {
  await start(page, band(5)); await enter(page); await expect(sheet(page).locator('.out')).toHaveText(['2', '2']); await expect(sheet(page).locator('.spot')).toHaveCount(0); await expect(sheet(page).locator('.soon')).toContainText('Fame level 6'); await fits(page);
});
test('a pass brings three boxes, the same ones until one is kept, and that one goes where it is put', async ({ page }) => {
  await start(page, band(6)); await page.locator('#tabs button', { hasText: 'Band' }).click(); await expect(page.locator('.band .passes')).toHaveText('1 new box'); await page.locator('.band .loud').click(); await page.getByRole('button', { name: /New box/ }).click();
  const names = () => sheet(page).locator('.pick b').allTextContents(), first = await names(); expect(new Set(first).size).toBe(3); await fits(page); await page.getByRole('button', { name: 'Close' }).click(); await page.reload(); await enter(page); await page.getByRole('button', { name: /New box/ }).click(); expect(await names()).toEqual(first);
  await sheet(page).locator('.pick').nth(1).click(); await expect(at(page, 's,0')).toHaveClass(/held/); await expect(sheet(page).locator('.info')).toContainText(first[1]!); expect([await green(page, '0,0'), await green(page, '1,1'), await green(page, 's,1')]).toEqual([true, true, false]);
  await at(page, '0,0').click(); await expect(at(page, '0,0')).toHaveAttribute('aria-label', new RegExp('^' + first[1])); await expect(sheet(page).locator('.held')).toHaveCount(0); await expect(sheet(page).locator('.soon')).toContainText('Fame level 7');
  const { check } = (await saved(page)).band!; expect([KINDS[check.cells[0]![0]!.k]!.name, check.drawn, check.offer, check.spare]).toEqual([first[1], 1, null, []]);
});
test('taps: a box from the board can go anywhere, also on the shelf, and nothing else happens by mistake', async ({ page }) => {
  await start(page, band(8, [[box('plug'), box('strings')]], [box('fuzz')])); await enter(page); await expect(total(page)).toHaveText('10'); await at(page, '0,0').click(); expect([await green(page, '1,0'), await green(page, 's,1'), await green(page, '0,1')]).toEqual([true, true, false]);
  await at(page, '0,0').click(); await expect(sheet(page).locator('.held')).toHaveCount(0); await at(page, '0,0').click(); await page.keyboard.press('Escape'); await expect(sheet(page).locator('.held')).toHaveCount(0); await expect(sheet(page)).toBeVisible();
  await at(page, '0,0').click(); await at(page, '0,1').click(); await expect(total(page)).toHaveText('8'); await at(page, '0,1').click(); await at(page, 's,4').click(); await expect(at(page, 's,1')).toHaveAttribute('aria-label', 'Big plug'); await expect(total(page)).toHaveText('7'); expect((await saved(page)).band!.check.spare).toEqual([box('fuzz'), box('plug')]);
  expect((await saved(page)).band!.check.cells[0]![0]).toEqual(box('strings'));
});
test('a lock says what opens it, leads there, and the way back leads here', async ({ page }) => {
  await start(page, band(8, [[box('plug')]], [], s => { s.band!.gear.amps = 1; })); await enter(page); const locks = sheet(page).locator('.closed'); await expect(locks).toHaveCount(1); await expect(locks).toHaveClass(/next/); await at(page, '0,0').click(); await locks.click(); await expect(sheet(page).locator('.held')).toHaveCount(0);
  await expect(sheet(page).locator('.info')).toContainText('Amps level 2 opens this.'); await fits(page); await at(page, '0,1').click(); await expect(sheet(page).locator('.info')).toHaveCount(0); await locks.click(); await sheet(page).getByRole('button', { name: 'Upgrades' }).click(); await expect(page.getByRole('heading', { name: 'Upgrades' })).toBeVisible();
  await sheet(page).getByRole('button', { name: /Amps/ }).click(); await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByRole('heading', { name: 'Sound' })).toBeVisible(); await expect(locks).toHaveCount(0); await expect(sheet(page).locator('.rack .empty')).toHaveCount(5);
  await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Upgrades' }).click(); await page.keyboard.press('Escape'); await expect(sheet(page)).toHaveCount(0);
});
test('dragging: to a place, onto one like it, and back when it lands nowhere', async ({ page }) => {
  await start(page, band(9, [[box('plug'), box('strings')], [box('plug')]])); await enter(page); await expect(total(page)).toHaveText('13');
  let drop = await drag(page, '0,0', '1,0'); await expect(page.locator('#ghost')).toBeVisible(); await expect(at(page, '1,0')).toHaveClass(/same/); await expect(sheet(page).locator('.then')).toContainText('+6 in the first place'); await drop(); await expect(page.locator('#ghost')).toHaveCount(0); await expect(at(page, '1,0')).toHaveAttribute('aria-label', 'Big plug, level 2, adds 6'); await expect(at(page, '1,0')).toContainText('Lv 2');
  drop = await drag(page, '0,1', '1,1'); await drop(); await expect(at(page, '1,1')).toHaveAttribute('aria-label', 'New strings, adds 1'); await expect(sheet(page).locator('.held')).toHaveCount(0);
  const a = (await at(page, '1,1').boundingBox())!; await page.mouse.move(a.x + 20, a.y + 20); await page.mouse.down(); await page.mouse.move(5, 5, { steps: 4 }); await page.mouse.up(); await expect(at(page, '1,1')).toHaveAttribute('aria-label', 'New strings, adds 1'); await expect(sheet(page).locator('.held,.lifted')).toHaveCount(0); await expect(sheet(page)).toBeVisible();
  // people trade rows, and the boxes stay
  drop = await drag(page, 'p,0', 'p,1'); await drop(); await expect(at(page, '1,1')).toHaveAttribute('aria-label', 'New strings, adds 3'); expect((await saved(page)).band!.members.map(m => m.id).slice(0, 2)).toEqual(['moe', 'dot']);
});
test('only the same box at the same level joins, up to level 3', async ({ page }) => {
  await start(page, band(20, [[box('plug', 2), box('plug')], [box('plug', 2), box('echo', 3)]], [box('echo', 3)])); await enter(page); await at(page, '0,1').click(); await expect(sheet(page).locator('.same')).toHaveCount(0); await at(page, '0,1').click(); await at(page, '1,1').click(); await expect(sheet(page).locator('.same')).toHaveCount(0); await expect(sheet(page).locator('.then')).toHaveCount(0); await at(page, '1,1').click();
  await at(page, '0,0').click(); await expect(sheet(page).locator('.same')).toHaveCount(1); await at(page, '1,0').click(); await expect(at(page, '1,0')).toHaveAttribute('aria-label', 'Big plug, level 3, adds 10'); await expect(at(page, '0,0')).toHaveAttribute('aria-label', 'Empty place');
});
test('a full shelf: the player picks the three that go, or keeps them', async ({ page }) => {
  await start(page, band(20, [], ['plug', 'echo', 'fuzz', 'cable', 'cowbell', 'strings'].map(k => box(k)))); await enter(page); const full = sheet(page).getByRole('button', { name: /Shelf full/ }); await full.click(); await expect(sheet(page).getByRole('button', { name: /Trade 0 of 3/ })).toBeDisabled(); await page.getByRole('button', { name: 'Keep them' }).click(); await full.click();
  for (const i of [1, 2, 5, 0]) await at(page, `s,${i}`).click(); await expect(sheet(page).locator('.gone')).toHaveCount(3); await at(page, 's,5').click(); await at(page, 's,0').click(); await sheet(page).getByRole('button', { name: /Trade 3 of 3/ }).click(); await expect(sheet(page).getByRole('button', { name: /New box/ })).toContainText('10 left');
  const { check } = (await saved(page)).band!; expect([check.spare.map(x => x.k), check.traded]).toEqual([['cable', 'cowbell', 'strings'], 1]);
});
test('somebody can be given another instrument from here, and the way back leads here', async ({ page }) => {
  await start(page, band(8, [[box('toy')]])); await enter(page); await expect(total(page)).toHaveText('7'); await at(page, 'p,0').click(); await expect(sheet(page).locator('.info')).toContainText('Dot'); await page.getByRole('button', { name: /^Change what Dot plays/ }).click(); await expect(page.getByRole('heading', { name: 'Dot' })).toBeVisible(); await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByRole('heading', { name: 'Sound' })).toBeVisible();
});
test('a full stage and everything it can say fit on the screen, also with the keyboard', async ({ page }) => {
  await start(page, band(40, [['plug3', 'choir2', 'finale'], ['cowbell2', 'strip', 'splitter'], ['reed', 'fuzz', 'jukebox'], ['metronome', 'fuzz', 'goose'], ['spotlight', 'fuzz', 'toy'], ['button', 'mirror', 'echo']].map(r => r.map(x => box(x.replace(/\d/, ''), +(x.match(/\d/)?.[0] ?? 1)))), ['choir2', 'cable', 'tower', 'plug', 'rosin', 'bellows'].map(x => box(x.replace(/\d/, ''), +(x.match(/\d/)?.[0] ?? 1))), s => { s.depts.push(...DEPARTMENTS.slice(3).map(d => newDept(d.id, 8))); const b = s.band!; b.spots = 6; b.gear.amps = 6; b.venues = 9; b.members = ['dot', 'moe', 'gus', 'wim', 'cosima', 'vee'].map(id => ({ id, skill: 5, practice: 0, product: DEPARTMENTS.find(d => d.products.some(p => p.id == ({ dot: 'ukulele', moe: 'bongos', gus: 'tuba', wim: 'recorder', cosima: 'grand', vee: 'synth' } as Record<string, string>)[id]))!.products[0]!.id, grade: 3, stage: true })); }));
  await enter(page); await expect(sheet(page).locator('.wire')).toHaveCount(6); await fits(page); await at(page, 's,0').click(); await expect(sheet(page).locator('.then')).toBeVisible(); await fits(page); await page.keyboard.press('Escape'); await at(page, 'p,2').click(); await fits(page); await page.keyboard.press('Escape'); await page.getByRole('button', { name: /Shelf full/ }).click(); await fits(page); await page.keyboard.press('Escape');
  await at(page, '5,2').focus(); await page.keyboard.press('Enter'); await at(page, '0,0').focus(); await page.keyboard.press('Enter'); await expect(at(page, '5,2')).toHaveAttribute('aria-label', /^Big plug, level 3/);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/sound-${page.viewportSize()!.width}.png` });
});

/** Everything but this has been said. */
const only = (id: TipId) => (s: State) => { s.tips = [OPENED, ...Object.keys(TIPS).filter(x => x != id)]; };
async function says(page: Page, id: TipId) {
  await expect(cat(page)).toContainText(TIPS[id].text); await page.waitForTimeout(400); const [panel, light, size] = await Promise.all([cat(page).boundingBox(), page.locator('.light').boundingBox(), page.viewportSize()]);
  expect(light!.width).toBeGreaterThan(20); expect(panel!.y).toBeGreaterThan(50); expect(panel!.y + panel!.height).toBeLessThanOrEqual(size!.height); if (id != 'move') expect(light!.y + light!.height < panel!.y || light!.y > panel!.y + panel!.height, `${id} is covered`).toBe(true);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tip-${id}-${size!.width}.png` }); await page.getByRole('button', { name: TIPS[id].reply, exact: true }).click(); await expect(cat(page)).toHaveCount(0); expect((await saved(page)).tips).toContain(id);
}
test('the cat on the first pass', async ({ page }) => { await start(page, band(6, [], [], only('pass'))); await page.locator('#tabs button', { hasText: 'Band' }).click(); await says(page, 'pass'); });
test('the cat does not talk about passes while the band waits at the door', async ({ page }) => {
  await start(page, band(6, [], [], s => { only('pass')(s); s.band!.show = { venue: 'floor', stars: 2, songs: [], total: 60, left: 0 }; })); await page.locator('#tabs button', { hasText: 'Band' }).click(); await page.waitForTimeout(600); await expect(cat(page)).toHaveCount(0); await page.getByRole('button', { name: 'They are back!' }).click(); await page.getByRole('button', { name: 'Unload the van' }).click(); await says(page, 'pass');
});
test('the cat on moving boxes, but not with something in hand', async ({ page }) => { await start(page, band(9, [[box('plug')]], [box('echo')], only('move'))); await enter(page); await expect(cat(page)).toHaveCount(0); await at(page, 's,0').click(); await expect(cat(page)).toHaveCount(0); await at(page, '0,1').click(); await says(page, 'move'); });
test('the cat on joining, with the second one in hand', async ({ page }) => {
  await start(page, band(8, [[box('plug')]], [], s => { only('join')(s); s.band!.check.offer = ['plug', 'echo', 'fuzz']; })); await enter(page); await expect(cat(page)).toHaveCount(0); await page.getByRole('button', { name: /New box/ }).click(); await expect(sheet(page).locator('[data-box=plug]')).toContainText('Makes Lv 2'); await sheet(page).locator('[data-box=plug]').click(); await says(page, 'join'); await at(page, '0,0').click(); await expect(at(page, '0,0')).toHaveAttribute('aria-label', 'Big plug, level 2, adds 6');
});
