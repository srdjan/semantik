// Behaviour of the overlays: dialog, menu, drawer, toast, tooltip and reduced
// motion (bfb1435:docs/plan.md sections 7.2, 7.9, 7.17, 9 and 11.5). Expected values are
// literals, measured in the three bundled engines. The page is
// test/fixtures/2x/overlays.html. Every evaluate is synchronous, because a
// promise evaluate never settles in Firefox with JavaScript off.
import { test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { parseColor, renderedValue } from '../support/contrast.mjs';
import { decodePng } from '../support/png.mjs';
import { applyThemeFile, blockRemote, dist, expect, injectStyle, openPage, pageOptions, pageUrl, prependStyle, themes } from '../support/styles.mjs';

const referenceDoc = readFileSync(new URL('../../docs/reference.md', import.meta.url), 'utf8');
const recipeCss = (marker) =>
  [...referenceDoc.matchAll(/<style>\n([\s\S]*?)<\/style>/g)]
    .map((match) => match[1])
    .find((css) => css.includes(`[${marker}]`)) ?? null;

test.use(pageOptions);

const url = pageUrl('overlays');

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
});

// The page with transitions off, at one width.
async function open(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await openPage(page, url);
}

// [left, top, right, bottom] of an element, rounded to whole pixels.
const rect = (page, selector) =>
  page.evaluate((sel) => {
    const box = document.querySelector(sel).getBoundingClientRect();
    return [box.left, box.top, box.right, box.bottom].map(Math.round);
  }, selector);
const style = (page, selector, property, pseudoElement = null) =>
  page.evaluate(
    ({ selector, property, pseudoElement }) => getComputedStyle(document.querySelector(selector), pseudoElement).getPropertyValue(property),
    { selector, property, pseudoElement },
  ).then((value) => renderedValue(property, value));
const button = (page, name) => page.getByRole('button', { name, exact: true });
const focusInside = (page, selector) =>
  page.evaluate((sel) => document.querySelector(sel).contains(document.activeElement), selector);
const activeName = (page) =>
  page.evaluate(() =>
    document.activeElement === document.body
      ? 'BODY'
      : (document.activeElement.getAttribute('aria-label') ?? document.activeElement.getAttribute('commandfor') ?? document.activeElement.textContent.trim()),
  );

// Flow "Dialog".
test.describe('dialog', () => {
  test('a click on New invoice opens the modal dialog with the focus inside it', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'New invoice').click();
    expect(await page.evaluate(() => document.querySelector('#new-invoice').matches(':modal'))).toBe(true);
    expect(await focusInside(page, '#new-invoice')).toBe(true);
  });

  test('Escape closes the dialog', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'New invoice').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#new-invoice')).toHaveCSS('display', 'none');
  });

  // Bundled WebKit does not focus a button on a click, as Safari. There the
  // focus returns to body, not to the button.
  const afterMouse = { chromium: 'new-invoice', firefox: 'new-invoice', webkit: 'BODY' };
  test('Escape after a click returns the focus to the opener, in WebKit to body', async ({ page, browserName }) => {
    await open(page, 1280);
    await button(page, 'New invoice').click();
    await page.keyboard.press('Escape');
    await expect.poll(() => activeName(page)).toBe(afterMouse[browserName]);
  });

  test('Escape after a keyboard open returns the focus to New invoice', async ({ page }) => {
    await open(page, 1280);
    await page.keyboard.press('Shift');
    await button(page, 'New invoice').focus();
    await page.keyboard.press('Enter');
    expect(await focusInside(page, '#new-invoice')).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(() => activeName(page)).toBe('new-invoice');
  });

  test('at 375px the open dialog is a sheet at the lower edge, as tall as its content', async ({ page }) => {
    await open(page, 375);
    await button(page, 'New invoice').click();
    const [, top, , bottom] = await rect(page, '#new-invoice section');
    expect(bottom - top).toBeLessThan(300);
    expect(await rect(page, '#new-invoice')).toEqual([0, 900 - (bottom - top), 375, 900]);
    expect(await style(page, '#new-invoice', 'border-top-left-radius')).toBe('12px');
    expect(await style(page, '#new-invoice', 'border-bottom-left-radius')).toBe('0px');
  });

  test('on a phone screen lower than its content, the dialog fills the screen and scrolls to its last button', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 150 });
    await openPage(page, url);
    await page.locator('[commandfor="new-invoice"][command="show-modal"]').first().click();
    expect(await rect(page, '#new-invoice')).toEqual([0, 0, 375, 150]);
    const last = page.locator('#new-invoice footer button').last();
    await expect(last).not.toBeInViewport();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
  });

  test('at 1280px the open dialog is 512px wide and centred, with a 12px radius', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'New invoice').click();
    expect(await rect(page, '#new-invoice')).toEqual([384, 327, 896, 573]);
    expect(await style(page, '#new-invoice', 'border-top-left-radius')).toBe('12px');
  });

  test('the side panel is 400px wide and 900px tall at the end edge at 1280px', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'Filters').click();
    expect(await rect(page, '#filters')).toEqual([880, 0, 1280, 900]);
  });

  test('the side panel is 375px wide at 375px', async ({ page }) => {
    await open(page, 375);
    await button(page, 'Filters').click();
    expect(await rect(page, '#filters')).toEqual([0, 0, 375, 900]);
  });

  test('the open dialog holds no banner and no contentinfo landmark', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'New invoice').click();
    await expect(page.locator('#new-invoice')).toMatchAriaSnapshot(`
      - dialog "New invoice":
        - /children: deep-equal
        - heading "New invoice" [level=2]
        - button "Close"
        - text: Client
        - textbox "Client":
          - /placeholder: Brightline Studio
        - button "Cancel"
        - button "Save draft"
        - button "Send invoice"
    `);
  });

  test('the close icon is 20px, a header icon is 24px, and the Download link is a 32px square', async ({ page }) => {
    await open(page, 1280);
    expect(await style(page, '#new-invoice button[aria-label="Close"] > i', 'font-size')).toBe('20px');
    expect(await style(page, 'button[aria-label="Menu"] > i', 'font-size')).toBe('24px');
    expect(await style(page, '#tips a', 'width')).toBe('32px');
    expect(await style(page, '#tips a', 'height')).toBe('32px');
  });
});

