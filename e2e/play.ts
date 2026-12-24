import { expect, test, type Page } from '@playwright/test';
import { newGame, type State } from '../src/sim/state.ts';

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

/** Tap the street in the game's own pixels. Assumes the camera rests on that lot, or at cam. */
export async function tapStreet(page: Page, x: number, aboveGround: number, cam?: number) {
  const [px, py] = await page.locator('#street').evaluate((c: HTMLCanvasElement, [x, up, cam]) => {
    const scale = Math.max(1, Math.floor(c.width / 178)), k = c.width / c.clientWidth / scale;
    const w = Math.ceil(c.width / scale), h = Math.ceil(c.height / scale), r = c.getBoundingClientRect();
    return [r.left + (x! - (cam ?? (160 - w) / 2)) / k, r.top + (h - 46 - up!) / k];
  }, [x, aboveGround, cam]);
  await page.touchscreen.tap(px!, py!);
}

export const saved = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as State, SAVE);
export const press = async (page: Page, name: string) => { await page.getByRole('button', { name }).focus(); await page.keyboard.press('Enter'); };
