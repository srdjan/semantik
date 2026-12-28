import { test } from '@playwright/test';
import { decodePng } from '../support/png.mjs';
import { blockRemote, exampleUrl, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

async function differences(page) {
  await blockRemote(page);
  await openPage(page, pageUrl('data'));
  await page.evaluate(() => {
    document.body.innerHTML = `
      <section style="inline-size: 160px; background: white; --color-border-subtle: silver; --span: 20">
        <time datetime="2026-11-21" data-variant="delta" style="color: blue; --delta: 5">In 5 days</time>
        <table data-bars="500">
          <tbody><tr><td style="padding: 0">
            <data value="490" data-variant="delta" style="color: blue; --delta: -10">10 below target</data>
          </td></tr></tbody>
        </table>
      </section>
      <div style="inline-size: 200px; color: blue; background: white; --color-border-subtle: silver">
        <div id="gain" style="padding-inline: 20px"><data value="120" data-variant="delta" style="--delta: 120">+120</data></div>
        <div id="loss" style="padding-inline: 20px"><data value="-120" data-variant="delta" style="--delta: -120">-120</data></div>
        <div style="padding-inline: 20px">
          <data value="50" data-variant="delta" style="--delta: 50">+50</data>
          <data value="0" data-variant="delta">On target</data>
        </div>
      </div>`;
  });
}

// Sample the ink, independent of how the browser paints the neutral track.
async function ink(value) {
  const image = decodePng(await value.screenshot());
  return (x) => image.colorAt(x, image.height - 4) === 'rgb(0, 0, 255)';
}

test('dates and differences in a table share the same zero and scale', async ({ page }) => {
  await differences(page);
  const ahead = await ink(page.getByText('In 5 days'));
  const behind = await ink(page.getByText('10 below target'));
  expect([ahead(75), ahead(85), ahead(96), ahead(104)]).toEqual([false, true, true, false]);
  expect([behind(36), behind(44), behind(75), behind(85)]).toEqual([false, true, true, false]);
});

test('the default scale caps each side at 100 and leaves only the tick at zero', async ({ page }) => {
  await differences(page);
  const half = await ink(page.getByText('+50'));
  // Include the 20px margins in the image to catch ink outside the scale.
  const gain = await ink(page.locator('#gain'));
  const loss = await ink(page.locator('#loss'));
  const zero = await ink(page.getByText('On target'));
  expect([half(75), half(116), half(124)]).toEqual([false, true, false]);
  expect([gain(95), gain(105), gain(176), gain(188)]).toEqual([false, true, true, false]);
  expect([loss(12), loss(24), loss(95), loss(105)]).toEqual([false, true, true, false]);
  expect([zero(75), zero(80), zero(85)]).toEqual([false, true, false]);
});

test('in RTL positive values grow left and negative values grow right', async ({ page }) => {
  await differences(page);
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  const ahead = await ink(page.getByText('In 5 days'));
  const behind = await ink(page.getByText('10 below target'));
  expect([ahead(56), ahead(64), ahead(85)]).toEqual([false, true, false]);
  expect([behind(75), behind(116), behind(124)]).toEqual([false, true, false]);
});

test('loading hides the signed scale without moving the value below it', async ({ page }) => {
  await differences(page);
  const date = page.getByText('In 5 days');
  const next = page.getByText('10 below target');
  const before = await next.boundingBox();
  expect((await ink(date))(90)).toBe(true);
  await page.locator('section').evaluate((region) => {
    region.inert = true;
    region.setAttribute('aria-busy', 'true');
    region.style.setProperty('--skeleton-color', 'white');
  });
  const image = decodePng(await date.screenshot());
  expect(image.colorAt(80, image.height - 4)).toBe('rgb(255, 255, 255)');
  expect(image.colorAt(90, image.height - 4)).toBe('rgb(255, 255, 255)');
  expect((await next.boundingBox()).y - before.y).toBe(0);
});

test('phone date scales line up in All and when reviewing selected invoices', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  const table = page.getByRole('table');
  const offset = async () => {
    const sent = await table.locator('time', { hasText: 'in 10 days' }).boundingBox();
    const opened = await table.locator('time', { hasText: 'in 8 days' }).boundingBox();
    return [sent.x - opened.x, sent.width - opened.width];
  };
  const all = await offset();
  await page.getByRole('checkbox', { name: 'Select INV-0147' }).check();
  await page.getByRole('checkbox', { name: 'Select INV-0146' }).check();
  await page.getByRole('link', { name: 'Review', exact: true }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Selected invoices' })).toBeVisible();
  expect([all, await offset()]).toEqual([[0, 0], [0, 0]]);
});

test('the invoice list shows time remaining and matches the late invoice reader', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openPage(page, exampleUrl);
  const upcoming = page.getByRole('row').filter({ has: page.getByRole('link', { name: 'INV-0147' }) });
  await expect(upcoming.getByText('in 10 days', { exact: true })).toBeVisible();
  await page.getByRole('radio', { name: 'All 24' }).press('ArrowRight');
  const late = page.getByRole('row').filter({ has: page.getByRole('link', { name: 'INV-0141' }) });
  await expect(late.getByText('18 days late', { exact: true })).toBeVisible();
  await late.getByRole('link', { name: 'INV-0141' }).press('Enter');
  const invoice = page.getByRole('article', { name: 'INV-0141' });
  await expect(invoice.getByText('Oct 29, 2026')).toBeVisible();
  await expect(invoice.getByText('Overdue · 18 days late')).toBeVisible();
});
