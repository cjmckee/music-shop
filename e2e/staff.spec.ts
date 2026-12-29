import { GOALS } from '../src/content/goals.ts';
import { expect, press, saved, start, street, tapStreet, test, named } from './play.ts';
import type { State } from '../src/sim/state.ts';

/** Three shops, everybody asleep, and nothing on the street in front of the counter. */
const three = (s: State) => { street(s); s.depts.splice(3); s.goal.index = GOALS.findIndex(g => g.text == 'Wake somebody up'); s.depts[0]!.shelves[0]!.stock = 0; };

test('somebody asleep at the counter is hired with a tap, and restocks by themselves', async ({ page }) => {
  await start(page, three);
  await expect(page.locator('#goal')).toContainText('Wake somebody up');
  // a customer at the last spot wins the tap, so this one lands behind them
  await tapStreet(page, 128, 24);
  await expect(page.getByRole('tab', { name: 'Staff' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sheet')).toContainText('Theo');
  await page.getByRole('button', { name: 'Hire Theo, $2,500' }).click();
  await expect(page.getByRole('button', { name: 'Hired' })).toBeDisabled();
  await page.getByRole('button', { name: 'Train Theo, $2,000' }).click();
  await expect(page.locator('#sheet')).toContainText('restocks');
  await expect(page.getByRole('button', { name: 'Train Theo, $3,200' })).toBeVisible();
  expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Close' }).click();
  await expect.poll(async () => { const { stats, depts } = await saved(page); return [stats.ordered > 0, stats.unpacked > 0, depts[0]!.shelves[0]!.crate, depts[0]!.staff]; }, { timeout: 25_000 }).toEqual([true, true, 0, 1]);
  await page.locator('#goal').click();
  await expect(page.locator('#goal')).not.toContainText('Wake somebody up');
});

test('there is nobody to hire before the third shop', async ({ page }) => {
  await start(page, s => { three(s); s.depts.splice(2); });
  await tapStreet(page, 128, 24);
  await expect(page.getByRole('heading', { name: named('Strings') })).toBeVisible(); await expect(page.getByRole('tab')).toHaveCount(2);
  await expect(page.getByRole('button', { name: /^Staff/ })).toHaveCount(0);
});

test('the report says who restocked while the player was away', async ({ page }) => {
  await start(page, s => { three(s); s.depts[1]!.staff = 2; s.depts[2]!.staff = 0; s.seen -= 3 * 3600_000; });
  await expect(page.getByRole('img', { name: 'Nan restocked 2 times' })).toBeVisible(); await expect(page.locator('.crew span')).toHaveCount(1);
  await page.getByRole('button', { name: 'Open the shop' }).click();
  await press(page, 'Staff: Juno'); await expect(page.locator('#sheet')).toContainText('Juno');
});

test('a second van takes the place of the faster one, and brings two things at once', async ({ page }) => {
  await start(page, s => { three(s); s.depts[0]!.upgrades.van = 4; s.depts[0]!.shelves.forEach(x => { x.open = true; }); });
  await press(page, 'Manage ' + named('Strings')); await page.getByRole('tab', { name: 'Upgrades' }).click();
  await page.getByRole('button', { name: /Upgrade: Faster van/ }).click();
  await page.getByRole('button', { name: 'Buy a second van, $12,000' }).click();
  await expect(page.getByRole('button', { name: /second van|Faster van/ })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Stock' }).click();
  await page.getByRole('button', { name: /^Order/ }).nth(1).click(); await page.getByRole('button', { name: /^Order/ }).nth(1).click();
  await expect(page.getByRole('button', { name: /On its way/ })).toHaveCount(2); await expect(page.getByRole('button', { name: /^Order/ })).toBeDisabled();
  expect((await saved(page)).depts[0]!.orders.map(o => o.shelf)).toEqual([1, 2]);
});
