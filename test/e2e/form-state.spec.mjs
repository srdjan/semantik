import { test } from '@playwright/test';
import { blockRemote, expect, injectStyle, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

async function show(page, html) {
  await blockRemote(page);
  await openPage(page, pageUrl('controls'));
  await injectStyle(page, '[data-show] { display: flex }');
  await page.evaluate((markup) => { document.body.innerHTML = markup; }, html);
  return page.getByRole('status');
}

const edits = '<output data-show="changed">Edited</output><output data-show="unchanged">Saved</output>';

test('a form sees its edits but a fieldset sees only its own choices', async ({ page }) => {
  const status = await show(page, `
    <form>
      ${edits}
      <label><input type="checkbox" checked>Notify</label>
      <label><input type="checkbox">Insure</label>
      <fieldset>
        <legend>Delivery</legend>
        <label><input type="radio" name="via" checked>Email</label>
        <label><input type="radio" name="via">Post</label>
        ${edits}
      </fieldset>
      <div data-show="changed"><fieldset>
        <legend>Review</legend>
        <label><input type="checkbox">Confirm</label>
        <output data-show="unchanged">Awaiting confirmation</output>
      </fieldset></div>
      <button type="reset">Reset</button>
    </form>`);
  await expect(status).toHaveText(['Saved', 'Saved']);
  await page.getByLabel('Notify').uncheck();
  await expect(status).toHaveText(['Edited', 'Saved', 'Awaiting confirmation']);
  await page.getByLabel('Confirm').check();
  await expect(status).toHaveText(['Edited', 'Saved']);
  await page.getByLabel('Confirm').uncheck();
  await page.getByLabel('Notify').check();
  await expect(status).toHaveText(['Saved', 'Saved']);
  await page.getByLabel('Insure').check();
  await expect(status).toHaveText(['Edited', 'Saved', 'Awaiting confirmation']);
  await page.getByLabel('Insure').uncheck();
  await expect(status).toHaveText(['Saved', 'Saved']);
  await page.getByLabel('Post').check();
  await expect(status).toHaveText(['Edited', 'Edited', 'Awaiting confirmation']);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText(['Saved', 'Saved']);
});

test('a fieldset with a form attribute and its form both show edits to a child', async ({ page }) => {
  const status = await show(page, `
    <form id="a">
      ${edits}
      <fieldset form="a">
        <label><input type="checkbox">Notify</label>
        ${edits}
      </fieldset>
      <button type="reset">Reset</button>
    </form>`);
  await expect(status).toHaveText(['Saved', 'Saved']);
  await page.getByLabel('Notify').check();
  await expect(status).toHaveText(['Edited', 'Edited']);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText(['Saved', 'Saved']);
});

test('returning to an explicit or implicit option restores the saved state', async ({ page }) => {
  const status = await show(page, `
    <form>
      <label>Origin<select><option>East</option><option selected>West</option></select></label>
      <label>Destination<select><option>North</option><option>South</option></select></label>
      <label>Carrier<select>
        <optgroup label="Local"></optgroup>
        <option disabled>Rail</option><option>Truck</option><option>Ship</option>
      </select></label>
      ${edits}
    </form>`);
  await expect(status).toHaveText(['Saved']);
  await page.getByLabel('Origin').selectOption('East');
  await expect(status).toHaveText(['Edited']);
  await page.getByLabel('Origin').selectOption('West');
  await expect(status).toHaveText(['Saved']);
  await page.getByLabel('Destination').selectOption('South');
  await expect(status).toHaveText(['Edited']);
  await page.getByLabel('Destination').selectOption('North');
  await expect(status).toHaveText(['Saved']);
  await page.getByLabel('Carrier').selectOption('Ship');
  await expect(status).toHaveText(['Edited']);
  await page.getByLabel('Carrier').selectOption('Truck');
  await expect(status).toHaveText(['Saved']);
});

test('a control that belongs to another form or to no form is not an edit', async ({ page }) => {
  const status = await show(page, `
    <form>
      <fieldset class="choices"><legend>View</legend>
        <label><input type="radio" name="view" form="" checked>Table</label>
        <label><input type="radio" name="view" form="">Chart</label>
      </fieldset>
      <label>Rows<select form="page"><option selected>10</option><option>50</option></select></label>
      <label>Note<input form="page"></label>
      ${edits}
    </form>
    <form id="page"></form>`);
  await page.getByLabel('Table').press('ArrowRight');
  await expect(page.getByLabel('Chart')).toBeChecked();
  await page.getByLabel('Rows').selectOption('50');
  await page.getByLabel('Note').fill('A12');
  await page.getByLabel('Note').press('Tab');
  await expect(status).toHaveText(['Saved']);
});

test('a form that is itself a part reads its own state', async ({ page }) => {
  await show(page, `
    <form aria-label="A12" data-show="incomplete"><label>Seal<input required></label></form>
    <form aria-label="B17" data-show="incomplete"><label>Weight<input required value="5200"></label></form>`);
  await expect(page.getByRole('form')).toHaveCount(1);
  await page.getByLabel('Seal').fill('012345');
  await expect(page.getByRole('form')).toHaveCount(0);
});

test('completion follows the form owner but a server error belongs to its own section', async ({ page }) => {
  const status = await show(page, `
    <form id="load">
      <output for="seal" data-show="complete">Ready</output>
      <output for="seal" data-show="incomplete">Missing seal</output>
      ${edits}
      <fieldset><legend>Route</legend>
        <label>From<input></label>
        <label data-show="incomplete">Reason<input></label>
        <label>To<input></label>
        <output data-show="complete">Route ready</output>
      </fieldset>
    </form>
    <form>
      <label>Reference<input aria-invalid="true" value="A12"></label>
      <output data-show="invalid">Duplicate</output>
      <fieldset><legend>Weight</legend>
        <output data-show="invalid">Check weight</output>
        <output data-show="complete">Weight ready</output>
      </fieldset>
    </form>
    <label>Seal<input id="seal" form="load" required></label>`);
  await expect(status).toHaveText(['Missing seal', 'Saved', 'Route ready', 'Duplicate', 'Weight ready']);
  await expect(page.getByText('Route ready')).toHaveCSS('display', 'flex');
  expect(await page.getByText('Reason').boundingBox()).toBeNull();
  await page.getByLabel('From').press('Tab');
  await expect(page.getByLabel('To', { exact: true })).toBeFocused();
  await page.getByLabel('Seal').fill('012345');
  await page.getByLabel('Seal').press('Tab');
  await expect(status).toHaveText(['Ready', 'Saved', 'Route ready', 'Duplicate', 'Weight ready']);
});

test('a rejected submit shows an error, a correction clears it and reset discards the edit', async ({ page }) => {
  const status = await show(page, `
    <form>
      <label>Code<input required></label>
      <output data-show="invalid">Check code</output>
      <output data-show="incomplete">Missing</output>
      <output data-show="complete">Ready</output>
      ${edits}
      <button>Submit</button>
      <button type="reset">Reset</button>
    </form>`);
  await expect(status).toHaveText(['Missing', 'Saved']);
  const code = page.getByLabel('Code');
  await code.press('Enter');
  await expect(status).toHaveText(['Check code', 'Missing', 'Edited']);
  await code.fill('A12');
  await code.press('Tab');
  await expect(status).toHaveText(['Ready', 'Edited']);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText(['Missing', 'Saved']);
  await code.fill('B21');
  await code.press('Tab');
  await expect(status).toHaveText(['Ready', 'Edited']);
});
