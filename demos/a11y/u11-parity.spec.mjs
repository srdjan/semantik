// U11: print the parity diff of show-on-parent-focus against the 1.x baseline.
import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { applyThemeFile, blockRemote, dist, fixtures, locators, openPage, pageOptions, pageUrl, properties, readStyles, resolve, themes, widths } from '../../test/support/styles.mjs';

test.use(pageOptions);
const entry = locators.find((l) => l.key === 'show-on-parent-focus');
test('u11 parity diff', async ({ page, browserName }) => {
  const baseline = JSON.parse(readFileSync(`${fixtures}baseline/${browserName}.json`, 'utf8'));
  await blockRemote(page);
  await openPage(page, pageUrl(entry.v2.page));
  const [handle] = await resolve(page, [{ key: entry.key, loc: entry.v2 }]);
  const out = {};
  for (const [theme, href] of Object.entries(themes)) {
    await applyThemeFile(page, dist, href);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const [row] = await readStyles(page, [handle], [entry.v2]);
      const base = baseline[entry.page][width][theme][entry.key];
      properties.forEach((p, i) => { if (row[i] !== base[p]) (out[p] ??= {})[`${theme}@${width}`] = row[i]; });
    }
  }
  console.log(browserName, JSON.stringify(out));
});
