import type { Page } from '@playwright/test';
import { broken, expect, repairs, saved, start, test } from '../play.ts';

const JOB = 'It has been to a festival', wipe = (page: Page) => page.getByRole('button', { name: /Wipe the mud off the harmonica/ });

/** One finger on the picture, from corner to corner as shares of its size, until the job ends or the path does. */
async function rub(page: Page, path: [number, number][]) {
  const box = (await page.locator('.rub canvas').boundingBox())!, cdp = await page.context().newCDPSession(page), at = ([x, y]: [number, number]) => [{ x: box.x + x * box.width, y: box.y + y * box.height }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(path[0]!) });
  for (const [i, to] of path.entries()) {
    if (!i) continue; const from = path[i - 1]!;
    for (let k = 1; k <= 8; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at([from[0] + (to[0] - from[0]) * k / 8, from[1] + (to[1] - from[1]) * k / 8]) });
    if (await page.locator('.pay').count()) break;
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test('mud: rub all of it off with a finger', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Folk', JOB);
  // side to side and down, a few times over
  await rub(page, Array.from({ length: 80 }, (_, i): [number, number] => [Math.floor(i / 2) % 2 ? .85 : .15, .08 + Math.floor((i + 1) / 2) % 9 * .1]));
  await expect(page.locator('.pay')).toContainText('+$1,730');
  await expect(page.locator('.rub')).toHaveAttribute('aria-label', /100% clean/);
  expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  expect((await saved(page)).depts.find(d => d.id == 'folk')!.fixed).toBe(1);
});

test('mud: rubbing on and on in one spot takes the paint off', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Folk', JOB);
  await rub(page, Array.from({ length: 160 }, (_, i): [number, number] => [i % 2 ? .45 : .55, .5]));
  await expect(page.locator('.pay')).toContainText('+$433');
  await expect(wipe(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#sheet')).toHaveCount(0);
});

test('mud: by keyboard, well and badly', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Folk', JOB);
  const keys = async (...names: string[]) => { await wipe(page).focus(); for (let i = 0; i < 90 && !await page.locator('.pay').count(); i++) await page.keyboard.press(names[i % names.length]!); };
  await keys('Enter', 'Space');
  await expect(page.locator('.pay')).toContainText('+$1,730');
  await page.getByRole('button', { name: 'Done' }).press('Enter');
  await broken(page, 'Folk', JOB);
  await keys('ArrowLeft', 'ArrowRight');
  await expect(page.locator('.pay')).toContainText('+$433');
});
