// One brand colour (--brand) or one tone colour (--tone) must give readable text and
// visible marks for any opaque colour. The page holds the parts of the kit that read the
// brand. Every evaluate is synchronous, because a promise evaluate never settles in
// Firefox with JavaScript off.
import { test } from '@playwright/test';
import { contrastRatio, parseColor, renderedColor } from '../support/contrast.mjs';
import { applyThemeFile, blockRemote, dist, expect, injectStyle, openPage, pageOptions, pageUrl, themes } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

// 216 colours: each channel in six steps, with black, white and the pure hues.
const steps = [0, 51, 102, 153, 204, 255];
const grid = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `rgb(${r} ${g} ${b})`)));

const surfaces = ['--color-bg-base', '--color-bg-surface', '--color-bg-raised', '--color-bg-sunken'];

// The text of a tone on each surface.
const onSurfaces = (text) => surfaces.map((surface) => `<p style="background: var(${surface})">${text}</p>`).join('');

const brandParts = `
  <section class="card" id="parts">
    <button type="button" data-variant="primary" data-text>Save</button>
    <a href="#" data-text>Link</a>
    <span class="avatar" data-text>AM</span>
    <span class="badge" data-tone="accent" data-text>New</span>
    <div class="tabs"><div role="radiogroup" aria-label="Tabs"><label data-text data-edge="border-bottom-color"><input type="radio" name="tab" checked>Active</label></div><section><p>Body</p></section></div>
    <menu id="menu" popover><li><a href="#" aria-current="true" data-text>Current</a></li></menu>
    <input type="checkbox" checked aria-label="Box" data-mark>
    <input type="radio" name="radio" checked aria-label="Radio" data-mark>
    <input type="checkbox" role="switch" checked aria-label="Switch" data-mark>
    <input type="checkbox" checked data-variant="stroke" aria-label="Stroke" data-mark>
    <div class="choices" role="radiogroup" aria-label="Choices"><label data-edge="border-top-color"><input type="radio" name="choice" checked>Picked</label></div>
    <ol class="steps"><li data-edge="::before">Done</li><li aria-current="step">Now</li></ol>
    ${onSurfaces('<a href="#" data-text>Link</a> <span data-tone="accent" data-text>Accent</span>')}
  </section>`;

// Token pairs that need a pointer or the keyboard: [foreground, background, minimum ratio].
const brandTokens = [
  ...surfaces.flatMap((surface) => [['--color-link-hover', surface, 4.5], ['--color-focus-ring', surface, 3]]),
  ['--color-on-primary', '--color-primary-2', 4.5],
  ['--color-on-primary', '--color-primary-3', 4.5],
];

// A tone on each part that takes one. "note" is a tone name of the page.
const toneParts = `
  <section class="card" id="parts">
    <span class="badge" data-own data-text>Badge</span>
    <span class="badge" data-tone="note" data-own data-text>Named badge</span>
    <span class="avatar" data-own data-text>AM</span>
    <span class="avatar" data-tone="note" data-own data-text>NM</span>
    <div class="callout" data-own><p data-text>Callout</p> <a href="#" data-variant="secondary" data-text>Open</a></div>
    ${onSurfaces('<span data-tone="note" data-own data-text>Text</span>')}
  </section>`;

