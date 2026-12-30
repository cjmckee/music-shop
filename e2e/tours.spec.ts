import type { Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GOALS } from '../src/content/goals.ts';
import { VENUES } from '../src/content/venues.ts';
import { arrange, formBand, lineup } from '../src/sim/band.ts';
import { fameLevel, newDept, type State } from '../src/sim/state.ts';
import { leave } from '../src/sim/tours.ts';
import { expect, press, saved, start, tapStreet, test } from './play.ts';

// Tours, the postcards that come from them, and Fame Levels without an end.

/** Everybody is in the band and every venue but the last is open. */
const famous = (s: State) => {
  s.fame = 9e6; s.cash = 3e7; s.stats.helped = 40; s.goal.index = GOALS.length; s.depts.push(...DEPARTMENTS.slice(1).map(d => newDept(d.id, 8))); s.depts.forEach(d => { d.staff = 0; d.shelves.forEach(x => { x.open = true; x.stock = 200; x.grade = 3; }); });
  formBand(s, 'Test'); const b = s.band!; b.spots = 6; b.venues = 10; b.stats.shows = 30; b.goal = 99; b.gear = { bus: 3, amps: 5, posters: 5, rhymes: 0, tape: 0 }; b.slots = 5; b.songs = ['Mild Thunder', 'The Fridge Hum', 'Soup Weather', 'Goose on a Train', 'Left Sock'].map(name => ({ name, stars: 5, plays: 0 })); b.members.forEach(m => { m.skill = 5; }); arrange(s, lineup(s, null));
};
const tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name }).click();
const fits = async (page: Page) => expect(await page.locator('#sheet').evaluate(e => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth].map(n => Math.max(0, n)))).toEqual([0, 0]);
/** The band is this close to a point on the way: .5 for the postcard, 0 for home. */
const nearly = (s: State, route: string, left: number) => { famous(s); leave(s, route); s.band!.tour!.left = s.band!.tour!.total * left + 2; };

test('a tour, from choosing it to the first postcard in the Book', async ({ page }) => {
  await start(page, famous); await tab(page, 'Band'); await page.getByRole('button', { name: 'Play a show' }).click();
  await expect(page.getByRole('tab')).toHaveText(['Shows', 'Tours']); await expect(page.locator('#sheet .venue h3')).toContainText(['County fair', 'Concert hall', 'Stadium', 'Radio session', 'Festival', 'Corner bar']); await page.getByRole('tab', { name: 'Tours' }).click(); await fits(page);
  await expect(page.locator('#sheet .route')).toHaveCount(3); await page.getByRole('button', { name: 'Go on tour: Around the lake, 2 h' }).click();
  // the way there hangs in the empty garage, and no button changes place
  await tab(page, 'Band'); await expect(page.locator('#scene .trip')).toContainText('Around the lake'); await expect(page.getByRole('button', { name: /^On tour, / })).toBeDisabled(); await expect(page.locator('.band .two').first().locator('button')).toHaveCount(2); await expect(page.locator('.band .loud')).toBeVisible(); await expect(page.locator('.band .genre')).toBeVisible(); await expect(page.getByRole('button', { name: 'Play a show' })).toHaveCount(0); await expect(page.getByRole('button', { name: 'Write a song' })).toBeVisible();
  // half way, something is in the mailbox
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Skip waits' }).click(); await page.keyboard.press('Escape'); await expect.poll(async () => (await saved(page)).band!.cards.lake).toBe(1); await page.waitForTimeout(400); await tab(page, 'Shop'); await press(page, 'Mailbox'); await expect(page.getByRole('heading', { name: 'Around the lake' })).toBeVisible(); await fits(page); await page.getByRole('button', { name: 'Into the Book' }).click();
  await expect(page.getByRole('tab', { name: 'Postcards' })).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('[data-card]')).toHaveCount(1); await page.locator('[data-card]').click(); await expect(page.locator('#sheet .mail')).toBeVisible(); await expect(page.getByRole('button', { name: 'Into the Book' })).toHaveCount(0);
  expect((await saved(page)).band!.mail).toEqual([]);
});

test('the band comes back with a postcard and the pay', async ({ page }) => {
  await start(page, s => { nearly(s, 'coast', 0); s.band!.tour!.mailed = true; s.band!.cards.coast = 3; }); const { cash, fame } = (await saved(page)).band!.tour!;
  await tab(page, 'Band'); await page.getByRole('button', { name: 'They are back!' }).click({ timeout: 6000 }); await expect(page.getByRole('heading', { name: 'The band is back!' })).toBeVisible(); await expect(page.locator('#sheet .mail')).toContainText('cardboard'); await fits(page);
  // the pay lifts them over several levels, which can wait until the bus is empty
  await page.getByRole('button', { name: 'Unload the bus' }).click(); await expect(page.getByRole('heading', { name: /Fame level \d+!/ })).toBeVisible(); await fits(page); await page.getByRole('button', { name: 'Wave to everybody' }).click(); await expect(page.locator('#sheet')).toHaveCount(0);
  const s = await saved(page); expect(s.level).toBe(fameLevel(s.fame)); expect(s.fame).toBeGreaterThanOrEqual(9e6 + fame); expect(cash).toBeGreaterThan(0); expect(s.band).toMatchObject({ tour: null, cards: { coast: 4 }, stats: { tours: 1 } }); expect(s.band!.songs[0]!.plays).toBe(1);
  await page.reload(); await page.waitForTimeout(500); await expect(page.locator('#sheet')).toHaveCount(0);
});

