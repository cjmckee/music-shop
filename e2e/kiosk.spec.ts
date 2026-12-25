import { PRODUCTS } from '../src/content/departments.ts';
import { GOALS } from '../src/content/goals.ts';
import { expect, press, saved, start, street, tapStreet, test } from './play.ts';

test('the kiosk is found past the garage, and works for every shop', async ({ page }) => {
  await start(page, s => { street(s); s.fame = 0; s.depts.splice(2); s.goal.index = GOALS.findIndex(g => g.text == 'Buy something at the kiosk'); });
  await page.locator('#goal').click(); await page.waitForTimeout(1500);
  await tapStreet(page, -144, 40, -1);
  await expect(page.getByRole('heading', { name: 'Every shop' })).toBeVisible();
  await expect(page.locator('.row').first()).toContainText(/\+20%.*\+30% tip/);
  for (const name of ['Snacks, $5,000', 'Benches, $8,000', 'Street lamps, $15,000']) await page.getByRole('button', { name: `Upgrade: ${name}` }).click();
  await expect(page.locator('.row').nth(2)).toContainText(/6 h.*8 h/);
  expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  expect((await saved(page)).kiosk).toEqual({ snacks: 1, benches: 1, lamps: 1 });
  await page.keyboard.press('Escape'); await page.locator('#goal.done').click(); await expect(page.locator('#goal')).toContainText('Raise 3 instruments to Pro');
  // the tip shows when it is earned
  await expect(async () => { await press(page, 'Help a customer'); await expect(page.locator('.pick').first()).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 30_000 });
  const clue = (await page.locator('.say').innerText()).trim(), wanted = Object.values(PRODUCTS).find(p => p.clues.includes(clue))!;
  await page.locator(`[data-item=${wanted.id}]`).click();
  await expect(page.locator('.pay')).toContainText(`+$${Math.round(wanted.sell * 1.3)}+30%`);
});

test('there is no kiosk on opening day, and lamps keep the shops open for longer', async ({ page }) => {
  await start(page, s => { s.seen -= 24 * 3600_000; s.kiosk.lamps = 2; });
  await expect(page.locator('#sheet')).toContainText('after 8 hours'); await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Kiosk' })).toHaveCount(0);
});
