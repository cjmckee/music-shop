import { TOLD } from '../src/content/cat.ts';
import { TRACKS } from '../src/content/music.ts';
import { readFile } from 'node:fs/promises';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { test as base, expect, type Page } from '@playwright/test';
import { build } from 'vite';
import pack from '../package.json' with { type: 'json' };
import { toCode } from '../src/sim/save.ts';
import { newGame, SAVE_VERSION, type State } from '../src/sim/state.ts';

// The game as players get it: kept on the phone, updated between two visits, and with an icon. The other tests use the
// playtest build, which has none of this. Here each version is really built, and served from a folder as on GitHub Pages.

const { version } = pack, SAVE = 'music-shop-save', TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
type Build = 'now' | 'next' | 'gone';
interface Site { url: string; /** What is live. null: no connection. */ live: Build | null; /** Songs that were sent. */ asked: string[]; /** Songs that will not come. */ missing: string[] }

/** The next version writes saves this one cannot read, as step 2 of the plan will. */
const next = { name: 'next', enforce: 'pre' as const, transform(code: string, id: string) {
  if (id.endsWith('sim/state.ts')) return code.replace(`SAVE_VERSION = ${SAVE_VERSION}`, `SAVE_VERSION = ${SAVE_VERSION + 1}`);
  if (id.endsWith('sim/save.ts')) return code.replace('= {\n', `= {\n  ${SAVE_VERSION}: old => ({ ...old, v: ${SAVE_VERSION + 1} }),\n`);
  if (id.endsWith('/package.json')) return code.replace(`"version": "${version}"`, '"version": "0.99.0"');
  if (id.endsWith('ui/App.tsx')) return code.replace('<header id="hud">', '<header id="hud" data-next>');
} };

const test = base.extend<{ site: Site }, { builds: string }>({
  builds: [async ({}, use, info) => {
    const root = join(info.project.outputDir, `builds-${info.workerIndex}`);
    for (const name of ['now', 'next', 'gone'] as Build[]) {
      if (name == 'gone') process.env.REMOVE_WORKER = '1';
      // never the real server of the backups
      process.env.VITE_BACKUP = '';
      await build({ logLevel: 'error', plugins: name == 'next' ? [next] : [], build: { outDir: join(root, name), emptyOutDir: true } });
      delete process.env.REMOVE_WORKER;
    }
    await use(root);
  }, { scope: 'worker', timeout: 60_000 }],
  site: async ({ builds }, use) => {
    const site: Site = { url: '', live: 'now', asked: [], missing: [] };
    const server: Server = createServer((q, a) => {
      if (!site.live) return void q.socket.destroy();
      const path = new URL(q.url!, 'http://x').pathname.replace(/^\/music-shop\//, '') || 'index.html', file = join(builds, site.live, path);
      const song = /^music\/(.+)/.exec(path)?.[1]; if (song) site.asked.push(song);
      if (song && site.missing.includes(song) || !existsSync(file) || !statSync(file).isFile()) { a.writeHead(404); return void a.end(); }
      const size = statSync(file).size, part = /bytes=(\d+)-(\d*)/.exec(q.headers.range ?? ''), from = +(part?.[1] ?? 0), to = part?.[2] ? +part[2] : size - 1;
      // ten minutes in the browser's own cache, as on GitHub Pages
      a.writeHead(part ? 206 : 200, { 'content-type': TYPES[extname(file)] ?? 'text/plain', 'cache-control': 'max-age=600', 'accept-ranges': 'bytes', 'content-length': to - from + 1, ...part && { 'content-range': `bytes ${from}-${to}/${size}` } });
      createReadStream(file, { start: from, end: to }).pipe(a);
    });
    await new Promise<void>(done => server.listen(0, done));
    site.url = `http://localhost:${(server.address() as AddressInfo).port}/music-shop/`;
    await use(site); server.closeAllConnections(); server.close();
  },
});
test.beforeEach(({}, info) => { test.skip(info.project.name != 'phone', 'the same at every size'); });

const cash = (page: Page) => page.locator('#cash'), update = (page: Page) => page.getByRole('button', { name: 'Update', exact: true }), banner = (page: Page) => page.getByText('A new version is ready'), check = (page: Page) => page.getByRole('button', { name: 'Check for updates' }), isNext = (page: Page) => page.locator('#hud[data-next]');
const saved = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as State, SAVE);
/** Resolves when the game is on the phone. */
const kept = (page: Page) => page.evaluate(async () => { await navigator.serviceWorker.ready; });
const waiting = (page: Page) => expect.poll(() => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting), { timeout: 10_000 }).toBe(true);
const caches_ = (page: Page) => page.evaluate(async () => { const all: string[] = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) all.push(n + ' ' + new URL(r.url).pathname); return all; });
async function play(page: Page, site: Site, change: (s: State) => void = () => {}) {
  const s = newGame(Date.now()); s.cash = 4321; s.tips = Object.keys(TOLD); change(s);
  await page.addInitScript(([key, value]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem(key!, value!); } }, [SAVE, JSON.stringify(s)]);
  await page.goto(site.url); await expect(cash(page)).toContainText('4,321'); if (await page.evaluate(() => 'serviceWorker' in navigator)) await kept(page);
}

