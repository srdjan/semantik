// The shipped minified stylesheets (dist/alloy.min.css and dist/themes/*.min.css)
// must match their expanded counterparts and keep scripts-off interactions working.
// Every evaluate is synchronous, because a promise evaluate never settles in
// Firefox with JavaScript off.
import { test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import {
  blockRemote,
  dist,
  exampleUrl,
  expect,
  iconBox,
  openPage,
  pageOptions,
  pageUrl,
  prependStyle,
  properties,
  readTokenColors,
} from '../support/styles.mjs';

test.use(pageOptions);

const readDist = (rel) => readFileSync(`${dist}${rel}`, 'utf8');

// Replace the kit's <link> in place with a <style> element so cascade order
// relative to @layer icons and page <style> blocks stays identical with JS off.
const swapKit = (page, css) =>
  page.evaluate((text) => {
    const link = document.querySelector('link[href$="alloy.css"]');
    if (!link) throw new Error('expected alloy.css stylesheet link');
    const style = document.createElement('style');
    style.dataset.kit = '';
    style.textContent = text;
    link.replaceWith(style);
  }, css);

const setOptionalSheet = (page, css) =>
  page.evaluate((text) => {
    document.querySelectorAll('link[href*="themes/"], style[data-optional]').forEach((el) => el.remove());
    if (text) {
      const style = document.createElement('style');
      style.dataset.optional = '';
      style.textContent = text;
      document.head.append(style);
    }
  }, css);

const readElementStyles = (page, selectors) =>
  page.evaluate(
    ({ list, props }) =>
      Object.fromEntries(
        list.map((sel) => {
          const el = document.querySelector(sel);
          if (!el) throw new Error(`missing selector ${sel}`);
          const cs = getComputedStyle(el);
          return [sel, Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)]))];
        }),
      ),
    { list: selectors, props: properties },
  );

const EXAMPLE_SELECTORS = [
  'body',
  'h1',
  '.shell > header',
  '#nav',
  'button[data-variant="primary"]',
  'button[popovertarget="export"]',
  '.stats > div',
  'section.card',
  '.tabs label',
  '#invoices th',
  '#invoices td',
  '.badge',
  'input[type="search"]',
  '#sent',
  '#new-invoice',
];

for (const width of [375, 1280]) {
  test(`dist/alloy.min.css matches dist/alloy.css on example.html at ${width}px`, async ({ page }) => {
    await blockRemote(page);
    await page.setViewportSize({ width, height: 900 });
    await openPage(page, exampleUrl);
    await prependStyle(page, `@layer icons { ${iconBox} }`);
    const expanded = await readElementStyles(page, EXAMPLE_SELECTORS);
    await swapKit(page, readDist('alloy.min.css'));
    const minified = await readElementStyles(page, EXAMPLE_SELECTORS);
    expect(minified).toEqual(expanded);
  });
}

// A byte order mark or an @charset rule is valid only at the start of a file.
test('each stylesheet of dist/ is ASCII, so a page can join or inline it', () => {
  const files = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith('.css'));
  expect(files).toContain('alloy.min.css');
  expect(files.filter((file) => /[^\x00-\x7f]/.test(readDist(file)))).toEqual([]);
});

test('dist/alloy.min.css keeps dialog, tabs and toast working without JavaScript', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await openPage(page, exampleUrl);
  await swapKit(page, readDist('alloy.min.css'));

  // Modal dialog opens and closes via native invoker commands.
  await page.getByRole('button', { name: 'New invoice', exact: true }).click();
  expect(await page.locator('#new-invoice').evaluate((el) => el.matches(':modal'))).toBe(true);
  await page.locator('#new-invoice button[command="close"]').first().click();
  expect(await page.locator('#new-invoice').evaluate((el) => el.matches(':modal'))).toBe(false);

  // Tabs switch panels via native radio state.
  await page.locator('.tabs label', { hasText: 'Overdue' }).click();
  await expect(page.getByRole('table', { name: 'Overdue invoices' })).toBeVisible();
  await expect(page.getByRole('table', { name: 'All invoices' })).toBeHidden();

  // Manual toast opens and closes via native popovertarget.
  await page.getByRole('button', { name: 'Remind all 3' }).click();
  expect(await page.locator('#sent').evaluate((el) => el.matches(':popover-open'))).toBe(true);
  await page.locator('#sent button[popovertargetaction="hide"]').click();
  expect(await page.locator('#sent').evaluate((el) => el.matches(':popover-open'))).toBe(false);
});

