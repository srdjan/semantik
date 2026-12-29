// .revisions shows a document with <ins> and <del> as changes, as the new version or as the
// old version. In each view the visible text, the copied text and the accessibility tree
// hold exactly that version. Every evaluate is synchronous, because a promise evaluate never
// settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { composite, contrastRatio, parseColor } from '../support/contrast.mjs';
import { applyThemeFile, blockRemote, dist, injectStyle, openPage, pageOptions, pageUrl, themes } from '../support/styles.mjs';

test.use(pageOptions);

const doc = `
  <article class="revisions" id="doc">
    <fieldset class="choices">
      <legend>View</legend>
      <label><input type="radio" name="view" value="changes" checked>Changes</label>
      <label><input type="radio" name="view" value="revised">Draft 3</label>
      <label><input type="radio" name="view" value="original">Draft 2</label>
    </fieldset>
    <div id="text">
      <p>Pay in <del>30</del> <ins>45</ins> days.</p>
      <ins><p>Stop after 60 days.</p></ins>
      <del><p>No liability after the cut-off date.</p></del>
      <ul>
        <li>Travel at cost.</li>
        <li><del>Licences at cost plus 10%.</del></li>
        <li><ins>Training at cost.</ins></li>
      </ul>
      <div role="region" aria-label="Fees" tabindex="0">
        <table role="table" data-stack data-variant="striped" aria-label="Fees">
          <thead role="rowgroup">
            <tr role="row"><th role="columnheader">Service</th><th role="columnheader">Fee</th></tr>
          </thead>
          <tbody role="rowgroup">
            <tr role="row"><td role="cell">Bookkeeping</td><td role="cell" data-label="Fee"><del>$900</del> <ins>$950</ins></td></tr>
            <tr role="row"><td role="cell"><del>Quarterly report</del></td><td role="cell" data-label="Fee">$300</td></tr>
            <tr role="row"><td role="cell"><ins>Monthly report</ins></td><td role="cell" data-label="Fee">$150</td></tr>
            <tr role="row"><td role="cell">Payroll</td><td role="cell" data-label="Fee">$400</td></tr>
            <tr role="row"><td role="cell">Year-end accounts</td><td role="cell" data-label="Fee">$2,000</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </article>`;

// The parts that only one version has.
const oldOnly = ['30', 'No liability after the cut-off date.', 'Licences at cost plus 10%.', '$900', 'Quarterly report', '$300'];
const newOnly = ['45', 'Stop after 60 days.', 'Training at cost.', '$950', 'Monthly report', '$150'];
const views = {
  changes: { has: [...oldOnly, ...newOnly], lacks: [], rows: 5, items: 3 },
  revised: { has: newOnly, lacks: oldOnly, rows: 4, items: 2 },
  original: { has: oldOnly, lacks: newOnly, rows: 4, items: 2 },
};

const open = async (page, width = 1280) => {
  await blockRemote(page);
  await page.setViewportSize({ width, height: 900 });
  await openPage(page, pageUrl('foundations'));
  await page.evaluate((html) => document.querySelector('main').insertAdjacentHTML('afterbegin', html), doc);
};

// The arrow keys of the radio row select the view.
const select = async (page, view) => {
  await page.locator('#doc input:checked').focus();
  for (let i = 0; i < 3 && await page.locator('#doc input:checked').inputValue() !== view; i += 1) {
    await page.keyboard.press('ArrowRight');
  }
  await expect(page.locator(`#doc input[value="${view}"]`)).toBeChecked();
};

// The words of a text, so that tabs and line ends of a table do not count.
const words = (text) => ` ${text.replace(/\s+/g, ' ')} `;

for (const width of [1280, 375]) {
  for (const [view, { has, lacks, rows, items }] of Object.entries(views)) {
    test(`at ${width}px the ${view} view holds exactly its version`, async ({ page }) => {
      await open(page, width);
      await select(page, view);
      const text = page.locator('#text');
      // innerText is the text that a copy gives.
      const copied = words(await text.innerText());
      const tree = await text.ariaSnapshot();
      for (const part of has) {
        await expect(text.getByText(part, { exact: true })).toBeVisible();
        expect(copied).toContain(` ${part} `.replace(' days. ', ' '));
        expect(tree).toContain(part);
      }
      for (const part of lacks) {
        await expect(text.getByText(part, { exact: true })).toBeHidden();
        expect(copied).not.toContain(part);
        expect(tree).not.toContain(part);
      }
      // A removed or an added row or item leaves no empty row and no marker.
      await expect(text.locator('tbody tr').filter({ visible: true })).toHaveCount(rows);
      await expect(text.locator('li').filter({ visible: true })).toHaveCount(items);
    });
  }
}

test('the marks do not depend on colour, and a version shows no mark', async ({ page }) => {
  await open(page);
  const ins = page.locator('#text p > ins');
  const del = page.locator('#text p > del');
  const line = (locator) => locator.evaluate((el) => getComputedStyle(el).textDecorationLine);
  const removedRow = page.locator('#text tbody tr').nth(1);
  const addedRow = page.locator('#text tbody tr').nth(2);
  expect(await line(ins)).toBe('underline');
  expect(await line(del)).toBe('line-through');
  // The line of a removed or an added row goes through each of its cells.
  expect(await line(removedRow)).toBe('line-through');
  expect(await line(addedRow)).toBe('underline');
  expect(await page.locator('#text').ariaSnapshot()).toContain('- deletion: "30"\n  - insertion: "45"');
  await select(page, 'revised');
  expect(await line(ins)).toBe('none');
  expect(await line(addedRow)).toBe('none');
  await select(page, 'original');
  expect(await line(del)).toBe('none');
});

