import { CAST } from '../src/content/band.ts';
import type { Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GENRES } from '../src/content/genres.ts';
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
