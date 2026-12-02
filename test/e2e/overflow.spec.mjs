// Text must stay inside its box. The tests block the remote icon sheet and font,
// so each icon shows its name as text. This census opens each page at the three
// widths and finds text that goes out of its box, and a page that scrolls
// sideways. It does not add the test-only icon box. The evaluate is synchronous,
// because a promise evaluate never settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { blockRemote, exampleUrl, openPage, pageOptions, pageUrl, widths } from '../support/styles.mjs';

test.use(pageOptions);

const pages = [
  ['root example', exampleUrl],
  ...['controls', 'data', 'disclosure', 'example', 'foundations', 'layout', 'overlays', 'search-popover', 'shell-body'].map((name) => [
    name,
    pageUrl(name),
  ]),
];

// Text out of an ancestor box, and the sideways scroll of the page.
const findOverflow = (page) =>
  page.evaluate(() => {
    const name = (el) =>
      `${el.localName}${el.id ? `#${el.id}` : ''}${[...el.classList]
        .slice(0, 2)
        .map((c) => `.${c}`)
        .join('')}`;
    const path = (el) => {
      const parts = [];
      for (let e = el; e && e !== document.body && parts.length < 3; e = e.parentElement) parts.unshift(name(e));
      return parts.join(' > ');
    };
    const clips = (s) => s.overflowX !== 'visible' || s.clipPath !== 'none' || s.clip !== 'auto';
    const overflows = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode()); ) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      if (!rects.length || getComputedStyle(node.parentElement).visibility === 'hidden') continue;
      for (let e = node.parentElement; e && e !== document.body; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (clips(s)) break;
        if (s.display !== 'inline' && s.display !== 'contents') {
          const b = e.getBoundingClientRect();
          const x = Math.max(0, ...rects.map((r) => Math.max(b.left - r.left, r.right - b.right)));
          if (b.width > 1 && b.height > 1 && x > 1) {
            overflows.push(`"${node.textContent.trim().slice(0, 24)}" out of ${path(e)}`);
            break;
          }
        }
        if (s.position === 'absolute' || s.position === 'fixed') break;
      }
    }
    const se = document.scrollingElement;
    return { overflows, sideways: se.scrollWidth - se.clientWidth };
  });

for (const [title, url] of pages) {
  test(`${title}: no text goes out of its box and the page does not scroll sideways`, async ({ page }) => {
    await blockRemote(page);
    await openPage(page, url);
    const findings = { overflows: [], sideways: [] };
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const found = await findOverflow(page);
      findings.overflows.push(...found.overflows.map((text) => `${width}: ${text}`));
      if (found.sideways > 0) findings.sideways.push(`${width}: page scrolls sideways by ${found.sideways}px`);
    }
    expect(findings).toEqual({ overflows: [], sideways: [] });
  });
}
