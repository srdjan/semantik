// A form in steps: ol.steps items that hold <details> with a shared name.
// Every evaluate is synchronous, because a promise evaluate never settles in
// Firefox with JavaScript off.
import { test } from '@playwright/test';
import { decodePng } from '../support/png.mjs';
import { applyThemeFile, blockRemote, dist, expect, injectStyle, openPage, pageOptions, pageUrl, themes } from '../support/styles.mjs';

test.use(pageOptions);

const formHtml = `
  <form class="stack" action="http://steps-test.invalid/send">
    <ol class="steps" role="list" aria-label="Invoice steps">
      <li>
        <details name="invoice-step" open>
          <summary>Client <span data-show="invalid" data-tone="danger">Check client</span></summary>
          <div class="stack">
            <div>
              <label for="step-client">Client</label>
              <input id="step-client" name="client" required>
            </div>
            <div><a href="#step-work" data-variant="secondary">Next: Scope</a></div>
          </div>
        </details>
      </li>
      <li>
        <details name="invoice-step">
          <summary>Scope <span data-show="invalid" data-tone="danger">Check scope</span></summary>
          <div class="stack">
            <div>
              <label for="step-work">Work</label>
              <input id="step-work" name="work" value="Audit" required>
            </div>
            <div><a href="#step-po" data-variant="secondary">Next: Confirm</a></div>
          </div>
        </details>
      </li>
      <li>
        <details name="invoice-step">
          <summary>Confirm <span data-show="invalid" data-tone="danger">Check confirm</span></summary>
          <div class="stack">
            <div>
              <label for="step-po">Order number</label>
              <input id="step-po" name="po">
            </div>
          </div>
        </details>
      </li>
    </ol>
    <div role="alert">
      <div class="callout" data-tone="danger" data-show="invalid">
        <p>Correct the marked steps: <a href="#step-client">Client</a>, <a href="#step-work">Scope</a>.</p>
      </div>
    </div>
    <button type="submit" data-variant="primary">Send invoice</button>
  </form>`;

async function mount(page, html = formHtml) {
  await blockRemote(page);
  await openPage(page, pageUrl('controls'));
  await page.evaluate((markup) => {
    document.body.innerHTML = `<main class="center">${markup}</main>`;
  }, html);
}

// Samples the 20px marker at the start of each step item without relying on colour:
// (4, 10) sits inside a filled disc and in the ring gap of open/incomplete;
// (10, 8) sits inside the exclamation stem cut-out of invalid and in the solid fill of complete;
// (10, 12) sits in the centre dot of open and in the empty middle of incomplete.
async function stepMarkers(page) {
  const items = page.getByRole('list', { name: 'Invoice steps' }).getByRole('listitem');
  const shapes = [];
  for (const item of await items.all()) {
    const png = decodePng(await item.screenshot());
    const empty = png.colorAt(25, 12);
    const drawn = (x, y) => png.colorAt(x, y) !== empty;
    if (!drawn(10, 3)) shapes.push('none');
    else if (drawn(4, 10)) shapes.push(drawn(10, 8) ? 'complete' : 'invalid');
    else shapes.push(drawn(10, 12) ? 'open' : 'incomplete');
  }
  return shapes;
}

