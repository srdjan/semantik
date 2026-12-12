// Behaviour of the foundations: layers, hiding, links, lists, text-level
// elements, tones, focus, scroll lock and the 1.x token values. Expected
// colours are literals from the 1.x palette (bfb1435:docs/plan.md section 5.2): link
// hsl(258, 70%, 36%), link hover and focus ring hsl(258, 75%, 30%), muted text
// hsl(216, 15%, 44%), red-dark-1 hsl(350, 80%, 30%).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { rootPropertyNames } from '../support/tokens.mjs';
import { applyThemeFile, blockRemote, dist, fixtures, fixtures1x, injectStyle, openPage, pageOptions, themes } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, `file://${fixtures}2x/foundations.html`);
});

test('an unlayered page rule beats a kit rule', async ({ page }) => {
  await injectStyle(page, '[data-page-box] a { color: rgb(1, 2, 3); }');
  await expect(page.getByRole('link', { name: 'Page-owned link' })).toHaveCSS('color', 'rgb(1, 2, 3)');
});

test('hidden beats an unlayered page rule display: flex', async ({ page }) => {
  await injectStyle(page, '[data-page-flex] { display: flex; }');
  await expect(page.locator('#hidden-box')).toHaveCSS('display', 'none');
});

test('a visually-hidden span names its button and is 1px by 1px', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Cart', exact: true })).toHaveCount(1);
  const span = page.locator('button .visually-hidden');
  await expect(span).toHaveCSS('width', '1px');
  await expect(span).toHaveCSS('height', '1px');
});

test('a prose link stays underlined when its colour changes on hover', async ({ page }) => {
  const link = page.getByRole('link', { name: 'a link', exact: true });
  await expect(link).toHaveCSS('color', 'rgb(66, 28, 156)');
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await link.hover();
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await expect(link).toHaveCSS('color', 'rgb(54, 19, 134)');
});

const lists = [
  { selector: '#base > ul', style: 'disc', padding: '20px' },
  { selector: '#role-list', style: 'none', padding: '0px' },
  { selector: '#nav-list', style: 'none', padding: '0px' },
  { selector: '#menu-list', style: 'none', padding: '0px' },
];
for (const { selector, style, padding } of lists) {
  test(`list ${selector} has marker ${style} and start padding ${padding}`, async ({ page }) => {
    await expect(page.locator(selector)).toHaveCSS('list-style-type', style);
    await expect(page.locator(selector)).toHaveCSS('padding-left', padding);
  });
}

test('small has the muted colour and the 12px size', async ({ page }) => {
  const small = page.locator('#small-note');
  await expect(small).toHaveCSS('color', 'rgb(95, 109, 129)');
  await expect(small).toHaveCSS('font-size', '12px');
  await expect(small).toHaveCSS('line-height', '16px');
});

test('b and strong have weight 600', async ({ page }) => {
  await expect(page.locator('#bold-text')).toHaveCSS('font-weight', '600');
  await expect(page.locator('#strong-text')).toHaveCSS('font-weight', '600');
});

test('time and data do not wrap and use tabular figures', async ({ page }) => {
  await expect(page.locator('#time-text')).toHaveCSS('white-space', 'nowrap');
  await expect(page.locator('#time-text')).toHaveCSS('font-variant-numeric', 'tabular-nums');
  await expect(page.locator('#data-text')).toHaveCSS('white-space', 'nowrap');
  await expect(page.locator('#data-text')).toHaveCSS('font-variant-numeric', 'tabular-nums');
});

test('data-tone="danger" on a span gives the red-dark-1 text colour', async ({ page }) => {
  await expect(page.locator('#tone-danger')).toHaveCSS('color', 'rgb(138, 15, 36)');
});

test('focus on a link without a pointer shows a 2px solid ring with a 2px offset', async ({ page }) => {
  // WebKit on macOS leaves links out of the Tab order, so focus the link by
  // script. No pointer was used on the page, so :focus-visible matches.
  const link = page.getByRole('link', { name: 'a link', exact: true });
  await link.focus();
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS('outline-style', 'solid');
  await expect(link).toHaveCSS('outline-width', '2px');
  await expect(link).toHaveCSS('outline-offset', '2px');
  await expect(link).toHaveCSS('outline-color', 'rgb(54, 19, 134)');
});

test('a modal dialog from a command button stops the page from scrolling', async ({ page }) => {
  await expect(page.locator('html')).toHaveCSS('overflow', 'visible');
  await page.getByRole('button', { name: 'Open dialog' }).click();
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
});

// Token census: every custom property that 1.x defines on :root has the same
// computed value on a 2.0 page as on a 1.x page, in the same engine.
const css1x = (href) => readFileSync(`${fixtures1x}${href}`, 'utf8');
const censusThemes = [
  { theme: 'light', href: null, names: 126 },
  { theme: 'dark', href: themes.dark, names: 242 },
  { theme: 'midnight', href: themes.midnight, names: 242 },
];
for (const { theme, href, names: count } of censusThemes) {
  test(`token census: ${theme} keeps every 1.x :root value`, async ({ page }) => {
    const names = rootPropertyNames(css1x('alloy.css') + (href ? css1x(href) : ''));
    expect(names.length).toBe(count);

    const read = (target) => target.evaluate((list) => list.map((name) => getComputedStyle(document.documentElement).getPropertyValue(name)), names);
    await applyThemeFile(page, dist, href);
    const values2x = await read(page);

    const old = await page.context().newPage();
    await blockRemote(old);
    await openPage(old, `file://${fixtures1x}components.html`);
    await applyThemeFile(old, fixtures1x, href);
    const values1x = await read(old);

    expect(Object.fromEntries(names.map((n, i) => [n, values2x[i]]))).toEqual(
      Object.fromEntries(names.map((n, i) => [n, values1x[i]])),
    );
  });
}
