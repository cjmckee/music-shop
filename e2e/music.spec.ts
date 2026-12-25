import type { Page } from '@playwright/test';
import { CREDIT, TRACKS } from '../src/content/music.ts';
import { formBand } from '../src/sim/band.ts';
import { broken, expect, repairs, start, street, test } from './play.ts';

// The songs are chosen elsewhere, so nothing here knows a title or a length.

type Deck = HTMLAudioElement & { out?: GainNode };
declare global { interface Window { decks: Deck[]; master?: GainNode; effects?: GainNode; tones: number } }

/** Keeps hold of the game's audio elements and the gain that fades each one. */
test.beforeEach(({ page }) => page.addInitScript(() => {
  window.decks = []; const Real = window.Audio;
  window.Audio = function (src?: string) { const a = new Real(src); window.decks.push(a); return a; } as unknown as typeof Audio;
  const connect = AudioNode.prototype.connect as (...a: unknown[]) => AudioNode;
  AudioNode.prototype.connect = function (this: AudioNode, ...a: unknown[]) { if (this instanceof MediaElementAudioSourceNode) (this.mediaElement as Deck).out = a[0] as GainNode; else if (window.decks.some(d => d.out == this)) window.master = a[0] as GainNode; return connect.apply(this, a); } as typeof AudioNode.prototype.connect;
}));

/** Songs that are running, with how far along they are and how loud, 0 to 1. */
const playing = (page: Page) => page.evaluate(() => window.decks.filter(d => !d.paused && d.src.includes('/music/')).map(d => ({ file: d.src.split('/').at(-1)!, at: d.currentTime, loud: d.out!.gain.value })));
/** How loud all the music is, next to the sound effects. */
const level = (page: Page) => page.evaluate(() => window.master!.gain.value);
const slider = (page: Page, name: 'Sound' | 'Music') => page.getByRole('slider', { name });
const now = (page: Page) => page.locator('#song').innerText();
const fileOf = (title: string) => TRACKS.find(t => t.title == title)!.file;
const settings = async (page: Page) => { await page.getByRole('button', { name: 'Settings' }).tap(); await expect(page.locator('#sheet')).toBeVisible(); };
/** One song at full volume, and it is the one on screen. */
const settled = (page: Page) => expect(async () => { const p = await playing(page); expect(p).toHaveLength(1); expect(p[0]!.file).toBe(fileOf(await now(page))); expect(p[0]!.at).toBeGreaterThan(0); expect(p[0]!.loud).toBeCloseTo(1); }).toPass({ timeout: 10_000 });
/** Jumps to this many seconds before the end of the song. */
const nearEnd = (page: Page, left: number) => page.evaluate(left => { const d = window.decks.find(d => !d.paused && d.src.includes('/music/'))!; d.currentTime = d.duration - left; }, left);
const credited = async (page: Page) => { for (const [name, url] of [[CREDIT.site, CREDIT.siteUrl], [CREDIT.license, CREDIT.licenseUrl]] as const) { const a = page.locator('#sheet').getByRole('link', { name, exact: true }); await expect(a).toBeVisible(); await expect(a).toHaveAttribute('href', url); await expect(a).toHaveAttribute('target', '_blank'); } };
const hide = (page: Page, hidden: boolean) => page.evaluate(hidden => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);

test('music waits for the first tap, and never loads every song', async ({ page }) => {
  const asked = new Set<string>(); page.on('request', r => { if (r.url().includes('/music/')) asked.add(r.url()); });
  await start(page); expect(await page.evaluate(() => window.decks.length)).toBe(0); expect(asked.size).toBe(0);
  await settings(page); await settled(page);
  // a short song may already have asked for the one after it
  expect(asked.size).toBeGreaterThan(0); expect(asked.size).toBeLessThanOrEqual(2);
});

test('next, previous and the list change the song', async ({ page }) => {
  test.skip(TRACKS.length < 2); await start(page); await settings(page); await settled(page); const first = await now(page);
  await page.getByRole('button', { name: 'Next song' }).tap(); await expect(page.locator('#song')).not.toHaveText(first); await settled(page); const second = await now(page);
  await page.getByRole('button', { name: 'Previous song' }).tap(); await expect(page.locator('#song')).toHaveText(first); await settled(page);
  await page.getByRole('button', { name: 'Next song' }).tap(); await expect(page.locator('#song')).toHaveText(second);
  await page.getByRole('button', { name: 'Choose a song' }).tap(); const list = page.getByRole('group', { name: 'Songs' }).getByRole('button'); await expect(list).toHaveCount(TRACKS.length);
  for (const t of [TRACKS[0]!, TRACKS.at(-1)!]) { await page.getByRole('group', { name: 'Songs' }).getByRole('button', { name: t.title, exact: true }).tap(); await expect(page.locator('#song')).toHaveText(t.title); await settled(page); }
  await expect(page.locator('.songs [aria-pressed=true]')).toHaveText(TRACKS.at(-1)!.title);
});

