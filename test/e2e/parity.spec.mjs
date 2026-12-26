// Census over the locator map: each entry that has a `v2` locator must read the
// same 29 computed properties on its 2.0 fixture page as in the 1.x baseline,
// at every width and in every theme, except for the differences that the entry
// lists in `changes` (section 9 of bfb1435:docs/plan.md) and `skip`. Colours compare
// as the screen shows them: 1.x writes hsl() and hex, and the kit writes oklch().
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { renderedValue } from '../support/contrast.mjs';
import {
  applyThemeFile,
  blockRemote,
  dist,
  fixtures,
  locators,
  openPage,
  pageOptions,
  pageUrl,
  properties,
  readStyles,
  resolve,
  themes,
  widths,
} from '../support/styles.mjs';

test.use(pageOptions);

const baselines = {};
const baselineFor = (engine) =>
  (baselines[engine] ??= JSON.parse(readFileSync(`${fixtures}baseline/${engine}.json`, 'utf8')));

const rendered = (styles) =>
  Object.fromEntries(Object.entries(styles).map(([property, value]) => [property, renderedValue(property, value)]));

const expectedStyles = (entry, base, theme) => {
  const expected = { ...base };
  for (const [property, change] of Object.entries(entry.v2.changes ?? {})) expected[property] = change[theme];
  for (const property of Object.keys(entry.v2.skip ?? {})) delete expected[property];
  return expected;
};

for (const entry of locators.filter((l) => l.v2)) {
  test(`parity ${entry.key}`, async ({ page }, testInfo) => {
    const baseline = baselineFor(testInfo.project.name.replace(/-nojs$/, ''));
    await blockRemote(page);
    await openPage(page, pageUrl(entry.v2.page));
    const [handle] = await resolve(page, [{ key: entry.key, loc: entry.v2 }]);

    for (const [theme, href] of Object.entries(themes)) {
      await applyThemeFile(page, dist, href);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const [row] = await readStyles(page, [handle], [entry.v2]);
        const actual = Object.fromEntries(properties.map((p, i) => [p, row[i]]));
        for (const property of Object.keys(entry.v2.skip ?? {})) delete actual[property];
        expect(rendered(actual), `${entry.key} ${theme} ${width}`).toEqual(
          rendered(expectedStyles(entry, baseline[entry.page][width][theme][entry.key], theme)),
        );
      }
    }
  });
}
