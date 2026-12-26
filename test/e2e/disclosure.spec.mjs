// Behaviour of the disclosure components: tabs, bulk bar, accordion, search and
// hover reveal (bfb1435:docs/plan.md sections 7.10, 7.11, 7.13, 7.14, 9 and 11.5).
// Expected values are literals, measured in the three bundled engines. The page
// is test/fixtures/2x/disclosure.html. Every evaluate is synchronous, because a
// promise evaluate never settles in Firefox with JavaScript off.
import { test } from '@playwright/test';
import { renderedValue } from '../support/contrast.mjs';
import { decodePng } from '../support/png.mjs';
import { applyThemeFile, blockRemote, dist, expect, iconBox, injectStyle, openPage, pageOptions, pageUrl, prependStyle } from '../support/styles.mjs';

test.use(pageOptions);

const url = pageUrl('disclosure');

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, url);
});

const panel = (page, n) => page.locator(`.tabs > section:nth-of-type(${n})`).first();
const pseudo = (page, selector, pseudoElement, property) =>
  page.evaluate(
    ({ selector, pseudoElement, property }) =>
      getComputedStyle(document.querySelector(selector), pseudoElement).getPropertyValue(property),
    { selector, pseudoElement, property },
  ).then((value) => renderedValue(property, value));
const focusRing = 'rgb(54, 19, 134)'; // --color-focus-ring, hsl(258, 75%, 30%), in the light theme