test('the stripes alternate on the rows that each view shows', async ({ page }) => {
  await open(page);
  for (const view of Object.keys(views)) {
    await select(page, view);
    const fills = await page.locator('#text tbody tr').filter({ visible: true })
      .evaluateAll((list) => list.map((row) => getComputedStyle(row).backgroundColor));
    const [odd, even] = fills;
    expect(odd, view).not.toBe(even);
    expect(fills, view).toEqual(fills.map((_, i) => (i % 2 ? even : odd)));
  }
});

test('a document in another document keeps its own view', async ({ page }) => {
  await open(page);
  const pick = (id, view) => page.locator(`#${id} > fieldset label:has([value="${view}"])`).click();
  // What a reader sees: the text, the marks and the stripes.
  const look = () => page.locator('#inner-text').evaluate((el) => ({
    text: el.innerText,
    marks: [...el.querySelectorAll('ins, del, tr')].map((part) => getComputedStyle(part).textDecorationLine),
    fills: [...el.querySelectorAll('tbody tr')].map((row) => getComputedStyle(row).backgroundColor),
  }));
  const inner = doc.replace('id="doc"', 'id="inner"').replace('id="text"', 'id="inner-text"').replaceAll('name="view"', 'name="inner-view"');
  await page.locator('#doc').evaluate((el, html) => el.insertAdjacentHTML('afterend', html), inner);
  const beside = {};
  for (const view of Object.keys(views)) {
    await pick('inner', view);
    beside[view] = await look();
  }
  await page.locator('#text').evaluate((el) => el.append(document.querySelector('#inner')));
  for (const outer of Object.keys(views)) {
    await pick('doc', outer);
    for (const view of Object.keys(views)) {
      await pick('inner', view);
      expect(await look(), `${view} in ${outer}`).toEqual(beside[view]);
    }
  }
});

test('page CSS without a layer lays out a change, but does not show the other version', async ({ page }) => {
  await open(page);
  await injectStyle(page, '#text del, #text tr, #text li { display: block; }');
  await expect(page.locator('#text p > del')).toHaveCSS('display', 'block');
  await select(page, 'revised');
  for (const part of oldOnly) await expect(page.locator('#text').getByText(part, { exact: true })).toBeHidden();
  await select(page, 'original');
  await injectStyle(page, '#text ins { display: block; }');
  for (const part of newOnly) await expect(page.locator('#text').getByText(part, { exact: true })).toBeHidden();
});

test('in print the radios hide and the chosen view stays', async ({ page }) => {
  await open(page);
  await select(page, 'original');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#doc > fieldset')).toBeHidden();
  await expect(page.locator('#text').getByText('30', { exact: true })).toBeVisible();
  await expect(page.locator('#text').getByText('45', { exact: true })).toBeHidden();
});

test('a change with hidden or data-hide stays hidden in each view', async ({ page }) => {
  await open(page, 500);
  await page.locator('#text').evaluate((el) => {
    el.innerHTML = '<p>Pay <del data-hide="xs">30</del> <ins data-hide="xs">45</ins> <del hidden>60</del> <ins hidden>90</ins> days.</p>';
  });
  for (const view of Object.keys(views)) {
    await select(page, view);
    expect(words(await page.locator('#text').innerText()), view).toBe(' Pay days. ');
  }
});

test('a link in a change shows the line of the change, and its own underline in a version', async ({ page }) => {
  await open(page);
  await page.locator('#text').evaluate((el) => { el.innerHTML = '<p>See <ins><a href="#text">the new terms</a></ins>.</p>'; });
  const line = () => page.locator('#text a').evaluate((el) => getComputedStyle(el).textDecorationLine);
  expect(await line()).toBe('none');
  await select(page, 'revised');
  expect(await line()).toBe('underline');
});

for (const [theme, file] of Object.entries(themes)) {
  test(`${theme}: muted text and links on a change have a contrast of 4.5:1 or more`, async ({ page }) => {
    await open(page);
    if (file) await applyThemeFile(page, dist, file);
    await page.locator('#text').evaluate((el) => {
      const inside = '<small>note</small> <a href="#text">link</a>';
      const change = `<p><ins>${inside}</ins> <del>${inside}</del></p>`;
      el.innerHTML = `${change}<div class="card">${change}</div>`;
    });
    const colours = await page.locator('#text :is(small, a)').evaluateAll((list) => list.map((el) => {
      const fills = [];
      for (let up = el; up; up = up.parentElement) fills.unshift(getComputedStyle(up).backgroundColor);
      return { text: getComputedStyle(el).color, fills };
    }));
    expect(colours).toHaveLength(8);
    for (const { text, fills } of colours) {
      const { r, g, b } = fills.map(parseColor).reduce((below, fill) => composite(fill, below), { r: 255, g: 255, b: 255, a: 1 });
      expect(contrastRatio(text, `rgb(${r}, ${g}, ${b})`)).toBeGreaterThanOrEqual(4.5);
    }
  });
}
