import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

async function appointments(page) {
  await blockRemote(page);
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <ol role="list" data-variant="week" style="inline-size: 580px">
        <li><time datetime="2026-11-23">Mon 23</time></li>
        <li><time datetime="2026-11-24">Tue 24</time>
          <a href="#exam">Exam</a>
          <a href="#scan">Scan</a>
        </li>
        <li><time datetime="2026-11-25">Wed 25</time></li>
        <li><time datetime="2026-11-26">Thu 26</time><a href="#visit">Visit</a></li>
        <li><time datetime="2026-11-27">Fri 27</time></li>
        <li><time datetime="2026-11-28">Sat 28</time></li>
        <li><time datetime="2026-11-29">Sun 29</time></li>
      </ol>`;
  });
  return page.getByRole('list');
}

test('the same week expands occupied days and drops quiet dates in a narrow column', async ({ page }) => {
  const week = await appointments(page);
  const days = week.getByRole('listitem');
  await expect(days).toHaveCount(7);
  const monday = await days.first().boundingBox();
  const tuesday = await days.nth(1).boundingBox();
  expect(tuesday.x > monday.x && tuesday.width > monday.width).toBe(true);

  await week.evaluate((list) => { list.style.inlineSize = '280px'; });
  await expect(days).toHaveCount(2);
  await expect(days.first().getByText('Tue 24')).toBeVisible();
  await expect(days.first().getByRole('link')).toHaveText(['Exam', 'Scan']);
  await expect(days.last().getByText('Thu 26')).toBeVisible();
  await expect(days.last().getByRole('link')).toHaveText('Visit');
});

test('a week in a cluster keeps appointment names readable without an assigned width', async ({ page }) => {
  const week = await appointments(page);
  await week.evaluate((list) => {
    list.style.removeProperty('inline-size');
    list.parentElement.className = 'cluster';
  });
  await expect(week).toBeVisible();
  expect(await week.evaluate((list) => list.scrollWidth - list.clientWidth)).toBe(0);
  expect(await week.getByRole('link', { name: 'Exam' }).evaluate((link) => {
    const name = document.createRange();
    name.selectNodeContents(link);
    return name.getClientRects().length;
  })).toBe(1);
});

test('a right-to-left agenda keeps the date to the right of long appointment references', async ({ page }) => {
  const week = await appointments(page);
  await week.evaluate((list) => {
    list.dir = 'rtl';
    list.style.inlineSize = '240px';
  });
  const visit = week.getByRole('link', { name: 'Visit' });
  await visit.evaluate((link) => { link.textContent = 'OutpatientAppointmentReference202611260001'; });
  const date = await week.getByText('Thu 26').boundingBox();
  const reference = await week.getByRole('link', { name: 'OutpatientAppointmentReference202611260001' }).boundingBox();
  expect(reference.x + reference.width <= date.x).toBe(true);
  expect(await week.evaluate((list) => list.scrollWidth - list.clientWidth)).toBe(0);
});

test('a payment date opens the matching invoice by keyboard on a phone', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  const week = page.getByRole('list', { name: 'Payment due dates' });
  await expect(week).toBeVisible();
  await week.getByRole('link', { name: 'Brightline Studio $2,340' }).press('Enter');
  const invoice = page.getByRole('article', { name: 'INV-0146' });
  await expect(invoice).toBeInViewport();
  await expect(invoice.getByText('Nov 24, 2026')).toBeVisible();
  await invoice.getByRole('link', { name: 'Back to invoices' }).press('Enter');
  await expect(invoice).toBeHidden();
  await expect(page.getByRole('radiogroup', { name: 'Invoices' })).toBeVisible();
  await expect(week).toBeVisible();
});
