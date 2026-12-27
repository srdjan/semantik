// Bombadil properties for test/fixtures/2x/layout.html. Bombadil clicks,
// scrolls, types and presses Tab at random, and checks these properties in
// every state. Each extractor runs in the page, so it must be self-contained.
import { actions, always, extract, now } from '@antithesishq/bombadil';

export * from '@antithesishq/bombadil/browser/defaults';

// Tab moves the focus, so the focus property has states to check.
export const tab = actions(() => [{ PressKey: { code: 9 } }]);

// The page never scrolls sideways.
const overflow = extract(({ document }) => document.documentElement.scrollWidth - document.documentElement.clientWidth);
export const noHorizontalOverflow = always(() => overflow.current <= 0);

// After a Tab, the sticky header covers no part of the focused element. An
// element in the top layer (an open dialog or popover) paints over the header,
// so it is not covered. An element beside the header, such as a docked drawer,
// is not covered either: the boxes must also overlap horizontally.
const lastKey = extract(({ lastAction }) =>
  lastAction !== null && typeof lastAction === 'object' && 'PressKey' in lastAction ? lastAction.PressKey.code : null,
);
const focusUnderHeader = extract(({ document }) => {
  const header = document.querySelector('.shell > header');
  const focused = document.activeElement;
  if (header === null || focused === null || focused === document.body || header.contains(focused)) return false;
  if (focused.closest(':modal, :popover-open') !== null) return false;
  const bar = header.getBoundingClientRect();
  const box = focused.getBoundingClientRect();
  // A focusable container taller than the unobscured viewport (such as a tall
  // scrollable table region) cannot fit both edges inside it; only fail if it
  // does not extend cleanly into the visible area below the header.
  if (box.height > document.documentElement.clientHeight - bar.bottom && box.bottom > bar.bottom) return false;
  return box.top < bar.bottom && box.bottom > bar.top && box.left < bar.right && box.right > bar.left;
});
export const focusClearOfHeader = always(now(() => lastKey.current === 9).implies(() => !focusUnderHeader.current));