// Flow "Menu".
test.describe('menu', () => {
  test('at 375px the account menu opens as a bottom sheet', async ({ page }) => {
    await open(page, 375);
    await button(page, 'Account').click();
    const [left, , right, bottom] = await rect(page, '#account');
    expect([left, right, bottom]).toEqual([12, 363, 888]);
  });

  test('at 1280px the account menu opens 4px below its button, end edges aligned', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'Account').click();
    expect(await rect(page, '[popovertarget="account"]')).toEqual([336, 12, 376, 52]);
    expect(await rect(page, '#account')).toEqual([156, 56, 376, 230]);
  });

  test('the export menu opens below its button with the end edges aligned', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'Export').click();
    expect(await rect(page, '#export')).toEqual([176, 141, 396, 231]);
  });

  test('the notifications panel is 340px wide at 1280px', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'Notifications, 3 new').click();
    expect(await style(page, '#notifications', 'width')).toBe('340px');
  });

  // The current row and the end of its icon. The row's 12px end padding puts the
  // icon's end 12px before the row's end. Firefox starts the row at x 353.57, and
  // the other engines at x 353.3, so the rounded values differ by 1px.
  const currentRange = {
    chromium: { row: [353, 182, 555, 218], iconEnd: 543 },
    firefox: { row: [354, 182, 556, 218], iconEnd: 544 },
    webkit: { row: [353, 182, 555, 218], iconEnd: 543 },
  };

  test('in the range menu the current item has weight 600 and the primary colour, with its icon at the end', async ({ page, browserName }) => {
    await open(page, 1280);
    await button(page, 'Last 90 days').click();
    expect(await style(page, '#range a[aria-current]', 'font-weight')).toBe('600');
    expect(await style(page, '#range a:not([aria-current])', 'font-weight')).toBe('400');
    expect(await style(page, '#range a[aria-current]', 'color')).toBe('rgb(118, 73, 223)');
    expect(await style(page, '#range a[aria-current] > i', 'color')).toBe('rgb(118, 73, 223)');
    expect(await rect(page, '#range a[aria-current]')).toEqual(currentRange[browserName].row);
    expect((await rect(page, '#range a[aria-current] > i'))[2]).toBe(currentRange[browserName].iconEnd);
  });
});

// Flow "Drawer".
test.describe('drawer', () => {
  test('at 1280px the closed popover is displayed, docked at x 0, 260px wide and 900px tall', async ({ page }) => {
    await open(page, 1280);
    expect(await page.evaluate(() => document.querySelector('#nav').matches(':popover-open'))).toBe(false);
    await expect(page.locator('#nav')).toHaveCSS('display', 'block');
    expect(await rect(page, '#nav')).toEqual([0, 0, 260, 900]);
  });

  test('at 1280px the drawer stays at the top when the page scrolls', async ({ page }) => {
    await open(page, 1280);
    await page.evaluate(() => {
      document.querySelector('.shell').style.minHeight = '3000px';
      window.scrollTo(0, 600);
    });
    expect(await page.evaluate(() => window.scrollY)).toBe(600);
    expect(await rect(page, '#nav')).toEqual([0, 0, 260, 900]);
  });

  test('at 375px the drawer is display none until Menu opens it at (0, 0), 260px by 900px', async ({ page }) => {
    await open(page, 375);
    await expect(page.locator('#nav')).toHaveCSS('display', 'none');
    await button(page, 'Menu').click();
    expect(await rect(page, '#nav')).toEqual([0, 0, 260, 900]);
  });

  test('the current link has the light primary background and the dark primary text', async ({ page }) => {
    await open(page, 1280);
    await expect(page.locator('#nav a[aria-current="page"]')).toHaveColor('background-color', 'rgb(248, 245, 255)');
    await expect(page.locator('#nav a[aria-current="page"]')).toHaveColor('color', 'rgb(79, 37, 177)');
    await expect(page.locator('#nav a[aria-current="page"]')).toHaveCSS('font-weight', '600');
  });

  // UX9: the dark themes tint the current link and lift its text, not a near-white block.
  for (const [theme, background, color] of [
    ['dark', 'color(srgb 0.300403 0.286543 0.349606)', 'color(srgb 0.8614 0.82675 0.94225)'],
    ['midnight', 'color(srgb 0.28064 0.285356 0.43682)', 'color(srgb 0.8614 0.82675 0.94225)'],
  ]) {
    test(`in the ${theme} theme the current link has the tinted background and the lifted text`, async ({ page }) => {
      await open(page, 1280);
      await applyThemeFile(page, dist, `themes/${theme}.css`);
      await expect(page.locator('#nav a[aria-current="page"]')).toHaveColor('background-color', background);
      await expect(page.locator('#nav a[aria-current="page"]')).toHaveColor('color', color);
    });
  }
});

