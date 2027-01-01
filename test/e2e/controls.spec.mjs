// Behaviour of the controls: buttons, fields, checkboxes, radios, switches and
// meters (bfb1435:docs/plan.md sections 7.1 to 7.5, 7.8, 9 and 11.5). Expected values
// are literals, measured in the three bundled engines. The page is
// test/fixtures/2x/controls.html. Every evaluate is synchronous, because a
// promise evaluate never settles in Firefox with JavaScript off.
import { test } from '@playwright/test';
import { contrastRatio, parseColor, renderedValue } from '../support/contrast.mjs';
import { decodePng } from '../support/png.mjs';
import { applyThemeFile, blockRemote, dist, expect, iconBox, injectStyle, openPage, pageOptions, pageUrl, prependStyle, themes } from '../support/styles.mjs';

test.use(pageOptions);

const url = pageUrl('controls');

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, url);
});

const exportButton = (page) => page.getByRole('button', { name: 'Export', exact: true });
const pseudoStyle = (page, selector, pseudo, property) =>
  page.evaluate(
    ({ selector, pseudo, property }) => getComputedStyle(document.querySelector(selector), pseudo).getPropertyValue(property),
    { selector, pseudo, property },
  ).then((value) => renderedValue(property, value));

// Flow "Controls": 40px with a fine pointer.
test('a default button, a small button, a field and a submit input have the 1.x fine-pointer heights', async ({ page }) => {
  await expect(exportButton(page)).toHaveCSS('height', '40px');
  await expect(page.getByRole('button', { name: 'Last 90 days', exact: true })).toHaveCSS('height', '32px');
  await expect(page.getByRole('button', { name: 'Large', exact: true })).toHaveCSS('height', '48px');
  await expect(page.locator('input[type="submit"]')).toHaveCSS('height', '40px');
  await expect(page.locator('#email')).toHaveCSS('height', '40px');
  await expect(page.locator('#remember-label')).toHaveCSS('height', '24px');
});

test('hover keeps the error border on a field marked invalid by the server', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Email', exact: true });
  await field.hover();
  await expect(field).toHaveColor('border-top-color', 'rgb(217, 38, 68)');
});

test('hover keeps the error border after native validation', async ({ page }) => {
  const field = page.getByRole('textbox', { name: 'Email address' });
  await field.fill('alex@');
  await field.press('Tab');
  await expect(field).toHaveColor('border-top-color', 'rgb(217, 38, 68)');
  await field.hover();
  await expect(field).toHaveColor('border-top-color', 'rgb(217, 38, 68)');
  await field.fill('alex@example.com');
  await field.press('Tab');
  await expect(field).toHaveColor('border-top-color', 'rgb(95, 109, 129)');
});

// The colour of one pixel beside the left edge of an element, at half its height.
async function pixelAt(locator, offset) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const clip = { x: box.x + offset, y: box.y + box.height / 2, width: 1, height: 1 };
  return decodePng(await locator.page().screenshot({ clip })).colorAt(0, 0);
}

// The expected colour if the pixel is near it, else the pixel. A round edge
// blends a few steps of each channel.
const near = (pixel, expected) => {
  const [a, b] = [parseColor(pixel), parseColor(expected)];
  return ['r', 'g', 'b'].every((channel) => Math.abs(a[channel] - b[channel]) <= 8) ? expected : pixel;
};

// A checkbox, a switch and a set of radios show an error as a field does. The
// pixel just outside the box is the error edge, or the card without an error.
const errorEdges = { light: 'rgb(217, 38, 68)', dark: 'rgb(242, 179, 190)', midnight: 'rgb(242, 179, 190)' };
const invalidBoxes = ['#bad-box', '#bad-box-on', '#bad-switch', '#bad-switch-on', '#bad-radio-on', '#bad-radio'];
const validBoxes = ['#bad-box-off', '#remember', '#subscribe', '#notify', '#alerts', '#size-small'];
for (const [theme, href] of Object.entries(themes)) {
  test(`${theme}: an invalid checkbox, switch or radio set has an error edge at 3:1`, async ({ page }) => {
    await applyThemeFile(page, dist, href);
    for (const id of invalidBoxes) {
      const box = page.locator(id);
      const edge = await pixelAt(box, -1);
      expect([id, near(edge, errorEdges[theme])]).toEqual([id, errorEdges[theme]]);
      expect(contrastRatio(edge, await pixelAt(box, -3)), id).toBeGreaterThanOrEqual(3);
    }
    for (const id of validBoxes) {
      const box = page.locator(id);
      const card = await pixelAt(box, -3);
      expect([id, near(await pixelAt(box, -1), card)]).toEqual([id, card]);
    }
    const chip = page.locator('#bad-chip');
    await expect(chip).toHaveColor('border-top-color', errorEdges[theme]);
    expect(contrastRatio(errorEdges[theme], await pixelAt(chip, -3))).toBeGreaterThanOrEqual(3);
    await chip.hover();
    await expect(chip).toHaveColor('border-top-color', errorEdges[theme]);
    // The picked option keeps its picked look.
    const picked = page.locator('#bad-chip-picked');
    const usual = page.locator('#chip-picked');
    for (const property of ['border-top-color', 'box-shadow', 'font-weight']) {
      expect(await picked.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property))
        .toBe(await usual.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property));
    }
  });
}

test('keyboard focus draws its outline outside the error edge', async ({ page }) => {
  for (const id of ['#bad-box', '#bad-switch', '#bad-radio-on']) {
    const box = page.locator(id);
    await box.focus();
    await expect(box).toHaveCSS('outline-style', 'solid');
    // Outline, gap, edge: three colours from the outside in.
    const expected = ['rgb(54, 19, 134)', 'rgb(255, 255, 255)', errorEdges.light];
    const seen = [await pixelAt(box, -3), await pixelAt(box, -2), await pixelAt(box, -1)];
    expect([id, ...seen.map((pixel, i) => near(pixel, expected[i]))]).toEqual([id, ...expected]);
  }
});

test('a required checkbox, switch and radio that the browser rejects take the error edge', async ({ page }) => {
  const boxes = ['#need-box', '#need-switch', '#need-radio'];
  const chip = page.locator('#need-chip');
  const edges = async () => {
    const colors = [];
    for (const id of boxes) colors.push(await pixelAt(page.locator(id), -1));
    return colors;
  };
  const all = async (expected) => (await edges()).map((pixel) => near(pixel, expected));
  expect(await all('rgb(255, 255, 255)')).toEqual(boxes.map(() => 'rgb(255, 255, 255)'));
  await expect(chip).toHaveColor('border-top-color', 'rgb(221, 227, 233)');

  await page.getByRole('button', { name: 'Check answers' }).click();
  await expect(chip).toHaveColor('border-top-color', errorEdges.light);
  await page.locator('h2#invalid-title').click();
  expect(await all(errorEdges.light)).toEqual(boxes.map(() => errorEdges.light));

  await page.locator('#need-box').check();
  await chip.click();
  await page.locator('h2#invalid-title').click();
  expect(await pixelAt(page.locator('#need-box'), -1)).toBe('rgb(255, 255, 255)');
  await expect(chip).not.toHaveColor('border-top-color', errorEdges.light);
});