test('six people who get better at once have their skill apart from each other, and all in the panel', async ({ page }) => {
  await start(page, s => { nearly(s, 'coast', 0); const b = s.band!; b.tour!.mailed = true; b.members.forEach(m => { m.skill = 4; m.practice = 12.9; }); }); await tab(page, 'Band'); await page.getByRole('button', { name: 'They are back!' }).click({ timeout: 6000 }); await expect(page.locator('.grew .pips')).toHaveCount(6); await page.waitForTimeout(400);
  const gaps = await page.locator('.grew').evaluate(e => { const box = e.getBoundingClientRect(), all = [...e.querySelectorAll('.pips')].map(p => p.getBoundingClientRect()); return [all[0]!.left - box.left, ...all.slice(1).map((r, i) => r.left - all[i]!.right), box.right - all.at(-1)!.right]; }); for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(3); expect(await page.locator('#sheet').evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
});

test('the mailbox beside the garage can be tapped', async ({ page }) => {
  await start(page, s => nearly(s, 'lake', .5)); await expect.poll(async () => (await saved(page)).band!.mail.length, { timeout: 15_000 }).toBe(1); await page.waitForTimeout(500);
  // it can be seen from the first shop
  await tapStreet(page, 1, 40); await expect(page.locator('#sheet .mail')).toContainText('lake is very round');
});

test('every page of the Book fits, with all the postcards', async ({ page }) => {
  await start(page, s => { famous(s); const b = s.band!; b.cards = { lake: 6, coast: 6, long: 6 }; b.kept = [{ name: 'Crumbs', stars: 3 }]; s.finds.owned = ['tuba']; }); await tab(page, 'Book');
  await expect(page.getByRole('tab')).toHaveText(['Goals', 'Finds', 'Albums', 'Postcards']); expect(await page.getByRole('tab').evaluateAll(all => all.map(e => Math.max(0, e.scrollWidth - e.clientWidth)))).toEqual([0, 0, 0, 0]);
  await page.getByRole('tab', { name: 'Postcards' }).click(); await expect(page.locator('[data-card]')).toHaveCount(18);
  for (let i = 0; i < 18; i++) { await page.locator('[data-card]').nth(i).click(); await fits(page); await page.keyboard.press('Escape'); }
});

test('the biggest venues fit on the list, and say how many people come', async ({ page }) => {
  await start(page, s => { famous(s); s.band!.venues = VENUES.length; }); await tab(page, 'Band'); await page.getByRole('button', { name: 'Play a show' }).click();
  for (const [name, crowd] of [['Radio session', '500k'], ['Festival', '1M']] as const) { const row = page.locator('#sheet .venue', { hasText: name }); await expect(row).toContainText(crowd); expect(await row.evaluate(e => { const [a, b] = [e.querySelector('.stars')!.getBoundingClientRect(), [...e.querySelectorAll('.rating>*')].at(-1)!.getBoundingClientRect()]; return b.left - a.right; })).toBeGreaterThanOrEqual(0); }
});

test('an older venue is on the list while a goal asks for it, and can be scrolled to', async ({ page }) => {
  await start(page, s => { famous(s); s.board.next = 1e5; s.board.notes = [{ kind: 'venue', of: 'yard', have: 0 }, { left: 9000, was: null }, { left: 9000, was: null }]; }); await tab(page, 'Band'); await page.getByRole('button', { name: 'Play a show' }).click();
  await expect(page.locator('#sheet .venue h3')).toHaveText(['County fair', 'Concert hall', 'Stadium', 'Radio session', 'Festival', 'Backyard party', 'Corner bar']); await page.getByRole('button', { name: /^Go to the backyard party/ }).tap(); await expect(page.locator('#sheet')).toHaveCount(0); expect((await saved(page)).band!.show!.venue).toBe('yard');
});

test('the first tour opens with 4 stars at the music club', async ({ page }) => {
  await start(page, s => { famous(s); const b = s.band!; b.venues = 5; b.show = { venue: 'club', stars: 4, songs: [], total: 60, left: 0 }; }); await tab(page, 'Band'); await page.getByRole('button', { name: 'They are back!' }).click();
  await expect(page.locator('.fresh', { hasText: 'Town hall' })).toBeVisible(); await expect(page.locator('.fresh', { hasText: 'Around the lake' })).toContainText('Tour, 2 h'); await fits(page); await page.getByRole('button', { name: 'Unload the van' }).click();
  await page.getByRole('button', { name: 'Play a show' }).click(); await page.getByRole('tab', { name: 'Tours' }).click(); await expect(page.getByRole('button', { name: 'Opens after 4 stars at the county fair' })).toBeDisabled(); await expect(page.getByRole('button', { name: 'Opens after 4 stars at the stadium' })).toBeDisabled(); await fits(page);
  await expect(page.getByRole('button', { name: /^Go on tour: Around the lake/ })).toBeEnabled();
});
