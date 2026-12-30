import { CAST } from '../src/content/band.ts';
import type { Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GENRES } from '../src/content/genres.ts';
import type { Box } from '../src/content/boxes.ts';
import { arrange, formBand, lineup } from '../src/sim/band.ts';
import { newDept, type State } from '../src/sim/state.ts';
import { expect, press, saved, start, test } from './play.ts';

/** A band with plenty to play. */
const band = (shops: number, spots: number) => (s: State) => {
  s.fame = 1e6; s.cash = 1e6; s.stats.helped = 40; s.goal.index = 99; s.depts.push(...DEPARTMENTS.slice(1, shops).map(d => newDept(d.id, 8))); formBand(s, 'Test'); s.band!.spots = spots; s.band!.stats.shows = 1; s.band!.goal = 5;
  s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; x.stock = 200; }));
};
const tab = (page: Page) => page.locator('#tabs button', { hasText: 'Band' }).click();
const skip = async (page: Page) => { await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Skip waits' }).click(); };

test('a genre is guessed from its shadows, lights up, and gets its name after the show', async ({ page }) => {
  await start(page, band(2, 2)); await tab(page);
  const record = page.locator('.genre'); await expect(record).toHaveText(`Genres0 / ${GENRES.length}`); await expect(page.locator('#goal')).toContainText('Find a genre');
  await record.click(); await expect(page.locator('.style')).toHaveCount(3); await expect(page.locator('.style h3')).toHaveText(['?', '?', '?']);
  // one of the two is a shadow, and it says nothing to a screen reader either
  const garage = page.locator('[data-genre=garage]'); await expect(garage.locator('.locked')).toHaveCount(1); await expect(garage.getByAltText('Drum kit')).toBeVisible(); await expect(garage.getByAltText('Electric guitar')).toHaveCount(0); await expect(garage.getByRole('button')).toHaveCount(0);
  await page.getByRole('button', { name: 'Close' }).click();
  await press(page, 'Dot'); await page.locator('[data-item=electric]').click(); await page.getByRole('button', { name: 'Close' }).click(); await expect(record).not.toHaveClass(/lit/);
  await press(page, 'Moe'); await page.locator('[data-item=drums]').click(); await page.getByRole('button', { name: 'Close' }).click();
  await expect(record).toHaveClass(/lit/); await expect(record).toHaveText('?+10%');
  await page.getByRole('button', { name: 'Play a show' }).click(); await expect(page.locator('.venue').first()).toContainText('$58'); await page.getByRole('button', { name: /^Go to the shop floor/ }).click();
  await skip(page); await page.getByRole('button', { name: 'They are back!' }).click();
  await expect(page.locator('.fresh')).toContainText('Garage Rock'); await expect(page.locator('#sheet')).toContainText('+$58'); await page.getByRole('button', { name: 'Unload the van' }).click();
  await expect(record).toHaveText('Garage Rock+10%'); expect((await saved(page)).band!.genres).toEqual(['garage']);
  await page.locator('#goal.done').click(); await expect(page.locator('#goal')).toContainText('Find a third member');
  await page.reload(); await tab(page); await expect(record).toHaveText('Garage Rock+10%');
});

test('one tap sets up a genre that was found before, and says when it cannot', async ({ page }) => {
  await start(page, s => { band(8, 5)(s); s.band!.genres = ['swamp', 'garage', 'harp']; arrange(s, lineup(s, null)); s.depts[7]!.shelves[2]!.stock = 0; s.band!.members.find(m => m.id == CAST[7]!.id)!.product = 'violin'; });
  await tab(page); await page.locator('.genre').click(); await expect(page.locator('.style')).toHaveCount(GENRES.length);
  await expect(page.getByRole('button', { name: 'Set up: Heavy Harp' })).toBeDisabled(); await expect(page.locator('[data-genre=harp] .out')).toHaveCount(1);
  await page.getByRole('button', { name: 'Set up: Swamp Rave' }).click(); await expect(page.locator('#sheet')).toHaveCount(0);
  await expect(page.locator('.genre')).toHaveText('Swamp Rave+20%'); const on = (await saved(page)).band!.members.filter(m => m.stage).map(m => m.product); expect(on).toHaveLength(5); expect(on).toEqual(expect.arrayContaining(['tuba', 'synth', 'banjo']));
  await page.locator('.genre').click(); await expect(page.locator('[data-genre=swamp] .act')).toHaveText('On stage'); await expect(page.locator('[data-genre=swamp] .act')).toBeDisabled(); await page.getByRole('button', { name: 'Close' }).click();
  // nobody can be set up while they are away
  await page.getByRole('button', { name: 'Play a show' }).click(); await page.getByRole('button', { name: /^Go to the shop floor/ }).click(); await page.locator('.genre').click(); await expect(page.getByRole('button', { name: 'Set up: Garage Rock' })).toBeDisabled();
});

test('the band panel has room for a full setlist next to a genre', async ({ page }) => {
  await start(page, s => { band(8, 6)(s); s.band!.genres = ['tuxedo']; arrange(s, lineup(s, GENRES.find(g => g.id == 'tuxedo')!)); s.band!.slots = 5; s.band!.songs = ['Mild Thunder', 'The Fridge Hum', 'Soup Weather', 'Goose on a Train', 'Left Sock'].map(name => ({ name, stars: 5, plays: 0 })); });
  await tab(page); await expect(page.locator('.genre')).toHaveText('Tuxedo Punk+30%'); expect(await page.locator('.band').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  expect(await page.locator('#garage').evaluate(e => e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(130);
  await page.locator('.genre').click(); const over = await page.locator('.style').evaluateAll(rows => rows.filter(r => r.scrollWidth > r.clientWidth || [...r.querySelectorAll('h3')].some(h => h.scrollWidth > h.clientWidth)).length); expect(over).toBe(0);
});

const box = (k: string, level = 1): Box => ({ k, level }), sheet = (page: Page) => page.locator('#sheet'), at = (page: Page, place: string) => page.locator(`#sheet [data-at="${place}"]`);
/** Six people playing this genre, every amp, and these boxes, in rows of names. */
const board = (id: string, rows: string[], found = true) => (s: State) => {
  band(8, 6)(s); const b = s.band!; if (found) b.genres = [id]; b.songs = []; b.gear.amps = 6; arrange(s, lineup(s, GENRES.find(g => g.id == id)!));
  rows.forEach((r, i) => r.split(' ').forEach((x, j) => { b.check.cells[i]![j] = x == '-' ? null : box(x.replace(/\d/, ''), +(x.match(/\d/)?.[0] ?? 1)); })); b.check.drawn = 99;
};
const sound = async (page: Page) => { await tab(page); await page.locator('.band .loud').click(); await expect(page.getByRole('heading', { name: 'Sound' })).toBeVisible(); await page.waitForTimeout(250); };
const fits = async (page: Page) => expect(await sheet(page).evaluate(e => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth].map(n => Math.max(0, n)))).toEqual([0, 0]);

test('the boost of a genre is on the board: what it does, what it adds, and which boxes earn it', async ({ page }) => {
  await start(page, board('robot', ['fuzz fuzz -', 'plug plug fuzz'])); await sound(page); const total = async () => +(await sheet(page).locator('.top .tag').textContent())!;
  await expect(sheet(page).locator('.playing small')).toHaveText('+10 for three of the same box in a row'); await expect(sheet(page).locator('.earns,.boost')).toHaveCount(0); await fits(page); const before = await total(), row = async () => +(await sheet(page).locator('.out').first().textContent())!, was = await row();
  await at(page, '1,2').click(); await at(page, '0,2').click(); await expect(sheet(page).locator('.earns')).toHaveCount(3); await expect(sheet(page).locator('.boost')).toHaveText('+10');
  // the third fuzz adds 4 here instead of there, the genre 10, and the rows above and below where it was no longer lose 1
  expect([await row() - was, await total() - before]).toEqual([15, 11]); await expect(at(page, '0,2')).toHaveAttribute('aria-label', 'Fuzz, adds 4, counts for the genre'); await fits(page);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/robot-${page.viewportSize()!.width}.png` });
});
test('what a box in hand can do stays green, also where the genre lights up', async ({ page }) => {
  await start(page, board('goat', ['fuzz - fuzz', 'plug echo cable'])); await sound(page); const color = (place: string) => at(page, place).evaluate(e => getComputedStyle(e).backgroundColor), green = 'rgb(47, 143, 99)';
  await expect(at(page, '0,1')).toHaveClass(/earns/); expect(await color('0,1')).not.toBe(green); await at(page, '1,0').click(); expect(await color('0,1')).toBe(green); await page.keyboard.press('Escape'); await expect(sheet(page).locator('.held')).toHaveCount(0);
});
test('two boxes that can join are green, and not the color of the genre', async ({ page }) => {
  await start(page, board('garage', ['fuzz plug fuzz'])); await sound(page); await expect(sheet(page).locator('.earns')).toHaveCount(2); await at(page, '0,0').click(); await expect(at(page, '0,2')).toHaveClass(/same/); expect(await at(page, '0,2').evaluate(e => getComputedStyle(e).backgroundColor)).toBe('rgb(47, 143, 99)');
});
for (const away of [false, true]) test(`the band's page: Sound, the genre and upgrades fit at their longest${away ? ', on tour' : ''}`, async ({ page }) => {
  await start(page, s => { board('noise', Array(6).fill('plug3 plug3 plug3'))(s); const b = s.band!; b.check.drawn = 0; b.slots = 5; b.songs = ['Mild Thunder', 'The Fridge Hum', 'Soup Weather', 'Goose on a Train', 'Left Sock'].map(name => ({ name, stars: 5, plays: 0 })); if (away) b.tour = { route: 'lake', cash: 1, fame: 1, songs: [], mailed: false, total: 7200, left: 5000 }; }); await tab(page);
  await expect(page.locator('.loud')).toContainText(/Sound \d{3}20 new boxes/); { await expect(page.locator('.genre')).toContainText('Noise Complaint+30%+108'); await expect(page.locator('.genre .adds')).toHaveAttribute('aria-label', ', 108 Sound'); }
  expect(await page.locator('.tile').evaluateAll(all => all.filter(e => [...e.querySelectorAll('*')].some(x => x.getBoundingClientRect().right > e.getBoundingClientRect().right - 5)).length)).toBe(0); expect(await page.locator('.band').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/band-${away ? 'tour-' : ''}${page.viewportSize()!.width}.png` });
  await page.locator('.loud').click(); await expect(page.getByRole('heading', { name: 'Sound' })).toBeVisible();
});
test('a genre nobody has played yet adds its boost, but does not say what it is', async ({ page }) => {
  await start(page, board('garage', ['fuzz'], false)); await sound(page); await expect(sheet(page).locator('.playing')).toContainText('?'); await expect(sheet(page).locator('.playing small')).toHaveCount(0); await expect(sheet(page).locator('.boost')).toHaveText('+3'); await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Play a show' }).click(); await page.getByRole('button', { name: /^Go to the shop floor/ }).click(); await skip(page); await page.getByRole('button', { name: 'They are back!' }).click(); await expect(page.locator('.fresh', { hasText: 'Garage Rock' })).toContainText('Every Fuzz adds 3 more');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/found-${page.viewportSize()!.width}.png` });
  await page.getByRole('button', { name: 'Unload the van' }).click(); await page.locator('.genre').click(); await expect(page.locator('[data-genre=garage] small')).toHaveText('Every Fuzz adds 3 more'); await expect(page.locator('.style small')).toHaveCount(1);
});
for (const g of GENRES) test(`${g.name}: its boost fits on a full board and in the list`, async ({ page }) => {
  await start(page, s => { board(g.id, ['plug3 choir2 echo', 'cowbell2 strip fuzz', 'reed fuzz jukebox', 'metronome fuzz goose', 'spotlight fuzz toy', 'button tower3 -'])(s); s.band!.genres = GENRES.map(x => x.id); s.band!.check.spare = ['choir2', 'cable', 'tower', 'plug', 'rosin', 'bellows'].map(x => box(x.replace(/\d/, ''), +(x.match(/\d/)?.[0] ?? 1))); }); await sound(page); await expect(sheet(page).locator('.playing small')).toHaveText(g.boost.says); await expect(sheet(page).locator('.wire')).toHaveCount(6);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/full-${g.id}-${page.viewportSize()!.width}.png` });
  await fits(page); expect(await sheet(page).locator('.playing small').evaluate(e => e.clientHeight), 'on one line').toBeLessThan(24); await at(page, 's,0').click(); await expect(sheet(page).locator('.then')).toBeVisible(); await fits(page); await page.keyboard.press('Escape');
  if (g != GENRES[0]) return; await page.getByRole('button', { name: 'Close' }).click(); await page.locator('.genre').click(); await expect(page.locator('.style small')).toHaveCount(GENRES.length); expect(await page.locator('.style').evaluateAll(rows => rows.filter(r => r.scrollWidth > r.clientWidth).length)).toBe(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/list-${page.viewportSize()!.width}.png` });
});