test('an error note after a choice has the size and the gap of a note after a field', async ({ page }) => {
  const read = (id) => page.locator(id).evaluate((note) => {
    const { fontSize, lineHeight } = getComputedStyle(note);
    const gap = note.getBoundingClientRect().top - note.previousElementSibling.getBoundingClientRect().bottom;
    return [fontSize, lineHeight, Math.round(gap)];
  });
  for (const id of ['#email-error', '#bad-box-error', '#bad-radios-error', '#bad-chips-error']) {
    expect([id, ...await read(id)]).toEqual([id, '14px', '20px', 4]);
  }
});

// The browser draws these two. WebKit lightens the colour on a dark page, so
// the test reads the hue of a green brand.
for (const [theme, href] of Object.entries(themes)) {
  test(`${theme}: a range input and a progress bar take the brand colour`, async ({ page }) => {
    await applyThemeFile(page, dist, href);
    await injectStyle(page, ':root { --brand-primary-1: rgb(0 128 0); --brand-dark-primary-1: rgb(0 128 0); }');
    await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
      <input id="volume" type="range" value="100" aria-label="Volume">
      <progress id="upload" value="1" aria-label="Upload"></progress>`));
    for (const id of ['#volume', '#upload']) {
      const { r, g, b } = parseColor(await pixelAt(page.locator(id), 40));
      expect(g > 2 * r && g > 2 * b, `${id} is rgb(${r}, ${g}, ${b})`).toBe(true);
    }
  });
}

test('the icon of an icon-only button is 24px with no margin, and 20px in a small one', async ({ page }) => {
  const icon = page.getByRole('button', { name: 'Notifications, 3 new' }).locator('.material-icons');
  await expect(icon).toHaveCSS('font-size', '24px');
  await expect(icon).toHaveCSS('margin-inline-end', '0px');
  await page.evaluate(() =>
    document.querySelector('header').insertAdjacentHTML('beforeend', '<button type="button" aria-label="Close" data-size="sm"><i class="material-icons" aria-hidden="true">close</i></button>'),
  );
  await expect(page.getByRole('button', { name: 'Close', exact: true }).locator('.material-icons')).toHaveCSS('font-size', '20px');
});

test.describe('with a coarse pointer', () => {
  test.use({ hasTouch: true });

  test('a default button and a text field are 48px tall, and the sizes are 8px taller', async ({ page }) => {
    await expect(exportButton(page)).toHaveCSS('height', '48px');
    await expect(page.getByRole('button', { name: 'Last 90 days', exact: true })).toHaveCSS('height', '40px');
    await expect(page.getByRole('button', { name: 'Large', exact: true })).toHaveCSS('height', '56px');
    await expect(page.locator('input[type="submit"]')).toHaveCSS('height', '48px');
    await expect(page.locator('#email')).toHaveCSS('height', '48px');
  });

  test('a button in the shell header stays 40px tall', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Notifications, 3 new' })).toHaveCSS('height', '40px');
    await expect(page.getByRole('button', { name: 'Notifications, 3 new' })).toHaveCSS('width', '40px');
  });

  test('a label around a checkbox is 44px tall, also in a table cell', async ({ page }) => {
    await expect(page.locator('#remember-label')).toHaveCSS('height', '44px');
    await expect(page.locator('table label')).toHaveCSS('height', '44px');
  });

  // A held mouse button sets :active in all three engines, also with a touch screen.
  test('a pressed secondary, ghost or danger button takes the surface fill', async ({ page }) => {
    const dismiss = page.getByRole('button', { name: 'Dismiss', exact: true });
    const danger = page.getByRole('button', { name: 'Review them', exact: true });
    await exportButton(page).hover();
    await page.mouse.down();
    await expect(exportButton(page)).toHaveColor('background-color', 'rgb(248, 250, 251)');
    await page.mouse.up();
    await dismiss.hover();
    await page.mouse.down();
    await expect(dismiss).toHaveColor('background-color', 'rgb(248, 250, 251)');
    await page.mouse.up();
    await danger.hover();
    await page.mouse.down();
    await expect(danger).toHaveColor('background-color', 'rgb(248, 250, 251)');
    await page.mouse.up();
  });
});

// With a mouse the press drops the hover fill, as in 1.x.
test('with a mouse a pressed Export button shows the raised fill', async ({ page }) => {
  await exportButton(page).hover();
  await page.mouse.down();
  await expect(exportButton(page)).toHaveColor('background-color', 'rgb(255, 255, 255)');
});

// The approved skip of the parity entries button-default, button-primary and button-sm.
test('at 375px the labels of Export, New invoice and Last 90 days keep one line', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(exportButton(page)).toHaveCSS('height', '40px');
  await expect(page.getByRole('button', { name: 'New invoice', exact: true })).toHaveCSS('height', '40px');
  await expect(page.getByRole('button', { name: 'Last 90 days', exact: true })).toHaveCSS('height', '32px');
});

// A link or a span is a button only with a data-variant, also when it has a data-size.
test('a link with a data-size and no data-variant keeps the text look', async ({ page }) => {
  await expect(page.locator('#plain-link')).toHaveCSS('font-size', '16px');
  await expect(page.locator('#plain-link')).toHaveCSS('padding-left', '0px');
});

// A radio in a group with no checked radio matches :indeterminate in all three
// engines (measured), so only a checkbox may take the fill look from it.
test('a fill radio and a stroke radio in a group with no checked radio have the unchecked look', async ({ page }) => {
  await expect(page.locator('#size-small')).toHaveColor('background-color', 'rgb(255, 255, 255)');
  expect(await pseudoStyle(page, '#size-small', '::before', 'background-color')).toBe('rgba(0, 0, 0, 0)');
  expect(await pseudoStyle(page, '#size-large', '::before', 'background-color')).toBe('rgba(0, 0, 0, 0)');
});

// Flow "Forced colours": the system colours of each engine.
const forcedColours = {
  chromium: {
    checkedChip: 'rgba(5, 0, 73, 0.8)',
    checkedChipText: 'rgb(255, 255, 255)',
    checkedBox: 'rgba(5, 0, 73, 0.8)',
    checkedMark: 'rgb(255, 255, 255)',
    uncheckedBox: 'rgb(255, 255, 255)',
    uncheckedMark: 'rgba(0, 0, 0, 0)',
    switchOnTrack: 'rgba(5, 0, 73, 0.8)',
    switchOnKnob: 'rgb(255, 255, 255)',
    switchOffTrack: 'rgb(255, 255, 255)',
    switchOffKnob: 'rgb(0, 0, 0)',
  },
  firefox: {
    checkedChip: 'rgb(51, 153, 255)',
    checkedChipText: 'rgb(255, 255, 255)',
    checkedBox: 'rgb(51, 153, 255)',
    checkedMark: 'rgb(255, 255, 255)',
    uncheckedBox: 'rgb(255, 255, 255)',
    uncheckedMark: 'rgba(0, 0, 0, 0)',
    switchOnTrack: 'rgb(51, 153, 255)',
    switchOnKnob: 'rgb(255, 255, 255)',
    switchOffTrack: 'rgb(255, 255, 255)',
    switchOffKnob: 'rgb(0, 0, 0)',
  },
  webkit: {
    checkedChip: 'rgba(128, 188, 254, 0.6)',
    checkedChipText: 'rgb(0, 0, 0)',
    checkedBox: 'rgba(128, 188, 254, 0.6)',
    checkedMark: 'rgb(0, 0, 0)',
    uncheckedBox: 'rgb(255, 255, 255)',
    uncheckedMark: 'rgba(0, 0, 0, 0)',
    switchOnTrack: 'rgba(128, 188, 254, 0.6)',
    switchOnKnob: 'rgb(0, 0, 0)',
    switchOffTrack: 'rgb(255, 255, 255)',
    switchOffKnob: 'rgb(0, 0, 0)',
  },
};

// The primary button in forced colours: the Highlight fill and text of each
// engine, and the fill of the disabled primary button.
const primaryColours = {
  chromium: { fill: 'rgba(5, 0, 73, 0.8)', text: 'rgb(255, 255, 255)', disabledFill: 'rgba(255, 255, 255, 0)' },
  firefox: { fill: 'rgb(51, 153, 255)', text: 'rgb(255, 255, 255)', disabledFill: 'rgba(0, 0, 0, 0)' },
  webkit: { fill: 'rgba(128, 188, 254, 0.6)', text: 'rgb(0, 0, 0)', disabledFill: 'rgba(0, 0, 0, 0)' },
};

// The outline colour of a focused chip label and a focused link. Bundled WebKit
// keeps the author colours (measured in U11d).
const focusColours = {
  chromium: { chip: 'rgb(0, 0, 0)', link: 'rgba(5, 0, 73, 0.8)' },
  firefox: { chip: 'rgb(0, 0, 0)', link: 'rgb(0, 0, 238)' },
  webkit: { chip: 'rgb(54, 19, 134)', link: 'rgb(54, 19, 134)' },
};

test.describe('with forced colours', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
  });

  test('a focused button keeps a solid 2px outline', async ({ page }) => {
    await exportButton(page).focus();
    await expect(exportButton(page)).toBeFocused();
    await expect(exportButton(page)).toHaveCSS('outline-style', 'solid');
    await expect(exportButton(page)).toHaveCSS('outline-width', '2px');
  });

  // By pixel: Chromium paints its own box behind a text, which no computed style shows.
  const filled = {
    'a primary button': (page) => page.getByRole('button', { name: 'New invoice', exact: true }),
    'a picked option': (page) => page.locator('#chip-picked'),
  };
  for (const [name, locate] of Object.entries(filled)) {
    test(`the label of ${name} stands on its fill`, async ({ page }) => {
      const part = locate(page);
      const { left, top, middle, width, text } = await part.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el.lastChild);
        const [label, box] = [range.getBoundingClientRect(), el.getBoundingClientRect()];
        return { left: label.left - box.left, top: label.top - box.top, middle: box.height / 2, width: label.width, text: getComputedStyle(el).color };
      });
      const png = decodePng(await part.screenshot());
      const colour = (x, y) => png.colorAt(Math.round(x), Math.round(y));
      const fill = colour(4, middle);
      expect(colour(left + 1, top + 1)).toEqual(fill); // above the letters
      const strokes = Array.from({ length: Math.floor(width) }, (_, x) => contrastRatio(colour(left + x, middle), fill));
      expect(Math.max(...strokes)).toBeGreaterThan(0.9 * contrastRatio(text, fill));
    });
  }

  test('a focused picked option draws its ring in the system text colour', async ({ page }) => {
    await page.locator('#chip-picked input').focus();
    await expect(page.locator('#chip-picked')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('#chip-picked')).toHaveColor('outline-color', 'rgb(0, 0, 0)');
  });

  test('a focused checkbox and a focused text field draw a solid 2px outline in CanvasText', async ({ page }) => {
    await page.locator('#remember').focus();
    await expect(page.locator('#remember')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#remember')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('#remember')).toHaveColor('outline-color', 'rgb(0, 0, 0)');
    await page.locator('#email-plain').focus();
    await expect(page.locator('#email-plain')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#email-plain')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('#email-plain')).toHaveColor('outline-color', 'rgb(0, 0, 0)');
  });

  test('a focused choice chip draws a solid 2px outline on its label', async ({ page, browserName }) => {
    await page.locator('#chip-plain input').focus();
    await expect(page.locator('#chip-plain')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#chip-plain')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('#chip-plain')).toHaveColor('outline-color', focusColours[browserName].chip);
  });

  test('a focused link draws a solid 2px outline', async ({ page, browserName }) => {
    await page.locator('#plain-link').focus();
    await expect(page.locator('#plain-link')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#plain-link')).toHaveCSS('outline-width', '2px');
    await expect(page.locator('#plain-link')).toHaveColor('outline-color', focusColours[browserName].link);
  });

  test('the primary button is filled with Highlight and keeps it on hover and on press', async ({ page, browserName }) => {
    const expected = primaryColours[browserName];
    const button = page.getByRole('button', { name: 'New invoice', exact: true });
    await expect(button).toHaveColor('background-color', expected.fill);
    await expect(button).toHaveColor('color', expected.text);
    await expect(button).toHaveColor('border-top-color', expected.fill);
    await expect(button).toHaveCSS('border-top-width', '1px');
    await button.hover();
    await expect(button).toHaveColor('background-color', expected.fill);
    await page.mouse.down();
    await expect(button).toHaveColor('background-color', expected.fill);
  });

  test('a disabled primary button is not filled with Highlight', async ({ page, browserName }) => {
    await expect(page.getByRole('button', { name: 'Disabled primary', exact: true })).toHaveColor('background-color', primaryColours[browserName].disabledFill);
  });

  test('the checked choice is filled with Highlight and an unchecked choice keeps a white fill', async ({ page, browserName }) => {
    const expected = forcedColours[browserName];
    const choice = (value) => page.locator(`fieldset.choices > label:has(input[value="${value}"])`);
    await expect(choice('30')).toHaveColor('background-color', expected.checkedChip);
    await expect(choice('30')).toHaveColor('color', expected.checkedChipText);
    await expect(choice('0')).toHaveColor('background-color', 'rgb(255, 255, 255)');
  });

  test('a checked checkbox draws its box and its mark in other colours than an unchecked one', async ({ page, browserName }) => {
    const expected = forcedColours[browserName];
    await expect(page.locator('#subscribe')).toHaveColor('background-color', expected.checkedBox);
    expect(await pseudoStyle(page, '#subscribe', '::before', 'background-color')).toBe(expected.checkedMark);
    await expect(page.locator('#remember')).toHaveColor('background-color', expected.uncheckedBox);
    expect(await pseudoStyle(page, '#remember', '::before', 'background-color')).toBe(expected.uncheckedMark);
  });

  test('a checked switch draws its track and its knob in other colours than an unchecked one', async ({ page, browserName }) => {
    const expected = forcedColours[browserName];
    await expect(page.locator('#notify')).toHaveColor('background-color', expected.switchOnTrack);
    expect(await pseudoStyle(page, '#notify', '::before', 'background-color')).toBe(expected.switchOnKnob);
    await expect(page.locator('#alerts')).toHaveColor('background-color', expected.switchOffTrack);
    expect(await pseudoStyle(page, '#alerts', '::before', 'background-color')).toBe(expected.switchOffKnob);
  });

  test('an invalid checkbox takes a second edge in the system text colour', async ({ page }) => {
    expect(await pixelAt(page.locator('#bad-box'), -1)).toBe(await pixelAt(page.locator('#remember'), 0));
  });

  test('a checked switch keeps its knob inside the 1px border of the track', async ({ page }) => {
    expect(await pseudoStyle(page, '#notify', '::before', 'inset-inline-start')).toBe('25px');
    expect(await pseudoStyle(page, '#alerts', '::before', 'inset-inline-start')).toBe('1px');
  });
});

// Flow "Switch" (risk 5): role="switch" and the switch attribute draw the same switch.
test.describe('switch', () => {
  for (const id of ['notify', 'alerts']) {
    test(`#${id} is a 48px by 24px track with a 20px round knob`, async ({ page }) => {
      await expect(page.locator(`#${id}`)).toHaveCSS('width', '48px');
      await expect(page.locator(`#${id}`)).toHaveCSS('height', '24px');
      await expect(page.locator(`#${id}`)).toHaveCSS('border-top-left-radius', '1000px');
      expect(await pseudoStyle(page, `#${id}`, '::before', 'width')).toBe('20px');
      expect(await pseudoStyle(page, `#${id}`, '::before', 'height')).toBe('20px');
      expect(await pseudoStyle(page, `#${id}`, '::before', 'border-top-left-radius')).toBe('50%');
    });
  }

  test('a click on the switch attribute switches it on and moves the knob from 2px to 26px', async ({ page }) => {
    expect(await pseudoStyle(page, '#alerts', '::before', 'inset-inline-start')).toBe('2px');
    await expect(page.locator('#alerts')).toHaveColor('background-color', 'rgb(123, 137, 157)');
    await page.locator('#alerts').click();
    await expect(page.locator('#alerts')).toBeChecked();
    expect(await pseudoStyle(page, '#alerts', '::before', 'inset-inline-start')).toBe('26px');
    await expect(page.locator('#alerts')).toHaveColor('background-color', 'rgb(118, 73, 223)');
  });

  test('a click on role="switch" switches it off and moves the knob from 26px to 2px', async ({ page }) => {
    expect(await pseudoStyle(page, '#notify', '::before', 'inset-inline-start')).toBe('26px');
    await page.getByRole('switch', { name: 'Email alerts' }).click();
    await expect(page.locator('#notify')).not.toBeChecked();
    expect(await pseudoStyle(page, '#notify', '::before', 'inset-inline-start')).toBe('2px');
    await expect(page.locator('#notify')).toHaveColor('background-color', 'rgb(123, 137, 157)');
  });

  test('a click on the label text switches it too', async ({ page }) => {
    await page.getByText('Push alerts').click();
    await expect(page.locator('#alerts')).toBeChecked();
  });
});

