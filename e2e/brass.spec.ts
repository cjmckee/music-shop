import type { Page } from '@playwright/test';
import { expect, press, saved, start, tapStreet, test } from './play.ts';
import { GOALS } from '../src/content/goals.ts';
import { newDept, type State } from '../src/sim/state.ts';

const street = (s: State) => { s.fame = 700; s.cash = 100_000; s.stats.helped = 40; s.goal.index = GOALS.findIndex(g => g.text == 'Open the Brass shop'); s.depts.push(newDept('percussion', 8), newDept('brass', 8), newDept('woodwind', 8)); };
/** With nothing to sell, only repairs come in. */
const repairs = (s: State) => { street(s); s.depts.forEach(d => { d.shelves[0]!.stock = 0; }); };
/** Brings something broken to a shop and opens the job. The customer waits at one of three spots. */
async function broken(page: Page, shop: string, title: string) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: `Fix ${shop}`, exact: true }).click();
  // a tap would stop the camera on its way there
  await page.waitForTimeout(1500);
  await expect(async () => {
    if (await page.locator('#sheet').count()) await page.keyboard.press('Escape');
    for (const x of [82, 49, 115]) { await tapStreet(page, x, -5); await page.waitForTimeout(120); if (await page.getByRole('heading', { name: title }).isVisible()) return; if (await page.locator('#sheet').count()) await page.keyboard.press('Escape'); }
    throw new Error('nobody with a repair yet');
  }).toPass({ timeout: 30_000 });
}

test('build Brass and sell in three shops', async ({ page }) => {
  await start(page, s => { street(s); s.depts.splice(2); });
  await expect(page.locator('#goal')).toContainText('Open the Brass shop');
  await press(page, 'Build next shop');
  await page.getByRole('button', { name: /^Build it/ }).click();
  await expect(page.locator('#toast')).toContainText('Brass is open', { timeout: 8000 });
  await press(page, 'Manage Brass');
  await page.getByRole('button', { name: /^Unlock/ }).first().click();
  await expect(page.locator('.row').nth(1)).toContainText('$390 each');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect.poll(async () => 8 - (await saved(page)).depts[2]!.shelves[0]!.stock, { timeout: 40_000 }).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Build next shop' })).toHaveCount(1);
});

test('a loose drum: hold and let go in the green, by touch and by keyboard', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Percussion', 'Tighten it up');
  const button = page.getByRole('button', { name: 'Hold to tighten' }), at = () => page.locator('.gauge i').evaluate(e => parseFloat((e as HTMLElement).style.left)), before = await saved(page);
  const box = (await button.boundingBox())!;
  await page.mouse.move(box.x + 50, box.y + 20); await page.mouse.down();
  await expect.poll(at, { intervals: [30] }).toBeGreaterThan(64); await page.mouse.up();
  await expect(page.locator('.pay')).toContainText('+$26');
  const after = await saved(page); expect([after.depts[1]!.fixed, after.stats.tuned - before.stats.tuned]).toEqual([1, 1]);
  await page.getByRole('button', { name: 'Done' }).click();
  // too far, and it pops
  await broken(page, 'Percussion', 'Tighten it up');
  await button.focus(); await page.keyboard.down('Space');
  await expect(page.locator('.pay')).toContainText('+$7', { timeout: 8000 }); await page.keyboard.up('Space');
  expect((await saved(page)).depts[1]!.fixed).toBe(2);
});

test('something stuck in a trumpet: tap until it flies out, or run out of air', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Brass', 'Something is stuck');
  const blow = page.getByRole('button', { name: 'Blow!' });
  const stuck: Record<string, string> = { muffled: 'sock', lunch: 'sandwich', meows: 'cat' }, said = await page.locator('.say').innerText(), what = stuck[Object.keys(stuck).find(k => said.includes(k))!]!;
  await blow.focus(); for (let i = 0; i < 40 && await blow.count(); i++) await page.keyboard.press('Enter');
  await expect(page.locator('.pay')).toContainText('+$92');
  // what flies out is what they complained about
  await expect(page.locator('.stuck img')).toHaveAttribute('alt', what);
  await page.getByRole('button', { name: 'Done' }).click();
  await broken(page, 'Brass', 'Something is stuck');
  await blow.click();
  await expect(page.locator('.pay')).toContainText('+$23', { timeout: 12_000 });
  expect((await saved(page)).depts[2]!.fixed).toBe(2);
});

test('tuning still works', async ({ page }) => {
  await start(page, repairs);
  await broken(page, 'Strings', 'Tune it up');
  await expect.poll(() => page.locator('.gauge i').evaluate(e => parseFloat((e as HTMLElement).style.left)), { intervals: [15] }).toBeGreaterThan(46);
  await page.getByRole('button', { name: 'Stop!' }).click();
  await expect(page.locator('.pay')).toContainText('+$');
  expect((await saved(page)).depts[0]!.fixed).toBe(1);
});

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
