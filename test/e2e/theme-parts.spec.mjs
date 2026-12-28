// data-theme shows a part of a page, or the page, in the light or the dark theme.
// A part must have the colours and the images that a page of that theme has, on
// every element of the 2x fixtures. Every evaluate is synchronous, because a promise evaluate never
// settles in Firefox with JavaScript off.
import { test } from '@playwright/test';
import { contrastRatio } from '../support/contrast.mjs';
import { decodePng } from '../support/png.mjs';
import { applyThemeFile, blockRemote, dist, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

const colours = [
  'color', 'background-color', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'outline-color', 'box-shadow', 'accent-color', 'caret-color', 'text-decoration-color', 'fill',
  'background-image',
];

// The colours of each element inside `selector`, and of its ::before and ::after.
const paint = (page, selector) =>
  page.evaluate(({ selector, colours }) =>
    [...document.querySelectorAll(`${selector} *`)].flatMap((el, i) =>
      [null, '::before', '::after'].map((pseudo) => {
        const style = getComputedStyle(el, pseudo);
        const name = `${i} ${el.localName}${el.id && `#${el.id}`}${pseudo ?? ''}`;
        return `${name} ${colours.map((property) => `${property}: ${style.getPropertyValue(property)}`).join('; ')}`;
      })), { selector, colours });

// The rows of `actual` that are not in `expected` at the same place.
const differences = (actual, expected) => actual.filter((row, i) => row !== expected[i]);

const setTheme = (page, selector, value) =>
  page.evaluate(({ selector, value }) => {
    const el = document.querySelector(selector);
    if (value) el.setAttribute('data-theme', value);
    else el.removeAttribute('data-theme');
  }, { selector, value });

for (const theme of ['dark', 'midnight']) {
  for (const name of ['foundations', 'layout', 'controls', 'data', 'disclosure', 'overlays']) {
    test(`${theme}: each part of ${name} has the colours of a page in its theme`, async ({ page }) => {
      await openPage(page, pageUrl(name));
      const light = await paint(page, 'body');
      const lightPart = await paint(page, 'main');
      await applyThemeFile(page, dist, `themes/${theme}.css`);
      const darkPart = await paint(page, 'main');
      expect(differences(darkPart, lightPart).length).toBeGreaterThan(0);

      await setTheme(page, 'main', 'light');
      expect(differences(await paint(page, 'main'), lightPart)).toEqual([]);
      await setTheme(page, 'html', 'light');
      await setTheme(page, 'main', null);
      expect(differences(await paint(page, 'body'), light)).toEqual([]);
      await setTheme(page, 'main', 'dark');
      expect(differences(await paint(page, 'main'), darkPart)).toEqual([]);
    });
  }

  test(`${theme}: a dark part paints its own background and text in a light page`, async ({ page }) => {
    await openPage(page, pageUrl('foundations'));
    await applyThemeFile(page, dist, `themes/${theme}.css`);
    const read = (selector) => page.locator(selector).evaluate((el) => {
      const { color, backgroundColor } = getComputedStyle(el);
      return [color, backgroundColor];
    });
    const dark = await read('body');
    await setTheme(page, 'html', 'light');
    expect(await read('body')).not.toEqual(dark);
    await setTheme(page, 'main', 'dark');
    expect(await read('main')).toEqual(dark);
  });

  test(`${theme}: data-theme="auto" follows the device`, async ({ page }) => {
    await openPage(page, pageUrl('controls'));
    const [light, lightPart] = [await paint(page, 'body'), await paint(page, 'main')];
    await applyThemeFile(page, dist, `themes/${theme}.css`);
    const [dark, darkPart] = [await paint(page, 'body'), await paint(page, 'main')];
    await setTheme(page, 'html', 'auto');
    await page.emulateMedia({ colorScheme: 'light' });
    expect(differences(await paint(page, 'body'), light)).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(differences(await paint(page, 'body'), dark)).toEqual([]);

    await setTheme(page, 'html', 'light');
    await setTheme(page, 'main', 'auto');
    expect(differences(await paint(page, 'main'), darkPart)).toEqual([]);
    await setTheme(page, 'html', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    expect(differences(await paint(page, 'main'), lightPart)).toEqual([]);
  });

  test(`${theme}: the field icons reach 3:1 on the fields of both themes`, async ({ page }) => {
    await openPage(page, pageUrl('controls'));
    await applyThemeFile(page, dist, `themes/${theme}.css`);
    for (const part of ['light', 'dark']) {
      await page.evaluate((value) => document.body.insertAdjacentHTML('afterbegin', `
        <div data-theme="${value}">${['arrow', 'calendar', 'clock'].map((icon) =>
    `<div id="${value}-${icon}" style="width: 64px; height: 64px; background: var(--field-bg, var(--color-bg-raised)) var(--field-${icon}) center / 64px"></div>`).join('')}</div>`), part);
      for (const icon of ['arrow', 'calendar', 'clock']) {
        const probe = page.locator(`#${part}-${icon}`);
        const field = await probe.evaluate((el) => getComputedStyle(el).backgroundColor);
        const png = decodePng(await probe.screenshot());
        const ratios = Array.from({ length: 64 * 64 }, (_, i) => contrastRatio(png.colorAt(i % 64, Math.floor(i / 64)), field));
        expect(Math.max(...ratios), `${icon} in ${part}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
}

test('without a theme file a dark part stays light', async ({ page }) => {
  await openPage(page, pageUrl('controls'));
  const light = await paint(page, 'main');
  await setTheme(page, 'main', 'dark');
  expect(differences(await paint(page, 'main'), light)).toEqual([]);
  await expect(page.locator('main')).toHaveCSS('color-scheme', 'light');
});