// Share bars: the fill colour is read by pixel, because each engine draws it in its own pseudo-element.
const meterColours = {
  light: { href: null, fill: 'rgb(118, 73, 223)', track: 'rgb(236, 240, 243)' },
  dark: { href: 'themes/dark.css', fill: 'rgb(154, 129, 213)', track: 'rgb(24, 24, 26)' },
  midnight: { href: 'themes/midnight.css', fill: 'rgb(154, 129, 213)', track: 'rgb(6, 7, 10)' },
};

test.describe('meter', () => {
  for (const [theme, { href, fill, track }] of Object.entries(meterColours)) {
    test(`a meter at 50 of 100 in a 200px column is half fill and half track in ${theme}`, async ({ page }) => {
      await applyThemeFile(page, dist, href);
      const meter = page.locator('#share-half');
      await expect(meter).toHaveCSS('height', '4px');
      await expect(meter).toHaveCSS('border-top-left-radius', '4px');
      await expect(meter).toHaveColor('background-color', track);
      const png = decodePng(await meter.screenshot());
      expect(png.width).toBe(200);
      expect([png.colorAt(50, 2), png.colorAt(98, 2)]).toEqual([fill, fill]);
      expect([png.colorAt(100, 2), png.colorAt(150, 2)]).toEqual([track, track]);
    });
  }
});

