import { PRODUCTS } from '../src/content/departments.ts';
import { newDept, SAVE_VERSION } from '../src/sim/state.ts';
import { expect, meetCat, press, saved, start, tapStreet, test, named } from './play.ts';

test('a new player makes a sale within 30 seconds, then orders and unpacks', async ({ page }) => {
  await start(page);
  await expect.poll(async () => (await saved(page)).stats.sold, { timeout: 30_000 }).toBeGreaterThan(0);
  await tapStreet(page, 32, 12);
  await page.getByRole('button', { name: /^Order/ }).click();
  await expect(page.getByRole('button', { name: /On its way/ })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect.poll(async () => (await saved(page)).depts[0]!.shelves[0]!.crate, { timeout: 20_000 }).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  await tapStreet(page, 32, 12);
  await expect.poll(async () => (await saved(page)).stats.unpacked).toBe(1);
});

test('helping: the right answer pays and the wrong one does not', async ({ page }) => {
  await start(page, s => s.depts[0]!.shelves.forEach(x => { x.open = true; x.stock = 9; }));
  for (const right of [true, false]) {
    await expect(async () => {
      await press(page, 'Help a customer');
      await expect(page.locator('.pick').first()).toBeVisible({ timeout: 300 });
    }).toPass({ timeout: 30_000 });
    const clue = (await page.locator('.say').innerText()).trim();
    const id = Object.values(PRODUCTS).find(p => p.clues.includes(clue))!.id, before = await saved(page);
    await page.locator(right ? `[data-item=${id}]` : `.pick:not([data-item=${id}])`).first().click();
    await expect(page.locator('.pay')).toHaveText(right ? `+$${Math.round(PRODUCTS[id]!.sell * 1.2)}+20% +3` : 'No sale');
    const after = await saved(page);
    expect(after.stats.helped - before.stats.helped).toBe(right ? 1 : 0);
    expect(after.stats.missed - before.stats.missed).toBe(right ? 0 : 1);
    await page.getByRole('button', { name: right ? 'Next!' : 'Oh well' }).click();
    await expect(page.locator('#sheet')).toHaveCount(0);
  }
});

test('a customer on the street can be tapped', async ({ page }) => {
  await start(page);
  await expect(async () => {
    await tapStreet(page, 84, -5);
    await expect(page.locator('.pick').first()).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 20_000 });
});

test('a customer can be closed and opened again, and still wants the same thing', async ({ page }) => {
  await start(page, s => s.depts[0]!.shelves.forEach(x => { x.open = true; x.stock = 9; }));
  const clues: string[] = [];
  for (let i = 0; i < 3; i++) {
    await expect(async () => {
      await press(page, 'Help a customer');
      await expect(page.locator('.say')).toBeVisible({ timeout: 300 });
    }).toPass({ timeout: i ? 2000 : 20_000 });
    clues.push(await page.locator('.say').innerText());
    await page.keyboard.press('Escape');
    await expect(page.locator('#sheet')).toHaveCount(0);
  }
  expect(new Set(clues).size).toBe(1);
});

test('the last item is held while its customer is being served', async ({ page }) => {
  test.setTimeout(90_000);
  await start(page, s => { s.depts[0]!.shelves[0]!.stock = 3; });
  await expect(async () => {
    await press(page, 'Help a customer');
    await expect(page.locator('.pick').first()).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 20_000 });
  // everything but the held one sells while the panel stays open
  await expect.poll(async () => (await saved(page)).depts[0]!.shelves[0]!.stock, { timeout: 60_000 }).toBe(1);
  await page.waitForTimeout(15_000);
  await page.locator('[data-item=ukulele]').click();
  await expect(page.locator('.pay')).toContainText('+$22');
  expect((await saved(page)).depts[0]!.shelves[0]!.stock).toBe(0);
});

for (const [who, button, result] of [
  ['Roadie', /^Fetch: Electric guitar/, /Electric guitar delivered/],
  ['Teacher', /^Sell all/, /^\+\$/],
  ['Critic', /^Give them the tour/, /Sales x2/],
] as const) {
  test(`special visitor: ${who}`, async ({ page }) => {
    await start(page, s => {
      s.fame = 60;
      s.depts[0]!.shelves.forEach(x => { x.open = true; x.stock = 40; });
      s.depts[0]!.orders = [{ shelf: 2, units: 12, total: 360, left: 350 }];
    });
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('button', { name: who, exact: true }).click();
    await expect(async () => {
      if (await page.locator('#sheet').count()) await page.keyboard.press('Escape');
      await tapStreet(page, 14, -5);
      await expect(page.getByRole('button', { name: button })).toBeVisible({ timeout: 300 });
    }).toPass({ timeout: 25_000 });
    await page.getByRole('button', { name: button }).click();
    await expect(page.locator('.pay')).toHaveText(result);
    const s = await saved(page);
    expect(s.stats.visitors).toBe(1);
    if (who == 'Critic') await expect(page.locator('#boost')).toContainText('x2');
    if (who == 'Roadie') await expect.poll(async () => (await saved(page)).depts[0]!.shelves[2]!.crate).toBe(12);
  });
}

test('a shop needs fame as well as cash', async ({ page }) => {
  await start(page, s => { s.cash = 5000; s.fame = 200; });
  await press(page, 'Build next shop');
  const build = page.getByRole('button', { name: /^Build it/ });
  await expect(build).toBeDisabled(); await expect(build).toContainText('Fame level 4');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: '+1 level' }).click(); await page.keyboard.press('Escape');
  await press(page, 'Build next shop');
  await expect(build).toBeEnabled(); await expect(build).not.toContainText('Fame');
});

