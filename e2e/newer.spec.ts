import type { Page } from '@playwright/test';
import { toCode } from '../src/sim/save.ts';
import { newGame, SAVE_VERSION } from '../src/sim/state.ts';
import { expect, saved, start, test } from './play.ts';

// A copy of the game that is older than the save must never write over it.

const SAVE = 'music-shop-save';
/** As the next version might write it. */
const newer = () => JSON.stringify({ ...newGame(Date.now() + 1000), v: SAVE_VERSION + 1, cash: 98765, finds: ['kazoo'] });
const stored = (page: Page) => page.evaluate(key => localStorage.getItem(key), SAVE);
const store = (page: Page, value: string) => page.evaluate(([key, value]) => localStorage.setItem(key!, value!), [SAVE, value]);
const update = (page: Page) => page.getByRole('button', { name: 'Update', exact: true });
/** Longer than the time between two saves. */
const A_WHILE = 6500;

test('opening on a newer save leaves it alone, and Update gets the version that can read it', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('#cash')).toBeVisible();
  const save = newer();
  // written as the page closes, after its own last save
  await page.addInitScript(([key, value]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(key!, value!); } }, [SAVE, save]);
  await page.reload();
  await expect(update(page)).toBeVisible(); await expect(page.locator('#hud')).toHaveCount(0);
  await page.waitForTimeout(A_WHILE); expect(await stored(page)).toBe(save);
  await page.reload(); await expect(update(page)).toBeVisible(); expect(await stored(page)).toBe(save);
  expect(await page.evaluate(() => localStorage.getItem('music-shop-save-unreadable'))).toBeNull();
  // the new version is this one, once the save is one it knows
  await store(page, JSON.stringify({ ...JSON.parse(save), v: SAVE_VERSION }));
  await update(page).click();
  await expect(page.locator('#cash')).toContainText('98,765');
});

test('a tab left open stops at its next save when another tab has a newer version', async ({ page, context }) => {
  await start(page, s => { s.cash = 777; });
  const other = await context.newPage();
  await other.goto('/'); await expect(other.locator('#cash')).toContainText('777');
  const save = newer(); await store(other, save);
  for (const p of [page, other]) await expect(update(p)).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(A_WHILE); await other.close(); expect(await stored(page)).toBe(save);
});

test('coming back to a hidden tab finds the newer save and stops', async ({ page }) => {
  await start(page, s => { s.cash = 777; });
  const hide = (hidden: boolean) => page.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  await hide(true); const save = newer(); await store(page, save); await hide(false);
  await expect(update(page)).toBeVisible({ timeout: 1000 }); await hide(true);
  expect(await stored(page)).toBe(save);
});

test('a save code from a newer version offers the update', async ({ page }) => {
  await start(page, s => { s.cash = 777; });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByLabel('Paste a save code').fill(toCode({ ...newGame(0), v: SAVE_VERSION + 1 }));
  await expect(page.locator('.warn')).toContainText('newer version');
  await update(page).click();
  await expect(page.locator('#sheet')).toHaveCount(0); await expect(page.locator('#cash')).toContainText('777');
  expect((await saved(page)).v).toBe(SAVE_VERSION);
});