// Section 9, change 14 and the danger variant: literal colours per theme.
const dangerColours = {
  light: { href: null, color: 'rgb(138, 15, 36)', border: 'rgb(255, 214, 215)', background: 'rgb(255, 255, 255)' },
  dark: {
    href: 'themes/dark.css',
    color: 'color(srgb 0.9475 0.7025 0.743333)',
    border: 'color(srgb 0.490588 0.210588 0.26902)',
    background: 'rgb(64, 64, 69)',
  },
  midnight: {
    href: 'themes/midnight.css',
    color: 'color(srgb 0.9475 0.7025 0.743333)',
    border: 'color(srgb 0.4768 0.20976 0.329867)',
    background: 'rgb(58, 64, 95)',
  },
};
const disabledColours = {
  light: { href: null, color: 'rgb(95, 109, 129)', border: 'rgb(221, 227, 233)' },
  dark: { href: 'themes/dark.css', color: 'rgb(171, 171, 177)', border: 'rgb(78, 78, 84)' },
  midnight: { href: 'themes/midnight.css', color: 'rgb(168, 177, 189)', border: 'rgb(79, 85, 114)' },
};

test.describe('danger and disabled', () => {
  for (const [theme, { href, color, border, background }] of Object.entries(dangerColours)) {
    test(`the danger variant has a raised fill, the danger text and the danger border in ${theme}`, async ({ page }) => {
      await applyThemeFile(page, dist, href);
      const danger = page.getByRole('button', { name: 'Review them', exact: true });
      await expect(danger).toHaveColor('color', color);
      await expect(danger).toHaveColor('border-top-color', border);
      await expect(danger).toHaveColor('background-color', background);
    });
  }

  // No fill, so a disabled button sits back from an enabled one on any surface.
  for (const [theme, { href, color, border }] of Object.entries(disabledColours)) {
    for (const selector of ['#buttons button:disabled:not([data-variant])', '#buttons button[data-variant="primary"]:disabled', 'nav span[aria-disabled="true"]']) {
      test(`${selector} has one disabled look, opacity 1 and a not-allowed cursor in ${theme}`, async ({ page }) => {
        await applyThemeFile(page, dist, href);
        const control = page.locator(selector);
        await expect(control).toHaveColor('color', color);
        await expect(control).toHaveColor('background-color', 'rgba(0, 0, 0, 0)');
        await expect(control).toHaveCSS('background-image', 'none');
        await expect(control).toHaveColor('border-top-color', border);
        await expect(control).toHaveCSS('opacity', '1');
        await expect(control).toHaveCSS('cursor', 'not-allowed');
      });
    }
  }
});

