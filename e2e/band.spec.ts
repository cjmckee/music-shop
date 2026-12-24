import { expect, press, saved, start, tapStreet, test } from './play.ts';
import { newDept, type State } from '../src/sim/state.ts';

/** Fame level 5 with both shops open, so there is a noise in the garage. */
const noisy = (s: State) => { s.cash = 6000; s.fame = 760; s.depts.push(newDept('percussion', 8)); s.stats.helped = 40; s.goal.index = 18; };

test('from a strange noise to the Band tab', async ({ page }) => {
  await start(page, noisy);
  await expect(page.locator('#tabs')).toHaveCount(0);
  await expect(page.locator('#goal')).toContainText('Find out what that noise is');
  await page.locator('#goal').click();
  await page.waitForTimeout(1200);
  await tapStreet(page, -50, 20, -112);
  await expect(page.getByRole('heading', { name: 'Caught jamming!' })).toBeVisible();
  const name = page.getByLabel('Name the band'), welcome = page.getByRole('button', { name: 'Welcome to the garage' }), first = await name.inputValue();
  await page.getByRole('button', { name: 'Random' }).click();
  expect(await name.inputValue()).not.toBe(first);
  await name.fill('   '); await expect(welcome).toBeDisabled();
  await name.fill('<b>Moe & Co</b> 🎸'); await welcome.click();
  await expect(page.getByRole('heading', { name: '<b>Moe & Co</b> 🎸' })).toBeVisible();
  await expect(page.locator('#goal')).toContainText('Play your first show');
  await expect(page.locator('.band')).toContainText('Sound 4');
  expect((await saved(page)).cash).toBeGreaterThanOrEqual(6500);
  await page.reload();
  await expect(page.locator('#goal')).toContainText('Start selling drum kits');
  await page.getByRole('button', { name: 'Band' }).click();
  await expect(page.getByRole('heading', { name: '<b>Moe & Co</b> 🎸' })).toBeVisible();
});

test('the street carries on behind the Band tab', async ({ page }) => {
  await start(page, s => { noisy(s); s.depts[0]!.shelves[0]!.stock = 50; });
  await press(page, 'Garage'); await page.getByRole('button', { name: 'Welcome to the garage' }).click();
  const before = (await saved(page)).stats.sold;
  await expect.poll(async () => (await saved(page)).stats.sold, { timeout: 20_000 }).toBeGreaterThan(before);
  await page.getByRole('button', { name: 'Shop', exact: true }).click();
  await expect(page.locator('#street')).toBeVisible();
  await expect(async () => { await press(page, 'Help a customer'); await expect(page.locator('.say')).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 25_000 });
});