test('opened once, it starts without a connection, and the shop earned as usual', async ({ page, site }) => {
  await play(page, site); await page.goto('about:blank'); site.live = null;
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  // two hours go by
  await page.addInitScript(key => { if (sessionStorage.getItem('later')) return; sessionStorage.setItem('later', '1'); const s = JSON.parse(localStorage.getItem(key)!); s.seen -= 2 * 3600_000; localStorage.setItem(key, JSON.stringify(s)); }, SAVE);
  await page.goto(site.url);
  await expect(page.locator('#sheet')).toContainText('While you were away'); await page.getByRole('button', { name: 'Open the shop' }).click();
  await expect.poll(async () => (await saved(page)).cash).toBeGreaterThan(4321);
  expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status == 'loaded').length; })).toBe(3);
  // a tap starts the music, which cannot load so soon after the first visit, and the game carries on
  await page.getByRole('button', { name: 'Settings' }).click(); await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await page.goto(site.url + 'index.html?from=a-friend'); await expect(cash(page)).toBeVisible();
  expect(errors).toEqual([]);
});

const FILES = TRACKS.map(t => t.file).sort();
const songs = async (page: Page) => (await caches_(page)).filter(f => f.startsWith('music-alley-music ')).map(f => f.split('/').at(-1)!).sort();
const songsAre = (page: Page, files: string[]) => expect.poll(() => songs(page), { timeout: 20_000 }).toEqual([...files].sort());
/** The song that is playing, and whether it comes from the phone. */
const hear = async (page: Page) => { let was = { file: '', kept: false }; await expect(async () => { const p = await page.evaluate(() => (window as unknown as { decks: HTMLAudioElement[] }).decks.filter(d => !d.paused && d.src.includes('/music/') && d.currentTime > .1).map(d => d.src)); expect(p).toHaveLength(1); was = { file: p[0]!.split('/').at(-1)!.split('?')[0]!, kept: p[0]!.includes('?kept=') }; }).toPass({ timeout: 10_000 }); return was; };
const listen = (page: Page) => page.addInitScript(() => { const w = window as unknown as { decks: HTMLAudioElement[] }; w.decks = []; const Real = window.Audio; window.Audio = function (src?: string) { const a = new Real(src); w.decks.push(a); return a; } as unknown as typeof Audio; });
/** No connection, and nothing in the browser's own cache either. */
async function unplug(page: Page, site: Site) { site.live = null; await (await page.context().newCDPSession(page)).send('Network.clearBrowserCache'); await page.context().setOffline(true); }
const settings = (page: Page) => page.getByRole('button', { name: 'Settings' }).click(), keep = (page: Page) => page.getByRole('switch', { name: 'Keep music offline' });

