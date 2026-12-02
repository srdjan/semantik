// Open, wait 200 ms, Esc: where is focus? Two variants of the sibling rule.
import { test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { iconBox, injectStyle, openPage, prependStyle } from '../../test/support/styles.mjs';

const url = `file://${fileURLToPath(new URL('./fixture.html', import.meta.url))}`;
const rules = {
  hideOpener: `.shell:has(> header search:popover-open) > :not(header), .shell > header:has(search:popover-open) > :not(search) { visibility: hidden; }`,
  keepOpener: `.shell:has(> header search:popover-open) > :not(header), .shell > header:has(search:popover-open) > :not(search, button:has(+ search)) { visibility: hidden; }`,
};
const active = (page) => page.evaluate(() => (document.activeElement === document.body ? 'BODY' : document.activeElement.getAttribute('aria-label')));

for (const [name, rule] of Object.entries(rules)) {
  for (const how of ['click', 'enter']) {
    test(`${name} ${how}`, async ({ page, browserName }) => {
      await openPage(page, url);
      await prependStyle(page, `@layer icons { ${iconBox} }`);
      await injectStyle(page, `@media (width < 769px) { ${rule} }`);
      await page.setViewportSize({ width: 375, height: 812 });
      const opener = page.getByRole('button', { name: 'Search', exact: true });
      if (how === 'click') await opener.click(); else { await opener.focus(); await page.keyboard.press('Enter'); }
      await page.waitForTimeout(200);
      const open = await active(page);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      const esc = await active(page);
      const tabs = [];
      if (name === 'keepOpener') {
        if (how === 'click') await opener.click(); else { await opener.focus(); await page.keyboard.press('Enter'); }
        for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); tabs.push(await active(page)); }
      }
      console.log(`${browserName} ${name} ${how}: open=${open} esc=${esc}${tabs.length ? ' tabs=' + tabs.join(',') : ''}`);
    });
  }
}
