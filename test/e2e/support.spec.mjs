// The shared helpers in test/support must work in all six projects, with
// JavaScript on and off.
import { test, expect } from '@playwright/test';
import { fontsReady, pageOptions } from '../support/styles.mjs';

test.use(pageOptions);

test('fontsReady waits for a font that is still loading', async ({ page }) => {
  test.setTimeout(10_000);
  await page.route('http://fonts.test/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.abort();
  });
  await page.evaluate(() => {
    const face = new FontFace('Slow', 'url(http://fonts.test/slow.woff2)');
    document.fonts.add(face);
    face.load().catch(() => undefined);
  });
  expect(await page.evaluate(() => document.fonts.status)).toBe('loading');
  await fontsReady(page);
  expect(await page.evaluate(() => document.fonts.status)).toBe('loaded');
});
