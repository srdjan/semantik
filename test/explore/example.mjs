// Bombadil properties for root example.html. Bombadil clicks, scrolls, types
// and presses Tab at random, and checks these properties in every state. Each
// extractor runs in the page, so it must be self-contained.
import { always, extract } from '@antithesishq/bombadil';

export * from '@antithesishq/bombadil/browser/defaults';
export { tab, noHorizontalOverflow, focusClearOfHeader } from './layout.mjs';
export { oneTabPanel } from './disclosure.mjs';
export { overlayInViewport } from './overlays.mjs';
export { modalLocksScroll } from './controls.mjs';

// In every visible .toggle, data-show="on" shows if and only if at least one
// checkbox in that toggle is checked, and data-show="off" shows otherwise.
const togglesConsistent = extract(({ document }) => {
  for (const toggle of document.querySelectorAll('.toggle')) {
    if (getComputedStyle(toggle).display === 'none') continue;
    const on = toggle.querySelector('input[type="checkbox"]:checked') !== null;
    for (const part of toggle.querySelectorAll('[data-show="on"]')) {
      if ((getComputedStyle(part).display !== 'none') !== on) return false;
    }
    for (const part of toggle.querySelectorAll('[data-show="off"]')) {
      if ((getComputedStyle(part).display !== 'none') === on) return false;
    }
  }
  return true;
});
export const toggleStateConsistent = always(() => togglesConsistent.current);