test('songs are fetched once, and every one plays without a connection', async ({ page, site }) => {
  await listen(page); await play(page, site); await songsAre(page, FILES); expect(site.asked.sort()).toEqual(FILES);
  await unplug(page, site); await page.reload(); await settings(page); await expect(page.locator('#sheet')).toContainText(`All ${FILES.length} songs are on this device (12 MB).`);
  const heard = new Set<string>();
  for (const _ of FILES) { const h = await hear(page); expect(h.kept).toBe(true); heard.add(h.file); await page.getByRole('button', { name: 'Next song' }).click(); await page.waitForTimeout(600); }
  expect([...heard].sort()).toEqual(FILES);
});
test('the worker sends the piece that was asked for, and leaves other songs to the browser', async ({ page, site }) => {
  await play(page, site); await songsAre(page, FILES); await page.reload(); await expect(cash(page)).toBeVisible();
  const name = FILES[0]!, bytes = await readFile(new URL('../public/music/' + name, import.meta.url)), n = bytes.length;
  const ask = (range?: string) => page.evaluate(async ([name, range]) => { const key = (await (await caches.open('music-alley-music')).keys()).find(r => r.url.includes(name!))!.url, r = await fetch(key, range ? { headers: { range } } : {}), b = new Uint8Array(await r.arrayBuffer()); return [r.status, r.headers.get('content-range'), b.length, b[0], b.at(-1)]; }, [name, range]);
  const piece = (from: number, to: number) => [206, `bytes ${from}-${to}/${n}`, to - from + 1, bytes[from], bytes[to]];
  expect(await ask('bytes=0-1')).toEqual(piece(0, 1)); expect(await ask('bytes=5000-')).toEqual(piece(5000, n - 1)); expect(await ask('bytes=-500')).toEqual(piece(n - 500, n - 1)); expect(await ask()).toEqual([200, null, n, bytes[0], bytes[n - 1]]); expect((await ask(`bytes=${n}-`))[0]).toBe(416);
  expect(await page.evaluate(async name => { const r = await fetch('music/' + name, { headers: { range: 'bytes=100-199' } }); return [r.status, (await r.arrayBuffer()).byteLength]; }, name)).toEqual([206, 100]);
});
test('with only some of the songs, those play, and the rest come later', async ({ page, site }) => {
  const some = FILES.slice(0, 2); site.missing = FILES.slice(2); await listen(page); await play(page, site); await songsAre(page, some);
  await unplug(page, site); await page.reload(); await settings(page); await expect(page.locator('#sheet')).toContainText(`2 of ${FILES.length} songs are on this device. The rest download when there's a connection.`);
  for (let i = 0; i < 4; i++) { const h = await hear(page); expect(some).toContain(h.file); expect(h.kept).toBe(true); await page.getByRole('button', { name: 'Next song' }).click(); await page.waitForTimeout(600); }
  site.live = 'now'; site.missing = []; site.asked = []; await page.context().setOffline(false); await page.evaluate(() => { dispatchEvent(new Event('online')); }); await songsAre(page, FILES); expect(site.asked).not.toContain(some[0]);
});
test('a song that the phone has cleared comes from the internet', async ({ page, site }) => {
  await listen(page); await play(page, site); await songsAre(page, FILES); await page.reload(); await expect(cash(page)).toBeVisible(); await page.evaluate(() => caches.delete('music-alley-music'));
  await settings(page); expect((await hear(page)).kept).toBe(false);
});
test('updates keep the songs, and other games are left alone', async ({ page, site }) => {
  await play(page, site); await songsAre(page, FILES); await page.reload(); await page.evaluate(() => caches.open('doku-music')); site.asked = []; site.live = 'next'; await comeBack(page); await update(page).click(); await expect(isNext(page)).toBeVisible();
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBe(3); await songsAre(page, FILES); await page.waitForTimeout(5000); expect(site.asked).toEqual([]); expect(await page.evaluate(() => caches.has('doku-music'))).toBe(true);
});
test('Keep music offline: off clears the songs and is remembered, and on fetches them again', async ({ page, site }) => {
  await play(page, site); await songsAre(page, FILES); await settings(page); await expect(keep(page)).toHaveAttribute('aria-checked', 'true'); await keep(page).click(); await expect(page.locator('#sheet')).toContainText('Songs need a connection. Keeping them here takes 12 MB.'); await songsAre(page, []);
  await page.reload(); await page.waitForTimeout(5000); await songsAre(page, []); await settings(page); await expect(keep(page)).toHaveAttribute('aria-checked', 'false'); await keep(page).click(); await songsAre(page, FILES);
});
test('nothing is fetched while the phone saves data or music is off, until the player asks for it', async ({ page, site }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: true } }); if (!localStorage.getItem('music-shop-settings')) localStorage.setItem('music-shop-settings', '{"music":0}'); });
  await play(page, site); await page.waitForTimeout(5000); expect(site.asked).toEqual([]); await settings(page); await expect(keep(page)).toHaveCount(0);
  await page.getByRole('slider', { name: 'Music' }).fill('50'); await expect(keep(page)).toHaveAttribute('aria-checked', 'false'); await page.waitForTimeout(500); expect(await songs(page)).toEqual([]); await keep(page).click(); await songsAre(page, FILES);
});

