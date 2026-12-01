// Behaviour of the root example page that the parity and geometry census do not
// cover (docs/plan.md section 7.12). Expected values are literals, measured in
// the three bundled engines. Every evaluate is synchronous, because a promise
// evaluate never settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { blockRemote, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test('the Amount header of each invoices table lines up at the end, over its numbers', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPage(page, pageUrl('example'));
  const headers = await page.evaluate(() =>
    [...document.querySelectorAll('th')].filter((th) => th.textContent.trim() === 'Amount').map((th) => getComputedStyle(th).textAlign),
  );
  expect(headers).toEqual(['end', 'end', 'end']);
});
