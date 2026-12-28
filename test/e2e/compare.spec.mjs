import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);
test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

const control = '<label class="compare"><input type="checkbox" role="switch">Compare</label>';
const compare = (page) => page.getByRole('switch', { name: 'Compare', exact: true });

test('Compare aligns fields, keeps the headings in view in RTL and prints ordinary rows', async ({ page, browserName }) => {
  await openPage(page, pageUrl('data'));
  await page.evaluate((label) => {
    document.body.innerHTML = `
      <main dir="rtl" style="width: 220px">
        ${label}
        <div role="region" aria-label="Plans" tabindex="0">
          <table>
            <thead><tr><th>Plan</th><th>Support</th><th>Fee</th></tr></thead>
            <tbody>
              <tr><td><a href="#basic">Basic</a></td><td>Email<br>and phone</td><td>$10</td></tr>
              <tr><td><a href="#standard">Standard</a></td><td>Chat</td><td>$20</td></tr>
              <tr><td>Premium</td><td>On site</td><td>$30</td></tr>
            </tbody>
          </table>
        </div>
        <div role="region" aria-label="Other" tabindex="0">
          <table><thead><tr><th>Day</th><th>Time</th></tr></thead><tbody><tr><td>Mon</td><td>Noon</td></tr></tbody></table>
        </div>
      </main>`;
  }, control);
  await compare(page).press('Space');
  const plans = page.getByRole('region', { name: 'Plans' });
  const basic = plans.getByRole('link', { name: 'Basic', exact: true });
  const standard = plans.getByRole('link', { name: 'Standard', exact: true });
  await expect(basic).toHaveAttribute('href', '#basic');
  await expect(plans.getByRole('columnheader')).toHaveText(['Plan', 'Support', 'Fee']);
  const fee = plans.getByText('Fee');
  const heading = await fee.boundingBox();
  const first = await plans.getByText('$10').boundingBox();
  const second = await plans.getByText('$20').boundingBox();
  expect(second.x < first.x && first.x < heading.x && second.y === first.y && first.y === heading.y).toBe(true);
  const other = page.getByRole('region', { name: 'Other', exact: true });
  const day = await other.getByRole('cell', { name: 'Mon', exact: true }).boundingBox();
  const time = await other.getByRole('cell', { name: 'Noon', exact: true }).boundingBox();
  expect(day.y === time.y).toBe(true);
  await basic.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(standard).toBeFocused();
  const focused = await standard.boundingBox();
  const region = await plans.boundingBox();
  expect(focused.x > region.x && focused.x + focused.width < heading.x).toBe(true);
  await plans.evaluate((region) => region.scrollLeft = -region.scrollWidth);
  expect(await plans.evaluate((region) => region.scrollLeft)).toBeLessThan(0);
  expect((await fee.boundingBox()).x === heading.x).toBe(true);
  await expect(plans.getByText('$30')).toBeInViewport({ ratio: 1 });
  await page.emulateMedia({ media: 'print' });
  expect((await plans.getByText('$10').boundingBox()).y < (await plans.getByText('$20').boundingBox()).y).toBe(true);
});

test('Compare shows folded and hidden fields until switched off in a narrow region', async ({ page }) => {
  await openPage(page, pageUrl('data'));
  const orders = page.getByRole('region', { name: 'Orders', exact: true });
  await orders.evaluate((region, label) => {
    region.style.width = '300px';
    region.insertAdjacentHTML('beforebegin', label);
    region.querySelector('td').setAttribute('data-hide', 'stacked');
  }, control);
  await compare(page).press('Space');
  await expect(orders.getByText('HT-104820', { exact: true })).toBeVisible();
  await expect(orders.getByText('Elena Marchetti')).toBeVisible();
  await expect(orders.locator('summary')).toBeHidden();
  await compare(page).press('Space');
  await expect(orders.getByText('Elena Marchetti')).toBeHidden();
  await expect(orders.locator('summary')).toBeVisible();
});

test('on a phone Compare works before selection and keeps both reviewed invoices in view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  await expect(compare(page)).toBeVisible();
  await compare(page).press('Space');
  const review = page.getByRole('link', { name: 'Review', exact: true });
  await expect(review).toBeHidden();
  const draft = page.getByRole('checkbox', { name: 'Select INV-0149' });
  const overdue = page.getByRole('checkbox', { name: 'Select INV-0143' });
  await expect(draft).not.toBeChecked();
  const all = page.getByRole('table', { name: 'All invoices' });
  const first = await all.getByRole('link', { name: 'INV-0149', exact: true }).boundingBox();
  const next = await all.getByRole('link', { name: 'INV-0148', exact: true }).boundingBox();
  expect(first.x !== next.x && first.y === next.y).toBe(true);
  await draft.check();
  await overdue.check();
  await review.press('Enter');
  const selected = page.getByRole('table', { name: 'Selected invoices' });
  await expect(selected.getByRole('link', { name: /^INV-/ })).toHaveCount(2);
  const draftLink = selected.getByRole('link', { name: 'INV-0149', exact: true });
  const overdueLink = selected.getByRole('link', { name: 'INV-0143', exact: true });
  await expect(draftLink).toBeInViewport({ ratio: 1 });
  await expect(overdueLink).toBeInViewport({ ratio: 1 });
  const a = await draftLink.boundingBox();
  const b = await overdueLink.boundingBox();
  expect(a.y === b.y && (a.x + a.width <= b.x || b.x + b.width <= a.x)).toBe(true);
  await page.getByRole('link', { name: 'Edit selection' }).click();
  await expect(compare(page)).toBeChecked();
  await compare(page).press('Space');
  await expect(draft).toBeChecked();
  await expect(overdue).toBeChecked();
});