test('an update never comes in the middle of play, but the next time the game opens', async ({ page, site }) => {
  await play(page, site); site.live = 'next';
  await page.reload(); await expect(cash(page)).toBeVisible(); await expect(isNext(page)).toHaveCount(0);
  await waiting(page); await page.waitForTimeout(1000); await expect(isNext(page)).toHaveCount(0);
  await page.reload(); await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321');
  expect((await saved(page)).v).toBe(SAVE_VERSION + 1);
  // the files of the old version are gone, and the new one works offline
  expect(new Set((await caches_(page)).map(f => f.split(' ')[0]).filter(n => n != 'music-alley-music')).size).toBe(1);
  site.live = null; await page.reload(); await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321');
});

/** Leaves the game for a moment and comes back. */
const comeBack = (page: Page) => page.evaluate(() => { for (const h of [true, false]) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); } });

for (const visit of ['first', 'second']) test(`a game left open since the ${visit} visit says that a new version is ready, and Update starts it with the same shop`, async ({ page, site }) => {
  await play(page, site); if (visit == 'second') await page.reload();
  await comeBack(page); await page.waitForTimeout(500); await expect(banner(page)).toHaveCount(0);
  site.live = 'next'; await comeBack(page); await expect(banner(page)).toBeVisible(); await expect(isNext(page)).toHaveCount(0);
  // closed, it stays away, and Settings still has it
  await page.getByRole('button', { name: 'Not now' }).click(); await comeBack(page); await page.waitForTimeout(500); await expect(banner(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Update to the new version' }).click();
  await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321'); await expect(banner(page)).toHaveCount(0);
});

test('the banner starts the new version without a connection, and keeps what was earned since the last save', async ({ page, site }) => {
  await play(page, site); await page.reload(); site.live = 'next'; await comeBack(page); await expect(banner(page)).toBeVisible();
  site.live = null; const before = await saved(page); await update(page).click();
  await expect(isNext(page)).toBeVisible(); await expect(banner(page)).toHaveCount(0);
  const after = await saved(page); expect(after.cash).toBeGreaterThanOrEqual(before.cash); expect(after.seen).toBeGreaterThan(before.seen);
});

test('an open game looks for a new version by itself', async ({ page, site }) => {
  await page.clock.install(); await play(page, site); await page.reload(); await expect(cash(page)).toBeVisible();
  site.live = 'next'; await page.clock.fastForward(31 * 60_000); await expect(banner(page)).toBeVisible();
});

test('Check for updates: nothing new, no connection, and a new version', async ({ page, site }) => {
  await play(page, site); await page.reload(); await page.getByRole('button', { name: 'Settings' }).click();
  await check(page).click(); await expect(page.locator('#toast')).toContainText('You have the newest version');
  site.live = null; await check(page).click(); await expect(page.locator('#toast')).toContainText('No connection'); await expect(check(page)).toBeEnabled();
  site.live = 'next'; await check(page).click(); await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321');
});

test('browsers without a worker, as inside some apps, get the banner and the check too', async ({ browser, site }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 760 } }), page = await context.newPage();
  await page.addInitScript(() => { delete (Navigator.prototype as { serviceWorker?: unknown }).serviceWorker; });
  await play(page, site); expect(await page.evaluate(() => 'serviceWorker' in navigator)).toBe(false);
  await page.getByRole('button', { name: 'Settings' }).click(); await check(page).click(); await expect(page.locator('#toast')).toContainText('You have the newest version');
  await page.keyboard.press('Escape'); site.live = 'next'; await comeBack(page); await expect(banner(page)).toBeVisible();
  await update(page).click(); await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321'); await expect(banner(page)).toHaveCount(0); await context.close();
});

test('Settings shows the version, and the new one after an update', async ({ page, site }) => {
  const shown = async (text: string) => { await page.getByRole('button', { name: 'Settings' }).click(); await expect(page.locator('#version')).toHaveText(text); };
  await play(page, site); await shown(`v${version}`); site.live = 'next';
  await page.reload(); await waiting(page); await shown(`v${version}`);
  await page.reload(); await shown('v0.99.0');
});

