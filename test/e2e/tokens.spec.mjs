// The design tokens are a contract with an adopter: a token that page CSS sets
// on :root changes the named element. Each value here differs from the default.
import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { findOverflow } from '../support/overflow.mjs';
import { blockRemote, dist, exampleUrl, expect, injectStyle, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

// Motion on: some transitions exist only with the consent of the visitor.
test.use({ ...pageOptions, reducedMotion: 'no-preference' });

const corner = 'border-top-left-radius';
const shadow = 'rgb(1, 2, 3) 1px 2px 3px 0px';
const ink = 'rgb(1, 2, 3)';

// [token, value, selector, property, expected]
const groups = [
  {
    page: 'controls',
    rows: [
      ['--color-bg-base', ink, 'body', 'background-color', ink],
      ['--color-text-primary', ink, 'body', 'color', ink],
      ['--color-border-strong', ink, '#rw-text', 'border-top-color', ink],
      ['--color-border-invalid', ink, '#email', 'border-top-color', ink],
      ['--font-weight-bold', '200', 'h2', 'font-weight', '200'],
      ['--color-primary-1', ink, 'button[data-variant="primary"]', 'background-color', ink],
      ['--color-on-primary', ink, 'button[data-variant="primary"]', 'color', ink],
      ['--field-bg', ink, '#rw-text', 'background-color', ink],
      ['--field-text', ink, '#rw-text', 'color', ink],
      ['--field-border', ink, '#rw-text', 'border-top-color', ink],
      ['--field-placeholder', ink, '#item::placeholder', 'color', ink],
      ['--field-disabled-bg', ink, '#forms > input[disabled]', 'background-color', ink],
      ['--color-bg-sunken', ink, '#forms > input[disabled]', 'background-color', ink],
      ['--color-link', ink, '#plain-link', 'color', ink],
      ['--switch-off', ink, '#alerts', 'background-color', ink],
      ['--switch-off-knob', ink, '#alerts::before', 'background-color', ink],
      ['--choice-picked', ink, '#chip-picked', 'border-top-color', ink],
      ['--dialog-width', '300px', '#new-invoice', 'width', 'min(300px, 90%)'],
    ],
  },
  {
    page: 'data',
    rows: [
      ['--color-bg-raised', ink, 'section.card', 'background-color', ink],
      ['--color-border-subtle', ink, 'section.card', 'border-top-color', ink],
      ['--color-border-default', ink, '#invoices thead tr', 'border-bottom-color', ink],
      ['--font-weight-bold', '200', '#invoices th', 'font-weight', '200'],
      ['--color-text-secondary', ink, '.stats dt', 'color', ink],
      ['--color-text-muted', ink, '#invoices thead tr', 'color', ink],
      ['--skeleton-color', ink, '#sk-whole', 'background-color', ink],
    ],
  },
  {
    page: 'controls',
    rows: [
      ['--font-weight-regular', '300', '#email', 'font-weight', '300'],
      ['--font-weight-semibold', '200', 'input[type="submit"]', 'font-weight', '200'],
      ['--border-width', '3px', '#email', 'border-top-width', '3px'],
      ['--control-radius', '7px', '#email', corner, '7px'],
      ['--button-radius', '9px', 'input[type="submit"]', corner, '9px'],
      ['--duration-1', '1s', '#email', 'transition-duration', '1s, 1s'],
      ['--duration-4', '4s', '#notify', 'transition-duration', '4s'],
      ['--font-size-body-1', '19px', 'input[type="submit"]', 'font-size', '19px'],
      ['--font-size-body-1', '19px', '#email', 'font-size', '19px'],
      ['--line-height-body-1', '31px', '#email', 'line-height', '31px'],
      ['--font-size-body-2', '17px', '#buttons button[data-size="sm"]', 'font-size', '17px'],
      ['--line-height-body-2', '27px', '#buttons button[data-size="sm"]', 'line-height', '27px'],
      ['--font-family-base', 'serif', 'body', 'font-family', 'serif'],
      ['--font-family-heading', 'monospace', 'h1', 'font-family', 'monospace'],
      ['--icon-size-2', '30px', '#buttons button[data-size="sm"] > .material-icons', 'font-size', '30px'],
      ['--icon-size-2', '30px', '#ltr-select', 'background-size', '30px auto'],
      ['--icon-size-3', '30px', 'main > .cluster .material-icons', 'font-size', '30px'],
      ['--icon-size-4', '30px', 'header [aria-label="Notifications, 3 new"] .material-icons', 'font-size', '30px'],
    ],
  },
  {
    page: 'data',
    rows: [
      ['--font-weight-medium', '200', '.badge', 'font-weight', '200'],
      ['--font-weight-bold', '200', '.stats data', 'font-weight', '200'],
      ['--surface-radius', '3px', '.stats > div', corner, '3px'],
      ['--surface-radius', '3px', '.callout', corner, '3px'],
      ['--surface-radius', '3px', '.tabs', corner, '3px'],
      ['--surface-radius', '3px', 'section.card', corner, '3px'],
      ['--item-radius', '3px', '.badge', corner, '3px'],
      ['--border-width', '3px', 'section.card', 'border-top-width', '3px'],
      ['--space-5', '7px', 'section.card', 'padding-top', '7px'],
      ['--icon-size-1', '30px', '.badge .material-icons', 'font-size', '30px'],
    ],
  },
  {
    page: 'data',
    width: 375,
    rows: [['--item-radius', '3px', '#invoices tbody > tr', corner, '3px']],
  },
  {
    page: 'disclosure',
    rows: [
      ['--item-radius', '3px', '#open-details', corner, '3px'],
      ['--icon-size-3', '30px', 'details[name="faq"] > summary::after', 'width', '30px'],
    ],
  },
  {
    page: 'foundations',
    rows: [
      ['--color-border-default', ink, '#base hr', 'border-top-color', ink],
      ['--font-size-h1', '51px', '#base h1', 'font-size', '51px'],
      ['--line-height-h1', '61px', '#base h1', 'line-height', '61px'],
      ['--font-size-h2', '41px', '#base h2', 'font-size', '41px'],
      ['--line-height-h2', '51px', '#base h2', 'line-height', '51px'],
      ['--font-size-h3', '35px', '#base h3', 'font-size', '35px'],
      ['--line-height-h3', '45px', '#base h3', 'line-height', '45px'],
      ['--font-size-body-3', '15px', '#small-note', 'font-size', '15px'],
      ['--line-height-body-3', '23px', '#small-note', 'line-height', '23px'],
    ],
  },
  {
    page: 'overlays',
    rows: [
      ['--color-bg-inverse', ink, '#sent', 'background-color', ink],
      ['--color-text-inverse', ink, '#sent', 'color', ink],
      ['--drawer-width', '310px', '#nav', 'width', '310px'],
      ['--surface-radius', '3px', '#new-invoice', corner, '3px'],
      ['--surface-radius', '3px', '#account', corner, '3px'],
      ['--surface-radius', '3px', '#sent', corner, '3px'],
      ['--item-radius', '3px', '#account li > a', corner, '3px'],
      ['--item-radius', '3px', '#nav li > a', corner, '3px'],
      ['--item-radius', '3px', 'header button[aria-label="Account"]', corner, '3px'],
      ['--color-overlay', 'rgb(1, 2, 3)', '#new-invoice::backdrop', 'background-color', 'rgb(1, 2, 3)'],
      ['--duration-2', '2s', '#new-invoice', 'transition-duration', '2s, 2s, 2s, 2s'],
      ['--shadow-2', shadow, '#tips button::after', 'box-shadow', shadow],
      ['--shadow-3', shadow, '#account', 'box-shadow', shadow],
      ['--shadow-4', shadow, '#new-invoice', 'box-shadow', shadow],
    ],
  },
  {
    page: 'overlays',
    width: 375,
    rows: [
      ['--color-overlay', 'rgb(1, 2, 3)', '#nav::backdrop', 'background-color', 'rgb(1, 2, 3)'],
      ['--color-overlay', 'rgb(1, 2, 3)', '#account::backdrop', 'background-color', 'rgb(1, 2, 3)'],
      ['--duration-3', '3s', '#nav', 'transition-duration', '3s, 3s, 3s'],
    ],
  },
];

// The computed value of an element or of its pseudo-element. A backdrop exists
// only while its element is open.
const computed = (page, selector, property) =>
  page.evaluate(
    ({ selector, property }) => {
      const [css, pseudo] = selector.split('::');
      return getComputedStyle(document.querySelector(css), pseudo ? `::${pseudo}` : null).getPropertyValue(property);
    },
    { selector, property },
  );
const openHost = (page, selector) =>
  page.evaluate((css) => {
    const host = document.querySelector(css);
    if (host.showModal) host.showModal();
    else host.showPopover();
  }, selector);

for (const { page: name, width, rows } of groups) {
  for (const [token, value, selector, property, expected] of rows) {
    test(`${token} changes ${property} of ${selector} on ${name}`, async ({ page }) => {
      if (width) await page.setViewportSize({ width, height: 900 });
      await blockRemote(page);
      // Not openPage: it turns transitions off.
      await page.goto(pageUrl(name));
      await injectStyle(page, `:root { ${token}: ${value}; }`);
      if (selector.endsWith('::backdrop')) await openHost(page, selector.replace('::backdrop', ''));
      await expect.poll(() => computed(page, selector, property)).toBe(expected);
    });
  }
}

// Tokens that take effect on interactive states (hover, focus, open panel).
for (const [token, value, name, selector, state, property, expected] of [
  ['--color-bg-surface', ink, 'controls', '#buttons button[data-variant="ghost"]', 'hover', 'background-color', ink],
  ['--color-link-hover', ink, 'controls', '#plain-link', 'hover', 'color', ink],
  ['--field-border-hover', ink, 'controls', '#rw-text', 'hover', 'border-top-color', ink],
  ['--field-border-focus', ink, 'controls', '#rw-text', 'focus', 'border-top-color', ink],
  ['--color-focus-ring', ink, 'controls', '#rw-text', 'focus', 'outline-color', ink],
  ['--popover-width', '310px', 'overlays', '#closed-panel', 'open', 'width', '310px'],
]) {
  test(`${token} changes ${property} of ${selector} (${state}) on ${name}`, async ({ page }) => {
    await blockRemote(page);
    await openPage(page, pageUrl(name));
    await injectStyle(page, `:root { ${token}: ${value}; }`);
    if (state === 'hover') await page.locator(selector).hover();
    else if (state === 'focus') await page.locator(selector).focus();
    else if (state === 'open') await openHost(page, selector);
    await expect.poll(() => computed(page, selector, property)).toBe(expected);
  });
}

test('with a 3px border a one-line button, field and chip keep their heights', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('controls'));
  await injectStyle(page, ':root { --border-width: 3px; }');
  await expect(page.locator('input[type="submit"]')).toHaveCSS('height', '40px');
  await expect(page.locator('#email')).toHaveCSS('height', '40px');
  await expect(page.locator('#float-name')).toHaveCSS('height', '56px');
  await expect(page.locator('#chip-plain')).toHaveCSS('height', '32px');
});

