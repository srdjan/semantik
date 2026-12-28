import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, openPage, pageOptions } from '../support/styles.mjs';

test.use(pageOptions);

test('keyboard users can review only the selected invoices and return to edit them', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, exampleUrl);
  const draft = page.getByRole('checkbox', { name: 'Select INV-0149' });
  const overdue = page.getByRole('checkbox', { name: 'Select INV-0143' });
  await draft.check();
  await overdue.check();
  await page.getByRole('link', { name: 'Review', exact: true }).press('Enter');
  await expect(page.locator('#selected-invoices')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Selected invoices', exact: true })).toBeVisible();
  const table = page.getByRole('table');
  await expect(table.getByRole('checkbox')).toHaveCount(0);
  const rows = table.getByRole('row').filter({ has: page.getByRole('cell') });
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: '$950.00' }).getByRole('link', { name: 'INV-0149', exact: true })).toHaveAttribute('href', '#inv-0149');
  await expect(rows.filter({ hasText: '$2,150.00' }).getByRole('link', { name: 'INV-0143', exact: true })).toHaveAttribute('href', '#inv-0143');
  await page.getByRole('link', { name: 'Edit selection' }).press('Enter');
  await expect(page.locator('#invoice-list')).toBeFocused();
  await expect(draft).toBeChecked();
  await expect(overdue).toBeChecked();
});

test('on a phone Back and Forward restore review and editing with the same selection', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  const draft = page.getByRole('checkbox', { name: 'Select INV-0149' });
  await draft.check();
  await page.getByRole('link', { name: 'Review', exact: true }).click();
  const edit = page.getByRole('link', { name: 'Edit selection' });
  await edit.click();
  await page.goBack();
  await expect(edit).toBeVisible();
  await expect(draft).toBeHidden();
  await expect(page.getByRole('table').getByRole('link', { name: 'INV-0149', exact: true })).toBeVisible();
  await page.goForward();
  await expect(edit).toBeHidden();
  await expect(draft).toBeChecked();
});

test('Forward restores review after changing invoice tabs on Back', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  await page.getByRole('checkbox', { name: 'Select INV-0149' }).check();
  await page.getByRole('link', { name: 'Review', exact: true }).click();
  await page.goBack();
  const overdue = page.getByRole('radio', { name: 'Overdue 3' });
  await overdue.press('Space');
  await expect(page.getByRole('table', { name: 'Overdue invoices' })).toBeVisible();
  await page.goForward();
  const edit = page.getByRole('link', { name: 'Edit selection' });
  await expect(edit).toBeVisible();
  await expect(page.getByRole('table').getByRole('link', { name: /^INV-/ })).toHaveText(['INV-0149']);
  await edit.click();
  await expect(overdue).toBeVisible();
  await expect(page.getByRole('radio', { name: 'All 24' })).toBeVisible();
});

test('a direct review link with no selection offers a way back to the invoices', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, `${exampleUrl}#selected-invoices`);
  await expect(page.getByText('No invoices selected', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Selected invoices', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Edit selection' }).click();
  await expect(page.locator('#invoice-list')).toBeFocused();
  await expect(page.getByRole('checkbox', { name: 'Select INV-0149' })).toBeVisible();
});