// Flow "Toast".
test.describe('toast', () => {
  test('at 1280px the end and bottom edges are 24px from the viewport edges', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'Send reminder').click();
    const [, , right, bottom] = await rect(page, '#sent');
    expect([1280 - right, 900 - bottom]).toEqual([24, 24]);
  });

  test('at 375px the start, end and bottom edges are 16px from the viewport edges', async ({ page }) => {
    await open(page, 375);
    await button(page, 'Send reminder').click();
    const [left, , right, bottom] = await rect(page, '#sent');
    expect([left, 375 - right, 900 - bottom]).toEqual([16, 16, 16]);
  });

  test('the close button hides the toast', async ({ page }) => {
    await open(page, 1280);
    await button(page, 'Send reminder').click();
    await expect(page.locator('#sent')).toHaveCSS('display', 'flex');
    await page.locator('#sent button').click();
    await expect(page.locator('#sent')).toHaveCSS('display', 'none');
  });
});

// Flow "Tooltip". The tip is the ::after of the control, which has no box that a script
// can read. So tipBox paints it in one colour and finds that colour in a screenshot: the
// part of the tip that the visitor sees.
const tipColour = 'rgb(255, 0, 255)';
const tipPaint = `[data-tooltip]::after { color: ${tipColour} !important; background: ${tipColour} !important; border-color: ${tipColour} !important; border-radius: 0 !important; box-shadow: none !important; }`;
async function tipBox(page, control) {
  // Only the area around the control, because a full window has a million pixels to read.
  const { x, y, width, height } = await control.boundingBox();
  const [left, top] = [Math.max(0, Math.floor(x) - 200), Math.max(0, Math.floor(y) - 60)];
  const window = page.viewportSize();
  const clip = { x: left, y: top, width: Math.min(window.width - left, 440), height: Math.min(window.height - top, 160) };
  const png = decodePng(await page.screenshot({ clip }));
  const box = { left: Infinity, top: Infinity, right: -1, bottom: -1 };
  for (let row = 0; row < png.height; row++) {
    for (let column = 0; column < png.width; column++) {
      if (png.colorAt(column, row) !== tipColour) continue;
      box.left = Math.min(box.left, left + column);
      box.right = Math.max(box.right, left + column + 1);
      box.top = Math.min(box.top, top + row);
      box.bottom = Math.max(box.bottom, top + row + 1);
    }
  }
  if (box.right < 0) return null;
  return {
    width: box.right - box.left,
    height: box.bottom - box.top,
    side: box.top >= y + height ? 'below' : box.bottom <= y ? 'above' : 'over',
    left: box.left - x,
    right: box.right - x - width,
  };
}
const tip = (page, label, property) => style(page, `[aria-label="${label}"]`, property, '::after');