for (const [token, size] of [
  ['--control-height-sm', 'sm'],
  ['--control-height', ''],
  ['--control-height-lg', 'lg'],
]) {
  test(`${token} changes the height of a button and of a field`, async ({ page }) => {
    await blockRemote(page);
    await openPage(page, pageUrl('controls'));
    await page.evaluate((value) => {
      for (const el of document.querySelectorAll('input[type="submit"], #email')) el.dataset.size = value;
    }, size);
    await injectStyle(page, `:root { ${token}: 70px; }`);
    await expect(page.locator('input[type="submit"]')).toHaveCSS('height', '70px');
    await expect(page.locator('#email')).toHaveCSS('height', '70px');
  });
}

test('a token on one element changes only that element and its content', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('controls'));
  await injectStyle(page, '#new-invoice { --control-height: 70px; }');
  await page.evaluate(() => document.querySelector('#new-invoice').showModal());
  await expect(page.locator('#item')).toHaveCSS('height', '70px');
  await expect(page.locator('#rw-text')).toHaveCSS('height', '40px');
});

test.describe('with a coarse pointer', () => {
  test.use({ hasTouch: true });

  test('--control-touch adds to each control outside the shell header', async ({ page }) => {
    await blockRemote(page);
    await openPage(page, pageUrl('controls'));
    await injectStyle(page, ':root { --control-touch: 20px; }');
    await expect(page.locator('input[type="submit"]')).toHaveCSS('height', '60px');
    await expect(page.locator('#email')).toHaveCSS('height', '60px');
    await expect(page.getByRole('button', { name: 'Notifications, 3 new' })).toHaveCSS('height', '40px');
  });
});

