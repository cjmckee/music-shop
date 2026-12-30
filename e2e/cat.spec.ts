import { ONE_STAR, OPENED, OPENING, TIPS, type TipId } from '../src/content/cat.ts';
import { DEPARTMENTS } from '../src/content/departments.ts';
import { GOALS } from '../src/content/goals.ts';
import { formBand } from '../src/sim/band.ts';
import { newDept, type State } from '../src/sim/state.ts';
import { expect, press, saved, start, tapStreet, test, named } from './play.ts';
import type { Page } from '@playwright/test';

// The cat: the opening, every tip once and at its own moment, and help with the goal in the bar.

const cat = (page: Page) => page.getByRole('dialog', { name: 'The cat', exact: true }), sheet = (page: Page) => page.locator('#sheet'), tab = (page: Page, name: string) => page.locator('#tabs button', { hasText: name }).click();
const garage = (s: State, shops = 2) => { s.fame = 9000; s.cash = 100_000; s.stats.helped = 40; s.goal.index = 20; s.depts.push(...DEPARTMENTS.slice(1, shops).map(d => newDept(d.id, 8))); formBand(s, 'Test'); s.tips = [OPENED]; };
/** Everything but this one has been said. */
const only = (s: State, id: TipId) => { s.tips = [OPENED, ...Object.keys(TIPS).filter(x => x != id)]; };

