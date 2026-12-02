// D13 option A prototype: the header search is a popover at every width.
// Where is the focus after open, after Esc and after Tab? Is the panel shown?
import { test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { iconBox, openPage, prependStyle } from '../../test/support/styles.mjs';

const url = `file://${fileURLToPath(new URL('../d13/index.html', import.meta.url))}`;
const variant = process.env.D13 ?? 'a';
const active = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (el === document.body) return 'BODY';
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    const covered = !(top === el || el.contains(top));
    return `${el.getAttribute('aria-label') ?? el.textContent.trim()}${covered ? '(covered)' : ''}`;
  });
const state = (page) =>
  page.evaluate(() => {
    const s = document.querySelector('header search');
    const panel = s.querySelector('[data-show="focus"]');
    const r = s.getBoundingClientRect();
    return `open=${s.matches(':popover-open')} panel=${getComputedStyle(panel).display !== 'none' && panel.getBoundingClientRect().height > 0} box=[${[r.x, r.y, r.width, r.height].map(Math.round)}]`;
  });

for (const width of [1280, 375]) {
  for (const how of ['click', 'enter']) {
    test(`d13 ${width} ${how}`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
      await openPage(page, url);
      await prependStyle(page, `@layer icons { ${iconBox} }`);
      if (variant === 'a-hide') await page.addStyleTag({ content: `@layer alloy.components { .shell:has(> header search:popover-open) > :not(header), .shell > header:has(> search:popover-open) > :not(search, button:has(+ search)) { visibility: hidden; } }` });
      const opener = page.getByRole('button', { name: 'Search', exact: true });
      const closed = await state(page);
      if (width === 1280 && how === 'click') await page.screenshot({ path: `demos/d13/${variant}-${browserName}-closed.png` });
      if (how === 'click') await opener.click(); else { await opener.focus(); await page.keyboard.press('Enter'); }
      await page.waitForTimeout(200);
      const open = `${await active(page)} ${await state(page)}`;
      if (width === 1280 && how === 'click') await page.screenshot({ path: `demos/d13/${variant}-${browserName}-open.png` });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      const esc = `${await active(page)} ${await state(page)}`;
      if (how === 'click') await opener.click(); else { await opener.focus(); await page.keyboard.press('Enter'); }
      await page.waitForTimeout(200);
      const tabs = [];
      for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); tabs.push(await active(page)); }
      const afterTabs = await state(page);
      console.log(`${variant} ${browserName} ${width} ${how}\n  closed: ${closed}\n  open: ${open}\n  esc: ${esc}\n  tabs: ${tabs.join(' | ')}\n  after tabs: ${afterTabs}`);
    });
  }
}