// Give `property` each colour in turn and read the parts: [colour, [what, foreground, background, minimum ratio]].
async function readPairs(page, property, colors, parts, tokens = []) {
  await page.evaluate((html) => document.body.insertAdjacentHTML('afterbegin', html), parts);
  return page.evaluate(({ property, colors, tokens }) => {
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
    return colors.map((color) => {
      root.style.setProperty(property, color);
      return [color, [
        ...[...parts.querySelectorAll('[data-text]')].map((el) => [el.textContent, getComputedStyle(el).color, behind(el), 4.5]),
        ...[...parts.querySelectorAll('[data-mark]')].flatMap((el) => [
          [`${el.getAttribute('aria-label')} mark`, getComputedStyle(el, '::before').backgroundColor, behind(el), 3],
          ...(el.dataset.variant ? [] : [[`${el.getAttribute('aria-label')} fill`, behind(el), card, 3]]),
        ]),
        ...[...parts.querySelectorAll('[data-edge]')].map((el) => [
          `edge of ${el.textContent}`,
          el.dataset.edge === '::before' ? getComputedStyle(el, '::before').color : getComputedStyle(el).getPropertyValue(el.dataset.edge),
          card,
          3,
        ]),
        ...tokens.map(([foreground, background, limit]) => [`${foreground} on ${background}`, token(foreground), token(background), limit]),
      ]];
    });
  }, { property, colors, tokens });
}

const belowLimit = (all) =>
  all.flatMap(([color, pairs]) => pairs
    .map(([what, foreground, background, limit]) => ({ color, what, foreground, background, limit, ratio: contrastRatio(foreground, background) }))
    .filter(({ ratio, limit }) => ratio < limit));

for (const [theme, href] of Object.entries(themes)) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      await openPage(page, pageUrl('foundations'));
      await applyThemeFile(page, dist, href);
    });

    test('any brand colour gives readable text and visible marks', async ({ page }) => {
      const pairs = await readPairs(page, '--brand', grid, brandParts, brandTokens);
      expect(pairs.map(([, [[, , button]]]) => renderedColor(button).replaceAll(',', ''))).toEqual(grid);
      expect(belowLimit(pairs)).toEqual([]);
    });

    test('any tone colour gives readable text of the same hue', async ({ page }) => {
      await injectStyle(page, '[data-own] { --tone: var(--page-tone); }');
      const pairs = await readPairs(page, '--page-tone', grid, toneParts);
      expect(belowLimit(pairs)).toEqual([]);
      const hues = { 'rgb(255 0 0)': 'r', 'rgb(0 255 0)': 'g', 'rgb(0 0 255)': 'b' };
      const strongest = pairs.filter(([color]) => hues[color]).map(([color, texts]) => [
        color,
        texts.map(([what, text]) => {
          const { a, ...channels } = parseColor(text);
          return [what, Object.keys(channels).sort((x, y) => channels[y] - channels[x])[0]];
        }),
      ]);
      expect(strongest).toEqual(strongest.map(([color, texts]) => [color, texts.map(([what]) => [what, hues[color]])]));
    });

    test('a tone stays on its element, and a named tone can take a new colour', async ({ page }) => {
      const inside = `
        <span class="badge" data-tone="danger">Late</span>
        <span class="badge">Draft</span>
        <span class="avatar">AM</span>
        <span data-tone="success">Paid</span>
        <button type="button" data-variant="danger">Delete</button>`;
      await page.evaluate((html) => document.body.insertAdjacentHTML('afterbegin', html), `
        <div class="callout" id="plain">${inside}</div>
        <div class="callout" id="toned" style="--tone: rgb(0 102 102)">${inside}</div>
        <span class="badge" id="direct" style="--tone: rgb(153 51 0)">Info</span>
        <span class="badge" id="named" data-tone="info">Info</span>`);
      await injectStyle(page, '[data-tone="info"] { --tone: rgb(153 51 0); }');
      const colors = (selector) => page.evaluate((selector) => [...document.querySelectorAll(selector)].map((el) => {
        const { color, backgroundColor, borderTopColor } = getComputedStyle(el);
        return [el.textContent, color, backgroundColor, borderTopColor];
      }), selector);
      expect(await colors('#toned > *')).toEqual(await colors('#plain > *'));
      expect(await colors('#named')).toEqual(await colors('#direct'));
      expect(await colors('#direct')).not.toEqual(await page.evaluate(() => {
        document.querySelector('#direct').removeAttribute('style');
      }).then(() => colors('#direct')));
    });
  });
}
