import type { Page } from '@playwright/test';
import { SONGS } from '../src/content/band.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { arrange, formBand, lineup } from '../src/sim/band.ts';
import { newDept, type State } from '../src/sim/state.ts';
import { expect, jam, saved, start, test } from './play.ts';

/** A good band of five with Wim on stage, four songs that have been around, and four on an album. */
const known = (s: State) => {
  s.fame = 700_000; s.cash = 50_000; s.stats.helped = 40; s.goal.index = 40; s.depts.push(...DEPARTMENTS.slice(1, 6).map(d => newDept(d.id, 8))); formBand(s, 'Slightly Flat');
  const b = s.band!; b.spots = 6; b.slots = 4; b.venues = 5; b.stats.shows = 30; b.goal = 6; b.members.forEach(m => { m.skill = 5; }); arrange(s, lineup(s, null));
  b.songs = [{ name: 'The Duck Knows', stars: 5, plays: 2 }, { name: 'Wet Sock Blues', stars: 5, plays: 5 }, { name: 'Please Hold', stars: 3, plays: 1 }, { name: 'Gary Has the Keys', stars: 4, plays: 14 }]; b.kept = [['Eleven Spoons', 4], ['Soup Weather', 4], ['Laminated', 3], ['Middle Seat', 5]].map(([name, stars]) => ({ name: name as string, stars: stars as number }));
};
const tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name }).click();
const fits = async (page: Page, what = '#sheet') => expect(await page.locator(what).evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
const shot = (page: Page, name: string) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : null;

test('a hit takes the place of a worn song, which finishes an album', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; }); await start(page, s => { known(s); s.band!.writing = { total: 480, left: 0 }; });
  await tab(page, 'Band'); await expect(page.locator('.set .hit')).toHaveCount(2); await expect(page.locator('.set .stars').last()).toHaveAttribute('aria-label', '2 of 5 stars, 4 when it was new'); await fits(page, '.band'); await shot(page, 'band');
  await page.getByRole('button', { name: 'Finish the song' }).click(); await expect(page.getByLabel('Wim has a try')).toBeVisible(); await fits(page);
  await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByText("It's a hit!")).toBeVisible(); await expect(page.locator('.drafts b')).toHaveText(['The band', 'Wim', 'You']); await expect(page.locator('.score')).toHaveText('Shaky'); await expect(page.locator('.drafts button')).toHaveCount(0); await expect(page.locator('.kept')).toContainText('Gary Has the Keys'); await fits(page); await page.waitForTimeout(250); await shot(page, 'hit');
  await page.getByRole('button', { name: 'Add to the setlist' }).click(); await expect(page.getByRole('heading', { name: 'The album is out!' })).toBeVisible(); await expect(page.locator('#sheet .lines>div')).toHaveCount(5); await expect(page.getByLabel('+4% fame')).toBeVisible(); await page.waitForTimeout(250); await shot(page, 'album'); await fits(page);
  await page.getByRole('button', { name: 'Into the Book' }).click(); await expect(page.getByRole('tab', { name: 'Albums' })).toHaveAttribute('aria-selected', 'true'); await expect(page.getByRole('tab', { name: 'Collection' })).toHaveCount(0); await expect(page.getByLabel('0 of 5 songs')).toBeVisible(); await shot(page, 'albums');
  await page.locator('[data-album]').click(); await expect(page.locator('#sheet')).toContainText('Middle Seat'); await fits(page);
  const b = (await saved(page)).band!; expect([b.songs.length, b.songs[0]!.stars, b.kept.length, b.stats.hits]).toEqual([4, 5, 5, 1]);
});

test('songs get tired after a show, and the setlist says so', async ({ page }) => {
  await start(page, s => { known(s); s.band!.show = { venue: 'club', stars: 4, songs: s.band!.songs.map(x => x.name), total: 1800, left: 0 }; });
  await tab(page, 'Band'); await page.getByRole('button', { name: 'They are back!' }).click(); await expect(page.locator('.tired>div')).toHaveCount(1); await expect(page.locator('.tired')).toContainText('Wet Sock Blues'); await expect(page.locator('.tired .stars')).toHaveAttribute('aria-label', '4 of 5 stars, 5 when it was new'); await shot(page, 'review');
  await page.getByRole('button', { name: 'Unload the van' }).click(); await expect(page.locator('.set .worn')).toHaveCount(3);
});

test('every song name fits on one line of the setlist', async ({ page }) => {
  await start(page, known); await tab(page, 'Band');
  const long = await page.locator('.set b').first().evaluate((el, names) => names.filter(n => { el.textContent = n; return el.scrollWidth > el.clientWidth; }), SONGS); expect(long).toEqual([]);
});

test('all three pages of the Book fit in the switcher', async ({ page }) => {
  await start(page, s => { known(s); s.finds.owned = ['tuba']; s.band!.kept.push(...SONGS.slice(0, 30).map((name, i) => ({ name, stars: i % 5 + 1 }))); });
  await tab(page, 'Book'); await expect(page.getByRole('tab')).toHaveText(['Goals', 'Collection', 'Albums']); const tops = await page.getByRole('tab').evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().top))); expect(new Set(tops).size).toBe(1);
  await page.getByRole('tab', { name: 'Albums' }).click(); await expect(page.locator('[data-album]')).toHaveCount(6); await shot(page, 'row');
});

test('a well played song gets its star on the sheet, next to everything else', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .4; }); await start(page, s => { known(s); s.band!.writing = { total: 480, left: 0 }; });
  await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await jam(page, 'touch'); await expect(page.locator('.more')).toHaveAttribute('data-score', '2', { timeout: 30_000 }); await page.waitForTimeout(250); await shot(page, 'jam');
  await expect(page.getByLabel('50% chance of one more star: yes')).toBeVisible({ timeout: 30_000 }); await expect(page.locator('.drafts b')).toHaveText(['The band', 'Wim', 'You']); await expect(page.locator('.center .stars')).toHaveAttribute('aria-label', '4 of 5 stars'); await expect(page.locator('.kept')).toBeVisible(); await fits(page); await page.waitForTimeout(250); await shot(page, 'three');
});

test('the first song on an album brings the Book, before there are goals in it', async ({ page }) => {
  await start(page, s => { s.fame = 760; s.stats.helped = 40; s.goal.index = 18; s.depts.push(newDept('percussion', 8)); formBand(s, 'Slightly Flat'); s.band!.songs[0]!.plays = 1; s.band!.stats.shows = 1; s.band!.writing = { total: 480, left: 0 }; });
  await expect(page.locator('#tabs button')).toHaveText(['Shop', 'Band']); await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.kept')).toContainText('The Fridge Hum'); await fits(page); await shot(page, 'first'); await page.getByRole('button', { name: 'Add to the setlist' }).click();
  await tab(page, 'Book'); await expect(page.getByRole('heading', { name: 'Albums' })).toBeVisible(); await expect(page.getByRole('tab')).toHaveCount(0); await expect(page.getByLabel('1 of 5 songs')).toBeVisible(); await shot(page, 'early');
});