test('tapping next quickly leaves one song at full volume', async ({ page }) => {
  await start(page); await settings(page); await settled(page); const next = page.getByRole('button', { name: 'Next song' });
  for (const wait of [0, 0, 30, 150, 300, 380, 420, 500, 0, 0]) { await next.tap(); await page.waitForTimeout(wait); }
  await settled(page); await page.waitForTimeout(1000); await settled(page);
});

test('music and sound have their own volume, and are remembered', async ({ page }) => {
  // from before there were sliders
  await page.addInitScript(() => { if (!sessionStorage.getItem('old')) { sessionStorage.setItem('old', '1'); localStorage.setItem('music-shop-settings', '{"sound":false}'); } });
  await start(page); await settings(page); await expect(slider(page, 'Sound')).toHaveValue('0'); await expect(slider(page, 'Music')).toHaveValue('70'); await settled(page); const song = await now(page), full = await level(page), [{ at } = { at: 0 }] = await playing(page);
  await slider(page, 'Music').fill('35'); await expect.poll(() => level(page)).toBeCloseTo(full / 4); expect(await playing(page)).toHaveLength(1);
  await slider(page, 'Music').fill('100'); await expect.poll(() => level(page)).toBeCloseTo(full * (1 / .7) ** 2);
  await slider(page, 'Music').fill('0'); await expect(page.locator('#song')).toHaveCount(0); await expect(page.getByRole('button', { name: /song/ })).toHaveCount(0);
  await expect.poll(() => playing(page)).toEqual([]);
  await slider(page, 'Music').fill('35'); await expect(page.locator('#song')).toHaveText(song); await settled(page); expect((await playing(page))[0]!.at).toBeGreaterThan(at); await expect.poll(() => level(page)).toBeCloseTo(full / 4);
  await page.reload(); await settings(page); await expect(slider(page, 'Music')).toHaveValue('35'); await settled(page); expect(await level(page)).toBeCloseTo(full / 4);
  await slider(page, 'Music').fill('0'); await page.reload(); await settings(page); await expect(slider(page, 'Music')).toHaveValue('0'); await expect(slider(page, 'Sound')).toHaveValue('0');
  await page.waitForTimeout(500); expect(await page.evaluate(() => window.decks.length)).toBe(0);
  // by hand, from off: a finger on the bar is enough to start the music
  const bar = (await slider(page, 'Music').boundingBox())!; await page.touchscreen.tap(bar.x + bar.width / 2, bar.y + bar.height / 2); await expect(slider(page, 'Music')).toHaveValue('50'); await settled(page);
  await slider(page, 'Music').press('ArrowRight'); await expect(slider(page, 'Music')).toHaveValue('55');
});

test('the sound slider reaches the effects', async ({ page }) => {
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect as (...a: unknown[]) => AudioNode, begin = OscillatorNode.prototype.start; window.tones = 0;
    AudioNode.prototype.connect = function (this: AudioNode, ...a: unknown[]) { if (a[0] instanceof AudioDestinationNode && this != window.master) window.effects = this as GainNode; return connect.apply(this, a); } as typeof AudioNode.prototype.connect;
    OscillatorNode.prototype.start = function (at) { window.tones++; begin.call(this, at); };
  });
  const effects = () => page.evaluate(() => window.effects!.gain.value), tones = () => page.evaluate(() => window.tones);
  await start(page); await settings(page); await slider(page, 'Music').fill('0');
  await slider(page, 'Sound').fill('70'); await slider(page, 'Sound').press('ArrowLeft'); await expect.poll(tones).toBeGreaterThan(0); await expect.poll(effects).toBeCloseTo((.65 / .7) ** 2);
  await slider(page, 'Sound').fill('35'); await expect.poll(effects).toBeCloseTo(.25); await slider(page, 'Sound').fill('0'); const n = await tones(); await page.getByRole('button', { name: 'Close' }).tap(); await page.getByRole('button', { name: 'Settings' }).tap(); await page.waitForTimeout(300); expect(await tones()).toBe(n);
});

