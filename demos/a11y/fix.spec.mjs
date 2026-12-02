// Prototype: hide the shell behind the open full-screen search, and measure focus and the aria tree.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { iconBox, injectStyle, openPage, prependStyle } from '../../test/support/styles.mjs';

const url = `file://${fileURLToPath(new URL('./fixture.html', import.meta.url))}`;
const fix = `@media (width < 769px) {
  .shell:has(> header search:popover-open) > :not(header),
  .shell > header:has(search:popover-open) > :not(search) { visibility: hidden; }
}`;
const active = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return el === document.body ? 'BODY' : (el.getAttribute('aria-label') ?? el.textContent.trim());
});
const isOpen = (page) => page.locator('header search').evaluate((el) => el.matches(':popover-open'));

for (const variant of ['before', 'after']) {
  test(variant, async ({ page, browserName }) => {
    const out = {};
    const open = async () => {
      await openPage(page, url);
      await prependStyle(page, `@layer icons { ${iconBox} }`);
      if (variant === 'after') await injectStyle(page, fix);
      await page.setViewportSize({ width: 375, height: 812 });
    };
    const opener = page.getByRole('button', { name: 'Search', exact: true });
    await open();
    await opener.click();
    out.clickFocus = await active(page);
    out.clickTabs = [];
    for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); out.clickTabs.push(await active(page)); }
    out.clickTabsOpen = await isOpen(page);
    out.body = await page.locator('html').ariaSnapshot();
    await page.keyboard.press('Escape');
    out.clickEscOpen = await isOpen(page);
    out.clickEscFocus = await active(page);

    await open();
    await opener.click();
    await page.getByRole('button', { name: 'Close search' }).click();
    out.closeOpen = await isOpen(page);
    out.closeFocus = await active(page);

    await open();
    await opener.focus();
    await page.keyboard.press('Enter');
    out.keyFocus = await active(page);
    out.keyTabs = [];
    for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); out.keyTabs.push(await active(page)); }
    await page.keyboard.press('Escape');
    out.keyEscOpen = await isOpen(page);
    out.keyEscFocus = await active(page);
    out.filterVisibleAfterClose = await page.getByRole('textbox', { name: 'Filter' }).isVisible();

    mkdirSync('demos/a11y/results', { recursive: true });
    writeFileSync(`demos/a11y/results/fix-${variant}-${browserName}.json`, JSON.stringify(out, null, 1));
  });
}