test.describe('tooltip', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 1280);
  });

  for (const label of ['Edit INV-0149', 'Download INV-0149', 'Archive INV-0149', 'Duplicate INV-0149']) {
    test(`at rest the tip of ${label} has display none`, async ({ page }) => {
      expect(await tip(page, label, 'display')).toBe('none');
    });
  }

  test('a hover on Edit shows its tip below, centred', async ({ page }) => {
    await injectStyle(page, tipPaint);
    await button(page, 'Edit INV-0149').hover();
    expect(await tip(page, 'Edit INV-0149', 'content')).toBe('"Edit" / ""');
    const box = await tipBox(page, button(page, 'Edit INV-0149'));
    expect(box.side).toBe('below');
    expect(Math.abs(box.left + box.right)).toBeLessThanOrEqual(1);
  });

  test('a keyboard focus on Download shows its tip above, at the end', async ({ page }) => {
    // Bundled WebKit does not Tab to a link, as Safari without full keyboard
    // access. A key press before a script focus makes the focus a keyboard
    // focus in all three engines.
    await injectStyle(page, tipPaint);
    await page.keyboard.press('Shift');
    await page.locator('#tips a').focus();
    const box = await tipBox(page, page.locator('#tips a'));
    expect(box.side).toBe('above');
    expect(Math.abs(box.right)).toBeLessThanOrEqual(1);
  });

  // The tip of a control near an edge: a scroll box and the window must not cut it, and it
  // must not make the page or the scroll box scroll.
  const control = (placement = '') =>
    `<button type="button" id="b" data-size="sm" aria-label="Archive this invoice" data-tooltip data-placement="${placement}">A</button>`;
  const region = (html, at) => `<div role="region" aria-label="Invoices" tabindex="0" style="inline-size: 400px"><table><tbody>
    ${[0, 1, 2].map((row) => `<tr><td>Row ${row}</td><td>${row === at ? html : 'None'}</td></tr>`).join('')}</tbody></table></div>`;
  const places = {
    'in free space': [`<div style="padding: 200px">${control()}</div>`, 'below'],
    'in the last row of a table region': [region(control(), 2), 'below'],
    'in the first row of a table region, with the placement up': [region(control('up'), 0), 'below'],
    'at the end edge of the page': [`<div style="padding-block: 200px; display: flex; justify-content: end">${control()}</div>`, 'below'],
    'at the bottom edge of the page': [`<div style="position: absolute; inset: auto auto 0 200px">${control()}</div>`, 'above'],
    'in the footer of a small dialog': [`<dialog id="d" aria-label="Note"><section><p>Text</p><footer>${control()}</footer></section></dialog>`, 'below'],
    'in a panel': [`<div id="d" popover aria-label="Note"><p>Text</p>${control()}</div>`, 'below'],
  };
  for (const [place, [html, side]] of Object.entries(places)) {
    test(`the whole tip shows for a control ${place}`, async ({ page }) => {
      await injectStyle(page, tipPaint);
      await page.evaluate((html) => {
        document.body.innerHTML = html;
        const layer = document.querySelector('#d');
        if (layer?.matches('dialog')) layer.showModal();
        else layer?.showPopover();
      }, html);
      const overflow = () => page.evaluate(() => [document.scrollingElement, document.querySelector('[role="region"]')].map(
        (box) => box && [box.scrollWidth - box.clientWidth, box.scrollHeight - box.clientHeight]));
      await page.mouse.move(0, 0);
      const before = await overflow();
      await page.locator('#b').hover();
      // 12px on 16px text, 4px and 8px padding and a 1px border.
      const text = await page.evaluate(() => {
        const probe = Object.assign(document.createElement('span'), { textContent: 'Archive this invoice' });
        probe.style.cssText = 'position: fixed; visibility: hidden; white-space: nowrap; font: 500 12px/16px var(--font-family-base)';
        document.body.append(probe);
        return probe.getBoundingClientRect().width;
      });
      const box = await tipBox(page, page.locator('#b'));
      expect(box).toMatchObject({ side, height: 26 });
      expect(Math.abs(box.width - text - 18)).toBeLessThanOrEqual(2);
      expect(await overflow()).toEqual(before);
    });
  }

  test('an empty data-tooltip shows the aria-label', async ({ page }) => {
    await page.keyboard.press('Shift');
    await button(page, 'Duplicate INV-0149').focus();
    expect(await tip(page, 'Duplicate INV-0149', 'content')).toBe('"Duplicate INV-0149" / ""');
  });

  test('in the hover state each control has its aria-label as its name, and no tip text is in the tree', async ({ page }) => {
    await button(page, 'Edit INV-0149').hover();
    await expect(page.getByRole('button', { name: 'Edit INV-0149', exact: true })).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'Download INV-0149', exact: true })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Archive INV-0149', exact: true })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Duplicate INV-0149', exact: true })).toHaveCount(1);
    await expect(page.locator('#tips')).toMatchAriaSnapshot(`
      - /children: deep-equal
      - button "Edit INV-0149"
      - link "Download INV-0149":
        - /url: "#"
      - button "Archive INV-0149"
      - button "Duplicate INV-0149"
    `);
  });

  // In a right-to-left page 1.x centred the tip on its control, and the end
  // tip lines up with the left edge, which is the inline end.
  test('in a right-to-left page a hover on Edit shows its tip centred on the control', async ({ page }) => {
    await injectStyle(page, tipPaint);
    await button(page, 'Edit INV-0150').hover();
    expect(await tip(page, 'Edit INV-0150', 'display')).toBe('block');
    const box = await tipBox(page, button(page, 'Edit INV-0150'));
    expect(box.side).toBe('below');
    expect(Math.abs(box.left + box.right)).toBeLessThanOrEqual(1);
  });

  test('in a right-to-left page the end tip lines up with the left edge of its control', async ({ page }) => {
    await injectStyle(page, tipPaint);
    await button(page, 'Archive INV-0150').hover();
    expect(await tip(page, 'Archive INV-0150', 'display')).toBe('block');
    const box = await tipBox(page, button(page, 'Archive INV-0150'));
    expect(box.side).toBe('below');
    expect(Math.abs(box.left)).toBeLessThanOrEqual(1);
  });

  test.describe('with touch', () => {
    test.use({ hasTouch: true });

    test('a tap on Edit shows no tip', async ({ page }) => {
      expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(false);
      await button(page, 'Edit INV-0149').tap();
      expect(await tip(page, 'Edit INV-0149', 'display')).toBe('none');
    });
  });
});