// Flow "Tabs".
test.describe('tabs', () => {
  test('at load panel 1 shows and panels 2 to 4 are hidden', async ({ page }) => {
    await expect(panel(page, 1)).toHaveCSS('display', 'block');
    await expect(panel(page, 2)).toHaveCSS('display', 'none');
    await expect(panel(page, 3)).toHaveCSS('display', 'none');
    await expect(panel(page, 4)).toHaveCSS('display', 'none');
  });

  test('a click on Overdue shows panel 2 and hides panel 1', async ({ page }) => {
    await page.locator('#tab-overdue').click();
    await expect(panel(page, 2)).toHaveCSS('display', 'block');
    await expect(panel(page, 1)).toHaveCSS('display', 'none');
  });

  test('with no tab chosen panel 1 shows', async ({ page }) => {
    await page.evaluate(() => (document.querySelector('input[name="status"]:checked').checked = false));
    await expect(panel(page, 1)).toHaveCSS('display', 'block');
    await expect(panel(page, 2)).toHaveCSS('display', 'none');
  });

  test('a row of 13 tabs with tab 13 chosen shows no panel', async ({ page }) => {
    await page.evaluate(() => {
      const tabs = '<label><input type="radio" name="many">Tab</label>'.repeat(12) + '<label><input type="radio" name="many" checked>Tab 13</label>';
      const sections = '<section><p>Panel</p></section>'.repeat(13);
      document.querySelector('main').insertAdjacentHTML('beforeend', `<div class="tabs" id="many"><div role="radiogroup" aria-label="Many">${tabs}</div>${sections}</div>`);
    });
    expect(
      await page.evaluate(() => [...document.querySelectorAll('#many > section')].filter((s) => getComputedStyle(s).display !== 'none').length),
    ).toBe(0);
  });

  test('a keyboard focus on a tab draws a 2px outline in the focus ring colour, also on the top edge of the label', async ({ page }) => {
    // Bundled WebKit does not Tab to a radio. A key press before a script focus
    // makes the focus a keyboard focus in all three engines.
    await page.keyboard.press('Shift');
    await page.locator('#tab-overdue').focus();
    const tab = page.locator('.tabs label:has(#tab-overdue)');
    await expect(tab).toHaveColor('outline-color', focusRing);
    await expect(tab).toHaveCSS('outline-style', 'solid');
    await expect(tab).toHaveCSS('outline-width', '2px');
    await expect(tab).toHaveCSS('outline-offset', '-2px');
    expect(decodePng(await tab.screenshot()).colorAt(10, 1)).toBe(focusRing);
  });

  // D2 B in bfb1435:docs/ux-fix-plan.md: a server-rendered page uses links in a nav row, and the URL holds the chosen tab.
  test.describe('link tabs', () => {
    const look = ['color', 'border-bottom-color', 'border-bottom-width', 'font-weight', 'padding-top', 'padding-bottom', 'text-decoration-line', 'white-space'];
    const tabLook = async (page, selector) => {
      const values = await page.evaluate(({ selector, look }) => {
        const style = getComputedStyle(document.querySelector(selector));
        return look.map((property) => style.getPropertyValue(property));
      }, { selector, look });
      return values.map((value, i) => renderedValue(look[i], value));
    };

    test.beforeEach(async ({ page }) => {
      await page.evaluate(() => {
        document.querySelector('main').insertAdjacentHTML(
          'beforeend',
          '<div class="tabs" id="links"><nav aria-label="Invoices"><a href="#all" id="link-all" aria-current="page">All <span>12</span></a><a href="#overdue" id="link-overdue">Overdue <span>3</span></a></nav><section><p>The list</p></section></div>',
        );
      });
    });

    test('the current link has the look of the chosen radio tab', async ({ page }) => {
      expect(await tabLook(page, '#link-all')).toEqual(await tabLook(page, '.tabs label:has(> input[checked])'));
      expect(await tabLook(page, '#link-all')).toEqual(['rgb(118, 73, 223)', 'rgb(118, 73, 223)', '2px', '600', '12px', '12px', 'none', 'nowrap']);
    });

    test('another link has the look of an unchosen radio tab', async ({ page }) => {
      expect(await tabLook(page, '#link-overdue')).toEqual(await tabLook(page, '.tabs label:has(#tab-overdue)'));
      expect(await tabLook(page, '#link-overdue')).toEqual(['rgb(84, 91, 109)', 'rgba(0, 0, 0, 0)', '2px', '600', '12px', '12px', 'none', 'nowrap']);
    });

    test('the row scrolls sideways with a gap, and the count has the label count look', async ({ page }) => {
      await expect(page.locator('#links > nav')).toHaveCSS('display', 'flex');
      await expect(page.locator('#links > nav')).toHaveCSS('column-gap', '24px');
      await expect(page.locator('#links > nav')).toHaveCSS('border-bottom-width', '1px');
      await expect(page.locator('#links > nav')).toHaveCSS('overflow-x', 'auto');
      await expect(page.locator('#link-all > span')).toHaveCSS('font-weight', '500');
      await expect(page.locator('#link-all > span')).toHaveCSS('margin-left', '4px');
    });

    test('a keyboard focus on a link draws a 2px outline in the focus ring colour, also on the top edge of the link', async ({ page }) => {
      await page.keyboard.press('Shift');
      await page.locator('#link-overdue').focus();
      await expect(page.locator('#link-overdue')).toHaveColor('outline-color', focusRing);
      await expect(page.locator('#link-overdue')).toHaveCSS('outline-style', 'solid');
      await expect(page.locator('#link-overdue')).toHaveCSS('outline-width', '2px');
      await expect(page.locator('#link-overdue')).toHaveCSS('outline-offset', '-2px');
      expect(decodePng(await page.locator('#link-overdue').screenshot()).colorAt(10, 1)).toBe(focusRing);
    });

    test('the section shows, because no radio is chosen', async ({ page }) => {
      await expect(page.locator('#links > section')).toHaveCSS('display', 'block');
    });
  });
});

// Flow "Bulk bar".
test('a checked row checkbox shows the bulk bar and hides the toolbar, and unchecking reverses it', async ({ page }) => {
  const bar = page.locator('.tabs [data-show="on"]');
  const toolbar = page.locator('.tabs [data-show="off"]');
  await expect(bar).toHaveCSS('display', 'none');
  await expect(toolbar).toHaveCSS('display', 'flex');
  await page.getByRole('checkbox', { name: 'Select INV-0149' }).check();
  await expect(bar).toHaveCSS('display', 'flex');
  await expect(toolbar).toHaveCSS('display', 'none');
  await page.getByRole('checkbox', { name: 'Select INV-0149' }).uncheck();
  await expect(bar).toHaveCSS('display', 'none');
  await expect(toolbar).toHaveCSS('display', 'flex');
});

// Flow "On narrow".
test.describe('on-narrow', () => {
  const part = (page) => page.locator('[data-show="on-narrow"]');

  test('at 375px the part hides until its checkbox is checked', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await expect(part(page)).toHaveCSS('display', 'none');
    await page.getByRole('checkbox', { name: 'Contents' }).check();
    await expect(part(page)).toHaveCSS('display', 'block');
  });

  test('at 375px the part shows when the page opens at its target', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await openPage(page, `${url}#narrow-target`);
    await expect(part(page)).toHaveCSS('display', 'block');
  });

  test('at 1280px the part shows', async ({ page }) => {
    await expect(part(page)).toHaveCSS('display', 'block');
  });
});

