// Contrast census (bfb1435:docs/plan.md section 11.6, report in bfb1435:docs/reports/contrast.md).
// Each text pair must reach 4.5:1.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { composite, contrastRatio, parseColor, round2 } from '../support/contrast.mjs';
import { applyThemeFile, blockRemote, dist, injectStyle, openPage, pageOptions, pageUrl, readToneColors, readTokenColors, themes } from '../support/styles.mjs';

test.use(pageOptions);

const textTokens = ['--color-text-primary', '--color-text-secondary', '--color-text-muted', '--color-link', '--color-link-hover'];
const surfaces = ['--color-bg-base', '--color-bg-surface', '--color-bg-raised', '--color-bg-sunken'];
const textPairs = [
  ...textTokens.flatMap((text) => surfaces.map((surface) => [text, surface])),
  ['--color-text-inverse', '--color-bg-inverse'],
  ['--color-on-primary', '--color-primary-1'],
];
const tones = ['accent', 'info', 'success', 'danger', 'neutral'];

// The example brand file of docs/reference.md, as an adopter copies it.
const referenceBrand = readFileSync(new URL('../../docs/reference.md', import.meta.url), 'utf8')
  .match(/```css\n(\/\* my-brand\.css \*\/[\s\S]*?)```/)[1];
const brands = { 'the kit brand': '', 'the brand of the reference': referenceBrand };

// The focus ring and the checked state (U4): non-text pairs that must reach 3:1
// (WCAG 1.4.11). [foreground, surface, ratio]: the focus ring on each page
// surface, the checked fill on the raised surface (it is also the border and
// the mark of the stroke variant), and the check mark on the checked fill.
// The ratio is the measured value, so a regression fails the test. No pair is
// below 3:1, so there is no known issue to record.
const nonText = {
  light: [
    ['--color-focus-ring', '--color-bg-base', 12.04],
    ['--color-focus-ring', '--color-bg-surface', 12.58],
    ['--color-focus-ring', '--color-bg-raised', 13.17],
    ['--color-primary-1', '--color-bg-raised', 5.54],
    ['--color-on-primary', '--color-primary-1', 5.54],
  ],
  dark: [
    ['--color-focus-ring', '--color-bg-base', 7.84],
    ['--color-focus-ring', '--color-bg-surface', 10.15],
    ['--color-focus-ring', '--color-bg-raised', 5.22],
    ['--color-primary-1', '--color-bg-raised', 3.18],
    ['--color-on-primary', '--color-primary-1', 6.1],
  ],
  midnight: [
    ['--color-focus-ring', '--color-bg-base', 6.82],
    ['--color-focus-ring', '--color-bg-surface', 5.93],
    ['--color-focus-ring', '--color-bg-raised', 5.12],
    ['--color-primary-1', '--color-bg-raised', 3.12],
    ['--color-on-primary', '--color-primary-1', 6.1],
  ],
};

// Ratios that the 1.x source comments in scss/_variable.scss record, and that
// the census reproduces. [foreground, surface, ratio]
const recorded = {
  light: [
    ['--color-border-subtle', '--color-bg-sunken', 1.13],
    ['--color-border-subtle', '--color-bg-raised', 1.29],
    ['--color-border-strong', '--color-bg-sunken', 3.1],
    ['--color-text-primary', '--color-bg-base', 9.23],
    ['--color-text-inverse', '--color-bg-inverse', 13.45],
    ['--color-bg-raised', '--color-bg-base', 1.09],
  ],
  dark: [],
  midnight: [
    ['--color-bg-raised', '--color-bg-base', 1.33],
    ['--color-border-subtle', '--color-bg-raised', 1.38],
    ['--color-border-subtle', '--color-bg-surface', 1.6],
    ['--color-gray-1', '--color-bg-raised', 2.98],
    ['--color-white', '--color-primary-1', 3.24],
  ],
};

