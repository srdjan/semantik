import { chromium, firefox, webkit } from '@playwright/test';
import { blockRemote, exampleUrl, iconBox, openPage, prependStyle } from '../../test/support/styles.mjs';
for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
  const browser = await type.launch();
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, reducedMotion: 'reduce' });
  await blockRemote(page);
  await openPage(page, exampleUrl);
  await prependStyle(page, `@layer icons { ${iconBox} }`);
  await page.evaluate(() => scrollTo(0, 2000));
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const r = await page.evaluate(() => { const s = document.querySelector('header search'); const b = s.getBoundingClientRect(); return { box: [b.x, b.y, b.width, b.height].map(Math.round), position: getComputedStyle(s).position, scrollY }; });
  await page.getByRole('searchbox', { name: 'Search invoices and clients' }).click();
  const r2 = await page.evaluate(() => { const s = document.querySelector('header search'); const b = s.getBoundingClientRect(); return { box: [b.x, b.y, b.width, b.height].map(Math.round), position: getComputedStyle(s).position, scrollY }; });
  console.log(name, JSON.stringify({ afterOpen: r, afterTapInput: r2 }));
  await browser.close();
}