// Flow "Reduced motion". The transform of a closed element has no box in
// Chromium and WebKit, so each test opens the element and reads its transform in
// the same task: the transition has then run no frame, and the value is the
// starting state. Without a transition the value is none.
const startingTransform = (page, show, selector) =>
  page.evaluate(
    ({ show, selector }) => {
      const element = document.querySelector(selector);
      element[show]();
      const value = getComputedStyle(element).transform;
      if (show === 'showModal') element.close();
      else element.hidePopover();
      return value;
    },
    { show, selector },
  );

// The page with no motion preference. The reload follows the switch. In U5,
// without the reload, the switch did not reach a pseudo-element; the reload
// keeps these reads on a fresh page.
async function noPreference(page, width) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(url);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
}

// A light shadow on a dark page looks like a glow.
for (const theme of ['dark', 'midnight']) {
  test(`${theme}: the shadow of a dialog, a menu and a toast is darker than the page`, async ({ page }) => {
    await open(page, 1280);
    await applyThemeFile(page, dist, themes[theme]);
    await injectStyle(page, `.shell > * { visibility: hidden; } #account { visibility: visible; }
      ::backdrop { transition: none !important; }`);
    for (const id of ['#new-invoice', '#account', '#sent']) {
      await page.evaluate((css) => {
        const surface = document.querySelector(css);
        if (surface.showModal) surface.showModal();
        else surface.showPopover();
      }, id);
      const { x, y, width, height } = await page.locator(id).boundingBox();
      const right = x + width;
      const colorAt = decodePng(await page.screenshot()).colorAt;
      const light = (left) => {
        const { r, g, b } = parseColor(colorAt(Math.round(left), Math.round(y + height / 2)));
        return r + g + b;
      };
      expect(light(right + 2), id).toBeLessThan(light(right + 40));
      await page.evaluate((css) => {
        const surface = document.querySelector(css);
        if (surface.close) surface.close();
        else surface.hidePopover();
      }, id);
    }
  });
}

test.describe('reduced motion', () => {
  test('the drawer at 375px has transition-duration 0s', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await page.goto(url);
    expect(await style(page, '#nav', 'transition-duration')).toBe('0s');
  });

  test('a dialog, a menu and a toast open without a transform', async ({ page }) => {
    await page.goto(url);
    expect(await startingTransform(page, 'showModal', '#new-invoice')).toBe('none');
    expect(await startingTransform(page, 'showPopover', '#account')).toBe('none');
    expect(await startingTransform(page, 'showPopover', '#sent')).toBe('none');
  });

  test('a dialog, a menu and a toast keep their opacity transition', async ({ page }) => {
    await page.goto(url);
    expect(await style(page, '#new-invoice', 'transition-property')).toBe('opacity, transform, display, overlay');
    expect(await style(page, '#new-invoice', 'transition-duration')).toBe('0.2s, 0.2s, 0.2s, 0.2s');
    expect(await style(page, '#account', 'transition-property')).toBe('opacity, transform, display, overlay');
    expect(await style(page, '#account', 'transition-duration')).toBe('0.15s, 0.15s, 0.15s, 0.15s');
    expect(await style(page, '#sent', 'transition-property')).toBe('opacity, transform, display, overlay');
    expect(await style(page, '#sent', 'transition-duration')).toBe('0.2s, 0.2s, 0.2s, 0.2s');
  });

  test.describe('with no preference', () => {
    test('the drawer at 375px has the transition-duration 0.25s and starts 260px to the start side', async ({ page }) => {
      await noPreference(page, 375);
      expect(await style(page, '#nav', 'transition-duration')).toBe('0.25s, 0.25s, 0.25s');
      expect(await startingTransform(page, 'showPopover', '#nav')).toBe('matrix(1, 0, 0, 1, -260, 0)');
    });

    test('a dialog starts 12px low, a menu 4px high, and a toast at 96%', async ({ page }) => {
      await noPreference(page, 1280);
      expect(await startingTransform(page, 'showModal', '#new-invoice')).toBe('matrix(1, 0, 0, 1, 0, 12)');
      expect(await startingTransform(page, 'showPopover', '#account')).toBe('matrix(1, 0, 0, 1, 0, -4)');
      expect(await startingTransform(page, 'showPopover', '#sent')).toBe('matrix(0.96, 0, 0, 0.96, 0, 0)');
    });
  });
});

