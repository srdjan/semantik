// A part with data-show="late" is absent until the time in --late, and a part with
// data-show="early" is absent after it. The server knows the time, and the page has no script.
// The tests run with reduced motion (pageOptions), because nothing moves. They do not use
// openPage, which turns each animation off. Every evaluate is synchronous, because a promise
// evaluate never settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { blockRemote, injectStyle, pageOptions, pageUrl } from '../support/styles.mjs';

test.use({ ...pageOptions, viewport: { width: 375, height: 900 } });

const parts = (time) => `
  <section id="timed" class="stack"${time ? ` style="--late: ${time}"` : ''}>
    <button type="button" id="before">Before</button>
    <p id="early" data-show="early">Updated at 14:05</p>
    <p id="late" data-show="late" style="white-space: nowrap">The numbers of this page can be old now. <a id="again" href="#again">Load them again</a></p>
    <button type="button" id="after">After</button>
  </section>`;

const open = async (page, html) => {
  await blockRemote(page);
  await page.goto(pageUrl('foundations'), { waitUntil: 'load' });
  await page.evaluate((text) => document.querySelector('main').insertAdjacentHTML('afterbegin', text), html);
};

const top = (page, selector) => page.locator(selector).evaluate((el) => el.getBoundingClientRect().top);
const bottom = (page, selector) => page.locator(selector).evaluate((el) => el.getBoundingClientRect().bottom);
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const focusAfterTab = async (page, browserName) => {
  await page.locator('#before').focus();
  // Safari moves the focus to a link with Option+Tab.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  return page.evaluate(() => document.activeElement.id);
};

test('a late part is absent until its time, and an early part is absent after it', async ({ page, browserName }) => {
  await open(page, parts('3s'));
  const section = page.locator('#timed');

  // Before the time: the late part has no place in the layout, the tree or the Tab order.
  await expect(page.locator('#late')).toBeHidden();
  await expect(page.locator('#early')).toBeVisible();
  const gap = await section.evaluate((el) => parseFloat(getComputedStyle(el).rowGap));
  expect(await top(page, '#after') - await bottom(page, '#early')).toBe(gap);
  expect(await sideways(page)).toBe(0);
  expect(await section.ariaSnapshot()).toBe('- button "Before"\n- paragraph: Updated at 14:05\n- button "After"');
  expect(await focusAfterTab(page, browserName)).toBe('after');

  // After the time: the parts change places, and the link works.
  await expect(page.locator('#late')).toBeVisible();
  await expect(page.locator('#early')).toBeHidden();
  expect(await top(page, '#after') - await bottom(page, '#late')).toBe(gap);
  expect(await top(page, '#late') - await bottom(page, '#before')).toBe(gap);
  expect(await section.ariaSnapshot()).toContain('- link "Load them again"');
  expect(await section.ariaSnapshot()).not.toContain('Updated at 14:05');
  expect(await focusAfterTab(page, browserName)).toBe('again');
  await page.keyboard.press('Enter');
  expect(new URL(page.url()).hash).toBe('#again');
});

test('Tab skips a nested button with explicit visibility until its late part appears', async ({ page, browserName }) => {
  await open(page, `
    <button id="before">Before</button>
    <div id="late" data-show="late" style="--late: 3s"><span><button id="retry">Retry</button></span></div>
    <button id="after">After</button>`);
  await injectStyle(page, '#retry { visibility: visible }');
  expect(await focusAfterTab(page, browserName)).toBe('after');
  await expect(page.locator('#late')).toBeVisible();
  expect(await focusAfterTab(page, browserName)).toBe('retry');
});

test('without --late the time is zero', async ({ page }) => {
  await open(page, parts(null));
  await expect(page.locator('#late')).toBeVisible();
  await expect(page.locator('#early')).toBeHidden();
});

test('page CSS without a layer does not show a late part before its time', async ({ page }) => {
  await open(page, parts('30s'));
  await injectStyle(page, '[data-show] { display: flex; visibility: visible; position: static; max-block-size: none; }');
  await expect(page.locator('#late')).toBeHidden();
  expect(await top(page, '#after') - await bottom(page, '#early')).toBe(
    await page.locator('#timed').evaluate((el) => parseFloat(getComputedStyle(el).rowGap)));
});
