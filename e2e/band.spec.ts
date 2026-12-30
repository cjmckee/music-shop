import type { Page } from '@playwright/test';
import { expect, jam, press, saved, start, tapStreet, test } from './play.ts';
import { CAST } from '../src/content/band.ts';
import { TOLD } from '../src/content/cat.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { formBand } from '../src/sim/band.ts';
import { welcome } from '../src/sim/roster.ts';
import { newDept, SAVE_VERSION, type State } from '../src/sim/state.ts';

/** Fame level 5 with both shops open, so there is a noise in the garage. */
const noisy = (s: State) => { s.cash = 6000; s.fame = 760; s.depts.push(newDept('percussion', 8)); s.stats.helped = 40; s.goal.index = 18; };

test('from a strange noise to the Band tab', async ({ page }) => {
  await start(page, noisy);
  await expect(page.locator('#tabs')).toHaveCount(0);
  await expect(page.locator('#goal')).toContainText('Find out what that noise is');
  await page.locator('#goal').click();
  await page.waitForTimeout(1200);
  await tapStreet(page, -50, 20, -1);
  await expect(page.getByRole('heading', { name: 'Caught jamming!' })).toBeVisible();
  const name = page.getByLabel('Name the band'), welcome = page.getByRole('button', { name: 'Welcome to the garage' }), first = await name.inputValue();
  await page.getByRole('button', { name: 'Random' }).click();
  expect(await name.inputValue()).not.toBe(first);
  await name.fill('   '); await expect(welcome).toBeDisabled();
  await name.fill('<b>Moe & Co</b> 🎸'); await welcome.click();
  await expect(page.getByRole('heading', { name: '<b>Moe & Co</b> 🎸' })).toBeVisible();
  await expect(page.locator('#goal')).toContainText('Play your first show');
  await expect(page.locator('.band')).toContainText('Sound 4');
  expect((await saved(page)).cash).toBeGreaterThanOrEqual(6500);
  await page.reload();
  await expect(page.locator('#goal')).toContainText('Start selling drum kits');
  await page.getByRole('button', { name: 'Band' }).click();
  await expect(page.getByRole('heading', { name: '<b>Moe & Co</b> 🎸' })).toBeVisible();
});

test('the street carries on behind the Band tab', async ({ page }) => {
  await start(page, s => { noisy(s); s.depts[0]!.shelves[0]!.stock = 50; });
  await press(page, 'Garage'); await page.getByRole('button', { name: 'Welcome to the garage' }).click();
  const before = (await saved(page)).stats.sold;
  await expect.poll(async () => (await saved(page)).stats.sold, { timeout: 20_000 }).toBeGreaterThan(before);
  await page.getByRole('button', { name: 'Shop', exact: true }).click();
  await expect(page.locator('#street')).toBeVisible();
  await expect(async () => { await press(page, 'Help a customer'); await expect(page.locator('.say')).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 25_000 });
});

const named = (s: State) => { noisy(s); formBand(s, 'The Loose Strings'); s.fame = 760; };
const tab = (page: Page, name: 'Shop' | 'Band') => page.locator('#tabs button', { hasText: name }).click();

test('a first show can be sent and collected', async ({ page }) => {
  await start(page, named);
  await tab(page, 'Band');
  await page.getByRole('button', { name: 'Play a show' }).click();
  await expect(page.getByRole('button', { name: /^Opens after 4 stars at the shop floor/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /^Go to the shop floor/ })).toHaveText('Go1:00');
  await page.getByRole('button', { name: /^Go to the shop floor/ }).click();
  await expect(page.getByRole('button', { name: /^Playing a show/ })).toBeDisabled();
  await tab(page, 'Shop');
  await expect(page.locator('#gig')).toContainText('Shop floor');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: '60x' }).click();
  await expect.poll(async () => (await saved(page)).band!.show!.left, { timeout: 15_000 }).toBe(0);
  await page.getByRole('button', { name: '1x', exact: true }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('#tabs i')).toBeVisible();
  const before = await saved(page);
  await press(page, 'Garage');
  await expect(page.getByRole('heading', { name: 'The band is back!' })).toBeVisible();
  await expect(page.locator('.center .stars')).toHaveAttribute('aria-label', '1 of 5 stars');
  const after = await saved(page);
  expect([after.cash >= before.cash + 53, after.fame >= before.fame + 22, after.band!.show, after.band!.stats.shows]).toEqual([true, true, null, 1]);
  await page.getByRole('button', { name: 'Unload the van' }).click();
  await tab(page, 'Band');
  await page.locator('#goal').click();
  await expect(page.locator('#goal')).toContainText('Write a song');
});

