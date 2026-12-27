// Bombadil properties for test/fixtures/2x/controls.html. Bombadil clicks,
// scrolls, types and presses Tab at random, and checks these properties in
// every state. Each extractor runs in the page, so it must be self-contained.
import { always, extract } from '@antithesishq/bombadil';

export * from '@antithesishq/bombadil/browser/defaults';
export { tab, noHorizontalOverflow, focusClearOfHeader } from './layout.mjs';
export { overlayInViewport } from './overlays.mjs';

// While a modal dialog or fullscreen header search is open, html locks page
// scroll; otherwise it stays unlocked.
const scrollLockConsistent = extract(({ document }) => {
  const needsLock = document.querySelector('dialog:modal, .shell > header search:popover-open') !== null;
  const locked = getComputedStyle(document.documentElement).overflow === 'hidden';
  return needsLock === locked;
});
export const modalLocksScroll = always(() => scrollLockConsistent.current);
