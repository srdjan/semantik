// Bombadil properties for test/fixtures/2x/disclosure.html. Bombadil clicks,
// scrolls, types and presses Tab at random, and checks these properties in
// every state. Each extractor runs in the page, so it must be self-contained.
import { always, extract } from '@antithesishq/bombadil';

export * from '@antithesishq/bombadil/browser/defaults';
export { tab, noHorizontalOverflow, focusClearOfHeader } from './layout.mjs';

// In every .tabs, exactly one panel (a child after the row) is displayed.
const shownPanels = extract(({ document }) =>
  [...document.querySelectorAll('.tabs')].map(
    (tabs) => [...tabs.children].slice(1).filter((panel) => getComputedStyle(panel).display !== 'none').length,
  ),
);
export const oneTabPanel = always(() => shownPanels.current.every((count) => count === 1));