test('dist/alloy.min.css keeps stacked table fold disclosure working at 375px', async ({ page }) => {
  await blockRemote(page);
  await page.setViewportSize({ width: 375, height: 900 });
  await openPage(page, pageUrl('data'));
  await swapKit(page, readDist('alloy.min.css'));

  const detail = page.locator('#orders td[data-label="Customer"]');
  await expect(detail).toBeHidden();
  await page.locator('#orders details[data-fold] > summary').click();
  await expect(detail).toBeVisible();
});

const THEME_TOKENS = [
  '--color-bg-base',
  '--color-bg-surface',
  '--color-bg-raised',
  '--color-bg-sunken',
  '--color-bg-inverse',
  '--color-text-primary',
  '--color-text-secondary',
  '--color-text-muted',
  '--color-text-inverse',
  '--color-border-subtle',
  '--color-border-strong',
  '--color-border-invalid',
  '--color-link',
  '--color-link-hover',
  '--color-focus-ring',
  '--color-on-primary',
  '--tint-neutral',
];

for (const theme of ['dark', 'midnight']) {
  test(`dist/themes/${theme}.min.css matches dist/themes/${theme}.css`, async ({ page }) => {
    await blockRemote(page);
    await page.emulateMedia({ colorScheme: 'dark' });
    await openPage(page, pageUrl('controls'));
    await swapKit(page, readDist('alloy.min.css'));

    await setOptionalSheet(page, readDist(`themes/${theme}.css`));
    const expanded = await readTokenColors(page, THEME_TOKENS);

    await setOptionalSheet(page, readDist(`themes/${theme}.min.css`));
    const minified = await readTokenColors(page, THEME_TOKENS);

    expect(minified).toEqual(expanded);
  });
}

const PALETTE_TOKENS = ['violet', 'amber', 'magenta', 'cyan', 'orange'].flatMap((hue) => [
  `--tint-${hue}-light-1`,
  `--tint-${hue}-light-2`,
  `--tint-${hue}-light-3`,
  `--tint-border-${hue}-light-1`,
  `--ink-${hue}-1`,
  `--ink-${hue}-dark-2`,
]);

for (const scheme of ['light', 'dark']) {
  test(`dist/themes/palette.min.css matches dist/themes/palette.css in ${scheme} mode`, async ({ page }) => {
    await blockRemote(page);
    await page.emulateMedia({ colorScheme: scheme });
    await openPage(page, pageUrl('controls'));
    await swapKit(page, readDist('alloy.min.css'));
    const themeCss = scheme === 'dark' ? readDist('themes/dark.min.css') : '';

    await setOptionalSheet(page, `${themeCss}\n${readDist('themes/palette.css')}`);
    const expanded = await readTokenColors(page, PALETTE_TOKENS);

    await setOptionalSheet(page, `${themeCss}\n${readDist('themes/palette.min.css')}`);
    const minified = await readTokenColors(page, PALETTE_TOKENS);

    expect(minified).toEqual(expanded);
  });
}

for (const preset of ['compact', 'round']) {
  test(`dist/themes/${preset}.min.css matches dist/themes/${preset}.css`, async ({ page }) => {
    await blockRemote(page);
    await openPage(page, pageUrl('controls'));
    await swapKit(page, readDist('alloy.min.css'));
    const targets = ['input[type="submit"]', '#rw-text', '#invalid', '#chip-plain'];

    await setOptionalSheet(page, readDist(`themes/${preset}.css`));
    const expanded = await readElementStyles(page, targets);

    await setOptionalSheet(page, readDist(`themes/${preset}.min.css`));
    const minified = await readElementStyles(page, targets);

    expect(minified).toEqual(expanded);
  });
}
