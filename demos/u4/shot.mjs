import { chromium } from '@playwright/test';
const tag = process.argv[2];
const b = await chromium.launch();
for (const w of [375, 1280]) {
  const page = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', colorScheme: 'light' });
  await page.route(/^https?:/, (r) => r.abort());
  await page.goto('file:///Users/srdjans/Code/semantic/example.html');
  await page.evaluate(() => document.fonts.ready.then(() => 0)).catch(() => {});
  await page.addStyleTag({ content: '@layer icons{.material-icons{display:inline-block;width:1em;height:1em;overflow:hidden}}' });
  await page.locator('[data-page-callout]').screenshot({ path: `/Users/srdjans/Code/semantic/demos/u4/callout-${tag}-${w}.png` });
  console.log(w, JSON.stringify(await page.locator('[data-page-callout]').boundingBox()));
  await page.close();
}
await b.close();