// Recorded ratios that the census does not reproduce: [foreground, surface,
// recorded ratio, measured ratio]. The test asserts the measured ratio.
const notReproduced = {
  light: [
    ['--color-border-strong', '--color-bg-raised', 3.56, 3.55],
    ['--color-text-secondary', '--color-bg-sunken', 5.9, 5.92],
    ['--color-text-muted', '--color-bg-sunken', 4.61, 4.59],
  ],
  dark: [],
  midnight: [
    ['--color-text-secondary', '--color-bg-raised', 6.5, 6.55],
    ['--color-text-muted', '--color-bg-raised', 4.61, 4.66],
  ],
};

for (const [theme, href] of Object.entries(themes)) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      await blockRemote(page);
      await openPage(page, pageUrl('foundations'));
      await applyThemeFile(page, dist, href);
    });

    const measure = async (page, pairs) => {
      const colors = await readTokenColors(page, [...new Set(pairs.flatMap(([a, b]) => [a, b]))]);
      return pairs.map(([foreground, surface]) => contrastRatio(colors[foreground], colors[surface]));
    };

    test('the toast close ring contrasts with the inverse surface', async ({ page }) => {
      await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `
        <button id="send" popovertarget="toast" popovertargetaction="show">Send</button>
        <div id="toast" popover="manual" role="status">Sent
          <button data-variant="ghost" popovertarget="toast" popovertargetaction="hide" autofocus>Close</button>
        </div>`));
      await page.locator('#send').press('Enter');
      const close = page.locator('#toast button');
      await expect(close).toBeFocused();
      await expect(close).toHaveCSS('outline-style', 'solid');
      const ring = await close.evaluate(el => getComputedStyle(el).outlineColor);
      const surface = await page.locator('#toast').evaluate(el => getComputedStyle(el).backgroundColor);
      expect(contrastRatio(ring, surface)).toBeGreaterThanOrEqual(3);
    });

    test('striped and hovered card rows keep text and stacked labels legible', async ({ page }) => {
      await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
        <article class="card" id="ledger"><div role="region" tabindex="0" style="width:375px">
          <table data-stack role="table" data-variant="striped"><tbody>
            <tr><td data-label="Ref"><small>One</small></td><td><a href="#">Details</a></td></tr>
            <tr><td data-label="Ref"><small>Two</small></td><td><a href="#">Details</a></td></tr>
          </tbody></table>
        </div></article>`));
      const rows = page.locator('#ledger tr');
      const checkRow = async (row) => {
        const [text, label, tint, card] = await row.evaluate(el => [
          getComputedStyle(el.querySelector('small')).color,
          getComputedStyle(el.querySelector('td'), '::before').color,
          getComputedStyle(el).backgroundColor,
          getComputedStyle(el.closest('article')).backgroundColor,
        ]);
        const { r, g, b } = composite(parseColor(tint), parseColor(card));
        const background = `rgb(${r}, ${g}, ${b})`;
        expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(label, background)).toBeGreaterThanOrEqual(4.5);
      };
      await checkRow(rows.first());
      await rows.last().hover();
      await checkRow(rows.last());
    });

    // WCAG 1.4.11: the edge that marks an error, and the mark in a picked box,
    // as the screen shows them.
    for (const [brand, css] of Object.entries(brands)) {
      test(`an error edge and a check mark reach 3:1 with ${brand}`, async ({ page }) => {
        await injectStyle(page, css);
        await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
          <section class="card" id="marks">
            <input aria-invalid="true" aria-label="Email">
            <input type="checkbox" checked aria-label="Picked box">
            <input type="radio" checked aria-label="Picked radio">
          </section>`));
        const pairs = await page.evaluate(() => {
          const card = document.querySelector('#marks');
          const [field, ...boxes] = card.querySelectorAll('input');
          return [
            ['error edge', getComputedStyle(field).borderTopColor, getComputedStyle(card).backgroundColor],
            ...boxes.map((box) => [box.ariaLabel ?? box.type, getComputedStyle(box, '::before').backgroundColor, getComputedStyle(box).backgroundColor]),
          ];
        });
        const below = pairs
          .map(([name, foreground, surface]) => ({ name, ratio: contrastRatio(foreground, surface) }))
          .filter(({ ratio }) => ratio < 3);
        expect(below).toEqual([]);
      });
    }

    test('every text pair reaches 4.5:1', async ({ page }) => {
      const ratios = await measure(page, textPairs);
      const below = textPairs
        .map(([foreground, surface], i) => ({ theme, foreground, surface, ratio: ratios[i] }))
        .filter(({ ratio }) => ratio < 4.5);
      expect(below).toEqual([]);
    });

    for (const colorScheme of ['light', 'dark']) {
      test(`the brand of the reference keeps text, ring, accent and hover accessible when the device prefers ${colorScheme}`, async ({ page }) => {
        const defaultHover = (await readTokenColors(page, ['--color-link-hover']))['--color-link-hover'];
        await page.emulateMedia({ colorScheme });
        await injectStyle(page, referenceBrand);

        const textRatios = await measure(page, textPairs);
        const belowText = textPairs
          .map(([foreground, surface], i) => ({ theme, colorScheme, foreground, surface, ratio: textRatios[i] }))
          .filter(({ ratio }) => ratio < 4.5);
        expect(belowText).toEqual([]);

        const ringPairs = nonText[theme].map(([foreground, surface]) => [foreground, surface]);
        const ringRatios = await measure(page, ringPairs);
        const belowRing = ringPairs
          .map(([foreground, surface], i) => ({ theme, colorScheme, foreground, surface, ratio: ringRatios[i] }))
          .filter(({ ratio }) => ratio < 3);
        expect(belowRing).toEqual([]);

        const accent = await readToneColors(page, 'accent');
        expect(contrastRatio(accent.foreground, accent.background)).toBeGreaterThanOrEqual(4.5);

        const brandHover = (await readTokenColors(page, ['--color-link-hover']))['--color-link-hover'];
        expect(brandHover).not.toBe(defaultHover);
      });
    }

    for (const [brand, css] of Object.entries(brands)) {
      for (const colorScheme of ['light', 'dark']) {
        test(`brand-as-text component states reach 4.5:1 with ${brand} when the device prefers ${colorScheme}`, async ({ page }) => {
          await page.emulateMedia({ colorScheme });
          await injectStyle(page, css);
          await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
            <section class="card" id="brand-text-card">
              <div class="float-label"><input id="fl" placeholder=" "><label for="fl">Name</label></div>
              <button type="button" popovertarget="m">Open</button>
              <menu id="m" popover><li><a href="#" aria-current="true">Current</a></li></menu>
              <div class="tabs"><div role="radiogroup" aria-label="Tabs"><label><input type="radio" name="t" checked>Active</label></div><section><p>Body</p></section></div>
            </section>`));

          const surfaceColor = (top, bottom) => {
            const { r, g, b } = composite(parseColor(top), parseColor(bottom));
            return `rgb(${r}, ${g}, ${b})`;
          };

          // 1. Focused .float-label
          await page.locator('#fl').focus();
          const floatLabel = await page.evaluate(() => {
            const input = document.querySelector('#fl');
            const label = document.querySelector('label[for="fl"]');
            const card = document.querySelector('#brand-text-card');
            return {
              fg: getComputedStyle(label).color,
              bg: getComputedStyle(input).backgroundColor,
              cardBg: getComputedStyle(card).backgroundColor,
            };
          });
          const floatBg = parseColor(floatLabel.bg).a < 1
            ? surfaceColor(floatLabel.bg, floatLabel.cardBg)
            : floatLabel.bg;

          // 2. Active menu item in menu[popover] at rest and :hover
          await page.locator('button[popovertarget="m"]').click();
          const menuLink = page.locator('#m a[aria-current="true"]');
          await expect(menuLink).toBeVisible();
          const menuRest = await page.evaluate(() => {
            const menu = document.querySelector('#m');
            const link = menu.querySelector('a[aria-current="true"]');
            return {
              fg: getComputedStyle(link).color,
              bg: getComputedStyle(menu).backgroundColor,
            };
          });
          await menuLink.hover();
          const menuHover = await page.evaluate(() => {
            const menu = document.querySelector('#m');
            const link = menu.querySelector('a[aria-current="true"]');
            return {
              fg: getComputedStyle(link).color,
              bg: getComputedStyle(link).backgroundColor,
              menuBg: getComputedStyle(menu).backgroundColor,
            };
          });
          const menuHoverBg = parseColor(menuHover.bg).a < 1
            ? surfaceColor(menuHover.bg, menuHover.menuBg)
            : menuHover.bg;

          // 3. Selected .tabs label
          const tabs = await page.evaluate(() => {
            const container = document.querySelector('.tabs');
            const active = container.querySelector('label:has(> input:checked)');
            return {
              fg: getComputedStyle(active).color,
              bg: getComputedStyle(container).backgroundColor,
            };
          });

          const cases = [
            ['focused .float-label', floatLabel.fg, floatBg],
            ['menu[popover] a[aria-current="true"] rest', menuRest.fg, menuRest.bg],
            ['menu[popover] a[aria-current="true"] hover', menuHover.fg, menuHoverBg],
            ['selected .tabs label', tabs.fg, tabs.bg],
          ];
          const below = cases
            .map(([name, fg, bg]) => ({ name, ratio: contrastRatio(fg, bg) }))
            .filter(({ ratio }) => ratio < 4.5);
          expect(below).toEqual([]);
        });
      }
    }

    test('a label in each hue of the palette file reaches 4.5:1', async ({ page }) => {
      await injectStyle(page, readFileSync(`${dist}themes/palette.css`, 'utf8'));
      const pairs = ['violet', 'amber', 'magenta', 'cyan', 'orange'].map((hue) => [`--ink-${hue}-dark-2`, `--tint-${hue}-light-1`]);
      const ratios = await measure(page, pairs);
      expect(pairs.map(([ink], i) => [ink, ratios[i]]).filter(([, ratio]) => !(ratio >= 4.5))).toEqual([]);
    });

    for (const tone of tones) {
      test(`--tone-fg on --tone-bg reaches 4.5:1 for ${tone}`, async ({ page }) => {
        const { foreground, background } = await readToneColors(page, tone);
        expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
      });
    }

    // The Dark theme has no recorded ratio with two decimals.
    if (recorded[theme].length > 0) {
      test('the ratios that the 1.x source records are reproduced', async ({ page }) => {
        const ratios = await measure(page, recorded[theme]);
        expect(recorded[theme].map(([foreground, surface], i) => [foreground, surface, round2(ratios[i])])).toEqual(recorded[theme]);
      });
    }

    test('the focus ring and the checked state keep their measured ratios, each at least 3:1', async ({ page }) => {
      const ratios = await measure(page, nonText[theme]);
      expect(nonText[theme].map(([foreground, surface], i) => [foreground, surface, round2(ratios[i])])).toEqual(nonText[theme]);
      expect(ratios.filter((ratio) => ratio < 3)).toEqual([]);
    });

    if (notReproduced[theme].length > 0) {
      test('the ratios that the census does not reproduce keep their measured value', async ({ page }) => {
        const ratios = await measure(page, notReproduced[theme]);
        expect(notReproduced[theme].map(([foreground, surface], i) => [foreground, surface, round2(ratios[i])])).toEqual(
          notReproduced[theme].map(([foreground, surface, , measured]) => [foreground, surface, measured]),
        );
      });
    }
  });
}