// The type, the controls and the icons are in rem, so they follow the font
// size that a visitor sets in the browser.
const openAtDoubleSize = async (page, url) => {
  await blockRemote(page);
  await openPage(page, url);
  await injectStyle(page, ':root { font-size: 200%; }');
};

test('at a 200% font size the text, the controls, a box and an icon are twice as large', async ({ page }) => {
  await openAtDoubleSize(page, pageUrl('controls'));
  await expect(page.locator('body')).toHaveCSS('font-size', '32px');
  await expect(page.locator('input[type="submit"]')).toHaveCSS('height', '80px');
  await expect(page.locator('#email')).toHaveCSS('height', '80px');
  await expect(page.locator('#float-name')).toHaveCSS('height', '112px');
  await expect(page.locator('#remember')).toHaveCSS('height', '40px');
  await expect(page.locator('#remember')).toHaveCSS('width', '40px');
  await expect(page.locator('main > .cluster .material-icons').first()).toHaveCSS('width', '40px');
});

test('at a 200% font size the example page has no cut text at 1280px', async ({ page }) => {
  await openAtDoubleSize(page, exampleUrl);
  expect(await findOverflow(page)).toEqual({ overflows: [], sideways: 0 });
});

// A card can cover its neighbour's value without causing scroll overflow.
for (const [width, dir, url, style] of [
  [375, 'ltr', pageUrl('example'), ':root { font-size: 200%; }'],
  [375, 'rtl', pageUrl('example'), ':root { font-size: 200%; }'],
  [1280, 'ltr', pageUrl('data'), 'main { inline-size: 320px; padding: 0; }'],
  [1280, 'rtl', pageUrl('data'), ':root { font-size: 200%; } main { inline-size: 220px; padding: 0; }'],
]) {
  test(`stats keep each value readable at ${width}px ${dir}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await blockRemote(page);
    await openPage(page, url);
    await page.evaluate((dir) => { document.documentElement.dir = dir; }, dir);
    await injectStyle(page, style);
    const geometry = await page.locator('dl.stats data:visible').evaluateAll((values) =>
      values.map((value) => {
        const card = value.closest('div');
        const box = card.getBoundingClientRect();
        const list = card.parentElement.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(value);
        const text = range.getBoundingClientRect();
        const contained = text.width > 0 && text.height > 0 &&
          list.left <= box.left && box.right <= list.right &&
          box.left <= text.left && text.right <= box.right && box.top <= text.top && text.bottom <= box.bottom;
        const overlaps = [...card.parentElement.children].some((other) => {
          const rect = other.getBoundingClientRect();
          return other !== card && text.right > rect.left && rect.right > text.left &&
            text.bottom > rect.top && rect.bottom > text.top;
        });
        return { value: value.innerText, contained, overlaps };
      })
    );
    expect(geometry).toEqual([
      { value: '$18,240', contained: true, overlaps: false },
      { value: '$4,860', contained: true, overlaps: false },
      { value: '$32,410', contained: true, overlaps: false },
      { value: '11 days', contained: true, overlaps: false },
    ]);
  });
}

for (const dir of ['ltr', 'rtl']) {
  test(`the invoice summary keeps all five values readable at 375px and 200% text in ${dir}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await openAtDoubleSize(page, exampleUrl);
    await page.evaluate((dir) => { document.documentElement.dir = dir; }, dir);
    const readable = await page.locator('figcaption data:visible, dl.stats data:visible').evaluateAll((values) =>
      values.filter((value) => {
        const box = value.closest('figcaption, dd').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(value);
        const text = range.getBoundingClientRect();
        return text.width > 0 && text.height > 0 && box.left >= 0 && box.right <= innerWidth &&
          box.left <= text.left && text.right <= box.right && box.top <= text.top && text.bottom <= box.bottom &&
          !values.some((other) => {
            const rect = other.getBoundingClientRect();
            return other !== value && text.right > rect.left && rect.right > text.left &&
              text.bottom > rect.top && rect.bottom > text.top;
          });
      }).map((value) => value.innerText)
    );
    expect(readable).toEqual(['$18,240', '$13,380', '$4,860', '$32,410', '11 days']);
  });
}

