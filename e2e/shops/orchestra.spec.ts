import type { Page } from '@playwright/test';
import { DEPARTMENTS } from '../../src/content/departments.ts';
import { broken, expect, press, repairs, saved, start, test, named } from '../play.ts';

const FIX = 'A string snapped', AT = DEPARTMENTS.findIndex(d => d.id == 'orchestra');
const peg = (page: Page) => page.getByRole('button', { name: /its string snapped/ }), pin = (page: Page) => page.getByRole('button', { name: /^Pin \d, no string/ }), wrong = (page: Page) => page.locator('.pin:not([aria-label*="no string"])').first();
const middle = async (at: ReturnType<typeof peg>) => { const b = (await at.boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] as const; };
/** Drags the new string to a place and holds it there. */
const drag = async (page: Page, [x, y]: readonly [number, number]) => { const [px, py] = await middle(peg(page)); await page.mouse.move(px, py); await page.mouse.down(); await page.mouse.move((px + x) / 2, (py + y) / 2, { steps: 4 }); await page.mouse.move(x, y, { steps: 4 }); };
const pay = (page: Page) => page.locator('.pay'), next = (page: Page) => page.getByRole('button', { name: 'Done' }).click();

test('a snapped string, by dragging: springs back, snaps into place, or ends up crooked', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Orchestra', FIX);
  const [x, y] = await middle(pin(page));
  // let go in the middle of nowhere
  await drag(page, [x + 5, y - 70]); await page.mouse.up(); await page.waitForTimeout(400);
  await expect(pay(page)).toHaveCount(0); await expect(peg(page)).toHaveClass(/next/);
  // close enough to its own pin is enough
  await drag(page, [x + 12, y - 18]); await page.mouse.up();
  await expect(pay(page)).toContainText('+$3,700');
  expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  await next(page);
  await broken(page, 'Orchestra', FIX);
  const [wx, wy] = await middle(wrong(page));
  await drag(page, [wx, wy - 10]); await page.mouse.up();
  await expect(pay(page)).toContainText('+$925');
  expect((await saved(page)).depts[AT]!.fixed).toBe(2);
});

test('a snapped string, by tapping a peg and then a pin', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Orchestra', FIX);
  // a pin alone does nothing, and a second tap puts the string back
  await pin(page).tap(); await peg(page).tap(); await expect(pin(page)).toHaveClass(/next/); await peg(page).tap(); await pin(page).tap(); await expect(pay(page)).toHaveCount(0);
  await peg(page).tap(); await pin(page).tap();
  await expect(pay(page)).toContainText('+$3,700'); await next(page);
  await broken(page, 'Orchestra', FIX);
  await peg(page).tap(); await wrong(page).tap();
  await expect(pay(page)).toContainText('+$925');
});

test('a snapped string, by keyboard', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Orchestra', FIX);
  await peg(page).focus(); await page.keyboard.press('Enter'); await pin(page).focus(); await page.keyboard.press('Space');
  await expect(pay(page)).toContainText('+$3,700'); await expect(page.getByRole('button', { name: 'Done' })).toBeFocused(); await page.keyboard.press('Enter');
  await expect(page.locator('#sheet')).toHaveCount(0);
  await broken(page, 'Orchestra', FIX);
  await peg(page).focus(); await page.keyboard.press('Space'); await wrong(page).focus(); await page.keyboard.press('Enter');
  await expect(pay(page)).toContainText('+$925');
});

test('the street ends after the last shop, with nothing left to build', async ({ page }) => {
  await start(page, s => { repairs(s); s.depts.pop(); s.cash = 3e6; s.fame = 1e6; });
  await press(page, 'Build next shop');
  await page.getByRole('button', { name: /Build it/ }).click();
  await expect(page.getByRole('button', { name: 'Manage ' + named('Orchestra') })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Build next shop' })).toHaveCount(0);
  // the far end, where the empty lot used to be
  await page.waitForTimeout(1800); const box = (await page.locator('#street').boundingBox())!;
  for (let i = 0; i < 3; i++) { await page.mouse.move(box.x + 300, box.y + 60); await page.mouse.down(); await page.mouse.move(box.x + 20, box.y + 60, { steps: 5 }); await page.mouse.up(); }
  await page.waitForTimeout(600); await page.touchscreen.tap(box.x + box.width - 4, box.y + box.height - 160); await page.waitForTimeout(200);
  await expect(page.getByRole('heading', { name: /^Build/ })).toHaveCount(0);
});
