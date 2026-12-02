import { chromium } from '@playwright/test';
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', colorScheme: 'light' });
await page.route(/^https?:/, (r) => r.abort());
await page.goto('file:///Users/srdjans/Code/semantic/' + (process.argv[2] ?? 'example.html'));
await page.evaluate(() => document.fonts.ready.then(() => 0)).catch(() => {});
await page.locator('.tabs label', { hasText: 'Drafts' }).click();
const m = await page.evaluate(() => {
  const el = [...document.querySelectorAll('[data-page-empty] button, [data-page-empty] a')].find((e) => e.textContent.includes('Finish'));
  const cs = getComputedStyle(el);
  const o = {};
  for (const k of ['backgroundColor','color','borderTopWidth','borderTopColor','borderTopStyle','borderTopLeftRadius','paddingTop','paddingLeft','paddingRight','paddingBottom','fontSize','fontWeight','lineHeight','fontFamily','display','textDecorationLine','cursor','textAlign']) o[k] = cs[k];
  const r = el.getBoundingClientRect(); o.width = r.width; o.height = r.height;
  return o;
});
console.log(JSON.stringify(m, null, 1));
await b.close();