// U11a findings. Light theme, desktop pointer, values measured in the three bundled engines.
test.describe('a label with the danger variant', () => {
  for (const [theme, { href, color, border, background }] of Object.entries(dangerColours)) {
    test(`has the danger text, the danger border and a raised fill in ${theme}`, async ({ page }) => {
      await applyThemeFile(page, dist, href);
      const label = page.locator('#danger-label');
      await expect(label).toHaveColor('color', color);
      await expect(label).toHaveColor('border-top-color', border);
      await expect(label).toHaveColor('background-color', background);
    });
  }
});

// How many lines of text fit in an empty textarea, and if it grows with one line more.
const textareas = {
  'plain textarea': '',
  'small textarea': 'data-size="sm"',
  'large textarea': 'data-size="lg"',
  'textarea without a box': 'data-variant="bare"',
  'textarea with a floating label': 'placeholder=" "',
};
for (const [kind, attributes] of Object.entries(textareas)) {
  test(`a ${kind} starts with the lines of its rows attribute and grows`, async ({ page }) => {
    for (const rows of [1, 5, 10]) {
      await page.evaluate(({ attributes, rows }) => {
        const box = attributes.includes('placeholder') ? 'class="float-label"' : '';
        document.body.innerHTML = `<div ${box}><textarea id="area" rows="${rows}" ${attributes}></textarea><label for="area">Note</label></div>`;
      }, { attributes, rows });
      const area = page.locator('#area');
      const lines = () => area.evaluate((el) => {
        const css = getComputedStyle(el);
        return (el.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)) / parseFloat(css.lineHeight);
      });
      expect(await lines()).toBeCloseTo(rows, 1);
      await area.fill(Array(rows).fill('Line').join('\n'));
      expect(await lines()).toBeCloseTo(rows, 1);
      await area.fill(Array(rows + 1).fill('Line').join('\n'));
      expect(await lines()).toBeCloseTo(rows + 1, 1);
    }
  });
}

test.describe('a read-only field with focus', () => {
  test('a read-only text field shows the border of a focused editable field', async ({ page }) => {
    await expect(page.locator('#ro-text')).toHaveColor('border-top-color', 'rgba(0, 0, 0, 0)');
    await page.locator('#ro-text').focus();
    await expect(page.locator('#ro-text')).toHaveColor('border-top-color', 'rgb(123, 137, 157)');
  });

  test('a read-only textarea shows the border of a focused editable field', async ({ page }) => {
    await expect(page.locator('#ro-area')).toHaveColor('border-top-color', 'rgba(0, 0, 0, 0)');
    await page.locator('#ro-area').focus();
    await expect(page.locator('#ro-area')).toHaveColor('border-top-color', 'rgb(123, 137, 157)');
  });

  test('an editable text field shows the same border with focus', async ({ page }) => {
    await page.locator('#rw-text').focus();
    await expect(page.locator('#rw-text')).toHaveColor('border-top-color', 'rgb(123, 137, 157)');
    await expect(page.locator('#rw-text')).toHaveCSS('outline-style', 'solid');
  });
});

// aria-disabled gives the same look as :disabled (plan section 5.3).
const offLooks = [
  { id: 'off-check', opacity: '1', cursor: 'not-allowed', background: 'rgb(236, 240, 243)', border: 'rgb(221, 227, 233)' },
  { id: 'aria-check', opacity: '1', cursor: 'not-allowed', background: 'rgb(236, 240, 243)', border: 'rgb(221, 227, 233)' },
  { id: 'off-check-on', opacity: '0.5', cursor: 'not-allowed', background: 'rgb(118, 73, 223)', border: 'rgb(118, 73, 223)' },
  { id: 'aria-check-on', opacity: '0.5', cursor: 'not-allowed', background: 'rgb(118, 73, 223)', border: 'rgb(118, 73, 223)' },
  { id: 'off-radio', opacity: '1', cursor: 'not-allowed', background: 'rgb(236, 240, 243)', border: 'rgb(221, 227, 233)' },
  { id: 'aria-radio', opacity: '1', cursor: 'not-allowed', background: 'rgb(236, 240, 243)', border: 'rgb(221, 227, 233)' },
  { id: 'off-switch', opacity: '0.5', cursor: 'not-allowed', background: 'rgb(221, 227, 233)', border: 'rgb(58, 64, 95)' },
  { id: 'aria-switch', opacity: '0.5', cursor: 'not-allowed', background: 'rgb(221, 227, 233)', border: 'rgb(58, 64, 95)' },
];
test.describe('a disabled box, radio, switch and chip', () => {
  for (const { id, opacity, cursor, background, border } of offLooks) {
    test(`#${id} has opacity ${opacity}, the not-allowed cursor and a disabled fill`, async ({ page }) => {
      const box = page.locator(`#${id}`);
      await expect(box).toHaveCSS('opacity', opacity);
      await expect(box).toHaveCSS('cursor', cursor);
      await expect(box).toHaveColor('background-color', background);
      await expect(box).toHaveColor('border-top-color', border);
      await expect(page.locator(`label:has(#${id})`)).toHaveCSS('cursor', 'not-allowed');
    });
  }

  const chips = [
    { id: 'chip-off', opacity: '0.5', cursor: 'not-allowed', border: 'rgb(221, 227, 233)' },
    { id: 'chip-aria', opacity: '0.5', cursor: 'not-allowed', border: 'rgb(221, 227, 233)' },
    { id: 'chip-plain', opacity: '1', cursor: 'pointer', border: 'rgb(221, 227, 233)' },
  ];
  for (const { id, opacity, cursor, border } of chips) {
    test(`#${id} has opacity ${opacity} and the ${cursor} cursor`, async ({ page }) => {
      await expect(page.locator(`#${id}`)).toHaveCSS('opacity', opacity);
      await expect(page.locator(`#${id}`)).toHaveCSS('cursor', cursor);
      await expect(page.locator(`#${id}`)).toHaveColor('border-top-color', border);
    });
  }
});