test('with the keyboard only, a person steps through the form, fixes a closed error and sends all fields', async ({ page, browserName }) => {
  const requests = [];
  await mount(page);
  await page.route('http://steps-test.invalid/**', (route) => {
    requests.push([...new URL(route.request().url()).searchParams]);
    return route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><title>ok</title><p>ok</p>',
    });
  });
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  const shiftTab = browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab';
  const callout = page.locator('.callout[data-show="invalid"]');

  await expect(callout).toBeHidden();
  await expect(page.getByText('Check client')).toBeHidden();
  await expect(page.getByText('Check scope')).toBeHidden();

  // Leave Client empty in step 1 and move to step 2, then step 3, by keyboard.
  await page.getByLabel('Client').focus();
  await page.keyboard.press(tab);
  await expect(page.getByRole('link', { name: 'Next: Scope' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Work')).toBeFocused();
  await expect(page.getByLabel('Client')).toBeHidden();

  await page.keyboard.press(tab);
  await expect(page.getByRole('link', { name: 'Next: Confirm' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Order number')).toBeFocused();
  await expect(page.getByLabel('Work')).toBeHidden();

  // WebKit focuses a text input targeted by a fragment link without placing an
  // editing caret until focus enters the field by Tab.
  if (browserName === 'webkit') {
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
  }
  await page.keyboard.type('PO-19');
  await page.keyboard.press(tab);
  await expect(page.getByRole('button', { name: 'Send invoice' })).toBeFocused();
  await page.keyboard.press('Enter');

  // Only step 1 is invalid. Its summary and the callout report it; steps 2 and 3 do not.
  expect(requests).toEqual([]);
  await expect(page.getByText('Check client')).toBeVisible();
  await expect(page.getByText('Check scope')).toBeHidden();
  await expect(page.getByText('Check confirm')).toBeHidden();
  await expect(page.getByRole('alert')).toHaveText('Correct the marked steps: Client, Scope.');
  expect(await page.getByRole('list', { name: 'Invoice steps' }).ariaSnapshot()).toContain('Client Check client');

  // Move back to the Client link in the callout, open step 1, fix it, tab to Send invoice and submit.
  await page.keyboard.press(shiftTab);
  await page.keyboard.press(shiftTab);
  await expect(callout.getByRole('link', { name: 'Client' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Client')).toBeFocused();
  await expect(page.getByLabel('Order number')).toBeHidden();

  if (browserName === 'webkit') {
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
  }
  await page.keyboard.type('Okafor Legal');
  const submit = page.getByRole('button', { name: 'Send invoice' });
  for (let i = 0; i < 6 && !(await submit.evaluate((el) => el === document.activeElement)); i += 1) {
    await page.keyboard.press(tab);
  }
  await expect(submit).toBeFocused();
  await Promise.all([
    page.waitForURL('http://steps-test.invalid/**'),
    page.keyboard.press('Enter'),
  ]);
  expect(requests).toEqual([[
    ['client', 'Okafor Legal'],
    ['work', 'Audit'],
    ['po', 'PO-19'],
  ]]);
});

test('a static current step preserves the open dot and completed check on later steps', async ({ page }) => {
  await mount(page, `
    <ol class="steps" role="list" aria-label="Invoice steps">
      <li aria-current="step">Client</li>
      <li><details name="invoice-step" open><summary>Scope</summary></details></li>
      <li><details name="invoice-step"><summary>Confirm</summary></details></li>
    </ol>`);
  expect(await stepMarkers(page)).toEqual(['open', 'open', 'complete']);
});

for (const forcedColors of ['none', 'active']) {
  test(`the markers show open, complete, incomplete and invalid shapes with forced colours ${forcedColors}`, async ({ page }) => {
    await page.emulateMedia({ forcedColors });
    await mount(page);

    // Step 1 is open; step 2 has its required value; step 3 has only an optional empty field.
    expect(await stepMarkers(page)).toEqual(['open', 'complete', 'complete']);

    // Open step 2: closed step 1 has an empty required field, so its marker is incomplete.
    await page.getByRole('link', { name: 'Next: Scope' }).click();
    expect(await stepMarkers(page)).toEqual(['incomplete', 'open', 'complete']);

    // Reject submission: closed step 1 becomes invalid, and stays invalid while open until filled.
    await page.getByRole('button', { name: 'Send invoice' }).click();
    expect(await stepMarkers(page)).toEqual(['invalid', 'open', 'complete']);
    await page.locator('.callout').getByRole('link', { name: 'Client' }).click();
    expect(await stepMarkers(page)).toEqual(['invalid', 'complete', 'complete']);

    await page.getByLabel('Client').fill('Okafor Legal');
    expect(await stepMarkers(page)).toEqual(['open', 'complete', 'complete']);
  });
}

test('a summary with a form state part keeps its turning chevron, while open and closed parts hide it', async ({ page }) => {
  await mount(page, `${formHtml}
    <details id="swap"><summary>Swap <span data-show="closed">Show</span><span data-show="open">Hide</span></summary><p>Body</p></details>`);
  const chevron = (selector) => page.evaluate((sel) => {
    const s = getComputedStyle(document.querySelector(sel), '::after');
    return { content: s.content, width: s.width, mask: s.maskImage, transform: s.transform };
  }, selector);

  const openStep = await chevron('ol.steps details[open] > summary');
  expect(openStep.width).toBe('20px');
  expect(openStep.mask).toContain('data:image/svg+xml,');
  expect(openStep.transform).toBe('matrix(-1, 0, 0, -1, 0, 0)');

  const closedStep = await chevron('ol.steps li:nth-child(2) > details > summary');
  expect(closedStep.width).toBe('20px');
  expect(closedStep.transform).toBe('none');

  expect((await chevron('#swap > summary')).content).toBe('none');
});

test('each step scopes complete, incomplete and changed parts, and fits at 375px and 200% text in RTL and dark', async ({ page }) => {
  await mount(page, `
    <form class="stack">
      <ol class="steps" role="list" aria-label="Invoice steps">
        <li>
          <details name="s" open>
            <summary>
              Client
              <output data-show="incomplete">Missing</output>
              <output data-show="complete">Ready</output>
              <output data-show="changed">Edited</output>
            </summary>
            <div class="stack">
              <label for="c1">Name</label>
              <input id="c1" name="c1" required>
            </div>
          </details>
        </li>
        <li>
          <details name="s">
            <summary>
              Terms
              <output data-show="incomplete">Terms missing</output>
              <output data-show="complete">Terms ready</output>
              <output data-show="unchanged">Terms saved</output>
            </summary>
            <div class="stack">
              <label><input type="checkbox" name="net30" checked> Net 30 days</label>
            </div>
          </details>
        </li>
      </ol>
    </form>`);
  await injectStyle(page, '[data-show] { display: inline-flex; }');
  const status = page.getByRole('status');
  await expect(status).toHaveText(['Missing', 'Terms ready', 'Terms saved']);

  await page.getByLabel('Name').fill('Lumen');
  await page.getByLabel('Name').press('Tab');
  await expect(status).toHaveText(['Ready', 'Edited', 'Terms ready', 'Terms saved']);

  await applyThemeFile(page, dist, themes.dark);
  await page.setViewportSize({ width: 375, height: 900 });
  const overflow = await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.style.fontSize = '200%';
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(0);
});
