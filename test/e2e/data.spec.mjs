// Behaviour of the data display: table, skeleton, containment, avatar and
// callout (bfb1435:docs/plan.md sections 7.6, 7.7, 7.12, 7.16 and 11.5). Expected
// values are literals, measured in the three bundled engines. The page is
// test/fixtures/2x/data.html. Every evaluate is synchronous, because a promise
// evaluate never settles in Firefox with JavaScript off.
import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { renderedValue } from '../support/contrast.mjs';
import { findOverflow } from '../support/overflow.mjs';
import { decodePng } from '../support/png.mjs';
import { blockRemote, expect, injectStyle, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

const referenceDoc = readFileSync(new URL('../../docs/reference.md', import.meta.url), 'utf8');
const recipeCss = (marker) =>
  [...referenceDoc.matchAll(/<style>\n([\s\S]*?)<\/style>/g)]
    .map((match) => match[1])
    .find((css) => css.includes(`[${marker}]`)) ?? null;

test.use(pageOptions);

const url = pageUrl('data');

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

// The page with transitions and animations off, at one width.
async function open(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await openPage(page, url);
}

const style = (page, selector, property) =>
  page.evaluate(({ selector, property }) => getComputedStyle(document.querySelector(selector)).getPropertyValue(property), {
    selector,
    property,
  }).then((value) => renderedValue(property, value));
const placeholderColor = (page, selector) =>
  page.evaluate((sel) => getComputedStyle(document.querySelector(sel), '::placeholder').getPropertyValue('color'), selector)
    .then((value) => renderedValue('color', value));
const width = (page, selector) => page.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().width, selector);
const setAttribute = (page, selector, name, value) =>
  page.evaluate(({ selector, name, value }) => document.querySelector(selector).setAttribute(name, value), { selector, name, value });

const firstRow = '#invoices tbody tr:first-child';

// Flow "Table", at a region width of 375px.
test.describe('table in a narrow region', () => {
  test('the rows of the invoices stack and the header row is visually hidden', async ({ page }) => {
    await open(page, 375);
    expect(await style(page, firstRow, 'display')).toBe('flex');
    expect(await style(page, '#invoices thead', 'position')).toBe('absolute');
    expect(await style(page, '#invoices thead', 'clip-path')).toBe('inset(50%)');
    expect(await style(page, '#invoices', 'display')).toBe('block');
  });

  test('the actions cells are hidden', async ({ page }) => {
    await open(page, 375);
    expect(await style(page, `${firstRow} td[data-hide="stacked"]`, 'display')).toBe('none');
    expect(await style(page, '#invoices th[data-hide="stacked"]', 'display')).toBe('none');
  });

  test('the labelled cells show a label before the value', async ({ page }) => {
    await open(page, 375);
    expect(await style(page, `${firstRow} td[data-label="Client"]`, 'display')).toBe('flex');
    expect(await style(page, `${firstRow} td[data-label="Client"]`, 'padding-left')).toBe('0px');
    expect(await page.evaluate((sel) => getComputedStyle(document.querySelector(sel), '::before').content, `${firstRow} td[data-label="Client"]`)).toBe('"Client"');
  });

  test('a closed fold hides the labelled cells and a click on the summary shows them', async ({ page }) => {
    await open(page, 375);
    expect(await style(page, '#orders td[data-label="Customer"]', 'display')).toBe('none');
    expect(await style(page, '#orders td[data-label="Total"]', 'display')).toBe('none');
    await page.locator('#orders summary').click();
    expect(await style(page, '#orders td[data-label="Customer"]', 'display')).toBe('flex');
    expect(await style(page, '#orders td[data-label="Total"]', 'display')).toBe('flex');
  });

  test('a closed fold hides the labelled cells after the fold cell too', async ({ page }) => {
    await open(page, 375);
    await page.evaluate(() => document.querySelector('#orders tbody tr').prepend(document.querySelector('#orders td:has(> [data-fold])')));
    await expect(page.locator('#orders td[data-label="Total"]')).toBeHidden();
    await page.locator('#orders summary').click();
    await expect(page.locator('#orders td[data-label="Total"]')).toBeVisible();
  });

  // #orders has the form of the fold example in docs/reference.md.
  test('a closed fold row shows its order number in a 768px region', async ({ page }) => {
    await open(page, 1280);
    await setAttribute(page, '#orders [role="region"]', 'style', 'width:768px');
    await expect(page.locator('#orders tbody td:first-child')).toBeVisible();
    await expect(page.locator('#orders tbody td:first-child')).toHaveText('HT-104820');
    await expect(page.locator('#orders td[data-label="Total"]')).toBeHidden();
  });

  test('a closed fold and its summary are 20px high, the size of the chevron, at 375px and 768px', async ({ page }) => {
    await open(page, 375);
    expect(await style(page, '#orders details[data-fold]', 'height')).toBe('20px');
    expect(await style(page, '#orders details[data-fold] > summary', 'height')).toBe('20px');
    await page.setViewportSize({ width: 768, height: 900 });
    expect(await style(page, '#orders details[data-fold]', 'height')).toBe('20px');
    expect(await style(page, '#orders details[data-fold] > summary', 'height')).toBe('20px');
  });
});

