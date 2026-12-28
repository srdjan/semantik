import { test } from '@playwright/test';
import { decodePng } from '../support/png.mjs';
import { blockRemote, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <dl class="stats" data-variant="split" style="inline-size: 304px; background: white">
        <div data-tone="accent" style="--share: 3; --tone-fg: blue">
          <dt>Current</dt><dd><data value="3">$3</data></dd>
        </div>
        <div data-tone="danger" style="--share: 1; --tone-fg: red">
          <dt>Overdue</dt><dd><data value="1">$1</data></dd>
        </div>
      </dl>`;
  });
});

test('the split bar gives three quarters of the usable width to Current', async ({ page }) => {
  const bar = decodePng(await page.locator('dl').screenshot());
  // 225px of blue, a 4px gap and 75px of red.
  expect([bar.colorAt(223, 4), bar.colorAt(226, 4), bar.colorAt(230, 4)]).toEqual([
    'rgb(0, 0, 255)', 'rgb(255, 255, 255)', 'rgb(255, 0, 0)',
  ]);
});

test('a skeleton masks the split bar and key except for a kept group', async ({ page }) => {
  await page.evaluate(() => {
    document.body.setAttribute('aria-busy', 'true');
    document.body.inert = true;
    document.querySelector('dl > div:last-child').dataset.skeleton = 'none';
  });
  const split = decodePng(await page.locator('dl').screenshot());
  expect([split.colorAt(100, 4), split.colorAt(4, 30), split.colorAt(250, 4), split.colorAt(158, 30)]).toEqual([
    'rgb(231, 231, 231)', 'rgb(231, 231, 231)', 'rgb(255, 0, 0)', 'rgb(255, 0, 0)',
  ]);
});

test('with no gap the bar and both legend rows still span the list', async ({ page }) => {
  await page.locator('dl').evaluate((list) => list.style.setProperty('--space-1', '0px'));
  const bar = decodePng(await page.locator('dl').screenshot());
  expect([bar.colorAt(226, 4), bar.colorAt(230, 4)]).toEqual(['rgb(0, 0, 255)', 'rgb(255, 0, 0)']);
  expect((await page.getByText('Overdue').boundingBox()).width).toBe(152);
  expect((await page.getByRole('definition').last().boundingBox()).width).toBe(152);
});

test('in RTL a small share stays on the left and its label keeps half the space', async ({ page }) => {
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    const current = document.querySelector('dl > div');
    current.style.setProperty('--share', '29');
    current.querySelector('dd').innerHTML = '<data value="29">$29</data>';
  });
  const bar = decodePng(await page.locator('dl').screenshot());
  expect([bar.colorAt(4, 4), bar.colorAt(12, 4), bar.colorAt(16, 4)]).toEqual([
    'rgb(255, 0, 0)', 'rgb(255, 255, 255)', 'rgb(0, 0, 255)',
  ]);
  const overdue = page.getByText('Overdue', { exact: true });
  await expect(overdue).toBeVisible();
  expect((await overdue.boundingBox()).width).toBe(150);
});
