// Behaviour of the layout primitives, the shell and the visibility hooks.
// Expected values are literals from bfb1435:docs/plan.md sections 5.4, 7.9, 7.15 and 8.
import { test, expect } from '@playwright/test';
import { blockRemote, injectStyle, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('layout'));
});

// Flow "Hidden": hidden beats an unlayered page rule, for every primitive.
const hiddenIds = ['hidden-stack', 'hidden-grid', 'hidden-cluster', 'hidden-button'];
for (const id of hiddenIds) {
  test(`#${id} with hidden is display: none, also after a page rule display: flex`, async ({ page }) => {
    await expect(page.locator(`#${id}`)).toHaveCSS('display', 'none');
    await injectStyle(page, '#hidden-stack, #hidden-grid, #hidden-cluster, #hidden-button { display: flex; }');
    await expect(page.locator(`#${id}`)).toHaveCSS('display', 'none');
  });
}

// Flow "Nested gap": the inline --gap on the stack does not reach the cluster.
test('a cluster in a stack with --gap: var(--space-7) keeps its own 12px gap', async ({ page }) => {
  await expect(page.locator('#outer-stack')).toHaveCSS('row-gap', '32px');
  await expect(page.locator('#inner-cluster')).toHaveCSS('column-gap', '12px');
  await expect(page.locator('#inner-cluster')).toHaveCSS('row-gap', '12px');
});

const gapDefaults = [
  { id: 'default-stack', gap: '16px' },
  { id: 'default-cluster', gap: '12px' },
  { id: 'default-grid', gap: '8px' },
];
for (const { id, gap } of gapDefaults) {
  test(`#${id} has the default gap ${gap}`, async ({ page }) => {
    await expect(page.locator(`#${id}`)).toHaveCSS('row-gap', gap);
    await expect(page.locator(`#${id}`)).toHaveCSS('column-gap', gap);
  });
}

test('the page heading cluster takes its 16px gap from the inline --gap', async ({ page }) => {
  await expect(page.locator('[data-page-heading]')).toHaveCSS('column-gap', '16px');
});

// data-hide: the viewport range of each value, as 1.x hidden-xs and hidden-md-greater.
const hideCases = [
  { id: 'hide-xs', width: 375, display: 'none' },
  { id: 'hide-xs', width: 576, display: 'none' },
  { id: 'hide-xs', width: 768, display: 'block' },
  { id: 'hide-md-up', width: 768, display: 'block' },
  { id: 'hide-md-up', width: 992, display: 'block' },
  { id: 'hide-md-up', width: 993, display: 'none' },
  { id: 'hide-md-up', width: 1280, display: 'none' },
];
for (const { id, width, display } of hideCases) {
  test(`#${id} is display: ${display} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(`#${id}`)).toHaveCSS('display', display);
  });
}

test('data-hide="print" is block on screen and none in print', async ({ page }) => {
  await expect(page.locator('#hide-print')).toHaveCSS('display', 'block');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#hide-print')).toHaveCSS('display', 'none');
});

test('data-hide="xs" still hides after a page rule display: block', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await injectStyle(page, '#hide-xs { display: block; }');
  await expect(page.locator('#hide-xs')).toHaveCSS('display', 'none');
});

