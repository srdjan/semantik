import { test } from '@playwright/test';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);
test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

// Compare the painted counters with literal digits in the same place.
async function expectTotals(strip, regular, guests) {
  const painted = await strip.screenshot();
  const original = await strip.innerHTML();
  await strip.evaluate((el, [r, g]) => {
    el.innerHTML = `<output>${r}</output> / <output>${g}</output> / <output>Saved</output>`;
  }, [regular, guests]);
  expect(painted.equals(await strip.screenshot())).toBe(true);
  await strip.evaluate((el, html) => { el.innerHTML = html; }, original);
}

test('each tally counts enabled selections by name and returns to its defaults on reset', async ({ page }) => {
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    const totals = `<div style="font: 24px/32px monospace"><output style="--tally: regular"></output> / <output style="--tally: guests"></output> / <output style="--tally: guests">Saved</output></div>`;
    document.body.innerHTML = `
      <form class="tally" style="--tallies: regular guests">
        <label><input type="checkbox" style="--tally: regular guests">Member</label>
        <label><input type="radio" name="party" checked style="--tally: guests">Single</label>
        <label><input type="radio" name="party" style="--tally: guests 2">Pair</label>
        <input type="checkbox" checked disabled style="--tally: guests">
        <label style="--tally: guests"><input type="checkbox" checked>Unrelated</label>
        ${totals}
        <button type="reset">Reset</button>
      </form>
      <section class="tally" style="--tallies: regular guests">${totals}</section>`;
  });
  const totals = page.locator('form > div');
  await expectTotals(totals, '0', '1');
  await page.getByLabel('Member').check();
  await page.getByLabel('Pair').check();
  await expectTotals(totals, '1', '3');
  await expectTotals(page.locator('section > div'), '0', '0');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expectTotals(totals, '0', '1');
});

async function actions(planner, name, invoice, amount) {
  const group = planner.getByRole('group', { name, exact: true });
  const card = group.locator('..');
  await expect(card.getByText(invoice, { exact: true })).toBeVisible();
  await expect(card.getByText(amount, { exact: true })).toBeVisible();
  await expect(group.getByRole('radio', { name: 'Call', exact: true })).toBeVisible();
  await expect(group.getByRole('radio', { name: 'Write', exact: true })).toBeVisible();
  await expect(group.getByRole('radio', { name: 'Wait', exact: true })).toBeVisible();
  return group;
}

async function expectCount(output, digit) {
  const painted = await output.screenshot();
  await output.evaluate((el, text) => { el.textContent = text; }, digit);
  expect(painted.equals(await output.screenshot())).toBe(true);
  await output.evaluate((el) => { el.textContent = ''; });
}

