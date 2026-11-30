// Contrast census (docs/plan.md section 11.6, report in docs/reports/contrast.md).
// Each text pair must reach 4.5:1, except a pair in `knownIssues`, whose exact
// ratio the test asserts. No token changes to pass: a 1.x value stays (D14).
import { test, expect } from '@playwright/test';
import { contrastRatio, round2 } from '../support/contrast.mjs';
import { applyThemeFile, blockRemote, dist, fixtures, openPage, pageOptions, readToneColors, readTokenColors, themes } from '../support/styles.mjs';

test.use(pageOptions);

const textTokens = ['--color-text-primary', '--color-text-secondary', '--color-text-muted', '--color-link', '--color-link-hover'];
const surfaces = ['--color-bg-base', '--color-bg-surface', '--color-bg-raised', '--color-bg-sunken'];
const textPairs = [
  ...textTokens.flatMap((text) => surfaces.map((surface) => [text, surface])),
  ['--color-text-inverse', '--color-bg-inverse'],
  ['--color-on-primary', '--color-primary-1'],
];
const tones = ['accent', 'info', 'success', 'danger', 'neutral'];

// Text pairs below 4.5:1 that 1.x has: { theme, foreground, surface, ratio }. None today.
const knownIssues = [];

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
      await openPage(page, `file://${fixtures}2x/foundations.html`);
      await applyThemeFile(page, dist, href);
    });

    const measure = async (page, pairs) => {
      const colors = await readTokenColors(page, [...new Set(pairs.flatMap(([a, b]) => [a, b]))]);
      return pairs.map(([foreground, surface]) => round2(contrastRatio(colors[foreground], colors[surface])));
    };

    test('every text pair reaches 4.5:1 or is a known issue with its exact ratio', async ({ page }) => {
      const ratios = await measure(page, textPairs);
      const below = textPairs
        .map(([foreground, surface], i) => ({ theme, foreground, surface, ratio: ratios[i] }))
        .filter(({ ratio }) => ratio < 4.5);
      expect(below).toEqual(knownIssues.filter((issue) => issue.theme === theme));
    });

    for (const tone of tones) {
      test(`--tone-fg on --tone-bg reaches 4.5:1 for ${tone}`, async ({ page }) => {
        const { foreground, background } = await readToneColors(page, tone);
        expect(round2(contrastRatio(foreground, background))).toBeGreaterThanOrEqual(4.5);
      });
    }

    // The Dark theme has no recorded ratio with two decimals.
    if (recorded[theme].length > 0) {
      test('the ratios that the 1.x source records are reproduced', async ({ page }) => {
        const ratios = await measure(page, recorded[theme]);
        expect(recorded[theme].map(([foreground, surface], i) => [foreground, surface, ratios[i]])).toEqual(recorded[theme]);
      });
    }

    if (notReproduced[theme].length > 0) {
      test('the ratios that the census does not reproduce keep their measured value', async ({ page }) => {
        const ratios = await measure(page, notReproduced[theme]);
        expect(notReproduced[theme].map(([foreground, surface], i) => [foreground, surface, ratios[i]])).toEqual(
          notReproduced[theme].map(([foreground, surface, , measured]) => [foreground, surface, measured]),
        );
      });
    }
  });
}