test.describe('table in a wide region', () => {
  test('the fold cell is hidden and the actions cells show', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, '#orders td:last-child', 'display')).toBe('none');
    expect(await style(page, `${firstRow} td[data-hide="stacked"]`, 'display')).toBe('table-cell');
    expect(await style(page, firstRow, 'display')).toBe('table-row');
  });

  test('a labelled cell is a table cell with the edge padding', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, `${firstRow} td:first-child`, 'padding-left')).toBe('20px');
    expect(await style(page, `${firstRow} td:last-child`, 'padding-right')).toBe('20px');
    expect(await style(page, `${firstRow} td:nth-child(3)`, 'padding-left')).toBe('16px');
  });

  // The 1.x height of a body row. Parity skips the first row (plan 11.4).
  test('a body row is 69px high', async ({ page }) => {
    await open(page, 1280);
    expect(await page.evaluate(() => document.querySelector('#invoices tbody tr:nth-child(2)').getBoundingClientRect().height)).toBe(69);
  });
});

test('a header with aria-sort shows an arrow for its direction, and no arrow without one', async ({ page }) => {
  await open(page, 1280);
  const header = page.locator('#invoices thead th').nth(2);
  const contentWidth = () => header.evaluate((th) => {
    th.style.cssText = 'position: absolute; inline-size: max-content';
    const width = th.getBoundingClientRect().width;
    th.style.cssText = '';
    return width;
  });
  const arrow = () => header.evaluate((th) => getComputedStyle(th, '::after').content.match(/[\u2191\u2193]/)?.[0] ?? null);
  const plain = await contentWidth();
  for (const [value, expected] of [['ascending', '\u2191'], ['descending', '\u2193'], ['none', null], ['other', null]]) {
    await header.evaluate((th, sort) => th.setAttribute('aria-sort', sort), value);
    expect(await arrow(), value).toBe(expected);
    expect(await contentWidth() > plain, value).toBe(expected !== null);
    await expect(page.getByRole('columnheader', { name: 'Client', exact: true })).toHaveCount(1);
  }
});

// A4 paper with 14mm margins gives 688px of text width, which is narrower than the stacking width.
test('a stacked table prints as a table, with its columns and without its fold cell', async ({ page }) => {
  await open(page, 688);
  expect(await style(page, firstRow, 'display')).toBe('flex');
  await page.emulateMedia({ media: 'print' });
  expect(await style(page, '#invoices thead', 'position')).toBe('static');
  expect(await style(page, firstRow, 'display')).toBe('table-row');
  await expect(page.locator(`${firstRow} td[data-hide="stacked"]`)).toHaveCSS('display', 'table-cell');
  await expect(page.locator('#orders td[data-label="Total"]')).toHaveCSS('display', 'table-cell');
  await expect(page.locator('#orders td:has(> [data-fold])')).toBeHidden();
});

test('a printed table that is wider than the paper is not cut at the edge of its region', async ({ page }) => {
  await open(page, 688);
  await setAttribute(page, '#invoices', 'style', 'inline-size: 900px');
  await page.emulateMedia({ media: 'print' });
  const region = page.locator('[role="region"]:has(> #invoices)');
  await expect(region).toHaveCSS('overflow-x', 'visible');
  await expect(region).toHaveCSS('overflow-y', 'visible');
});