test('a tally counts each required field while its value is valid', async ({ page }) => {
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <form class="tally" style="--tallies: done">
        <label>Name <input name="name" required style="--tally: done"></label>
        <label>Email <input type="email" name="email" required style="--tally: done"></label>
        <label>Country <select name="country" required style="--tally: done"><option value="">Choose</option><option>Chile</option></select></label>
        <label>Reason <textarea name="reason" required style="--tally: done"></textarea></label>
        <label><input type="checkbox" required style="--tally: done"> Terms</label>
        <label>Nickname, optional <input value="Jo" style="--tally: done"></label>
        <label>Account <input value="7" required disabled style="--tally: done"></label>
        <label style="--tally: done">City <select required><option>Lima</option></select> <textarea required>Centre</textarea></label>
        <p style="font: 24px/32px monospace"><output style="--tally: done"></output></p>
        <button type="reset">Reset</button>
      </form>`;
  });
  const count = page.getByRole('status');
  await expectCount(count, '0');
  await page.getByLabel('Name', { exact: true }).fill('Alex');
  await expectCount(count, '1');
  await page.getByLabel('Email').fill('alex@');
  await expectCount(count, '1');
  await page.getByLabel('Email').fill('alex@example.com');
  await expectCount(count, '2');
  await page.getByLabel('Country').selectOption('Chile');
  await expectCount(count, '3');
  await page.getByLabel('Reason').fill('A visit');
  await expectCount(count, '4');
  await page.getByLabel('Terms').check();
  await expectCount(count, '5');
  await page.getByLabel('Name', { exact: true }).fill('');
  await expectCount(count, '4');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expectCount(count, '0');
});

test('one selected booking counts as two seats and one shortlisted row', async ({ page }) => {
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <a href="#bookings">Review</a>
      <section class="shortlist" id="bookings"><div role="region" tabindex="0" aria-label="Bookings">
        <table class="tally" style="--tallies: seats">
          <thead><tr><th>Pick</th><th>Party</th></tr></thead>
          <tbody><tr><td><label><input type="checkbox" style="--tally: seats 2">Pick</label></td><td>Sam and Lee</td></tr></tbody>
          <tfoot>
            <tr><td colspan="1" rowspan="2"></td><td>Capacity</td></tr>
            <tr><td>Seats <output style="--tally: seats"></output></td></tr>
            <tr><td colspan="2">Group booking</td></tr>
          </tfoot>
        </table><output aria-hidden="true"></output>
      </div></section>
      <a href="#">Edit</a>`;
  });
  const pick = page.getByRole('checkbox', { name: 'Pick' });
  await pick.check();
  await expectCount(page.getByRole('status'), '2');
  await expectCount(page.locator('output[aria-hidden="true"]'), '1');
  await page.getByRole('link', { name: 'Review' }).click();
  const bookings = page.getByRole('region', { name: 'Bookings' });
  const input = bookings.locator('input');
  await expect(input).toBeHidden();
  await bookings.focus();
  await input.focus();
  await expect(bookings).toBeFocused();
  await expect(page.getByText('Group booking')).toBeVisible();
  await expect(page.getByText('Seats')).toBeVisible();
  const party = await page.getByText('Sam and Lee').boundingBox();
  const seats = await page.getByText('Seats').boundingBox();
  expect.soft(seats.x - party.x, 'Seats lines up with the party').toBe(0);
  await expectCount(page.getByRole('status'), '2');
  await page.getByRole('link', { name: 'Edit' }).click();
  await expect(pick).toBeChecked();
  await expectCount(page.getByRole('status'), '2');
});

test('Ledger keeps follow-ups after Escape until the user resets the plan', async ({ page }) => {
  await openPage(page, exampleUrl);
  const opener = page.getByRole('button', { name: 'Plan follow-ups' });
  const planner = page.getByRole('region', { name: 'Plan follow-ups' });
  await opener.press('Enter');
  const harbor = await actions(planner, 'Follow up with Harbor & Pine', 'INV-0144', '$1,980');
  const northfield = await actions(planner, 'Follow up with Northfield Clinic', 'INV-0143', '$2,150');
  await actions(planner, 'Follow up with Marlow Books', 'INV-0141', '$730');
  const call = harbor.getByRole('radio', { name: 'Call' });
  const write = harbor.getByRole('radio', { name: 'Write' });
  await call.press('Space');
  await expect(call).toBeChecked();
  await write.press('Space');
  const northfieldCall = northfield.getByRole('radio', { name: 'Call' });
  await northfieldCall.press('Space');
  await expect(northfieldCall).toBeChecked();
  await expect(write).toBeChecked();
  await expect(call).not.toBeChecked();
  await expectCount(planner.getByText(/^Call\b/).getByRole('status'), '1');
  await expectCount(planner.getByText(/^Write\b/).getByRole('status'), '1');
  await expectCount(planner.getByText(/^Wait\b/).getByRole('status'), '0');
  await write.press('Escape');
  await expect(planner).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await expect(write).toBeChecked();
  await planner.getByRole('button', { name: 'Reset plan' }).click();
  await expect(planner.getByRole('radio', { checked: true })).toHaveCount(0);
  await planner.getByRole('button', { name: 'Close planner' }).click();
  await expect(planner).toBeHidden();
});
