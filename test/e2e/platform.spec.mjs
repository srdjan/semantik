// U0 platform probes (plan sections 5.6, 7.8 and 9). Writes the measured
// results per engine to test/fixtures/platform/<project>.json.
import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const css = 'test/fixtures/1x/alloy.css';

const supportsTests = [
  'anchor-name: --a',
  'position-area: bottom',
  'position-area: block-end',
  'position-try-fallbacks: flip-block',
  'top: anchor(bottom)',
  'content: "" / ""',
  'content: attr(data-tooltip) / ""',
  'selector(:has(a))',
  'container-type: inline-size',
];

const meterPage = (appearance) => `
<style>
  meter { appearance: ${appearance}; display: block; inline-size: 200px; block-size: 16px;
    background: var(--color-bg-sunken); border: 0; border-radius: 0; }
  meter::-webkit-meter-bar { background: var(--color-bg-sunken); border: 0; border-radius: 0; block-size: 16px; }
  meter::-webkit-meter-optimum-value { background: var(--color-primary-1); }
  meter::-moz-meter-bar { background: var(--color-primary-1); }
  #fill { color: var(--color-primary-1); } #track { color: var(--color-bg-sunken); }
</style>
<span id="client">Lumen Architects</span>
<meter min="0" max="100" value="50" aria-labelledby="client">50</meter>
<i id="fill"></i><i id="track"></i>`;

const pixelAt = (page, png, fx) =>
  page.evaluate(async ({ src, fx }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const [r, g, b] = ctx.getImageData(Math.floor(img.width * fx), Math.floor(img.height / 2), 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  }, { src: `data:image/png;base64,${png.toString('base64')}`, fx });

async function probeMeter(page, appearance) {
  await page.setContent(meterPage(appearance));
  await page.addStyleTag({ path: css });
  const meter = page.locator('meter');
  const box = await meter.boundingBox();
  const png = await meter.screenshot();
  const tokens = await page.evaluate(() => ({
    fill: getComputedStyle(document.getElementById('fill')).color,
    track: getComputedStyle(document.getElementById('track')).color,
  }));
  return {
    size: `${box.width}x${box.height}`,
    fillPixel: await pixelAt(page, png, 0.25),
    trackPixel: await pixelAt(page, png, 0.75),
    fillToken: tokens.fill,
    trackToken: tokens.track,
    namedMeters: await page.getByRole('meter', { name: 'Lumen Architects' }).count(),
  };
}

const menuPage = `
<button type="button" popovertarget="sort" style="margin: 300px 0 0 500px">Sort</button>
<div id="sort" popover class="menu bg-raised border border-subtle rounded-8 shadow-3 padding-8">
  <a href="#a">Newest</a>
</div>`;

async function probeMenu(page, extraCss = '') {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.setContent(menuPage);
  await page.addStyleTag({ path: css });
  if (extraCss) await page.addStyleTag({ content: extraCss });
  await page.getByRole('button', { name: 'Sort' }).click();
  await page.locator('#sort').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const button = await page.getByRole('button', { name: 'Sort' }).boundingBox();
  const menu = await page.locator('#sort').boundingBox();
  return {
    anchorSupported: await page.evaluate(() => CSS.supports('anchor-name: --a')),
    button: { x: button.x, y: button.y, height: button.height },
    menu: { x: menu.x, y: menu.y },
  };
}

const hoverPage = `
<meta name="viewport" content="width=device-width">
<div>
  <a href="#products">Products</a>
  <div class="show-on-parent-hover">Menu of links</div>
</div>`;

test('platform probes', async ({ page, browser, browserName }, testInfo) => {
  const result = { engine: browserName, version: browser.version() };

  await page.setContent('<search><input type="search" aria-label="Find"></search>');
  result.supports = await page.evaluate((tests) => ({
    ...Object.fromEntries(tests.map((t) => [t, CSS.supports(t.startsWith('selector(') ? t : `(${t})`)])),
    CSSLayerBlockRule: 'CSSLayerBlockRule' in window,
    'search element interface': document.querySelector('search').constructor.name,
    'search element display': getComputedStyle(document.querySelector('search')).display,
  }), supportsTests);
  result.supports['search role count'] = await page.getByRole('search').count();

  await page.setContent('<style>@layer a { p { color: rgb(255, 0, 0); } } p { color: rgb(0, 128, 0); }</style><p>x</p>');
  result.supports['unlayered beats layer'] =
    (await page.locator('p').evaluate((p) => getComputedStyle(p).color)) === 'rgb(0, 128, 0)';

  result.meter = {
    'appearance: auto': await probeMeter(page, 'auto'),
    'appearance: none': await probeMeter(page, 'none'),
  };

  result.menu = {
    bundled: await probeMenu(page),
    'simulated: position-area none': await probeMenu(page, '.menu[popover] { position-area: none !important; }'),
  };

  const touch = await browser.newContext({ hasTouch: true, isMobile: browserName !== 'firefox', viewport: { width: 375, height: 800 } });
  const touchPage = await touch.newPage();
  await touchPage.setContent(hoverPage);
  await touchPage.addStyleTag({ path: css });
  const part = touchPage.getByText('Menu of links');
  const display = () => part.evaluate((el) => getComputedStyle(el).display);
  result.touchHover = {
    hoverNone: await touchPage.evaluate(() => matchMedia('(hover: none)').matches),
    displayBeforeTap: await display(),
  };
  await touchPage.getByRole('link', { name: 'Products' }).tap();
  result.touchHover.displayAfterTap = await display();
  result.touchHover.hashAfterTap = await touchPage.evaluate(() => location.hash);
  await touch.close();

  mkdirSync('test/fixtures/platform', { recursive: true });
  writeFileSync(`test/fixtures/platform/${testInfo.project.name}.json`, JSON.stringify(result, null, 2) + '\n');
});