// The 1.x values of scss/core/_table.scss, per variant, in a wide region.
test.describe('table variants', () => {
  test('striped washes the odd rows', async ({ page }) => {
    await open(page, 1280);
    await setAttribute(page, '#invoices', 'data-variant', 'striped');
    expect(await style(page, '#invoices tbody tr:nth-child(1)', 'background-color')).toBe('rgba(58, 64, 95, 0.03)');
    expect(await style(page, '#invoices tbody tr:nth-child(2)', 'background-color')).toBe('rgba(0, 0, 0, 0)');
  });

  test('striped keeps alternate visible rows when a row between them is hidden', async ({ page }) => {
    await open(page, 1280);
    await setAttribute(page, '#invoices', 'data-variant', 'striped');
    await setAttribute(page, '#invoices tbody tr:nth-child(2)', 'hidden', '');
    const washed = await page.evaluate(() =>
      [...document.querySelectorAll('#invoices tbody tr:not([hidden])')].slice(0, 4).map((row) => getComputedStyle(row).backgroundColor !== 'rgba(0, 0, 0, 0)'));
    expect(washed).toEqual([true, false, true, false]);
  });

  test('bordered draws an outer border and lines between columns', async ({ page }) => {
    await open(page, 1280);
    await setAttribute(page, '#invoices', 'data-variant', 'bordered');
    expect(await style(page, '#invoices', 'border-top-width')).toBe('1px');
    expect(await style(page, '#invoices', 'border-top-style')).toBe('solid');
    expect(await style(page, '#invoices', 'border-top-color')).toBe('rgb(236, 240, 243)');
    expect(await style(page, '#invoices td:nth-child(3)', 'border-right-style')).toBe('solid');
    expect(await style(page, '#invoices td:last-child', 'border-right-width')).toBe('0px');
  });

  test('in a right-to-left page bordered draws the lines between columns on the left side of each cell', async ({ page }) => {
    await open(page, 1280);
    await page.evaluate(() => {
      document.documentElement.dir = 'rtl';
    });
    await setAttribute(page, '#invoices', 'data-variant', 'bordered');
    expect(await style(page, '#invoices td:nth-child(3)', 'border-left-style')).toBe('solid');
    expect(await style(page, '#invoices td:last-child', 'border-left-width')).toBe('0px');
    expect(await style(page, '#invoices td:first-child', 'border-right-style')).toBe('none');
  });

  test('plain draws no line between rows', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, '#invoices tbody tr:nth-child(2)', 'border-top-style')).toBe('solid');
    await setAttribute(page, '#invoices', 'data-variant', 'plain');
    expect(await style(page, '#invoices tbody tr:nth-child(2)', 'border-top-style')).toBe('none');
  });

  test('sm has 8px by 12px in every cell', async ({ page }) => {
    await open(page, 1280);
    await setAttribute(page, '#invoices', 'data-size', 'sm');
    expect(await style(page, '#invoices td:nth-child(3)', 'padding-top')).toBe('8px');
    expect(await style(page, '#invoices td:nth-child(3)', 'padding-left')).toBe('12px');
    expect(await style(page, '#invoices td:first-child', 'padding-left')).toBe('12px');
    expect(await style(page, '#invoices td:last-child', 'padding-right')).toBe('12px');
  });

  test('a row that holds a link lights up under a mouse', async ({ page }) => {
    await open(page, 1280);
    await page.locator('#invoices tbody tr:nth-child(2) td:nth-child(3)').hover();
    expect(await style(page, '#invoices tbody tr:nth-child(2)', 'background-color')).toBe('rgba(58, 64, 95, 0.05)');
  });
});

// The footer of a table, and a th that names its row.
test.describe('table with a footer and row headers', () => {
  const rows = '#lines :is(tbody, tfoot) tr';
  // Each row with its cells: the box and the text style of each.
  const read = (page) =>
    page.evaluate((selector) => {
      const measure = (el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        const { fontSize, fontWeight, textAlign } = getComputedStyle(el);
        return { x, y, width, height, right: x + width, middle: y + height / 2, bottom: y + height, fontSize, fontWeight, textAlign };
      };
      return [...document.querySelectorAll(selector)].map((row) => ({ ...measure(row), cells: [...row.cells].map(measure) }));
    }, rows);
  const at = async (page, regionWidth) => {
    await open(page, 1280);
    await setAttribute(page, '#lines-region', 'style', `width:${regionWidth}px`);
    return read(page);
  };

  test('at 768px the footer row is a card as wide as a body row, 12px below it', async ({ page }) => {
    const [first, last, foot] = await at(page, 768);
    expect([foot.x, foot.width]).toEqual([last.x, last.width]);
    expect([last.y - first.bottom, foot.y - last.bottom].map(Math.round)).toEqual([12, 12]);
    expect([last.fontSize, foot.fontSize]).toEqual(['14px', '14px']);
  });

  test('at 768px a row header stands on the top line of its card and fills the room', async ({ page }) => {
    for (const card of await at(page, 768)) {
      const [header, , amount] = card.cells;
      // 1px of card border and 16px of card padding at each edge.
      expect([header.x - card.x, card.right - amount.right].map(Math.round)).toEqual([17, 17]);
      expect(Math.abs(header.middle - amount.middle)).toBeLessThan(1);
      expect([header.fontWeight, header.textAlign]).toEqual(['700', 'start']);
    }
    expect(await style(page, '#lines thead', 'clip-path')).toBe('inset(50%)');
    expect(await style(page, '#lines thead th', 'display')).toBe('table-cell');
  });

  test('at 769px the footer columns line up with the body columns, at the same text size', async ({ page }) => {
    const [, last, foot] = await at(page, 769);
    expect(foot.cells.map(({ x, width }) => [x, width])).toEqual(last.cells.map(({ x, width }) => [x, width]));
    expect([last.cells[1].fontSize, foot.cells[1].fontSize]).toEqual(['14px', '14px']);
  });
});

