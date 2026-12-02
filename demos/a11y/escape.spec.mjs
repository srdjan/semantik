// Where does Tab go after the last element of the open full-screen search at 375px?
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { blockRemote, exampleUrl, iconBox, openPage, prependStyle } from '../../test/support/styles.mjs';

test('tab order out of the open search at 375px', async ({ page, browserName }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  await prependStyle(page, `@layer icons { ${iconBox} }`);
  await page.getByRole('button', { name: 'Search', exact: true }).focus();
  await page.keyboard.press('Enter');
  const steps = [];
  for (let i = 0; i < 7; i++) {
    await page.keyboard.press('Tab');
    steps.push(await page.evaluate(() => {
      const el = document.activeElement;
      const box = el.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return {
        el: el === document.body ? 'BODY' : `${el.tagName.toLowerCase()} ${el.getAttribute('aria-label') ?? el.textContent.trim().slice(0, 20)}`,
        inSearch: !!el.closest('search'),
        covered: !el.contains(top) && !!top?.closest('header search'),
        open: document.querySelector('.shell > header search').matches(':popover-open'),
      };
    }));
  }
  mkdirSync('demos/a11y/results', { recursive: true });
  writeFileSync(`demos/a11y/results/escape-${browserName}.json`, JSON.stringify(steps, null, 1));
});
