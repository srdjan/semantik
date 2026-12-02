import { chromium, firefox, webkit } from '@playwright/test';
import { readFileSync } from 'node:fs';
const root = '/Users/srdjans/Code/semantic/';
const url = `file://${root}test/fixtures/2x/search-popover.html`;
const iconBox = ".material-icons{font-family:'Material Icons';font-weight:normal;font-style:normal;font-size:24px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;width:1em;height:1em;overflow:hidden}";
const box = (sel) => (s) => { const el = document.querySelector(s); const b = el.getBoundingClientRect(); return [b.x,b.y,b.width,b.height].map(Math.round); };
for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
  const b = await type.launch();
  for (const mode of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce', colorScheme: mode, locale: 'en-US', timezoneId: 'UTC' });
    const page = await ctx.newPage();
    await page.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
    await page.goto(url); await page.waitForFunction(() => document.fonts.status === 'loaded');
    await page.evaluate((css) => { const s = document.createElement('style'); s.textContent = '*{transition:none!important;animation:none!important}@layer icons{' + css + '}'; document.head.prepend(s); }, iconBox);
    if (mode === 'dark') {
      await page.evaluate((css) => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); }, readFileSync(root + 'dist/themes/dark.css', 'utf8'));
    }
    await page.evaluate(() => scrollTo(0, 2000));
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const r = await page.evaluate(() => {
      const bx = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x,b.y,b.width,b.height].map(Math.round); };
      const cs = getComputedStyle(document.querySelector('search'));
      return { search: bx('search'), close: bx('search > button'), form: bx('search form'), input: bx('search input'), pos: cs.position, bg: cs.backgroundColor, color: cs.color, htmlOv: getComputedStyle(document.documentElement).overflow, scroll: scrollY, pad: cs.paddingLeft };
    });
    console.log(name, mode, 375, JSON.stringify(r));
    if (mode === 'light') {
      await page.getByRole('button', { name: 'Close search', exact: true }).click();
      console.log(name, 'after close', await page.evaluate(() => [getComputedStyle(document.documentElement).overflow, getComputedStyle(document.querySelector('search')).display]));
      for (const w of [800, 1280]) {
        await page.setViewportSize({ width: w, height: 900 });
        const r2 = await page.evaluate(() => {
          const bx = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x,b.y,b.width,b.height].map(Math.round); };
          return { search: bx('search'), disp: getComputedStyle(document.querySelector('search')).display, pos: getComputedStyle(document.querySelector('search')).position, margin: getComputedStyle(document.querySelector('search')).margin };
        });
        console.log(name, w, JSON.stringify(r2), await page.getByRole('button', { name: 'Search', exact: true }).isVisible(), await page.getByRole('button', { name: 'Close search', exact: true }).isVisible());
      }
    }
    await ctx.close();
  }
  await b.close();
}
