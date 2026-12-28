import { test } from '@playwright/test';
import { blockRemote, expect, injectStyle, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use({ ...pageOptions, viewport: { width: 375, height: 900 } });

const row = (id) => `
  <li class="cluster">
    <label><input type="radio" name="a" value="${id}"> A ${id}</label>
    <label><input type="radio" name="b" value="${id}"> B ${id}</label>
    <a href="/scans/${id}" data-show="included">Included ${id}</a>
  </li>`;
const radio = (page, name) => page.getByRole('radio', { name, exact: true });
const included = (page) => page.getByRole('link').allTextContents();

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('data'));
  await page.evaluate((rows) => {
    document.body.innerHTML = `<form><ol class="interval" role="list">${rows}</ol><button>Trace</button></form>`;
  }, ['G7', 'S4', 'H2', 'R9', 'T3'].map(row).join(''));
});

test('each pair includes both ends and all records between them, also after insertion', async ({ page }) => {
  // Check the inclusive slice for every ordered pair, including equal ends.
  const checkPairs = async (ids) => {
    for (const [a, first] of ids.entries()) {
      await radio(page, `A ${first}`).check();
      for (const [b, last] of ids.entries()) {
        await radio(page, `B ${last}`).check();
        const range = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
        expect(await included(page), `${first} to ${last}`).toEqual(range.map((id) => `Included ${id}`));
      }
    }
  };

  await checkPairs(['G7', 'S4', 'H2', 'R9', 'T3']);
  await radio(page, 'A H2').check();
  await radio(page, 'B T3').check();
  await page.getByRole('listitem').nth(2).evaluate((item, html) => item.insertAdjacentHTML('afterend', html), row('D6'));
  expect(await included(page)).toEqual(['Included H2', 'Included D6', 'Included R9', 'Included T3']);
  await checkPairs(['G7', 'S4', 'H2', 'D6', 'R9', 'T3']);
});

test('one end shows no links, and the keyboard moves an end and skips excluded links', async ({ page, browserName }) => {
  await injectStyle(page, 'a { display: flex; }');
  await radio(page, 'A H2').check();
  expect(await included(page)).toEqual([]);
  expect(await page.getByText('Included H2').boundingBox()).toBeNull();

  await radio(page, 'B H2').check();
  await radio(page, 'A H2').press('ArrowDown');
  expect(await included(page)).toEqual(['Included H2', 'Included R9']);
  const last = page.getByRole('link', { name: 'Included R9' });
  await expect(last).toHaveCSS('display', 'flex');
  await last.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('button', { name: 'Trace' })).toBeFocused();
  expect(await page.locator('form').evaluate((form) => [...new FormData(form)])).toEqual([['b', 'H2'], ['a', 'R9']]);
});

test('replacing a selected row clears the range until both ends are chosen again', async ({ page }) => {
  await radio(page, 'A S4').check();
  await radio(page, 'B R9').check();
  expect(await included(page)).toEqual(['Included S4', 'Included H2', 'Included R9']);
  await page.getByRole('listitem').nth(3).evaluate((item, html) => { item.outerHTML = html; }, row('R9'));
  expect(await included(page)).toEqual([]);
  await radio(page, 'B G7').check();
  expect(await included(page)).toEqual(['Included G7', 'Included S4']);
});
