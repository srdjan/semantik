import { test } from '@playwright/test';
import { decodePng } from '../support/png.mjs';
import { blockRemote, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <table data-bars="6400" style="inline-size: 240px; background: white; --color-primary-1: blue">
        <tbody>
          <tr><td><data value="1600">$1.6k</data></td></tr>
          <tr><td><data value="4800">$4,800.00</data></td></tr>
          <tr><td><data value="6800">$6,800</data></td></tr>
        </tbody>
      </table>`;
  });
});

// Sample the bar below the label. Engines round the translucent track differently.
const bar = async (value) => {
  const image = decodePng(await value.screenshot());
  const colors = { 'rgb(0, 0, 255)': 'fill', 'rgb(255, 255, 255)': 'paper' };
  return (x) => colors[image.colorAt(x, image.height - 2)] ?? 'track';
};

test('different labels share a scale and the fill stops at the maximum', async ({ page }) => {
  const values = page.locator('data');
  await expect(values).toHaveText(['$1.6k', '$4,800.00', '$6,800']);
  const quarter = await bar(values.first());
  const threeQuarters = await bar(values.nth(1));
  const over = await bar(values.last());
  // The 80px track ends at the right edge of the 200px amount column.
  expect([quarter(137), quarter(142), quarter(196)]).toEqual(['fill', 'track', 'track']);
  expect([threeQuarters(177), threeQuarters(182), threeQuarters(196)]).toEqual(['fill', 'track', 'track']);
  expect([over(117), over(123), over(196)]).toEqual(['paper', 'fill', 'fill']);
});

test('loading masks both bar layers except on opted-out amounts and cells', async ({ page }) => {
  await page.evaluate(() => {
    const table = document.querySelector('table');
    table.inert = true;
    table.setAttribute('aria-busy', 'true');
    table.querySelector('data').dataset.skeleton = 'none';
    table.rows[1].cells[0].dataset.skeleton = 'none';
  });
  const layers = (amount) => amount.evaluate((el) => [
    getComputedStyle(el, '::before').visibility,
    getComputedStyle(el, '::after').visibility,
  ]);
  const values = page.locator('data');
  expect(await layers(values.last())).toEqual(['hidden', 'hidden']);
  expect.soft(await layers(values.first())).toEqual(['visible', 'visible']);
  expect(await layers(values.nth(1))).toEqual(['visible', 'visible']);
});

test('in RTL a quarter fills the right end of the track', async ({ page }) => {
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  const quarter = await bar(page.locator('data').first());
  expect([quarter(3), quarter(57), quarter(62), quarter(83)]).toEqual(['track', 'track', 'fill', 'paper']);
});

test('a table with bars follows a window that gets narrower', async ({ page }) => {
  await page.locator('table').evaluate((table) => { table.style.removeProperty('inline-size'); });
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
