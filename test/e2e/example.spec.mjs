// Behaviour of the root example page that the parity and geometry census do not
// cover (docs/plan.md section 7.12). Expected values are literals, measured in
// the three bundled engines. Every evaluate is synchronous, because a promise
// evaluate never settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { blockRemote, exampleUrl, iconBox, openPage, pageOptions, prependStyle } from '../support/styles.mjs';

test.use(pageOptions);

test('the Amount header of each invoices table lines up at the end, over its numbers', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPage(page, exampleUrl);
  const headers = await page.evaluate(() =>
    [...document.querySelectorAll('th')].filter((th) => th.textContent.trim() === 'Amount').map((th) => getComputedStyle(th).textAlign),
  );
  expect(headers).toEqual(['end', 'end', 'end']);
});

// Open the root page at a width, with the icon box in place of the blocked icon
// font, as the geometry census does.
async function openExample(page, width, height = 900) {
  await blockRemote(page);
  await page.setViewportSize({ width, height });
  await openPage(page, exampleUrl);
  await prependStyle(page, `@layer icons { ${iconBox} }`);
}

const toastOpen = (page) => page.locator('#sent').evaluate((el) => el.matches(':popover-open'));

test('a second click on a Remind button leaves the toast open', async ({ page }) => {
  await openExample(page, 1280);
  const remind = page.getByRole('button', { name: 'Send a reminder for INV-0147' });
  await remind.click();
  expect(await toastOpen(page)).toBe(true);
  await remind.click();
  expect(await toastOpen(page)).toBe(true);
});