// A preset sets tokens only. The page keeps each text in its box.
const preset = (name) => readFileSync(`${dist}themes/${name}.css`, 'utf8');

for (const width of [375, 1280]) {
  for (const name of ['compact', 'round']) {
    test(`with the ${name} preset the example page has no cut text at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await blockRemote(page);
      await openPage(page, exampleUrl);
      await injectStyle(page, preset(name));
      expect(await findOverflow(page)).toEqual({ overflows: [], sideways: 0 });
    });
  }
}

test('the round preset rounds a button and a card', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('controls'));
  await injectStyle(page, preset('round'));
  await expect(page.locator('input[type="submit"]')).toHaveCSS(corner, '999px');
  await expect(page.locator('#invalid')).toHaveCSS(corner, '20px');
});

for (const [pointer, hasTouch, height] of [['mouse', false, '32px'], ['touch screen', true, '44px']]) {
  test.describe(`with a ${pointer}`, () => {
    test.use({ hasTouch });

    test(`the compact preset gives a control a height of ${height}`, async ({ page }) => {
      await blockRemote(page);
      await openPage(page, pageUrl('controls'));
      await injectStyle(page, preset('compact'));
      await expect(page.locator('input[type="submit"]')).toHaveCSS('height', height);
      await expect(page.locator('#rw-text')).toHaveCSS('height', height);
    });
  });
}
