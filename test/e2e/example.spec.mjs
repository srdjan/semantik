// Behaviour of the root example page that the parity and geometry census do not
// cover (bfb1435:docs/plan.md section 7.12). Expected values are literals, measured in
// the three bundled engines. Every evaluate is synchronous, because a promise
// evaluate never settles in Firefox with JavaScript off.
import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, iconBox, openPage, pageOptions, prependStyle } from '../support/styles.mjs';

test.use(pageOptions);

test('the Amount header of each invoices table lines up at the end, over its numbers', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPage(page, exampleUrl);
  const headers = await page.evaluate(() =>
    [...document.querySelectorAll('th')].filter((th) => th.textContent.trim() === 'Amount').map((th) => getComputedStyle(th).textAlign),
  );
  expect(headers).toEqual(['end', 'end', 'end']);
});

// Open the root page at a width, with the icon box in place of the blocked icon
// font, as the geometry census does.
async function openExample(page, width, height = 900) {
  await blockRemote(page);
  await page.setViewportSize({ width, height });
  await openPage(page, exampleUrl);
  await prependStyle(page, `@layer icons { ${iconBox} }`);
}

async function expectFirstInvoiceInView(page) {
  await openExample(page, 375, 812);
  const first = page.getByRole('row').filter({ has: page.getByRole('link', { name: 'INV-0149', exact: true }) });
  await expect(first).toBeInViewport({ ratio: 1 });
  const rowTop = (await first.boundingBox()).y;
  const rowBottom = await first.evaluate((row) => row.getBoundingClientRect().bottom);
  expect((await page.getByText('Outstanding', { exact: true }).boundingBox()).y < rowTop).toBe(true);
  expect((await page.getByText('Overdue', { exact: true }).first().boundingBox()).y < rowTop).toBe(true);
  expect((await page.getByText('Paid in November', { exact: true }).boundingBox()).y > rowBottom).toBe(true);
  expect((await page.getByText('Time to get paid', { exact: true }).boundingBox()).y > rowBottom).toBe(true);
}

test('the compact invoice list shows one complete record at load with a mouse', async ({ page }) => {
  await expectFirstInvoiceInView(page);
});

test('the compact invoice list fits all four tabs and counts at 320px', async ({ page }) => {
  await openExample(page, 320, 812);
  const tabs = page.getByRole('radiogroup', { name: 'Invoices' });
  const drafts = tabs.getByText('Drafts 2', { exact: true });
  await expect(drafts).toBeInViewport({ ratio: 1 });
  await expect(drafts.getByText('2', { exact: true })).toBeInViewport({ ratio: 1 });
  await expect(tabs.getByRole('radio', { name: 'All 24', exact: true })).toBeChecked();
  await tabs.getByRole('radio', { name: 'All 24', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('radio', { name: 'Overdue 3', exact: true })).toBeChecked();
  await expect(page.getByRole('table', { name: 'Overdue invoices' })).toBeVisible();
});

for (const width of [320, 1100]) {
  test(`the invoice number and amount fit separately at ${width}px with 200% text`, async ({ page }) => {
    await openExample(page, width, 812);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const region = page.getByRole('region', { name: 'All invoices' });
    const row = region.getByRole('row').filter({ hasText: 'INV-0147' });
    const invoice = await row.getByRole('link', { name: 'INV-0147', exact: true }).boundingBox();
    const bounds = await region.boundingBox();
    const text = await row.getByText('$4,800.00', { exact: true }).evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().toJSON();
    });
    expect(text.left >= bounds.x && text.right <= bounds.x + bounds.width && text.right <= width).toBe(true);
    expect(text.left >= invoice.x + invoice.width || text.top >= invoice.y + invoice.height).toBe(true);
    await page.evaluate(() => { document.documentElement.style.fontSize = '100%'; });
    expect(await region.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  });
}

test('the compact invoice list keeps labels for assistive technology', async ({ page }) => {
  await openExample(page, 375, 812);
  const table = page.getByRole('table', { name: 'All invoices' });
  await expect(table.getByRole('columnheader')).toHaveText(['Select', 'Invoice', 'Client', 'Due', 'Status', 'Amount', 'Actions']);
  const client = table.getByRole('cell', { name: 'Okafor Legal', exact: true }).first();
  await expect(client).toBeVisible();
  expect(await client.evaluate((cell) => getComputedStyle(cell, '::before').content)).toBe('none');
});