test('a show finishes while the game is closed, and the star over the garage can be tapped', async ({ page }) => {
  await start(page, s => { named(s); s.band!.show = { venue: 'floor', stars: 4, songs: [], total: 300, left: 280 }; s.seen -= 10 * 60_000; });
  await page.getByRole('button', { name: 'Open the shop' }).click();
  await page.mouse.move(150, 200);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(-400, 0);
  await page.waitForTimeout(300);
  await tapStreet(page, -58, 114, 'left');
  await expect(page.locator('#sheet')).toContainText('+$131');
  await expect(page.locator('.fresh')).toContainText('Backyard party');
  await expect(page.locator('.rush')).toContainText('x1.5');
  await page.getByRole('button', { name: 'Unload the van' }).click();
  await expect(page.locator('#rush')).toContainText('x1.5');
});

test('a song can be written', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .5; });
  await start(page, s => { named(s); s.band!.writing = { total: 480, left: 3 }; });
  await tab(page, 'Band');
  await expect(page.getByRole('button', { name: /^Writing a song/ })).toBeDisabled();
  await page.getByRole('button', { name: 'Finish the song' }).click({ timeout: 10_000 });
  // only the pads and the cross are there. A tap beside the panel does nothing, and a reload lets the player start over
  await expect(page.locator('#sheet button')).toHaveCount(4); await page.locator('#shade').click({ position: { x: 20, y: 20 } }); await expect(page.locator('#jam')).toBeVisible();
  await page.reload(); await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click();
  // leaving ends it with the lowest score
  await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByRole('button', { name: 'Add to the setlist' })).toBeVisible(); await expect(page.locator('.score')).toContainText('Shaky');
  const { songs, kept, writing } = (await saved(page)).band!;
  expect([songs.length, songs[0]!.stars, kept.map(x => x.name), writing]).toEqual([1, 1, ['The Fridge Hum'], null]);
});

test('a shop from before the band opens with everything in it, and hears the noise', async ({ page }) => {
  await start(page, s => { noisy(s); s.cash = 4321; s.depts[0]!.shelves[0]!.stock = 0; s.depts[1]!.shelves[0]!.stock = 0; s.v = 3; delete (s as Partial<State>).band; });
  await expect(page.locator('#cash')).toContainText('4,321');
  await expect(page.locator('#goal')).toContainText('Find out what that noise is');
  const s = await saved(page);
  expect([s.v, s.band, s.cash, s.fame, s.depts.length, s.goal.index, s.stats.helped]).toEqual([SAVE_VERSION, null, 4321, 760, 2, 18, 40]);
});

test('while the band is away, the button says when somebody can go on stage, and what they are good at only counts there', async ({ page }) => {
  await start(page, s => { named(s); s.band!.show = { venue: 'floor', stars: 1, songs: [], total: 300, left: 200 }; }); await tab(page, 'Band');
  await page.locator('.band .loud').click(); await page.locator('.who').first().click(); await page.getByRole('button', { name: /^Change what Dot plays/ }).click(); await expect(page.getByRole('heading', { name: 'While on stage' })).toBeVisible(); await expect(page.locator('.stats')).toContainText('+5% fame');
  const go = page.getByRole('button', { name: 'Rest on the sofa' }); await expect(go).toBeDisabled(); await expect(go).toContainText(/Back in\s*3:\d\d/);
});

test('a better instrument changes Sound and the shelf, but not during a show', async ({ page }) => {
  await start(page, s => { named(s); Object.assign(s.depts[0]!.shelves[0]!, { grade: 2, stock: 200, progress: -1 }); Object.assign(s.depts[0]!.shelves[2]!, { open: true, stock: 50 }); });
  await tab(page, 'Band');
  await press(page, 'Dot');
  const before = await saved(page), sold = before.stats.sold;
  await page.locator('.pick.good').click();
  await expect(page.locator('.pick.now')).toContainText('Sound 4');
  await expect(page.locator('.loud b')).toHaveText('Sound 6');
  const after = await saved(page), dot = after.band!.members[0]!;
  // the old ukulele goes back, so the shelf is only down by what was sold meanwhile
  expect([dot.grade, after.depts[0]!.shelves[0]!.stock, after.band!.stats.gifts]).toEqual([2, 200 - after.stats.sold + sold, 1]);
  await page.locator('[data-item=electric]').click();
  await expect(page.locator('.pick.now')).toContainText('Sound 1');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Play a show' }).click();
  await page.getByRole('button', { name: /^Go to the shop floor/ }).click();
  await expect(page.getByRole('button', { name: 'Dot', exact: true })).toHaveCount(0);
});