// Bundled WebKit does not move the focus to a link on Tab, as Safari. Alt+Tab
// does.
const tabKey = { chromium: 'Tab', firefox: 'Tab', webkit: 'Alt+Tab' };

test('Tab reaches the row fold at 768px and skips it at 769px in a wide viewport', async ({ page }, testInfo) => {
  await open(page, 1280);
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <button>Sort</button>
    <div id="payments" role="region" aria-label="Payments" tabindex="0" style="width:768px">
      <table data-stack role="table">
        <thead role="rowgroup"><tr role="row">
          <th role="columnheader">Action</th>
          <th role="columnheader">Due</th>
          <th role="columnheader">Details</th>
        </tr></thead>
        <tbody role="rowgroup"><tr role="row">
          <td role="cell"><button>Pay</button></td>
          <td role="cell" data-label="Due">Mon</td>
          <td role="cell"><details data-fold><summary>Expand</summary></details></td>
        </tr></tbody>
      </table>
    </div>
    <button>Next</button>`));
  const sort = page.getByRole('button', { name: 'Sort' });
  const region = page.getByRole('region', { name: 'Payments' });
  const pay = region.getByRole('button', { name: 'Pay' });
  const due = region.getByText('Mon');
  const expand = region.getByText('Expand');
  const next = page.getByRole('button', { name: 'Next' });
  const tabTo = async (target) => {
    await page.keyboard.press(tabKey[testInfo.project.name.replace(/-nojs$/, '')]);
    await expect(target).toBeFocused();
  };

  await sort.focus();
  await expect(sort).toBeFocused();
  await tabTo(region);
  await tabTo(pay);
  await tabTo(expand);
  await expect(due).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(due).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(due).toBeHidden();
  await tabTo(next);

  await setAttribute(page, '#payments', 'style', 'width:769px');
  await sort.focus();
  await expect(sort).toBeFocused();
  await tabTo(region);
  await tabTo(pay);
  await tabTo(next);
  await expect(expand).toBeHidden();
  await expect(due).toBeVisible();
});

// Flow "Skeleton".
test.describe('skeleton', () => {
  test('an innermost element is a bar and the kept part keeps its colour', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, '#sk-area-title > span', 'background-color')).toBe('rgb(231, 231, 231)');
    expect(await style(page, '#sk-area-title > span', 'color')).toBe('rgba(0, 0, 0, 0)');
    expect(await style(page, '#sk-none', 'color')).toBe('rgb(95, 109, 129)');
    expect(await style(page, '#sk-none', 'background-color')).toBe('rgba(0, 0, 0, 0)');
  });

  test('a placeholder in a loading field or region is invisible, and one in a kept part keeps its colour', async ({ page }) => {
    await open(page, 1280);
    await page.evaluate(() => {
      document.querySelector('#sk-leaf').insertAdjacentHTML('afterend', '<input id="sk-ph-self" aria-busy="true" inert placeholder="Name">');
      document.querySelector('#sk-area-title').insertAdjacentHTML('beforeend', '<textarea id="sk-ph-in" placeholder="Name"></textarea>');
      document.querySelector('#sk-none').insertAdjacentHTML('afterend', '<input id="sk-ph-kept" placeholder="Name">');
    });
    expect(await placeholderColor(page, '#sk-ph-self')).toBe('rgba(0, 0, 0, 0)');
    expect(await placeholderColor(page, '#sk-ph-in')).toBe('rgba(0, 0, 0, 0)');
    expect(await placeholderColor(page, '#sk-ph-kept')).toBe('rgb(95, 109, 129)');
  });

  test('Tab skips the loading region, and a busy region without inert stays usable', async ({ page }, testInfo) => {
    await open(page, 1280);
    await page.evaluate(() => {
      const probe = document.createElement('button');
      probe.id = 'before-skeleton';
      probe.textContent = 'Before';
      document.querySelector('#sk-area').before(probe);
      probe.focus();
    });
    await page.keyboard.press(tabKey[testInfo.project.name.replace(/-nojs$/, '')]);
    expect(await page.evaluate(() => document.activeElement.id)).toBe('sk-busy-link');
    expect(await style(page, '#sk-busy-link', 'color')).toBe('rgb(66, 28, 156)');
    expect(await style(page, '#sk-busy-link', 'background-color')).toBe('rgba(0, 0, 0, 0)');
  });

  test('with reduced motion the region holds still', async ({ page }) => {
    await page.goto(url);
    expect(await style(page, '#sk-area', 'animation-name')).toBe('none');
  });

  test('without reduced motion the outermost region pulses for 0.7s, and a lone leaf pulses', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(url, { waitUntil: 'load' });
    expect(await style(page, '#sk-area', 'animation-name')).toBe('skeleton-pulse');
    expect(await style(page, '#sk-area', 'animation-duration')).toBe('0.7s');
    expect(await style(page, '#sk-leaf', 'animation-name')).toBe('skeleton-pulse');
    expect(await style(page, '#sk-area-title > span', 'animation-name')).toBe('none');
  });
});

// A busy region keeps a table whole. A table with data-variant is not a bar,
// and its cells stay visible. A span with data-variant is a bar.
test.describe('skeleton with a variant', () => {
  test('a table with data-variant keeps its look and its cells stay visible', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, '#sk-table-area table', 'background-color')).toBe('rgba(0, 0, 0, 0)');
    expect(await style(page, '#sk-table-cell', 'visibility')).toBe('visible');
  });

  test('a span with data-variant is a bar', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, '#sk-variant-span', 'background-color')).toBe('rgb(231, 231, 231)');
  });
});

// Flow "Containment".
test.describe('containment', () => {
  test('a card in a shrink-to-fit flex item keeps the width of its content', async ({ page }) => {
    await open(page, 375);
    expect(await width(page, '#fit-card')).toBe(242);
    await open(page, 1280);
    expect(await width(page, '#fit-card')).toBe(242);
  });

  test('a table region in a grid column fills the column', async ({ page }) => {
    await open(page, 375);
    expect(await width(page, '#contained')).toBe(327);
    await open(page, 1280);
    expect(await width(page, '#contained')).toBe(972);
  });

  // The viewport is the containing block of a popover. At 375px the menu is a
  // bottom sheet below the region. At 1280px the button is near the bottom of
  // the viewport, so the menu opens above it and above the region.
  test('a menu opened from a row action reaches below the region at 375px', async ({ page }) => {
    await open(page, 375);
    await page.getByRole('button', { name: 'Row actions', exact: true }).click();
    expect(await page.evaluate(() => document.querySelector('#row-menu').matches(':popover-open'))).toBe(true);
    expect(
      await page.evaluate(
        () => document.querySelector('#row-menu').getBoundingClientRect().bottom > document.querySelector('#contained').parentElement.getBoundingClientRect().bottom,
      ),
    ).toBe(true);
  });

  test('a menu opened from a row action reaches above the region at 1280px', async ({ page }) => {
    await open(page, 1280);
    await page.getByRole('button', { name: 'Row actions', exact: true }).click();
    expect(await page.evaluate(() => document.querySelector('#row-menu').matches(':popover-open'))).toBe(true);
    expect(
      await page.evaluate(
        () => document.querySelector('#row-menu').getBoundingClientRect().top < document.querySelector('#contained').parentElement.getBoundingClientRect().top,
      ),
    ).toBe(true);
  });
});

test('the account avatar keeps its background on hover', async ({ page }) => {
  await open(page, 1280);
  await page.getByRole('button', { name: 'Account', exact: true }).hover();
  expect(await style(page, 'header .avatar', 'background-color')).toBe('rgb(118, 73, 223)');
});

test('a click on Review them checks the Overdue tab', async ({ page }) => {
  await open(page, 1280);
  await page.getByText('Review them', { exact: true }).click();
  await expect(page.locator('#tab-overdue')).toBeChecked();
});

// data-hide="stacked" belongs to a stacked table only.
test('a cell with data-hide="stacked" stays in a table without data-stack at 375px', async ({ page }) => {
  await open(page, 375);
  expect(await style(page, '#plain-hide-cell', 'display')).toBe('table-cell');
});

test('a skeleton keeps nested headings and opted-out images visible', async ({ page }) => {
  await open(page, 1280);
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `
    <section id="loading" aria-busy="true" inert>
      <div><h2 data-skeleton="none">Heading</h2><p>Loading</p></div>
      <svg data-skeleton="none" width="20" height="20"><circle r="10"/></svg>
    </section>`));
  await expect(page.locator('#loading h2')).toHaveColor('color', 'rgb(58, 64, 95)');
  await expect(page.locator('#loading svg')).toBeVisible();
  await expect(page.locator('#loading svg')).toHaveCSS('opacity', '1');
  await expect(page.locator('#loading p')).toHaveColor('color', 'rgba(0, 0, 0, 0)');
});

test('only a directly wrapped table stacks at 768px in a wide viewport', async ({ page }) => {
  await open(page, 1280);
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <div role="region" tabindex="0" id="region" style="width:769px">
      <table data-stack role="table"><tbody><tr><td>
        <table data-stack role="table" id="inner"><tbody><tr><td>Nested</td></tr></tbody></table>
      </td></tr></tbody></table>
    </div>`));
  expect(await style(page, '#region > table > tbody > tr', 'display')).toBe('table-row');
  await setAttribute(page, '#region', 'style', 'width:768px');
  expect(await style(page, '#region > table > tbody > tr', 'display')).toBe('flex');
  expect(await style(page, '#inner', 'display')).toBe('table');
  expect(await style(page, '#inner tr', 'display')).toBe('table-row');
  expect(await style(page, '#inner td', 'display')).toBe('table-cell');
});

