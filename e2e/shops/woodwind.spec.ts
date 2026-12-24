import { broken, expect, repairs, saved, start, test } from '../play.ts';

test('a squeak: tap the hole that hisses, not one that sings', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Woodwind', 'It squeaks');
  await expect(page.locator('.puff')).toBeVisible();
  await page.getByRole('button', { name: /it hisses/ }).click();
  await expect(page.locator('.pay')).toContainText('+$200');
  await expect(page.locator('.tube .right')).toHaveCount(1);
  await page.getByRole('button', { name: 'Done' }).click();
  await broken(page, 'Woodwind', 'It squeaks');
  await page.locator('.tube button:not([aria-label*=hisses])').first().click();
  await expect(page.locator('.pay')).toContainText('+$50');
  expect((await saved(page)).depts[3]!.fixed).toBe(2);
});