// With a mouse: a picked chip keeps the brand edge, a disabled chip keeps its edge, a plain chip turns grey.
test.describe('a chip under the mouse', () => {
  const hovered = [
    { id: 'chip-picked', border: 'rgb(118, 73, 223)' },
    { id: 'chip-off', border: 'rgb(221, 227, 233)' },
    { id: 'chip-aria', border: 'rgb(221, 227, 233)' },
    { id: 'chip-plain', border: 'rgb(123, 137, 157)' },
  ];
  for (const { id, border } of hovered) {
    test(`#${id} has the border ${border} with the mouse over it`, async ({ page }) => {
      await page.locator(`#${id}`).hover();
      await expect(page.locator(`#${id}`)).toHaveColor('border-top-color', border);
    });
  }
});

// A select keeps its arrow on the end side: padding 12px and 28px, arrow 8px from the edge.
test.describe('the select arrow', () => {
  test('in a left-to-right page the arrow is 8px from the right edge', async ({ page }) => {
    await expect(page.locator('#ltr-select')).toHaveCSS('background-position', 'calc(100% - 8px) 50%');
    await expect(page.locator('#ltr-select')).toHaveCSS('padding-left', '12px');
    await expect(page.locator('#ltr-select')).toHaveCSS('padding-right', '28px');
  });

  test('in a right-to-left page the arrow is 8px from the left edge', async ({ page }) => {
    await expect(page.locator('#rtl-select')).toHaveCSS('background-position', '8px 50%');
    await expect(page.locator('#rtl-select')).toHaveCSS('padding-left', '28px');
    await expect(page.locator('#rtl-select')).toHaveCSS('padding-right', '12px');
  });
});

// Rendered SVG field icons: arrow on <select>, calendar and clock tokens in all themes.
// An encoding typo (such as an unescaped '#') renders a flat background with zero ink pixels.
test.describe('field SVG icons', () => {
  const hasInk = (png, bg) => {
    for (let y = 0; y < png.height; y++) {
      for (let x = 0; x < png.width; x++) {
        if (png.colorAt(x, y) !== bg) return true;
      }
    }
    return false;
  };

  for (const [theme, href] of Object.entries(themes)) {
    test(`${theme}: select arrow, calendar and clock data URIs render visible strokes`, async ({ page, browserName }) => {
      await applyThemeFile(page, dist, href);
      await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
        <div id="svg-probes" style="display:flex;gap:8px;padding:8px;background:var(--field-bg, var(--color-bg-raised))">
          <span data-icon="arrow" style="display:block;width:16px;height:16px;background:var(--field-arrow) no-repeat center/16px"></span>
          <span data-icon="calendar" style="display:block;width:16px;height:16px;background:var(--field-calendar) no-repeat center/16px"></span>
          <span data-icon="clock" style="display:block;width:16px;height:16px;background:var(--field-clock) no-repeat center/16px"></span>
          <input id="probe-date" type="date" value="2026-11-16" aria-label="Probe date" style="width:160px">
          <input id="probe-time" type="time" value="09:30" aria-label="Probe time" style="width:160px">
        </div>`));

      const probeBg = renderedValue(
        'background-color',
        await page.locator('#svg-probes').evaluate((el) => getComputedStyle(el).backgroundColor),
      );
      for (const icon of ['arrow', 'calendar', 'clock']) {
        const png = decodePng(await page.locator(`#svg-probes [data-icon="${icon}"]`).screenshot());
        expect(png.colorAt(0, 0), `${theme} --field-${icon} background`).toBe(probeBg);
        expect(hasInk(png, probeBg), `${theme} --field-${icon} rendered`).toBe(true);
      }

      const select = page.locator('#ltr-select');
      await select.scrollIntoViewIfNeeded();
      const selectBg = renderedValue(
        'background-color',
        await select.evaluate((el) => getComputedStyle(el).backgroundColor),
      );
      const box = await select.boundingBox();
      const arrowPng = decodePng(await page.screenshot({
        clip: { x: box.x + box.width - 24, y: box.y + box.height / 2 - 8, width: 16, height: 16 },
      }));
      expect(hasInk(arrowPng, selectBg), `${theme} select arrow rendered`).toBe(true);

      // Chromium paints ::-webkit-calendar-picker-indicator on date and time inputs.
      if (browserName === 'chromium') {
        for (const id of ['#probe-date', '#probe-time']) {
          const input = page.locator(id);
          await input.scrollIntoViewIfNeeded();
          const inputBg = renderedValue(
            'background-color',
            await input.evaluate((el) => getComputedStyle(el).backgroundColor),
          );
          const rect = await input.boundingBox();
          const iconPng = decodePng(await page.screenshot({
            clip: { x: rect.x + rect.width - 28, y: rect.y + rect.height / 2 - 8, width: 20, height: 16 },
          }));
          expect(hasInk(iconPng, inputBg), `${theme} ${id} picker icon rendered`).toBe(true);
        }
      }
    });
  }
});

// Forced colours: the fill shows in the system highlight against the track. Read by pixel,
// because each engine draws the fill in its own pseudo-element. Bundled WebKit keeps the author colours.
const forcedMeter = {
  chromium: { fill: 'rgb(5, 0, 73)', track: 'rgb(255, 255, 255)' },
  firefox: { fill: 'rgb(51, 153, 255)', track: 'rgb(255, 255, 255)' },
  webkit: { fill: 'rgb(118, 73, 223)', track: 'rgb(236, 240, 243)' },
};
test('a meter at 50 of 100 shows its fill against the track with forced colours', async ({ page, browserName }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const png = decodePng(await page.locator('#share-half').screenshot());
  const { fill, track } = forcedMeter[browserName];
  expect([png.colorAt(50, 2), png.colorAt(98, 2)]).toEqual([fill, fill]);
  expect([png.colorAt(100, 2), png.colorAt(150, 2)]).toEqual([track, track]);
});

