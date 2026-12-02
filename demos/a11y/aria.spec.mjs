// Proxy for screen reader output: the Playwright accessibility snapshot of the
// header search in example.html, closed and open, at 375px and 1280px.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { blockRemote, exampleUrl, iconBox, openPage, prependStyle } from '../../test/support/styles.mjs';

async function openExample(page, width, height) {
  await blockRemote(page);
  await page.setViewportSize({ width, height });
  await openPage(page, exampleUrl);
  await prependStyle(page, `@layer icons { ${iconBox} }`);
}

const active = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return el === document.body ? 'BODY' : `${el.tagName.toLowerCase()} ${el.getAttribute('aria-label') ?? ''}`.trim();
  });

test('aria snapshots of the header search', async ({ page, browserName }) => {
  const out = {};
  const header = page.locator('.shell > header');
  const search = page.locator('.shell > header search');

  await openExample(page, 375, 812);
  out.w375Closed = await header.ariaSnapshot();
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  out.w375OpenFocus = await active(page);
  out.w375Open = await search.ariaSnapshot();
  const body = await page.locator('body').ariaSnapshot();
  out.w375OpenBodyHasMain = /- main\b/.test(body);
  out.w375OpenBodyLines = body.split('\n').length;
  await page.keyboard.press('Tab');
  out.w375OpenTab1 = await active(page);
  await page.keyboard.press('Tab');
  out.w375OpenTab2 = await active(page);

  await openExample(page, 375, 812);
  await page.getByRole('button', { name: 'Search', exact: true }).focus();
  await page.keyboard.press('Enter');
  out.w375KeyOpen = await page.locator('.shell > header search').evaluate((el) => el.matches(':popover-open'));
  out.w375KeyFocus = await active(page);
  await page.keyboard.press('Tab');
  out.w375KeyTab1 = await active(page);
  await page.keyboard.press('Tab');
  out.w375KeyTab2 = await active(page);
  await page.keyboard.press('Tab');
  out.w375KeyTab3 = await active(page);

  await openExample(page, 1280, 900);
  out.w1280Closed = await search.ariaSnapshot();
  await page.getByRole('link', { name: 'Invoices 24' }).focus();
  await page.keyboard.press('Tab');
  out.w1280FieldFocus = await active(page);
  out.w1280Field = await search.ariaSnapshot();

  mkdirSync('demos/a11y/results', { recursive: true });
  writeFileSync(`demos/a11y/results/${browserName}.json`, JSON.stringify(out, null, 2));
});
