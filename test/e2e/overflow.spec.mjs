// Text must stay inside its box. The tests block the remote icon sheet and font,
// so each icon shows its name as text. This census opens each page at four
// widths (320px WCAG 1.4.10 reflow plus 375, 768 and 1280px) in LTR and RTL,
// and finds text that goes out of its box and a page that scrolls sideways.
// It does not add the test-only icon box. The evaluate is synchronous,
// because a promise evaluate never settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { findOverflow, longTexts, stackedRow } from '../support/overflow.mjs';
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

for (const dir of ['ltr', 'rtl']) {
  test(`${dir}: a long text breaks inside its box at 320px`, async ({ page }) => {
    await blockRemote(page);
    await openPage(page, pageUrl('layout'));
    await page.setViewportSize({ width: 320, height: 900 });
    const findings = {};
    for (const [name, html] of Object.entries(longTexts)) {
      await page.evaluate(([direction, body]) => {
        document.documentElement.dir = direction;
        document.body.innerHTML = `<main class="center">${body}</main>`;
      }, [dir, html]);
      const { overflows, sideways } = await findOverflow(page);
      if (overflows.length || sideways) findings[name] = { overflows, sideways };
    }
    expect(findings).toEqual({});
  });
}

test('a stacked row breaks a label only between its words, before a word of the value breaks', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('layout'));
  await page.setViewportSize({ width: 320, height: 900 });
  const [oneWord, short, long] = await page.evaluate((html) => {
    document.body.innerHTML = `<main class="center">${html}</main>`;
    return [...document.querySelectorAll('[data-label]')].map((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      return {
        valueLines: new Set([...range.getClientRects()].map((rect) => rect.top)).size,
        labelWidth: getComputedStyle(cell, '::before').width,
      };
    });
  }, stackedRow(`<td role="cell" data-label="Date of the last reminder">Acknowledged</td>
    <td role="cell" data-label="Rechnungsempfang">Paid</td>
    <td role="cell" data-label="Rechnungsempfang">Paid by bank transfer</td>`));
  expect(oneWord.valueLines).toBe(1);
  expect(long.labelWidth).toBe(short.labelWidth);
});

test('a table in a callout keeps its words and scrolls sideways', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('layout'));
  await page.setViewportSize({ width: 320, height: 900 });
  const region = await page.evaluate(() => {
    const table = '<table><tbody><tr><td>Acknowledgement</td><td>Responsibilities</td><td>Reconciliation</td></tr></tbody></table>';
    document.body.innerHTML = `<main class="center"><div class="callout" data-tone="info">
      <div role="region" aria-label="Terms" tabindex="0">${table}</div></div></main>`;
    const { scrollWidth, clientWidth } = document.querySelector('[role="region"]');
    return { scrolls: scrollWidth > clientWidth, rowHeight: document.querySelector('tr').offsetHeight };
  });
  expect(region.scrolls).toBe(true);
  expect(region.rowHeight).toBeLessThan(60);
});
