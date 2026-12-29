import { test } from '@playwright/test';
import { decodePng } from '../support/png.mjs';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

const paper = 'rgb(255, 255, 255)';
const link = 'rgb(0, 0, 255)';
const tone = 'rgb(255, 0, 0)';

async function schedule(page) {
  await blockRemote(page);
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <dl class="stats" data-variant="timeline" style="inline-size: 320px; background: white; --color-link: blue; --span: 16">
        <div style="--start: 2; --mark: 6; --end: 12; --tone-fg: red"><dt>Studio A</dt><dd>10 hours</dd></div>
        <div style="--start: -2; --mark: 8; --end: 18; --tone-fg: red"><dt>Studio B</dt><dd>20 hours</dd></div>
        <div style="--start: 4"><dt>Studio C</dt><dd>12 hours</dd></div>
        <div style="--start: 10; --mark: 6; --end: 4"><dt>Studio D</dt><dd>Cancelled</dd></div>
      </dl>`;
  });
  return page.locator('dl > div');
}

async function track(row) {
  const image = decodePng(await row.screenshot());
  return (x, bottom = 4) => image.colorAt(x, image.height - bottom);
}

test('a thin interval turns thick at the mark on a shared scale', async ({ page }) => {
  const rows = await schedule(page);
  const a = await track(rows.first());
  expect([a(34), a(46), a(114), a(126), a(234), a(246)]).toEqual([paper, link, link, tone, tone, paper]);
  expect([a(80, 7), a(80, 2), a(180, 7), a(180, 2)]).toEqual([paper, paper, tone, tone]);
  const b = await track(rows.nth(1));
  expect([b(6), b(154), b(166), b(314)]).toEqual([link, link, tone, tone]);
  const c = await track(rows.nth(2));
  expect([c(74), c(86, 7), c(314)]).toEqual([paper, link, link]);
  const d = await track(rows.last());
  expect([d(100), d(160), d(220)]).toEqual([paper, paper, paper]);
});

test('forced colours keep the thin and thick intervals distinct', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced colours');
  await page.emulateMedia({ forcedColors: 'active' });
  const rows = await schedule(page);
  const a = await track(rows.first());
  const ink = 'rgb(0, 0, 0)';
  expect([a(80), a(80, 7), a(180), a(180, 7)]).toEqual([ink, paper, ink, ink]);
});

test('long booking references fit without changing the scale', async ({ page }) => {
  const rows = await schedule(page);
  const timeline = page.locator('dl');
  await timeline.evaluate((list) => {
    list.style.inlineSize = '240px';
    list.style.setProperty('--span', '100');
    list.innerHTML = `
      <div style="--end: 50"><dt>Studio A</dt><dd>NorthfieldOrchestraRehearsalBooking</dd></div>
      <div style="--end: 50"><dt>Studio B</dt>
        <dd><data value="202610150001202610150002202610150003">202610150001202610150002202610150003</data></dd>
      </div>`;
  });
  const a = await track(rows.first());
  const b = await track(rows.last());
  expect([a(114), a(126), b(114), b(126)]).toEqual([link, paper, link, paper]);
  expect(await timeline.evaluate((list) => list.scrollWidth - list.clientWidth)).toBe(0);
});

test('the default range runs from zero to 100', async ({ page }) => {
  const rows = await schedule(page);
  await page.locator('dl').evaluate((list) => list.style.removeProperty('--span'));
  await rows.first().evaluate((row) => {
    row.style.removeProperty('--start');
    row.style.removeProperty('--end');
    row.style.setProperty('--mark', '25');
  });
  const a = await track(rows.first());
  expect([a(6), a(74), a(86), a(314)]).toEqual([link, link, tone, tone]);
});

test('a timeline in a cluster follows a window that gets narrower', async ({ page }) => {
  await schedule(page);
  await page.locator('dl').evaluate((list) => {
    list.style.removeProperty('inline-size');
    list.outerHTML = `<div class="cluster"><div>${list.outerHTML}</div></div>`;
  });
  await page.locator('dd').first().evaluate((hours) => { hours.textContent = '09:15 to 10:15, setup until 09:30 and one more hour'; });
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('RTL mirrors the start, mark and end', async ({ page }) => {
  const rows = await schedule(page);
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  const a = await track(rows.first());
  expect([a(74), a(86), a(194), a(206), a(274), a(286)]).toEqual([paper, tone, tone, link, link, paper]);
});

for (const region of ['body', 'dl', 'dl > div:first-child']) {
  test(`a skeleton on ${region} hides both segments without moving the kept row`, async ({ page }) => {
    const rows = await schedule(page);
    const kept = rows.nth(1);
    const before = await kept.boundingBox();
    await kept.evaluate((row) => { row.dataset.skeleton = 'none'; });
    await page.locator(region).evaluate((element) => {
      element.setAttribute('aria-busy', 'true');
      element.inert = true;
    });
    const a = await track(rows.first());
    const b = await track(kept);
    expect([a(80), a(180), b(80), b(180)]).toEqual([paper, paper, link, tone]);
    expect((await kept.boundingBox()).y - before.y).toBe(0);
  });
}

test('opening the breakdown directly at 200% text keeps its close button in view', async ({ page }) => {
  // The page helpers force layout before Firefox scrolls the opener into view.
  await page.setViewportSize({ width: 800, height: 520 });
  await page.route('https://**', (route) => route.abort());
  await page.goto(exampleUrl);
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.getByRole('button', { name: 'View overdue breakdown' }).press('Enter');
  // Even with reduced motion, Firefox finished scrolling up to 220 ms after focus.
  await page.waitForTimeout(220);
  await expect(page.getByRole('button', { name: 'Close overdue breakdown' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('region', { name: 'Overdue by client' })).toBeInViewport({ ratio: 1 });
});

test('tabbing past Late days only cannot change the invoice filter behind the breakdown', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await blockRemote(page);
  await openPage(page, exampleUrl);
  const tab = { chromium: 'Tab', firefox: 'Tab', webkit: 'Alt+Tab' }[browserName];
  const panel = page.getByRole('region', { name: 'Overdue by client' });
  await page.getByRole('button', { name: 'View overdue breakdown' }).press('Enter');
  await page.keyboard.press(tab);
  await expect(panel.getByRole('button', { name: 'Close overdue breakdown' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(panel.getByRole('switch', { name: 'Late days only' })).toBeFocused();
  await page.keyboard.press(tab);
  await page.keyboard.press('ArrowRight');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.getByRole('radio', { checked: true })).toHaveAccessibleName('All 24');
});

test('printing with the breakdown open shows the invoices and hides the chart', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await blockRemote(page);
  await openPage(page, exampleUrl);
  await page.getByRole('button', { name: 'View overdue breakdown' }).press('Enter');
  const panel = page.getByRole('region', { name: 'Overdue by client' });
  await expect(panel).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('link', { name: 'INV-0149', exact: true })).toBeVisible();
  await expect(panel).toBeHidden();
});

test('Late days only changes the date range and keeps all overdue amounts', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, exampleUrl);
  await page.getByRole('button', { name: 'View overdue breakdown' }).press('Enter');
  const panel = page.getByRole('region', { name: 'Overdue by client' });
  const toggle = panel.getByRole('switch', { name: 'Late days only' });
  const full = panel.getByText('Oct 15', { exact: true });
  const late = panel.getByText('Oct 29', { exact: true });
  const end = panel.getByText('Nov 16', { exact: true });
  const timeline = panel.locator('dl');
  await timeline.evaluate((list) => {
    list.style.inlineSize = '320px';
    list.style.setProperty('--color-link', 'blue');
    list.style.setProperty('--tone-fg', 'red');
    list.style.setProperty('--color-bg-sunken', 'white');
  });
  const clinic = timeline.locator('div').filter({ hasText: 'Northfield Clinic' });
  await expect(full).toBeVisible();
  await expect(end).toBeVisible();
  const before = await track(clinic);
  expect([before(120), before(200)]).toEqual([link, link]);
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(full).toBeHidden();
  await expect(late).toBeVisible();
  await expect(end).toBeVisible();
  const after = await track(clinic);
  expect([after(120), after(200)]).toEqual([paper, tone]);
  await expect(panel.getByRole('term')).toHaveText(['Harbor & Pine 5 days late', 'Northfield Clinic 9 days late', 'Marlow Books 18 days late']);
  await expect(panel.getByRole('definition')).toHaveText(['$1,980', '$2,150', '$730']);
  await toggle.press('Space');
  await expect(late).toBeHidden();
  await expect(full).toBeVisible();
});