test('a tap on the garage door presses nothing in the Band tab that opens under the finger', async ({ page }) => {
  await start(page, s => { named(s); s.cash = 100_000; s.band!.goal = 99; });
  // from the bottom of the door to the top, so the finger is over the setlist, the big buttons, the record and the garage
  for (const up of [2, 8, 15, 22, 30, 40, 50, 60]) {
    await page.locator('#street').hover(); await page.mouse.wheel(-2000, 0); await page.waitForTimeout(150);
    await tapStreet(page, -60, up, 'left');
    await expect(page.locator('#tabs .on')).toHaveText('Band'); await page.waitForTimeout(100); await expect(page.locator('#sheet')).toHaveCount(0);
    await tab(page, 'Shop');
  }
  const { cash, band } = await saved(page); expect([band!.slots, band!.writing]).toEqual([1, null]); expect(cash).toBeGreaterThanOrEqual(100_000);
});

test('the setlist shows which slots are filled, free and locked, and always fits', async ({ page }) => {
  await start(page, s => { named(s); s.cash = 1e6; });
  await tab(page, 'Band'); const locked = page.locator('.later i'), free = page.locator('.free'), fits = async () => expect(await page.locator('.band').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  await expect(page.locator('.set .stars')).toHaveCount(1); await expect(page.getByRole('heading', { name: 'Setlist' })).toBeVisible();
  for (const [i, cost] of ['$4,000', '$15,000', '$150k', '$600k'].entries()) {
    await expect(free).toHaveCount(i); await expect(locked).toHaveCount(3 - i); await fits();
    await page.getByRole('button', { name: `Unlock song slot ${i + 2}, ${cost}` }).click();
  }
  await expect(free).toHaveCount(4); await expect(page.locator('.slot')).toHaveCount(0); await fits();
});

test('people rest on the sofa and swap places by tapping the garage', async ({ page }) => {
  await start(page, s => { named(s); s.depts.push(newDept('brass', 8)); welcome(s); });
  await tab(page, 'Band');
  // the first seat on the sofa
  await expect(async () => {
    const [x, y] = await page.locator('#garage').evaluate((c: HTMLCanvasElement) => { const scale = Math.floor(c.width / 178), k = c.width / c.clientWidth / scale, r = c.getBoundingClientRect(); return [r.left + 13 / k, r.bottom - 48 / k]; });
    await page.touchscreen.tap(x!, y!);
    await expect(page.getByRole('heading', { name: 'Gus' })).toBeVisible({ timeout: 300 });
  }).toPass();
  await page.getByRole('button', { name: 'Go on stage' }).click();
  await page.locator('[data-member=dot]').click();
  await expect(page.locator('#sheet')).toHaveCount(0);
  await press(page, 'Moe');
  await page.getByRole('button', { name: 'Rest on the sofa' }).click();
  await expect(page.locator('#sheet')).toHaveCount(0);
  const { members } = (await saved(page)).band!;
  expect(members.map(m => [m.id, m.stage])).toEqual([['gus', true], ['moe', false], ['dot', false]]);
});

for (const [how, score] of [['touch', 'Great50%'], ['keyboard', 'Great50%'], ['half', 'Good30%'], ['hammering', 'Shaky10%'], ['nothing', 'Shaky10%']] as const) test(`the songwriting game by ${how}`, async ({ page }) => {
  await start(page, s => { named(s); s.cash = 5000; s.band!.writing = { total: 480, left: 0 }; });
  await page.addInitScript(() => { Math.random = () => 0; }); await page.reload();
  await tab(page, 'Band');
  await page.getByRole('button', { name: 'Finish the song' }).click();
  if (how == 'touch' || how == 'keyboard') await jam(page, how); if (how == 'half') await jam(page, 'touch', 15);
  if (how == 'hammering') await page.evaluate(() => { const id = setInterval(() => { if (!document.querySelector('#jam')) return clearInterval(id); for (const key of ['1', '2', '3']) dispatchEvent(new KeyboardEvent('keydown', { key })); }, 120); });
  // with this luck every try gets 1 star, and the game always adds one
  await expect(page.locator('.got .stars')).toHaveAttribute('aria-label', '2 of 5 stars', { timeout: 30_000 }); await expect(page.locator('.score')).toHaveText(score); await expect(page.locator('.drafts b').first()).toHaveText('The band');
  await page.getByRole('button', { name: 'Add to the setlist' }).click();
  await page.getByRole('button', { name: /^Unlock song slot/ }).click();
  await expect(page.locator('.set .stars')).toHaveCount(1); await expect(page.locator('.set .free')).toHaveCount(1);
  await expect(page.getByRole('button', { name: /^Unlock song slot/ })).toBeDisabled();
});

test('a new shop brings its musician, who then wants a stage spot', async ({ page }) => {
  await start(page, s => { named(s); s.fame = 3000; s.cash = 40_000; });
  await tab(page, 'Band');
  await press(page, 'Crates');
  await expect(page.locator('#toast')).toContainText('The next shop will bring someone');
  await expect(page.locator('#sheet')).toHaveCount(0);
  await tab(page, 'Shop');
  await press(page, 'Build next shop');
  await page.getByRole('button', { name: /^Build it/ }).click();
  await expect(page.getByRole('heading', { name: 'Gus joins the band!' })).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Welcome to the garage' }).click();
  await tab(page, 'Band');
  await press(page, 'Crates');
  await page.getByRole('button', { name: /^Make a stage spot/ }).click();
  await press(page, 'Gus');
  await expect(page.locator('#sheet .pick:not(.sold-out)')).toHaveCount(2);
  await page.getByRole('button', { name: 'Go on stage' }).click();
  await expect(page.locator('#sheet')).toHaveCount(0);
  expect((await saved(page)).band!.members.map(m => [m.id, m.stage])).toEqual([['dot', true], ['moe', true], ['gus', true]]);
});

test('from the very start to a first show with the playtest buttons', async ({ page }) => {
  await start(page);
  const settings = async (...names: string[]) => { await page.getByRole('button', { name: 'Settings' }).click(); for (const name of names) await page.getByRole('button', { name, exact: true }).click(); if (await page.locator('#sheet').count()) await page.keyboard.press('Escape'); };
  await settings('+$50k', '+1 level', '+1 level', '+1 level', '+1 level');
  await expect(page.locator('#fame')).toContainText('Fame level 5');
  await press(page, 'Build next shop');
  await page.getByRole('button', { name: /^Build it/ }).click();
  await expect(page.locator('#goal')).toContainText('Find out what that noise is');
  await press(page, 'Garage'); await page.getByRole('button', { name: 'Welcome to the garage' }).click();
  await page.getByRole('button', { name: 'Play a show' }).click();
  await page.getByRole('button', { name: /^Go to the shop floor/ }).click();
  await settings('Skip waits');
  await page.getByRole('button', { name: 'They are back!' }).click();
  await expect(page.locator('#sheet')).toContainText('+$53');
});

test('the shop shows the band\'s goal once its own are finished', async ({ page }) => {
  await start(page, s => { named(s); s.goal.index = 99; });
  await expect(page.locator('#goal')).toContainText('Play your first show');
  await page.locator('#goal').click();
  await expect(page.locator('.band')).toBeVisible();
  await tab(page, 'Shop');
  await press(page, 'Garage'); await page.getByRole('button', { name: 'Play a show' }).click();
  await page.getByRole('button', { name: /^Go to the shop floor/ }).click();
  await tab(page, 'Shop');
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Skip waits' }).click();
  await expect(page.locator('#gig')).toHaveCount(0);
  await press(page, 'Garage'); await page.getByRole('button', { name: 'Unload the van' }).click();
  await page.locator('#goal.done').click();
  await expect(page.locator('#goal')).toContainText('Write a song');
  await expect(page.locator('#street')).toBeVisible();
});

test('the goal bar goes away when nothing is left, on both tabs', async ({ page }) => {
  await start(page, s => { named(s); s.goal.index = 99; s.band!.goal = 99; });
  await expect(page.locator('#tabs')).toBeVisible();
  await expect(page.locator('#goal')).toHaveCount(0);
  await tab(page, 'Band');
  await expect(page.locator('.band')).toBeVisible();
  await expect(page.locator('#goal')).toHaveCount(0);
  // the tabs still sit at the very bottom
  expect(await page.locator('#tabs').evaluate(e => Math.round(innerHeight - e.getBoundingClientRect().bottom))).toBe(0);
});

test('a full sofa opens a list, and everyone on it can be reached', async ({ page }) => {
  await start(page, s => { named(s); for (const d of DEPARTMENTS.slice(2)) s.depts.push(newDept(d.id, 8)); welcome(s); s.band!.members[1]!.stage = false; });
  await tab(page, 'Band');
  const [x, y] = await page.locator('#garage').evaluate((c: HTMLCanvasElement) => { const scale = Math.floor(c.width / 178), k = c.width / c.clientWidth / scale, r = c.getBoundingClientRect(); return [r.left + 40 / k, r.bottom - 50 / k]; });
  await page.touchscreen.tap(x!, y!);
  await expect(page.locator('#sheet .pick')).toHaveCount(CAST.length - 1);
  await page.locator('[data-member=gus]').click();
  await expect(page.getByRole('heading', { name: 'Gus' })).toBeVisible();
  await page.getByRole('button', { name: 'Go on stage' }).click();
  expect((await saved(page)).band!.members.filter(m => m.stage).map(m => m.id)).toEqual(['dot', 'gus']);
});

test('gear for the garage changes every show, and says by how much', async ({ page }) => {
  await start(page, s => { named(s); s.cash = 100_000; s.band!.stats.shows = 1; });
  await tab(page, 'Band'); await expect(page.locator('.band')).toContainText('Sound 4');
  // by tapping the posters on the wall
  const box = (await page.locator('#garage').boundingBox())!, up = await page.locator('#garage').evaluate((c: HTMLCanvasElement) => { const k = Math.max(1, Math.floor(c.width / 178)), floor = Math.ceil(c.height / k) - 36; return (Math.max(16, Math.round(floor / 2) - 13) + 8) * k * c.clientWidth / c.width; });
  await page.touchscreen.tap(box.x + 40, box.y + up);
  await expect(page.getByRole('heading', { name: 'Every show' })).toBeVisible(); await expect(page.locator('.row').nth(1)).toContainText('+1 room for boxes');
  for (const name of ['Tour bus, $8,000', 'Amps, $12,000', 'Posters, $10,000']) await page.getByRole('button', { name: `Upgrade: ${name}` }).click();
  await expect(page.locator('.row').first()).toContainText(/6%.*12% shorter/);
  await page.getByRole('button', { name: 'Close' }).click(); await expect(page.locator('.band')).toContainText('Sound 4');
  await page.getByRole('button', { name: 'Play a show' }).click(); await expect(page.locator('.venue').first()).toContainText('4:42');
  expect((await saved(page)).band!.gear).toEqual({ bus: 1, amps: 1, posters: 1, rhymes: 0, tape: 0 });
  await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Upgrades' }).click(); await expect(page.getByRole('heading', { name: 'Every show' })).toBeVisible();
});

/** Where something in the picture of the garage is on the page, from its left and its bottom. */
const inGarage = (page: Page, x: (w: number) => number, up: number) => page.locator('#garage').evaluate((c: HTMLCanvasElement, [part, off, up]) => { const scale = Math.max(1, Math.floor(c.width / 178)), k = c.width / c.clientWidth / scale, r = c.getBoundingClientRect(), w = Math.ceil(c.width / scale); return [r.left + (part! * w + off!) / k, r.bottom - up! / k] as [number, number]; }, [x(1) - x(0), x(0), up]);
test('the sign on the next crates sells a stage spot', async ({ page }) => {
  await start(page, s => { named(s); s.fame = 3000; s.cash = 40_000; s.depts.push(newDept('brass', 8)); welcome(s); }); await tab(page, 'Band'); await page.waitForTimeout(300);
  const [x, y] = await inGarage(page, w => 46 + (w - 52) / 6 * 2.5, 41); await page.touchscreen.tap(x, y); await expect(page.getByRole('heading', { name: 'Move the crates' })).toBeVisible(); await page.getByRole('button', { name: /^Make a stage spot/ }).click(); expect((await saved(page)).band!.spots).toBe(3);
});
test('an instrument that is out of stock is shown, and the cat says why once', async ({ page }) => {
  await start(page, s => { named(s); s.tips = Object.keys(TOLD).filter(id => id != 'stock'); s.depts[0]!.shelves.forEach((x, i) => { x.open = i < 2; x.stock = 0; x.grade = 1; }); }); await tab(page, 'Band'); await press(page, 'Dot');
  await expect(page.getByRole('dialog', { name: 'The cat', exact: true })).toContainText('No stock, no solo'); await page.getByRole('button', { name: 'I will order more' }).click(); await expect(page.locator('.sold-out')).toHaveText(['Out of stock', 'Out of stock', 'Not sold yet']); await expect(page.getByRole('img', { name: /Acoustic guitar: out of stock/i })).toBeVisible(); expect(await page.locator('#sheet').evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  await page.keyboard.press('Escape'); await press(page, 'Dot'); await expect(page.locator('.sold-out')).toHaveCount(3); await expect(page.getByRole('dialog', { name: 'The cat', exact: true })).toHaveCount(0);
});