test('two actions wrap inside a stacked cell without horizontal scrolling', async ({ page }) => {
  await open(page, 1280);
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <div id="actions" role="region" tabindex="0" style="width:340px">
      <table data-stack role="table"><tbody><tr><td data-label="Actions">
        <span class="cluster"><button>Approve now</button><button>Request changes</button></span>
      </td></tr></tbody></table>
    </div>`));
  expect(await page.locator('#actions').evaluate(el => el.scrollWidth)).toBe(340);
});

// In a card on a 320px phone, the region of the table is 230px wide. In two cards, it is 188px.
for (const dir of ['ltr', 'rtl']) {
  test(`a stacked row keeps each amount inside its border in a card at 320px, ${dir}`, async ({ page }) => {
    await open(page, 320);
    await page.evaluate((direction) => {
      const table = `<div role="region" aria-label="Invoices" tabindex="0">
        <table role="table" data-stack><tbody role="rowgroup"><tr role="row">
          <td role="cell" data-label="Amount"><data value="1980">$1,980.00</data></td>
          <td role="cell" data-label="Outstanding"><data value="118240">$118,240.00</data></td>
          <td role="cell" data-label="Invoice"><a href="#"><b>INV-0144</b></a> <small>Oct 28</small></td>
        </tr></tbody></table></div>`;
      document.documentElement.dir = direction;
      document.body.innerHTML = `<main class="center"><section class="card">${table}
        <section class="card">${table}</section></section></main>`;
    }, dir);
    const tables = await page.evaluate(() => [...document.querySelectorAll('tr')].map((row) => {
      const inner = row.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(row);
      return [...row.cells].map((cell) => {
        const range = document.createRange();
        range.selectNodeContents(cell);
        const value = range.getBoundingClientRect();
        return {
          outside: Math.max(inner.left + parseFloat(paddingLeft) - value.left, value.right - inner.right + parseFloat(paddingRight)),
          lines: Math.round(cell.getBoundingClientRect().height / 24),
        };
      });
    }));
    for (const cell of tables.flat()) expect(cell.outside).toBeLessThanOrEqual(1.5);
    // A value that fits stays on the line of its label.
    expect(tables[0][0].lines).toBe(1);
    expect(tables[1][0].lines).toBe(2);
  });
}

test('a skeleton keeps an opted-out subtree visible across whole blocks', async ({ page }) => {
  await open(page, 1280);
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <section id="mixed" aria-busy="true" inert>
      <div data-skeleton="whole"><b data-skeleton="none">Keep</b><i>Wait</i></div>
      <div data-skeleton="none"><span data-skeleton="whole">Ready</span></div>
    </section>`));
  expect(await style(page, '#mixed b', 'visibility')).toBe('visible');
  expect(await style(page, '#mixed i', 'visibility')).toBe('hidden');
  expect(await style(page, '#mixed span', 'background-color')).toBe('rgba(0, 0, 0, 0)');
  expect(await style(page, '#mixed span', 'color')).toBe('rgb(58, 64, 95)');
});