// A closed anchored panel keeps display: none, also when a layout class sets
// display. Bundled WebKit does not move the focus to a link on Tab, as Safari.
// Alt+Tab does.
const tabKey = { chromium: 'Tab', firefox: 'Tab', webkit: 'Alt+Tab' };

test.describe('closed panel with a layout class', () => {
  test('a closed panel with the class stack has display none and Tab skips its link', async ({ page }, testInfo) => {
    await open(page, 1280);
    expect(await style(page, '#closed-panel', 'display')).toBe('none');
    await page.locator('#before-closed-panel').focus();
    await page.keyboard.press(tabKey[testInfo.project.name.replace(/-nojs$/, '')]);
    expect(await page.evaluate(() => document.activeElement.id)).toBe('after-closed-panel');
  });
});

// A search with popover is not an anchored panel. The panel rule hides a closed
// panel with !important, so a page rule could not show a closed search.
test.describe('search with popover', () => {
  test('a page rule shows a closed search', async ({ page }) => {
    await open(page, 1280);
    await prependStyle(page, 'search[popover] { display: block; }');
    await page.evaluate(() => {
      document.body.insertAdjacentHTML('beforeend', '<search id="closed-search" popover><form><input type="search" aria-label="Find"></form></search>');
    });
    expect(await style(page, '#closed-search', 'display')).toBe('block');
  });
});

// A right-to-left page mirrors the toast, the end dialog, both drawers and the
// slide of the end dialog. Measured in the three bundled engines.
test.describe('right-to-left page', () => {
  const rtl = (page) =>
    page.evaluate(() => {
      document.documentElement.dir = 'rtl';
    });
  const setPlacementEnd = (page, selector) =>
    page.evaluate((sel) => document.querySelector(sel).setAttribute('data-placement', 'end'), selector);

  test('right-to-left: the toast sits 24px from the bottom left corner', async ({ page }) => {
    await open(page, 1280);
    await rtl(page);
    await button(page, 'Send reminder').click();
    const [left, , , bottom] = await rect(page, '#sent');
    expect([left, 900 - bottom]).toEqual([24, 24]);
  });

  test('right-to-left: the end dialog sits at the left edge', async ({ page }) => {
    await open(page, 1280);
    await rtl(page);
    await button(page, 'Filters').click();
    expect(await rect(page, '#filters')).toEqual([0, 0, 400, 900]);
  });

  test('right-to-left: the drawer at 375px sits at the right edge', async ({ page }) => {
    await open(page, 375);
    await rtl(page);
    await button(page, 'Menu').click();
    expect(await rect(page, '#nav')).toEqual([115, 0, 375, 900]);
  });

  test('right-to-left: the end drawer at 375px sits at the left edge', async ({ page }) => {
    await open(page, 375);
    await rtl(page);
    await setPlacementEnd(page, '#nav');
    await button(page, 'Menu').click();
    expect(await rect(page, '#nav')).toEqual([0, 0, 260, 900]);
  });

  test('right-to-left: the drawer at 375px starts 260px to the right', async ({ page }) => {
    await noPreference(page, 375);
    await rtl(page);
    expect(await startingTransform(page, 'showPopover', '#nav')).toBe('matrix(1, 0, 0, 1, 260, 0)');
  });

  test('right-to-left: the end drawer at 375px starts 260px to the left', async ({ page }) => {
    await noPreference(page, 375);
    await rtl(page);
    await setPlacementEnd(page, '#nav');
    expect(await startingTransform(page, 'showPopover', '#nav')).toBe('matrix(1, 0, 0, 1, -260, 0)');
  });

  test('right-to-left: the end dialog starts 24px to the left with no motion preference', async ({ page }) => {
    await noPreference(page, 1280);
    await rtl(page);
    expect(await startingTransform(page, 'showModal', '#filters')).toBe('matrix(1, 0, 0, 1, -24, 0)');
  });

  test('right-to-left: the end dialog does not move with reduced motion', async ({ page }) => {
    await page.goto(url);
    await rtl(page);
    expect(await startingTransform(page, 'showModal', '#filters')).toBe('none');
  });
});

test('Tab skips a closed stack dialog before opening and after Escape', async ({ page }) => {
  await open(page, 1280);
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `
    <button id="start" commandfor="stacked" command="show-modal">Start</button>
    <dialog id="stacked" class="stack"><section><input aria-label="Note"></section></dialog>
    <input id="next" aria-label="Next">`));
  const start = page.locator('#start');
  await start.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#next')).toBeFocused();
  await start.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#stacked input')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(start).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#next')).toBeFocused();
});