// The shell header: padding of its 1.x inner row (padding-y-12, padding-x-24, padding-x-16-xs).
const headerCases = [
  { width: 375, padding: '12px 16px' },
  { width: 576, padding: '12px 16px' },
  { width: 577, padding: '12px 24px' },
  { width: 768, padding: '12px 24px' },
  { width: 1280, padding: '12px 24px' },
];
for (const { width, padding } of headerCases) {
  test(`the shell header has padding ${padding} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const header = page.locator('.shell > header');
    await expect(header).toHaveCSS('padding', padding);
    await expect(header).toHaveCSS('column-gap', '12px');
    await expect(header).toHaveCSS('row-gap', '12px');
    await expect(header).toHaveCSS('position', 'sticky');
    await expect(header).toHaveCSS('top', '0px');
    await expect(header).toHaveCSS('z-index', '2');
    await expect(header).toHaveCSS('height', '65px');
  });
}

test('the shell header stays at the top of the viewport after a scroll', async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
  await expect(page.locator('.shell > header')).toHaveCSS('position', 'sticky');
  expect((await page.locator('.shell > header').boundingBox()).y).toBe(0);
});

// main: padding-y-32 padding-y-20-xs of the 1.x page container.
const mainCases = [
  { width: 375, padding: '20px' },
  { width: 576, padding: '20px' },
  { width: 577, padding: '32px' },
  { width: 768, padding: '32px' },
  { width: 1280, padding: '32px' },
];
for (const { width, padding } of mainCases) {
  test(`main has block padding ${padding} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('.shell > main')).toHaveCSS('padding-top', padding);
    await expect(page.locator('.shell > main')).toHaveCSS('padding-bottom', padding);
  });
}

// A skip link: hidden until it has the focus, then above the sticky header.
// Bundled WebKit does not move the focus to a link on Tab, as Safari. Alt+Tab does.
test('a visually-hidden link shows on focus and leads to the content below the header', async ({ page, browserName }) => {
  await page.evaluate(() => {
    document.querySelector('.shell > main').id = 'content';
    document.body.insertAdjacentHTML('afterbegin', '<a class="visually-hidden" href="#content" data-variant="secondary">Skip to content</a>');
  });
  const link = page.getByRole('link', { name: 'Skip to content' });
  const header = page.locator('.shell > header');
  const start = await header.boundingBox();
  expect(await link.boundingBox()).toMatchObject({ width: 1, height: 1 });

  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(link).toBeFocused();
  const box = await link.boundingBox();
  expect(box).toMatchObject({ x: 8, y: 8, height: 40 });
  expect(box.width).toBeGreaterThan(100);
  expect(await header.boundingBox()).toEqual(start);
  expect(await link.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2) === el;
  })).toBe(true);

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#content$/);
  const { y, height } = await header.boundingBox();
  expect((await page.locator('.shell > main > *').first().boundingBox()).y).toBeGreaterThanOrEqual(y + height);
});

test('the shell is a grid with a 100vh minimum height', async ({ page }) => {
  const shell = page.locator('div.shell');
  await expect(shell).toHaveCSS('display', 'grid');
  await expect(shell).toHaveCSS('min-height', '900px');
});

test('main.center is 1320px wide at most with 24px inline padding', async ({ page }) => {
  await expect(page.locator('.shell > main')).toHaveCSS('max-width', '1320px');
  await expect(page.locator('.shell > main')).toHaveCSS('padding-left', '24px');
  await expect(page.locator('.shell > main')).toHaveCSS('padding-right', '24px');
});

test('center with data-width="narrow" is 960px wide at most', async ({ page }) => {
  await expect(page.locator('#narrow')).toHaveCSS('max-width', '960px');
});

// grid: two columns when the row has room for two 24rem columns. At 1280px the
// 1232px row has room for three, and auto-fit collapses the empty third track to 0px.
test('two panels in a grid share a top edge at 1280px', async ({ page }) => {
  await expect(page.locator('#panel-grid')).toHaveCSS('grid-template-columns', '612px 612px 0px');
  const a = await page.locator('#panel-a').boundingBox();
  const b = await page.locator('#panel-b').boundingBox();
  expect(b.y).toBe(a.y);
  expect(a.x).toBe(24);
  expect(b.x).toBe(644);
});

test('two panels in a grid are stacked at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(page.locator('#panel-grid')).toHaveCSS('grid-template-columns', '327px');
  const a = await page.locator('#panel-a').boundingBox();
  const b = await page.locator('#panel-b').boundingBox();
  expect(a.x).toBe(24);
  expect(b.x).toBe(24);
});
