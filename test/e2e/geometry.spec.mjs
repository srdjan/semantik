// Census over the locator map: each example entry with a `v2` locator on the frozen
// copy of example.html (test/fixtures/2x/example.html, the root page at commit
// 46a8fca) and no `pseudo` must have the same box (x, y, width, height in page
// coordinates) at every width as in the 1.x geometry baseline, except for the box
// values that the entry lists in `geometrySkip`. Both runs add the icon
// box in place of the blocked icon font: the 2.0 run puts it first in `head` in the
// `icons` layer. Section 11.4 of bfb1435:docs/plan.md describes the comparison.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import {
  blockRemote,
  fixtures,
  iconBox,
  locators,
  openPage,
  pageOptions,
  pageUrl,
  prependStyle,
  readBoxes,
  resolve,
  widths,
} from '../support/styles.mjs';

test.use(pageOptions);

const baselines = {};
const baselineFor = (engine) =>
  (baselines[engine] ??= JSON.parse(readFileSync(`${fixtures}baseline/geometry-${engine}.json`, 'utf8')));

// The box without the values that the entry skips.
const compared = (entry, box) => {
  // A caption shifts the top border of these cells. Their bottom edge stays fixed.
  if (entry.key === 'table-td' || entry.key === 'table-td-amount') return { bottom: box.y + box.height };
  const kept = { ...box };
  for (const value of Object.keys(entry.v2.geometrySkip ?? {})) delete kept[value];
  return kept;
};

// An entry that skips every box value gets no case: it would compare {} with {}.
const comparesBox = (entry) => Object.keys(compared(entry, { x: 0, y: 0, width: 0, height: 0 })).length > 0;

for (const entry of locators.filter(
  (l) => l.page === 'example' && l.v2?.page === 'example' && !l.v1.pseudo && !l.v2.pseudo && comparesBox(l),
)) {
  test(`geometry ${entry.key}`, async ({ page }, testInfo) => {
    const baseline = baselineFor(testInfo.project.name.replace(/-nojs$/, ''));
    await blockRemote(page);
    await openPage(page, pageUrl('example'));
    await prependStyle(page, `@layer icons { ${iconBox} }`);
    const handles = await resolve(page, [{ key: entry.key, loc: entry.v2 }]);

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const [box] = await readBoxes(page, handles);
      expect(compared(entry, box), `${entry.key} ${width}`).toEqual(compared(entry, baseline[width][entry.key]));
    }
  });
}
