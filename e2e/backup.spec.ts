import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { build, preview } from 'vite';
import { database, serve } from '../server/local.ts';
import type { Env } from '../server/worker.ts';
import { TOLD } from '../src/content/cat.ts';
import { formBand } from '../src/sim/band.ts';
import { fameLevel, newDept, newGame, SAVE_VERSION, type State } from '../src/sim/state.ts';

// The game as players get it, with the real server code behind it, on another address as it will be.

interface Site { url: string; env: Env; /** Turned off: the server does not answer. */ down: (is: boolean) => void }
const test = base.extend<{ fresh: void }, { site: Site }>({
  site: [async ({}, use, info) => {
    const env: Env = { DB: database(), ORIGINS: '' }; let down = false;
    const server = await serve({ get DB() { if (down) throw new Error('down'); return env.DB; }, get ORIGINS() { return env.ORIGINS; } });
    const outDir = join(info.project.outputDir, `backup-${info.workerIndex}`);
    process.env.VITE_BACKUP = server.url; await build({ logLevel: 'error', build: { outDir, emptyOutDir: true } });
    const site = await preview({ logLevel: 'error', build: { outDir }, preview: { port: 20_000 + info.workerIndex, host: 'localhost' } });
    env.ORIGINS = `http://localhost:${(site.httpServer.address() as AddressInfo).port}`;
    await use({ url: env.ORIGINS + '/', env, down: is => { down = is; } }); server.close(); await site.close();
  }, { scope: 'worker', timeout: 60_000 }],
  fresh: [async ({ site }, use) => { site.env.DB = database(); site.down(false); await use(); }, { auto: true }],
});

const SAVE = 'music-shop-save', KEEP = 'music-shop-backup';
const cash = (page: Page) => page.locator('#cash'), sheet = (page: Page) => page.locator('#sheet'), button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
/** Somewhere at the same address where no game is running, so nothing is saved meanwhile. */
const aside = (page: Page, site: Site) => page.goto(site.url + 'manifest.webmanifest');
async function begin(page: Page, site: Site, change: (s: State) => void = () => {}) {
  const s = newGame(Date.now()); s.cash = 54321; s.tips = Object.keys(TOLD); s.fame = 3000; s.level = fameLevel(s.fame); s.depts = [newDept('strings', 0), newDept('percussion', 0)]; change(s);
  await aside(page, site); await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [SAVE, JSON.stringify(s)]); await page.goto(site.url); await expect(cash(page)).toBeVisible();
}
const stored = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEEP);
/** Waits for the first backup, says that the code is written down, and gives it. */
async function backedUp(page: Page): Promise<string> { await expect(sheet(page)).toContainText('Your shop has a backup', { timeout: 15_000 }); const code = (await page.locator('.big-code').textContent())!; await button(page, 'I have it').click(); return code; }
async function lose(page: Page, site: Site, context?: BrowserContext) { await aside(page, site); await page.evaluate(() => localStorage.clear()); if (context) await context.clearCookies(); await page.goto(site.url); }
const older = async (page: Page) => { await button(page, 'Settings').click(); await button(page, 'Older copies').click(); await expect(page.getByRole('heading', { name: 'Older copies' })).toBeVisible(); };
const fits = async (page: Page) => expect(await page.evaluate(() => { const s = document.querySelector('#sheet')!; return s.scrollWidth - s.clientWidth; })).toBeLessThanOrEqual(0);
const shot = async (page: Page, name: string) => { await fits(page); if (process.env.SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: join(process.env.SHOTS, `${name}-${page.viewportSize()!.width}.png`) }); } };

test('a shop is backed up, and asks once to keep the code', async ({ page, site }) => {
  await begin(page, site); await expect(sheet(page)).toBeVisible({ timeout: 15_000 }); await shot(page, 'code');
  const code = await backedUp(page); expect(code).toMatch(/^(\w{4}-){2}\w{4}$/);
  expect((await page.context().cookies()).find(c => c.name == 'music-alley-code')?.value).toBe(code.replace(/-/g, ''));
  await button(page, 'Settings').click(); await expect(page.locator('#code-here')).toHaveText(code); await expect(sheet(page)).toContainText('Just now'); await shot(page, 'settings');
  await page.reload(); await page.waitForTimeout(5000); await expect(sheet(page)).toHaveCount(0); expect((await stored(page)).rev).toBe(2);
});

test('the browser loses the shop but not the cookie, and the game brings it back', async ({ page, site }) => {
  await begin(page, site, s => { formBand(s, 'The Spare Keys'); }); const code = await backedUp(page);
  await lose(page, site); await expect(sheet(page)).toContainText('Your shop is safe'); await expect(sheet(page)).toContainText('The Spare Keys'); await shot(page, 'lost');
  await button(page, 'Open').click(); await expect(cash(page)).toContainText('54,'); expect(await backedUp(page)).toBe(code); // asked again, because it was needed
  await expect.poll(async () => (await stored(page)).rev).toBe(2); expect((await stored(page)).code).toBe(code.replace(/-/g, ''));
  await page.reload(); await expect(cash(page)).toContainText('54,');
});

