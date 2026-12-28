// A small state change must not restyle the whole page. In Chromium, a :has() rule that
// selects elements inside its subject can do that, and a page with 1,000 rows then needs 30ms
// for each checkbox. The trace gives the number of restyled elements, so no time is measured.
import { test, expect } from '@playwright/test';
import { blockRemote, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);
test.skip(({ browserName }) => browserName !== 'chromium', 'only Chromium has this trace');

const changes = {
  'a checkbox': 'input[type="checkbox"]:not(:disabled)',
  'a radio': 'input[type="radio"]:not(:checked, :disabled)',
  'a fold': 'details[data-fold] > summary',
};
for (const [name, selector] of Object.entries(changes)) {
  test(`${name} restyles less than a fifth of the page`, async ({ page, browser }) => {
    await blockRemote(page);
    await openPage(page, pageUrl('data'));
    // Finish the style and layout of the page first, so the trace holds only the change.
    const count = await page.evaluate(() => {
      document.body.getBoundingClientRect();
      return document.querySelectorAll('*').length;
    });
    await browser.startTracing(page, { categories: ['devtools.timeline'] });
    await page.evaluate((selector) => {
      document.querySelector(selector).click();
      document.body.getBoundingClientRect();
    }, selector);
    const { traceEvents } = JSON.parse(await browser.stopTracing());
    const restyled = traceEvents.filter(({ name }) => name === 'UpdateLayoutTree').map(({ args }) => args.elementCount ?? 0);
    expect(restyled.length).toBeGreaterThan(0);
    expect(restyled.reduce((sum, n) => sum + n)).toBeLessThan(count / 5);
  });
}