// Flow "Steps": the shape of the marker shows the state, so it needs no colour.
test.describe('steps', () => {
  // The marker is 20px wide, 2px below the top of a 24px line. Between its ring and
  // its centre, a done step has a fill. At its centre, the present step has a dot.
  async function markers(page, name) {
    const steps = page.getByRole('list', { name }).getByRole('listitem');
    const shapes = [];
    for (const step of await steps.all()) {
      const png = decodePng(await step.screenshot());
      const empty = png.colorAt(24, 12);
      const drawn = (x, y) => png.colorAt(x, y) !== empty;
      shapes.push(!drawn(10, 2) ? 'none' : drawn(10, 6) ? 'done' : drawn(10, 12) ? 'present' : 'later');
    }
    return shapes;
  }

  for (const forcedColors of ['none', 'active']) {
    test(`the markers show done, present and later with forced colours ${forcedColors}`, async ({ page }) => {
      await page.emulateMedia({ forcedColors });
      await open(page, 1280);
      expect(await markers(page, 'Order HT-104820')).toEqual(['done', 'present', 'later']);
    });

    test(`without a present step each step is done with forced colours ${forcedColors}`, async ({ page }) => {
      await page.emulateMedia({ forcedColors });
      await open(page, 1280);
      expect(await markers(page, 'Order HT-104733')).toEqual(['done', 'done']);
    });
  }
});