test('two tabs: the new version stops the old one, whose Update button fetches it', async ({ page, context, site }) => {
  await play(page, site); await page.reload(); await expect(cash(page)).toBeVisible(); site.live = 'next';
  const other = await context.newPage(); await other.goto(site.url); await waiting(other); await other.reload();
  await expect(isNext(other)).toBeVisible(); await expect(update(page)).toBeVisible({ timeout: 10_000 });
  expect((await saved(other)).v).toBe(SAVE_VERSION + 1);
  await update(page).click(); await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321');
});

test('Update fetches a version this copy has not heard of yet, and says so when there is no connection', async ({ page, site }) => {
  await play(page, site); await page.reload(); await expect(cash(page)).toBeVisible();
  const code = toCode({ ...newGame(0), v: SAVE_VERSION + 1 });
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByLabel('Paste a save code').fill(code);
  site.live = null; await update(page).click(); await expect(page.locator('#toast')).toContainText('No connection'); await expect(update(page)).toBeEnabled();
  site.live = 'next'; await update(page).click(); await expect(isNext(page)).toBeVisible(); await expect(cash(page)).toContainText('4,321');
});

test('the way back: a version without a worker clears everything it kept', async ({ page, site }) => {
  await play(page, site); await page.evaluate(() => caches.open('another-game')); site.live = 'gone';
  await page.reload(); await expect.poll(() => page.evaluate(() => caches.keys())).toEqual(['another-game']);
  site.asked = []; await page.reload(); await expect(cash(page)).toContainText('4,321');
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(false);
  // and no songs are fetched for nothing
  await page.waitForTimeout(5000); expect(site.asked).toEqual([]); expect(await page.evaluate(() => caches.keys())).toEqual(['another-game']);
});

test('Android: the row in Settings asks the browser, once', async ({ page, site }) => {
  await play(page, site); const row = page.getByRole('button', { name: 'Add to home screen' });
  await page.evaluate(() => { const e = new Event('beforeinstallprompt') as Event & { prompt(): Promise<void> }; e.prompt = async () => { document.title = 'asked'; }; dispatchEvent(e); });
  await page.getByRole('button', { name: 'Settings' }).click(); await row.click();
  await expect(page).toHaveTitle('asked'); await expect(row).toHaveCount(0);
});

const iphone = (page: Page, icon: boolean) => page.addInitScript(icon => {
  Object.defineProperty(navigator, 'standalone', { value: icon }); Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } });
}, icon);
test('iPhone: steps with the save code first, and the icon offers to bring the shop', async ({ page, browser, site }) => {
  await iphone(page, false); await play(page, site);
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Add to home screen' }).click();
  await expect(page.locator('.steps li')).toHaveCount(3); await page.getByRole('button', { name: 'Copy save code' }).click();
  const code = await page.getByLabel('Your save code').inputValue();
  // the icon has storage of its own
  const context = await browser.newContext({ viewport: { width: 360, height: 600 } }), app = await context.newPage(); await iphone(app, true); await app.goto(site.url);
  await expect(app.getByRole('heading', { name: 'Already have a shop?' })).toBeVisible();
  await app.getByLabel('Paste a save code').fill(code); await app.getByRole('button', { name: 'Load shop with $4,321' }).click();
  await expect(cash(app)).toContainText('4,321'); await expect(app.locator('#sheet')).toHaveCount(0);
  await app.reload(); await expect(cash(app)).toContainText('4,321'); await expect(app.locator('#sheet')).toHaveCount(0);
  await app.getByRole('button', { name: 'Settings' }).click(); await expect(app.getByRole('button', { name: 'Add to home screen' })).toHaveCount(0);
  await context.close();
});

test('the icon can be added: the manifest and every picture in the page are there', async ({ page, site, request }) => {
  await page.goto(site.url);
  const m = await (await request.get(site.url + 'manifest.webmanifest')).json(); expect(m.short_name).toBe('Music Alley');
  const links = await page.locator('link[rel=icon],link[rel=apple-touch-icon]').evaluateAll(all => all.map(l => (l as HTMLLinkElement).href)), share = await page.locator('meta[property="og:image"]').getAttribute('content');
  for (const url of [...links, ...m.icons.map((i: { src: string }) => site.url + i.src), site.url + share!.split('/').at(-1)]) expect((await request.get(url)).status(), url).toBe(200);
  const cdp = await page.context().newCDPSession(page); expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId != 'in-incognito')).toEqual([]);
});
