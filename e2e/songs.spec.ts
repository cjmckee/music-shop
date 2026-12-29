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
  b.songs = [{ name: 'Gary Has the Keys', stars: 4, plays: 14 }, { name: 'Wet Sock Blues', stars: 5, plays: 5 }, { name: 'The Duck Knows', stars: 5, plays: 2 }, { name: 'Please Hold', stars: 3, plays: 1 }]; b.kept = [['Eleven Spoons', 4], ['Soup Weather', 4], ['Laminated', 3], ['Middle Seat', 5]].map(([name, stars]) => ({ name: name as string, stars: stars as number }));
};
const tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name }).click();
const fits = async (page: Page, what = '#sheet') => expect(await page.locator(what).evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
const shot = (page: Page, name: string) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${name}-${page.viewportSize()!.width}.png` }) : null;

test('a new song takes the place of the oldest one, which finishes an album', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; }); await start(page, s => { known(s); s.band!.writing = { total: 480, left: 0 }; });
  await tab(page, 'Band'); await expect(page.locator('.set .hit')).toHaveCount(2); await expect(page.locator('.set .stars').last()).toHaveAttribute('aria-label', '2 of 5 stars, 4 when it was new'); await expect(page.locator('.set .out')).toHaveText('Next to go: Gary Has the Keys'); await expect(page.locator('.set .out')).toHaveCount(1); await fits(page, '.band'); await shot(page, 'band');
  await page.getByRole('button', { name: 'Finish the song' }).click(); await expect(page.getByLabel('Wim has a try')).toBeVisible(); await fits(page);
  await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByText("It's a hit!")).toBeVisible(); await expect(page.locator('.drafts b')).toHaveText(['The band', 'Wim', 'You']); await expect(page.locator('.score')).toHaveText('Shaky'); await expect(page.locator('.drafts button')).toHaveCount(0); await expect(page.locator('.kept')).toContainText('Gary Has the Keys'); await fits(page); await page.waitForTimeout(250); await shot(page, 'hit');
  await page.getByRole('button', { name: 'Add to the setlist' }).click(); await expect(page.getByRole('heading', { name: 'The album is out!' })).toBeVisible(); await expect(page.locator('#sheet .lines>div')).toHaveCount(5); await expect(page.getByLabel('+4% fame')).toBeVisible(); await page.waitForTimeout(250); await shot(page, 'album'); await fits(page);
  await page.getByRole('button', { name: 'Into the Book' }).click(); await expect(page.getByRole('tab', { name: 'Albums' })).toHaveAttribute('aria-selected', 'true'); await expect(page.getByRole('tab', { name: 'Collection' })).toHaveCount(0); await expect(page.getByLabel('0 of 5 songs')).toBeVisible(); await shot(page, 'albums');
  await page.locator('[data-album]').click(); await expect(page.locator('#sheet')).toContainText('Middle Seat'); await fits(page);
  const b = (await saved(page)).band!; expect(b.songs[0]!.name).toBe('Wet Sock Blues'); expect([b.songs.length, b.songs.at(-1)!.stars, b.kept.length, b.stats.hits]).toEqual([4, 5, 5, 1]);
});

test('even a hit leaves when it is the oldest, and nothing is marked while there is a free slot', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; }); await start(page, s => { known(s); s.cash = 700_000; s.band!.songs.push(s.band!.songs.shift()!); s.band!.writing = { total: 480, left: 0 }; });
  await tab(page, 'Band'); await expect(page.locator('.set .out')).toHaveText('Next to go: Wet Sock Blues'); await shot(page, 'hit-out'); await page.getByRole('button', { name: 'Finish the song' }).click(); await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.kept')).toContainText('Wet Sock Blues'); await page.getByRole('button', { name: 'Add to the setlist' }).click(); await page.getByRole('button', { name: 'Into the Book' }).click(); await tab(page, 'Band');
  await expect(page.locator('.set .out')).toHaveText('Next to go: The Duck Knows'); await page.getByRole('button', { name: /^Unlock song slot 5/ }).click(); await expect(page.locator('.set .free')).toHaveCount(1); await expect(page.locator('.set .out')).toHaveCount(0);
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
  await tab(page, 'Book'); await expect(page.getByRole('tab')).toHaveText(['Goals', 'Finds', 'Albums']); const tops = await page.getByRole('tab').evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().top))); expect(new Set(tops).size).toBe(1);
  await page.getByRole('tab', { name: 'Albums' }).click(); await expect(page.locator('[data-album]')).toHaveCount(6); await shot(page, 'row');
});

test('a well played song gets its star on the sheet, next to everything else', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .4; }); await start(page, s => { known(s); s.band!.writing = { total: 480, left: 0 }; });
  await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await jam(page, 'touch'); await expect(page.locator('.more')).toHaveAttribute('data-score', '2', { timeout: 30_000 }); await page.waitForTimeout(250); await shot(page, 'jam');
  await expect(page.getByLabel('50% chance of one more star: yes')).toBeVisible({ timeout: 30_000 }); await expect(page.locator('.drafts b')).toHaveText(['The band', 'Wim', 'You']); await expect(page.locator('.got .stars')).toHaveAttribute('aria-label', '4 of 5 stars'); await expect(page.locator('.kept')).toBeVisible(); await fits(page); await page.waitForTimeout(250); await shot(page, 'three');
});

test('the first song on an album brings the Book, before there are goals in it', async ({ page }) => {
  await start(page, s => { s.fame = 760; s.stats.helped = 40; s.goal.index = 18; s.depts.push(newDept('percussion', 8)); formBand(s, 'Slightly Flat'); s.band!.songs[0]!.plays = 1; s.band!.stats.shows = 1; s.band!.writing = { total: 480, left: 0 }; });
  await expect(page.locator('#tabs button')).toHaveText(['Shop', 'Band']); await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.kept')).toContainText('The Fridge Hum'); await fits(page); await shot(page, 'first'); await page.getByRole('button', { name: 'Add to the setlist' }).click();
  await tab(page, 'Book'); await expect(page.getByRole('heading', { name: 'Albums' })).toBeVisible(); await expect(page.getByRole('tab')).toHaveCount(0); await expect(page.getByLabel('1 of 5 songs')).toBeVisible(); await shot(page, 'early');
});

/** Everything there is for songwriting. */
const equipped = (s: State) => { known(s); Object.assign(s.band!.gear, { rhymes: 5, tape: 2 }); s.band!.writing = { total: 480, left: 0 }; };

test('with everything bought, every try still fits beside the meter and on the sheet', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .6; }); await start(page, equipped);
  await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await expect(page.locator('.tries>i[role=img]')).toHaveCount(5); for (const name of ['The band has a try', 'Take two', 'Take three', 'Wim has a try', 'A chance of one more star']) await expect(page.getByLabel(name)).toBeVisible();
  // all on one line, inside the sheet, and with enough of the meter left to see its marks apart
  const boxes = await page.locator('.tries>*').evaluateAll(all => all.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, Math.round(r.top + r.height / 2)]; })), inside = await page.locator('.tries').evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, r.right]; }), meter = (await page.locator('.meter>span').boundingBox())!;
  expect(new Set(boxes.map(b => b[2])).size).toBe(1); boxes.forEach((b, i) => { expect(b[0]).toBeGreaterThanOrEqual(i ? boxes[i - 1]![1]! : inside[0]!); expect(b[1]).toBeLessThanOrEqual(inside[1]! + .5); }); expect(meter.width).toBeGreaterThan(80);
  await fits(page); await expect(page.locator('.more')).toHaveText('35%'); await jam(page, 'touch'); await expect(page.locator('.more')).toHaveText('75%', { timeout: 30_000 }); await page.waitForTimeout(250); await shot(page, 'takes');
  await expect(page.locator('.drafts b')).toHaveText(['The band', 'Take two', 'Take three', 'Wim', 'You'], { timeout: 30_000 }); await expect(page.getByLabel('75% chance of one more star: yes')).toBeVisible(); await expect(page.locator('.kept')).toBeVisible(); await expect(page.getByRole('button', { name: 'Add to the setlist' })).toBeInViewport({ ratio: 1 }); await fits(page); await page.waitForTimeout(250); await shot(page, 'everybody');
});

test('a hit with every try there is fits on the sheet', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => .99; }); await start(page, equipped);
  await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await page.getByRole('button', { name: 'Close' }).click(); await expect(page.getByText("It's a hit!")).toBeVisible(); await expect(page.locator('.drafts>div')).toHaveCount(5); await expect(page.locator('.kept')).toBeVisible(); await fits(page); await page.waitForTimeout(250); await shot(page, 'takes-hit');
});

test('the garage sells the rhyme book and the tape recorder, for every song', async ({ page }) => {
  await start(page, s => { known(s); s.cash = 782_000; s.band!.gear.rhymes = 2; });
  await tab(page, 'Band'); await page.getByRole('button', { name: 'Gear for the garage' }).click(); await expect(page.locator('#sheet h3').filter({ hasText: /every /i })).toHaveText(['Every show', 'Stars for every song']);
  const book = page.locator('.row', { hasText: 'Rhyme book' }), tape = page.locator('.row', { hasText: 'Tape recorder' }); await expect(book).toContainText(/\+10%.*\+15% chance/); await expect(tape).toContainText(/1.*2 tries/); await page.waitForTimeout(250); await fits(page); await shot(page, 'garage');
  // also with the longest numbers, on one line
  const long = await page.locator('.goods small').evaluateAll(all => all.filter(e => e.scrollWidth > e.clientWidth).length); expect(long).toBe(0);
  await page.getByRole('button', { name: 'Upgrade: Rhyme book, $120k' }).click(); await page.getByRole('button', { name: 'Upgrade: Tape recorder, $60,000' }).click(); await page.getByRole('button', { name: 'Upgrade: Tape recorder, $600k' }).click(); await expect(tape.getByRole('button')).toHaveText('Maxed'); await expect(tape).toContainText('3 tries');
  const { cash, band } = await saved(page); expect([band!.gear.rhymes, band!.gear.tape]).toEqual([3, 2]); expect(cash).toBeGreaterThanOrEqual(2000); expect(cash).toBeLessThan(10_000);
});
