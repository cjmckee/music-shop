import type { Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GOALS } from '../src/content/goals.ts';
import { arrange, formBand, lineup } from '../src/sim/band.ts';
import { newDept, type State } from '../src/sim/state.ts';
import { expect, saved, start, tapStreet, test, named } from './play.ts';

/** Some shops with full shelves, and a band. The board holds what the test puts there. */
const shops = (n: number) => (s: State) => {
  s.fame = 9000; s.cash = 30_000; s.stats.helped = 40; s.goal.index = GOALS.findIndex(g => g.text == 'Raise 3 instruments to Pro'); s.depts.push(...DEPARTMENTS.slice(1, n).map(d => newDept(d.id, 8))); s.depts.forEach(d => d.shelves.forEach(x => { x.open = true; x.stock = 200; x.grade = 1; }));
  formBand(s, 'Test'); const b = s.band!; b.spots = 3; b.venues = 3; b.stats.shows = 1; b.goal = 5; b.songs = [{ name: 'Soup Weather', stars: 4, plays: 0 }]; arrange(s, lineup(s, null)); s.board.next = 1e5; s.board.notes = [{ kind: 'venue', of: 'yard', have: 0 }, { kind: 'sell', of: 'tuba', have: 5 }, { left: 5000, was: 'few' }];
};
const tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name }).click();
const fits = async (page: Page) => expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
const skip = async (page: Page) => { await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Skip waits' }).click(); };

test('the Book comes with the third shop, and opens on the goals', async ({ page }) => {
  await start(page, shops(2)); await expect(page.locator('#tabs button')).toHaveCount(2);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); const other = await page.context().newPage(); await start(other, shops(3)); await tab(other, 'Book');
  await expect(other.getByRole('heading', { name: 'Goals' })).toBeVisible(); await expect(other.getByRole('tab')).toHaveCount(0); await expect(other.locator('#goal')).toHaveCount(0); await expect(other.locator('.pinned')).toHaveCount(2); await expect(other.locator('.wait')).toContainText('1 h');
});

test('every goal shows what it pays and how far along it is in the same way', async ({ page }) => {
  await start(page, shops(3)); await expect(page.locator('#goal .cash')).toHaveText('$2,500'); await expect(page.locator('#goal .fame')).toHaveText('40'); await expect(page.locator('#goal .meter')).toHaveText('0 of 3'); await tab(page, 'Book');
  for (const goal of await page.locator('.guide, .pinned').all()) { await expect(goal.locator('.cash')).toHaveText(/^\$/); await expect(goal.locator('.fame')).toHaveText(/\d/); }
  const tubas = page.locator('.pinned', { hasText: 'Sell 30 tubas' }), party = page.locator('.pinned', { hasText: 'Play at the backyard party' }); await expect(tubas.locator('.meter')).toHaveText(/^\d+ of 30$/); await expect(party.locator('.meter')).toHaveCount(0);
});

test('a side goal is played, claimed and replaced', async ({ page }) => {
  await start(page, shops(3)); await tab(page, 'Book'); await page.locator('.pinned', { hasText: 'backyard party' }).click(); await expect(page.locator('#sheet .say')).toContainText('graph'); await fits(page); await page.getByRole('button', { name: 'To the band' }).click();
  await expect(page.locator('#tabs .on')).toHaveText('Band'); await page.getByRole('button', { name: 'Play a show' }).click(); await page.getByRole('button', { name: /^Go to the backyard party/ }).click(); await skip(page); await page.getByRole('button', { name: 'They are back!' }).click(); await page.getByRole('button', { name: 'Unload the van' }).click();
  await expect(page.locator('#tabs button', { hasText: 'Book' }).getByLabel('is ready')).toBeVisible(); await tab(page, 'Book'); const done = page.locator('.pinned.done'), { cash } = await saved(page); await expect(done).toContainText('Claim'); await expect(done.locator('.cash')).toHaveText('$1,500');
  await done.click(); await expect(done).toHaveCount(0); const s = await saved(page); expect(s.cash).toBeGreaterThanOrEqual(cash + 1500); expect(s.board.notes[0]).toMatchObject({ was: 'venue' }); await expect(page.locator('.wait')).toContainText('h');
  await skip(page); await expect(page.locator('.wait')).toHaveCount(0); await expect(page.locator('.pinned')).toHaveCount(3);
});

test('a goal can be turned down, or leads to its shop', async ({ page }) => {
  await start(page, shops(3)); await tab(page, 'Book'); const tubas = page.locator('.pinned', { hasText: 'Sell 30 tubas' }); await tubas.click(); await page.getByRole('button', { name: 'To the shop' }).click(); await expect(page.locator('#tabs .on')).toHaveText('Shop');
  await tab(page, 'Book'); await tubas.click(); await page.getByRole('button', { name: 'No thanks' }).click(); await expect(tubas).toHaveCount(0); await expect(page.locator('.wait')).toHaveCount(2); expect((await saved(page)).board.notes[1]).toMatchObject({ was: 'sell' });
});

test('somebody on the street waits with a request, also after a reload, and it goes on the board', async ({ page }) => {
  await start(page, s => { shops(3)(s); s.board.caller = 'foghorn'; s.depts.forEach(d => d.shelves.forEach(x => { x.stock = 0; })); }); await page.reload(); await page.waitForTimeout(300);
  await skip(page); expect((await saved(page)).board.caller).toBe('foghorn');
  // the camera goes to the shop next door, where the person stands
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Fix Percussion', exact: true }).click(); await page.waitForTimeout(1500);
  await expect(async () => { if (await page.locator('#sheet').count()) await page.keyboard.press('Escape'); await tapStreet(page, 14, -5); await expect(page.getByRole('heading', { name: 'The lighthouse keeper' })).toBeVisible({ timeout: 400 }); }).toPass({ timeout: 25_000 });
  await fits(page); await page.getByRole('button', { name: 'Pin it up' }).click(); await tab(page, 'Book'); await expect(page.locator('.pinned.request')).toContainText('Repair 5 things at ' + named('Brass')); await expect(page.locator('.pinned.request .cash')).toHaveText('$4,500');
  expect((await saved(page)).board).toMatchObject({ caller: null, request: { of: 'foghorn', have: 0 } }); await page.locator('.pinned.request').click(); await page.getByRole('button', { name: 'No thanks' }).click(); await expect(page.locator('.pinned.request')).toHaveCount(0);
});
