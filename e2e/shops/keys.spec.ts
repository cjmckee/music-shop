import type { Page } from '@playwright/test';
import { broken, expect, repairs, saved, start, test } from '../play.ts';

const keys = (page: Page) => page.locator('.keybed button');
/** Plays along until one key stays down, and says which. */
async function findStuck(page: Page) {
  for (let i = 0; i < await keys(page).count(); i++) { await keys(page).nth(i).click(); if (await page.locator('.keybed .jam').count()) return i; }
  throw new Error('no key is stuck');
}
/** Drags a key up by this much, in small steps like a thumb. */
async function drag(page: Page, i: number, up: number) {
  const r = (await keys(page).nth(i).boundingBox())!, x = r.x + r.width / 2, y = r.y + r.height - 20;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 3, y - up, { steps: 5 }); await page.mouse.up();
}

test('a stuck key: play along, then pull up the one that stays down', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Keys', 'A key is stuck');
  const i = await findStuck(page);
  await expect(page.locator('.keybed .down')).toHaveCount(0); // the good ones came back up
  await drag(page, i, 20);
  await expect(page.locator('.pay')).toContainText('+$420');
  await expect(page.locator('.found img')).toHaveCount(1);
  expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Done' }).click();

  // a good key takes a longer pull, and then it snaps
  await broken(page, 'Keys', 'A key is stuck');
  const good = (await findStuck(page)) == 1 ? 2 : 1;
  await drag(page, good, 20);
  await expect(page.locator('.pay')).toHaveCount(0);
  await drag(page, good, 60);
  await expect(page.locator('.pay')).toContainText('+$105');
  await expect(page.locator('.found')).toHaveCount(0);
  expect((await saved(page)).depts[4]!.fixed).toBe(2);
});

test('a stuck key without dragging: tap it again, or use the keyboard', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Keys', 'A key is stuck');
  await keys(page).nth(await findStuck(page)).tap();
  // the same tap must not press the button that appears under the finger
  await page.waitForTimeout(400);
  await expect(page.locator('.pay')).toContainText('+$420');
  await page.getByRole('button', { name: 'Done' }).click();

  await broken(page, 'Keys', 'A key is stuck');
  await keys(page).first().focus();
  for (let i = 0; i < 7; i++) { await page.keyboard.press('Enter'); if (await page.locator('.keybed .jam').count()) break; await page.keyboard.press('ArrowRight'); }
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.pay')).toContainText('+$420');
});

test('a slide across the keys plays them all and snaps none', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Keys', 'A key is stuck');
  const a = (await keys(page).first().boundingBox())!, b = (await keys(page).last().boundingBox())!;
  await page.mouse.move(a.x + 20, a.y + 90); await page.mouse.down(); await page.mouse.move(b.x + 20, b.y + 70, { steps: 40 }); await page.mouse.up();
  await expect(page.locator('.keybed .jam')).toHaveCount(1);
  await expect(page.locator('.pay')).toHaveCount(0);
});