test('the credit is there with music on and off', async ({ page }) => {
  await start(page); await settings(page); await expect(page.locator('#song')).toBeVisible(); await credited(page);
  await slider(page, 'Music').fill('0'); await expect(page.locator('#song')).toHaveCount(0); await credited(page);
});

test('a song fades into the next at its end', async ({ page }) => {
  await start(page); await settings(page); await settled(page); const first = await now(page);
  // both are heard halfway, and it changes on screen without a tap
  await nearEnd(page, 3.5); await expect.poll(async () => (await playing(page)).filter(d => d.loud > .15 && d.loud < .85).length, { intervals: [50] }).toBe(2);
  if (TRACKS.length > 1) await expect(page.locator('#song')).not.toHaveText(first); await settled(page);
});

test('every song plays once before any comes back', async ({ page }) => {
  await start(page); await settings(page); const seen: string[] = [];
  for (let i = 0; i < TRACKS.length; i++) { await settled(page); seen.push(await now(page)); await page.getByRole('button', { name: 'Next song' }).tap(); }
  expect(new Set(seen).size).toBe(TRACKS.length); if (TRACKS.length > 1) await expect(page.locator('#song')).not.toHaveText(seen.at(-1)!);
});

test('a hidden page is quiet, and carries on from the same place', async ({ page }) => {
  await start(page); await settings(page); await settled(page); const song = await now(page);
  await nearEnd(page, 4); await hide(page, true); expect(await playing(page)).toEqual([]); await page.waitForTimeout(4500); expect(await playing(page)).toEqual([]); expect(await now(page)).toBe(song);
  await hide(page, false); await expect.poll(async () => (await playing(page))[0]?.file).toBe(fileOf(song));
  // hidden in the middle of a fade: only the new song comes back
  await expect.poll(async () => (await playing(page)).length).toBe(2); await hide(page, true); expect(await playing(page)).toEqual([]); await hide(page, false); await settled(page);
});

test('the music makes room for a repair, and comes back however it ends', async ({ page }) => {
  await start(page, repairs); await settings(page); await settled(page); const full = await level(page); await page.keyboard.press('Escape');
  await broken(page, 'Strings', 'Tune it up'); await expect.poll(() => level(page)).toBeLessThan(full * .25); expect(await playing(page)).toHaveLength(1);
  await page.keyboard.press('Escape'); await expect.poll(() => level(page)).toBeGreaterThan(full * .95);
});
test('the music makes room for songwriting, and comes back after it', async ({ page }) => {
  await start(page, s => { street(s); s.fame = 760; s.goal.index = 18; formBand(s, 'The Loose Strings'); s.band!.writing = { total: 480, left: 0 }; });
  await settings(page); await settled(page); const full = await level(page); await page.keyboard.press('Escape');
  await page.getByRole('navigation', { name: 'Places' }).getByRole('button', { name: 'Band' }).click(); await page.getByRole('button', { name: 'Finish the song' }).click(); await expect.poll(() => level(page)).toBeLessThan(full * .25);
  await page.getByRole('button', { name: 'Let the band do it' }).click(); await expect.poll(() => level(page)).toBeGreaterThan(full * .95);
});

test('songs that will not load are passed over', async ({ page }) => {
  test.skip(TRACKS.length < 2); let asked = 0; const good = TRACKS[1]!;
  await page.route('**/music/*', r => { asked++; return r.request().url().endsWith(good.file) ? r.continue() : r.fulfill({ body: 'not a song', contentType: 'audio/mpeg' }); });
  await start(page); await settings(page); await expect(page.locator('#song')).toHaveText(good.title, { timeout: 15_000 }); await settled(page);
  await page.unroute('**/music/*'); await page.route('**/music/*', r => { asked++; return r.fulfill({ body: 'not a song', contentType: 'audio/mpeg' }); });
  await page.reload(); await settings(page); await expect(page.locator('#song')).toHaveCount(0, { timeout: 15_000 }); asked = 0; await page.locator('#sheet h2').tap(); await page.waitForTimeout(1500); expect(asked).toBe(0);
  await expect(slider(page, 'Music')).toHaveValue('70');
});

test('the game runs without any audio', async ({ page }) => {
  await page.addInitScript(() => { for (const name of ['Audio', 'AudioContext']) delete (window as unknown as Record<string, unknown>)[name]; });
  await start(page); await settings(page); await expect(page.locator('#song')).toHaveCount(0);
  await slider(page, 'Music').fill('0'); await slider(page, 'Sound').fill('50'); await slider(page, 'Music').fill('50'); await page.keyboard.press('Escape'); await expect(page.locator('#sheet')).toHaveCount(0);
});
