// Shared by the baseline, parity, foundations and contrast specs: the fixed
// run conditions, the 29 properties, and the helpers that read computed styles.
import { expect as baseExpect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderedColor } from './contrast.mjs';

export const expect = baseExpect.extend({
  // The colour that the screen shows. The kit writes oklch(), and a computed value keeps
  // that notation, so toHaveCSS cannot compare it with rgb().
  async toHaveColor(locator, property, expected) {
    const wanted = renderedColor(expected);
    let actual;
    const read = async () => {
      actual = renderedColor(await locator.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property));
      return actual;
    };
    const pass = await baseExpect.poll(read, { timeout: this.timeout }).toBe(wanted).then(() => true, () => false);
    return { pass, message: () => `${property} of ${locator}: expected ${wanted}, received ${actual}` };
  },
});

export const fixtures = fileURLToPath(new URL('../fixtures/', import.meta.url));
export const locators = JSON.parse(readFileSync(`${fixtures}locators.json`, 'utf8'));

export const widths = [375, 768, 1280];
export const themes = { light: null, dark: 'themes/dark.css', midnight: 'themes/midnight.css' };
export const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
export const fixtures1x = `${fixtures}1x/`;

// Options for the built-in `page` fixture: test.use(pageOptions). The project's
// own options (javaScriptEnabled) still apply, which a browser.newContext() would lose.
export const pageOptions = {
  viewport: { width: widths.at(-1), height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  colorScheme: 'light',
  locale: 'en-US',
  timezoneId: 'UTC',
};

const sides = ['top', 'right', 'bottom', 'left'];
const corners = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
export const properties = [
  'color',
  'background-color',
  ...sides.map((s) => `border-${s}-color`),
  ...sides.map((s) => `border-${s}-width`),
  ...sides.map((s) => `border-${s}-style`),
  ...corners.map((c) => `border-${c}-radius`),
  ...sides.map((s) => `padding-${s}`),
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'height',
  'row-gap',
  'column-gap',
];

// Block every request that is not a local file (the web fonts), so every run
// uses the same fallback fonts.
export const blockRemote = (target) =>
  target.route('**/*', (route) => (route.request().url().startsWith('file:') ? route.continue() : route.abort()));

// Wait for the web fonts. A promise evaluate never settles in Firefox with
// JavaScript off, so poll the status with a synchronous evaluate. The test
// timeout is the only limit.
export const fontsReady = (page) =>
  expect.poll(() => page.evaluate(() => document.fonts.status), { timeout: 0 }).toBe('loaded');

// Open a page with fonts ready and transitions and animations off.
export async function openPage(page, url) {
  await page.goto(url, { waitUntil: 'load' });
  await fontsReady(page);
  await injectStyle(page, '*, *::before, *::after { transition: none !important; animation: none !important; }');
}

// Add page CSS that has no layer. evaluate, not addStyleTag: addStyleTag waits
// for a script in the page, and hangs when JavaScript is off.
export const injectStyle = (page, css) =>
  page.evaluate((text) => {
    const style = document.createElement('style');
    style.textContent = text;
    document.head.append(style);
  }, css);

// Add page CSS as the first element of head. A synchronous evaluate, as injectStyle.
export const prependStyle = (page, css) =>
  page.evaluate((text) => {
    const style = document.createElement('style');
    style.textContent = text;
    document.head.prepend(style);
  }, css);

// The Google Material Icons rule plus a 1em box. The tests block the remote icon
// sheet and font, so this rule stands in for them and gives each icon a fixed size.
export const iconBox =
  ".material-icons{font-family:'Material Icons';font-weight:normal;font-style:normal;font-size:24px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-feature-settings:'liga';-webkit-font-smoothing:antialiased;width:1em;height:1em;overflow:hidden}";

// The file URL of the root example.html. Only example.spec.mjs reads it.
export const exampleUrl = new URL('../../example.html', import.meta.url).href;

// The file URL of a fixture page. The 2x `example` is the frozen census
// copy of example.html at commit 46a8fca.
export const pageUrl = (name, version = '2x') => pathToFileURL(`${fixtures}${version}/${name}.html`).href;

// The box of each element in page coordinates. A synchronous evaluate.
export const readBoxes = (page, handles) =>
  page.evaluate(
    (els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return { x: rect.x + scrollX, y: rect.y + scrollY, width: rect.width, height: rect.height };
      }),
    handles,
  );

