import { test } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const fixtures = fileURLToPath(new URL('../fixtures/', import.meta.url));
const locators = JSON.parse(readFileSync(`${fixtures}locators.json`, 'utf8'));

const pages = ['example', 'components'];
const widths = [375, 768, 1280];
const themes = { light: null, dark: 'themes/dark.css', midnight: 'themes/midnight.css' };

const sides = ['top', 'right', 'bottom', 'left'];
const corners = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
const properties = [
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

const locate = (page, v1) =>
  'css' in v1
    ? page.locator(v1.css)
    : page.getByRole(v1.role, { name: v1.name, exact: true });

async function resolve(page, entries) {
  const handles = [];
  for (const { key, v1 } of entries) {
    const locator = locate(page, v1);
    const count = await locator.count();
    if (count !== 1) throw new Error(`locator ${key} matches ${count} elements`);
    handles.push(await locator.elementHandle());
  }
  return handles;
}

async function applyTheme(page, href) {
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

const readStyles = (page, handles, entries) =>
  page.evaluate(
    ({ els, pseudos, props }) =>
      els.map((el, i) => {
        const style = getComputedStyle(el, pseudos[i]);
        return props.map((p) => style.getPropertyValue(p));
      }),
    { els: handles, pseudos: entries.map((e) => e.v1.pseudo ?? null), props: properties },
  );

test('records the 1.x baseline', async ({ browser }, testInfo) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: widths.at(-1), height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'UTC',
  });
  await context.route('**/*', (route) =>
    route.request().url().startsWith('file:') ? route.continue() : route.abort(),
  );

  const baseline = {};
  for (const name of pages) {
    const entries = locators.filter((l) => l.page === name);
    const page = await context.newPage();
    await page.goto(`file://${fixtures}1x/${name}.html`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content: '*, *::before, *::after { transition: none !important; animation: none !important; }',
    });
    const handles = await resolve(page, entries);

    baseline[name] = {};
    for (const [theme, href] of Object.entries(themes)) {
      await applyTheme(page, href);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const rows = await readStyles(page, handles, entries);
        baseline[name][width] ??= {};
        baseline[name][width][theme] = Object.fromEntries(
          entries.map(({ key }, i) => [key, Object.fromEntries(properties.map((p, j) => [p, rows[i][j]]))]),
        );
      }
    }
    await page.close();
  }
  await context.close();

  mkdirSync(`${fixtures}baseline`, { recursive: true });
  writeFileSync(`${fixtures}baseline/${testInfo.project.name}.json`, `${JSON.stringify(baseline, null, 2)}\n`);
});