// Finding 9: opt-in key-value <dl> page CSS recipe in docs/reference.md.
test.describe('facts list recipe', () => {
  const cases = [
    { label: '320px at 100%', width: 320, fontSize: '100%', dir: 'ltr', columns: 1 },
    { label: '320px at 200%', width: 320, fontSize: '200%', dir: 'ltr', columns: 1 },
    { label: '375px at 100%', width: 375, fontSize: '100%', dir: 'ltr', columns: 2 },
    { label: '1280px at 100%', width: 1280, fontSize: '100%', dir: 'ltr', columns: 2 },
    { label: '375px at 200%', width: 375, fontSize: '200%', dir: 'ltr', columns: 1 },
    { label: '1280px at 200%', width: 1280, fontSize: '200%', dir: 'ltr', columns: 2 },
    { label: '375px RTL', width: 375, fontSize: '100%', dir: 'rtl', columns: 2 },
  ];

  for (const { label, width: vw, fontSize, dir, columns } of cases) {
    test(`[data-page-facts] lays out cleanly at ${label}`, async ({ page }) => {
      const css = recipeCss('data-page-facts');
      expect(css, 'docs/reference.md defines [data-page-facts] recipe').toBeTruthy();
      await open(page, vw);
      await injectStyle(page, `${css}\nhtml { font-size: ${fontSize}; }`);
      await page.evaluate((direction) => {
        document.documentElement.dir = direction;
        document.body.innerHTML = `
          <main style="padding: 16px">
            <section class="card">
              <dl data-page-facts>
                <div><dt>Start</dt><dd>Saturday 26 December at 22:00</dd></div>
                <div><dt>Translated-long-property-name</dt><dd>https://example.invalid/very-long-unbreakable-identifier-value</dd></div>
              </dl>
            </section>
          </main>`;
      }, dir);

      const layout = await page.evaluate(() => {
        const card = document.querySelector('.card');
        const rows = [...document.querySelectorAll('[data-page-facts] > div')].map((row) => {
          const dt = row.querySelector('dt').getBoundingClientRect();
          const dd = row.querySelector('dd').getBoundingClientRect();
          return {
            dt: { left: dt.left, right: dt.right, top: dt.top, bottom: dt.bottom },
            dd: { left: dd.left, right: dd.right, top: dd.top, bottom: dd.bottom },
            dtColor: getComputedStyle(row.querySelector('dt')).color,
            ddColor: getComputedStyle(row.querySelector('dd')).color,
          };
        });
        return {
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          cardOverflow: card.scrollWidth - card.clientWidth,
          rows,
        };
      });

      expect(layout.pageOverflow).toBeLessThanOrEqual(0);
      expect(layout.cardOverflow).toBeLessThanOrEqual(0);
      for (const row of layout.rows) {
        expect(renderedValue('color', row.dtColor)).toBe('rgb(95, 109, 129)');
        expect(renderedValue('color', row.dtColor)).not.toBe(renderedValue('color', row.ddColor));
        if (columns === 2) {
          if (dir === 'ltr') expect(row.dt.right).toBeLessThan(row.dd.left);
          else expect(row.dd.right).toBeLessThan(row.dt.left);
        } else {
          expect(row.dt.bottom).toBeLessThanOrEqual(row.dd.top + 1);
        }
      }
    });
  }
});

