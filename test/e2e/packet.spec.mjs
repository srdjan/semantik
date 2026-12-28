import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);
test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

async function previewPasses(page) {
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <a href="#passes">Preview passes</a>
      <section class="shortlist" id="passes">
        <table data-variant="packet">
          <thead><tr><th>Include</th><th>Guest</th><th>Workshop</th></tr></thead>
          <tbody>
            <tr><td><input type="checkbox" aria-label="Include Ada"></td><td>Ada</td><td data-label="Workshop">Pottery</td></tr>
            <tr><td><input type="checkbox" aria-label="Include Ben"></td><td>Ben</td><td data-label="Workshop">Weaving</td></tr>
            <tr><td><input type="checkbox" aria-label="Include Lin"></td><td>Lin</td><td data-label="Workshop">Painting</td></tr>
          </tbody>
        </table>
      </section>
      <p>Workshop rules</p>`;
  });
  await page.getByLabel('Include Ada').check();
  await page.getByLabel('Include Lin').check();
  await page.getByRole('link', { name: 'Preview passes' }).click();
}

test('phone preview restores stacked fields on the pass and on paper', async ({ page }) => {
  await page.setViewportSize({ width: 350, height: 812 });
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <a href="#passes">Preview passes</a>
      <section class="shortlist" id="passes"><div role="region" tabindex="0" aria-label="Passes">
        <table role="table" data-stack data-variant="packet">
          <thead><tr><th>Include</th><th>Guest</th><th>Options</th><th data-hide="stacked">Workshop</th></tr></thead>
          <tbody><tr><td><input type="checkbox" checked aria-label="Include Ada"></td><td>Ada</td>
            <td data-label="Options"><div class="cluster">
              <button style="min-inline-size:180px">View schedule</button>
              <button style="min-inline-size:180px">More</button>
            </div></td>
            <td data-hide="stacked" data-label="Workshop">Pottery</td></tr></tbody>
        </table>
      </div></section>`;
  });
  const workshop = page.getByText('Pottery');
  await expect(workshop).toBeHidden();
  await page.getByRole('link', { name: 'Preview passes' }).click();
  await expect(workshop).toBeVisible();
  expect(await page.locator('tbody tr').evaluate((row) => row.scrollWidth - row.clientWidth)).toBe(0);
  await page.emulateMedia({ media: 'print' });
  await expect(workshop).toBeVisible();
});

test('selected workshop passes sit side by side and stack for print', async ({ page }) => {
  await previewPasses(page);
  await expect(page.getByText('Ben')).toBeHidden();
  const ada = page.getByText('Ada', { exact: true });
  const lin = page.getByText('Lin', { exact: true });
  const first = await ada.boundingBox();
  const last = await lin.boundingBox();
  const workshop = await page.getByText('Pottery').boundingBox();
  expect(first.x < last.x && first.y === last.y).toBe(true);
  expect(first.x === workshop.x && first.y < workshop.y).toBe(true);

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText('Weaving')).toBeHidden();
  expect((await lin.boundingBox()).y > (await page.getByText('Pottery').boundingBox()).y).toBe(true);
});

test('the preview link, two selected passes and workshop rules print on four pages', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium prints a PDF');
  await previewPasses(page);
  await expect(page.pdf({ pageRanges: '4' })).resolves.toBeInstanceOf(Buffer);
  await expect(page.pdf({ pageRanges: '5' })).rejects.toThrow(/Page range exceeds page count/);
});

test('on a phone Ledger keeps each edited letter with its selected invoice through print and return', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  await page.getByRole('radio', { name: 'Overdue 3' }).press('Space');
  const first = page.getByRole('checkbox', { name: 'Include INV-0144' });
  const last = page.getByRole('checkbox', { name: 'Include INV-0141' });
  const preview = page.getByRole('link', { name: 'Preview letters' });
  await first.check();
  await last.check();
  await preview.press('Enter');
  const letters = page.locator('#letters');
  await expect(letters).toBeFocused();
  await expect(letters.getByText('$1,980.00', { exact: true })).toBeVisible();
  await expect(letters.getByText('$730.00', { exact: true })).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/Northfield Clinic|INV-0143/, { useInnerText: true });
  const reminder = letters.getByRole('row').filter({ has: page.getByRole('link', { name: 'INV-0144', exact: true }) })
    .getByRole('textbox', { name: 'Message for INV-0144', exact: true });
  const message = letters.getByRole('row').filter({ has: page.getByRole('link', { name: 'INV-0141', exact: true }) })
    .getByRole('textbox', { name: 'Message for INV-0141', exact: true });
  await reminder.fill('Please pay by Friday.');
  await message.fill('Please confirm.\nThank you.');
  await expect(reminder).toHaveText('Please pay by Friday.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);

  const edit = page.getByRole('link', { name: 'Edit selection' });
  await page.emulateMedia({ media: 'print' });
  await expect(edit).toBeHidden();
  await expect(page.getByRole('radio')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/Northfield Clinic|INV-0143/, { useInnerText: true });
  await expect(letters.getByText('$1,980.00', { exact: true })).toBeVisible();
  expect(await message.innerText()).toBe('Please confirm.\nThank you.');

  await page.emulateMedia({ media: 'screen' });
  await edit.press('Enter');
  await expect(first).toBeChecked();
  await expect(last).toBeChecked();
  await preview.press('Enter');
  await expect(reminder).toHaveText('Please pay by Friday.');
  expect(await message.innerText()).toBe('Please confirm.\nThank you.');
});
