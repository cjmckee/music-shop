import type { Page } from '@playwright/test';
import { broken, expect, repairs, saved, start, test } from '../play.ts';

const knob = (page: Page) => page.getByRole('slider', { name: 'Knob' });
const quiet = async (page: Page) => await knob(page).getAttribute('aria-valuetext') == 'Quiet';
const paid = (page: Page, much: string) => expect(page.locator('.pay')).toContainText(much);
const hum = async (page: Page) => { await start(page, repairs); await broken(page, 'Electronic', 'It hums'); };

/** A real finger, so that the page would scroll if the knob let it. path gives the offset from the middle at each step. Gives back a way to lift it. */
async function finger(page: Page, path: (step: number) => [x: number, y: number], steps: number, stop?: () => Promise<boolean>) {
  const b = (await knob(page).boundingBox())!, touch = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove', i: number) => { const [x, y] = path(i); return touch.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x: b.x + b.width / 2 + x, y: b.y + b.height / 2 + y }] }); };
  await send('touchStart', 0); for (let i = 1; i <= steps && !await stop?.(); i++) await send('touchMove', i);
  return () => touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const around = (degrees: number) => (i: number): [number, number] => { const a = (i * degrees - 190) * Math.PI / 180; return [Math.cos(a) * 52, Math.sin(a) * 52]; };

test('a hum: turn the knob by its rim until the line is flat, and let go', async ({ page }) => {
  await hum(page);
  const lift = await finger(page, around(3), 90, () => quiet(page)); await lift();
  await paid(page, '+$865'); await expect(page.locator('.turn.good')).toHaveCount(1); await expect(knob(page)).toHaveAttribute('aria-valuetext', 'Quiet');
  expect((await saved(page)).depts.find(d => d.id == 'electronic')!.fixed).toBe(1);
});
test('a hum: drag sideways until the line is flat, and hold still', async ({ page }) => {
  await hum(page);
  const lift = await finger(page, i => [i * 2, 0], 100, () => quiet(page));
  await paid(page, '+$865'); await lift(); await expect(page.locator('.turn.good')).toHaveCount(1);
});
test('a hum: turned all the way, it blows a fuse', async ({ page }) => {
  await hum(page);
  // in a few big steps, so that a slow machine does not rest where it is quiet
  const lift = await finger(page, around(30), 9); await paid(page, '+$216'); await lift(); await expect(page.locator('.turn.bad')).toHaveCount(1);
});
test('a hum: turn the knob with the arrow keys', async ({ page }) => {
  await hum(page); await knob(page).focus();
  await page.keyboard.press('ArrowLeft'); await expect(knob(page)).toHaveAttribute('aria-valuenow', '11');
  for (let i = 0; i < 40 && !await quiet(page); i++) await page.keyboard.press('ArrowRight');
  await paid(page, '+$865'); await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
});
test('a hum: past the right spot with the arrow keys, it blows a fuse', async ({ page }) => {
  await hum(page); await knob(page).focus();
  // all in one go, like a key held down
  await knob(page).evaluate(k => { for (let i = 0; i < 40; i++) k.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
  await paid(page, '+$216'); await expect(knob(page)).toHaveAttribute('aria-valuetext', 'Pop');
});
