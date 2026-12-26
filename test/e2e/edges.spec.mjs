import { test } from '@playwright/test';
import { contrastRatio, round2 } from '../support/contrast.mjs';
import { applyThemeFile, blockRemote, dist, expect, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

const cases = [
  { theme: 'Light', href: null, surface: 'page', edge: 3.25, hover: 4.81, knob: 3.55, focus: 12.04 },
  { theme: 'Light', href: null, surface: 'card', edge: 3.55, hover: 5.26, knob: 3.55, focus: 13.17 },
  { theme: 'Dark', href: 'themes/dark.css', surface: 'page', edge: 4.51, hover: 6.78, knob: 4.51, focus: 7.84 },
  { theme: 'Dark', href: 'themes/dark.css', surface: 'card', edge: 3.00, hover: 4.51, knob: 4.51, focus: 5.22 },
  { theme: 'Midnight', href: 'themes/midnight.css', surface: 'page', edge: 5.04, hover: 6.20, knob: 5.04, focus: 6.82 },
  { theme: 'Midnight', href: 'themes/midnight.css', surface: 'card', edge: 3.79, hover: 4.66, knob: 5.04, focus: 5.12 },
];

const color = (locator, property, pseudo = null) =>
  locator.evaluate((el, { property, pseudo }) => getComputedStyle(el, pseudo).getPropertyValue(property), { property, pseudo });
function expectContrast(foreground, background, expected) {
  const ratio = contrastRatio(foreground, background);
  expect(round2(ratio)).toBe(expected);
  expect(ratio).toBeGreaterThanOrEqual(3);
}

for (const { theme, href, surface, edge, hover, knob, focus } of cases) {
  test.describe(`${theme} controls on the ${surface}`, () => {
    const form = (page) => page.getByRole('form', { name: surface, exact: true });
    const canvas = { page: 'body', card: 'form.card' }[surface];

    test.beforeEach(async ({ page }) => {
      await blockRemote(page);
      await openPage(page, pageUrl('controls'));
      await applyThemeFile(page, dist, href);
      await page.evaluate(() => {
        document.body.insertAdjacentHTML('beforeend', `
          <form aria-label="page">
            <input aria-label="Before">
            <input aria-label="Empty field">
            <label><input type="checkbox" role="switch">Updates</label>
          </form>
          <form aria-label="card" class="card">
            <input aria-label="Before">
            <input aria-label="Empty field">
            <label><input type="checkbox" role="switch">Updates</label>
          </form>
        `);
      });
    });

    test('an empty field has a visible edge at rest and on hover', async ({ page }) => {
      const field = form(page).getByRole('textbox', { name: 'Empty field' });
      const background = await color(page.locator(canvas), 'background-color');
      expectContrast(await color(field, 'border-top-color'), background, edge);
      await field.hover();
      expectContrast(await color(field, 'border-top-color'), background, hover);
    });

    test('an off switch has a visible track and knob', async ({ page }) => {
      const toggle = form(page).getByRole('switch', { name: 'Updates' });
      const background = await color(page.locator(canvas), 'background-color');
      const track = await color(toggle, 'background-color');
      expectContrast(track, background, edge);
      expectContrast(await color(toggle, 'background-color', '::before'), track, knob);
    });

    test('keyboard focus draws a separate outline around an empty field', async ({ page }) => {
      const field = form(page).getByRole('textbox', { name: 'Empty field' });
      const background = await color(page.locator(canvas), 'background-color');
      await expect(field).toHaveCSS('outline-style', 'none');
      await form(page).getByRole('textbox', { name: 'Before' }).press('Tab');
      await expect(field).toBeFocused();
      await expect(field).toHaveCSS('outline-style', 'solid');
      await expect(field).toHaveCSS('outline-width', '2px');
      expectContrast(await color(field, 'outline-color'), background, focus);
    });
  });
}

test('field borders and an off track still use application colors', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('controls'));
  await page.evaluate(() => {
    document.querySelector('#email-plain').style.cssText = `
      --field-border: #123456;
      --field-border-hover: #234567;
      --field-border-focus: #345678;
    `;
    document.querySelector('#alerts').style.setProperty('--switch-off', '#456789');
  });
  const field = page.getByRole('textbox', { name: 'Email address' });
  await expect(field).toHaveColor('border-top-color', 'rgb(18, 52, 86)');
  await field.hover();
  await expect(field).toHaveColor('border-top-color', 'rgb(35, 69, 103)');
  await field.focus();
  await expect(field).toHaveColor('border-top-color', 'rgb(52, 86, 120)');
  await expect(page.getByText('Push alerts').locator('input')).toHaveColor('background-color', 'rgb(69, 103, 137)');
});
