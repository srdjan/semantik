// A small state change must not restyle the whole page. In Chromium, a :has() rule that
// selects elements inside its subject can do that, and a page with 1,000 rows then needs 30ms
// for each checkbox. The trace gives the number of restyled elements, so no time is measured.
import { test, expect } from '@playwright/test';
import { blockRemote, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);
test.skip(({ browserName }) => browserName !== 'chromium', 'only Chromium has this trace');

const changes = {
  'a checkbox': { selector: 'input[type="checkbox"]:not(:disabled)', width: 1280 },
  // A form can hold a whole table, and only a form with a state part needs its state.
  'a checkbox in a form': { selector: 'form input[type="checkbox"]:not(:disabled)', width: 1280, form: true },
  'a radio': { selector: 'input[type="radio"]:not(:checked, :disabled)', width: 1280 },
  // The table shows its folds only when it is stacked.
  'a fold': { selector: 'details[data-fold] > summary', width: 700 },
  // The shell header sticks again when the focus leaves the target of a link.
  'the end of a jump': { selector: 'main button', width: 1280, action: 'blur' },
};
for (const [name, { selector, width, form, action = 'click' }] of Object.entries(changes)) {
  test(`${name} restyles less than a fifth of the page`, async ({ page, browser }) => {
    await blockRemote(page);
    await page.setViewportSize({ width, height: 900 });
    await openPage(page, pageUrl('data'));
    if (form) await page.evaluate(() => { document.body.innerHTML = `<form>${document.body.innerHTML.replace(/<\/?form\b[^>]*>/g, '')}</form>`; });
    await expect(page.locator(selector).first()).toBeVisible();
    if (action === 'blur') {
      const target = page.locator(selector).first();
      await target.evaluate((el) => { el.id = 'target'; location.hash = 'target'; });
      await expect(target).toBeFocused();
    }
    // Finish the style and layout of the page first, so the trace holds only the change.
    const count = await page.evaluate(() => {
      document.body.getBoundingClientRect();
      return document.querySelectorAll('*').length;
    });
    await browser.startTracing(page, { categories: ['devtools.timeline'] });
    await page.evaluate(([selector, action]) => {
      document.querySelector(selector)[action]();
      document.body.getBoundingClientRect();
    }, [selector, action]);
    const { traceEvents } = JSON.parse(await browser.stopTracing());
    const restyled = traceEvents.filter(({ name }) => name === 'UpdateLayoutTree').map(({ args }) => args.elementCount ?? 0);
    expect(restyled.length).toBeGreaterThan(0);
    expect(restyled.reduce((sum, n) => sum + n)).toBeLessThan(count / 5);
  });
}
