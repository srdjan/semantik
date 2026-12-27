// Bombadil properties for test/fixtures/2x/data.html. Bombadil clicks,
// scrolls, types and presses Tab at random, and checks these properties in
// every state. Each extractor runs in the page, so it must be self-contained.
import { always, extract } from '@antithesishq/bombadil';

export * from '@antithesishq/bombadil/browser/defaults';
export { tab, noHorizontalOverflow, focusClearOfHeader } from './layout.mjs';
export { oneTabPanel } from './disclosure.mjs';
export { overlayInViewport } from './overlays.mjs';

// In a stacked table (enclosing region <= 768px), a closed fold hides its row's
// labelled cells and an open fold shows them.
const foldsConsistent = extract(({ document }) => {
  for (const fold of document.querySelectorAll('table[data-stack] details[data-fold]')) {
    const region = fold.closest('div[role="region"]');
    const row = fold.closest('tr');
    if (!region || !row || region.getBoundingClientRect().width === 0) continue;
    if (region.clientWidth > 768) continue;
    const isOpen = fold.hasAttribute('open');
    for (const cell of row.querySelectorAll(':scope > :is(td, th)[data-label]')) {
      const shown = getComputedStyle(cell).display !== 'none';
      if (shown !== isOpen) return false;
    }
  }
  return true;
});
export const foldMatchesCells = always(() => foldsConsistent.current);
