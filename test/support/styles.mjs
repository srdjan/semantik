// Shared by the baseline, parity, foundations and contrast specs: the fixed
// run conditions, the 29 properties, and the helpers that read computed styles.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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

// Wait for the web fonts. Only a synchronous evaluate runs in Firefox with
// JavaScript off, so the wait starts only when a font is still loading.
export async function fontsReady(page) {
  const status = await page.evaluate(() => document.fonts.status);
  if (status === 'loading') await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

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
export async function applyThemeFile(page, root, href) {
  await page.emulateMedia({ colorScheme: href ? 'dark' : 'light' });
  await page.evaluate((css) => {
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