// Flow "Label toggle".
test.describe('label toggle', () => {
  test('a click swaps Save for Saved', async ({ page }) => {
    await expect(page.getByText('Save', { exact: true })).toBeVisible();
    await expect(page.getByText('Saved', { exact: true })).toBeHidden();
    await page.getByRole('checkbox', { name: 'Save' }).click();
    await expect(page.getByText('Save', { exact: true })).toBeHidden();
    await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  });

  test('a keyboard focus rings the label in the focus ring colour', async ({ page }) => {
    await page.keyboard.press('Shift');
    await page.getByRole('checkbox', { name: 'Save' }).focus();
    const label = page.locator('label.toggle');
    await expect(label).toHaveColor('outline-color', focusRing);
    await expect(label).toHaveCSS('outline-style', 'solid');
    await expect(label).toHaveCSS('outline-width', '2px');
    await expect(label).toHaveCSS('border-top-left-radius', '4px');
  });
});

// Flow "Accordion".
test.describe('accordion', () => {
  const items = (page) => page.locator('details[name="faq"]');
  const open = (page) => page.evaluate(() => [...document.querySelectorAll('details[name="faq"]')].map((d) => d.open));

  test('opening item 2 closes item 1', async ({ page }) => {
    await items(page).nth(0).locator('summary').click();
    expect(await open(page)).toEqual([true, false]);
    await items(page).nth(1).locator('summary').click();
    expect(await open(page)).toEqual([false, true]);
  });

  test('the chevron is a 20px mask, the size of the 1.x icon-20, that turns 180 degrees while open', async ({ page }) => {
    const summary = 'details[name="faq"] > summary';
    expect(await pseudo(page, summary, '::after', 'width')).toBe('20px');
    expect(await pseudo(page, summary, '::after', 'height')).toBe('20px');
    expect(await pseudo(page, summary, '::after', 'mask-size')).toBe('20px auto');
    expect(await pseudo(page, summary, '::after', 'mask-image')).toContain('data:image/svg+xml;base64');
    expect(await pseudo(page, summary, '::after', 'transform')).toBe('none');
    await page.locator(summary).first().click();
    expect(await pseudo(page, summary, '::after', 'transform')).toBe('matrix(-1, 0, 0, -1, 0, 0)');
  });

  // The parity test skips these heights: its 1.x baseline draws the blocked icon
  // font as the text "expand_more", which wraps the question to 3 lines.
  test('at 375px the question wraps to 2 lines: the summary is 64px and the item 65px tall', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await expect(page.locator('details[name="faq"]:first-of-type > summary')).toHaveCSS('height', '64px');
    await expect(page.locator('details[name="faq"]:first-of-type')).toHaveCSS('height', '65px');
  });

  test('the chevron has no transition with reduced motion, and 0.2s without', async ({ page }) => {
    // Measured: without this reload, the switch to no-preference below does not
    // reach the pseudo-element in any of the three engines.
    await page.reload();
    expect(await pseudo(page, 'details[name="faq"] > summary', '::after', 'transition-duration')).toBe('0s');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await pseudo(page, 'details[name="faq"] > summary', '::after', 'transition-duration')).toBe('0.2s');
    expect(await pseudo(page, 'details[name="faq"] > summary', '::after', 'transition-property')).toBe('transform');
  });

  test('a summary with data-show parts draws no chevron and swaps Hide for Show', async ({ page }) => {
    expect(await pseudo(page, '#open-details > summary', '::after', 'content')).toBe('none');
    await expect(page.locator('#open-details [data-show="open"]')).toBeVisible();
    await expect(page.locator('#open-details [data-show="closed"]')).toBeHidden();
    await page.locator('#open-details > summary').click();
    await expect(page.locator('#open-details [data-show="open"]')).toBeHidden();
    await expect(page.locator('#open-details [data-show="closed"]')).toBeVisible();
  });
});