test('everything is cleared, and typing the code brings the shop back', async ({ page, context, site }) => {
  await begin(page, site); const code = await backedUp(page);
  await lose(page, site, context); await button(page, 'Yes, boss').click(); await button(page, 'Open the shop').click(); await expect(cash(page)).toContainText('$100');
  await button(page, 'Settings').click(); await page.getByLabel('Paste a save code').fill('0000-0000-0000'); await button(page, 'Find my shop').click(); await expect(page.locator('#toast')).toContainText('finds no shop');
  await button(page, 'Settings').click(); await page.getByLabel('Paste a save code').fill(code.toLowerCase()); await button(page, 'Find my shop').click();
  await button(page, 'Open').click(); await expect(cash(page)).toContainText('$100'); await button(page, 'Replace?').click();
  await expect(cash(page)).toContainText('54,321'); expect((await stored(page)).code).toBe(code.replace(/-/g, ''));
});

test('a new shop in place of the lost one never writes over it', async ({ page, site }) => {
  await begin(page, site); await backedUp(page); await lose(page, site);
  await button(page, 'Start a new shop').click(); await expect.poll(async () => (await stored(page)).rev).toBe(2);
  await button(page, 'Yes, boss').click(); await button(page, 'Open the shop').click();
  await older(page); await expect(sheet(page)).toContainText('$54,321'); await shot(page, 'older');
  await button(page, 'Open').click(); await button(page, 'Replace?').click(); await expect(cash(page)).toContainText('54,321');
  await backedUp(page); // and the new one is not gone either
  await expect.poll(async () => (await stored(page)).keep).toBe(false); await older(page); await expect(sheet(page)).toContainText('1 shop, $100');
});

test('a closed question comes back, and until then nothing is written over', async ({ page, site }) => {
  await begin(page, site); await backedUp(page); await page.clock.install(); await lose(page, site); await expect(button(page, 'Open')).toBeVisible();
  await page.keyboard.press('Escape'); await button(page, 'Yes, boss').click(); await button(page, 'Open the shop').click();
  await page.clock.fastForward(6 * 60_000); await expect(sheet(page)).toContainText('While you were away'); await button(page, 'Open the shop').click();
  await expect(sheet(page)).toContainText('Which shop is yours?', { timeout: 15_000 }); await expect(sheet(page)).toContainText('$54,321'); expect((await stored(page)).rev).toBeNull();
});

test('two devices with one code: the player picks, and the other shop stays as a copy', async ({ page, browser, site }) => {
  await begin(page, site); const code = await backedUp(page);
  const there = await browser.newContext(), other = await there.newPage(); await begin(other, site, s => { s.cash = 777; }); await backedUp(other);
  await button(other, 'Settings').click(); await other.getByLabel('Paste a save code').fill(code); await button(other, 'Find my shop').click(); await button(other, 'Open').click(); await button(other, 'Replace?').click();
  await expect(cash(other)).toContainText('54,321'); await expect.poll(async () => (await stored(other)).rev).toBe(2); await there.close();
  await aside(page, site); await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!); s.cash = 88888; localStorage.setItem(k, JSON.stringify(s)); }, SAVE); await page.goto(site.url);
  await expect(sheet(page)).toContainText('Which shop is yours?', { timeout: 15_000 }); await shot(page, 'both');
  await button(page, 'Open').first().click(); await expect(cash(page)).toContainText('54,321');
  await expect.poll(async () => (await stored(page)).keep).toBe(false); await older(page); await expect(sheet(page)).toContainText('$88,888');
});

test('a deleted shop can be brought back', async ({ page, site }) => {
  await begin(page, site); await backedUp(page); await button(page, 'Settings').click(); await button(page, 'Delete my shop').click(); await button(page, 'Yes, delete my shop').click();
  await expect(cash(page)).toContainText('$100'); await button(page, 'Yes, boss').click(); await button(page, 'Open the shop').click();
  await older(page); await expect(sheet(page)).toContainText('$54,321');
});

test('without the server the game plays as usual, and catches up later', async ({ page, site }) => {
  site.down(true); await begin(page, site); await page.waitForTimeout(5000); await expect(sheet(page)).toHaveCount(0); await expect(cash(page)).toContainText('54,321');
  await button(page, 'Settings').click(); await expect(page.locator('#code-here')).toHaveCount(0); site.down(false); await page.reload(); await backedUp(page);
});

test('a backup from a newer version is left alone', async ({ page, site }) => {
  await begin(page, site); await backedUp(page); const { code, device } = await stored(page); await aside(page, site);
  const url = process.env.VITE_BACKUP!; expect((await page.request.post(`${url}/save`, { headers: { origin: site.url.slice(0, -1) }, data: JSON.stringify({ code, device, base: 1, keep: false, save: { ...newGame(0), v: SAVE_VERSION + 1 } }) })).status()).toBe(200);
  await lose(page, site); await expect(sheet(page)).toContainText('A new version is here'); await expect(button(page, 'Update')).toBeVisible();
});

test('a look around is not backed up', async ({ page, site }) => {
  const asked: string[] = []; page.on('request', r => { if (r.method() == 'POST') asked.push(r.url()); });
  await page.goto(site.url); await page.waitForTimeout(5000); expect(asked).toEqual([]); expect(await stored(page)).toBeNull();
});