test('unlock, upgrade and build Percussion', async ({ page }) => {
  await start(page, s => { s.cash = 5000; s.fame = 300; });
  await tapStreet(page, 32, 12);
  await page.getByRole('button', { name: /^Unlock/ }).first().click();
  await page.getByRole('tab', { name: 'Upgrades' }).click();
  await page.getByRole('button', { name: /Upgrade: Faster van/ }).click();
  await expect(page.locator('.row').first()).toContainText('$36');
  await page.getByRole('button', { name: /Make Ukulele Standard/ }).click();
  await expect(page.locator('.row').first()).toContainText('$54');
  await page.getByRole('button', { name: 'Close' }).click();
  await press(page, 'Build next shop');
  await page.getByRole('button', { name: /^Build it/ }).click();
  await expect(page.locator('#toast')).toContainText(named('Percussion') + ' is open', { timeout: 8000 });
  await tapStreet(page, 32, 12);
  await expect(page.getByRole('heading', { name: named('Percussion') })).toBeVisible();
  const s = await saved(page);
  expect([s.depts.length, s.depts[0]!.shelves[1]!.open, s.depts[0]!.upgrades.van, s.depts[0]!.shelves[0]!.grade]).toEqual([2, true, 1, 1]);
});

test('an order is a full restock: too little cash greys it out, and nothing at all gets one free', async ({ page }) => {
  await start(page, s => { s.cash = 37; s.depts[0]!.shelves[0]!.stock = 2; });
  await tapStreet(page, 32, 12);
  await expect(page.getByRole('button', { name: /^Order 10/ })).toBeDisabled();
  await expect(page.getByRole('button', { name: /^Order 10/ })).toHaveText('Order 10$1000:15');
  await page.getByRole('button', { name: /^Beg for 10/ }).click({ timeout: 40_000 });
  await expect(page.getByRole('button', { name: /On its way/ })).toBeVisible();
  expect((await saved(page)).depts[0]!.orders[0]!.units).toBe(10);
});

test('the shop survives closing and reports the time away', async ({ page }) => {
  await start(page, s => {
    s.cash = 777; s.seen -= 2 * 3600_000;
    s.depts[0]!.orders = [{ shelf: 0, units: 10, total: 15, left: 15 }];
  });
  await expect(page.locator('#sheet')).toContainText('5 instruments');
  await expect(page.locator('#sheet')).toContainText('1 crate to unpack');
  await page.getByRole('button', { name: 'Open the shop' }).click();
  expect((await saved(page)).cash).toBe(777 + 90);
  await page.reload();
  await expect(page.locator('#cash')).toContainText('867');
});

test('a save code moves the shop, and a broken one is refused', async ({ page, browser }) => {
  await start(page, s => { s.cash = 4321; s.depts[0]!.shelves[0]!.stock = 0; s.depts.push(newDept('percussion', 0)); });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Copy save code' }).click();
  const code = await page.getByLabel('Your save code').inputValue();
  const context = await browser.newContext(), other = await context.newPage();
  await other.goto(page.url()); await meetCat(other);
  await other.getByRole('button', { name: 'Settings' }).click();
  await other.getByLabel('Paste a save code').fill(code.slice(0, -9));
  await expect(other.locator('.warn')).toBeVisible();
  await other.getByLabel('Paste a save code').fill(code);
  await other.getByRole('button', { name: 'Load shop with $4,321' }).click();
  await other.getByRole('button', { name: 'Yes, replace this shop' }).click();
  await expect(other.locator('#cash')).toContainText('4,321');
  expect((await saved(other)).depts).toHaveLength(2);
  await context.close();
});

test('a save from the first release still opens', async ({ page }) => {
  await start(page, s => {
    s.cash = 1234; s.v = 1; s.goal.index = 9; s.depts[0]!.shelves.forEach(x => { x.stock = 0; delete (x as Partial<typeof x>).grade; });
  });
  await expect(page.locator('#cash')).toContainText('1,234');
  await expect(page.locator('#goal')).toContainText('Reach fame level 4');
  const s = await saved(page);
  expect([s.v, s.depts[0]!.shelves[0]!.grade]).toEqual([SAVE_VERSION, 0]);
});

test('works when the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await page.goto('/'); await meetCat(page);
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.warn')).toContainText('not letting the game save');
});
