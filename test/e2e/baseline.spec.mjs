import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  applyTheme,
  blockRemote,
  fixtures,
  locators,
  openPage,
  pageOptions,
  properties,
  readStyles,
  resolve,
  themes,
  widths,
} from '../support/styles.mjs';

const pages = ['example', 'components'];

test('records the 1.x baseline', async ({ browser }, testInfo) => {
  test.setTimeout(180_000);
  const context = await browser.newContext(pageOptions);
  await blockRemote(context);

  const baseline = {};
  for (const name of pages) {
    const entries = locators.filter((l) => l.page === name);
    const page = await context.newPage();
    await openPage(page, `file://${fixtures}1x/${name}.html`);
    const handles = await resolve(page, entries.map(({ key, v1 }) => ({ key, loc: v1 })));

    baseline[name] = {};
    for (const [theme, href] of Object.entries(themes)) {
      await applyTheme(page, href);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const rows = await readStyles(page, handles, entries.map((e) => e.v1));
        baseline[name][width] ??= {};
        baseline[name][width][theme] = Object.fromEntries(
          entries.map(({ key }, i) => [key, Object.fromEntries(properties.map((p, j) => [p, rows[i][j]]))]),
        );
      }
    }
    await page.close();
  }
  await context.close();

  mkdirSync(`${fixtures}baseline`, { recursive: true });
  writeFileSync(`${fixtures}baseline/${testInfo.project.name}.json`, `${JSON.stringify(baseline, null, 2)}\n`);
});