/** The panel is all on the screen, what it is about is lit up and not covered, and the button makes it go away for good. */
async function says(page: Page, id: TipId, text: string = TIPS[id].text) {
  await expect(cat(page)).toContainText(text); await page.waitForTimeout(400);
  const [panel, light, size] = await Promise.all([cat(page).boundingBox(), page.locator('.light').boundingBox(), page.viewportSize()]);
  expect(panel!.y).toBeGreaterThan(50); expect(panel!.y + panel!.height).toBeLessThanOrEqual(size!.height);
  expect(light!.width).toBeGreaterThan(20); expect(light!.y).toBeGreaterThan(-6); expect(light!.y + light!.height).toBeLessThanOrEqual(size!.height + 6); expect(light!.y + light!.height < panel!.y || light!.y > panel!.y + panel!.height, `${id} is covered`).toBe(true);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tip-${id}-${size!.width}.png`, scale: 'css' });
  await page.getByRole('button', { name: TIPS[id].reply }).click(); await expect(cat(page)).toHaveCount(0); expect((await saved(page)).tips).toContain(id);
}

test('somebody new meets the cat, looks at the garage, and then the first customer comes', async ({ page }) => {
  await page.goto('/'); await expect(page.getByRole('heading', { name: 'Music Alley' })).toBeVisible(); await expect(cat(page)).toContainText(OPENING[0]!.text);
  // nobody needs help before it is over
  await page.waitForTimeout(3500); await page.getByRole('button', { name: OPENING[0]!.reply }).click(); await expect(cat(page)).toContainText(OPENING[1]!.text); await expect(page.getByRole('heading', { name: 'Music Alley' })).toHaveCount(0);
  await page.waitForTimeout(1500); expect((await saved(page)).tips).toEqual([]);
  await page.getByRole('button', { name: OPENING[1]!.reply }).click(); await expect(cat(page)).toHaveCount(0); expect((await saved(page)).tips).toEqual([OPENED]);
  await expect(async () => { await press(page, 'Help a customer'); await expect(page.locator('.pick').first()).toBeVisible({ timeout: 200 }); }).toPass({ timeout: 6000 });
  await page.reload(); await expect(page.locator('#cash')).toBeVisible(); await expect(cat(page)).toHaveCount(0);
});

test('closed halfway, the opening starts again, and works with the keyboard', async ({ page }) => {
  await page.goto('/'); await expect(cat(page)).toBeFocused(); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect(cat(page)).toContainText(OPENING[1]!.text);
  await page.reload(); await expect(cat(page)).toContainText(OPENING[0]!.text); await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await expect(cat(page)).toHaveCount(0);
});

test('starting over brings the opening back', async ({ page }) => {
  await start(page); await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Delete my shop' }).click(); await page.getByRole('button', { name: 'Yes, delete my shop' }).click();
  await expect(cat(page)).toContainText(OPENING[0]!.text);
});

test('the first show: one star, and what gets more', async ({ page }) => {
  await start(page, s => { garage(s); s.band!.show = { venue: 'floor', stars: 1, songs: ['The Fridge Hum'], total: 60, left: 0 }; }); await tab(page, 'Band');
  await page.getByRole('button', { name: 'They are back!' }).click(); await expect(sheet(page)).toContainText('The band is back!'); await expect(cat(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Unload the van' }).click(); await says(page, 'stars', ONE_STAR);
  // and that number can be tapped
  await page.getByRole('button', { name: /^Sound 4/ }).click(); await expect(sheet(page).locator('.out')).toHaveText(['2', '2']);
});

test('a better first show gets no comment on the star', async ({ page }) => { await start(page, s => { garage(s); s.band!.stats.shows = 1; }); await tab(page, 'Band'); await says(page, 'stars'); });

test('the songwriting game waits for the cat, and then the first old song goes on an album', async ({ page }) => {
  await start(page, s => { garage(s); s.tips.push('stars'); s.band!.writing = { total: 480, left: 0 }; }); await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click();
  // it would be over by now
  await expect(cat(page)).toBeVisible(); await page.keyboard.press('1'); await page.waitForTimeout(3000); await expect(page.locator('#jam')).toBeVisible(); await says(page, 'jam'); await expect(page.locator('#jam')).toBeVisible();
  await page.keyboard.press('Escape'); await expect(sheet(page)).toContainText('Goes on an album'); await expect(sheet(page)).toContainText('The Fridge Hum');
  // Escape closes what the cat says, and not the song below it
  await expect(cat(page)).toBeVisible(); await page.keyboard.press('Escape'); await expect(cat(page)).toHaveCount(0); await expect(page.getByRole('button', { name: 'Add to the setlist' })).toBeVisible(); expect((await saved(page)).tips).toEqual([OPENED, 'stars', 'jam', 'album']);
});
test('an old song goes on an album', async ({ page }) => { await start(page, s => { garage(s); only(s, 'album'); s.band!.writing = { total: 480, left: 0 }; }); await tab(page, 'Band'); await page.getByRole('button', { name: 'Finish the song' }).click(); await page.keyboard.press('Escape'); await says(page, 'album'); });

const songs = (...names: string[]) => names.map((name, i) => ({ name, stars: 5 - i, plays: 0 }));
test('the dashed song is next to go, once there is more than one and no free slot', async ({ page }) => {
  await start(page, s => { garage(s); only(s, 'queue'); s.band!.slots = 2; s.band!.songs = songs('Soup Weather', 'Reply All'); }); await tab(page, 'Band'); await says(page, 'queue'); await expect(page.locator('.set .out')).toContainText('Soup Weather');
});
for (const [what, slots, names] of [['one song', 1, ['Soup Weather']], ['a free slot', 3, ['Soup Weather', 'Reply All']]] as const) test(`with ${what} nothing has to be said about the queue`, async ({ page }) => {
  await start(page, s => { garage(s); only(s, 'queue'); s.band!.slots = slots; s.band!.songs = songs(...names); }); await tab(page, 'Band'); await page.waitForTimeout(800); await expect(cat(page)).toHaveCount(0);
});

test('a song gets tired', async ({ page }) => {
  await start(page, s => { garage(s); only(s, 'tired'); const b = s.band!; b.songs = [{ name: 'Soup Weather', stars: 5, plays: 5 }]; b.members.forEach(m => { m.skill = 5; m.grade = 3; }); b.stats.shows = 5; b.show = { venue: 'floor', stars: 4, songs: ['Soup Weather'], total: 60, left: 0 }; }); await tab(page, 'Band');
  await page.getByRole('button', { name: 'They are back!' }).click(); await says(page, 'tired'); await expect(sheet(page).locator('.change')).toHaveText('Sound2221');
});

test('whoever is on stage finishes the song: only when somebody better is resting and can still go up', async ({ page }) => {
  const ready = (s: State) => { garage(s, 3); only(s, 'finish'); const b = s.band!; b.writing = { total: 480, left: 0 }; b.members[2]!.skill = 4; }; await start(page, ready); await tab(page, 'Band'); await says(page, 'finish'); await expect(page.getByRole('button', { name: 'Finish the song' })).toBeVisible();
});
for (const [why, change] of [['the best are on stage', (s: State) => { s.band!.members.forEach(m => { m.skill = 3; }); }], ['the band is away', (s: State) => { s.band!.show = { venue: 'floor', stars: 1, songs: [], total: 300, left: 200 }; }]] as const) test(`nothing to say about who finishes the song when ${why}`, async ({ page }) => {
  await start(page, s => { garage(s, 3); only(s, 'finish'); s.band!.writing = { total: 480, left: 0 }; s.band!.members[2]!.skill = 4; change(s); }); await tab(page, 'Band'); await page.waitForTimeout(800); await expect(cat(page)).toHaveCount(0);
});
test('the first sales rush, and only one tip for one review', async ({ page }) => {
  await start(page, s => { garage(s); s.tips = Object.keys(TIPS).filter(x => x != 'rush' && x != 'tired').concat(OPENED); const b = s.band!; b.songs = [{ name: 'Soup Weather', stars: 5, plays: 5 }]; b.stats.shows = 5; b.show = { venue: 'floor', stars: 4, songs: ['Soup Weather'], total: 60, left: 0 }; }); await tab(page, 'Band');
  await page.getByRole('button', { name: 'They are back!' }).click(); await says(page, 'rush'); await expect(sheet(page).locator('.rush')).toContainText('Sales rush'); await page.waitForTimeout(500); await expect(cat(page)).toHaveCount(0);
  // the shop shows it on what they played, and only there
  await page.getByRole('button', { name: 'Unload the van' }).click(); await tab(page, 'Shop'); await press(page, `Manage ${named('Strings')}`); await expect(sheet(page).getByRole('img', { name: 'Sales rush' })).toHaveCount(1); await expect(sheet(page).locator('.row', { hasText: 'Ukulele' })).toContainText('x1.5');
});

test('somebody is on the sofa, but not right after another tip', async ({ page }) => {
  await start(page, s => { garage(s, 3); only(s, 'sofa'); }); await tab(page, 'Band'); await says(page, 'sofa');
});
test('one tip at a time', async ({ page }) => {
  await start(page, s => { garage(s, 3); s.band!.stats.shows = 1; }); await tab(page, 'Band'); await says(page, 'stars'); await page.waitForTimeout(1500); await expect(cat(page)).toHaveCount(0); expect((await saved(page)).tips).toEqual([OPENED, 'stars']);
});

test('the first dig and the goals page', async ({ page }) => {
  await start(page, s => { garage(s, 3); s.tips.push('sofa'); s.finds.market = 'shoebox'; s.finds.paid = true; s.band!.goal = 99; }); await press(page, 'Flea market'); await page.getByRole('button', { name: 'Dig', exact: true }).click(); await expect(cat(page)).toHaveCount(0);
  await page.locator('[data-cell="0"]').click(); if (await page.locator('.junk .hit').count()) return;
  await says(page, 'dig'); await page.locator('[data-cell="24"]').click(); await expect(cat(page)).toHaveCount(0);
});
test('the first find: what it is, and it has to go somewhere', async ({ page }) => {
  await start(page, s => { garage(s, 3); only(s, 'find'); s.finds.market = 'shoebox'; s.finds.paid = true; s.band!.goal = 99; }); await press(page, 'Flea market'); await page.getByRole('button', { name: 'Dig', exact: true }).click();
  while (!await page.locator('.junk .hit').count()) await page.locator('[data-cell]:enabled').first().click({ timeout: 3000 });
  await expect(page.getByRole('heading', { name: 'Found it!' })).toBeVisible(); await says(page, 'find');
  // neither a tap beside it nor Escape gets around the choice
  const book = page.getByRole('button', { name: 'Into the Book' }); await expect(book).toBeDisabled(); await page.keyboard.press('Escape'); await page.touchscreen.tap(180, 62); await expect(book).toBeVisible(); expect(await sheet(page).evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/pick-${page.viewportSize()!.width}.png` });
  await page.locator('[data-place=band]').click(); await expect(book).toBeEnabled(); await book.click(); await page.locator('[data-find]').click(); await expect(cat(page)).toHaveCount(0); await page.keyboard.press('Escape'); await expect(sheet(page)).toHaveCount(0);
});
test('notes on the goals page', async ({ page }) => { await start(page, s => { garage(s, 3); only(s, 'board'); s.board.notes[0] = { kind: 'sell', of: 'ukulele', have: 3 }; }); await tab(page, 'Book'); await says(page, 'board'); });

