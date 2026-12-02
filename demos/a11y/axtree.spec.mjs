// Native Chromium accessibility tree with the search open, before and after the candidate rule.
import { test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { iconBox, injectStyle, openPage, prependStyle } from '../../test/support/styles.mjs';

const url = `file://${fileURLToPath(new URL('./fixture.html', import.meta.url))}`;
const fix = `@media (width < 769px) {
  .shell:has(> header search:popover-open) > :not(header),
  .shell > header:has(search:popover-open) > :not(search) { visibility: hidden; }
}`;

for (const variant of ['before', 'after']) {
  test(variant, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium');
    await openPage(page, url);
    await prependStyle(page, `@layer icons { ${iconBox} }`);
    if (variant === 'after') await injectStyle(page, fix);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const cdp = await page.context().newCDPSession(page);
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    const shown = nodes
      .filter((n) => !n.ignored && !['StaticText', 'InlineTextBox', 'generic', 'none', 'paragraph'].includes(n.role?.value))
      .map((n) => `${n.role?.value} "${n.name?.value ?? ''}"`);
    const paragraphs = nodes.filter((n) => !n.ignored && n.role?.value === 'paragraph').length;
    console.log(`${variant}: ${JSON.stringify(shown)} paragraphs=${paragraphs}`);
  });
}