test('the invoice searches show their scope and the toolbar holds the date range', async ({ page }) => {
  await openExample(page, 1280);
  await expect(page.getByRole('searchbox', { name: 'Search invoices and clients' })).toHaveAttribute('placeholder', 'Search Ledger');
  const filter = page.getByRole('searchbox', { name: 'Filter invoices' });
  await expect(filter).toHaveAttribute('placeholder', 'Filter invoices');
  await expect(filter).toHaveAccessibleDescription('Filter by client or number');
  await expect(page.getByText('24 invoices in the last 90 days', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Last 90 days' })).toBeVisible();
});

const toastOpen = (page) => page.locator('#sent').evaluate((el) => el.matches(':popover-open'));

test('a second click on a Remind button leaves the toast open', async ({ page }) => {
  await openExample(page, 1280);
  const remind = page.getByRole('button', { name: 'Send a reminder for INV-0147' });
  await remind.click();
  expect(await toastOpen(page)).toBe(true);
  await remind.click();
  expect(await toastOpen(page)).toBe(true);
});

// The demo banner pushes the sticky sidebar 32px down, so its foot is below the
// viewport at load. Nothing that the sidebar shows may sit there.
test('at 1280x900 the last item of the sidebar ends inside the viewport at load', async ({ page }) => {
  await openExample(page, 1280, 900);
  expect(await page.locator('#nav').evaluate((aside) => Math.round(aside.lastElementChild.getBoundingClientRect().bottom))).toBe(296);
});

// One toast answers one Remind and "Remind all 3", so its text names no count.
test('the toast after "Remind all 3" says that the reminders are sent, with no count', async ({ page }) => {
  await openExample(page, 1280);
  await page.locator('.tabs label', { hasText: 'Overdue' }).click();
  await page.getByRole('button', { name: 'Remind all 3' }).click();
  expect(await toastOpen(page)).toBe(true);
  await expect(page.locator('#sent p')).toHaveText("Sent. You'll hear when a client opens a reminder.");
});

test('at 375px the Download link and the Edit control of a row in the All table are visible', async ({ page }) => {
  await openExample(page, 375, 812);
  await expect(page.locator('#invoices [aria-label="Download INV-0149"]')).toBeVisible();
  await expect(page.locator('#invoices [aria-label="Edit INV-0149"]')).toBeVisible();
});

// The bell means Notifications in the header, so a row Remind shows an envelope.
test('each Remind button of the All table shows the forward_to_inbox icon, not the bell', async ({ page }) => {
  await openExample(page, 1280);
  await expect(page.locator('#invoices button[aria-label^="Send a reminder"] > .material-icons')).toHaveText([
    'forward_to_inbox',
    'forward_to_inbox',
    'forward_to_inbox',
    'forward_to_inbox',
  ]);
});

test('the notifications and the recent activity list the newest event first', async ({ page }) => {
  await openExample(page, 1280);
  await expect(page.locator('#notifications li small')).toHaveText(['Nov 12', 'Nov 12', 'Nov 11']);
  await expect(page.locator('[data-page-activity] li > small')).toHaveText(['Nov 12', 'Nov 12', 'Nov 12', 'Nov 11']);
});

test('at 375px each Remind button of the Overdue table is visible', async ({ page }) => {
  await openExample(page, 375, 812);
  await page.locator('.tabs label', { hasText: 'Overdue' }).click();
  const remind = page.locator('table').nth(1).getByRole('button', { name: 'Remind', exact: true });
  await expect(remind).toHaveCount(3);
  await expect(remind.filter({ visible: true })).toHaveCount(3);
});

// Ticking a row swaps the toolbar for the bulk bar. The two bars have the same
// height, so the ticked row stays in place. Chromium and Firefox would also keep
// it in place by scroll anchoring; WebKit has no scroll anchoring.
const bulkLayout = (page) =>
  page.evaluate(() => ({
    header: document.querySelector('header').getBoundingClientRect().bottom,
    bar: document.querySelector('[data-page-bulk]').getBoundingClientRect().top,
    row: document.querySelector('#invoices tbody tr:nth-child(7)').getBoundingClientRect().top,
  }));
const tickRow7 = (page) => page.locator('#invoices tbody tr').nth(6).getByRole('checkbox').check();
const scrollToRow7 = (page) => page.getByRole('row').filter({ has: page.getByRole('link', { name: 'INV-0143', exact: true }) })
  .evaluate((row) => scrollBy(0, row.getBoundingClientRect().top - 127));
const tabKey = { chromium: 'Tab', firefox: 'Tab', webkit: 'Alt+Tab' };

test('the overdue breakdown lists the three amounts and returns keyboard focus on Escape', async ({ page, browserName }) => {
  await openExample(page, 375);
  const opener = page.getByRole('button', { name: 'View overdue breakdown' });
  const breakdown = page.getByRole('region', { name: 'Overdue by client' });
  await opener.press('Enter');
  await expect(breakdown.getByRole('term')).toHaveText(['Harbor & Pine 5 days late', 'Northfield Clinic 9 days late', 'Marlow Books 18 days late']);
  await expect(breakdown.getByRole('definition')).toHaveText(['$1,980', '$2,150', '$730']);
  await page.keyboard.press(tabKey[browserName]);
  await expect(breakdown.getByRole('button', { name: 'Close overdue breakdown' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(breakdown).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the overdue panel stays in view at 200% text when neither side fits', async ({ page }) => {
  await openExample(page, 800, 520);
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await page.locator('.tabs label', { hasText: 'Overdue' }).click();
  const opener = page.getByRole('button', { name: 'View overdue breakdown' });
  await opener.evaluate((button) => button.scrollIntoView({ block: 'center' }));
  await opener.press('Enter');
  const panel = page.getByRole('region', { name: 'Overdue by client' });
  await expect(panel).toBeInViewport({ ratio: 1 });
  const last = panel.getByText('$730', { exact: true });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
});

test('the overdue label stays on one line at 320px with 200% text', async ({ page }) => {
  await openExample(page, 320);
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const label = page.getByRole('button', { name: 'View overdue breakdown' }).getByText('Overdue', { exact: true });
  expect(await label.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects().length;
  })).toBe(1);
});

test.describe('with a touch screen at 375px', () => {
  test.use({ hasTouch: true });

  test('the compact invoice list shows one complete record at load with touch', async ({ page }) => {
    await expectFirstInvoiceInView(page);
  });

  test('New invoice comes before Export on the same line at 320px with touch', async ({ page, browserName }) => {
    await openExample(page, 320, 812);
    const create = page.getByRole('button', { name: 'New invoice', exact: true });
    const exportInvoices = page.getByRole('button', { name: 'Export', exact: true });
    const newBox = await create.boundingBox();
    const exportBox = await exportInvoices.boundingBox();
    expect(newBox.x < exportBox.x).toBe(true);
    expect(newBox.y === exportBox.y).toBe(true);
    await create.focus();
    await page.keyboard.press(tabKey[browserName]);
    await expect(exportInvoices).toBeFocused();
  });

  test('the bulk bar sticks under the header, and the ticked row stays in place', async ({ page }) => {
    await openExample(page, 375, 812);
    await scrollToRow7(page);
    expect(await bulkLayout(page)).toEqual({ header: 65, bar: 0, row: 127 });
    await tickRow7(page);
    expect(await bulkLayout(page)).toEqual({ header: 65, bar: 65, row: 127 });
  });

  // Width, height and the gap to the invoice link, in px.
  test('at 375px on a touch screen the row checkbox label is 44 by 44px, 12px before the invoice link', async ({ page }) => {
    await openExample(page, 375, 812);
    const box = await page.evaluate(() => {
      const row = document.querySelector('#invoices tbody tr');
      const label = row.querySelector('td:first-child label').getBoundingClientRect();
      const link = row.querySelector('td:nth-child(2) a').getBoundingClientRect();
      return [label.width, label.height, link.left - label.right];
    });
    expect(box).toEqual([44, 44, 12]);
  });
});

test('at 375px with a mouse the bulk bar sticks under the header, and the ticked row stays in place', async ({ page }) => {
  await openExample(page, 375, 812);
  await scrollToRow7(page);
  expect(await bulkLayout(page)).toEqual({ header: 65, bar: 0, row: 127 });
  await tickRow7(page);
  expect(await bulkLayout(page)).toEqual({ header: 65, bar: 65, row: 127 });
});

test('Edit and Finish open an invoice through a link, not through a button', async ({ page }) => {
  await openExample(page, 1280);
  await expect(page.getByRole('link', { name: 'Edit INV-0149' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Edit INV-0149' })).toHaveCount(0);
  await page.locator('.tabs label', { hasText: 'Drafts' }).click();
  await expect(page.getByRole('link', { name: 'Finish INV-0149' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Finish INV-0149' })).toHaveCount(0);
});

test('the Finish link looks like the secondary button that it replaces', async ({ page }) => {
  await openExample(page, 1280);
  await page.locator('.tabs label', { hasText: 'Drafts' }).click();
  const finish = page.getByRole('link', { name: 'Finish INV-0149' });
  await expect(finish).toHaveColor('background-color', 'rgb(255, 255, 255)');
  await expect(finish).toHaveColor('color', 'rgb(14, 38, 40)');
  await expect(finish).toHaveCSS('border-top-width', '1px');
  await expect(finish).toHaveColor('border-top-color', 'rgb(216, 224, 222)');
  await expect(finish).toHaveCSS('border-top-left-radius', '8px');
  await expect(finish).toHaveCSS('padding', '7px 16px');
  await expect(finish).toHaveCSS('height', '40px');
  await expect(finish).toHaveCSS('font-weight', '600');
  await expect(finish).toHaveCSS('text-decoration-line', 'none');
});

test('the Overdue radio has the name "Overdue 3"', async ({ page }) => {
  await openExample(page, 1280);
  await expect(page.getByRole('radio', { name: 'Overdue 3', exact: true })).toHaveCount(1);
});

test('the Client field has the focus when the New invoice dialog opens', async ({ page }) => {
  await openExample(page, 1280);
  await page.getByRole('button', { name: 'New invoice', exact: true }).click();
  await expect(page.locator('#client')).toBeFocused();
});

// The switch decides the email, so the button names only the result.
test('the New invoice dialog footer has Save draft and Create invoice', async ({ page }) => {
  await openExample(page, 1280);
  await page.getByRole('button', { name: 'New invoice', exact: true }).click();
  await expect(page.locator('#new-invoice footer button[type="submit"]')).toHaveText(['Save draft', 'Create invoice']);
});

test('Create invoice validates the form and accepts a fractional rate', async ({ page }) => {
  await openExample(page, 375, 812);
  await page.getByRole('button', { name: 'New invoice', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const create = dialog.getByRole('button', { name: 'Create invoice' });
  await create.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Client', { exact: true })).toBeFocused();
  await dialog.getByLabel('Client', { exact: true }).selectOption({ label: 'Brightline Studio' });
  await dialog.getByLabel('Work').fill('Brand guidelines');
  await dialog.getByLabel('Rate ($)').fill('95.50');
  await create.click();
  await expect(dialog).toBeHidden();
  expect(await page.locator('#new-invoice').evaluate(el => el.returnValue)).toBe('create');
});

test('Save draft bypasses validation only when enabled', async ({ page }) => {
  await openExample(page, 1280);
  await page.getByRole('button', { name: 'New invoice', exact: true }).click();
  const draft = page.getByRole('button', { name: 'Save draft' });
  await draft.evaluate(button => button.disabled = true);
  await draft.click({ force: true });
  await expect(page.getByRole('dialog')).toBeVisible();
  await draft.evaluate(button => button.disabled = false);
  await draft.click();
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await page.locator('#new-invoice').evaluate(el => el.returnValue)).toBe('draft');
});

test('the page title names Ledger as a semantic example', async ({ page }) => {
  await openExample(page, 1280);
  await expect(page).toHaveTitle('Invoices | Ledger, a semantic example');
});

const menuButton = (page) => page.getByRole('button', { name: 'Menu', exact: true });
const drawerOpen = (page) => page.locator('#nav').evaluate((el) => el.matches(':popover-open'));
const drawerEdges = (page) => page.locator('#nav').evaluate((el) => {
  const { left, right } = el.getBoundingClientRect();
  return [left, right];
});
const mainEdges = (page) => page.locator('main').evaluate((el) => {
  const { left, right } = el.getBoundingClientRect();
  return [left, right];
});

test('the open drawer leaves the invoice heading reachable across 993px', async ({ page }) => {
  await openExample(page, 375, 812);
  await menuButton(page).click();
  await page.setViewportSize({ width: 1280, height: 812 });
  expect(await drawerOpen(page)).toBe(true);
  expect(await drawerEdges(page)).toEqual([0, 260]);
  expect(await mainEdges(page)).toEqual([260, 1280]);
  const heading = page.getByRole('heading', { name: 'Invoices', exact: true });
  expect(await heading.evaluate((el) => {
    const { left, top } = el.getBoundingClientRect();
    return document.elementFromPoint(left + 4, top + 4) === el;
  })).toBe(true);
  const invoices = page.getByRole('link', { name: 'Invoices 24' });
  await invoices.focus();
  await expect(invoices).toBeFocused();
  await page.keyboard.press('Escape');
  expect(await drawerOpen(page)).toBe(false);
  expect(await mainEdges(page)).toEqual([260, 1280]);

  await openExample(page, 1280, 812);
  expect(await drawerEdges(page)).toEqual([0, 260]);
  expect(await mainEdges(page)).toEqual([260, 1280]);

  await page.setViewportSize({ width: 992, height: 812 });
  await menuButton(page).click();
  await page.setViewportSize({ width: 993, height: 812 });
  expect(await drawerOpen(page)).toBe(true);
  expect(await mainEdges(page)).toEqual([260, 993]);
  await page.setViewportSize({ width: 992, height: 812 });
  expect(await drawerOpen(page)).toBe(true);
  expect(await mainEdges(page)).toEqual([0, 992]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#nav')).toBeHidden();
});

test('a custom right-to-left drawer keeps its column when the page is scrolled', async ({ page }) => {
  await openExample(page, 992, 812);
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    document.querySelector('.shell').style.setProperty('--drawer-width', '320px');
    scrollTo(0, 320);
  });
  expect(await page.evaluate(() => scrollY)).toBe(320);
  await menuButton(page).click();
  await page.setViewportSize({ width: 993, height: 812 });
  expect(await drawerOpen(page)).toBe(true);
  expect(await drawerEdges(page)).toEqual([673, 993]);
  expect(await mainEdges(page)).toEqual([0, 673]);
  await page.keyboard.press('Escape');
  expect(await drawerOpen(page)).toBe(false);
  expect(await drawerEdges(page)).toEqual([673, 993]);
  expect(await mainEdges(page)).toEqual([0, 673]);

  await page.setViewportSize({ width: 992, height: 812 });
  await expect(page.locator('#nav')).toBeHidden();
  expect(await mainEdges(page)).toEqual([0, 992]);
});

// The header search. Below 769px it is a popover that an opener button opens. From
// 769px it is inline, and the kit hides the panel of recent searches, because Esc
// cannot hide it.
const opener = (page) => page.getByRole('button', { name: 'Search', exact: true });
const closer = (page) => page.getByRole('button', { name: 'Close search', exact: true });
const searchOpen = (page) => page.locator('header search').evaluate((el) => el.matches(':popover-open'));
const searchBox = (page) =>
  page.locator('header search').evaluate((el) => {
    const box = el.getBoundingClientRect();
    return [box.x, box.y, box.width, box.height].map(Math.round);
  });
const activeName = (page) =>
  page.evaluate(() => (document.activeElement === document.body ? 'BODY' : document.activeElement.getAttribute('aria-label')));

// Bundled WebKit does not focus a button on a click, as Safari. There the focus
// returns to body, not to the opener.
const afterMouse = { chromium: 'Search', firefox: 'Search', webkit: 'BODY' };

for (const dir of ['ltr', 'rtl']) {
  test(`the header controls fit at 320px with 200% text in ${dir}`, async ({ page }) => {
    await openExample(page, 320, 812);
    await page.evaluate((dir) => {
      document.documentElement.dir = dir;
      document.documentElement.style.fontSize = '200%';
    }, dir);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    const header = page.getByRole('banner');
    const bounds = await header.boundingBox();
    const middle = bounds.y + bounds.height / 2;
    const control = async (name, panel) => {
      const button = header.getByRole('button', { name, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      const { x, y, width, height } = await button.boundingBox();
      expect(bounds.y <= y && y + height <= bounds.y + bounds.height).toBe(true);
      expect(y < middle && middle < y + height).toBe(true);
      await button.click();
      await expect(page.locator(panel)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator(panel)).toBeHidden();
      return { left: x, right: x + width };
    };
    const [a, b, c, d] = [
      await control('Menu', '#nav'),
      await control('Search', '#search-pop'),
      await control('Notifications, 3 new', '#notifications'),
      await control('Account', '#account'),
    ].sort((a, b) => a.left - b.left);
    expect(bounds.x <= a.left && d.right <= bounds.x + bounds.width).toBe(true);
    expect(a.right <= b.left && b.right <= c.left && c.right <= d.left).toBe(true);
  });
}

test.describe('the header search with a touch screen at 375px', () => {
  test.use({ hasTouch: true });

  test('Tab from the Menu button does not open the search over the page', async ({ page }) => {
    await openExample(page, 375, 812);
    await page.getByRole('button', { name: 'Menu', exact: true }).focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.elementFromPoint(187, 400).closest('search'))).toBeNull();
  });

  test('a click on the Search button opens the search over the whole screen', async ({ page }) => {
    await openExample(page, 375, 812);
    await opener(page).click();
    expect(await searchOpen(page)).toBe(true);
    expect(await searchBox(page)).toEqual([0, 0, 375, 812]);
  });

  test('after a scroll a click on the Search button opens the search over the whole screen', async ({ page }) => {
    await openExample(page, 375, 812);
    await page.evaluate(() => window.scrollTo(0, 2000));
    await opener(page).click();
    expect(await searchOpen(page)).toBe(true);
    expect(await searchBox(page)).toEqual([0, 0, 375, 812]);
  });

  test('Escape closes the search and returns the focus to the Search button, in WebKit to body', async ({ page, browserName }) => {
    await openExample(page, 375, 812);
    await opener(page).click();
    await page.keyboard.press('Escape');
    expect(await searchOpen(page)).toBe(false);
    await expect(page.locator('header search')).toBeHidden();
    await expect.poll(() => activeName(page)).toBe(afterMouse[browserName]);
  });

  test('the Close search button closes the search and returns the focus to the Search button, in WebKit to body', async ({ page, browserName }) => {
    await openExample(page, 375, 812);
    await opener(page).click();
    await closer(page).click();
    expect(await searchOpen(page)).toBe(false);
    await expect(page.locator('header search')).toBeHidden();
    await expect.poll(() => activeName(page)).toBe(afterMouse[browserName]);
  });
});

test.describe('the header search from 769px', () => {
  test('at 800px the search is inline and has no Search or Close search button', async ({ page }) => {
    await openExample(page, 800);
    await expect(opener(page)).toBeHidden();
    await expect(closer(page)).toBeHidden();
    expect(await searchBox(page)).toEqual([76, 44, 480, 40]);
  });

  test('at 1280px the search is inline and has no Search or Close search button', async ({ page }) => {
    await openExample(page, 1280);
    await expect(opener(page)).toBeHidden();
    await expect(closer(page)).toBeHidden();
    expect(await searchBox(page)).toEqual([284, 44, 480, 40]);
  });

  test('at 1280px Tab into the field shows no recent searches', async ({ page }) => {
    await openExample(page, 1280);
    await page.getByRole('link', { name: 'Invoices 24' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('searchbox', { name: 'Search invoices and clients' })).toBeFocused();
    await expect(page.locator('[data-page-recent]')).toBeHidden();
  });
});

test('open search stays usable in both directions across 769px', async ({ page, browserName }) => {
  await openExample(page, 768, 812);
  await opener(page).click();
  await page.setViewportSize({ width: 769, height: 812 });
  expect(await searchOpen(page)).toBe(true);
  expect(await searchBox(page)).toEqual([0, 0, 769, 812]);
  await page.getByRole('searchbox', { name: 'Search invoices and clients' }).fill('Ledger');

  await page.setViewportSize({ width: 768, height: 812 });
  expect(await searchOpen(page)).toBe(true);
  expect(await searchBox(page)).toEqual([0, 0, 768, 812]);
  await page.setViewportSize({ width: 769, height: 812 });
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
  await expect(closer(page)).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await searchOpen(page)).toBe(false);
  await expect(opener(page)).toBeHidden();
  await expect(closer(page)).toBeHidden();
  await expect(page.getByRole('searchbox', { name: 'Search invoices and clients' })).toHaveValue('Ledger');
  expect(await searchBox(page)).toEqual([76, 44, 480, 40]);

  await openExample(page, 769, 812);
  expect(await searchBox(page)).toEqual([76, 44, 480, 40]);
  await page.setViewportSize({ width: 768, height: 812 });
  await expect(opener(page)).toBeVisible();
  await expect(page.locator('header search')).toBeHidden();
});
