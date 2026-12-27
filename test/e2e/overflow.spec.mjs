// Text must stay inside its box. The tests block the remote icon sheet and font,
// so each icon shows its name as text. This census opens each page at four
// widths (320px WCAG 1.4.10 reflow plus 375, 768 and 1280px) in LTR and RTL,
// and finds text that goes out of its box and a page that scrolls sideways.
// It does not add the test-only icon box. The evaluate is synchronous,
// because a promise evaluate never settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { findOverflow } from '../support/overflow.mjs';
import { blockRemote, exampleUrl, openPage, pageOptions, pageUrl, widths } from '../support/styles.mjs';

test.use(pageOptions);

const pages = [
  ['root example', exampleUrl],
  ...['controls', 'data', 'disclosure', 'example', 'foundations', 'layout', 'overlays', 'search-popover'].map((name) => [
    name,
    pageUrl(name),
  ]),
];

// Local width list adds WCAG 1.4.10's 320px reflow width without altering
// the shared `widths` array that indexes parity and geometry baselines.
const checkWidths = [320, ...widths];

for (const [title, url] of pages) {
  for (const dir of ['ltr', 'rtl']) {
    test(`${title} (${dir}): no text goes out of its box and the page does not scroll sideways`, async ({ page }) => {
      await blockRemote(page);
      await openPage(page, url);
      if (dir === 'rtl') await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
      const findings = { overflows: [], sideways: [] };
      for (const width of checkWidths) {
        await page.setViewportSize({ width, height: 900 });
        const found = await findOverflow(page);
        findings.overflows.push(...found.overflows.map((text) => `${width}: ${text}`));
        if (found.sideways > 0) findings.sideways.push(`${width}: page scrolls sideways by ${found.sideways}px`);
      }
      expect(findings).toEqual({ overflows: [], sideways: [] });
    });
  }
}