// UX12: the switch track, the switch knob and the float label move with a transition,
// and reduced motion turns it off. These tests open the page without openPage,
// because openPage injects `transition: none` on every element.
test.describe('transitions and reduced motion', () => {
  const durations = (page) =>
    page.evaluate(() => {
      const read = (el, pseudo) => getComputedStyle(el, pseudo).transitionDuration;
      const input = document.querySelector('#notify');
      return [read(input), read(input, '::before'), read(document.querySelector('#float-name + label'))];
    });
  const openRaw = async (page, reducedMotion) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(url, { waitUntil: 'load' });
  };

  test('with reduced motion the switch track, the switch knob and the float label have no transition', async ({ page }) => {
    await openRaw(page, 'reduce');
    expect(await durations(page)).toEqual(['0s', '0s', '0s']);
  });

  test('without a preference the switch track and knob take 0.3s and the float label 0.15s, 0.15s and 0.15s', async ({ page }) => {
    await openRaw(page, 'no-preference');
    expect(await durations(page)).toEqual(['0.3s', '0.3s', '0.15s, 0.15s, 0.15s']);
  });
});

test('keyboard focus stays visible on an invalid field and a bare select', async ({ page }) => {
  await page.locator('#email').evaluate(field => field.insertAdjacentHTML('afterend',
    '<select data-variant="bare" aria-label="Terms"><option>Monthly</option></select>'));
  await page.locator('#email-plain').press('Tab');
  const email = page.locator('#email');
  await expect(email).toBeFocused();
  await expect(email).toHaveColor('border-color', 'rgb(217, 38, 68)');
  await expect(email).toHaveCSS('outline-width', '2px');
  await expect(email).toHaveColor('outline-color', 'rgb(54, 19, 134)');
  await page.keyboard.press('Tab');
  const select = page.getByRole('combobox', { name: 'Terms' });
  await expect(select).toBeFocused();
  await expect(select).toHaveCSS('outline-style', 'solid');
});

test('a pick moves no other option of a set of choices', async ({ page }) => {
  await page.evaluate((html) => { document.body.innerHTML = html; }, `<fieldset class="choices"><legend>Back in</legend>
    <label><input type="radio" name="back" value="3" checked>3 days</label>
    <label><input type="radio" name="back" value="7">1 week</label>
    <label><input type="radio" name="back" value="14">2 weeks</label></fieldset>`);
  const places = () => page.locator('.choices > label').evaluateAll((labels) => labels.map((label) => label.getBoundingClientRect().left));
  const before = await places();
  await page.getByText('2 weeks').click();
  expect(await places()).toEqual(before);
});

test('a button adds no space of its own to its content', async ({ page }) => {
  await page.evaluate((html) => { document.body.innerHTML = html; }, `<button id="row" style="gap: 8px"><svg width="16" height="16"></svg><span>Text</span></button>
    <button id="tile" style="display: grid"><b>Kayak</b><small>$22.25</small></button>`);
  const space = await page.evaluate(() => {
    const box = (element) => element.getBoundingClientRect();
    const [row, tile] = ['row', 'tile'].map((id) => document.getElementById(id));
    return {
      sides: box(row.firstElementChild).left - box(row).left - (box(row).right - box(row.lastElementChild).right),
      ends: box(tile.firstElementChild).top - box(tile).top - (box(tile).bottom - box(tile.lastElementChild).bottom),
    };
  });
  expect(Math.abs(space.sides)).toBeLessThan(1);
  expect(Math.abs(space.ends)).toBeLessThan(1);
});

test('in a line of text, an icon button has the height and the place of a button with a label', async ({ page }) => {
  await page.evaluate((html) => { document.body.innerHTML = html; }, `<p>Text <button>Label</button>
    <button aria-label="Edit"><svg width="16" height="16"></svg></button>
    <a href="#top" data-variant="secondary" aria-label="Top"><i aria-hidden="true">x</i></a></p>`);
  const boxes = await page.locator('p > :is(button, a)').evaluateAll((controls) =>
    controls.map((control) => control.getBoundingClientRect()).map(({ top, height }) => [Math.round(top), Math.round(height)]));
  expect(boxes[1]).toEqual(boxes[0]);
  expect(boxes[2]).toEqual(boxes[0]);
});

test('an accessible name does not squeeze visible text into an icon square', async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend',
    '<button aria-label="Download invoice"><i class="material-icons" aria-hidden="true">download</i>Download</button><button>Next</button>'));
  const button = page.getByRole('button', { name: 'Download invoice', exact: true });
  expect(await button.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('an icon needs no class: an i that is hidden from assistive technology looks the same', async ({ page }) => {
  const icon = (attributes) => `<i ${attributes} aria-hidden="true">check</i>`;
  const places = (attributes) => `
    <p>${icon(attributes)}</p>
    <button type="button">${icon(attributes)}Export${icon(attributes)}</button>
    <button type="button" data-size="sm">${icon(attributes)}Remind</button>
    <button type="button" aria-label="Close">${icon(attributes)}</button>
    <button type="button" aria-label="Close" data-size="sm">${icon(attributes)}</button>
    <button type="button" class="avatar" aria-label="Account">${icon(attributes)}</button>
    <span class="badge">${icon(attributes)}Paid</span>
    <div class="callout">${icon(attributes)}<p>Sent</p></div>
    <dl class="stats"><div><dt>Paid</dt><dd><data value="1">1</data><small>${icon(attributes)}up</small></dd></div></dl>
    <div popover="manual" role="status">${icon(attributes)}<p>Sent</p></div>
    <menu popover="manual"><li><a href="#">${icon(attributes)}<span>Profile</span>${icon(attributes)}</a></li></menu>`;
  await prependStyle(page, `@layer icons { ${iconBox} }`);
  await page.evaluate((html) => {
    document.body.insertAdjacentHTML('beforeend', html);
    for (const part of document.querySelectorAll('#with-class [popover], #without-class [popover]')) part.setAttribute('style', 'display: flex');
  }, `<div id="with-class">${places('class="material-icons"')}</div><div id="without-class">${places('')}</div>`);
  const looks = (id) => page.locator(`#${id} i`).evaluateAll((icons) => icons.map((icon) => {
    const style = getComputedStyle(icon);
    return ['display', 'fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'lineHeight', 'inlineSize', 'blockSize', 'overflow', 'color', 'marginInlineStart', 'marginInlineEnd', 'whiteSpace', 'textTransform', 'letterSpacing'].map((name) => `${name}: ${style[name]}`);
  }));
  const withClass = await looks('with-class');
  expect(withClass).toHaveLength(13);
  expect(await looks('without-class')).toEqual(withClass);
});

test('an i with a class of another icon font keeps its own look', async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<p><i id="other" class="my-icon" aria-hidden="true">check</i></p>'));
  await expect(page.locator('#other')).toHaveCSS('overflow', 'visible');
});

test('listboxes have no dropdown arrow', async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <select multiple aria-label="Regions"><option>East</option></select>
    <select size="3" aria-label="Countries"><option>France</option></select>`));
  const backgrounds = await page.getByRole('listbox').evaluateAll(boxes => boxes.map(box => getComputedStyle(box).backgroundImage));
  expect(backgrounds).toEqual(['none', 'none']);
});

test('an avatar button keeps its round shape and centered icon', async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <button class="avatar" aria-label="Profile"><i class="material-icons" aria-hidden="true">A</i></button>`));
  const avatar = page.getByRole('button', { name: 'Profile', exact: true });
  expect(await avatar.evaluate(el => getComputedStyle(el).borderRadius)).toBe('50%');
  await expect(avatar.locator('i')).toHaveCSS('margin-inline-end', '0px');
  await expect(avatar.locator('i')).toHaveCSS('font-size', '16px');
});

