import { chromium, firefox, webkit } from '@playwright/test';
import { blockRemote, exampleUrl, iconBox, openPage, prependStyle } from '../../test/support/styles.mjs';
const kidsOf = (page, sel) => page.evaluate((s) => [...document.querySelector(s).children].map((c) => { const b = c.getBoundingClientRect(); return [c.tagName, Math.round(b.x), Math.round(b.width), Math.round(b.height)]; }), sel);
const h = (page, sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().height, sel);
for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: process.argv[2] === 'touch', reducedMotion: 'reduce' });
  await blockRemote(page);
  await openPage(page, exampleUrl);
  await prependStyle(page, `@layer icons { ${iconBox} }`);
  const toolbar = await h(page, '[data-page-toolbar]');
  const tkids = await kidsOf(page, '[data-page-toolbar]');
  await page.locator('#invoices tbody tr').nth(6).getByRole('checkbox').check();
  const bulk = await h(page, '[data-page-bulk]');
  const kids = await kidsOf(page, '[data-page-bulk]');
  console.log(name, JSON.stringify({ toolbar, bulk, tkids, kids }));
  await browser.close();
}
