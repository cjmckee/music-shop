import { expect, test, type Page } from '@playwright/test';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { OPENING, TOLD } from '../src/content/cat.ts';
import { GOALS } from '../src/content/goals.ts';
import { fameLevel, newDept, newGame, type State } from '../src/sim/state.ts';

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

/** Open the game, optionally with a prepared save. The cat has said everything, unless the save says what it has. */
export async function start(page: Page, change: (s: State) => void = () => {}) {
  const s = newGame(Date.now());
  change(s);
  // nobody has to be told about these
  s.level = fameLevel(s.fame); if (!s.tips.length) s.tips = Object.keys(TOLD);
  await page.addInitScript(([key, value]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem(key!, value!);
  }, [SAVE, JSON.stringify(s)]);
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
export const street = (s: State) => { s.fame = 700; s.cash = 100_000; s.stats.helped = 40; s.goal.index = GOALS.findIndex(g => g.text == 'Open ' + DEPARTMENTS[2]!.name); s.depts.push(...DEPARTMENTS.slice(1).map(d => newDept(d.id, 8))); };
/** With nothing to sell, only repairs come in. */
export const repairs = (s: State) => { street(s); s.depts.forEach(d => { d.shelves[0]!.stock = 0; }); };
/** What it says above the door of a shop, by what it is. */
export const named = (kind: string) => DEPARTMENTS.find(d => d.kind == kind)!.name;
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

/** Plays the songwriting game by looking at it: a pad is tapped when its note is on the line. keep: only so many of the notes. */
export const jam = (page: Page, how: 'touch' | 'keyboard', keep = Infinity) => page.evaluate(([how, keep]) => {
  const pads = [...document.querySelectorAll<HTMLElement>('.pads button')], notes = ['ff7a6a', 'ffc53d', '4fd8c0'], on = [false, false, false]; let hits = 0;
  const look = () => {
    const c = document.querySelector<HTMLCanvasElement>('#jam'); if (!c) return; requestAnimationFrame(look); if (!c.width) return;
    const k = Math.max(1, Math.floor(c.width / 170)), lane = Math.floor(Math.ceil(c.width / k) / 3), y = Math.ceil(c.height / k) - 14 + 3, g = c.getContext('2d')!;
    notes.forEach((color, i) => {
      const [r, green, b] = g.getImageData((i * lane + Math.floor(lane / 2) - 13) * k + 1, y * k + 1, 1, 1).data, note = ((r! << 16) + (green! << 8) + b!).toString(16) == color, fresh = note && !on[i]; on[i] = note; if (!fresh || hits++ >= keep) return;
      if (how == 'touch') pads[i]!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); else dispatchEvent(new KeyboardEvent('keydown', { key: String(i + 1) }));
    });
  };
  look();
}, [how, keep] as const);

/** Somebody without a save hears the opening first. */
export async function meetCat(page: Page) { for (const card of OPENING) await page.getByRole('button', { name: card.reply }).click(); }
