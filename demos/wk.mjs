import { webkit } from '@playwright/test';
const b = await webkit.launch();
const page = await b.newPage({ viewport: { width: 375, height: 812 } });
await page.goto('file:///Users/srdjans/Code/semantic/test/fixtures/2x/search-popover.html');
await page.getByRole('button', { name: 'Search', exact: true }).click();
await page.getByRole('button', { name: 'Close search', exact: true }).click();
for (let i = 0; i < 5; i++) { console.log(await page.evaluate(() => [getComputedStyle(document.documentElement).overflow, document.querySelector('search').matches(':popover-open')])); await page.waitForTimeout(200); }
await page.evaluate(() => scrollTo(0, 500)); console.log(await page.evaluate(() => [scrollY, getComputedStyle(document.documentElement).overflow]));
await b.close();
