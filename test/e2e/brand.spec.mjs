// One brand colour (--brand) or one tone colour (--tone) must give readable text and
// visible marks for any opaque colour. The page holds the parts of the kit that read the
// brand. Every evaluate is synchronous, because a promise evaluate never settles in
// Firefox with JavaScript off.
import { test } from '@playwright/test';
import { contrastRatio, renderedColor } from '../support/contrast.mjs';
import { applyThemeFile, blockRemote, dist, expect, injectStyle, openPage, pageOptions, pageUrl, themes } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

// 216 colours: each channel in six steps, with black, white and the pure hues.
const steps = [0, 51, 102, 153, 204, 255];
const grid = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `rgb(${r} ${g} ${b})`)));

const surfaces = ['--color-bg-base', '--color-bg-surface', '--color-bg-raised', '--color-bg-sunken'];

const brandParts = `
  <section class="card" id="parts">
    <a href="#" data-text>Link</a>
    <button type="button" data-variant="primary" data-text>Save</button>
    <span class="avatar" data-text>AM</span>
    <span class="badge" data-tone="accent" data-text>New</span>
    <span data-tone="accent" id="accent">Accent text</span>
    <div class="tabs"><div role="radiogroup" aria-label="Tabs"><label data-text data-edge="border-bottom-color"><input type="radio" name="tab" checked>Active</label></div><section><p>Body</p></section></div>
    <menu id="menu" popover><li><a href="#" aria-current="true" data-text>Current</a></li></menu>
    <input type="checkbox" checked aria-label="Box" data-mark>
    <input type="radio" name="radio" checked aria-label="Radio" data-mark>
    <input type="checkbox" role="switch" checked aria-label="Switch" data-mark>
    <input type="checkbox" checked data-variant="stroke" aria-label="Stroke" data-mark>
    <div class="choices" role="radiogroup" aria-label="Choices"><label data-edge="border-top-color"><input type="radio" name="choice" checked>Picked</label></div>
    <ol class="steps"><li data-edge="::before">Done</li><li aria-current="step">Now</li></ol>
  </section>`;

// For each brand: [what, foreground, background, minimum ratio].
const readBrandPairs = (page, brands) =>
  page.evaluate(({ brands, surfaces }) => {
    const root = document.documentElement;
    const probe = document.body.appendChild(document.createElement('span'));
    const token = (name) => {
      probe.style.color = `var(${name})`;
      return getComputedStyle(probe).color;
    };
    const behind = (el) => {
      for (let at = el; at; at = at.parentElement) {
        const { backgroundColor } = getComputedStyle(at);
        if (!/^rgba\(0, 0, 0, 0\)$|\/ 0\)$/.test(backgroundColor)) return backgroundColor;
      }
    };
    const parts = document.querySelector('#parts');
    const card = getComputedStyle(parts).backgroundColor;
    const all = brands.map((brand) => {
      root.style.setProperty('--brand', brand);
      return [brand, [
        ...[...parts.querySelectorAll('[data-text]')].map((el) => [el.textContent, getComputedStyle(el).color, behind(el), 4.5]),
        ...[...parts.querySelectorAll('[data-mark]')].flatMap((el) => [
          [`${el.ariaLabel ?? el.getAttribute('aria-label')} mark`, getComputedStyle(el, '::before').backgroundColor, behind(el), 3],
          ...(el.dataset.variant ? [] : [[`${el.getAttribute('aria-label')} fill`, behind(el), card, 3]]),
        ]),
        ...[...parts.querySelectorAll('[data-edge]')].map((el) => [
          `edge of ${el.textContent}`,
          el.dataset.edge === '::before' ? getComputedStyle(el, '::before').color : getComputedStyle(el).getPropertyValue(el.dataset.edge),
          card,
          3,
        ]),
        ...surfaces.flatMap((surface) => [
          [`link on ${surface}`, token('--color-link'), token(surface), 4.5],
          [`hovered link on ${surface}`, token('--color-link-hover'), token(surface), 4.5],
          [`accent text on ${surface}`, getComputedStyle(document.querySelector('#accent')).color, token(surface), 4.5],
          [`focus ring on ${surface}`, token('--color-focus-ring'), token(surface), 3],
        ]),
        ['hovered button', token('--color-on-primary'), token('--color-primary-2'), 4.5],
        ['pressed button', token('--color-on-primary'), token('--color-primary-3'), 4.5],
      ]];
    });
    root.style.removeProperty('--brand');
    probe.remove();
    return all;
  }, { brands, surfaces });

const belowLimit = (all) =>
  all.flatMap(([brand, pairs]) => pairs
    .map(([what, foreground, background, limit]) => ({ brand, what, foreground, background, limit, ratio: contrastRatio(foreground, background) }))
    .filter(({ ratio, limit }) => ratio < limit));

for (const [theme, href] of Object.entries(themes)) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      await openPage(page, pageUrl('foundations'));
      await applyThemeFile(page, dist, href);
    });

    test('any brand colour gives readable text and visible marks', async ({ page }) => {
      await page.evaluate((html) => document.body.insertAdjacentHTML('afterbegin', html), brandParts);
      const pairs = await readBrandPairs(page, grid);
      expect(pairs.map(([, [, [, , fill]]]) => renderedColor(fill).replaceAll(',', ''))).toEqual(grid);
      expect(belowLimit(pairs)).toEqual([]);
    });
  });
}
