import type { Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { FINDS, FOUND } from '../src/content/finds.ts';
import { GOALS } from '../src/content/goals.ts';
import { arrange, formBand, lineup } from '../src/sim/band.ts';
import { newDept, type State } from '../src/sim/state.ts';
import { plugIn } from '../tests/help.ts';
import { expect, named, saved, start, tapStreet, test } from './play.ts';

const who = (s: State, id: string) => s.band!.members.find(m => m.id == id)!;
/** Everything is open, and the band is good. */
const late = (s: State) => {
  s.fame = 1e6; s.cash = 3e7; s.stats.helped = 40; s.goal.index = GOALS.length - 1; s.depts.push(...DEPARTMENTS.slice(1).map(d => newDept(d.id, 8))); s.depts.forEach(d => { d.staff = 0; d.shelves.forEach(x => { x.open = true; x.stock = 200; x.grade = 3; }); });
  formBand(s, 'Test'); const b = s.band!; b.spots = 6; b.venues = 8; b.stats.shows = 1; b.goal = 99; plugIn(b); b.slots = 5; b.songs = ['Mild Thunder', 'The Fridge Hum', 'Soup Weather', 'Goose on a Train', 'Left Sock'].map(name => ({ name, stars: 5, plays: 0 })); b.members.forEach(m => { m.skill = 5; }); arrange(s, lineup(s, null));
  // nobody asks for a show, which would add a venue to the list
  s.board.notes = s.board.notes.map(() => ({ left: 3600, was: null })); s.board.next = 3600;
};
const tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name }).click();
const press = async (page: Page, name: string) => { await page.getByRole('button', { name, exact: true }).focus(); await page.keyboard.press('Enter'); };
const fits = async (page: Page) => expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
/** Lifts one thing after another until the treasure turns up. */
async function digUp(page: Page) {
  while (!await page.locator('.junk .hit').count()) await page.locator('[data-cell]:enabled').first().click({ timeout: 3000 });
  await expect(page.locator('.junk .hit')).toHaveCount(1); await expect(page.getByRole('heading', { name: 'Found it!' })).toBeVisible();
}

test('the review says which table packed up, and only when one did', async ({ page }) => {
  const back = (market: string | null) => (s: State) => { late(s); s.finds.market = market; s.band!.show = { venue: 'bar', stars: 4, songs: [], total: 60, left: 0 }; }, row = page.locator('.fresh', { hasText: 'Flea market' });
  await start(page, back('clearance')); await tab(page, 'Band'); await page.getByRole('button', { name: 'They are back!' }).click(); await expect(row).toContainText('Shoebox'); await expect(row).toContainText('The Garage clearance packed up.');
  if (process.env.SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: `${process.env.SHOTS}/packed-${page.viewportSize()!.width}.png`, scale: 'css' }); }
  expect(await row.evaluate(e => [e, ...e.querySelectorAll('*')].some(x => x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && !x.closest('.flyer')))).toBe(false); await fits(page);
});
test('a good show brings the flea market, and what is dug up goes into the Book', async ({ page }) => {
  await start(page, late); await expect(page.locator('#tabs button')).toHaveCount(3); await tab(page, 'Band'); await page.getByRole('button', { name: 'Play a show' }).click();
  await expect(page.getByAltText('Brings the flea market: Estate sale')).toBeVisible(); await expect(page.locator('.venue .flyer .px+.px')).toHaveCount(4);
  await page.getByRole('button', { name: /^Go to the corner bar/ }).click(); await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Skip waits' }).click();
  await page.getByRole('button', { name: 'They are back!' }).click(); await expect(page.locator('.fresh', { hasText: 'Flea market' })).toContainText('Shoebox'); await page.getByRole('button', { name: 'Unload the van' }).click();
  // a dot leads to the street, and the goal along it
  await expect(page.locator('#tabs button', { hasText: 'Shop' }).getByLabel('is ready')).toHaveCount(1);
  await expect(page.locator('#goal')).toHaveCount(0); await tab(page, 'Book'); await expect(page.locator('.pages')).toHaveCount(0); await expect(page.locator('[data-guide=book]')).toContainText('Find something at the flea market'); await page.locator('[data-guide=book]').click(); await expect(page.locator('#tabs .on')).toHaveText('Shop'); await expect(page.locator('#goal')).toContainText('concert harp'); await page.waitForTimeout(1200); await tapStreet(page, -330 + 48, 12, 'market');
  await expect(page.getByRole('heading', { name: 'Flea market' })).toBeVisible(); await expect(page.locator('.rarity')).toHaveText('Common'); const { cash } = await saved(page);
  await page.getByRole('button', { name: /^Dig/ }).click(); await expect(page.locator('[data-cell]')).toHaveCount(25); await fits(page); expect((await saved(page)).cash).toBeLessThan(cash - 49_000);
  // half way through, the game is closed. The table is paid for
  if (!await page.locator('.junk .hit').count()) { await page.reload(); await page.waitForTimeout(300); await press(page, 'Flea market'); await expect(page.locator('#sheet .act')).toHaveText('Dig'); await page.locator('#sheet .act').click(); }
  await digUp(page); await fits(page); await expect(page.locator('.rarity')).toHaveText('Common');
  const s = await saved(page), find = FINDS.find(f => f.product == s.finds.owned[0])!; expect(s.finds).toMatchObject({ market: null, paid: false }); await expect(page.locator('#sheet')).toContainText(find.line);
  await page.locator('[data-place=window]').click(); await expect(page.locator('[data-place=window]')).toHaveAttribute('aria-pressed', 'true'); expect((await saved(page)).finds.windows).toEqual([find.product]);
  await page.getByRole('button', { name: 'Into the Book' }).click(); await expect(page.getByRole('tab', { name: 'Finds' })).toHaveAttribute('aria-selected', 'true'); await expect(page.locator('.book .locked')).toHaveCount(23);
  // the Book's goals pay one after the other, and the shop's stays where it was
  await expect(page.locator('.pages').getByLabel('is ready')).toBeVisible(); await page.getByRole('tab', { name: 'Goals' }).click(); const goal = page.locator('[data-guide=book]');
  for (const left of ['Put a find in a shop window', 'Find 12 things for the Book']) { await expect(goal).toContainText('$25,000'); await expect(goal).toContainText('Claim'); await goal.click(); await expect(goal).toContainText(left); }
  await expect(goal).toContainText('1 of 12'); expect((await saved(page)).goal.index).toBe(GOALS.length - 1); await tab(page, 'Shop'); await expect(page.locator('#goal')).toContainText('concert harp');
  await page.reload(); await tab(page, 'Book'); await page.getByRole('tab', { name: 'Finds' }).click(); await page.locator('[data-find]').click(); await expect(page.getByRole('heading', { name: find.name })).toBeVisible();
});