test('the cat on the counter and in the bar gives the hint, and says so when there is nothing left', async ({ page }) => {
  await start(page); await expect(page.getByAltText('Ask the cat')).toBeVisible(); await tapStreet(page, 145, 20); await expect(page.locator('#toast.on.by-cat')).toContainText(GOALS[0]!.hint); await expect(sheet(page)).toHaveCount(0);
});
test('with every goal done, the cat has nothing to add', async ({ page }) => { await start(page, s => { s.goal.index = 999; }); await expect(page.locator('#goal')).toHaveCount(0); await tapStreet(page, 145, 20); await expect(page.locator('#toast.on')).toContainText('I will think of something'); });

test('what fame brings: only the next shop has a name, and the band is a rumor', async ({ page }) => {
  await start(page); await page.getByRole('button', { name: /Fame level 1/ }).click(); await expect(sheet(page).locator('.opens h3')).toHaveText([named('Percussion'), 'Something in the garage', 'Another shop', 'Another shop']); await expect(sheet(page).locator('.renown')).toHaveText('0 of 40');
  expect(await sheet(page).evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(0);
});
test('the meter at a venue, a full stage at the sound check, and the album that is filling up', async ({ page }) => {
  await start(page, s => { garage(s, 8); const b = s.band!; b.spots = 6; b.venues = 5; b.members.forEach((m, i) => { m.stage = i < 6; }); b.kept = [{ name: 'Soup Weather', stars: 4 }, { name: 'Reply All', stars: 2 }]; s.tips = []; s.board.next = 3600; s.board.notes = s.board.notes.map(() => ({ left: 3600, was: null })); }); await tab(page, 'Band');
  const fits = async () => expect(await sheet(page).evaluate(e => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth].map(n => Math.max(0, n)))).toEqual([0, 0]);
  await page.getByRole('button', { name: 'Play a show' }).click(); await expect(sheet(page).getByRole('img', { name: /^Sound \d+ of \d+ for one more star$/ }).first()).toBeVisible(); await fits(); await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Sound/ }).click(); await expect(sheet(page).locator('.wire')).toHaveCount(6); await fits(); await sheet(page).getByRole('button', { name: /^Dot, brings/ }).click(); await page.getByRole('button', { name: /^Change what Dot plays/ }).click(); await expect(sheet(page)).toContainText('+4%'); await fits(); await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await tab(page, 'Book'); await page.getByRole('tab', { name: 'Albums' }).click(); await page.locator('.album').first().click(); await expect(sheet(page).locator('.lines>div')).toHaveCount(5); await expect(sheet(page)).toContainText('Old song 3'); await expect(sheet(page).locator('.worth')).toHaveText('+3%'); await expect(sheet(page).locator('.worth').getByRole('img', { name: '3 of 5 stars' })).toBeVisible(); await fits();
});