// Flow "Search".
test.describe('search', () => {
  const input = (page) => page.getByRole('searchbox', { name: 'Search invoices and clients' });
  const close = (page) => page.locator('button[aria-label="Close search"]');
  const search = '.shell > header search';
  const readSearch = (page) =>
    page.evaluate(() => {
      const box = document.querySelector('.shell > header search').getBoundingClientRect();
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    });

  test('at 375px focus fills the screen, shows the close button and locks the page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await expect(close(page)).toHaveCSS('display', 'none');
    await input(page).click();
    expect(await readSearch(page)).toEqual({ x: 0, y: 0, width: 375, height: 900 });
    await expect(page.locator(search)).toHaveCSS('position', 'fixed');
    await expect(close(page)).toHaveCSS('display', 'flex');
    await expect(close(page)).toHaveCSS('position', 'fixed');
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    await expect(page.locator(`${search} > [data-show="focus"]`)).toHaveCSS('position', 'static');
    await expect(page.locator(`${search} > [data-show="focus"]`)).toHaveCSS('padding', '8px');
    await expect(page.locator(`${search} > [data-show="focus"]`)).toHaveCSS('margin-top', '8px');
  });

  test('at 375px a click on the close button returns the header', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await input(page).click();
    await close(page).click();
    await expect(page.locator(search)).toHaveCSS('position', 'relative');
    await expect(close(page)).toHaveCSS('display', 'none');
    expect(await page.evaluate(() => document.querySelector('.shell > header search').contains(document.activeElement))).toBe(false);
  });

  test('at 1280px the close button and the panel stay hidden while the field has focus', async ({ page }) => {
    await input(page).click();
    await expect(input(page)).toBeFocused();
    await expect(close(page)).toHaveCSS('display', 'none');
    await expect(page.locator(`${search} > [data-show="focus"]`)).toHaveCSS('display', 'none');
  });

  test('the panel is hidden while the search has no focus', async ({ page }) => {
    await expect(page.locator(`${search} > [data-show="focus"]`)).toHaveCSS('display', 'none');
  });

  // Esc cannot hide a panel that the focus shows, so outside the shell header
  // the panel shows in the flow and covers no content.
  test('a panel in a search outside the header shows in the flow', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Filter invoices' }).focus();
    const panel = page.locator('.tabs search > [data-show="focus"]');
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS('position', 'static');
  });

  test('the icon is 40px wide, and 32px wide beside a small field', async ({ page }) => {
    expect(await pseudo(page, `${search} form`, '::before', 'width')).toBe('40px');
    expect(await pseudo(page, `.tabs search form`, '::before', 'width')).toBe('32px');
  });
});

// Flow "Hover reveal" (change 2).
test.describe('hover reveal', () => {
  const part = '#hover-demo > [data-show="hover"]';

  test('with a mouse the part hides until hover or keyboard focus', async ({ page }) => {
    await expect(page.locator(part)).toHaveCSS('display', 'none');
    await page.locator('#hover-demo').hover();
    await expect(page.locator(part)).toHaveCSS('display', 'block');
    await page.mouse.move(0, 0);
    await expect(page.locator(part)).toHaveCSS('display', 'none');
    await page.getByRole('button', { name: 'Sort: Latest' }).focus();
    await expect(page.locator(part)).toHaveCSS('display', 'block');
  });

  test.describe('with touch', () => {
    test.use({ hasTouch: true });

    test('the part shows without a tap', async ({ page }) => {
      expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
      await expect(page.locator(part)).toHaveCSS('display', 'block');
    });
  });
});

// Flow "Forced colours": the system colours of each engine. Bundled WebKit
// emulation does not replace author colours (measured in U4).
const forcedTabs = {
  chromium: { checked: 'rgba(5, 0, 73, 0.8)', unchecked: 'rgb(255, 255, 255)' },
  firefox: { checked: 'rgb(51, 153, 255)', unchecked: 'rgb(255, 255, 255)' },
  webkit: { checked: 'rgba(128, 188, 254, 0.6)', unchecked: 'rgb(255, 255, 255)' },
};

// The outline colour of a focused tab label and a focused toggle label.
const forcedFocus = {
  chromium: 'rgb(0, 0, 0)',
  firefox: 'rgb(0, 0, 0)',
  webkit: 'rgb(54, 19, 134)',
};

