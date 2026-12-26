import { expect, test, type Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GOALS } from '../src/content/goals.ts';
import { newDept, newGame, type State } from '../src/sim/state.ts';

// What every browser test needs: a prepared save, taps on the street, and a check that nothing broke.
export { expect, test };

const SAVE = 'music-shop-save';
const errors = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on('pageerror', e => list.push(e.message));
  page.on('console', m => { if (m.type() == 'error') list.push(m.text()); });
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

/** Open the game, optionally with a prepared save. */
export async function start(page: Page, change?: (s: State) => void) {
  if (change) {
    const s = newGame(Date.now());
    change(s);
    await page.addInitScript(([key, value]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem(key!, value!);
    }, [SAVE, JSON.stringify(s)]);
  }
  await page.goto('/');
  await page.waitForTimeout(300);
}

/** Tap the street in the game's own pixels. Assumes the camera rests on this lot. -1 is the garage and the kiosk, 'left' as far as it goes that way, and 'market' as far as it goes once the flea market has been in town. */
export async function tapStreet(page: Page, x: number, aboveGround: number, lot: number | 'left' | 'market' = 0) {
  const [px, py] = await page.locator('#street').evaluate((c: HTMLCanvasElement, [x, up, lot]: [number, number, number | 'left' | 'market']) => {
    const scale = Math.max(1, Math.floor(c.width / 178)), k = c.width / c.clientWidth / scale;
    const w = Math.ceil(c.width / scale), h = Math.ceil(c.height / scale), r = c.getBoundingClientRect();
    return [r.left + (x - (lot == 'left' ? -212 : lot == 'market' ? -352 : lot * 170 + (160 - w) / 2)) / k, r.top + (h - 46 - up) / k];
  }, [x, aboveGround, lot] as [number, number, number | 'left' | 'market']);
  await page.touchscreen.tap(px!, py!);
}

export const saved = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as State, SAVE);
export const press = async (page: Page, name: string) => { await page.getByRole('button', { name }).focus(); await page.keyboard.press('Enter'); };

/** Every shop is open. */
export const street = (s: State) => { s.fame = 700; s.cash = 100_000; s.stats.helped = 40; s.goal.index = GOALS.findIndex(g => g.text == 'Open the Brass shop'); s.depts.push(...DEPARTMENTS.slice(1).map(d => newDept(d.id, 8))); };
/** With nothing to sell, only repairs come in. */
export const repairs = (s: State) => { street(s); s.depts.forEach(d => { d.shelves[0]!.stock = 0; }); };
/** Brings something broken to a shop and opens the job. The customer waits at one of three spots. */
export async function broken(page: Page, shop: string, title: string) {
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