export const locate = (page, loc) =>
  'css' in loc ? page.locator(loc.css) : page.getByRole(loc.role, { name: loc.name, exact: true });

// items: [{ key, loc }], where loc is a v1 or v2 locator.
export async function resolve(page, items) {
  const handles = [];
  for (const { key, loc } of items) {
    const locator = locate(page, loc);
    const count = await locator.count();
    if (count !== 1) throw new Error(`locator ${key} matches ${count} elements`);
    handles.push(await locator.elementHandle());
  }
  return handles;
}

export async function applyTheme(page, href) {
  await page.emulateMedia({ colorScheme: href ? 'dark' : 'light' });
  await page.evaluate(async (themeHref) => {
    document.querySelectorAll('link[href*="themes/"]').forEach((link) => link.remove());
    if (themeHref) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = themeHref;
      const loaded = new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => reject(new Error(`cannot load ${themeHref}`));
      });
      document.head.append(link);
      await loaded;
    }
    await document.fonts.ready;
  }, href);
}

// The theme switch for specs that also run with JavaScript off. A <link> never
// fires its load event there, and addStyleTag hangs, so the theme file is read
// in Node and set as the text of a <style> element after the kit's <link>:
// the same position in the cascade as a theme linked after alloy.css.
// root: the folder that holds the theme files (`dist` or `fixtures1x`).
// The function also removes each theme <link>. The 2.0 example links
// dist/themes/dark.css with media `(prefers-color-scheme: dark)`, and the dark
// scheme of the theme switch would apply that link under the switched theme.
export async function applyThemeFile(page, root, href) {
  await page.emulateMedia({ colorScheme: href ? 'dark' : 'light' });
  await page.evaluate((css) => {
    document.querySelectorAll('link[href*="themes/"]').forEach((link) => link.remove());
    document.querySelectorAll('style[data-theme]').forEach((style) => style.remove());
    if (css) {
      const style = document.createElement('style');
      style.dataset.theme = '';
      style.textContent = css;
      document.head.append(style);
    }
  }, href ? readFileSync(`${root}${href}`, 'utf8') : null);
  await fontsReady(page);
}

// locs: the locator objects of the handles, for their optional `pseudo`.
export const readStyles = (page, handles, locs) =>
  page.evaluate(
    ({ els, pseudos, props }) =>
      els.map((el, i) => {
        const style = getComputedStyle(el, pseudos[i]);
        return props.map((p) => style.getPropertyValue(p));
      }),
    { els: handles, pseudos: locs.map((l) => l.pseudo ?? null), props: properties },
  );

// Computed colours of tokens, resolved through a probe element: `color: var(--token)`.
// A token that is not defined throws, because the probe would otherwise fall back to inherited text colour.
export const readTokenColors = (page, names) =>
  page.evaluate((list) => {
    const probe = document.createElement('span');
    document.body.append(probe);
    const colors = {};
    for (const name of list) {
      if (getComputedStyle(document.documentElement).getPropertyValue(name).trim() === '') {
        throw new Error(`token ${name} is not defined`);
      }
      probe.style.color = `var(${name})`;
      colors[name] = getComputedStyle(probe).color;
    }
    probe.remove();
    return colors;
  }, names);

// The text colour and the background colour that a tone gives an element.
export const readToneColors = (page, tone) =>
  page.evaluate((name) => {
    const probe = document.createElement('span');
    probe.dataset.tone = name;
    document.body.append(probe);
    probe.style.backgroundColor = 'var(--tone-bg)';
    const style = getComputedStyle(probe);
    const colors = { foreground: style.color, background: style.backgroundColor };
    probe.remove();
    return colors;
  }, tone);