test.describe('with forced colours', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
  });

  test('a focused tab draws a solid 2px outline on its label', async ({ page, browserName }) => {
    await page.locator('#tab-overdue').focus();
    await expect(page.locator('.tabs label:has(#tab-overdue)')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('.tabs label:has(#tab-overdue)')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('.tabs label:has(#tab-overdue)')).toHaveColor('outline-color', forcedFocus[browserName]);
  });

  test('a focused toggle draws a solid 2px outline on its label', async ({ page, browserName }) => {
    await page.locator('label.toggle input').focus();
    await expect(page.locator('label.toggle')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('label.toggle')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('label.toggle')).toHaveColor('outline-color', forcedFocus[browserName]);
  });

  test('the checked tab and an unchecked tab draw their bottom borders in other colours', async ({ page, browserName }) => {
    await expect(page.locator('.tabs label:has(> input[checked])')).toHaveColor('border-bottom-color', forcedTabs[browserName].checked);
    await expect(page.locator('.tabs label:has(#tab-overdue)')).toHaveColor('border-bottom-color', forcedTabs[browserName].unchecked);
  });

  test('a link tab draws its bottom border in Canvas, and the current link in Highlight', async ({ page, browserName }) => {
    await page.evaluate(() => {
      document.querySelector('main').insertAdjacentHTML(
        'beforeend',
        '<div class="tabs" id="links"><nav aria-label="Invoices"><a href="#all" id="link-all" aria-current="page">All</a><a href="#overdue" id="link-overdue">Overdue</a></nav><section><p>The list</p></section></div>',
      );
    });
    await expect(page.locator('#link-all')).toHaveColor('border-bottom-color', forcedTabs[browserName].checked);
    await expect(page.locator('#link-overdue')).toHaveColor('border-bottom-color', forcedTabs[browserName].unchecked);
  });

  test('the chevron and the search icon draw in CanvasText', async ({ page }) => {
    expect(await pseudo(page, 'details[name="faq"] > summary', '::after', 'background-color')).toBe('rgb(0, 0, 0)');
    expect(await pseudo(page, '.shell > header search form', '::before', 'background-color')).toBe('rgb(0, 0, 0)');
  });
});

