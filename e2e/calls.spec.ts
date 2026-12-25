import { expect, saved, start, tapStreet, test } from './play.ts';
import { newDept } from '../src/sim/state.ts';

test('a bubble at the edge of the screen goes to the shop where a crate waits', async ({ page }) => {
  await start(page, s => { s.depts.push(newDept('percussion', 5)); s.depts[1]!.shelves[0]!.crate = 15; });
  const street = (await page.locator('#street').boundingBox())!;
  // both phones draw the street at two CSS pixels to one of the game's own
  await page.touchscreen.tap(street.x + street.width - 40, street.y + Math.max(40, street.height / 2 - 46 - 111) * 2 + 28);
  await page.waitForTimeout(1500); await tapStreet(page, 170 + 27, 20, 1);
  await page.reload(); await expect.poll(async () => (await saved(page)).depts[1]!.shelves[0]!.crate).toBe(0);
});