// Opt-in 200%-text narrow stacked-table page CSS recipe in docs/reference.md.
test.describe('narrow 200% stacked table recipe', () => {
  const cases = [
    { label: '320px at 200% LTR', width: 320, dir: 'ltr' },
    { label: '375px at 200% LTR', width: 375, dir: 'ltr' },
    { label: '320px at 200% RTL', width: 320, dir: 'rtl' },
    { label: '375px at 200% RTL', width: 375, dir: 'rtl' },
  ];

  for (const { label, width: vw, dir } of cases) {
    test(`[data-page-reflow] prevents overlap and horizontal scroll at ${label}`, async ({ page }) => {
      const css = recipeCss('data-page-reflow');
      expect(css, 'docs/reference.md defines [data-page-reflow] recipe').toBeTruthy();
      await open(page, vw);
      await injectStyle(page, `${css}\nhtml { font-size: 200%; }`);
      await page.evaluate((direction) => {
        document.documentElement.dir = direction;
        document.body.innerHTML = `
          <main style="padding: 16px">
            <div id="reflow-region" role="region" aria-labelledby="reflow-cap" tabindex="0">
              <table role="table" data-stack data-page-reflow>
                <caption id="reflow-cap" class="visually-hidden">Invoices</caption>
                <thead role="rowgroup">
                  <tr role="row">
                    <th role="columnheader">Reference</th>
                    <th role="columnheader">Deadline</th>
                    <th role="columnheader">Status</th>
                    <th role="columnheader">Amount</th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  <tr role="row">
                    <td role="cell"><a href="#"><b>INV-2026-12-27-UNBREAKABLE</b></a></td>
                    <td role="cell" data-label="Zahlungsfrist-Verlängerung"><span><time datetime="2026-12-27">27. Dezember 2026</time> <small data-tone="danger">14 Tage überfällig</small></span></td>
                    <td role="cell" data-label="Bearbeitungsstatus"><span class="badge" data-tone="danger">Zahlungsüberfällig — Mahnung</span></td>
                    <td role="cell" data-label="Rechnungsbetrag"><data value="1980000">$1,980,000.00</data></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </main>`;
      }, dir);

      const layout = await page.evaluate(() => {
        const region = document.querySelector('#reflow-region');
        const regionRect = region.getBoundingClientRect();
        const row = region.querySelector('tbody > tr');
        const cells = [...row.children].map((cell) => {
          const rect = cell.getBoundingClientRect();
          const childRect = cell.firstElementChild?.getBoundingClientRect() ?? rect;
          const before = getComputedStyle(cell, '::before');
          return {
            hasLabel: cell.hasAttribute('data-label'),
            flexDirection: getComputedStyle(cell).flexDirection,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            childLeft: childRect.left,
            childRight: childRect.right,
            childTop: childRect.top,
            beforeHeight: parseFloat(before.height) || 0,
          };
        });
        return {
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          regionOverflow: region.scrollWidth - region.clientWidth,
          regionLeft: regionRect.left,
          regionRight: regionRect.right,
          cells,
        };
      });

      expect(layout.pageOverflow).toBeLessThanOrEqual(0);
      expect(layout.regionOverflow).toBeLessThanOrEqual(0);
      for (const cell of layout.cells) {
        expect(cell.left).toBeGreaterThanOrEqual(layout.regionLeft - 1);
        expect(cell.right).toBeLessThanOrEqual(layout.regionRight + 1);
        expect(cell.childLeft).toBeGreaterThanOrEqual(layout.regionLeft - 1);
        expect(cell.childRight).toBeLessThanOrEqual(layout.regionRight + 1);
        if (cell.hasLabel) {
          expect(cell.flexDirection).toBe('column');
          expect(cell.childTop).toBeGreaterThanOrEqual(cell.top + cell.beforeHeight - 1);
        }
      }
      const labelled = layout.cells.filter((cell) => cell.hasLabel);
      for (let i = 1; i < labelled.length; i++) {
        expect(labelled[i].top).toBeGreaterThanOrEqual(labelled[i - 1].bottom - 1);
      }
    });
  }

  test('[data-page-reflow] keeps normal table rows at 1280px', async ({ page }) => {
    const css = recipeCss('data-page-reflow');
    expect(css, 'docs/reference.md defines [data-page-reflow] recipe').toBeTruthy();
    await open(page, 1280);
    await injectStyle(page, css);
    await setAttribute(page, '#invoices', 'data-page-reflow', '');
    expect(await style(page, '#invoices tbody tr', 'display')).toBe('table-row');
  });
});

for (const [name, sample] of Object.entries({
  table: `<div role="region" aria-label="Invoices" tabindex="0">
    <table role="table" data-stack>
      <thead role="rowgroup"><tr role="row"><th role="columnheader">Invoice</th><th role="columnheader">Client</th></tr></thead>
      <tbody role="rowgroup"><tr role="row"><td role="cell"><a href="#open">INV-0149</a></td><td role="cell" data-label="Client">Okafor Legal</td></tr></tbody>
    </table>
  </div>`,
  reader: `<div class="reader">
    <nav aria-label="Invoices"><a href="#open">INV-0149</a></nav>
    <article id="open" tabindex="-1">Okafor Legal</article>
  </div>`,
  week: `<ol role="list" data-variant="week" aria-label="Due dates">
    <li><time datetime="2026-11-24">Tue 24</time><a href="#open">INV-0149</a></li>
  </ol>`,
  'list of facts': `<style>${recipeCss('data-page-facts')}</style>
    <dl data-page-facts><div><dt>Invoice</dt><dd><a href="#open">INV-0149</a></dd></div></dl>`,
})) {
  test(`a ${name} stays readable in a popover or a cluster that fits its content`, async ({ page }) => {
    await blockRemote(page);
    await openPage(page, url);
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      for (const parent of [
        `<div popover="manual">${sample}</div>`,
        `<main class="center"><div class="cluster"><div>${sample}</div></div></main>`,
        `<main class="center"><div class="cluster"><section class="card">${sample}</section></div></main>`,
      ]) {
        await page.evaluate((html) => {
          document.body.innerHTML = html;
          document.querySelector('[popover]')?.showPopover();
        }, parent);
        expect(await findOverflow(page), `${width}px ${parent.slice(0, 60)}`).toEqual({ sideways: 0, overflows: [] });
        // The name is on one line, so the box is not a thin column.
        const lines = await page.getByRole('link', { name: 'INV-0149' }).evaluate((link) => {
          const name = document.createRange();
          name.selectNodeContents(link);
          return name.getClientRects().length;
        });
        expect(lines, `${width}px ${parent.slice(0, 60)}`).toBe(1);
      }
    }
  });
}