test('a find moves between its musician and the window, and the old instrument comes back', async ({ page }) => {
  await start(page, s => { late(s); s.finds.owned = FINDS.map(f => f.product); }); await tab(page, 'Book'); await page.getByRole('tab', { name: 'Finds' }).click(); await expect(page.locator('.book .locked')).toHaveCount(0); await expect(page.locator('.shelf>.top span')).toHaveText(['10 / 10', '8 / 8', '6 / 6']);
  expect(await page.locator('.book').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  await page.locator('[data-find=tuba]').click(); await fits(page); await page.locator('[data-place=band]').click(); let gus = who(await saved(page), 'gus'); expect(gus).toMatchObject({ product: 'tuba', grade: FOUND, spare: { product: 'tuba', grade: 3 } });
  await page.locator('[data-place=window]').click(); gus = who(await saved(page), 'gus'); expect([gus.grade, gus.spare]).toEqual([3, undefined]); await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByRole('button', { name: 'The Apology Tuba, in a window' })).toBeVisible();
  // the same from the band's side
  await tab(page, 'Band'); await press(page, 'Gus'); await expect(page.locator('.picks [data-item]')).toHaveCount(5); await fits(page); await page.locator('[data-item=find-trombone]').click(); await expect(page.getByRole('img', { name: /^Now: The Elevator Trombone/ })).toBeVisible();
  await page.locator('[data-item=find-tuba]').click(); const s = await saved(page); expect(s.finds.windows).toEqual([]); expect(who(s, 'gus')).toMatchObject({ product: 'tuba', grade: FOUND });
});

test('the name of every shop stays inside its button, also on a very narrow phone', async ({ page }) => {
  await start(page, s => { late(s); s.finds.owned = FINDS.map(f => f.product); }); await tab(page, 'Book'); await page.getByRole('tab', { name: 'Finds' }).click();
  for (const width of [page.viewportSize()!.width, 320]) { await page.setViewportSize({ width, height: page.viewportSize()!.height }); for (const d of DEPARTMENTS) {
    await page.locator(`[data-find=${d.products[0]!.id}]`).click(); await expect(page.locator('[data-place=window] .shop')).toHaveText(d.name);
    expect(await page.locator('[data-place=window]').evaluate(e => { const r = document.createRange(); r.selectNodeContents(e.querySelector('.shop')!); const t = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return Math.min(t.left - b.left, b.right - t.right); }), `${d.name} at ${width}`).toBeGreaterThan(5);
    await page.keyboard.press('Escape'); } }
});

test('a shop puts its finds in the window, also one a musician is playing', async ({ page }) => {
  await start(page, s => { late(s); s.finds.owned = ['trumpet', 'trombone', 'tuba']; s.finds.windows = ['trumpet']; Object.assign(who(s, 'gus'), { product: 'tuba', grade: FOUND, spare: { product: 'tuba', grade: 3 } }); s.depts[2]!.staff = 0; });
  await press(page, 'Manage ' + named('Strings')); await expect(page.getByRole('tab')).toHaveCount(3); await page.getByRole('button', { name: 'Close' }).click(); await press(page, 'Manage ' + named('Brass')); await page.getByRole('tab', { name: 'Window' }).click(); await fits(page); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/window-${page.viewportSize()!.width}.png` });
  const row = (id: string) => page.locator(`#sheet [data-find=${id}]`); await expect(row('trumpet').getByRole('button')).toBeDisabled(); await expect(row('tuba')).toContainText("Gus's Sound"); await row('tuba').getByRole('button').click();
  await expect(row('tuba').getByRole('button')).toHaveText('On display'); await expect(row('trumpet').getByRole('button')).toBeEnabled(); const s = await saved(page); expect(s.finds.windows).toEqual(['tuba']); expect(who(s, 'gus')).toMatchObject({ product: 'tuba', grade: 3 }); expect(who(s, 'gus').spare).toBeUndefined();
});

test('a table that costs too much waits, and an empty spot says how to bring it back', async ({ page }) => {
  await start(page, s => { late(s); s.cash = 100; s.finds.market = 'estate'; s.finds.owned = ['tuba']; s.depts.forEach(d => d.shelves.forEach(x => { x.stock = 0; })); }); await press(page, 'Flea market'); await expect(page.locator('#sheet .act')).toBeDisabled(); await expect(page.locator('#sheet .act')).toContainText('$20.00M'); await fits(page);
  await page.getByRole('button', { name: 'Close' }).click(); await tab(page, 'Book'); await page.getByRole('tab', { name: 'Finds' }).click(); await page.getByRole('button', { name: 'Not found yet' }).first().click(); await expect(page.locator('#toast')).toContainText('Shoebox');
});