// The header search as a popover (bfb1435:docs/ux-fix-plan.md, U8): the kit styles it, a page needs only markup.
test.describe('search popover in the shell header', () => {
  const popoverUrl = pageUrl('search-popover');
  const opener = (page) => page.getByRole('button', { name: 'Search', exact: true });
  const closer = (page) => page.getByRole('button', { name: 'Close search', exact: true });
  const search = (page) => page.locator('header search');
  const boxOf = (locator) =>
    locator.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [box.x, box.y, box.width, box.height].map(Math.round);
    });

  test.beforeEach(async ({ page }) => {
    await openPage(page, popoverUrl);
    await prependStyle(page, `@layer icons { ${iconBox} }`);
  });

  test('a stacked mobile search stays out of the tab order while closed', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await search(page).evaluate(el => el.classList.add('stack'));
    expect(await search(page).isVisible()).toBe(false);
    await opener(page).press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(page.getByRole('button', { name: 'Account' })).toBeFocused();
    await opener(page).click();
    await expect(closer(page)).toBeVisible();
    await closer(page).click();
    await expect(search(page)).toBeHidden();
  });

  test('the inline header search hides recent searches inside the form', async ({ page }) => {
    await search(page).evaluate(el => el.querySelector('form').append(el.querySelector('[data-show]')));
    await page.getByRole('searchbox').focus();
    expect(await page.getByText('Recent searches').isVisible()).toBe(false);
  });

  test('at 375px after a scroll a click on Search opens the search over the whole screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => window.scrollTo(0, 2000));
    await opener(page).click();
    expect(await boxOf(search(page))).toEqual([0, 0, 375, 812]);
    await expect(search(page)).toHaveCSS('position', 'fixed');
  });

  test('at 375px the open search shows the Close search button, locks the html element, and Close search closes it', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await opener(page).click();
    expect(await boxOf(closer(page))).toEqual([4, 8, 40, 40]);
    expect(await boxOf(page.getByRole('searchbox', { name: 'Search invoices and clients' }))).toEqual([44, 8, 319, 40]);
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    await closer(page).click();
    await expect(search(page)).toBeHidden();
    await expect(page.locator('html')).toHaveCSS('overflow', 'visible');
  });

  // The padding of search:focus-within must not move the field under the Close search button.
  test('at 375px with the focus in the field the field still starts after the Close search button', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await opener(page).click();
    const field = page.getByRole('searchbox', { name: 'Search invoices and clients' });
    await field.click();
    await expect(field).toBeFocused();
    expect(await boxOf(field)).toEqual([44, 8, 319, 40]);
  });

  test('at 375px the open search shows the recent searches in the flow with their padding', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await opener(page).click();
    await page.getByRole('searchbox', { name: 'Search invoices and clients' }).focus();
    const panel = page.locator('header search > [data-show="focus"]');
    await expect(panel).toHaveCSS('position', 'static');
    await expect(panel).toHaveCSS('padding', '8px');
  });

  test('at 800px the search is inline and has no Search or Close search button', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(opener(page)).toBeHidden();
    await expect(closer(page)).toBeHidden();
    await expect(search(page)).toHaveCSS('display', 'block');
    expect(await boxOf(search(page))).toEqual([24, 12, 480, 40]);
  });

  test('at 1280px the search is inline and has no Search or Close search button', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(opener(page)).toBeHidden();
    await expect(closer(page)).toBeHidden();
    await expect(search(page)).toHaveCSS('display', 'block');
    expect(await boxOf(search(page))).toEqual([24, 12, 480, 40]);
  });

  test('at 800px a page rule without a layer does not show the Search button', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 });
    await injectStyle(page, 'button { display: inline-flex; }');
    await expect(opener(page)).toBeHidden();
  });

  test('at 375px in the dark theme the open search has the dark base background and the dark text colour', async ({ page }) => {
    await applyThemeFile(page, dist, 'themes/dark.css');
    await page.setViewportSize({ width: 375, height: 812 });
    await opener(page).click();
    await expect(search(page)).toHaveColor('background-color', 'rgb(36, 36, 39)');
    await expect(search(page)).toHaveColor('color', 'rgb(244, 244, 245)');
  });

  const focused = (page) =>
    page.evaluate(() => (document.activeElement === document.body ? 'BODY' : document.activeElement.getAttribute('aria-label')));

  // While the search is open, the kit hides the page behind it from Tab and from
  // assistive technology. The opener stays, so Esc can return the focus to it.
  test('at 375px the open search leaves only the opener and the search in the accessibility tree', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await opener(page).click();
    expect(await page.locator('html').ariaSnapshot()).toBe(`- document:
  - banner:
    - button "Search"
    - search:
      - button "Close search"
      - searchbox "Search invoices and clients"`);
  });

  // Bundled WebKit, as Safari, does not Tab to buttons, so there the cycle comes back to the field.
  const tabBack = { chromium: 'Search', firefox: 'Search invoices and clients', webkit: 'Search invoices and clients' };

  test('at 375px Tab after the last recent search leaves the page, then comes back into the search', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await opener(page).click();
    await page.getByRole('searchbox', { name: 'Search invoices and clients' }).focus();
    await page.locator('header search a').last().focus();
    await page.keyboard.press('Tab');
    const first = await focused(page);
    await page.keyboard.press('Tab');
    expect([first, await focused(page)]).toEqual(['BODY', tabBack[browserName]]);
  });
});

// Plan section 5.5 permits body class="shell". The page behind the open search must lock there too.
test.describe('search with the shell on the body', () => {
  const bodyUrl = pageUrl('shell-body');
  const scrollY = (page) => page.evaluate(() => window.scrollY);

  test.beforeEach(async ({ page }) => {
    await openPage(page, bodyUrl);
    await page.setViewportSize({ width: 375, height: 900 });
  });

  test('at 375px, without focus, a wheel scrolls the page', async ({ page }) => {
    await page.mouse.move(187, 450);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => scrollY(page)).toBe(300);
  });

  test('at 375px focus on the search locks the html element and the page does not scroll', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Search invoices and clients' }).click();
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    await page.mouse.move(187, 450);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(0);
  });
});

test('radio options in a tab panel stay visible and independent of the tab row', async ({ page }) => {
  await panel(page, 1).evaluate(el => el.insertAdjacentHTML('beforeend', `
    <div role="radiogroup" aria-label="Terms">
      <label><input type="radio" name="terms" checked>Today</label>
      <label><input type="radio" name="terms">Tomorrow</label>
    </div>`));
  const today = page.getByRole('radio', { name: 'Today' });
  await expect(today).toHaveCSS('opacity', '1');
  await expect(today).toHaveCSS('width', '20px');
  await today.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Tomorrow' })).toBeChecked();
  await expect(panel(page, 1)).toBeVisible();
});
