import { formBand } from '../src/sim/band.ts';
import { newDept } from '../src/sim/state.ts';
import { broken, expect, press, repairs, saved, start, test, named } from './play.ts';

test('a musician at the top of their skill signs their favorite, and can play it', async ({ page }) => {
  await start(page, s => { s.cash = 60_000; s.fame = 760; s.goal.index = 99; s.depts.push(newDept('percussion', 8)); formBand(s, 'Test'); s.band!.members[0]!.skill = 5; s.depts[0]!.shelves.forEach(x => { x.open = true; x.stock = 40; x.grade = 3; }); });
  await press(page, 'Manage ' + named('Strings')); await page.getByRole('tab', { name: 'Upgrades' }).click();
  await expect(page.locator('.row').first()).toContainText(/Signed by Dot\$72.*\$108/); await expect(page.locator('.row').nth(1)).toContainText('Maxed');
  await page.getByRole('button', { name: 'Get the Ukulele signed, $3,200' }).click();
  await expect(page.locator('.row').first()).toContainText('Maxed'); await expect(page.locator('.row').first()).toContainText('$108');
  await page.getByRole('button', { name: 'Close' }).click(); await page.locator('#tabs button', { hasText: 'Band' }).click();
  await press(page, 'Dot'); await page.getByRole('button', { name: 'Signed Ukulele, Sound 10' }).click();
  await expect(page.getByRole('img', { name: 'Now: Signed Ukulele, Sound 10' })).toBeVisible();
  const s = await saved(page); expect([s.depts[0]!.shelves[0]!.grade, s.band!.members[0]!.grade]).toEqual([4, 4]);
});

test('a signed harp can still be repaired', async ({ page }) => {
  await start(page, s => { repairs(s); s.depts[7]!.shelves.forEach(x => { x.grade = 3; }); s.depts[7]!.shelves[2]!.grade = 4; s.depts[7]!.shelves.forEach((x, i) => { x.open = i != 1; }); });
  await broken(page, 'Orchestra', 'A string snapped'); await expect(page.locator('.job')).toBeVisible();
});