test('a manual popover with a layout class stays hidden until opened', async ({ page }) => {
  await open(page, 375);
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <button popovertarget="tools">Tools</button>
    <div id="tools" popover="manual" class="stack"><button>Print</button></div>`));
  const tools = page.locator('#tools');
  expect(await tools.isVisible()).toBe(false);
  await button(page, 'Tools').click();
  await expect(button(page, 'Print')).toBeVisible();
  await button(page, 'Tools').click();
  await expect(tools).toBeHidden();
});

test.describe('with forced colours', () => {
  for (const colorScheme of ['light', 'dark']) {
    test(`modal dialog, side dialog and toast draw a visible inset edge in ${colorScheme} forced colours`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: 'active', colorScheme });
      await open(page, 1280);

      for (const [trigger, selector] of [
        ['New invoice', '#new-invoice'],
        ['Filters', '#filters'],
        ['Send reminder', '#sent'],
      ]) {
        await button(page, trigger).click();
        const overlay = page.locator(selector);
        await expect(overlay).toHaveCSS('outline-style', 'solid');
        await expect(overlay).toHaveCSS('outline-width', '2px');
        await expect(overlay).toHaveCSS('outline-offset', '-2px');
        const png = decodePng(await overlay.screenshot());
        const edge = png.colorAt(Math.floor(png.width / 2), 1);
        const inside = png.colorAt(Math.floor(png.width / 2), 10);
        expect(edge).not.toEqual(inside);
        if (selector === '#sent') await page.locator('#sent button').click();
        else await page.keyboard.press('Escape');
      }
    });
  }

  test('a focused dialog without focusable children keeps the focus ring outside its edge', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await open(page, 1280);
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `
      <button id="open-empty" commandfor="empty-dlg" command="show-modal">Open empty</button>
      <dialog id="empty-dlg" tabindex="-1"><section><p>Notice only.</p></section></dialog>`));
    await page.locator('#open-empty').press('Enter');
    const dialog = page.locator('#empty-dlg');
    await dialog.focus();
    await expect(dialog).toBeFocused();
    await expect(dialog).toHaveCSS('outline-style', 'solid');
    await expect(dialog).toHaveCSS('outline-width', '2px');
    await expect(dialog).toHaveCSS('outline-offset', '2px');
  });

  test('at 375px an open dialog draws its inset edge without sideways overflow', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await open(page, 375);
    await button(page, 'New invoice').click();
    const dialog = page.locator('#new-invoice');
    await expect(dialog).toHaveCSS('outline-style', 'solid');
    await expect(dialog).toHaveCSS('outline-offset', '-2px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

test.describe('menu action items recipe', () => {
  const menuHtml = (logoutAction = '/logout', archiveAction = '/archive') => `
    <main style="padding: 24px">
      <button id="actions-trigger" type="button" popovertarget="actions-menu">Actions</button>
      <menu id="actions-menu" popover data-page-menu-actions>
        <li><a id="item-link" href="#profile"><i class="material-icons" aria-hidden="true">person_outline</i>Profile</a></li>
        <li><button id="item-cmd" type="button" commandfor="rename-item" command="show-modal"><i class="material-icons" aria-hidden="true">edit</i>Rename</button></li>
        <li><form method="post" action="${logoutAction}"><button id="item-form" type="submit"><i class="material-icons" aria-hidden="true">logout</i>Sign out</button></form></li>
        <li><button id="item-danger" type="submit" form="archive-form" data-variant="danger"><i class="material-icons" aria-hidden="true">delete</i>Delete</button></li>
        <li><button id="item-disabled" type="button" disabled><i class="material-icons" aria-hidden="true">block</i>Unavailable</button></li>
      </menu>
      <form id="archive-form" method="post" action="${archiveAction}"></form>
      <dialog id="rename-item"><section><p>Rename item.</p></section></dialog>
    </main>`;

  function mountMenu(page, css, logoutAction = '/logout', archiveAction = '/archive') {
    return injectStyle(page, css).then(() =>
      page.evaluate((html) => {
        document.body.innerHTML = html;
      }, menuHtml(logoutAction, archiveAction)),
    );
  }

  test('command and POST buttons match sibling link geometry, type, icon size and icon gap', async ({ page }) => {
    const css = recipeCss('data-page-menu-actions');
    expect(css, 'docs/reference.md defines [data-page-menu-actions] recipe').toBeTruthy();
    await open(page, 1280);
    await mountMenu(page, css);
    await page.locator('#actions-trigger').click();

    const metrics = await page.evaluate(() => {
      const read = (sel) => {
        const el = document.querySelector(sel);
        const cs = getComputedStyle(el);
        const before = getComputedStyle(el, '::before');
        const icon = el.querySelector('.material-icons');
        const iconCs = getComputedStyle(icon);
        const iconBox = icon.getBoundingClientRect();
        const textNode = icon.nextSibling;
        const range = document.createRange();
        range.selectNodeContents(textNode);
        const textBox = range.getBoundingClientRect();
        return {
          height: Math.round(el.getBoundingClientRect().height * 100) / 100,
          width: Math.round(el.getBoundingClientRect().width * 100) / 100,
          paddingTop: cs.paddingTop,
          paddingRight: cs.paddingRight,
          paddingBottom: cs.paddingBottom,
          paddingLeft: cs.paddingLeft,
          fontSize: cs.fontSize,
          lineHeight: cs.lineHeight,
          fontWeight: cs.fontWeight,
          borderTopLeftRadius: cs.borderTopLeftRadius,
          borderTopWidth: cs.borderTopWidth,
          beforeContent: before.content,
          iconFontSize: iconCs.fontSize,
          iconMarginLeft: iconCs.marginLeft,
          iconMarginRight: iconCs.marginRight,
          iconGap: Math.round((textBox.left - iconBox.right) * 100) / 100,
        };
      };
      return {
        link: read('#item-link'),
        cmd: read('#item-cmd'),
        form: read('#item-form'),
        danger: read('#item-danger'),
        disabled: read('#item-disabled'),
      };
    });

    for (const name of ['cmd', 'form', 'danger', 'disabled']) {
      expect(metrics[name].height, `${name} height`).toBe(metrics.link.height);
      expect(metrics[name].width, `${name} width`).toBe(metrics.link.width);
      expect(metrics[name].paddingTop, `${name} padding-top`).toBe(metrics.link.paddingTop);
      expect(metrics[name].paddingRight, `${name} padding-right`).toBe(metrics.link.paddingRight);
      expect(metrics[name].paddingBottom, `${name} padding-bottom`).toBe(metrics.link.paddingBottom);
      expect(metrics[name].paddingLeft, `${name} padding-left`).toBe(metrics.link.paddingLeft);
      expect(metrics[name].fontSize, `${name} font-size`).toBe(metrics.link.fontSize);
      expect(metrics[name].lineHeight, `${name} line-height`).toBe(metrics.link.lineHeight);
      expect(metrics[name].fontWeight, `${name} font-weight`).toBe(metrics.link.fontWeight);
      expect(metrics[name].borderTopLeftRadius, `${name} border-top-left-radius`).toBe(metrics.link.borderTopLeftRadius);
      expect(metrics[name].borderTopWidth, `${name} border-top-width`).toBe('0px');
      expect(metrics[name].beforeContent, `${name} ::before content`).toBe('none');
      expect(metrics[name].iconFontSize, `${name} icon font-size`).toBe('20px');
      expect(metrics[name].iconMarginLeft, `${name} icon margin-left`).toBe('0px');
      expect(metrics[name].iconMarginRight, `${name} icon margin-right`).toBe('0px');
      expect(metrics[name].iconGap, `${name} icon-to-text gap`).toBe(metrics.link.iconGap);
    }
  });

  test('preserves danger colour, disabled styling and keyboard focus outline', async ({ page }) => {
    const css = recipeCss('data-page-menu-actions');
    expect(css, 'docs/reference.md defines [data-page-menu-actions] recipe').toBeTruthy();
    await open(page, 1280);
    await mountMenu(page, css);
    await page.locator('#actions-trigger').press('Enter');

    await expect(page.locator('#item-danger')).toHaveColor('color', 'rgb(138, 15, 36)');
    await expect(page.locator('#item-disabled')).toHaveColor('color', 'rgb(95, 109, 129)');
    await expect(page.locator('#item-disabled')).toHaveCSS('cursor', 'not-allowed');

    await page.keyboard.press('Shift');
    await page.locator('#item-cmd').focus();
    await expect(page.locator('#item-cmd')).toBeFocused();
    await expect(page.locator('#item-cmd')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#item-cmd')).toHaveCSS('outline-width', '2px');
  });

  test('submits native POST requests from inside-li and external form buttons', async ({ page }) => {
    const css = recipeCss('data-page-menu-actions');
    expect(css, 'docs/reference.md defines [data-page-menu-actions] recipe').toBeTruthy();

    const requests = [];
    // Register after blockRemote (called in beforeEach): last route handler wins in Playwright.
    await page.route('http://menu-test.invalid/**', (route) => {
      requests.push({ method: route.request().method(), url: route.request().url() });
      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>ok</title><p>ok</p>',
      });
    });

    await open(page, 1280);
    await mountMenu(page, css, 'http://menu-test.invalid/logout', 'http://menu-test.invalid/archive');
    await page.locator('#actions-trigger').click();
    await Promise.all([
      page.waitForURL('http://menu-test.invalid/logout'),
      page.locator('#item-form').click(),
    ]);

    await open(page, 1280);
    await mountMenu(page, css, 'http://menu-test.invalid/logout', 'http://menu-test.invalid/archive');
    await page.locator('#actions-trigger').click();
    await Promise.all([
      page.waitForURL('http://menu-test.invalid/archive'),
      page.locator('#item-danger').click(),
    ]);

    expect(requests).toEqual([
      { method: 'POST', url: 'http://menu-test.invalid/logout' },
      { method: 'POST', url: 'http://menu-test.invalid/archive' },
    ]);
  });
});
