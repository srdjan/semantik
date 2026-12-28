import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test('on a phone a link to a heading keeps its article open', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, pageUrl('layout'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <div class="reader">
        <nav id="list" tabindex="-1"><a href="#invoice">Read invoice</a></nav>
        <article id="invoice" tabindex="-1">
          <a href="#amount">Jump to amount</a>
          <section><h2 id="amount" tabindex="-1">Amount</h2></section>
          <a href="#draft">Read draft</a>
        </article>
        <article id="other" tabindex="-1">Other invoice</article>
        <article id="draft" tabindex="-1" hidden>Draft invoice</article>
      </div>`;
  });
  await page.getByRole('link', { name: 'Read invoice' }).click();
  await page.getByRole('link', { name: 'Jump to amount' }).click();
  await expect(page.getByRole('heading', { name: 'Amount' })).toBeFocused();
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.getByRole('article')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read draft' }).click();
  await expect(page.getByRole('navigation')).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('keyboard users can read an invoice beside the list and return with their selection', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPage(page, exampleUrl);
  const selected = page.getByRole('checkbox', { name: 'Select INV-0149' });
  await selected.check();
  await page.getByRole('link', { name: 'INV-0149', exact: true }).press('Enter');
  const invoice = page.getByRole('article', { name: 'INV-0149' });
  await expect(invoice).toBeFocused();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(invoice.getByText('Okafor Legal', { exact: true })).toBeVisible();
  await expect(invoice.getByText('$950.00', { exact: true })).toBeVisible();
  const list = await page.getByRole('region', { name: 'All invoices' }).boundingBox();
  const detail = await invoice.boundingBox();
  expect(list.x + list.width <= detail.x && list.y < detail.y + detail.height && detail.y < list.y + list.height).toBe(true);
  await invoice.getByRole('link', { name: 'Back to invoices' }).press('Enter');
  await expect(invoice).toBeHidden();
  await expect(page.locator('#invoice-list')).toBeFocused();
  await expect(selected).toBeChecked();
});

test('on a phone Back restores the active invoice tab after reading an invoice', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  const overdue = page.getByRole('radio', { name: 'Overdue 3' });
  await page.getByRole('radio', { name: 'All 24' }).press('ArrowRight');
  await expect(overdue).toBeChecked();
  const link = page.getByRole('link', { name: 'INV-0144', exact: true });
  await link.click();
  const invoice = page.getByRole('article', { name: 'INV-0144' });
  await expect(invoice).toBeInViewport();
  await expect(page.getByRole('radiogroup', { name: 'Invoices' })).toBeHidden();
  await expect(link).toBeHidden();
  await page.goBack();
  await expect(invoice).toBeHidden();
  await expect(overdue).toBeChecked();
  await expect(link).toBeVisible();
});
