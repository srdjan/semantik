// Behaviour of the foundations: layers, hiding, links, lists, text-level
// elements, tones, focus, scroll lock and the 1.x token values. Expected
// colours are literals from the 1.x palette (bfb1435:docs/plan.md section 5.2): link
// hsl(258, 70%, 36%), link hover and focus ring hsl(258, 75%, 30%), muted text
// hsl(216, 15%, 44%), red-dark-1 hsl(350, 80%, 30%).
import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { renderedColor } from '../support/contrast.mjs';
import { rootPropertyNames } from '../support/tokens.mjs';
import { applyThemeFile, blockRemote, dist, expect, fixtures1x, injectStyle, openPage, pageOptions, pageUrl, themes } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('foundations'));
});

test('an unlayered page rule beats a kit rule', async ({ page }) => {
  await injectStyle(page, '[data-page-box] a { color: rgb(1, 2, 3); }');
  await expect(page.getByRole('link', { name: 'Page-owned link' })).toHaveColor('color', 'rgb(1, 2, 3)');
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
  await expect(link).toHaveColor('color', 'rgb(66, 28, 156)');
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await link.hover();
  await expect(link).toHaveCSS('text-decoration-line', 'underline');
  await expect(link).toHaveColor('color', 'rgb(54, 19, 134)');
});

test('a heading that wraps shares its words between the lines', async ({ page }) => {
  const widths = await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<h2 style="inline-size: 520px">Invoices that are late and need a reminder</h2>');
    const range = document.createRange();
    range.selectNodeContents(document.body.lastElementChild);
    return [...range.getClientRects()].map((line) => line.width);
  });
  expect(widths.length).toBe(2);
  expect(Math.min(...widths) / Math.max(...widths)).toBeGreaterThan(0.7);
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
  await expect(small).toHaveColor('color', 'rgb(95, 109, 129)');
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
  await expect(page.locator('#tone-danger')).toHaveColor('color', 'rgb(138, 15, 36)');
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
  await expect(link).toHaveColor('outline-color', 'rgb(54, 19, 134)');
});

test('a modal dialog from a command button stops the page from scrolling', async ({ page }) => {
  await expect(page.locator('html')).toHaveCSS('overflow', 'visible');
  await page.getByRole('button', { name: 'Open dialog' }).click();
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
});

// Token census: every custom property that 1.x defines on :root has the same
// value on a 2.0 page with the palette file as on a 1.x page, in the same engine. A colour or a shadow
// compares as the screen shows it, because 1.x writes hsl() and the kit oklch().
// One channel of these 1.x colours is on a half step (25.5 of 255), and the engines round
// it to different values. The kit's oklch() value renders the same in each engine.
const halfSteps = {
  '--color-green-dark-2': 'rgb(26, 121, 6)',
  '--color-red-dark-2': 'rgb(121, 6, 26)',
  '--color-violet-dark-3': 'rgb(26, 0, 102)',
};
const css1x = (href) => readFileSync(`${fixtures1x}${href}`, 'utf8');
// Decode data:image/svg+xml URLs so 1.x base64 tokens and 2.0 percent-encoded
// tokens compare by their exact SVG markup (normalising quote style). Reject an
// unescaped '#' in a percent-encoded URI so a broken icon cannot match.
const normalizeSvgDataUri = (value) => {
  const match = /^\s*url\((?:"data:image\/svg\+xml(;base64)?,([^"]+)"|'data:image\/svg\+xml(;base64)?,([^']+)'|data:image\/svg\+xml(;base64)?,([^)]+))\)\s*$/i.exec(value);
  if (!match) return value;
  const base64 = match[1] ?? match[3] ?? match[5];
  const payload = match[2] ?? match[4] ?? match[6];
  if (!base64 && payload.includes('#')) return value;
  const svg = base64 ? Buffer.from(payload, 'base64').toString('utf8') : decodeURIComponent(payload);
  return `url("data:image/svg+xml,${svg.replaceAll("'", '"')}")`;
};
const censusThemes = [
  { theme: 'light', href: null, names: 126 },
  { theme: 'dark', href: themes.dark, names: 242 },
  { theme: 'midnight', href: themes.midnight, names: 242 },
];
for (const { theme, href, names: count } of censusThemes) {
  test(`token census: ${theme} keeps every 1.x :root value`, async ({ page }) => {
    const names = rootPropertyNames(css1x('alloy.css') + (href ? css1x(href) : ''));
    expect(names.length).toBe(count);

    const read = async (target) => {
      const values = await target.evaluate((list) => {
        const probe = document.body.appendChild(document.createElement('span'));
        return list.map((name) => {
          const value = getComputedStyle(document.documentElement).getPropertyValue(name);
          const property = ['color', 'box-shadow'].find((candidate) => CSS.supports(candidate, value));
          if (!property) return value;
          probe.style.setProperty(property, value);
          return getComputedStyle(probe).getPropertyValue(property);
        });
      }, names);
      return values.map((value) =>
        normalizeSvgDataUri(value).replace(/\b(?:rgba?|color|okl(?:ch|ab))\([^()]*\)/g, renderedColor),
      );
    };
    await applyThemeFile(page, dist, href);
    await injectStyle(page, readFileSync(`${dist}themes/palette.css`, 'utf8'));
    const values2x = await read(page);

    const old = await page.context().newPage();
    await blockRemote(old);
    await openPage(old, pageUrl('components', '1x'));
    await applyThemeFile(old, fixtures1x, href);
    const values1x = await read(old);

    expect(Object.fromEntries(names.map((n, i) => [n, values2x[i]]))).toEqual(
      { ...Object.fromEntries(names.map((n, i) => [n, values1x[i]])), ...halfSteps },
    );
  });
}
