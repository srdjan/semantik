// Bombadil properties for test/fixtures/2x/overlays.html. Bombadil clicks,
// scrolls, types and presses Tab at random, and checks these properties in
// every state. Each extractor runs in the page, so it must be self-contained.
import { always, extract } from '@antithesishq/bombadil';

export * from '@antithesishq/bombadil/browser/defaults';
export { tab, noHorizontalOverflow, focusClearOfHeader } from './layout.mjs';

// Each open popover and each open modal dialog lies inside the viewport, with a
// tolerance of 1px. The check skips an element that animates, and an anchored popover
// whose invoker is outside the viewport, because the panel then follows it.
const overlays = extract(({ document }) => {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  const outside = (box) => box.right < 0 || box.left > width || box.bottom < 0 || box.top > height;
  return [...document.querySelectorAll(':popover-open, dialog:modal')].map((element) => {
    if (element.getAnimations().length > 0) return true;
    if (element.matches(':popover-open') && getComputedStyle(element).positionArea !== 'none' && element.id) {
      const invoker = document.querySelector(`[popovertarget="${CSS.escape(element.id)}"]`);
      if (invoker && outside(invoker.getBoundingClientRect())) return true;
    }
    const box = element.getBoundingClientRect();
    return box.left >= -1 && box.top >= -1 && box.right <= width + 1 && box.bottom <= height + 1;
  });
});
export const overlayInViewport = always(() => overlays.current.every(Boolean));