test('an avatar clips a square profile picture to a circle', async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <div style="background:white"><span class="avatar" id="photo">
      <img width="40" height="40" alt="Profile" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='red'/%3E%3C/svg%3E">
    </span></div>`));
  const image = decodePng(await page.locator('#photo').screenshot());
  expect(image.colorAt(20, 20)).toBe('rgb(255, 0, 0)');
  expect(image.colorAt(1, 1)).toBe('rgb(255, 255, 255)');
});

test('a skeleton hides the meter fill and the switch knob', async ({ page }) => {
  await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', `
    <section id="busy" aria-busy="true" inert style="width:200px">
      <meter value="0.5"></meter>
      <input type="checkbox" role="switch" checked>
    </section>`));
  const meter = decodePng(await page.locator('#busy meter').screenshot());
  const toggle = decodePng(await page.locator('#busy input').screenshot());
  expect([meter.colorAt(50, 2), meter.colorAt(150, 2), toggle.colorAt(36, 12)]).toEqual([
    'rgb(231, 231, 231)', 'rgb(231, 231, 231)', 'rgb(231, 231, 231)',
  ]);
});

// A busy button: aria-busy="true" shows a line after --busy-delay, and moves nothing.
test.describe('busy button', () => {
  const buttons = {
    text: '<button type="button" id="b">Save</button>',
    primary: '<button type="button" id="b" data-variant="primary">Save</button>',
    link: '<a href="#" id="b" data-variant="secondary" data-size="sm">Open</a>',
    icon: '<button type="button" id="b" aria-label="Refresh" data-tooltip><i class="material-icons" aria-hidden="true">refresh</i></button>',
    input: '<input type="submit" id="b" value="Send">',
  };
  // Show the button on its own, not busy. openPage() stops all animations, so load the page again.
  const show = async (page, html) => {
    await page.goto(url);
    await page.evaluate((html) => { document.body.innerHTML = `<main style="padding: 24px">${html}</main>`; }, html);
  };
  const look = async (page) => ({
    box: await page.locator('#b').boundingBox(),
    png: decodePng(await page.locator('#b').screenshot()),
  });
  // The look of the button, `ms` after it becomes busy.
  const busyAt = async (page, ms) => {
    await page.evaluate((ms) => {
      const button = document.querySelector('#b');
      button.setAttribute('aria-busy', 'true');
      for (const animation of button.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = ms;
      }
    }, ms);
    return look(page);
  };
  // How many pixels of two looks differ. A repaint can change a rounded corner by 1 of 255 levels.
  const changed = (one, two) => {
    expect(two.box).toEqual(one.box);
    const channels = (look, x, y) => Object.values(parseColor(look.png.colorAt(x, y)));
    let count = 0;
    for (let y = 0; y < Math.floor(one.box.height); y++) {
      for (let x = 0; x < Math.floor(one.box.width); x++) {
        const from = channels(one, x, y);
        if (channels(two, x, y).some((value, i) => Math.abs(value - from[i]) > 4)) count++;
      }
    }
    return count;
  };

  for (const [name, html] of Object.entries(buttons)) {
    test(`a busy ${name} button changes after the delay, keeps its size, and goes back at once`, async ({ page }) => {
      await show(page, html);
      const idle = await look(page);
      expect(changed(idle, await busyAt(page, 200))).toBe(0);
      expect(changed(idle, await busyAt(page, 400))).toBeGreaterThan(20);
      await page.evaluate(() => document.querySelector('#b').setAttribute('aria-busy', 'false'));
      expect(changed(idle, await look(page))).toBe(0);
    });
  }

  // The other tests set the time of the animation. This one lets it run.
  test('a busy button shows the line without help', async ({ page }) => {
    await show(page, buttons.text);
    const idle = await look(page);
    await page.evaluate(() => document.querySelector('#b').setAttribute('aria-busy', 'true'));
    await expect.poll(async () => changed(idle, await look(page))).toBeGreaterThan(20);
  });

  test('--busy-delay sets the delay', async ({ page }) => {
    await show(page, buttons.text.replace('id="b"', 'id="b" style="--busy-delay: 2s"'));
    const idle = await look(page);
    expect(changed(idle, await busyAt(page, 1900))).toBe(0);
    expect(changed(idle, await busyAt(page, 2100))).toBeGreaterThan(20);
  });

  test('a busy button shows in forced colours', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit has no forced colours');
    await page.emulateMedia({ forcedColors: 'active' });
    const borderless = '<button type="button" id="b" style="--border-width: 0px">Save</button>';
    for (const html of [...Object.values(buttons), borderless]) {
      await show(page, html);
      const idle = await look(page);
      expect(changed(idle, await busyAt(page, 200)), html).toBe(0);
      expect(changed(idle, await busyAt(page, 400)), html).toBeGreaterThan(20);
    }
  });

  test('the line moves only without reduced motion', async ({ page }) => {
    await show(page, buttons.text);
    expect(changed(await busyAt(page, 300), await busyAt(page, 700))).toBe(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(changed(await busyAt(page, 300), await busyAt(page, 700))).toBeGreaterThan(20);
  });
});
